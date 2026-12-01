import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { posts } from "./posts";
import { SITE_URL } from "./site-meta";
import { TARGET_LOCALES } from "./locales";
import { tools } from "./tools-data";

const APP_DIR = join(dirname(fileURLToPath(import.meta.url)), "../app/(public)");

/**
 * 英文规范路径：以 / 开头和结尾。
 * 从 (public) 路由扫出来，动态段按工具和博客 slug 展开，
 * 这样新增英文页时旧语言 URL 会跟着有跳转桩。
 */
export function englishPathsForLocaleRedirects(appDir = APP_DIR): string[] {
  const paths: string[] = [];

  function expand(segments: string[]): string[][] {
    let combos: string[][] = [[]];
    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const parent = i > 0 ? segments[i - 1] : "";
      const choices = segment.startsWith("[") ? dynamicChoices(segment, parent) : [segment];
      const next: string[][] = [];
      for (const combo of combos) {
        for (const choice of choices) next.push([...combo, choice]);
      }
      combos = next;
    }
    return combos;
  }

  function walk(dir: string, segments: string[]) {
    const entries = readdirSync(dir, { withFileTypes: true });
    if (entries.some((entry) => entry.isFile() && entry.name === "page.tsx")) {
      for (const combo of expand(segments)) {
        paths.push(combo.length === 0 ? "/" : `/${combo.join("/")}/`);
      }
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      walk(join(dir, entry.name), [...segments, entry.name]);
    }
  }

  walk(appDir, []);
  return [...new Set(paths)].sort();
}

function dynamicChoices(segment: string, parent: string): string[] {
  if (segment === "[slug]" && parent === "tools") return tools.map((tool) => tool.slug);
  if (segment === "[slug]" && parent === "blog") return posts.map((post) => post.slug);
  throw new Error(`No locale-redirect expansion for ${parent}/${segment}`);
}

export interface LocaleRedirect {
  /** 旧地址，例如 /zh/pdf/ */
  from: string;
  /** 去掉语言前缀后的英文地址，例如 /pdf/ */
  to: string;
}

/** 15 个非英文前缀 × 每一条英文路径。英文自己的 URL 不在里面。 */
export function localeRedirects(): LocaleRedirect[] {
  const english = englishPathsForLocaleRedirects();
  const redirects: LocaleRedirect[] = [];
  for (const locale of TARGET_LOCALES) {
    for (const to of english) {
      redirects.push({ from: `/${locale.code}${to}`, to });
    }
  }
  return redirects;
}

const SAFE_PATH = /^\/(?:[A-Za-z0-9._~-]+\/)*$/;

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/**
 * GitHub Pages 静态站点发不出自定义 HTTP 301。
 * 这个 HTML 用 0 秒 meta refresh（Google 会当成永久跳转）加上 canonical，
 * 并用 location.replace 保留查询串和 hash。文件由构建写到 out/<lang>/.../index.html，
 * 宿主仍以 200 返回它。
 */
export function renderLocaleRedirect(to: string): string {
  if (!SAFE_PATH.test(to)) throw new Error(`Refusing locale redirect target ${to}`);
  const first = to.split("/").filter(Boolean)[0];
  if (first && TARGET_LOCALES.some((locale) => locale.code === first)) {
    throw new Error(`Refusing to redirect into a locale path ${to}`);
  }
  const canonical = `${SITE_URL}${to === "/" ? "/" : to}`;
  const href = escapeHtml(to);
  const canon = escapeHtml(canonical);
  const jsTarget = JSON.stringify(to);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redirecting to Toolbox Hub</title>
<link rel="canonical" href="${canon}">
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0; url=${href}">
<script>location.replace(${jsTarget}+location.search+location.hash)</script>
</head>
<body>
<p><a href="${href}">Continue to the English page</a></p>
</body>
</html>
`;
}

/** out/ 内的相对路径。拒绝写到英文页或导出目录外面。 */
export function redirectOutputRelative(from: string): string {
  if (!from.startsWith("/") || !from.endsWith("/") || from === "/") {
    throw new Error(`Refusing locale redirect source ${from}`);
  }
  const parts = from.split("/").filter(Boolean);
  const locale = parts[0];
  if (!TARGET_LOCALES.some((item) => item.code === locale)) {
    throw new Error(`Refusing locale redirect source ${from}`);
  }
  return `${parts.join("/")}/index.html`;
}
