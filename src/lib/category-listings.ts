import {
  homeLabel,
  imageTools,
  indexableVideoTools,
  orderedPdfListings,
  tileDescription,
  tileLabel,
} from "./file-catalog";
import { SITE_URL } from "./site-meta";

export interface CategoryListingItem {
  name: string;
  url: string;
  description: string;
}

/** 分类页磁贴和 CollectionPage 清单共用。PDF 模式带 hash，不是单独地址。 */
export function categoryListingItems(category: "pdf" | "images" | "video"): CategoryListingItem[] {
  if (category === "pdf") {
    return orderedPdfListings().map((action) => ({
      name: tileLabel(action.id, action.label),
      description: tileDescription(action.id, action.description),
      url: `${SITE_URL}${action.href}${action.hash ? `#${action.hash}` : ""}`,
    }));
  }
  const group = category === "images" ? imageTools() : indexableVideoTools();
  return group.map((tool) => ({
    name: tileLabel(tool.slug, homeLabel(tool.slug, tool.title)),
    description: tileDescription(tool.slug, tool.description),
    url: `${SITE_URL}/tools/${tool.slug}/`,
  }));
}
