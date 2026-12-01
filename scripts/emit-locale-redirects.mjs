// 在 next build 之后把旧语言 URL 写成跳转 HTML。
// output: "export" 不支持 next.config redirects，GitHub Pages 也不能对任意路径回 301。
// 这些文件是 200 + 0 秒 meta refresh。见 src/lib/locale-redirects.ts。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { localeRedirects, redirectOutputRelative, renderLocaleRedirect } from "../src/lib/locale-redirects.ts";

const outDir = resolve(process.cwd(), process.env.LOCALE_REDIRECT_OUT || "out");
if (!existsSync(join(outDir, "index.html"))) {
  console.error(`locale redirects: ${outDir}/index.html is missing. Run next build first.`);
  process.exit(1);
}

const items = localeRedirects();
for (const item of items) {
  const rel = redirectOutputRelative(item.from);
  const file = resolve(outDir, rel);
  const fromOut = relative(outDir, file);
  if (fromOut.startsWith("..") || fromOut === "") {
    throw new Error(`Refusing to write ${file}`);
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, renderLocaleRedirect(item.to));
}

function assertStub(rel) {
  const file = join(outDir, rel);
  const html = readFileSync(file, "utf8");
  if (!html.includes('http-equiv="refresh"') || !html.includes('rel="canonical"') || html.length > 1500) {
    console.error(`locale redirects: ${rel} is not a redirect stub (${html.length} bytes)`);
    process.exit(1);
  }
}

assertStub("zh/index.html");
assertStub("zh/pdf/index.html");
assertStub("zh-TW/index.html");
assertStub("ja/tools/word-counter/index.html");

const englishHome = readFileSync(join(outDir, "index.html"), "utf8");
if (englishHome.includes('aria-label="Language"') || englishHome.includes("This translation is machine-assisted")) {
  console.error("locale redirects: English home still contains the language switcher or locale notice");
  process.exit(1);
}

console.log(`locale redirects: wrote ${items.length} HTML stubs (200 + meta refresh, not HTTP 301)`);
