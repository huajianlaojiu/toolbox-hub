import type { Metadata } from "next";
import { visibleTools } from "@/lib/tools-data";
import { I18nText } from "@/components/i18n-text";
import I18nLink from "@/components/i18n-link";
import { languageAlternates } from "@/lib/alternates";
import { CONTACT_EMAIL, informationalPageJsonLd, pageTitle, siteFactRows } from "@/lib/site-meta";

export const metadata: Metadata = {
  title: pageTitle("About Toolbox Hub"),
  description: `Toolbox Hub is a browser workshop for PDFs, images, and videos, plus other utilities. Files are processed on your device. Write to ${CONTACT_EMAIL}.`,
  alternates: { canonical: "/about/", languages: languageAlternates("/about/") },
};

export default function AboutPage() {
  const facts = siteFactRows();
  const jsonLd = informationalPageJsonLd({
    path: "/about/",
    name: "About Toolbox Hub",
    description: facts.map((row) => `${row.term}: ${row.detail}`).join(" "),
    type: "AboutPage",
  });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <h1 className="text-3xl font-bold tracking-tight"><I18nText id="About Toolbox Hub" /></h1>
      <dl className="mt-6 space-y-3 text-sm leading-6">
        {facts.map((row) => (
          <div key={row.term} className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-3">
            <dt className="font-semibold text-foreground"><I18nText id={row.term} /></dt>
            <dd className="text-muted-foreground">
              {row.term === "Contact" ? (
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-foreground underline underline-offset-4">
                  {row.detail}
                </a>
              ) : row.term === "Site" ? (
                <a href={row.detail} className="font-medium text-foreground underline underline-offset-4">
                  {row.detail}
                </a>
              ) : (
                <I18nText id={row.detail} />
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 space-y-5 text-sm leading-7 text-muted-foreground">
        <p>
          <I18nText id="Toolbox Hub is a workshop of {count} browser tools. The front door is PDF, images, and video: merge or compress a PDF, convert or crop a picture, trim or caption a video. Calculators, text tools, and developer utilities stay in the full directory under More tools. The site is not a PDF-only product, and it does not replace a desktop suite." vars={{ count: String(visibleTools.length) }} />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="Where the work happens" /></h2>
        <p>
          <I18nText id="File tools run in your browser. You choose a PDF, a picture, or a video on this device, and the page builds the download there. The file is not uploaded to a server we operate. No account is required. Closing the tab drops the file from the tool." />
        </p>
        <p>
          <I18nText id="Some jobs still need a network request, and it is not a copy of your file. The first video tool in a browser downloads an ffmpeg engine from a third-party CDN. Image to Text downloads an OCR language model the first time you use that language. The first MP3 conversion downloads the lamejs script from the unpkg CDN. A few embedded editors load their own code. The privacy policy names those requests." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="What the file tools will not do" /></h2>
        <p>
          <I18nText id="The pages describe the job they actually run. There is no PDF-to-Word conversion, no tool that removes a PDF password, and no editor for rewriting the text already on a PDF page. PNG compression often saves little or nothing. GIF animation is not kept. Making a picture or a video larger does not add real detail. Protect PDF is standard 128-bit RC4 protection and stores only the first 32 characters of the password. Add Subtitles draws with Noto Sans Regular, which does not cover Chinese, Japanese, Korean, Arabic, Hebrew, Thai, or emoji. A long video can run out of memory on a phone." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="How the site is funded" /></h2>
        <p>
          <I18nText id="A Google AdSense account is connected, and ads.txt is published for toolbox-hub.io. The visible ad slots are empty, so the pages do not currently show an ad unit. Google Analytics is not configured, so no measurement tag is loaded. Pro is described on the pricing page. Purchase is not available yet, and a single job is not behind a paywall." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="How the pages are written" /></h2>
        <p>
          <I18nText id="A tool page states what that one tool does, when it is the right job, how to run it, and where it stops. Limits on the page match the code. The site does not publish invented user counts, reviews, or awards. If a result is wrong, the contact address below is the way to report it." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="Which version is maintained" /></h2>
        <p>
          <I18nText id="The public site is English only. A limit on these pages is a limit in the code. There is no language switcher. Older addresses that begin with a former language prefix, such as /zh/ or /pl/, are static redirects to the English page with the same path. They are not translated editions." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="How the directory is organized" /></h2>
        <p>
          <I18nText id="The homepage, and the PDF, image, and video sections, are the front door. The full directory under More tools keeps the calculators, text tools, and developer utilities. Those pages are real tools. The site does not drop them, and it does not pretend to be a PDF product only. Guides for the file jobs live on the blog, and each file-tool page points at the other page when that page is the job you actually have." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="Contact" /></h2>
        <p>
          <I18nText id="Toolbox Hub is an independent project. For a bug, a correction, or a tool request, email" />{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-foreground underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>
          .{" "}
          <I18nText id="The contact page lists what to include: the tool name, your browser, and what you expected to happen." />{" "}
          <I18nLink href="/contact/" className="font-medium text-foreground underline underline-offset-4">
            <I18nText id="Contact page" />
          </I18nLink>
        </p>
      </div>
    </div>
  );
}
