import type { Metadata } from "next";
import Breadcrumb from "@/components/breadcrumb";
import I18nLink from "@/components/i18n-link";
import AdUnit from "@/components/shared/ad-unit";
import ToolCard from "@/components/tool-card";
import { I18nText } from "@/components/i18n-text";
import { visibleTools, categories, CATEGORY_BLURBS, type ToolMeta } from "@/lib/tools-data";
import { languageAlternates } from "@/lib/alternates";
import { pageWrap } from "@/components/page-wrap";
import { OG_IMAGE } from "@/lib/site-meta";

export const metadata: Metadata = {
  title: `All Tools — ${visibleTools.length} Free Browser-Based Tools`,
  description:
    `The full Toolbox Hub directory: ${visibleTools.length} free tools grouped by what they do — developer, text, design, image, video, audio, unit converters, calculators, web, math and everyday utilities. No sign-up; most tools run locally in your browser.`,
  alternates: { canonical: "/tools/", languages: languageAlternates("/tools/") },
  openGraph: {
    title: "All Tools — Toolbox Hub",
    description:
      `${visibleTools.length} free browser-based tools, grouped by category. No sign-up, no install, most processing happens on your device.`,
    url: "/tools/",
    type: "website",
    images: [OG_IMAGE],
  },
};

/** 目录先排文件工具，其余类别保持原来的相对顺序。 */
const FRONT_DOOR = ["Document", "Image", "Video", "Audio", "File"];

function groupByCategory(): { category: string; items: ToolMeta[] }[] {
  const groups = categories.map((cat) => ({
    category: cat,
    items: visibleTools.filter((t) => t.category === cat),
  }));
  return [...groups].sort((a, b) => {
    const ai = FRONT_DOOR.indexOf(a.category);
    const bi = FRONT_DOOR.indexOf(b.category);
    const ar = ai === -1 ? FRONT_DOOR.length : ai;
    const br = bi === -1 ? FRONT_DOOR.length : bi;
    if (ar !== br) return ar - br;
    return 0;
  });
}

const anchor = (cat: string) => cat.toLowerCase();

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "All Toolbox Hub Tools",
  description:
    `The full directory of ${visibleTools.length} free browser-based tools on Toolbox Hub, grouped by category.`,
  url: "https://toolbox-hub.io/tools/",
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: visibleTools.length,
    itemListElement: groupByCategory().flatMap((group) => group.items).map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://toolbox-hub.io/tools/${t.slug}/`,
      name: t.title,
    })),
  },
};

export default function ToolsIndex() {
  const groups = groupByCategory();

  return (
    <div className={`${pageWrap} py-10`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="mb-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "All Tools", href: "/tools/" },
          ]}
        />
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          <I18nText id="All {count} Tools" vars={{ count: String(visibleTools.length) }} />
        </h1>
        <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">
          <I18nText id="PDF, image, and video tools are listed first. They are the front door. The rest of this directory is the other working tools: text, calculators, converters, design helpers, and developer utilities. Most tools run on this device. A few download a processing engine the first time you use them. A tool that is not on this page is not offered." />
        </p>
      </header>

      <nav aria-label="Tool categories" className="mb-10">
        <ul className="flex flex-wrap gap-2">
          {groups.map((g) => (
            <li key={g.category}>
              <a
                href={`#${anchor(g.category)}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                <I18nText id={g.category} />
                <span className="text-xs">{g.items.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {groups.map((g, gi) => (
        <section key={g.category} id={anchor(g.category)} className="mb-12 scroll-mt-32">
          <h2 className="text-xl font-semibold text-foreground">
            <I18nText id={g.category} /> <I18nText id="tools" />{" "}
            <span className="text-sm font-normal text-muted-foreground">
              ({g.items.length})
            </span>
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
            <I18nText id={CATEGORY_BLURBS[g.category]} />
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
          {gi === 3 && (
            <div className="mt-8">
              <AdUnit placement="directory" />
            </div>
          )}
        </section>
      ))}

      <section className="rounded-2xl border bg-card p-8">
        <h2 className="text-lg font-semibold text-foreground">
          <I18nText id="How these tools are different" />
        </h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-3">
          <div>
            <h3 className="font-semibold text-foreground"><I18nText id="Runs on your device" /></h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              <I18nText id="Most conversions, formats and calculations happen in the page, so your input is not sent to a server we operate. A few tools download a processing engine from a CDN on first use; see the privacy policy for details." />
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground"><I18nText id="No account required" /></h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              <I18nText id="There is no registration. A single job stays free. Larger batches, a downloadable history, and an ad-free page are optional on Pro." />
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground"><I18nText id="Built for one job each" /></h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              <I18nText id="Each tool has a single page with the input, the result and a copy button. No dashboards, no settings to configure first." />
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm leading-7 text-muted-foreground">
          <I18nText id="Looking for the reasoning behind a tool rather than the tool itself? The" />{" "}
          <I18nLink href="/blog/" className="text-primary hover:underline">
            <I18nText id="Toolbox Hub blog" />
          </I18nLink>{" "}
          <I18nText id="covers how to combine them for real work." />
        </p>
      </section>
    </div>
  );
}
