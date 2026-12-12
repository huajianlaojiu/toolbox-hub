import { isDirectoryPost } from "./posts";
import { getTool, visibleTools } from "./tools-data";

/**
 * 这些 slug 挂在 Video 分类下，但不处理 PDF、图片、视频或音频文件。
 * 脚本工坊只填模板，提词器滚动文字，字幕编辑器改的是字幕文本。
 */
const NOT_A_MEDIA_FILE = new Set(["viral-video-studio", "teleprompter", "subtitle-editor"]);

/**
 * 这三个页面把第三方应用嵌在 iframe 里。应用不是本站原文，
 * 并且可能联系它自己的服务。路由保留，不作为可索引内容。
 */
const EMBEDDED_THIRD_PARTY = new Set([
  "pilko-frame-studio",
  "openreel-video-editor",
  "viral-video-studio",
]);

export function isEmbeddedThirdParty(slug: string): boolean {
  return EMBEDDED_THIRD_PARTY.has(slug);
}

/**
 * Favicon 归在 Design，但它接收一张图片并裁成图标，按图片文件工具保留收录。
 * ZIP/TAR、表格、计算器和其他文本工具不在此列。
 */
const EXTRA_MEDIA_FILE = new Set(["favicon-generator"]);

const MEDIA_FILE_CATEGORIES = new Set(["Document", "Image", "Video", "Audio"]);

/** 英文工具页是否可以作为可索引内容。路由仍在，只是不再进 sitemap / 索引。 */
export function isIndexableFileTool(slug: string): boolean {
  if (EMBEDDED_THIRD_PARTY.has(slug)) return false;
  if (EXTRA_MEDIA_FILE.has(slug)) return true;
  const tool = getTool(slug);
  if (!tool || tool.redirect) return false;
  if (NOT_A_MEDIA_FILE.has(slug)) return false;
  return MEDIA_FILE_CATEGORIES.has(tool.category);
}

export function indexableFileTools() {
  return visibleTools.filter((tool) => isIndexableFileTool(tool.slug));
}

export function noindexUtilityTools() {
  return visibleTools.filter((tool) => !isIndexableFileTool(tool.slug));
}

/**
 * 可索引文章可以链到可索引的文件工具和其他可索引文章。
 * 不再从这些文章把读者送进 noindex 的通用工具或目录文。
 */
export function hrefAllowedOnIndexablePost(href: string): boolean {
  const blog = /^\/blog\/([^/#]+)\/?/.exec(href);
  if (blog) return !isDirectoryPost(blog[1]);
  const tool = /^\/tools\/([^/#]+)\/?/.exec(href);
  if (tool) return isIndexableFileTool(tool[1]);
  return true;
}
