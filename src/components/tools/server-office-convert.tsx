"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { recordJob } from "@/lib/job-history";
import { PdfMessage, formatBytes, errorMessage } from "./pdf-job-ui";

/**
 * Production convert service (Railway).
 * Override with NEXT_PUBLIC_PDF_CONVERT_URL (origin only, no trailing slash).
 * localhost / 127.0.0.1 keep using the local service on port 8091.
 */
const PRODUCTION_CONVERT_URL = "https://toolbox-hub-pdf-convert-production.up.railway.app";
export function resolveConvertBase(): string {
  const configured = (process.env.NEXT_PUBLIC_PDF_CONVERT_URL || "").trim().replace(/\/$/, "");
  if (configured) return configured;
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://127.0.0.1:8091";
    }
  }
  return PRODUCTION_CONVERT_URL;
}

export type ConvertKind = "pdf-to-word" | "pdf-to-powerpoint" | "word-to-pdf" | "powerpoint-to-pdf";

const ENDPOINTS: Record<ConvertKind, string> = {
  "pdf-to-word": "/convert/pdf-to-word",
  "pdf-to-powerpoint": "/convert/pdf-to-powerpoint",
  "word-to-pdf": "/convert/word-to-pdf",
  "powerpoint-to-pdf": "/convert/powerpoint-to-pdf",
};

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function looksAllowed(file: File, acceptExt: string[]): boolean {
  const lower = file.name.toLowerCase();
  return acceptExt.some((ext) => lower.endsWith(ext));
}

export function ServerOfficeConvert({
  kind,
  slug,
  accept,
  acceptExt,
  acceptLabel,
  runLabel,
  outputExt,
}: {
  kind: ConvertKind;
  slug: string;
  accept: string;
  acceptExt: string[];
  acceptLabel: string;
  runLabel: string;
  outputExt: string;
}) {
  const { t } = useI18n();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  async function run() {
    setError("");
    setStatus("");
    if (!file) {
      setError(t("Choose a file first."));
      return;
    }
    if (!looksAllowed(file, acceptExt)) {
      setError(t("That file type is not supported for this tool."));
      return;
    }
    const base = resolveConvertBase();
    const endpoint = `${base}${ENDPOINTS[kind]}`;
    setBusy(true);
    setStatus(t("Uploading and converting on the server…"));
    const controller = new AbortController();
    abortRef.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 3 * 60 * 1000);
    try {
      // No preflight /health check: a busy conversion server can answer /health slowly,
      // and a slow or failed health check must not stop the upload. Only the conversion
      // request itself decides success or failure.
      const body = new FormData();
      body.append("file", file, file.name);
      let response: Response;
      try {
        response = await fetch(endpoint, { method: "POST", body, signal: controller.signal });
      } catch (err) {
        // The browser reports network failures (service down, CORS, connection lost) as TypeError.
        if (err instanceof TypeError) {
          throw new Error(t("The conversion service is unreachable. Please try again later."));
        }
        throw err;
      }
      if (!response.ok) {
        let detail = "";
        try {
          const data = (await response.json()) as { detail?: string; error?: string };
          detail = data.detail || data.error || "";
        } catch {
          detail = await response.text();
        }
        throw new Error(detail || `Conversion failed (HTTP ${response.status})`);
      }
      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") || "";
      const matched = /filename\*?=(?:UTF-8''|")?([^";]+)/i.exec(disposition);
      const outName = matched
        ? decodeURIComponent(matched[1].replace(/"/g, ""))
        : `${file.name.replace(/\.[^.]+$/, "") || "converted"}.${outputExt}`;
      downloadBlob(blob, outName);
      setStatus(t("Done. Your download should start. The server deletes the uploaded file after conversion."));
      recordJob(slug, `Converted to ${outName}`);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError(t("Conversion timed out. Try a smaller file."));
      } else {
        setError(errorMessage(err, t("Conversion failed.")));
      }
      setStatus("");
    } finally {
      window.clearTimeout(timer);
      abortRef.current = null;
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm leading-6 text-foreground">
        {t(
          "This tool uploads your file to the conversion server. The server converts it and deletes the upload afterward. Other PDF tools on this site keep files in the browser instead.",
        )}
      </p>
      <label className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-8 transition-all hover:border-primary hover:bg-muted/30">
        <Upload className="h-8 w-8 text-muted-foreground" />
        <p className="text-center text-sm text-muted-foreground">{acceptLabel}</p>
        <input
          type="file"
          accept={accept}
          className="hidden"
          data-testid="office-file"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setError("");
            setStatus("");
          }}
        />
        {file ? (
          <p className="max-w-full truncate text-xs text-muted-foreground">
            {file.name} ({formatBytes(file.size)})
          </p>
        ) : null}
      </label>
      <button
        type="button"
        disabled={busy || !file}
        onClick={() => void run()}
        data-testid="office-run"
        className="tool-btn tool-btn-primary"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? t("Working…") : runLabel}
      </button>
      {error ? <PdfMessage tone="error">{error}</PdfMessage> : null}
      {status ? <PdfMessage tone="status">{status}</PdfMessage> : null}
    </div>
  );
}
