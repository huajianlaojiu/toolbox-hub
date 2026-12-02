import { PRO_MONTHLY_USD, PRO_YEARLY_USD, pricingDescription, purchaseAvailable } from "./billing";
import {
  IMAGE_PAGE_DESCRIPTION,
  PDF_ACTIONS,
  PDF_PAGE_DESCRIPTION,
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
  "prime-checker",
  "word-counter",
  "dice-roller",
  "video-merger",
  "video-trimmer",
  "area-converter",
  "audio-converter",
  "teleprompter",
  "loan-calculator",
  "tip-calculator",
  "discount-calculator",
  "morse-code",
  "time-converter",
] as const;

const SUMMARY =
  "Free in-browser workshop for PDFs, images, and videos, plus other utilities. Files and other input stay on the visitor's device. No sign-up is required. The public site is English only.";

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
  return `An optional Pro plan is described on the pricing page. Planned prices are $${PRO_MONTHLY_USD} per month or $${PRO_YEARLY_USD} per year, for larger batches, a download of the job list saved in this browser, and no ads. Purchase is not available yet. A typical single job stays free, and no account is required.`;
}

function facts(): string[] {
  return [
    `Toolbox Hub is a free workshop of ${visibleTools.length} browser tools. The front door is PDF, images, and video. The rest of the directory includes text tools, converters, calculators, and other utilities.`,
    pricingProse(),
    "The public site is English only. There is no language switcher. Older URLs that begin with a former language prefix, such as /zh/ or /pl/, are static redirects to the English page with the same path. They are not translated editions. Cite the English URL.",
    "Most tools process input in the browser and do not upload it to a server operated by Toolbox Hub. Some tools download a processing engine, an OCR language model, or the lamejs MP3 encoder from a third-party CDN the first time they are used. An AdSense account and ads.txt exist. Visible ad slots are empty, so pages do not currently show an ad unit. Google Analytics is not configured.",
    "There is no PDF-to-Word conversion, no tool that removes a PDF password, and no editor that rewrites text already drawn on a PDF page. Merge PDF is a mode of the PDF toolkit, not its own address.",
    "Cite the English HTML URL for a page. This site does not publish a markdown copy of each page.",
  ];
}

function frontDoor(): string {
  return section("Front door", [
    item("Home", "/", HOME_DESCRIPTION),
    item("PDF tools", "/pdf/", PDF_PAGE_DESCRIPTION),
    item("Image tools", "/images/", IMAGE_PAGE_DESCRIPTION),
    item("Video tools", "/video/", VIDEO_PAGE_DESCRIPTION),
    item("All tools", "/tools/", `The full directory of ${visibleTools.length} current tools.`),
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

function toolDescription(tool: ToolMeta): string {
  if (tool.slug !== "pdf-toolkit") return tool.description;
  const base = /[.!?]$/.test(tool.description) ? tool.description : `${tool.description}.`;
  return `${base} Merge, split, images to PDF, PDF to images, and PDF to text are modes on this page, not separate addresses.`;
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
          lines.push(
            item(
              action.label,
              `/tools/pdf-toolkit/#${action.id}`,
              `${action.description} This is a mode of the PDF toolkit, not a separate page.`,
            ),
          );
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
    item("Pricing", "/pricing/", pricingDescription()),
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
      "Guides for a PDF, a picture, or a video, and which other page to open. The public site is English only.",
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
        "Every current tool, the PDF toolkit modes, and older addresses that forward to a current tool.",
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
