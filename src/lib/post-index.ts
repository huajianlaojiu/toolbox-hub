import { localePathIndexable } from "./locale-index";
import { DIRECTORY_POST_SLUGS, isDirectoryPost } from "./posts";

export { DIRECTORY_POST_SLUGS, isDirectoryPost };

/**
 * 这些文章是「该打开哪一页」的目录，主要指向已经 noindex 的通用工具。
 * 路由保留，follow 保留，但不进 sitemap，可索引的博客列表也不再推荐它们。
 * 文件指南和较长的专题文章不在这份名单里。
 * 名单定义在 posts.ts，避免客户端组件为了这个判断去读文件系统。
 */

/** 英文文章是否可以作为可索引内容。目录式分流文不收录。 */
export function postPageIndexable(lang: string, slug: string): boolean {
  return localePathIndexable(lang, `/blog/${slug}/`) && !isDirectoryPost(slug);
}
