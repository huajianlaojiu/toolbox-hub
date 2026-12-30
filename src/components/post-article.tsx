"use client";
import { useI18n, localizePath, intlLocale } from "@/lib/i18n";
import { ChevronLeft, Clock, Calendar } from "lucide-react";
import type { ReactNode } from "react";
import { hrefAllowedOnIndexablePost } from "@/lib/indexable-file-tools";
import { isDirectoryPost, parseLinks, posts as allPosts } from "@/lib/posts";
import { purchaseAvailable } from "@/lib/billing";
import { getPostI18n } from "@/i18n/posts";
import Breadcrumb from "@/components/breadcrumb";
import AdUnit from "@/components/shared/ad-unit";
import { I18nText, ReadingTime } from "@/components/i18n-text";

function linkedHref(href: string | undefined, indexable: boolean): string | undefined {
  if (!href) return undefined;
  if (indexable && !hrefAllowedOnIndexablePost(href)) return undefined;
  return href;
}

/** 渲染段落：处理 **bold** 与 [[slug|Title]] 内链 */
function RichText({ text, indexable }: { text: string; indexable: boolean }) {
  const { lang } = useI18n();
  const paragraphs = text.split("\n\n");
  return (
    <>
      {paragraphs.map((para, pi) => {
        const parts: ReactNode[] = [];
        const segments = parseLinks(para);
        segments.forEach((seg) => {
          const href = linkedHref(seg.href, indexable);
          if (href) {
            parts.push(
              <a key={parts.length} href={localizePath(href, lang)} className="font-medium text-primary hover:underline">
                {seg.text}
              </a>
            );
            return;
          }
          const pieces = seg.text.split("**");
          pieces.forEach((piece, i) => {
            if (i % 2 === 1) {
              parts.push(
                <strong key={parts.length} className="font-semibold text-foreground">
                  {piece}
                </strong>
              );
            } else if (piece) {
              parts.push(<span key={parts.length}>{piece}</span>);
            }
          });
        });

        return (
          <p key={pi} className="text-sm leading-7 text-muted-foreground">
            {parts}
          </p>
        );
      })}
    </>
  );
}

/** 单行渲染（列表项/提示框）：**bold** + [[slug|Title]] */
function RichTextInline({ text, indexable }: { text: string; indexable: boolean }) {
  const { lang } = useI18n();
  const segments = parseLinks(text);
  return (
    <>
      {segments.map((seg, si) => {
        const href = linkedHref(seg.href, indexable);
        if (href) {
          return (
            <a key={si} href={localizePath(href, lang)} className="font-medium text-primary hover:underline">
              {seg.text}
            </a>
          );
        }
        const pieces = seg.text.split("**");
        return pieces.map((piece, i) => {
          if (i % 2 === 1) {
            return (
              <strong key={`${si}-${i}`} className="font-semibold text-foreground">
                {piece}
              </strong>
            );
          }
          return <span key={`${si}-${i}`}>{piece}</span>;
        });
      })}
    </>
  );
}

export function PostArticle({ slug }: { slug: string }) {
  const { lang } = useI18n();
  const base = allPosts.find((p) => p.slug === slug);
  const post = (base && getPostI18n(lang, slug)) || base;
  if (!post) return null;
  const indexable = !isDirectoryPost(slug);

  // Rotate related posts instead of always showing the first two entries.
  // The previous `.slice(0, 2)` meant the nine in-depth guides had zero
  // inbound links from any other article page. Now:
  //  - guides in the newest batch link to the next two in a ring (2 in / 2 out each)
  //  - older roundup posts each point at a different pair of new guides,
  //    so every new guide gets an inbound link from the established pages
  const related = (() => {
    const catalog = allPosts.filter((entry) => !isDirectoryPost(entry.slug));
    const latest = catalog.reduce((max, p) => (p.date > max ? p.date : max), "");
    const newest = catalog.filter((p) => p.date === latest);
    const older = catalog.filter((p) => p.date !== latest);
    const isNewest = base?.date === latest;
    if (isNewest && newest.length > 2) {
      const i = newest.findIndex((p) => p.slug === slug);
      return [newest[(i + 1) % newest.length], newest[(i + 2) % newest.length]];
    }
    if (newest.length > 0) {
      const i = Math.max(0, older.findIndex((p) => p.slug === slug));
      return [newest[(i * 2) % newest.length], newest[(i * 2 + 1) % newest.length]];
    }
    return catalog.filter((p) => p.slug !== slug).slice(0, 2);
  })();
  const headings = post.blocks.filter((b) => b.h).map((b) => b.h) as string[];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blog/" },
            { label: post.title, href: `/blog/${slug}/`, translate: false },
          ]}
        />
      </div>

      <article>
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium">{post.category}</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString(intlLocale(lang), {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <ReadingTime value={post.readingTime} />
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight leading-tight">{post.title}</h1>
          <p className="mt-3 text-base text-muted-foreground leading-7">{post.description}</p>
        </header>

        {headings.length > 2 && (
          <div className="mb-10 rounded-lg border bg-muted/40 p-5">
            <h2 className="text-sm font-semibold mb-3"><I18nText id="What this guide covers" /></h2>
            <ul className="space-y-1.5">
              {headings.map((h, i) => (
                <li key={i} className="text-sm text-muted-foreground">
                  {i + 1}. {h}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-10">
          {post.blocks.map((block, i) => {
            if (block.h) {
              return (
                <h2
                  key={i}
                  id={block.h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}
                  className="scroll-mt-32 text-xl font-semibold"
                >
                  {block.h}
                </h2>
              );
            }
            if (block.p) {
              return (
                <div key={i} className="space-y-4">
                  <RichText text={block.p} indexable={indexable} />
                </div>
              );
            }
            if (block.s) {
              return (
                <h3 key={i} className="text-base font-semibold">
                  {block.s}
                </h3>
              );
            }
            if (block.l) {
              return (
                <ul key={i} className="space-y-3">
                  {block.l.map((item, j) => (
                    <li key={j} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                      <span className="text-sm leading-7 text-muted-foreground">
                        <RichTextInline text={item} indexable={indexable} />
                      </span>
                    </li>
                  ))}
                </ul>
              );
            }
            if (block.b) {
              return (
                <aside key={i} className="rounded-lg border-l-4 border-primary bg-primary/5 p-5">
                  <p className="text-sm font-medium leading-7 text-primary">
                    <RichTextInline text={block.b} indexable={indexable} />
                  </p>
                </aside>
              );
            }
            return null;
          })}
        </div>

        <section className="mt-14 rounded-xl border bg-muted/40 p-6">
          <h2 className="text-lg font-semibold"><I18nText id="Tools run privately in your browser" /></h2>
          <p className="mt-2 text-sm text-muted-foreground leading-7">
            <I18nText id={purchaseAvailable()
              ? "Every tool referenced in this guide processes your input in the browser rather than uploading it to a server we operate, and requires no account. A typical single job stays free. Larger batches, history export, and an ad-free page are optional on Pro. A few tools load a processing engine from a CDN on first use; see the privacy policy for details."
              : "Most tools referenced in this guide process your input in the browser rather than uploading it to a server we operate, and require no account. PDF to Word, PDF to PowerPoint, Word to PDF, and PowerPoint to PDF upload the file to the conversion server and delete it afterward, and Video Download sends the pasted link to a parser proxy. The tools are free, and there is no paid plan. A few tools load a processing engine from a CDN on first use; see the privacy policy for details."} />{" "}
            <a href={localizePath("/", lang)} className="text-primary hover:underline">
              <I18nText id="Browse the full toolbox →" />
            </a>
          </p>
        </section>
      </article>

      <div className="mt-10 max-w-3xl">
        <AdUnit placement="post" />
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-lg font-semibold mb-4"><I18nText id="More from the blog" /></h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {related.map((p) => {
              const rp = getPostI18n(lang, p.slug) ?? p;
              return (
                <a
                  key={p.slug}
                  href={localizePath(`/blog/${p.slug}/`, lang)}
                  className="block rounded-xl border bg-card p-5 transition-colors hover:border-primary/40"
                >
                  <span className="text-xs text-muted-foreground">{rp.category}</span>
                  <h3 className="mt-1 font-semibold text-sm leading-snug">{rp.title}</h3>
                  <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{rp.description}</p>
                </a>
              );
            })}
          </div>
        </section>
      )}

      <div className="mt-10">
        <a
          href={localizePath("/blog/", lang)}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4 rotate-180" />
          <I18nText id="All articles" />
        </a>
      </div>
    </div>
  );
}
