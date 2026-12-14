import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { categoryListingItems } from "./category-listings.ts";
import { toolAlternatives } from "./tool-alternatives.ts";
import { FILE_TOOL_EXAMPLES } from "./file-tool-examples.ts";
import { MORE_LINKS, VIDEO_DECISIONS, indexableVideoTools, videoTools } from "./file-catalog.ts";
import { hrefAllowedOnIndexablePost, relatedToolSlugs } from "./indexable-file-tools.ts";
import { aboutHeading, howHeading, whereHeading } from "./tool-headings.ts";
import { getToolContent } from "./tool-content.ts";
import { getRelatedGuides } from "./related-guides.ts";
import { DIRECTORY_POST_SLUGS, isDirectoryPost, postPageIndexable } from "./post-index.ts";
import { parseLinks, posts } from "./posts.ts";
import { siteFactRows, siteFaqItems } from "./site-meta.ts";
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

test("the video front door does not send people to noindex video tools", () => {
  const hidden = [
    "pilko-frame-studio",
    "openreel-video-editor",
    "viral-video-studio",
    "teleprompter",
    "subtitle-editor",
  ];
  assert.equal(videoTools().length, 18);
  assert.equal(indexableVideoTools().length, 13);
  for (const tool of videoTools()) {
    const listed = indexableVideoTools().some((item) => item.slug === tool.slug);
    assert.equal(listed, isIndexableFileTool(tool.slug), tool.slug);
  }
  for (const slug of hidden) {
    assert.equal(visibleTools.some((tool) => tool.slug === slug), true, slug);
    assert.equal(
      categoryListingItems("video").some((item) => item.url.endsWith(`/tools/${slug}/`)),
      false,
      slug,
    );
    assert.equal(
      VIDEO_DECISIONS.some((item) => item.href === `/tools/${slug}/`),
      false,
      slug,
    );
  }
  assert.equal(VIDEO_DECISIONS.some((item) => /purchase exists/i.test(item.when)), false);

  const guide = posts.find((post) => post.slug === "prepare-a-video-without-uploading");
  assert.ok(guide);
  const guideText = JSON.stringify(guide.blocks);
  assert.equal(guideText.includes("openreel-video-editor"), false);
  assert.equal(guideText.includes("pilko-frame-studio"), false);
  assert.equal(guideText.includes("OpenReel"), false);
  assert.equal(guideText.includes("Video Frame Studio"), false);
  const guideHrefs = guide.blocks.flatMap((block) =>
    [block.p, block.b, ...(block.l ?? [])].flatMap((text) => (text ? parseLinks(text) : [])),
  );
  assert.equal(guideHrefs.some((part) => part.href === "/tools/video-frame-capture/"), true);
  assert.equal(guideHrefs.some((part) => part.href === "/tools/add-subtitles/"), true);
  assert.equal(guideHrefs.some((part) => part.href === "/tools/subtitle-editor/"), false);
  assert.equal(
    toolAlternatives["subtitle-editor"].some((item) => item.href.includes("pilko-frame-studio")),
    false,
  );
  assert.equal(
    toolAlternatives["subtitle-editor"].some((item) => item.href === "/tools/video-frame-capture/"),
    true,
  );

  const frames = JSON.stringify(getToolContent("video-frame-capture"));
  assert.equal(frames.includes("Video Frame Studio"), false);
  assert.match(frames, /does not look for a hard cut/);

  const about = readFileSync(new URL("../app/(public)/about/page.tsx", import.meta.url), "utf8");
  const terms = readFileSync(new URL("../app/(public)/terms/page.tsx", import.meta.url), "utf8");
  const disclaimer = readFileSync(new URL("../app/(public)/disclaimer/page.tsx", import.meta.url), "utf8");
  const videoPage = readFileSync(new URL("../components/file-category-page.tsx", import.meta.url), "utf8");
  assert.equal(about.includes("may show third-party advertising"), false);
  assert.equal(about.includes("third-party advertising"), false);
  assert.match(about, /What a job costs/);
  assert.match(terms, /The Site does not display third-party advertising/);
  assert.equal(terms.includes("The Site displays third-party advertising"), false);
  assert.equal(disclaimer.includes("TikTok"), false);
  assert.equal(disclaimer.includes("Instagram"), false);
  assert.equal(disclaimer.includes("YouTube Thumbnail URLs"), false);
  assert.match(disclaimer, /no page that downloads a video or its audio from YouTube or any other streaming site/);
  assert.match(disclaimer, /browser workshop for PDFs, images, and videos/);
  assert.equal(disclaimer.includes("BMI"), false);
  assert.equal(disclaimer.includes("ROT13"), false);
  assert.equal(disclaimer.includes("general-purpose utilities"), false);
  const privacy = readFileSync(new URL("../app/(public)/privacy/page.tsx", import.meta.url), "utf8");
  assert.equal(privacy.includes("Pro flag"), false);
  assert.match(privacy, /does not offer a paid plan/);
  const directory = readFileSync(new URL("../app/(public)/tools/page.tsx", import.meta.url), "utf8");
  assert.equal(directory.includes("A single job stays free"), false);
  assert.match(directory, /The tools are free, and there is no paid plan/);
  const pricing = readFileSync(new URL("../app/(public)/pricing/page.tsx", import.meta.url), "utf8");
  assert.equal(pricing.includes("What is included in a free job?"), false);
  assert.match(pricing, /What does a job include\?/);
  for (const needle of ["OpenReel", "Video Frame Studio", "script workshop", "/tools/teleprompter/", "/tools/subtitle-editor/", "until purchase"]) {
    assert.equal(videoPage.includes(needle), false, needle);
  }
});

test("indexable pages do not link to noindex tools", () => {
  for (const link of MORE_LINKS) {
    const slug = link.href.split("/").filter(Boolean).at(-1) ?? "";
    assert.equal(isIndexableFileTool(slug), true, link.href);
  }
  assert.equal(hrefAllowedOnIndexablePost("/tools/subtitle-editor/"), false);
  assert.equal(hrefAllowedOnIndexablePost("/tools/md5-generator/"), false);
  assert.equal(hrefAllowedOnIndexablePost("/tools/add-subtitles/"), true);
  assert.equal(hrefAllowedOnIndexablePost("/blog/base64-is-not-encryption/"), true);
  assert.equal(hrefAllowedOnIndexablePost("/blog/everyday-utility-tools/"), false);

  for (const post of posts) {
    if (isDirectoryPost(post.slug)) continue;
    for (const block of post.blocks) {
      for (const text of [block.p, block.b, block.s, ...(block.l ?? [])]) {
        if (!text) continue;
        for (const part of parseLinks(text)) {
          if (!part.href || hrefAllowedOnIndexablePost(part.href)) continue;
          const slug = part.href.split("/").filter(Boolean).at(-1) ?? "";
          const blocked = part.href.startsWith("/blog/") ? isDirectoryPost(slug) : !isIndexableFileTool(slug);
          assert.equal(blocked, true, `${post.slug} ${part.href}`);
        }
      }
    }
  }

  const article = readFileSync(new URL("../components/post-article.tsx", import.meta.url), "utf8");
  assert.match(article, /hrefAllowedOnIndexablePost/);
  const burn = readFileSync(new URL("../components/tools/add-subtitles.tsx", import.meta.url), "utf8");
  assert.equal(burn.includes("/tools/subtitle-editor/"), false);
  assert.equal(
    toolAlternatives["add-subtitles"].some((item) => item.href?.includes("subtitle-editor")),
    false,
  );
  const fontNote = toolAlternatives["add-subtitles"].find((item) => !item.href);
  assert.match(fontNote?.when ?? "", /Japanese, Korean, Arabic, Hebrew, Thai, or emoji/);
  assert.match(fontNote?.when ?? "", /Keep unsupported words in the subtitle file you already have/);
  assert.match(fontNote?.when ?? "", /does not hand one back/);
  for (const item of toolAlternatives["add-subtitles"]) {
    if (!item.href) continue;
    const slug = item.href.split("/").filter(Boolean).at(-1) ?? "";
    assert.equal(isIndexableFileTool(slug), true, item.href);
  }

  assert.deepEqual(relatedToolSlugs("favicon-generator"), [
    "image-cropper",
    "image-format-converter",
    "image-resizer",
  ]);
  for (const slug of indexableFileTools().map((tool) => tool.slug)) {
    for (const related of relatedToolSlugs(slug)) {
      assert.equal(isIndexableFileTool(related), true, `${slug} -> ${related}`);
      assert.equal(["color-converter", "gradient-generator", "box-shadow-generator"].includes(related), false, related);
    }
  }
  assert.equal(relatedToolSlugs("audio-converter").includes("audio-trimmer"), true);
  assert.equal(relatedToolSlugs("image-compressor").includes("image-resizer"), true);
  for (const tool of indexableFileTools()) {
    for (const alternative of toolAlternatives[tool.slug] ?? []) {
      if (!alternative.href) continue;
      const target = alternative.href.split("/").filter(Boolean).at(-1) ?? "";
      assert.equal(isIndexableFileTool(target), true, `${tool.slug} -> ${alternative.href}`);
    }
  }
  const captions = JSON.stringify(getToolContent("add-subtitles"));
  assert.equal(captions.includes("Subtitle Editor"), false);
  const merger = JSON.stringify(getToolContent("video-merger"));
  assert.doesNotMatch(merger, /without Pro/i);
  assert.doesNotMatch(merger, /free tier/i);
  assert.doesNotMatch(merger, /free run/i);
});

test("verb-phrase tool headings stay grammatical and noun titles keep the article", () => {
  assert.equal(aboutHeading("Compress Image"), "About the image compressor");
  assert.equal(howHeading("Crop Video"), "How to use the video cropper");
  assert.equal(whereHeading("Resize Image"), "Where people use the image resizer");
  assert.equal(aboutHeading("Add Subtitles"), "About adding subtitles");
  assert.equal(howHeading("Add Page Numbers to a PDF"), "How to add page numbers to a PDF");
  assert.equal(aboutHeading("Organize PDF"), "About organizing a PDF");
  assert.equal(aboutHeading("Image to Base64"), "About converting an image to Base64");
  assert.equal(howHeading("Image to Text OCR"), "How to read text from an image");
  assert.equal(whereHeading("Video to GIF"), "Where people turn a video into a GIF");
  assert.equal(aboutHeading("Video to Audio"), "About saving audio from a video");
  assert.equal(aboutHeading("Video Compressor"), null);
  assert.equal(howHeading("Audio Trimmer"), null);
  assert.match(getToolContent("audio-trimmer").intro, /for an edit/);
  assert.doesNotMatch(getToolContent("audio-trimmer").intro, /for a edit/);
  const price = siteFactRows().find((row) => row.term === "Price")?.detail ?? "";
  assert.match(price, /The tools are free\. There is no paid plan\./);
  assert.doesNotMatch(price, /typical/i);
  const free = siteFaqItems().find((item) => item.q === "Is Toolbox Hub really free?")?.a ?? "";
  assert.match(free, /There is no paid plan/);
  assert.doesNotMatch(free, /typical/i);
});
