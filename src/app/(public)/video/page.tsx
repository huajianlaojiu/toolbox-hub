import type { Metadata } from "next";
import FileCategoryPage from "@/components/file-category-page";
import { languageAlternates } from "@/lib/alternates";
import { VIDEO_PAGE_DESCRIPTION } from "@/lib/file-catalog";
import { OG_IMAGE } from "@/lib/site-meta";

const TITLE = "Video Tools: Merge, Trim, Resize, Crop, Compress, and Subtitles";
const DESCRIPTION = VIDEO_PAGE_DESCRIPTION;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/video/", languages: languageAlternates("/video/") },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/video/",
    type: "website",
    images: [OG_IMAGE],
  },
};

export default function Page() {
  return <FileCategoryPage category="video" />;
}
