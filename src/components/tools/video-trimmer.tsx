"use client";
import { useEffect, useRef, useState } from "react";
import { Upload, Download, Loader2, Scissors, FileVideo, RotateCcw } from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/bytes";
import { useI18n } from "@/lib/i18n";
import { clampTrimClock } from "@/lib/video-geometry";

function fmtTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = (s % 60).toFixed(1);
  return m + ":" + sec.padStart(4, "0");
}

function TrimResult({ url }: { url: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [clock, setClock] = useState({ current: 0, duration: 0 });

  const sync = () => {
    const video = ref.current;
    if (!video) return;
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const next = clampTrimClock(video.currentTime, duration);
    if (next.seekTo != null && Math.abs(video.currentTime - next.seekTo) > 0.02) {
      video.currentTime = next.seekTo;
    }
    setClock({ current: next.current, duration });
  };

  return (
    <>
      <video
        ref={ref}
        src={url}
        controls
        preload="metadata"
        className="w-full rounded-lg border max-h-48"
        onLoadedMetadata={sync}
        onDurationChange={sync}
        onTimeUpdate={sync}
        onSeeked={sync}
        onEnded={sync}
      />
      {clock.duration > 0 && (
        <p className="font-mono text-xs text-muted-foreground">
          {fmtTime(clock.current)} / {fmtTime(clock.duration)}
        </p>
      )}
    </>
  );
}

export default function VideoTrimmer() {
  const { L } = useI18n();

  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ url: string; blob: Blob; size: number } | null>(null);
  const [engineState, setEngineState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const enginePromise = useRef<Promise<unknown> | null>(null);

  const preloadEngine = () => {
    if (enginePromise.current) return enginePromise.current;
    setEngineState("loading");
    const pending = import("@/lib/ffmpeg")
      .then(({ loadFFmpeg }) => loadFFmpeg())
      .then((bundle) => {
        setEngineState("ready");
        return bundle;
      })
      .catch((err) => {
        enginePromise.current = null;
        setEngineState("error");
        throw err;
      });
    enginePromise.current = pending;
    return pending;
  };

  const handleFile = (f: File) => {
    setFile(f);
    setVideoUrl(URL.createObjectURL(f));
    setResult(null);
    setDuration(0);
    setStart(0);
    setEnd(0);
    // Start the ~32 MB engine download as soon as a clip is chosen, so Trim & export
    // does not wait for that download on the first click.
    void preloadEngine();
  };

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const run = async () => {
    if (!file || duration <= 0 || end - start < 0.1) return;
    setProcessing(true);
    setProgress(0);
    setResult(null);
    try {
      const { ffmpeg, fetchFile } = (await preloadEngine()) as {
        ffmpeg: any;
        fetchFile: (file: File | Blob | string) => Promise<Uint8Array | string>;
      };
      const onProg = ({ progress: p }: { progress: number }) => setProgress(Math.min(99, Math.round(p * 100)));
      ffmpeg.on("progress", onProg);

      const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
      const inputName = "input." + ext;
      await ffmpeg.writeFile(inputName, await fetchFile(file));

      const args = [
        "-ss", String(start),
        "-to", String(end),
        "-i", inputName,
        "-c", "copy",
        "-y", "output.mp4",
      ];
      await ffmpeg.exec(args);

      const data = await ffmpeg.readFile("output.mp4");
      // Copy out of the wasm heap. A view into that buffer can change before the
      // browser finishes reading it, which makes the preview duration wrong.
      const bytes = data instanceof Uint8Array ? new Uint8Array(data) : new Uint8Array();
      const blob = new Blob([bytes], { type: "video/mp4" });
      setResult({ url: URL.createObjectURL(blob), blob, size: blob.size });
      setProgress(100);
      await ffmpeg.deleteFile(inputName);
      await ffmpeg.deleteFile("output.mp4");
      ffmpeg.off("progress", onProg);
    } catch (e: any) {
      alert(L("Trim failed: ") + (e?.message || e));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      {!file ? (
        <label className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed p-12 cursor-pointer hover:border-primary hover:bg-muted/30 transition-all">
          <Upload className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{L("Drop a video or click to select")}</p>
          <input type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        </label>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <FileVideo className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm truncate">{file.name}</span>
            <span className="text-xs text-muted-foreground ml-auto">{formatBytes(file.size)}</span>
          </div>

          <video src={videoUrl} controls className="w-full rounded-lg border max-h-56" onLoadedMetadata={(e) => { const d = e.currentTarget.duration; setDuration(d); setStart(0); setEnd(d); }} />

          {duration > 0 && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>{L("Start")}: <b className="text-foreground font-mono">{fmtTime(start)}</b></span>
                  <span>{L("End")}: <b className="text-foreground font-mono">{fmtTime(end)}</b></span>
                </div>
                <input type="range" min={0} max={duration} step={0.1} value={start} onChange={(e) => { const v = Number(e.target.value); setStart(Math.min(v, end - 0.1)); }} className="w-full" />
                <input type="range" min={0} max={duration} step={0.1} value={end} onChange={(e) => { const v = Number(e.target.value); setEnd(Math.max(v, start + 0.1)); }} className="w-full mt-1" />
              </div>
              <p className="text-xs text-muted-foreground">{L("Clip length: " + (end - start).toFixed(1) + "s")}</p>
              <p className="text-xs text-muted-foreground" data-testid="trimmer-engine">
                {engineState === "loading"
                  ? L("Loading video engine in the background…")
                  : engineState === "ready"
                    ? L("Stream copy mode: engine ready")
                    : engineState === "error"
                      ? L("Video engine failed to load. Trim will retry when you export.")
                      : L("Stream copy mode: engine loads when you pick a file")}
              </p>
            </div>
          )}

          {processing && (
            <div className="space-y-1">
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-primary transition-all" style={{ width: progress + "%" }} />
              </div>
              <p className="text-xs text-muted-foreground">{L("Trimming...")} {progress}%</p>
            </div>
          )}

          <div className="flex gap-2">
            <button onClick={run} disabled={processing || duration <= 0} className="tool-btn tool-btn-primary">
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scissors className="h-4 w-4" />}
              {L("Trim & export")}
            </button>
            <button onClick={() => { setFile(null); setResult(null); setEngineState(enginePromise.current ? engineState : "idle"); }} className="tool-btn tool-btn-secondary">
              <RotateCcw className="h-4 w-4" />{L("Reset")}
            </button>
          </div>

          {result && (
            <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
              <p className="text-sm font-medium">{L("Done — ")}{formatBytes(result.size)}</p>
              <TrimResult url={result.url} />
              <button onClick={() => downloadBlob(result.blob, "trimmed-" + file.name.replace(/\.[^.]+$/, "") + ".mp4", "video/mp4")} className="tool-btn tool-btn-primary">
                <Download className="h-4 w-4" />{L("Download MP4")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
