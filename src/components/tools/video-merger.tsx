"use client";
import { useState } from "react";
import { Upload, Download, Loader2, Combine, X, RotateCcw } from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/bytes";
import { useI18n } from "@/lib/i18n";
import { BatchNote } from "@/components/billing/batch-note";
import { usePro } from "@/components/billing/use-pro";
import { FREE_FILE_BATCH, PRO_VIDEO_MERGE_BATCH, decideBatch } from "@/lib/billing";
import { recordJob } from "@/lib/job-history";

export default function VideoMerger() {
  const { L } = useI18n();

  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<{ blob: Blob; size: number } | null>(null);
  const [error, setError] = useState("");

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const vids = Array.from(list).filter((f) => f.type.startsWith("video/"));
    setFiles((prev) => [...prev, ...vids].slice(0, PRO_VIDEO_MERGE_BATCH));
    setResult(null);
    setError("");
  };

  const move = (i: number, dir: -1 | 1) => {
    const next = [...files];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setFiles(next);
  };

  const isPro = usePro();
  const decision = decideBatch(files.length, isPro, FREE_FILE_BATCH, PRO_VIDEO_MERGE_BATCH);

  const merge = async () => {
    const chosen = files.slice(0, decision.take);
    if (chosen.length < 2) return;
    setProcessing(true);
    setResult(null);
    setError("");
    setStatus(L("Loading engine..."));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let ffmpeg: any;
    let fetchFile: (file: File | Blob | string) => Promise<Uint8Array | string>;
    try {
      const { loadFFmpeg } = await import("@/lib/ffmpeg");
      ({ ffmpeg, fetchFile } = await loadFFmpeg());
    } catch (e) {
      setError(L("Could not load the video engine. Check your connection, turn off anything that blocks downloads, and try again. (Engine load failed: ") + (errText(e)) + ")");
      setProcessing(false);
      setStatus("");
      return;
    }

    const names = chosen.map((_, i) => `in${i}.mp4`);
    const logs: string[] = [];
    const onLog = ({ message }: { message: string }) => {
      logs.push(message);
      if (logs.length > 400) logs.shift();
    };
    try {
      const { parseProbeLog, buildMergePlan } = await import("@/lib/video-merge");
      ffmpeg.on("log", onLog);
      for (let i = 0; i < chosen.length; i++) {
        setStatus(L(`Reading ${i + 1}/${chosen.length}...`));
        await ignore(() => ffmpeg.deleteFile(names[i]));
        await ffmpeg.writeFile(names[i], await fetchFile(chosen[i]));
      }

      // Probe each clip so the merge can normalise frame size, SAR, fps and audio.
      const clips = [];
      for (const n of names) {
        logs.length = 0;
        await ffmpeg.exec(["-hide_banner", "-i", n]).catch(() => {});
        clips.push(parseProbeLog([...logs]));
      }
      if (clips.some((c) => !c)) {
        throw new Error(L("one of the files has no readable video stream"));
      }

      const run = async (plan: ReturnType<typeof buildMergePlan>) => {
        await ignore(() => ffmpeg.deleteFile("merged.mp4"));
        logs.length = 0;
        const code = await ffmpeg.exec(plan.args);
        let data: unknown = null;
        try {
          data = await ffmpeg.readFile("merged.mp4");
        } catch {
          data = null;
        }
        const bytes = data instanceof Uint8Array ? data : null;
        const ok = !(typeof code === "number" && code !== 0) && !!bytes && bytes.byteLength >= 1024;
        return { ok, code, bytes };
      };

      setStatus(L("Merging..."));
      const plan = buildMergePlan(names, clips);
      const out = await run(plan);
      if (!out.ok) {
        const detail = logs.filter((l) => /error|invalid|do not match|failed|no such/i.test(l)).slice(-3).join(" ");
        throw new Error(
          (typeof out.code === "number" && out.code !== 0
            ? L(`the encoder stopped with code ${out.code}`)
            : L("the encoder produced an empty file")) + (detail ? ` — ${detail.trim()}` : ""),
        );
      }
      const blob = new Blob([out.bytes as BlobPart], { type: "video/mp4" });
      setResult({ blob, size: blob.size });
      recordJob("video-merger", `Merged ${chosen.length} videos`);
    } catch (e) {
      setResult(null);
      const { isEngineLoadError } = await import("@/lib/ffmpeg").catch(() => ({ isEngineLoadError: () => false }));
      if (isEngineLoadError(e) || /failed to fetch|networkerror|load failed/i.test(String(errText(e)))) {
        setError(L("Could not load the video engine. Check your connection, turn off anything that blocks downloads, and try again. (Engine load failed: ") + (errText(e)) + ")");
      } else {
        setError(L("Merge failed: ") + (errText(e)));
      }
    } finally {
      ffmpeg.off("log", onLog);
      for (const n of names) await ignore(() => ffmpeg.deleteFile(n));
      await ignore(() => ffmpeg.deleteFile("merged.mp4"));
      setProcessing(false);
      setStatus("");
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed p-8 cursor-pointer hover:border-primary hover:bg-muted/30 transition-all">
        <Upload className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{L("Add videos (2-10, same resolution recommended). A run merges the first 3.")}</p>
        <input type="file" accept="video/*" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
      </label>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg border p-3">
              <span className="text-sm font-m text-muted-foreground w-6 text-center">{i + 1}</span>
              <span className="text-sm truncate flex-1">{f.name}</span>
              <span className="text-xs text-muted-foreground">{formatBytes(f.size)}</span>
              <button onClick={() => move(i, -1)} disabled={i === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30 px-1">↑</button>
              <button onClick={() => move(i, 1)} disabled={i === files.length - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30 px-1">↓</button>
              <button onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive"><X className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {processing && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />{status}
        </div>
      )}

      <BatchNote decision={decision} noun="videos" proLimit={PRO_VIDEO_MERGE_BATCH} />
      <div className="flex gap-2">
        <button onClick={merge} disabled={processing || files.length < 2} className="tool-btn tool-btn-primary">
          {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Combine className="h-4 w-4" />}
          {decision.status === "ok" ? L(`Merge ${files.length} videos`) : `Merge the first ${decision.take} of ${files.length}`}
        </button>
        <button onClick={() => { setFiles([]); setResult(null); setError(""); }} className="tool-btn tool-btn-secondary">
          <RotateCcw className="h-4 w-4" />{L("Reset")}
        </button>
      </div>

      {error && !processing && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>
      )}

      {result && (
        <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
          <p className="text-sm font-medium">{L("Done — ")}{formatBytes(result.size)}</p>
          <button onClick={() => downloadBlob(result.blob, "merged.mp4", "video/mp4")} className="tool-btn tool-btn-primary">
            <Download className="h-4 w-4" />{L("Download merged MP4")}
          </button>
        </div>
      )}
    </div>
  );
}

async function ignore(run: () => Promise<unknown>) {
  try {
    await run();
  } catch {
    /* The file is not there yet, or it was already removed. */
  }
}

function errText(e: unknown): string {
  if (e && typeof e === "object" && "message" in e && (e as { message?: unknown }).message) {
    return String((e as { message?: unknown }).message);
  }
  return String(e);
}
