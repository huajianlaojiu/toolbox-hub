import { isIndexableFileTool } from "./indexable-file-tools";
import { localePathIndexable } from "./locale-index";

export {
  hrefAllowedOnIndexablePost,
  indexableFileTools,
  isEmbeddedThirdParty,
  isIndexableFileTool,
  noindexUtilityTools,
} from "./indexable-file-tools";

/** 语言门禁加上文件工具门禁。通用工具的英文页也是 noindex, follow。 */
export function toolPageIndexable(lang: string, path: string, slug: string): boolean {
  return localePathIndexable(lang, path) && isIndexableFileTool(slug);
}
