import {
  PDFArray,
  PDFBool,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFStream,
  decodePDFRawStream,
} from "pdf-lib";
import { assertPages, loadPdf } from "./pdf-load";

export type CompressLevel = "regular" | "strong";

export type CompressProgressStage = "images" | "pages";

export type CompressResult = {
  bytes: Uint8Array;
  originalSize: number;
  newSize: number;
  imagesRecompressed: number;
  imagesAlreadySmall: number;
  imagesSkipped: number;
  /** Set when the download is a PDF rebuilt from JPEG page pictures. */
  pagesRasterized: number;
  keptOriginal: boolean;
};

export type ImageColorInfo = {
  components: 1 | 3;
  /** True when the original ColorSpace already matches 3-channel RGB JPEG output. */
  preserveColorSpace: boolean;
};

const LEVELS: Record<CompressLevel, { quality: number; maxEdge: number }> = {
  regular: { quality: 0.72, maxEdge: 2000 },
  strong: { quality: 0.42, maxEdge: 1200 },
};

/** When embedded-image recompression does not shrink the file, pages are rendered to JPEG. */
const RASTER_LEVELS: Record<CompressLevel, { quality: number; dpi: number }> = {
  // Tuned so a text-only A4 notice (~325 KB) gets smaller while staying readable.
  regular: { quality: 0.52, dpi: 72 },
  strong: { quality: 0.42, dpi: 60 },
};

const MAX_PIXELS = 16_000_000;

type ImageJob = { ref: PDFRef; stream: PDFRawStream };

type ProgressFn = (done: number, total: number, stage?: CompressProgressStage) => void;

function singleFilter(dict: PDFDict): "DCTDecode" | "FlateDecode" | null {
  const filter = dict.lookup(PDFName.of("Filter"));
  if (filter === PDFName.of("DCTDecode")) return "DCTDecode";
  if (filter === PDFName.of("FlateDecode")) return "FlateDecode";
  if (filter instanceof PDFArray && filter.size() === 1) {
    const only = filter.lookup(0);
    if (only === PDFName.of("DCTDecode")) return "DCTDecode";
    if (only === PDFName.of("FlateDecode")) return "FlateDecode";
  }
  return null;
}

function numberOf(dict: PDFDict, key: string): number | null {
  const value = dict.lookup(PDFName.of(key));
  return value instanceof PDFNumber ? value.asNumber() : null;
}

function parms(dict: PDFDict): { predictor: number; columns: number | null; colors: number | null } {
  const raw = dict.lookup(PDFName.of("DecodeParms"));
  if (!(raw instanceof PDFDict)) return { predictor: 1, columns: null, colors: null };
  return {
    predictor: numberOf(raw, "Predictor") ?? 1,
    columns: numberOf(raw, "Columns"),
    colors: numberOf(raw, "Colors"),
  };
}

/**
 * Inspect an image's ColorSpace so we can safely decode 1- and 3-channel
 * DeviceRGB, DeviceGray, and ICCBased images without corrupting CMYK or
 * stripping ICC color profiles.
 */
export function inspectColorSpace(dict: PDFDict): ImageColorInfo | null {
  let space = dict.lookup(PDFName.of("ColorSpace"));
  if (space instanceof PDFArray && space.size() === 1) {
    space = space.lookup(0);
  }
  if (space === PDFName.of("DeviceRGB")) {
    return { components: 3, preserveColorSpace: true };
  }
  if (space === PDFName.of("DeviceGray")) {
    return { components: 1, preserveColorSpace: false };
  }
  if (space instanceof PDFArray && space.size() >= 2) {
    const family = space.lookup(0);
    if (family === PDFName.of("ICCBased")) {
      const profile = space.lookup(1);
      if (profile instanceof PDFStream) {
        const n = numberOf(profile.dict, "N");
        if (n === 3) return { components: 3, preserveColorSpace: true };
        if (n === 1) return { components: 1, preserveColorSpace: false };
      }
    }
  }
  return null;
}

/**
 * Collect indirect object refs used as /SMask or /Mask by image XObjects.
 * Soft masks must stay single-channel grayscale (DeviceGray) and must not be
 * recompressed independently as RGB JPEGs.
 */
export function collectMaskRefs(doc: PDFDocument): Set<string> {
  const maskRefs = new Set<string>();
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    if (object.dict.lookup(PDFName.of("Subtype")) !== PDFName.of("Image")) continue;
    const smask = object.dict.get(PDFName.of("SMask"));
    if (smask instanceof PDFRef) maskRefs.add(smask.toString());
    const mask = object.dict.get(PDFName.of("Mask"));
    if (mask instanceof PDFRef) maskRefs.add(mask.toString());
  }
  return maskRefs;
}

function hasCustomDecode(dict: PDFDict, components: 1 | 3): boolean {
  const decode = dict.lookup(PDFName.of("Decode"));
  if (!decode) return false;
  if (!(decode instanceof PDFArray) || decode.size() !== components * 2) return true;
  for (let i = 0; i < components; i++) {
    const lo = decode.lookup(i * 2);
    const hi = decode.lookup(i * 2 + 1);
    if (!(lo instanceof PDFNumber) || !(hi instanceof PDFNumber)) return true;
    if (lo.asNumber() !== 0 || hi.asNumber() !== 1) return true;
  }
  return false;
}

/** PNG predictors 10–15, the form PDF uses for many Flate images. */
export function unfilterPng(data: Uint8Array, columns: number, rows: number, colors: number): Uint8Array | null {
  if (columns < 1 || rows < 1 || colors < 1) return null;
  const rowSize = columns * colors;
  if (data.length < (rowSize + 1) * rows) return null;
  const out = new Uint8Array(rowSize * rows);
  for (let y = 0; y < rows; y++) {
    const filter = data[y * (rowSize + 1)];
    const src = y * (rowSize + 1) + 1;
    const dst = y * rowSize;
    const prior = y > 0 ? dst - rowSize : -1;
    for (let x = 0; x < rowSize; x++) {
      const raw = data[src + x];
      const left = x >= colors ? out[dst + x - colors] : 0;
      const up = prior >= 0 ? out[prior + x] : 0;
      const upLeft = prior >= 0 && x >= colors ? out[prior + x - colors] : 0;
      let value = raw;
      if (filter === 1) value = (raw + left) & 255;
      else if (filter === 2) value = (raw + up) & 255;
      else if (filter === 3) value = (raw + Math.floor((left + up) / 2)) & 255;
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        const pred = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
        value = (raw + pred) & 255;
      } else if (filter !== 0) return null;
      out[dst + x] = value;
    }
  }
  return out;
}

function samplesFromFlate(stream: PDFRawStream, width: number, height: number, colors: number): Uint8Array | null {
  let decoded: Uint8Array;
  try {
    decoded = decodePDFRawStream(stream).decode();
  } catch {
    return null;
  }
  const info = parms(stream.dict);
  const columns = info.columns ?? width;
  const sampleColors = info.colors ?? colors;
  if (info.predictor >= 10 && info.predictor <= 15) return unfilterPng(decoded, columns, height, sampleColors);
  if (info.predictor === 1) {
    const expected = columns * height * sampleColors;
    if (decoded.length < expected) return null;
    return decoded.subarray(0, expected);
  }
  return null;
}

async function blobBytes(blob: Blob): Promise<Uint8Array> {
  return new Uint8Array(await blob.arrayBuffer());
}

async function canvasJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Uint8Array | null> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((value) => resolve(value), "image/jpeg", quality));
  return blob ? blobBytes(blob) : null;
}

async function jpegFromBitmap(
  source: Blob | ImageBitmap,
  width: number,
  height: number,
  quality: number,
  maxEdge: number,
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  const edge = Math.max(width, height);
  const scale = edge > maxEdge ? maxEdge / edge : 1;
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const bitmap =
    source instanceof Blob
      ? await createImageBitmap(source, {
          resizeWidth: w,
          resizeHeight: h,
          resizeQuality: "high",
          colorSpaceConversion: "none",
        })
      : source;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width || w;
    canvas.height = bitmap.height || h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const bytes = await canvasJpeg(canvas, quality);
    if (!bytes) return null;
    return { bytes, width: canvas.width, height: canvas.height };
  } finally {
    if (typeof bitmap.close === "function") bitmap.close();
  }
}

async function jpegFromSamples(
  samples: Uint8Array,
  width: number,
  height: number,
  colors: number,
  quality: number,
  maxEdge: number,
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  const edge = Math.max(width, height);
  const scale = edge > maxEdge ? maxEdge / edge : 1;
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = width;
  srcCanvas.height = height;
  const srcCtx = srcCanvas.getContext("2d");
  if (!srcCtx) return null;
  const image = srcCtx.createImageData(width, height);
  const pixels = width * height;
  if (colors === 1) {
    for (let i = 0; i < pixels; i++) {
      const value = samples[i];
      const dst = i * 4;
      image.data[dst] = value;
      image.data[dst + 1] = value;
      image.data[dst + 2] = value;
      image.data[dst + 3] = 255;
    }
  } else {
    for (let i = 0; i < pixels; i++) {
      const src = i * 3;
      const dst = i * 4;
      image.data[dst] = samples[src];
      image.data[dst + 1] = samples[src + 1];
      image.data[dst + 2] = samples[src + 2];
      image.data[dst + 3] = 255;
    }
  }
  srcCtx.putImageData(image, 0, 0);

  let target = srcCanvas;
  if (w !== width || h !== height) {
    const dstCanvas = document.createElement("canvas");
    dstCanvas.width = w;
    dstCanvas.height = h;
    const dstCtx = dstCanvas.getContext("2d");
    if (!dstCtx) return null;
    dstCtx.imageSmoothingEnabled = true;
    dstCtx.imageSmoothingQuality = "high";
    dstCtx.drawImage(srcCanvas, 0, 0, w, h);
    target = dstCanvas;
  }

  const bytes = await canvasJpeg(target, quality);
  return bytes ? { bytes, width: w, height: h } : null;
}

function originalResult(
  original: Uint8Array,
  counts: Pick<CompressResult, "imagesRecompressed" | "imagesAlreadySmall" | "imagesSkipped">,
): CompressResult {
  return {
    bytes: original,
    originalSize: original.length,
    newSize: original.length,
    imagesRecompressed: counts.imagesRecompressed,
    imagesAlreadySmall: counts.imagesAlreadySmall,
    imagesSkipped: counts.imagesSkipped,
    pagesRasterized: 0,
    keptOriginal: true,
  };
}

/**
 * Rebuild the PDF from JPEG renders of each page. Used only when embedded-image
 * recompression did not shrink the file. Selectable text is lost.
 */
async function rasterizePages(
  bytes: Uint8Array,
  level: CompressLevel,
  onProgress?: ProgressFn,
): Promise<{ bytes: Uint8Array; pages: number } | null> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const settings = RASTER_LEVELS[level];
  const scale = settings.dpi / 72;
  const src = await pdfjs.getDocument({ data: bytes }).promise;
  const out = await PDFDocument.create();
  const pageCount = src.numPages;
  assertPages(pageCount);

  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
    onProgress?.(pageNumber - 1, pageCount, "pages");
    const page = await src.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    // White backdrop so transparent PDF content does not become black JPEG.
    await page.render({ canvas, viewport, background: "#ffffff" }).promise;
    const jpeg = await canvasJpeg(canvas, settings.quality);
    page.cleanup();
    if (!jpeg) return null;
    const image = await out.embedJpg(jpeg);
    const pdfPage = out.addPage([base.width, base.height]);
    pdfPage.drawImage(image, { x: 0, y: 0, width: base.width, height: base.height });
  }
  onProgress?.(pageCount, pageCount, "pages");
  const saved = await out.save({ useObjectStreams: true, updateFieldAppearances: false });
  return { bytes: saved, pages: pageCount };
}

/**
 * Recompress embedded images inside the PDF. Text, fonts, soft masks, and
 * images this browser cannot decode (fax, JPEG 2000, CMYK) are left untouched.
 * When that path does not shrink the file, pages are rendered to JPEG and a
 * new PDF is built from those pictures, but only when the rebuild is smaller.
 * If neither method shrinks the file, the original bytes are returned.
 */
export async function compressPdf(
  bytes: Uint8Array,
  level: CompressLevel,
  onProgress?: ProgressFn,
): Promise<CompressResult> {
  if (typeof document === "undefined") throw new Error("Compress PDF runs in the browser.");
  // Keep an intact copy. pdf-lib may detach the ArrayBuffer it loads.
  const original = bytes.slice();
  const doc = await loadPdf(original.slice());
  assertPages(doc.getPageCount());
  const settings = LEVELS[level];
  const maskRefs = collectMaskRefs(doc);
  const jobs: ImageJob[] = [];
  for (const [ref, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    if (object.dict.lookup(PDFName.of("Subtype")) !== PDFName.of("Image")) continue;
    if (maskRefs.has(ref.toString())) continue;
    jobs.push({ ref, stream: object });
  }

  let imagesRecompressed = 0;
  let imagesAlreadySmall = 0;
  let imagesSkipped = 0;

  for (let index = 0; index < jobs.length; index++) {
    onProgress?.(index, jobs.length, "images");
    const { ref, stream } = jobs[index];
    const dict = stream.dict;
    const width = numberOf(dict, "Width");
    const height = numberOf(dict, "Height");
    const bits = numberOf(dict, "BitsPerComponent") ?? 8;
    const filter = singleFilter(dict);
    const colorInfo = inspectColorSpace(dict);
    const isStencilMask = dict.lookup(PDFName.of("ImageMask")) === PDFBool.True;
    const hasExplicitMask = dict.has(PDFName.of("Mask"));
    if (
      !width ||
      !height ||
      bits !== 8 ||
      !filter ||
      !colorInfo ||
      isStencilMask ||
      hasExplicitMask ||
      hasCustomDecode(dict, colorInfo.components)
    ) {
      imagesSkipped += 1;
      continue;
    }
    if (width * height > MAX_PIXELS) {
      imagesSkipped += 1;
      continue;
    }
    const hasSmask = dict.has(PDFName.of("SMask"));
    // Keep soft-masked images at their original dimensions so the mask stays aligned.
    const maxEdge = hasSmask ? Math.max(width, height) : settings.maxEdge;
    let encoded: { bytes: Uint8Array; width: number; height: number } | null = null;
    try {
      if (filter === "DCTDecode") {
        const jpegBytes = new Uint8Array(stream.contents.byteLength);
        jpegBytes.set(stream.contents);
        encoded = await jpegFromBitmap(new Blob([jpegBytes]), width, height, settings.quality, maxEdge);
      } else {
        const samples = samplesFromFlate(stream, width, height, colorInfo.components);
        if (!samples) {
          imagesSkipped += 1;
          continue;
        }
        encoded = await jpegFromSamples(samples, width, height, colorInfo.components, settings.quality, maxEdge);
      }
    } catch {
      encoded = null;
    }
    if (!encoded || encoded.bytes.length >= stream.contents.length) {
      if (encoded) imagesAlreadySmall += 1;
      else imagesSkipped += 1;
      continue;
    }
    // Never drop a soft mask if the browser returned unexpected dimensions.
    if (hasSmask && (encoded.width !== width || encoded.height !== height)) {
      imagesSkipped += 1;
      continue;
    }
    dict.set(PDFName.of("Width"), PDFNumber.of(encoded.width));
    dict.set(PDFName.of("Height"), PDFNumber.of(encoded.height));
    if (!colorInfo.preserveColorSpace) {
      dict.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"));
    }
    dict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
    dict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
    dict.delete(PDFName.of("DecodeParms"));
    dict.delete(PDFName.of("Decode"));
    doc.context.assign(ref, PDFRawStream.of(dict, encoded.bytes));
    imagesRecompressed += 1;
  }
  onProgress?.(jobs.length, jobs.length, "images");

  const counts = { imagesRecompressed, imagesAlreadySmall, imagesSkipped };
  let imageBytes: Uint8Array | null = null;
  let imageSize = original.length;

  if (imagesRecompressed > 0) {
    const saved = await doc.save({ useObjectStreams: true, updateFieldAppearances: false });
    if (saved.length < original.length) {
      imageBytes = saved;
      imageSize = saved.length;
    }
  }

  // Prefer the image path when it already shrank the file (keeps selectable text).
  if (imageBytes && imageSize < original.length) {
    return {
      bytes: imageBytes,
      originalSize: original.length,
      newSize: imageSize,
      ...counts,
      pagesRasterized: 0,
      keptOriginal: false,
    };
  }

  // Text-only (or already-small) PDFs: try rendering pages to JPEG.
  let raster: { bytes: Uint8Array; pages: number } | null = null;
  try {
    raster = await rasterizePages(original.slice(), level, onProgress);
  } catch {
    raster = null;
  }

  if (
    raster &&
    raster.bytes.length < original.length &&
    raster.bytes.length < imageSize
  ) {
    return {
      bytes: raster.bytes,
      originalSize: original.length,
      newSize: raster.bytes.length,
      ...counts,
      pagesRasterized: raster.pages,
      keptOriginal: false,
    };
  }

  return originalResult(original, counts);
}
