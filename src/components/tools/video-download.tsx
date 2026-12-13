"use client";

import { useState } from "react";
import { Download, Link2, Loader2 } from "lucide-react";

/**
 * Production uses the deployed first-party proxy on Cloudflare Pages.
 * NEXT_PUBLIC_VIDEO_PARSE_URL can override it.
 * On localhost / 127.0.0.1, fall back to the local proxy script on :8787.
 */
function resolveParseUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_VIDEO_PARSE_URL || "").trim();
  if (configured) return configured;
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://127.0.0.1:8787/parse";
    }
  }
  return "https://toolbox-hub-video-parse.pages.dev/parse";
}

type Platform = "douyin" | "kuaishou" | "bilibili" | "xiaohongshu" | "unknown";

function extractUrl(text: string): string {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0].replace(/[),.;]+$/, "") : text.trim();
}

function platformOf(url: string): Platform {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return "unknown";
  }
  if (host === "douyin.com" || host.endsWith(".douyin.com") || host.endsWith(".iesdouyin.com")) return "douyin";
  if (host === "kuaishou.com" || host.endsWith(".kuaishou.com") || host.endsWith(".gifshow.com")) return "kuaishou";
  if (host === "bilibili.com" || host.endsWith(".bilibili.com") || host === "b23.tv") return "bilibili";
  if (host === "xiaohongshu.com" || host.endsWith(".xiaohongshu.com") || host === "xhslink.com" || host.endsWith(".xhslink.com")) return "xiaohongshu";
  return "unknown";
}

const PLATFORM_LABEL: Record<Exclude<Platform, "unknown">, string> = {
  douyin: "Douyin",
  kuaishou: "Kuaishou",
  bilibili: "Bilibili",
  xiaohongshu: "Xiaohongshu",
};

interface ParseResult {
  success?: boolean;
  error?: string;
  downloadUrl?: string;
  videoUrl?: string;
  title?: string;
  coverUrl?: string;
  images?: string[];
}


function absolutizeMediaUrl(value: string): string {
  if (!value) return value;
  if (value.startsWith("/")) return `https://wenankuai.com${value}`;
  return value;
}

function normalizeResult(data: ParseResult): ParseResult {
  return {
    ...data,
    downloadUrl: data.downloadUrl ? absolutizeMediaUrl(data.downloadUrl) : data.downloadUrl,
    videoUrl: data.videoUrl ? absolutizeMediaUrl(data.videoUrl) : data.videoUrl,
    coverUrl: data.coverUrl ? absolutizeMediaUrl(data.coverUrl) : data.coverUrl,
    images: Array.isArray(data.images) ? data.images.map(absolutizeMediaUrl) : data.images,
  };
}

export default function VideoDownload() {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ParseResult | null>(null);

  const url = extractUrl(input);
  const platform = input.trim() ? platformOf(url) : null;

  async function parse() {
    setError("");
    setResult(null);
    if (!url) {
      setError("Paste a video link first.");
      return;
    }
    if (platformOf(url) === "unknown") {
      setError("This platform is not supported. Use a Douyin, Kuaishou, Bilibili, or Xiaohongshu link.");
      return;
    }
    const parseUrl = resolveParseUrl();
    if (!parseUrl) {
      setError("The download service is not connected on this site yet. A first-party proxy still needs to be deployed.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(parseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await response.json()) as ParseResult;
      if (!response.ok && !data?.error) {
        setError("Could not get a download link.");
        return;
      }
      if (!data.success) {
        setError(data.error || "Could not get a download link.");
        return;
      }
      setResult(normalizeResult(data));
    } catch {
      setError("The download service could not be reached from this site.");
    } finally {
      setBusy(false);
    }
  }

  const video = result?.downloadUrl || result?.videoUrl || "";
  const images = Array.isArray(result?.images) ? result.images : [];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <label className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl border bg-card px-4">
          <Link2 className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void parse();
            }}
            placeholder="Paste a Douyin, Kuaishou, Bilibili, or Xiaohongshu link"
            className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none"
          />
        </label>
        <button
          type="button"
          onClick={() => void parse()}
          disabled={busy || !input.trim()}
          className="tool-btn tool-btn-primary min-h-14 justify-center px-5"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {busy ? "Getting link…" : "Get download link"}
        </button>
      </div>
      <p className="text-center text-xs leading-5 text-muted-foreground">
        {platform && platform !== "unknown"
          ? `Recognized: ${PLATFORM_LABEL[platform]}`
          : platform === "unknown"
            ? "Unsupported platform. Douyin, Kuaishou, Bilibili, and Xiaohongshu links only."
            : "Works with Douyin, Kuaishou, Bilibili, and Xiaohongshu share links. Videos and image posts can be downloaded."}
      </p>
      {error ? (
        <p role="alert" className="text-center text-sm leading-6 text-red-600">
          {error}
        </p>
      ) : null}
      {result && (video || images.length > 0) ? (
        <div className="space-y-3 rounded-2xl border bg-card p-4">
          {result.title ? <p className="text-sm font-medium">{result.title}</p> : null}
          {video ? (
            <a href={video} target="_blank" rel="noopener noreferrer" className="tool-btn tool-btn-primary w-full justify-center">
              <Download className="h-4 w-4" />
              Download video
            </a>
          ) : null}
          {images.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {images.map((src, index) => (
                <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border">
                  <img src={src} alt={`Image ${index + 1}`} referrerPolicy="no-referrer" className="aspect-square h-full w-full object-cover" />
                </a>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
