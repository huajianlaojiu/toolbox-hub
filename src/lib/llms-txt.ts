import { PRO_MONTHLY_USD, PRO_YEARLY_USD, pricingDescription, purchaseAvailable } from "./billing";
import {
  IMAGE_PAGE_DESCRIPTION,
  PDF_ACTIONS,
  PDF_PAGE_DESCRIPTION,
  PDF_STANDALONE_PATH,
  VIDEO_PAGE_DESCRIPTION,
  imageTools,
  videoTools,
} from "./file-catalog";
import { CONTACT_EMAIL, HOME_DESCRIPTION, SITE_URL } from "./site-meta";
import { categories, tools, visibleTools, type ToolMeta } from "./tools-data";

/**
 * /llms.txt 与 /llms-full.txt 的正文。
 * 工具名、地址和一句话说明都来自当前目录，避免手写清单和实际上线的工具分叉。
 * 已收编的旧地址不写成独立产品；长文件里只说明它们转到哪一页。
 */
export const LLMS_HIGHLIGHT_SLUGS = [
  "compress-pdf",
  "pdf-toolkit",
  "image-compressor",
  "image-cropper",
  "video-trimmer",
  "video-merger",
  "add-subtitles",
  "audio-converter",
] as const;

const SUMMARY =
  "Free in-browser workshop for PDFs, images, and videos, plus other utilities. Most files are processed in the browser and are not uploaded. No sign-up is required. The public site is English only.";

const SECTION_TITLES: Record<string, string> = {
  Document: "PDF",
  Image: "Images",
  Video: "Video",
  Audio: "Audio",
  File: "Archives",
};

const FRONT_CATEGORIES = ["Document", "Image", "Video", "Audio", "File"];

function absolute(path: string): string {
  if (path.startsWith("https://") || path.startsWith("http://")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function item(title: string, path: string, description?: string): string {
  const text = description?.replace(/\s+/g, " ").trim();
  const url = absolute(path);
  return text ? `- [${title}](${url}): ${text}` : `- [${title}](${url})`;
}

function section(title: string, lines: string[], intro?: string): string {
  const body = intro ? `${intro}\n\n${lines.join("\n")}` : lines.join("\n");
  return `## ${title}\n\n${body}`;
}

function pricingProse(): string {
  if (purchaseAvailable()) {
    return `An optional Pro plan is $${PRO_MONTHLY_USD} per month or $${PRO_YEARLY_USD} per year. It raises batch limits, lets the visitor download the job list saved in this browser, and removes ads. Pro does not block a typical single job, and no account is required for that job.`;
  }
  return "The tools are free, and there is no paid plan. No account is required. Batch tools include a few files at a time.";
}

function facts(): string[] {
  return [
    "Toolbox Hub is a free workshop for PDFs, images, and videos. Calculators, text tools, and developer utilities stay in the directory under More tools.",
    pricingProse(),
    "The public site is English only. There is no language switcher. Cite the English URL.",
    "Most tools process input in the browser and do not upload it to a server operated by Toolbox Hub. Office conversion tools (PDF to Word, PDF to PowerPoint, Word to PDF, PowerPoint to PDF) upload to the conversion server and delete the file afterward. Video Download is different: the pasted share link is sent to Toolbox Hub's parser proxy, which returns the download address, so that page is not local-only. Some tools download a processing engine, an OCR language model, or the lamejs MP3 encoder from a third-party CDN the first time they are used. Three video tools embed a third-party application in an iframe. Those applications may contact their own services.",
    "PDF to Word, PDF to PowerPoint, Word to PDF, and PowerPoint to PDF upload the file to the conversion server and delete it afterward. There is no tool that removes a PDF password, and no editor that rewrites text already drawn on a PDF page. Merge PDF, Split PDF, Images to PDF, PDF to Images, and PDF to Text each have their own page and keep the file in the browser.",
    "Cite the English HTML URL for a page. This site does not publish a markdown copy of each page.",
  ];
}

function frontDoor(): string {
  return section("Front door", [
    item("Home", "/", HOME_DESCRIPTION),
    item("PDF tools", "/pdf/", PDF_PAGE_DESCRIPTION),
    item("Image tools", "/images/", IMAGE_PAGE_DESCRIPTION),
    item("Video tools", "/video/", VIDEO_PAGE_DESCRIPTION),
    item("All tools", "/tools/", "The full directory. PDF, images, and video are the front door. Other tools stay listed here."),
  ]);
}

function requireVisible(slug: string): ToolMeta {
  const tool = visibleTools.find((entry) => entry.slug === slug);
  if (!tool) throw new Error(`llms.txt names a missing tool: ${slug}`);
  return tool;
}

function specificTools(): string {
  const lines = LLMS_HIGHLIGHT_SLUGS.map((slug) => {
    const tool = requireVisible(slug);
    return item(tool.title, `/tools/${tool.slug}/`, tool.description);
  });
  return section("Specific tools", lines, "Each link is a current English page.");
}

function orderedCategories(): string[] {
  const rest = categories.filter((category) => !FRONT_CATEGORIES.includes(category));
  return [...FRONT_CATEGORIES.filter((category) => categories.includes(category)), ...rest];
}

function toolsInCategory(category: string): ToolMeta[] {
  if (category === "Image") return imageTools();
  if (category === "Video") return videoTools();
  return visibleTools.filter((tool) => tool.category === category);
}

// 线上转换服务 /health 在 2026-12-30 返回的上限：pdf-to-powerpoint 25 MB，其余三个 60 MB。
const CONVERSION_LIMITS: Record<string, string> = {
  "pdf-to-word": "60 MB",
  "word-to-pdf": "60 MB",
  "powerpoint-to-pdf": "60 MB",
  "pdf-to-powerpoint": "25 MB",
};

function toolDescription(tool: ToolMeta): string {
  if (tool.slug === "video-download") return `${tool.description} The pasted link is sent to Toolbox Hub's parser proxy, which returns the download address, so this page is not local-only. YouTube is not supported.`;
  const limit = CONVERSION_LIMITS[tool.slug];
  if (limit) return `${tool.description} The server accepts a file up to ${limit}.`;
  if (tool.slug !== "pdf-toolkit") return tool.description;
  const base = /[.!?]$/.test(tool.description) ? tool.description : `${tool.description}.`;
  return `${base} This page links to those five jobs. Merge PDF, Split PDF, Images to PDF, PDF to Images, and PDF to Text each have their own page.`;
}

function categorySections(includeModes: boolean): string[] {
  return orderedCategories().flatMap((category) => {
    const group = toolsInCategory(category);
    if (group.length === 0) return [];
    const lines: string[] = [];
    for (const tool of group) {
      lines.push(item(tool.title, `/tools/${tool.slug}/`, toolDescription(tool)));
      if (includeModes && tool.slug === "pdf-toolkit") {
        for (const action of PDF_ACTIONS) {
          const path = PDF_STANDALONE_PATH[action.id];
          // The standalone pages are tools in the directory now, so listing them again would repeat the entry.
          if (visibleTools.some((entry) => `/tools/${entry.slug}/` === path)) continue;
          lines.push(item(action.label, path, `${action.description} This is its own page.`));
        }
      }
    }
    return [section(SECTION_TITLES[category] ?? category, lines)];
  });
}

function sitePages(): string {
  return section("Site", [
    item("About", "/about/", "What the site is, where files are processed, and how to write in."),
    item("Contact", "/contact/", `Email ${CONTACT_EMAIL} to report a bug, request a tool, or send a correction.`),
    item(purchaseAvailable() ? "Pricing" : "Free use", "/pricing/", pricingDescription()),
    item(
      "Privacy",
      "/privacy/",
      "How Toolbox Hub handles data: browser-based processing, advertising cookies, third-party vendors, and your rights.",
    ),
    item("Terms", "/terms/", "Terms of use for the site and its tools."),
    item("Disclaimer", "/disclaimer/", "Limits on the results these tools produce."),
    item(
      "Blog",
      "/blog/",
      "Guides for a PDF, a picture, or a video, plus longer articles on encoding, timestamps, contrast, and regular expressions. The public site is English only.",
    ),
  ]);
}

function retired(): string {
  const lines = tools
    .filter((tool) => tool.redirect)
    .map((tool) => {
      const target = visibleTools.find((entry) => entry.slug === tool.redirect);
      if (!target) throw new Error(`redirect target missing: ${tool.slug} -> ${tool.redirect}`);
      return `- \`/tools/${tool.slug}/\` forwards to [${target.title}](${SITE_URL}/tools/${target.slug}/).`;
    });
  return section(
    "Older addresses",
    lines,
    "These URLs are not separate tools. Each one forwards to the current page.",
  );
}

function document(summary: string, parts: string[]): string {
  return [`# Toolbox Hub`, `> ${summary}`, ...parts].join("\n\n") + "\n";
}

export function renderLlmsTxt(): string {
  return document(SUMMARY, [
    ...facts(),
    frontDoor(),
    specificTools(),
    ...categorySections(false),
    sitePages(),
    section("Full catalog", [
      item(
        "Full catalog",
        "/llms-full.txt",
        "Every current tool, the standalone PDF pages, and older addresses that forward to a current tool.",
      ),
    ]),
  ]);
}

export function renderLlmsFullTxt(): string {
  return document(`Longer companion to ${SITE_URL}/llms.txt. ${SUMMARY}`, [
    ...facts(),
    frontDoor(),
    specificTools(),
    ...categorySections(true),
    retired(),
    sitePages(),
  ]);
}
