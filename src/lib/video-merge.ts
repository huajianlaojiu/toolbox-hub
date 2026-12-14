/**
 * video-merge.ts — plan a concat that works for clips with different frame sizes.
 *
 * The concat filter refuses inputs whose width, height or SAR differ
 * ("Input link ... parameters ... do not match"). Phone clips often differ by a
 * few pixels (720x1268 vs 720x1280), so every clip is scaled to fit one common
 * canvas, padded, given square pixels, a common frame rate and a common audio
 * format before concat. Pure functions only, so they can be unit tested.
 */

export interface ClipInfo {
  width: number;
  height: number;
  /** Sample aspect ratio numerator / denominator (1/1 when unknown). */
  sarNum: number;
  sarDen: number;
  fps: number;
  hasAudio: boolean;
  /** Seconds, 0 when unknown. */
  duration: number;
  rotation: number;
}

export interface MergePlan {
  args: string[];
  width: number;
  height: number;
  fps: number;
}

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** Parse the log lines ffmpeg prints for `ffmpeg -i file`. */
export function parseProbeLog(lines: string[]): ClipInfo | null {
  let width = 0, height = 0, sarNum = 1, sarDen = 1, fps = 0, duration = 0, rotation = 0;
  let hasAudio = false;
  let foundVideo = false;
  for (const raw of lines) {
    const line = raw ?? "";
    const d = line.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (d && !duration) duration = Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]);
    if (/Stream #\d+:\d+.*: Audio:/.test(line)) hasAudio = true;
    if (!foundVideo && /Stream #\d+:\d+.*: Video:/.test(line) && !/attached pic/i.test(line)) {
      // Dimensions: "720x1268", optionally followed by "[SAR 1:1 DAR 180:317]".
      const m = line.match(/[,\s](\d{2,5})x(\d{2,5})(?:\s*\[SAR (\d+):(\d+)[^\]]*\])?/);
      if (m) {
        foundVideo = true;
        width = Number(m[1]);
        height = Number(m[2]);
        if (m[3] && m[4] && Number(m[3]) > 0 && Number(m[4]) > 0) {
          sarNum = Number(m[3]);
          sarDen = Number(m[4]);
        }
        const f = line.match(/([\d.]+)\s+fps/);
        if (f) fps = Number(f[1]);
        else {
          const t = line.match(/([\d.]+)\s+tbr/);
          if (t) fps = Number(t[1]);
        }
      }
    }
    const r = line.match(/rotation of (-?[\d.]+) degrees/) || line.match(/^\s*rotate\s*:\s*(-?\d+)/);
    if (r && foundVideo) rotation = Number(r[1]);
  }
  if (!foundVideo) return null;
  return { width, height, sarNum, sarDen, fps, hasAudio, duration, rotation };
}

function displaySize(c: ClipInfo): { w: number; h: number } {
  // ffmpeg autorotates on decode, so a 90/270 degree clip arrives swapped.
  const swap = Math.abs(Math.round(c.rotation / 90)) % 2 === 1;
  let w = swap ? c.height : c.width;
  const h = swap ? c.width : c.height;
  const sar = c.sarNum / c.sarDen;
  if (Number.isFinite(sar) && sar > 0) w = w * sar;
  return { w, h };
}

/**
 * Build ffmpeg args. names are the input file names already written to the FS.
 * Canvas = largest display width x largest display height, even.
 */
export function buildMergePlan(names: string[], clips: (ClipInfo | null)[]): MergePlan {
  const known = clips.filter((c): c is ClipInfo => !!c && c.width > 0 && c.height > 0);
  let width = 0, height = 0;
  for (const c of known) {
    const s = displaySize(c);
    width = Math.max(width, s.w);
    height = Math.max(height, s.h);
  }
  if (!width || !height) { width = 1280; height = 720; }
  width = even(width);
  height = even(height);

  const fpsList = known.map((c) => c.fps).filter((f) => f > 0 && f <= 120);
  let fps = fpsList.length ? Math.max(...fpsList) : 30;
  fps = Math.round(fps * 1000) / 1000;

  // If any clip could not be probed, assume it has audio only when all known ones do.
  const withAudio = !clips.every((c) => c && !c.hasAudio);

  const args: string[] = [];
  for (const n of names) args.push("-i", n);

  const parts: string[] = [];
  for (let i = 0; i < names.length; i++) {
    parts.push(
      `[${i}:v]scale=${width}:${height}:force_original_aspect_ratio=decrease:force_divisible_by=2,` +
      `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=${fps},format=yuv420p[v${i}]`,
    );
    if (withAudio) {
      const c = clips[i];
      // An unprobed clip is assumed to have audio; the caller retries with silence if that fails.
      const silent = c ? !c.hasAudio : false;
      if (silent) {
        const dur = c && c.duration > 0 ? `:duration=${c.duration.toFixed(3)}` : "";
        parts.push(`anullsrc=channel_layout=stereo:sample_rate=44100${dur},aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo[a${i}]`);
      } else {
        parts.push(`[${i}:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,aresample=async=1:first_pts=0[a${i}]`);
      }
    }
  }
  let tail = "";
  for (let i = 0; i < names.length; i++) tail += withAudio ? `[v${i}][a${i}]` : `[v${i}]`;
  tail += `concat=n=${names.length}:v=1:a=${withAudio ? 1 : 0}[outv]` + (withAudio ? "[outa]" : "");
  parts.push(tail);

  args.push("-filter_complex", parts.join(";"), "-map", "[outv]");
  if (withAudio) args.push("-map", "[outa]");
  args.push("-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p");
  if (withAudio) args.push("-c:a", "aac", "-b:a", "128k", "-ar", "44100");
  else args.push("-an");
  args.push("-movflags", "+faststart", "-y", "merged.mp4");
  return { args, width, height, fps };
}
