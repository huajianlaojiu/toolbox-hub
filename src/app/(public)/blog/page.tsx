import type { Metadata } from "next";
import I18nLink from "@/components/i18n-link";
import { ChevronLeft } from "lucide-react";
import { posts } from "@/lib/posts";
import { visibleTools } from "@/lib/tools-data";
import { I18nText } from "@/components/i18n-text";
import { PostCard } from "@/components/post-card";
import { languageAlternates } from "@/lib/alternates";
import { OG_IMAGE, ORGANIZATION_ID, WEBSITE_ID } from "@/lib/site-meta";

export const metadata: Metadata = {
  title: "Blog — Guides for Using Free Browser Tools",
  description:
    "Guides for a PDF, a picture, or a video, plus articles that say which other page to open. English is the maintained version.",
  alternates: { canonical: "/blog/", languages: languageAlternates("/blog/") },
  openGraph: {
    title: "Blog — Toolbox Hub",
    description:
      "Guides for a PDF, a picture, or a video, plus articles that say which other page to open.",
    url: "/blog/",
    type: "website",
    images: [OG_IMAGE],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "Toolbox Hub Blog",
  description:
    "Guides for a PDF, a picture, or a video, plus articles that say which other page to open. English is the maintained version.",
  inLanguage: "en",
  isPartOf: { "@id": WEBSITE_ID },
  publisher: { "@id": ORGANIZATION_ID },
  blogPost: [...posts]
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
    .map((p) => ({
    "@type": "BlogPosting",
    headline: p.title,
    description: p.description,
    datePublished: p.date,
    dateModified: p.updated,
    url: `https://toolbox-hub.io/blog/${p.slug}/`,
  })),
};

export default function BlogIndex() {
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <I18nLink
        href="/tools/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ChevronLeft className="h-4 w-4" />
        <I18nText id="All Tools" />
      </I18nLink>

      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight"><I18nText id="Toolbox Hub Blog" /></h1>
        <p className="mt-3 text-muted-foreground leading-7">
          <I18nText id="The newest articles follow one PDF, picture, or video through the pages that can change it. Other articles say which page matches the text, number, or value you have, or explain a browser API. English is the version that is maintained." />
        </p>
      </header>

      <div className="space-y-6">
        {ordered.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>

      <section className="mt-12 rounded-lg border bg-muted/40 p-6">
        <h2 className="text-lg font-semibold"><I18nText id="Looking for a specific tool?" /></h2>
        <p className="mt-2 text-sm text-muted-foreground leading-7">
          <I18nText id="The blog covers strategy; the tools themselves live in the directory. Use the search box in the header, or" />{" "}
          <I18nLink href="/tools/" className="text-primary hover:underline">
            <I18nText id="browse all {count} tools" vars={{ count: String(visibleTools.length) }} />
          </I18nLink>
          .
        </p>
      </section>
    </div>
  );
}
