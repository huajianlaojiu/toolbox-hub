import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { purchaseAvailable } from "../src/lib/billing.ts";
import { localePathIndexable } from "../src/lib/locale-index.ts";
import { posts as postRecords } from "../src/lib/posts.ts";
import { postPageIndexable } from "../src/lib/post-index.ts";
import { isIndexableFileTool } from "../src/lib/tool-index.ts";
import { visibleTools } from "../src/lib/tools-data.ts";

const ROOT = process.cwd();
const SITE = "https://toolbox-hub.io";

// 与 src/lib/locales.ts 保持一致（内联，避免 TS 解析）
const LANGS = [
  { code: "en", hreflang: "en" },
  { code: "zh", hreflang: "zh-Hans" },
  { code: "zh-TW", hreflang: "zh-Hant" },
  { code: "ja", hreflang: "ja" },
  { code: "ko", hreflang: "ko" },
  { code: "es", hreflang: "es" },
  { code: "fr", hreflang: "fr" },
  { code: "de", hreflang: "de" },
  { code: "pt", hreflang: "pt-BR" },
  { code: "ru", hreflang: "ru" },
  { code: "ar", hreflang: "ar" },
  { code: "it", hreflang: "it" },
  { code: "nl", hreflang: "nl" },
  { code: "tr", hreflang: "tr" },
  { code: "pl", hreflang: "pl" },
  { code: "vi", hreflang: "vi" },
];
// 与 src/lib/locales.ts PUBLISHED_LANGS 同步，只用于「如果某语言重新允许收录」时过滤。
// 线上不生成这些语言页。localePathIndexable 目前只放行英文，
// 所以 sitemap 和 hreflang 里不会出现 /zh/ 等地址。
const PUBLISHED = new Set([
  "en", "zh", "zh-TW", "es", "fr", "de", "it",   "nl",
  // 2026-10-26 第二批：与 src/lib/locales.ts PUBLISHED_LANGS 同步（批次1-3 已发；批次4：pl,vi 收尾）
  "ja", "ko", "pt", "ru", "ar", "tr", "pl", "vi",
]);
const LANGS_PUB = LANGS.filter((l) => PUBLISHED.has(l.code));
const prefix = (code) => (code === "en" ? "" : `/${code}`);

// redirect 旧地址是 noindex 中转页，visibleTools 已经排除。
// 骰子、单位换算这类通用工具仍可打开，但不作为可索引内容进 sitemap。
// 第三方 iframe（OpenReel、Pilko、脚本工坊）同样不进 sitemap。
const slugs = visibleTools.filter((tool) => isIndexableFileTool(tool.slug)).map((tool) => tool.slug);

// 「该打开哪一页」的目录文主要指向已 noindex 的通用工具，不进 sitemap。
// 文件指南和较长的专题文章仍收录。
const postSlugs = postRecords.filter((post) => postPageIndexable("en", post.slug)).map((post) => post.slug);

// 译文完整度按「语言 × 文章」判断，而不是整语言一刀切。
// 原创英文指南刻意不做机翻。没有译文的语言页是英文壳 + noindex，不能进 sitemap。
// 另外：localePathIndexable 目前只放行英文。机器辅助译文即使 title 已翻译，
// 也不再写进 sitemap。判定 title 仍保留，以便将来某一种语言重新允许收录时，
// 缺译文的文章不会跟着进去。
const EN_POST_TITLES = new Set(postRecords.map((post) => post.title));
const postCache = new Map();
function langPosts(code) {
  if (!postCache.has(code)) {
    const file = join(ROOT, `src/i18n/posts/${code}.json`);
    postCache.set(code, existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
  }
  return postCache.get(code);
}
function hasPostTranslation(code, slug) {
  if (code === "en") return true;
  const p = langPosts(code)?.[slug];
  return !!(p && p.title && !EN_POST_TITLES.has(p.title));
}
function blogLangsFor(slug) {
  const loc = `/blog/${slug}/`;
  return LANGS_PUB.filter((l) => localePathIndexable(l.code, loc) && hasPostTranslation(l.code, slug));
}

// /tools/ 仍是导航里的完整目录，但清单里大半是 noindex 的通用工具，
// 所以目录页本身不进 sitemap。PDF、图片、视频三个入口仍收录。
// 结账未接通时 /pricing/ 不是商品页，和页面上的 noindex 保持一致。
const STATIC_PAGES = [
  { loc: "/", priority: "1.0", changefreq: "weekly" },
  { loc: "/about/", priority: "0.4", changefreq: "monthly" },
  { loc: "/pdf/", priority: "0.9", changefreq: "weekly" },
  { loc: "/images/", priority: "0.9", changefreq: "weekly" },
  { loc: "/video/", priority: "0.9", changefreq: "weekly" },
  { loc: "/blog/", priority: "0.9", changefreq: "weekly" },
  { loc: "/contact/", priority: "0.4", changefreq: "monthly" },
  ...(purchaseAvailable() ? [{ loc: "/pricing/", priority: "0.5", changefreq: "monthly" }] : []),
  { loc: "/privacy/", priority: "0.3", changefreq: "yearly" },
  { loc: "/terms/", priority: "0.3", changefreq: "yearly" },
  { loc: "/disclaimer/", priority: "0.3", changefreq: "yearly" },
];

const LASTMOD = new Date().toISOString().slice(0, 10);

// Keep the lastmod already published for each URL instead of stamping today's date on
// every build. Only URLs that are not in the existing sitemap (new pages) get today's date.
const PREVIOUS_LASTMOD = new Map();
{
  const existing = join(ROOT, "public/sitemap.xml");
  if (existsSync(existing)) {
    const prev = readFileSync(existing, "utf8");
    for (const m of prev.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) {
      PREVIOUS_LASTMOD.set(m[1], m[2]);
    }
  }
}
const lastmodFor = (loc) => PREVIOUS_LASTMOD.get(loc) ?? LASTMOD;

function indexableLangs(loc, langs = LANGS_PUB) {
  return langs.filter((l) => localePathIndexable(l.code, loc));
}

function alternateLinks(loc, langs) {
  const links = langs.map(
    (l) => `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${SITE}${prefix(l.code)}${loc}"/>`
  );
  links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${loc}"/>`);
  return links.join("\n");
}

const urls = [];
for (const p of STATIC_PAGES) {
  const langs = indexableLangs(p.loc);
  for (const l of langs) {
    urls.push(
      `  <url><loc>${SITE}${prefix(l.code)}${p.loc}</loc><lastmod>${lastmodFor(`${SITE}${prefix(l.code)}${p.loc}`)}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority}</priority>\n${alternateLinks(p.loc, langs)}\n  </url>`
    );
  }
}
for (const s of postSlugs) {
  const loc = `/blog/${s}/`;
  const langs = blogLangsFor(s);
  for (const l of langs) {
    urls.push(
      `  <url><loc>${SITE}${prefix(l.code)}${loc}</loc><lastmod>${lastmodFor(`${SITE}${prefix(l.code)}${loc}`)}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority>\n${alternateLinks(loc, langs)}\n  </url>`
    );
  }
}
let indexableToolUrls = 0;
for (const s of slugs) {
  const loc = `/tools/${s}/`;
  const langs = indexableLangs(loc);
  indexableToolUrls += langs.length;
  for (const l of langs) {
    urls.push(
      `  <url><loc>${SITE}${prefix(l.code)}${loc}</loc><lastmod>${lastmodFor(`${SITE}${prefix(l.code)}${loc}`)}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority>\n${alternateLinks(loc, langs)}\n  </url>`
    );
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;

writeFileSync(join(ROOT, "public/sitemap.xml"), xml, "utf8");
console.log(`sitemap: ${urls.length} urls (${indexableToolUrls} indexable tool urls across langs, ${slugs.length} tools; posts by translation; static pages only where the locale text matches)`);
console.log(`blog langs by post: ${postSlugs.map((s) => `${s}=${blogLangsFor(s).length}`).join(", ")}`);
