import type { Metadata } from "next";
import { PRO_MONTHLY_USD, PRO_YEARLY_USD, purchaseAvailable } from "./billing";
import { visibleTools } from "./tools-data";

export const SITE_URL = "https://toolbox-hub.io";

/** 关于页和联系页上的同一地址。结构化数据只引用这一处，不另造社交账号。 */
export const CONTACT_EMAIL = "hello@toolbox-hub.io";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * 英文首页（x-default）。H1 / 介绍同时是 i18n key，其他语言有译文就用译文。
 * 标题不把 “Merge a PDF” 放在最前：合并是 /tools/pdf-toolkit/ 里的一个标签，没有单独的 merge-pdf 地址。
 */
export const HOME_TITLE = "Free PDF, Image, and Video Tools | Toolbox Hub";
export const HOME_DESCRIPTION =
  "Toolbox Hub is a free English-language workshop. PDF, image, and video tools run in your browser. Files are not uploaded, and no account is required.";
export const HOME_H1 = "Merge a PDF, convert an image, or trim a video";
export const HOME_INTRO = HOME_DESCRIPTION;

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Toolbox Hub: free browser tools for PDFs, images, and videos",
};

/**
 * 根布局模板是 `%s - Toolbox Hub`。
 * 标题里已经写了品牌时必须用 absolute，否则会变成
 * “Privacy Policy - Toolbox Hub - Toolbox Hub”。
 */
export function pageTitle(title: string): Metadata["title"] {
  if (title.includes("Toolbox Hub")) return { absolute: title };
  return title;
}

/** 站点级 metadata 默认值（标题模板 / OG / robots），两个根布局共用 */
export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: {
    default: HOME_TITLE,
    template: "%s - Toolbox Hub",
  },
  description: HOME_DESCRIPTION,
  keywords: [
    "merge pdf",
    "split pdf",
    "image converter",
    "video trimmer",
    "free online tools",
    "browser tools",
  ],
  openGraph: {
    title: "Toolbox Hub — Free Browser Tools for PDFs, Images, and Videos",
    description: HOME_DESCRIPTION,
    type: "website",
    url: SITE_URL,
    siteName: "Toolbox Hub",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Toolbox Hub — Free Browser Tools for PDFs, Images, and Videos",
    description: HOME_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

/**
 * 站点级结构化数据。页头搜索只在浏览器里筛选工具，不会打开 `/?q=`，所以不写 SearchAction。
 * 不写评分、评价数量、sameAs 或 logo：没有可核实的评分，也没有已公布的社交主页。
 * og.png 是分享图，不是组织标志。
 */
export function siteJsonLd(lang: string) {
  const organization = {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "Toolbox Hub",
    url: `${SITE_URL}/`,
    email: CONTACT_EMAIL,
    description:
      "Toolbox Hub publishes free browser tools for PDFs, images, and videos, plus other utilities. The public site is English only.",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: CONTACT_EMAIL,
      url: `${SITE_URL}/contact/`,
      availableLanguage: "en",
    },
  };
  const website = {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: "Toolbox Hub",
    alternateName: "Toolbox Hub Free Online Tools",
    url: `${SITE_URL}/`,
    description:
      "Free browser tools for PDFs, images, and videos, plus formatters, calculators, and everyday utilities. The public site is English only. No sign-up; files and other input stay on your device.",
    inLanguage: lang,
    publisher: { "@id": ORGANIZATION_ID },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [organization, website],
  };
}

function absolutePageUrl(path: string): string {
  if (path === "/") return `${SITE_URL}/`;
  const withSlash = path.endsWith("/") ? path : `${path}/`;
  return `${SITE_URL}${withSlash.startsWith("/") ? withSlash : `/${withSlash}`}`;
}

export interface SiteFactRow {
  term: string;
  detail: string;
}

/** 关于页上的可引用事实。句子只维护这一处，页面和测试读同一份。 */
export function siteFactRows(): SiteFactRow[] {
  return [
    { term: "Name", detail: "Toolbox Hub" },
    { term: "Site", detail: `${SITE_URL}/` },
    {
      term: "Language",
      detail:
        "English only. Older language-prefix URLs are static redirects to the English page, not translated editions.",
    },
    {
      term: "Tools",
      detail: `${visibleTools.length} free browser tools. PDF, images, and video are the front door. The other tools stay in the directory. A tool that is not listed is not offered.`,
    },
    {
      term: "Files",
      detail:
        "A typical job runs on the visitor's device, with no account. Some video tools download an ffmpeg engine, Image to Text downloads an OCR model, and the first MP3 conversion downloads the lamejs script, from a third-party CDN.",
    },
    {
      term: "Price",
      detail: purchaseAvailable()
        ? `A typical job is free. Optional Pro is $${PRO_MONTHLY_USD} per month or $${PRO_YEARLY_USD} per year. Pro does not block that single job.`
        : `A typical job is free. Pro is described at $${PRO_MONTHLY_USD} per month or $${PRO_YEARLY_USD} per year. Purchase is not available yet.`,
    },
    { term: "Contact", detail: CONTACT_EMAIL },
  ];
}

/** 首页正文里的同一组事实，写成一段，方便引用。 */
export function homeEntityFacts(): string {
  const rows = siteFactRows();
  const detail = (term: string) => rows.find((row) => row.term === term)?.detail ?? "";
  return [detail("Tools"), detail("Language"), detail("Files"), detail("Price"), `Write to ${detail("Contact")}.`].join(" ");
}

/**
 * 关于、联系和首页的页面级结构化数据。
 * 组织本身在全站的 WebSite 图里，这里只指向它的 @id。
 */
export function informationalPageJsonLd(input: {
  path: string;
  name: string;
  description: string;
  type: "WebPage" | "AboutPage" | "ContactPage";
  significantLink?: string[];
}) {
  const url = absolutePageUrl(input.path);
  const node: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": input.type,
    "@id": `${url}#page`,
    url,
    name: input.name,
    description: input.description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
  };
  if (input.type === "AboutPage") node.mainEntity = { "@id": ORGANIZATION_ID };
  if (input.type === "ContactPage") {
    node.mainEntity = {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: CONTACT_EMAIL,
      url,
      availableLanguage: "en",
    };
  }
  if (input.significantLink && input.significantLink.length > 0) node.significantLink = input.significantLink;
  return node;
}

/** 目录页和三个文件入口。清单必须和页面上的链接一致。 */
export function collectionPageJsonLd(input: {
  path: string;
  name: string;
  description: string;
  items: { name: string; url: string; description?: string }[];
}) {
  const url = absolutePageUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    url,
    name: input.name,
    description: input.description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: input.items.length,
      itemListElement: input.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: {
          "@type": "WebPage",
          name: item.name,
          url: item.url,
          ...(item.description ? { description: item.description } : {}),
        },
      })),
    },
  };
}

export interface SiteFaqItem {
  q: string;
  a: string;
}

/** 首页可见问答。文案只维护这一处，JSON-LD 从同一份数据生成。 */
export function siteFaqItems(): SiteFaqItem[] {
  return [
    {
      q: "Is Toolbox Hub really free?",
      a: purchaseAvailable()
        ? "A typical single job is free: one file, one conversion, or one calculation, with no account. An optional Pro plan ($6 per month or $48 per year) raises batch limits, lets you download the job list saved in this browser, and removes ads. Pro does not block that single-job path."
        : "A typical single job is free: one file, one conversion, or one calculation, with no account. An optional Pro plan is described on the pricing page. Purchase is not available yet. Pro does not block that single-job path.",
    },
    {
      q: "Is my data uploaded to a server?",
      a: "Most tools process your input in the browser and do not upload it to a server. Some tools download a processing engine, an OCR language model, or the lamejs MP3 encoder from a third-party CDN on first use. An AdSense account and ads.txt exist, but the visible ad slots are empty, so pages do not currently show an ad unit. Google Analytics is not configured. See the privacy policy for details.",
    },
    {
      q: "Can I use these tools on mobile?",
      a: "Yes. Every tool is responsive and works on phones, tablets and desktops. Some tools, such as the video trimmer, are easier on a larger screen.",
    },
    {
      q: "Which tools are included?",
      a: `Toolbox Hub currently ships ${visibleTools.length} free tools. The homepage leads with PDF, image, and video tools. The full directory also includes developer utilities, text tools, calculators, converters, and more.`,
    },
    {
      q: "How do I report a bug or suggest a tool?",
      a: "Use the contact page. Bug reports with a browser and device description get fixed first, and tool requests are prioritised by how many people search for them.",
    },
    {
      q: "Which language version of the site is maintained?",
      a: "English only. The public site is in English, and these pages are checked against what the tools actually do. There is no language switcher. Older addresses that begin with a former language prefix, such as /zh/ or /pl/, are static redirects to the English page with the same path. They are not translated editions.",
    },
  ];
}

/**
 * 结构化数据里的说明会被整句引用。在上限内停在句末，避免停在半个词上。
 * 小数点（数字.数字）不算句号。超长且没有句号时，退回最后一个空格。
 */
export function clipSentences(text: string, limit: number): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= limit) return flat;
  let end = -1;
  for (let i = 0; i < limit && i < flat.length; i++) {
    const ch = flat[i];
    if (ch !== "." && ch !== "!" && ch !== "?") continue;
    const prev = flat[i - 1] ?? "";
    const next = flat[i + 1];
    if (ch === "." && /\d/.test(prev) && next !== undefined && /\d/.test(next)) continue;
    if (next !== undefined && next !== " ") continue;
    if (i + 1 < 40) continue;
    end = i;
  }
  if (end >= 0) return flat.slice(0, end + 1);
  const space = flat.lastIndexOf(" ", limit);
  return (space >= 40 ? flat.slice(0, space) : flat.slice(0, limit)).trim();
}

/**
 * 单个工具页的 JSON-LD。类型用 WebApplication：这些工具在浏览器里运行，
 * 它是 SoftwareApplication 的子类型。不写评分、评价人数，也不写统一的耗时。
 * 地址始终是英文规范 URL。免费报价只描述当前这一次使用，不把尚未开通的 Pro 写成可购买商品。
 */
export function toolPageJsonLd(input: {
  slug: string;
  title: string;
  category: string;
  intro: string;
  howTo: { step: string; detail: string }[];
  faq: { q: string; a: string }[];
}) {
  const pageUrl = `${SITE_URL}/tools/${input.slug}/`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebApplication",
      "@id": `${pageUrl}#app`,
      name: input.title,
      description: clipSentences(input.intro, 300),
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      applicationSubCategory: input.category,
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      inLanguage: "en",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: pageUrl,
      },
      publisher: { "@id": ORGANIZATION_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
  ];
  if (input.howTo.length > 0) {
    graph.push({
      "@type": "HowTo",
      "@id": `${pageUrl}#howto`,
      name: `How to use the ${input.title}`,
      description: clipSentences(input.intro, 200),
      url: pageUrl,
      inLanguage: "en",
      step: input.howTo.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.step,
        text: step.detail,
      })),
    });
  }
  if (input.faq.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      url: pageUrl,
      inLanguage: "en",
      mainEntity: input.faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
  }
  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

/** Schema.org FAQPage。只放在这些问答真正出现的页面上，避免和工具页自己的 FAQ 抢同一条富媒体结果。 */
export function faqPageJsonLd(items: SiteFaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/**
 * 每一级都同时带 ListItem.name 和 item.name / item.url。
 * 只把网址写成字符串时，搜索结果预览会把那一级显示成未命名项。
 */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: {
        "@type": "WebPage",
        "@id": item.url,
        url: item.url,
        name: item.name,
      },
    })),
  };
}
