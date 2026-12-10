import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FILE_TOOL_EXAMPLES } from "./file-tool-examples.ts";
import { getToolContent } from "./tool-content.ts";
import { indexableFileTools, isIndexableFileTool, noindexUtilityTools, toolPageIndexable } from "./tool-index.ts";
import { tools, visibleTools } from "./tools-data.ts";

test("file tools stay indexable and generic utilities do not", () => {
  const indexable = indexableFileTools();
  const hidden = noindexUtilityTools();
  assert.equal(indexable.length + hidden.length, visibleTools.length);
  assert.ok(indexable.length > 0);
  assert.ok(hidden.length > indexable.length);

  for (const slug of ["compress-pdf", "pdf-toolkit", "image-compressor", "image-format-converter", "video-trimmer", "video-merger", "audio-converter", "audio-trimmer", "favicon-generator", "add-subtitles", "openreel-video-editor"]) {
    assert.equal(isIndexableFileTool(slug), true, slug);
    assert.equal(toolPageIndexable("en", `/tools/${slug}/`, slug), true, slug);
  }
  for (const slug of ["dice-roller", "emoji-picker", "pomodoro-timer", "morse-code", "rot13-encoder", "bmi-calculator", "length-converter", "prime-checker", "archive-tool", "excel-converter", "viral-video-studio", "teleprompter", "subtitle-editor", "data-converter"]) {
    assert.equal(isIndexableFileTool(slug), false, slug);
    assert.equal(toolPageIndexable("en", `/tools/${slug}/`, slug), false, slug);
    assert.ok(visibleTools.some((tool) => tool.slug === slug), slug);
  }
  for (const tool of tools.filter((entry) => entry.redirect)) {
    assert.equal(isIndexableFileTool(tool.slug), false, tool.slug);
  }
  assert.equal(toolPageIndexable("zh", "/tools/compress-pdf/", "compress-pdf"), false);
});

test("every indexable file tool has a worked example and utilities do not", () => {
  const exampleSlugs = Object.keys(FILE_TOOL_EXAMPLES).sort();
  const indexableSlugs = indexableFileTools().map((tool) => tool.slug).sort();
  assert.deepEqual(exampleSlugs, indexableSlugs);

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
