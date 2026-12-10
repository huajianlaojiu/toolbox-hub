import { localePathIndexable } from "./locale-index";

/**
 * 这些文章是「该打开哪一页」的目录，主要指向已经 noindex 的通用工具。
 * 路由和博客列表都保留，只是不再进 sitemap，也不作为可索引内容。
 * 文件指南和较长的专题文章不在这份名单里。
 */
export const DIRECTORY_POST_SLUGS = [
  "browser-tools-for-developers",
  "text-tools-for-writers",
  "calculators-and-converters-guide",
  "image-and-design-tools",
  "math-tools-for-real-numbers",
  "everyday-utility-tools",
] as const;

const DIRECTORY = new Set<string>(DIRECTORY_POST_SLUGS);

export function isDirectoryPost(slug: string): boolean {
  return DIRECTORY.has(slug);
}

/** 英文文章是否可以作为可索引内容。目录式分流文不收录。 */
export function postPageIndexable(lang: string, slug: string): boolean {
  return localePathIndexable(lang, `/blog/${slug}/`) && !DIRECTORY.has(slug);
}
