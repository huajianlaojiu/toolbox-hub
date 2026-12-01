import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { BUILD_LOCALE_PAGES, TARGET_LOCALES, localeStaticParams } from "./locales.ts";
import {
  englishPathsForLocaleRedirects,
  localeRedirects,
  redirectOutputRelative,
  renderLocaleRedirect,
} from "./locale-redirects.ts";

const LANG_DIR = join(dirname(fileURLToPath(import.meta.url)), "../app/[lang]");

test("locale pages are not part of the app router", () => {
  assert.equal(BUILD_LOCALE_PAGES, false);
  assert.deepEqual(localeStaticParams(), []);
  assert.equal(existsSync(LANG_DIR), false);
});

test("legacy locale urls strip the prefix and cover every former section", () => {
  const english = englishPathsForLocaleRedirects();
  for (const path of ["/", "/pdf/", "/images/", "/video/", "/tools/", "/blog/", "/about/", "/contact/", "/privacy/", "/terms/", "/disclaimer/", "/pricing/", "/pricing/success/"]) {
    assert.ok(english.includes(path), path);
  }
  assert.ok(english.includes("/tools/json-formatter/"));
  assert.ok(english.includes("/tools/word-counter/"));
  assert.ok(english.includes("/blog/shrink-a-pdf-for-email/"));
  for (const path of english) {
    assert.equal(path.startsWith("/zh"), false, path);
  }

  const redirects = new Map(localeRedirects().map((item) => [item.from, item.to]));
  assert.equal(redirects.size, TARGET_LOCALES.length * english.length);
  assert.equal(redirects.get("/zh/"), "/");
  assert.equal(redirects.get("/zh/pdf/"), "/pdf/");
  assert.equal(redirects.get("/zh-TW/images/"), "/images/");
  assert.equal(redirects.get("/ja/tools/word-counter/"), "/tools/word-counter/");
  assert.equal(redirects.get("/ja/tools/json-formatter/"), "/tools/json-formatter/");
  assert.equal(redirects.get("/pt/blog/shrink-a-pdf-for-email/"), "/blog/shrink-a-pdf-for-email/");
  assert.equal(redirects.get("/vi/pricing/success/"), "/pricing/success/");
  assert.equal(redirects.has("/pdf/"), false);
  assert.equal(redirects.has("/en/pdf/"), false);
  for (const locale of TARGET_LOCALES) {
    assert.equal(redirects.get(`/${locale.code}/`), "/");
    assert.equal(redirects.get(`/${locale.code}/video/`), "/video/");
  }
});

test("redirect html is an instant refresh with a canonical english url", () => {
  const html = renderLocaleRedirect("/pdf/");
  assert.match(html, /http-equiv="refresh" content="0; url=\/pdf\/"/);
  assert.match(html, /rel="canonical" href="https:\/\/toolbox-hub\.io\/pdf\/"/);
  assert.match(html, /name="robots" content="noindex, follow"/);
  assert.match(html, /location\.replace\("\/pdf\/"\+location\.search\+location\.hash\)/);
  assert.match(html, /href="\/pdf\/"/);
  assert.equal(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(html), false);
  assert.equal(html.includes("machine-assisted"), false);

  const home = renderLocaleRedirect("/");
  assert.match(home, /url=\//);
  assert.match(home, /href="https:\/\/toolbox-hub\.io\/"/);
  assert.equal(redirectOutputRelative("/zh/pdf/"), "zh/pdf/index.html");
  assert.equal(redirectOutputRelative("/zh-TW/"), "zh-TW/index.html");
  assert.throws(() => redirectOutputRelative("/"));
  assert.throws(() => redirectOutputRelative("/pdf/"));
  assert.throws(() => renderLocaleRedirect("/zh/pdf/"));
});
