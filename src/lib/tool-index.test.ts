import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FILE_TOOL_EXAMPLES } from "./file-tool-examples.ts";
import { getToolContent } from "./tool-content.ts";
import { getRelatedGuides } from "./related-guides.ts";
import { DIRECTORY_POST_SLUGS, isDirectoryPost, postPageIndexable } from "./post-index.ts";
import { parseLinks, posts } from "./posts.ts";
import { indexableFileTools, isEmbeddedThirdParty, isIndexableFileTool, noindexUtilityTools, toolPageIndexable } from "./tool-index.ts";
import { tools, visibleTools } from "./tools-data.ts";

test("file tools stay indexable and generic utilities do not", () => {
  const indexable = indexableFileTools();
  const hidden = noindexUtilityTools();
  assert.equal(indexable.length + hidden.length, visibleTools.length);
  assert.ok(indexable.length > 0);
  assert.ok(hidden.length > indexable.length);

  for (const slug of ["compress-pdf", "pdf-toolkit", "image-compressor", "image-format-converter", "video-trimmer", "video-merger", "audio-converter", "audio-trimmer", "favicon-generator", "add-subtitles", "video-frame-capture"]) {
    assert.equal(isIndexableFileTool(slug), true, slug);
    assert.equal(toolPageIndexable("en", `/tools/${slug}/`, slug), true, slug);
    assert.equal(isEmbeddedThirdParty(slug), false, slug);
  }
  for (const slug of ["dice-roller", "emoji-picker", "pomodoro-timer", "morse-code", "rot13-encoder", "bmi-calculator", "length-converter", "prime-checker", "archive-tool", "excel-converter", "viral-video-studio", "teleprompter", "subtitle-editor", "data-converter", "pilko-frame-studio", "openreel-video-editor"]) {
    assert.equal(isIndexableFileTool(slug), false, slug);
    assert.equal(toolPageIndexable("en", `/tools/${slug}/`, slug), false, slug);
    assert.ok(visibleTools.some((tool) => tool.slug === slug), slug);
  }
  for (const slug of ["pilko-frame-studio", "openreel-video-editor", "viral-video-studio"]) {
    assert.equal(isEmbeddedThirdParty(slug), true, slug);
  }
  for (const tool of tools.filter((entry) => entry.redirect)) {
    assert.equal(isIndexableFileTool(tool.slug), false, tool.slug);
  }
  assert.equal(toolPageIndexable("zh", "/tools/compress-pdf/", "compress-pdf"), false);
});

test("every indexable file tool has a worked example and utilities do not", () => {
  const exampleSlugs = Object.keys(FILE_TOOL_EXAMPLES).sort();
  const indexableSlugs = indexableFileTools().map((tool) => tool.slug).sort();
  const keptOnEmbeddedPages = ["openreel-video-editor", "pilko-frame-studio"];
  assert.deepEqual(
    exampleSlugs,
    [...indexableSlugs, ...keptOnEmbeddedPages].sort(),
  );
  for (const slug of keptOnEmbeddedPages) {
    assert.equal(isIndexableFileTool(slug), false, slug);
  }

  for (const slug of indexableSlugs) {
    const example = getToolContent(slug).example ?? "";
    assert.ok(example.length > 200, slug);
    assert.equal(example.includes("\n\n"), true, slug);
    assert.doesNotMatch(example, /\d+(?:\.\d+)?\s*(?:KB|MB|GB)\b/i, slug);
    assert.doesNotMatch(example, /\d+\s*%/, slug);
    assert.doesNotMatch(example, /not available yet/i, slug);
    assert.doesNotMatch(example, /saved about|shrank by|reduced by \d/i, slug);
  }
  for (const tool of noindexUtilityTools()) {
    if (keptOnEmbeddedPages.includes(tool.slug)) continue;
    assert.equal(getToolContent(tool.slug).example, undefined, tool.slug);
  }

  const compress = getToolContent("compress-pdf").example ?? "";
  assert.match(compress, /JPEG 2000/);
  assert.match(compress, /original size/);
  assert.match(compress, /quality 0\.72/);
  assert.match(compress, /1200 pixel/);
  const image = getToolContent("image-compressor").example ?? "";
  assert.match(image, /starts at 75/);
  assert.match(image, /not a PNG quantizer/);
});

test("directory posts stay reachable and are not indexable", () => {
  assert.equal(DIRECTORY_POST_SLUGS.length, 6);
  for (const slug of DIRECTORY_POST_SLUGS) {
    assert.equal(posts.some((post) => post.slug === slug), true, slug);
    assert.equal(isDirectoryPost(slug), true, slug);
    assert.equal(postPageIndexable("en", slug), false, slug);
  }
  for (const slug of ["base64-is-not-encryption", "shrink-a-pdf-for-email", "which-image-file-to-send", "prepare-a-video-without-uploading", "wcag-contrast-ratio-formula"]) {
    assert.equal(isDirectoryPost(slug), false, slug);
    assert.equal(postPageIndexable("en", slug), true, slug);
  }
  assert.equal(postPageIndexable("zh", "shrink-a-pdf-for-email"), false);

  const pdfGuides = getRelatedGuides("compress-pdf");
  assert.ok(pdfGuides.some((guide) => guide.slug === "shrink-a-pdf-for-email"));
  assert.equal(pdfGuides.some((guide) => isDirectoryPost(guide.slug)), false);

  const base64Guides = getRelatedGuides("base64-encoder");
  assert.ok(base64Guides.some((guide) => guide.slug === "base64-is-not-encryption"));
  assert.equal(base64Guides.every((guide) => !isDirectoryPost(guide.slug)), true);

  const diceGuides = getRelatedGuides("dice-roller");
  assert.ok(diceGuides.some((guide) => isDirectoryPost(guide.slug)));

  const blogIndex = readFileSync(new URL("../app/(public)/blog/page.tsx", import.meta.url), "utf8");
  assert.equal(blogIndex.includes("Which page to open"), false);
  assert.equal(blogIndex.includes("choosers"), false);

  const moved = parseLinks("Use the [[json-formatter|JSON Formatter]] and the [[json-validator|JSON Validator]].");
  assert.equal(moved.find((part) => part.text === "JSON Formatter")?.href, "/tools/data-converter/");
  assert.equal(moved.find((part) => part.text === "JSON Validator")?.href, "/tools/data-converter/");
  assert.equal(parseLinks("[[blog:base64-is-not-encryption|guide]]")[0]?.href, "/blog/base64-is-not-encryption/");
  assert.equal(parseLinks("[[base64-encoder|Base64]]")[0]?.href, "/tools/base64-encoder/");
});

test("visitor pages do not repeat the admin status notes", () => {
  const files = [
    "../app/(public)/page.tsx",
    "../app/(public)/about/page.tsx",
    "../app/(public)/contact/page.tsx",
    "../app/(public)/pricing/page.tsx",
    "../app/(public)/pricing/success/page.tsx",
    "../app/(public)/privacy/page.tsx",
    "../components/shared/consent-banner.tsx",
    "../components/file-category-page.tsx",
    "../components/billing/pricing-account.tsx",
    "../components/home-page.tsx",
    "./site-meta.ts",
    "./llms-txt.ts",
    "./billing.ts",
    "./file-guides.ts",
    "./tool-seo.ts",
    "./tool-content.ts",
  ];
  const banned = /Purchase is not available yet|purchase is not available yet|Buying Pro is not available|ad slots are empty|Ad slots are empty|visible ad slots|static redirects|language-prefix URLs|former language prefix/i;
  for (const file of files) {
    const text = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.doesNotMatch(text, banned, file);
  }
});
