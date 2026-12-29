import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PDF_MODE_IDS } from "./pdf-modes.ts";
import { PDF_STANDALONE_PATH } from "./file-catalog.ts";
import { LLMS_HIGHLIGHT_SLUGS, renderLlmsFullTxt, renderLlmsTxt } from "./llms-txt.ts";
import { tools, visibleTools } from "./tools-data.ts";

const llms = renderLlmsTxt();
const full = renderLlmsFullTxt();

function toolUrls(text: string): string[] {
  return [...text.matchAll(/\]\(https:\/\/toolbox-hub\.io(\/[^)\s]+)\)/g)].map((match) => match[1]);
}

test("llms.txt leads with the file front door and lists real English tools", () => {
  assert.match(llms, /^# Toolbox Hub\n/);
  assert.match(llms, /Free in-browser workshop for PDFs, images, and videos/);
  assert.match(llms, /Most files are processed in the browser and are not uploaded/);
  assert.match(llms, /Most files are processed in your browser and are not uploaded, and no account is required/);
  assert.match(llms, /may contact their own services/);
  assert.doesNotMatch(llms, /Files are not uploaded/);
  assert.doesNotMatch(llms, /stay on the visitor's device/);
  assert.match(llms, /No sign-up is required/);
  assert.match(llms, /The public site is English only/);
  assert.match(llms, /no language switcher/);
  assert.doesNotMatch(llms, /static redirects/);
  assert.doesNotMatch(llms, /ad slots are empty/i);
  assert.doesNotMatch(llms, /Purchase is not available yet/);
  assert.match(llms, /PDF to Word/);
  assert.match(llms, /each have their own page/);
  assert.match(llms, /does not publish a markdown copy/);
  assert.match(llms, /lamejs MP3 encoder/);
  assert.match(llms, /A run uses the first three/);
  assert.match(llms, /10\.763915/);
  assert.match(llms, /4046\.86/);
  assert.match(llms, /3\.78541/);
  assert.match(llms, /4\.54609/);
  assert.match(llms, /d4, d6, d8, d10, d12, d20, or d100/);
  assert.match(llms, /keyframe/);
  assert.match(llms, /pixels per second/);
  assert.match(llms, /lamejs/);
  assert.match(llms, /343 m\/s/);
  assert.match(llms, /3\.28084/);
  assert.match(llms, /does not follow your voice/);
  assert.match(llms, /smallest divisor/);
  assert.match(llms, /200 wpm/);
  assert.match(llms, /30 days/);
  assert.doesNotMatch(llms, /d4 through d100/);
  assert.doesNotMatch(llms, /One speed fills in the other/);
  assert.doesNotMatch(llms, /\.well-known/);
  assert.doesNotMatch(llms, /WebAssembly/);
  assert.doesNotMatch(llms, /machine-assisted/);
  assert.doesNotMatch(llms, /other languages/i);
  assert.doesNotMatch(llms, /Purchase is not available yet/);
  assert.match(llms, /https:\/\/toolbox-hub\.io\/about\//);
  assert.match(llms, /https:\/\/toolbox-hub\.io\/contact\//);
  assert.match(llms, /hello@toolbox-hub\.io/);
  assert.doesNotMatch(llms, /twitter\.com|facebook\.com|linkedin\.com|instagram\.com|github\.com/i);
  assert.doesNotMatch(llms, /aggregateRating|reviewCount|5-star/);
  assert.match(llms, /\/tools\/pdf-to-word/);
  assert.match(llms, /\/tools\/merge-pdf\//);

  const front = llms.indexOf("## Front door");
  const specific = llms.indexOf("## Specific tools");
  const pdf = llms.indexOf("## PDF");
  const images = llms.indexOf("## Images");
  const video = llms.indexOf("## Video");
  assert.ok(front >= 0 && front < specific && specific < pdf && pdf < images && images < video);

  for (const slug of LLMS_HIGHLIGHT_SLUGS) {
    const tool = visibleTools.find((entry) => entry.slug === slug);
    assert.ok(tool, slug);
    assert.ok(llms.includes(`[${tool.title}](https://toolbox-hub.io/tools/${slug}/)`), slug);
    assert.ok(llms.includes(tool.description), slug);
  }
  const specificBlock = llms.slice(llms.indexOf("## Specific tools"), llms.indexOf("## PDF"));
  const specificSlugs = [...specificBlock.matchAll(/\/tools\/([^/]+)\//g)].map((match) => match[1]);
  assert.deepEqual(specificSlugs, [...LLMS_HIGHLIGHT_SLUGS]);
  assert.match(specificBlock, /Recompress embedded images/);
  assert.match(specificBlock, /PNG savings are often modest/);
  assert.match(specificBlock, /A run uses the first three/);
  assert.match(specificBlock, /snap to a keyframe/);
  assert.match(llms, /## Full catalog/);
  assert.doesNotMatch(llms, /## Optional/);
  for (const tool of visibleTools) {
    assert.ok(llms.includes(`https://toolbox-hub.io/tools/${tool.slug}/`), tool.slug);
  }
  for (const tool of tools.filter((entry) => entry.redirect)) {
    assert.equal(llms.includes(`https://toolbox-hub.io/tools/${tool.slug}/`), false, tool.slug);
    assert.equal(llms.includes(`/tools/${tool.slug}/`), false, tool.slug);
  }
  assert.doesNotMatch(llms, /https:\/\/toolbox-hub\.io\/(?:zh|zh-TW|pl|pt|de|ja|es|fr)\//);
  assert.equal(llms.includes("/tools/pdf-toolkit/#"), false);
});

test("llms-full.txt adds toolkit modes and retired addresses without new products", () => {
  assert.match(full, /https:\/\/toolbox-hub\.io\/llms\.txt/);
  assert.match(full, /English only/);
  assert.doesNotMatch(full, /machine-assisted/);
  for (const tool of visibleTools) {
    assert.ok(full.includes(`https://toolbox-hub.io/tools/${tool.slug}/`), tool.slug);
  }
  for (const id of PDF_MODE_IDS) {
    assert.ok(full.includes(`https://toolbox-hub.io${PDF_STANDALONE_PATH[id]}`), id);
  }
  for (const tool of tools.filter((entry) => entry.redirect)) {
    assert.equal(full.includes(`https://toolbox-hub.io/tools/${tool.slug}/`), false, tool.slug);
    assert.ok(full.includes(`/tools/${tool.slug}/`), tool.slug);
    assert.ok(full.includes(`https://toolbox-hub.io/tools/${tool.redirect}/`), tool.slug);
  }
  const pages = new Set([
    "/",
    "/pdf/",
    "/images/",
    "/video/",
    "/tools/",
    "/about/",
    "/contact/",
    "/pricing/",
    "/privacy/",
    "/terms/",
    "/disclaimer/",
    "/blog/",
    "/llms.txt",
    "/llms-full.txt",
  ]);
  for (const url of toolUrls(full)) {
    const path = url.split("#")[0];
    if (pages.has(path)) continue;
    assert.ok(path.startsWith("/tools/"), url);
    const slug = path.slice("/tools/".length).split("/").filter(Boolean)[0];
    assert.ok(visibleTools.some((tool) => tool.slug === slug), url);
  }
});

test("committed llms files match the generator", () => {
  const committed = readFileSync(new URL("../../public/llms.txt", import.meta.url), "utf8");
  const committedFull = readFileSync(new URL("../../public/llms-full.txt", import.meta.url), "utf8");
  assert.equal(committed, llms);
  assert.equal(committedFull, full);
});

test("robots.txt keeps crawlers allowed and points at llms.txt", () => {
  const robots = readFileSync(new URL("../../public/robots.txt", import.meta.url), "utf8");
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/toolbox-hub\.io\/sitemap\.xml/);
  assert.match(robots, /https:\/\/toolbox-hub\.io\/llms\.txt/);
  assert.equal(robots.includes("Disallow"), false);
  assert.doesNotMatch(robots, /GPTBot|ClaudeBot|PerplexityBot|Google-Extended/);
  assert.match(robots, /assistant crawlers/);
});

test("llms files describe standalone PDF pages and the video download proxy accurately", () => {
  for (const text of [llms, full]) {
    assert.doesNotMatch(text, /not separate addresses/);
    assert.match(text, /parser proxy/);
    assert.match(text, /each have their own page/);
  }
  for (const slug of ["merge-pdf", "split-pdf", "images-to-pdf", "pdf-to-images", "pdf-to-text"]) {
    const url = `https://toolbox-hub.io/tools/${slug}/)`;
    assert.equal(full.split(url).length - 1, 1, slug);
    assert.equal(llms.split(url).length - 1, 1, slug);
  }
});
