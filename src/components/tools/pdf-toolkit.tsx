"use client";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import I18nLink from "@/components/i18n-link";
import { PDF_STANDALONE } from "@/lib/file-catalog";
import { useI18n } from "@/lib/i18n";
import { PDF_MODE_IDS, isPdfModeId, type PdfModeId } from "@/lib/pdf-modes";
import { Upload, Loader2, Merge, Scissors, Image as ImageIcon, Type, FileDown } from "lucide-react";
import { BatchNote } from "@/components/billing/batch-note";
import { usePro } from "@/components/billing/use-pro";
import { FREE_FILE_BATCH, PRO_FILE_BATCH, decideBatch } from "@/lib/billing";
import { recordJob } from "@/lib/job-history";

// pdf-lib / jszip / pdf.js 都等用户真正执行时再加载。
// 静态 import 会在打开 PDF 页时就下载约 200KB（gzip），而合并或拆分之前用不到。
async function loadPdfLib() {
  const { PDFDocument } = await import("pdf-lib");
  return PDFDocument;
}

async function loadJSZip() {
  const { default: JSZip } = await import("jszip");
  return JSZip;
}

// pdf.js 仅在浏览器端按需加载，避免 SSR 预渲染时在 Node 环境中求值（其依赖 Node 22+ 全局 Iterator）
async function loadPdfjs() {
  const mod = await import("pdfjs-dist");
  mod.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return mod;
}

type Mode = PdfModeId;

function fmtBytes(n: number): string {
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  return (n / 1024 / 1024).toFixed(2) + " MB";
}

function parsePages(spec: string, total: number): number[] {
  const out = new Set<number>();
  for (const part of spec.split(/[,\s]+/).filter(Boolean)) {
    if (part.includes("-")) {
      const [a, b] = part.split("-").map((x) => parseInt(x, 10));
      if (!isNaN(a) && !isNaN(b)) for (let i = Math.max(1, a); i <= Math.min(total, b); i++) out.add(i);
    } else {
      const n = parseInt(part, 10);
      if (!isNaN(n) && n >= 1 && n <= total) out.add(n);
    }
  }
  return [...out].sort((x, y) => x - y);
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const MODE_META: Record<Mode, { label: string; icon: ReactNode }> = {
  merge: { label: "Merge", icon: <Merge className="h-4 w-4" /> },
  split: { label: "Split", icon: <Scissors className="h-4 w-4" /> },
  img2pdf: { label: "Images → PDF", icon: <ImageIcon className="h-4 w-4" /> },
  pdf2img: { label: "PDF → Images", icon: <FileDown className="h-4 w-4" /> },
  pdf2text: { label: "PDF → Text", icon: <Type className="h-4 w-4" /> },
};

const MODES: { id: Mode; label: string; icon: ReactNode }[] = PDF_MODE_IDS.map((id) => ({
  id,
  ...MODE_META[id],
}));

function modeFromLocation(): Mode | null {
  const id = window.location.hash.replace(/^#/, "");
  return isPdfModeId(id) ? id : null;
}

const STANDALONE_PATH: Record<Mode, string> = {
  merge: "/tools/merge-pdf/",
  split: "/tools/split-pdf/",
  img2pdf: "/tools/images-to-pdf/",
  pdf2img: "/tools/pdf-to-images/",
  pdf2text: "/tools/pdf-to-text/",
};

export function MergePdfTool() {
  return <PdfToolkit forcedMode="merge" />;
}
export function SplitPdfTool() {
  return <PdfToolkit forcedMode="split" />;
}
export function ImagesToPdfTool() {
  return <PdfToolkit forcedMode="img2pdf" />;
}
export function PdfToImagesTool() {
  return <PdfToolkit forcedMode="pdf2img" />;
}
export function PdfToTextTool() {
  return <PdfToolkit forcedMode="pdf2text" />;
}

export default function PdfToolkit({ forcedMode }: { forcedMode?: Mode } = {}) {
  const { t } = useI18n();
  const standalone = Boolean(forcedMode);
  // 静态 HTML 里就要有表单。mode 先按 merge 输出，hash 由样式选中，
  // 水合之后再收成当前操作。不要先渲染一块空白卡片。
  const [mode, setMode] = useState<Mode>(forcedMode ?? "merge");
  const [hashReady, setHashReady] = useState(Boolean(forcedMode));

  // Old /tools/pdf-toolkit/#split links go to the standalone page for that job.
  useEffect(() => {
    if (forcedMode) {
      setMode(forcedMode);
      setHashReady(true);
      return;
    }
    const apply = () => {
      const next = modeFromLocation();
      if (next) {
        window.location.replace(STANDALONE_PATH[next]);
        return;
      }
      setMode("merge");
      setHashReady(true);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [forcedMode]);

  const selectMode = (id: Mode) => {
    setMode(id);
    setHashReady(true);
    const nextHash = `#${id}`;
    if (window.location.hash === nextHash) return;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${nextHash}`);
  };
  const [busyMode, setBusyMode] = useState<Mode | null>(null);
  const [statusByMode, setStatusByMode] = useState<Partial<Record<Mode, string>>>({});
  const [text, setText] = useState("");

  const run = (jobMode: Mode, fn: (report: (message: string) => void) => Promise<void>) => {
    const report = (message: string) => {
      setStatusByMode((prev) => ({ ...prev, [jobMode]: message }));
    };
    setBusyMode(jobMode);
    report("");
    void (async () => {
      try {
        await fn(report);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : String(e);
        report("Error: " + message);
      } finally {
        setBusyMode((current) => (current === jobMode ? null : current));
      }
    })();
  };

  const merge = (files: File[]) =>
    run("merge", async (report) => {
      if (files.length < 2) return report("Select at least two PDF files.");
      const PDFDocument = await loadPdfLib();
      const out = await PDFDocument.create();
      for (const f of files) {
        const src = await PDFDocument.load(await f.arrayBuffer());
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), "merged.pdf");
      report(`Merged ${files.length} files → merged.pdf (${fmtBytes(bytes.length)})`);
      recordJob("pdf-toolkit", `Merged ${files.length} PDFs`);
    });

  const split = (file: File, spec: string, allSeparate: boolean) =>
    run("split", async (report) => {
      const PDFDocument = await loadPdfLib();
      const src = await PDFDocument.load(await file.arrayBuffer());
      const total = src.getPageCount();
      if (allSeparate) {
        const JSZip = await loadJSZip();
        const zip = new JSZip();
        for (let i = 1; i <= total; i++) {
          const d = await PDFDocument.create();
          const [p] = await d.copyPages(src, [i - 1]);
          d.addPage(p);
          zip.file(`page-${i}.pdf`, await d.save());
        }
        downloadBlob(await zip.generateAsync({ type: "blob" }), "split-pages.zip");
        report(`Split into ${total} separate pages.`);
      } else {
        const idx = parsePages(spec, total).map((n) => n - 1);
        if (idx.length === 0) return report("No valid pages selected.");
        const d = await PDFDocument.create();
        const ps = await d.copyPages(src, idx);
        ps.forEach((p) => d.addPage(p));
        const bytes = await d.save();
        downloadBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), "split.pdf");
        report(`Extracted ${idx.length} page(s) → split.pdf`);
      }
    });

  const img2pdf = (files: File[], maxW: number) =>
    run("img2pdf", async (report) => {
      if (files.length === 0) return report("Select image files.");
      const PDFDocument = await loadPdfLib();
      const doc = await PDFDocument.create();
      for (const f of files) {
        const bytes = await f.arrayBuffer();
        let img;
        if (f.type === "image/png") img = await doc.embedPng(bytes);
        else img = await doc.embedJpg(bytes);
        let { width, height } = img;
        if (maxW > 0 && width > maxW) {
          height = (height * maxW) / width;
          width = maxW;
        }
        const page = doc.addPage([width, height]);
        page.drawImage(img, { x: 0, y: 0, width, height });
      }
      const out = await doc.save();
      downloadBlob(new Blob([new Uint8Array(out)], { type: "application/pdf" }), "images.pdf");
      report(`Combined ${files.length} image(s) → images.pdf (${fmtBytes(out.length)})`);
      recordJob("pdf-toolkit", `Combined ${files.length} images into a PDF`);
    });

  const pdf2img = (file: File, scale: number) =>
    run("pdf2img", async (report) => {
      const pdfjsLib = await loadPdfjs();
      const JSZip = await loadJSZip();
      const buf = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
      const zip = new JSZip();
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const vp = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width;
        canvas.height = vp.height;
        await page.render({ canvas, viewport: vp }).promise;
        const blob: Blob = await new Promise((r) => canvas.toBlob((b) => r(b!), "image/png"));
        zip.file(`page-${i}.png`, blob);
      }
      downloadBlob(await zip.generateAsync({ type: "blob" }), "pdf-pages.zip");
      report(`Rendered ${doc.numPages} page(s) to PNG → pdf-pages.zip`);
    });

  const pdf2text = (file: File) =>
    run("pdf2text", async (report) => {
      const pdfjsLib = await loadPdfjs();
      const buf = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
      let full = "";
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const tc = await page.getTextContent();
        full += tc.items.map((it: any) => it.str).join(" ") + "\n\n";
      }
      setText(full);
      downloadBlob(new Blob([full], { type: "text/plain;charset=utf-8" }), "extracted.txt");
      report(`Extracted text from ${doc.numPages} page(s).`);
    });

  const msg = statusByMode[mode] ?? "";
  const showPanel = (id: Mode) => !hashReady || mode === id;

  return (
    <div className={hashReady ? "relative space-y-5" : "pdf-hash-pending relative space-y-5"}>
      {PDF_MODE_IDS.map((id) => (
        <span key={id} id={id} className="pdf-mode-anchor" />
      ))}
      <nav aria-label={t("Other PDF tools")} className="flex gap-2 overflow-x-auto pb-1">
        {PDF_STANDALONE.map((item) => (
          <I18nLink key={item.href} href={item.href} className="inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-sm text-foreground hover:border-primary/40">
            {t(item.label)}
          </I18nLink>
        ))}
      </nav>
      {!standalone && (
        <div className="flex gap-2 overflow-x-auto pb-1 min-[380px]:flex-wrap min-[380px]:overflow-visible">
          {MODES.map((m) => (
            <a key={m.id} id={`pdf-mode-${m.id}`} href={STANDALONE_PATH[m.id]} data-pdf-tab={m.id} className="tool-btn tool-btn-secondary scroll-mt-28 shrink-0">
              {m.icon}{m.label}
            </a>
          ))}
        </div>
      )}

      {standalone && showPanel("merge") && <div data-pdf-panel="merge"><MergePanel busy={busyMode === "merge"} onRun={merge} /></div>}
      {standalone && showPanel("split") && <div data-pdf-panel="split"><SplitPanel busy={busyMode === "split"} onRun={split} /></div>}
      {standalone && showPanel("img2pdf") && <div data-pdf-panel="img2pdf"><Img2PdfPanel busy={busyMode === "img2pdf"} onRun={img2pdf} /></div>}
      {standalone && showPanel("pdf2img") && <div data-pdf-panel="pdf2img"><Pdf2ImgPanel busy={busyMode === "pdf2img"} onRun={pdf2img} /></div>}
      {standalone && showPanel("pdf2text") && <div data-pdf-panel="pdf2text"><Pdf2TextPanel busy={busyMode === "pdf2text"} onRun={pdf2text} /></div>}

      {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
      {mode === "pdf2text" && text && (
        <textarea readOnly value={text} className="tool-input w-full h-64" />
      )}
    </div>
  );
}

/* ── 子面板 ── */
function FileDrop({ accept, multiple, onFiles, label }: { accept: string; multiple: boolean; onFiles: (f: File[]) => void; label: string }) {
  const [names, setNames] = useState<string[]>([]);
  return (
    <label className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer hover:border-primary hover:bg-muted/30 transition-all">
      <Upload className="h-8 w-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground text-center">{label}</p>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const fs = Array.from(e.target.files || []);
          setNames(fs.map((f) => f.name));
          onFiles(fs);
        }}
      />
      {names.length > 0 && <p className="text-xs text-muted-foreground truncate max-w-full">{names.join(", ")}</p>}
    </label>
  );
}

function MergePanel({ busy, onRun }: { busy: boolean; onRun: (f: File[]) => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [trimmed, setTrimmed] = useState(false);
  // Merge uses the technical browser cap for everyone; the free 3-file cut does not apply here.
  const decision = decideBatch(files.length, false, PRO_FILE_BATCH, PRO_FILE_BATCH);
  const move = (index: number, delta: number) => {
    const next = index + delta;
    if (next < 0 || next >= files.length) return;
    const copy = files.slice();
    [copy[index], copy[next]] = [copy[next], copy[index]];
    setFiles(copy);
  };
  return (
    <div className="space-y-5">
      {files.length === 0 ? (
        <FileDrop
          accept="application/pdf"
          multiple
          label="Select PDF files"
          onFiles={(picked) => {
            const pdfs = picked.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
            setTrimmed(pdfs.length > PRO_FILE_BATCH);
            setFiles(pdfs.slice(0, PRO_FILE_BATCH));
          }}
        />
      ) : (
        <div className="space-y-1">
          {files.map((file, index) => (
            <div key={`${file.name}-${file.size}-${index}`} className="flex items-center gap-3 py-1.5">
              <span className="min-w-0 flex-1 truncate text-base">{index + 1}. {file.name}</span>
              <button type="button" className="text-sm text-muted-foreground" onClick={() => move(index, -1)}>Move up</button>
              <button type="button" className="text-sm text-muted-foreground" onClick={() => move(index, 1)}>Move down</button>
              <button type="button" className="text-sm text-muted-foreground" onClick={() => setFiles(files.filter((_, i) => i !== index))}>Remove</button>
            </div>
          ))}
          <label className="tool-add-files mt-4 block cursor-pointer text-center text-[15px] font-semibold text-primary">
            Add files
            <input
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(event) => {
                const picked = Array.from(event.target.files || []).filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
                if (!picked.length) return;
                setFiles((current) => {
                  const next = [...current, ...picked];
                  setTrimmed(next.length > PRO_FILE_BATCH);
                  return next.slice(0, PRO_FILE_BATCH);
                });
                event.target.value = "";
              }}
            />
          </label>
        </div>
      )}
      {files.length === 0 && <p className="text-center text-[15px] leading-relaxed text-muted-foreground">You can also drop multiple PDF files here. They are merged in list order.</p>}
      {trimmed && <p className="text-sm text-muted-foreground">Kept the first {PRO_FILE_BATCH} files. That is the maximum for one run.</p>}
      <BatchNote decision={decision} noun="PDFs" proLimit={PRO_FILE_BATCH} />
      {files.length > 0 && (
        <button disabled={busy || files.length < 2} onClick={() => onRun(files.slice(0, decision.take))} className="tool-btn tool-btn-primary w-full justify-center">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Merge className="h-4 w-4" />}{files.length >= 2 ? `Merge ${Math.min(files.length, decision.take)} PDFs` : "Merge PDFs"}
        </button>
      )}
      <p className="text-center text-[13px] leading-relaxed text-muted-foreground">Merging runs in your browser. PDF files are not uploaded.</p>
    </div>
  );
}

function SplitPanel({ busy, onRun }: { busy: boolean; onRun: (f: File, spec: string, all: boolean) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [spec, setSpec] = useState("1-3");
  const [all, setAll] = useState(false);
  return (
    <div className="space-y-3">
      <FileDrop accept="application/pdf" multiple={false} label="Select a PDF to split" onFiles={(f) => setFile(f[0] || null)} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Split every page into a separate file
      </label>
      {!all && (
        <div>
          <label className="text-xs text-muted-foreground">Page range (e.g. 1-3, 5, 8-10)</label>
          <input value={spec} onChange={(e) => setSpec(e.target.value)} className="tool-input w-full" />
        </div>
      )}
      <button disabled={busy || !file} onClick={() => file && onRun(file, spec, all)} className="tool-btn tool-btn-primary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scissors className="h-4 w-4" />}Split PDF
      </button>
    </div>
  );
}

function Img2PdfPanel({ busy, onRun }: { busy: boolean; onRun: (f: File[], maxW: number) => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [trimmed, setTrimmed] = useState(false);
  const [maxW, setMaxW] = useState(1600);
  const isPro = usePro();
  const decision = decideBatch(files.length, isPro, FREE_FILE_BATCH, PRO_FILE_BATCH);
  const label = decision.status === "ok" ? `Build PDF from ${files.length} image(s)` : `Build PDF from the first ${decision.take} of ${files.length}`;
  return (
    <div className="space-y-3">
      <FileDrop
        accept="image/*"
        multiple
        label="Select images to combine into a PDF"
        onFiles={(picked) => {
          setTrimmed(picked.length > PRO_FILE_BATCH);
          setFiles(picked.slice(0, PRO_FILE_BATCH));
        }}
      />
      {trimmed && <p className="text-sm text-muted-foreground">Kept the first {PRO_FILE_BATCH} images. That is the maximum for one run.</p>}
      <BatchNote decision={decision} noun="images" proLimit={PRO_FILE_BATCH} />
      <div>
        <label className="text-xs text-muted-foreground">Max width (px, for compression; 0 = original)</label>
        <input type="number" value={maxW} onChange={(e) => setMaxW(+e.target.value)} className="tool-input w-full" />
      </div>
      <button disabled={busy || files.length === 0} onClick={() => onRun(files.slice(0, decision.take), maxW)} className="tool-btn tool-btn-primary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}{label}
      </button>
    </div>
  );
}

function Pdf2ImgPanel({ busy, onRun }: { busy: boolean; onRun: (f: File, scale: number) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [scale, setScale] = useState(2);
  return (
    <div className="space-y-3">
      <FileDrop accept="application/pdf" multiple={false} label="Select a PDF to render to images" onFiles={(f) => setFile(f[0] || null)} />
      <div>
        <label className="text-xs text-muted-foreground">Resolution scale: {scale}x</label>
        <input type="range" min={1} max={3} step={0.5} value={scale} onChange={(e) => setScale(+e.target.value)} className="w-full" />
      </div>
      <button disabled={busy || !file} onClick={() => file && onRun(file, scale)} className="tool-btn tool-btn-primary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}Render pages to PNG (ZIP)
      </button>
    </div>
  );
}

function Pdf2TextPanel({ busy, onRun }: { busy: boolean; onRun: (f: File) => void }) {
  const [file, setFile] = useState<File | null>(null);
  return (
    <div className="space-y-3">
      <FileDrop accept="application/pdf" multiple={false} label="Select a PDF to extract text from" onFiles={(f) => setFile(f[0] || null)} />
      <button disabled={busy || !file} onClick={() => file && onRun(file)} className="tool-btn tool-btn-primary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Type className="h-4 w-4" />}Extract text
      </button>
    </div>
  );
}
