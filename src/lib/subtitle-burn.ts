import { mp4Args } from "@/lib/video-geometry";
import {
  CAPTION_CJK_PATH,
  CAPTION_CJK_URL,
  CAPTION_LATIN_PATH,
  CAPTION_LATIN_URL,
  needsCjkCaptionFont,
} from "@/lib/caption-font";
import { drawtextFilter, type CaptionStyle, type Cue } from "@/lib/subtitles";

let latinFontBytes: Promise<Uint8Array> | null = null;
let cjkFontBytes: Promise<Uint8Array> | null = null;

function loadFontBytes(url: string, get: () => Promise<Uint8Array> | null, set: (p: Promise<Uint8Array> | null) => void): Promise<Uint8Array> {
  if (typeof window === "undefined") return Promise.reject(new Error("caption font requires a browser"));
  const existing = get();
  if (existing) return existing;
  const pending = fetch(url).then(async (response) => {
    if (!response.ok) throw new Error("caption font failed to load");
    return new Uint8Array(await response.arrayBuffer());
  });
  pending.catch(() => set(null));
  set(pending);
  return pending;
}

function loadLatinFont(): Promise<Uint8Array> {
  return loadFontBytes(CAPTION_LATIN_URL, () => latinFontBytes, (p) => {
    latinFontBytes = p;
  });
}

function loadCjkFont(): Promise<Uint8Array> {
  return loadFontBytes(CAPTION_CJK_URL, () => cjkFontBytes, (p) => {
    cjkFontBytes = p;
  });
}

async function ignore(run: () => Promise<unknown>) {
  try {
    await run();
  } catch {
    /* The file is not there yet, or it was already removed. */
  }
}

function inputExt(name: string): string {
  const raw = name.split(".").pop()?.toLowerCase() ?? "mp4";
  return /^[a-z0-9]{1,5}$/.test(raw) ? raw : "mp4";
}

function tail(logs: string[]): string {
  const line = logs.map((item) => item.trim()).filter(Boolean).slice(-4).join(" ");
  return line.slice(0, 280);
}

/**
 * Burn cues into the picture and return an MP4.
 * Cues are drawn with drawtext and an explicit fontfile, which does not need fontconfig.
 * Each line comes from wrapCaption, the same wrapping the preview uses.
 * When captions need Simplified Chinese glyphs, NotoSansSC-Caption.ttf is loaded on demand.
 */
export async function burnSubtitles(
  file: File,
  cues: Cue[],
  style: CaptionStyle,
  videoSize: { width: number; height: number },
  onProgress: (percent: number) => void,
): Promise<Blob> {
  if (cues.length === 0) throw new Error("no subtitle cues");
  const cueText = cues.map((cue) => cue.text).join("\n");
  const useCjk = needsCjkCaptionFont(cueText);
  const fontPath = useCjk ? CAPTION_CJK_PATH : CAPTION_LATIN_PATH;
  const drawn = drawtextFilter(cues, style, videoSize.width, fontPath, videoSize.height);
  if (!drawn.filter || drawn.files.length === 0) throw new Error("no subtitle text");
  if (drawn.files.length > 500) {
    throw new Error("too many caption lines for this browser. Shorten the subtitle file and try again");
  }

  const { loadFFmpeg } = await import("@/lib/ffmpeg");
  const { ffmpeg, fetchFile } = await loadFFmpeg();
  const latin = await loadLatinFont();
  const cjk = useCjk ? await loadCjkFont() : null;
  const logs: string[] = [];
  const onLog = ({ message }: { message: string }) => {
    if (message) logs.push(message);
  };
  const onProg = ({ progress }: { progress: number }) => {
    if (!Number.isFinite(progress)) return;
    onProgress(Math.min(99, Math.max(0, Math.round(progress * 100))));
  };
  ffmpeg.on("log", onLog);
  ffmpeg.on("progress", onProg);

  const inputName = "in." + inputExt(file.name);
  const outputName = "out.mp4";
  const extra = [CAPTION_LATIN_PATH, CAPTION_CJK_PATH, ...drawn.files.map((item) => item.name)];

  const encode = async (filter: string): Promise<number> => {
    await ignore(() => ffmpeg.deleteFile(outputName));
    let code = await ffmpeg.exec(mp4Args(inputName, filter, outputName, true));
    if (typeof code === "number" && code !== 0) {
      await ignore(() => ffmpeg.deleteFile(outputName));
      code = await ffmpeg.exec(mp4Args(inputName, filter, outputName, false));
    }
    return typeof code === "number" ? code : 0;
  };

  const readOutput = async (): Promise<Blob> => {
    const data = await ffmpeg.readFile(outputName);
    if (!(data instanceof Uint8Array) || data.byteLength < 32) {
      throw new Error("encoder produced an empty file");
    }
    return new Blob([data as BlobPart], { type: "video/mp4" });
  };

  try {
    await ignore(() => ffmpeg.deleteFile(inputName));
    await ignore(() => ffmpeg.deleteFile(outputName));
    await ignore(() => ffmpeg.createDir("/fonts"));
    await ffmpeg.writeFile(inputName, await fetchFile(file));
    // writeFile transfers the buffer. Keep the cached font intact.
    await ffmpeg.writeFile(CAPTION_LATIN_PATH, latin.slice());
    if (cjk) await ffmpeg.writeFile(CAPTION_CJK_PATH, cjk.slice());

    // libass wraps the original cue text on its own, so its line breaks differ from the
    // preview (which uses wrapCaption). drawtext draws the same wrapCaption lines the
    // preview shows, one file per line, with the explicit fontfile. Use it for every
    // language so preview and export wrap identically.
    for (const item of drawn.files) {
      await ffmpeg.writeFile(item.name, new TextEncoder().encode(item.text));
    }
    const drawCode = await encode(drawn.filter);
    if (drawCode !== 0) {
      throw new Error(tail(logs) || ("encoder stopped (" + drawCode + ")"));
    }
    return await readOutput();
  } finally {
    ffmpeg.off("log", onLog);
    ffmpeg.off("progress", onProg);
    await ignore(() => ffmpeg.deleteFile(inputName));
    await ignore(() => ffmpeg.deleteFile(outputName));
    for (const name of extra) await ignore(() => ffmpeg.deleteFile(name));
  }
}
