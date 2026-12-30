import type { Metadata } from "next";
import { I18nText } from "@/components/i18n-text";
import I18nLink from "@/components/i18n-link";
import { languageAlternates } from "@/lib/alternates";
import { pageTitle } from "@/lib/site-meta";

export const metadata: Metadata = {
  title: pageTitle("Disclaimer - Toolbox Hub"),
  description:
    "Important limitations on the results produced by the Toolbox Hub free online tools.",
  alternates: { canonical: "/disclaimer/", languages: languageAlternates("/disclaimer/") },
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight"><I18nText id="Disclaimer" /></h1>

      <div className="mt-6 space-y-5 text-sm leading-7 text-muted-foreground">
        <p>
          <I18nText id="Toolbox Hub is a browser workshop for PDFs, images, and videos. Other utilities stay in the full directory. Check a result before you rely on it." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="No professional advice" /></h2>
        <p>
          <I18nText id="Nothing on this Site is legal, financial, medical, tax, accounting, engineering, or safety advice. Consult a qualified professional before a decision that depends on a specific result." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="Files from these pages" /></h2>
        <p>
          <I18nText id="A PDF, a picture, or a video from these pages is only the file that tool produced. It can be the wrong size, the wrong format, or missing letters the font cannot draw. Open the download before you send it." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="Utilities in the directory" /></h2>
        <p>
          <I18nText id="Calculators and encoders in the full directory are estimates or reversible encodings. They are not a diagnosis, a loan offer, or a way to protect a password." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="Streaming sites" /></h2>
        <p>
          <I18nText id="Video Download takes a share link from Douyin, Kuaishou, Bilibili, or Xiaohongshu and returns a download address. No page on this site downloads a video or its audio from YouTube. The other video tools work on a file you already have." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="Third-party links" /></h2>
        <p>
          <I18nText id="Links to other websites are provided for convenience. We do not control those sites and are not responsible for their content, accuracy, or practices." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="Errors" /></h2>
        <p>
          <I18nText id="We work to keep every tool accurate, but occasional errors do occur. If a result looks wrong, tell us on the" />{" "}
          <I18nLink href="/contact/" className="font-medium text-foreground underline underline-offset-4">
            <I18nText id="contact page" />
          </I18nLink>{" "}
          <I18nText id="and we will fix it." />
        </p>
      </div>
    </div>
  );
}
