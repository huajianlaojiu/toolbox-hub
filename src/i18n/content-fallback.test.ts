import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { pickLocalizedToolContent } from "./pick-content.ts";
import { contentOverrides, getGenericTemplate, getToolContent, type ToolContent } from "../lib/tool-content.ts";
import { licenseActivationAvailable, purchaseAvailable } from "../lib/billing.ts";

function localized(lang: string, slug: string): ToolContent {
  const data = JSON.parse(readFileSync(new URL(`./content/${lang}.json`, import.meta.url), "utf8")) as {
    generic?: ToolContent;
    overrides?: Record<string, ToolContent>;
  };
  return pickLocalizedToolContent(getToolContent(slug), slug in contentOverrides, data.overrides?.[slug], data.generic);
}

const generic = getGenericTemplate();

test("a specific english page is not replaced by generic filler", () => {
  const english: ToolContent = {
    intro: "Compress the images inside a PDF.",
    howTo: [{ step: "Choose a PDF", detail: "Drop one file." }],
    faq: [],
  };
  const chosen = pickLocalizedToolContent(english, true, undefined, generic);
  assert.equal(chosen, english);
});

test("a real translation wins over the english source", () => {
  const english: ToolContent = { intro: "English", howTo: [], faq: [] };
  const spanish: ToolContent = { intro: "Español específico", howTo: [], faq: [] };
  assert.equal(pickLocalizedToolContent(english, true, spanish, generic), spanish);
});

test("a tool that is generic in english can use the translated generic template", () => {
  const chosen = pickLocalizedToolContent(generic, false, undefined, {
    ...generic,
    intro: "Plantilla genérica",
  });
  assert.equal(chosen.intro, "Plantilla genérica");
});

test("missing file-tool translations fall back to the english compressor copy", () => {
  for (const lang of ["es", "fr", "de", "zh", "pt", "ja"]) {
    const content = localized(lang, "compress-pdf");
    const blob = [content.intro, ...content.howTo.map((step) => `${step.step} ${step.detail}`)].join("\n");
    assert.match(blob, /recompress/i, lang);
    assert.match(blob, /Choose a PDF/, lang);
    assert.doesNotMatch(blob, /Introduce tus datos|Enter your data|hoja de cálculo|spreadsheet|ticket|输入您的数据|データを入力/i, lang);
  }
});

test("spanish rotate, organize, and crop pages are not the paste template", () => {
  for (const slug of ["rotate-pdf", "organize-pdf", "watermark-pdf", "image-cropper", "add-subtitles", "video-cropper"]) {
    const content = localized("es", slug);
    const steps = content.howTo.map((step) => step.step).join(" ");
    assert.equal(content.intro.includes("herramienta gratuita basada en navegador"), false, slug);
    assert.doesNotMatch(steps, /Introduce tus datos/, slug);
  }
});

test("an accurate spanish override is kept", () => {
  const content = localized("es", "loan-calculator");
  assert.match(content.intro, /préstamo|prestamo/i);
  assert.doesNotMatch(content.howTo[0]?.step ?? "", /Enter the loan/);
});

test("a stale or short translation is not treated as indexable", async () => {
  const { toolTranslationIndexable, localePathIndexable } = await import("../lib/locale-index.ts");
  assert.equal(toolTranslationIndexable("es", "word-counter"), false);
  assert.equal(toolTranslationIndexable("es", "image-compressor"), false);
  assert.equal(toolTranslationIndexable("es", "compress-pdf"), false);
  assert.equal(toolTranslationIndexable("zh", "word-counter"), false);
  // The corrected English loan page is longer than the Spanish override, which still describes separate fields.
  assert.equal(toolTranslationIndexable("es", "loan-calculator"), false);
  assert.equal(localePathIndexable("es", "/about/"), false);
  assert.equal(localePathIndexable("es", "/pdf/"), false);
  assert.equal(localePathIndexable("es", "/privacy/"), false);
  assert.equal(localePathIndexable("en", "/about/"), true);
  assert.equal(localePathIndexable("en", "/tools/loan-calculator/"), true);
  // 译文可以很长，仍然不收录。机器译文不再当作另一套网站。
  assert.equal(localePathIndexable("de", "/tools/loan-calculator/"), false);
  assert.equal(localePathIndexable("zh", "/blog/shrink-a-pdf-for-email/"), false);
  assert.equal(localePathIndexable("en", "/blog/shrink-a-pdf-for-email/"), true);
});

test("file decisions, guides, and tool alternatives point at real pages", async () => {
  const { PDF_DECISIONS, IMAGE_DECISIONS, VIDEO_DECISIONS, FILE_GUIDES } = await import("../lib/file-catalog.ts");
  const { toolAlternatives } = await import("../lib/tool-alternatives.ts");
  const { visibleTools, categories } = await import("../lib/tools-data.ts");
  const { posts } = await import("../lib/posts.ts");
  const { PDF_MODE_IDS } = await import("../lib/pdf-modes.ts");
  const slugs = new Set(visibleTools.map((tool) => tool.slug));
  const postSlugs = new Set(posts.map((post) => post.slug));
  const modes = new Set<string>(PDF_MODE_IDS);
  for (const item of [...PDF_DECISIONS, ...IMAGE_DECISIONS, ...VIDEO_DECISIONS]) {
    const match = /^\/tools\/([^/]+)\/$/.exec(item.href);
    assert.ok(match && slugs.has(match[1]), item.href);
    if (item.hash) assert.ok(modes.has(item.hash), item.hash);
  }
  assert.equal(new Set(FILE_GUIDES.map((guide) => guide.topic)).size, 3);
  for (const guide of FILE_GUIDES) {
    const match = /^\/blog\/([^/]+)\/$/.exec(guide.href);
    assert.ok(match && postSlugs.has(match[1]), guide.href);
  }
  const front = ["Document", "Image", "Video", "Audio", "File"];
  for (const category of front) assert.ok(categories.includes(category), category);
  for (const [slug, alternatives] of Object.entries(toolAlternatives)) {
    assert.ok(slugs.has(slug), slug);
    assert.ok(alternatives.length >= 2, slug);
    for (const alternative of alternatives) {
      if (!alternative.href) {
        assert.ok(alternative.when.length > 40, `${slug} note`);
        continue;
      }
      const match = /^\/tools\/([^/]+)\/$/.exec(alternative.href);
      assert.ok(match && slugs.has(match[1]) && match[1] !== slug, `${slug} -> ${alternative.href}`);
      if (alternative.hash) assert.ok(modes.has(alternative.hash), alternative.hash);
    }
  }
  for (const slug of ["compress-pdf", "pdf-toolkit", "image-compressor", "video-trimmer", "add-subtitles"]) {
    const content = getToolContent(slug);
    assert.ok(content.instead && content.instead.length >= 2, slug);
  }
});

test("purchase and license activation stay off until urls exist", () => {
  assert.equal(purchaseAvailable(), false);
  assert.equal(licenseActivationAvailable(), false);
});

test("the script studio embed is english and the pricing page hides internal names", () => {
  const studio = readFileSync(new URL("../../public/embed/viral-video-studio.html", import.meta.url), "utf8");
  assert.match(studio, /lang="en"/);
  assert.match(studio, /<h1>Viral Video Script Studio<\/h1>/);
  assert.equal(/[\u4e00-\u9fff]/.test(studio), false);
  const pricing = readFileSync(new URL("../app/(public)/pricing/page.tsx", import.meta.url), "utf8");
  const account = readFileSync(new URL("../components/billing/pricing-account.tsx", import.meta.url), "utf8");
  for (const source of [pricing, account]) {
    assert.equal(source.includes("NEXT_PUBLIC"), false);
    assert.equal(source.includes("pro-billing"), false);
  }
});
