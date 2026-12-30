import type { Metadata } from "next";
import { I18nText } from "@/components/i18n-text";
import I18nLink from "@/components/i18n-link";
import { languageAlternates } from "@/lib/alternates";
import { pageTitle } from "@/lib/site-meta";

export const metadata: Metadata = {
  title: pageTitle("Privacy Policy - Toolbox Hub"),
  description:
    "How Toolbox Hub handles data: browser-based processing, advertising cookies, third-party vendors, and your rights.",
  alternates: { canonical: "/privacy/", languages: languageAlternates("/privacy/") },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight"><I18nText id="Privacy Policy" /></h1>
      <p className="mt-2 text-sm text-muted-foreground">
        <I18nText id="Last updated: 30 December 2026" />
      </p>

      <div className="mt-6 space-y-5 text-sm leading-7 text-muted-foreground">
        <p>
          <I18nText id="This policy explains what data Toolbox Hub (&quot;the Site&quot;, &quot;we&quot;) handles, why we handle it, and what you can do about it. We have kept it in plain language on purpose." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="1. The short version" /></h2>
        <p>
          <I18nText id="Most tools process your input inside your browser and do not upload it to a server. Four conversion tools are the exception: PDF to Word, PDF to PowerPoint, Word to PDF, and PowerPoint to PDF upload the file you choose to the Toolbox Hub conversion server, which converts it and deletes the upload afterward. Video Download sends the share link you paste to a parser proxy operated by Toolbox Hub, which returns the download address. The Site can still load third-party resources: an advertising script only after you consent, JavaScript engines and language models from a CDN for some tools, and a small number of embedded third-party applications that make their own network requests. These points are described in sections 4 and 5 below." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="2. Information you provide" /></h2>
        <p>
          <I18nText id="The tools on this Site do not require an account and we do not ask you to submit personal information to use them. If you email us through the contact page, we will keep your message and your email address so that we can reply and keep a record of the issue. We do not add correspondents to a marketing list." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="3. Files you select" /></h2>
        <p>
          <I18nText id="When you use a tool such as the image compressor, the PDF merger, or the video trimmer, the file is read by JavaScript running in your browser. For these tools the file is not transmitted to a server we operate and is discarded when you close or refresh the page. Some tools need to download a processing engine or language model from a third-party CDN before they can work, so they require an internet connection on first use. A few embedded third-party applications handle data inside an iframe under their own policies." />
        </p>
        <p>
          <I18nText id="PDF to Word, PDF to PowerPoint, Word to PDF, and PowerPoint to PDF work differently. The file you choose is uploaded to the Toolbox Hub conversion server, converted there, and returned to your browser as the download. The server deletes the uploaded file after the conversion. These pages say so above the file picker." />
        </p>
        <p>
          <I18nText id="Video Download does not upload a video from your device. It sends the share link you paste to a parser proxy operated by Toolbox Hub, and the proxy returns the address of the video or the pictures. The download itself comes from the platform that hosts it." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="4. Advertising and cookies" /></h2>
        <p>
          <I18nText id="If you accept advertising cookies, the Site may request the Google AdSense script. ads.txt is published for this domain. When that script runs, Google and its partners may use cookies to serve and measure ads." />
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <I18nText id="Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this and other sites." />
          </li>
          <li>
            <I18nText id="You can opt out of personalised advertising by visiting" />{" "}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-medium text-foreground underline underline-offset-4"
            >
              <I18nText id="Google Ads Settings" />
            </a>
            .
          </li>
          <li>
            <I18nText id="You can opt out of third-party vendor cookies for personalised advertising at" />{" "}
            <a
              href="https://optout.aboutads.info"
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-medium text-foreground underline underline-offset-4"
            >
              aboutads.info
            </a>
            .
          </li>
          <li>
            <I18nText id="We show our own consent banner before any advertising or analytics script is loaded. Advertising and analytics cookies are only used if you choose to accept them, and you can review or withdraw your choice at any time using the Cookie settings link in the footer. This applies to all visitors, including those in Europe, the UK and Switzerland." />
          </li>
        </ul>
        <p>
          <I18nText id="Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this and other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this and other sites. You may opt out of personalised advertising by visiting the Google Ads Settings page, and you can learn more about how Google uses data from sites that use its services in the" />{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="font-medium text-foreground underline underline-offset-4"
          >
            <I18nText id="Google partner sites privacy page" />
          </a>
          .
        </p>

        <h3 className="mt-4 text-base font-semibold text-foreground"><I18nText id="Third-party services and external requests" /></h3>
        <p className="mt-2">
          <I18nText id="To be precise about what this Site loads: the AdSense script is requested only after you accept advertising cookies; some tools download processing engines and language models (FFmpeg WebAssembly, Tesseract.js, JSZip, lamejs) from the unpkg CDN on first use; and a small number of embedded third-party applications run in an iframe and may contact their own APIs and services. Those third parties have their own privacy policies. Fonts are self-hosted from this domain." />
        </p>
        <p className="mt-2">
          <I18nText id="The Site is hosted on GitHub Pages. Standard access logs (IP address, browser type, referring page and request time) are collected by the hosting provider under its own policy; we do not have access to a user-level analytics dataset from those logs. The Site does not load Google Analytics." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="5. Analytics and server logs" /></h2>
        <p>
          <I18nText id="Like almost every website, the hosting provider records standard access logs such as IP address, browser type, referring page, and the time of the request. These logs are used to keep the Site available, to diagnose errors, and to detect abuse. They are not used to build a profile of you." />
        </p>
        <p>
          <I18nText id="The Site does not load Google Analytics. It does not send the text or files you enter into a tool to an analytics service." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="6. Local storage and cookies" /></h2>
        <p>
          <I18nText id="The Site uses browser local storage to remember your selected theme, your language preference, the full text you type into the teleprompter tool, your cookie consent choice, and a short list of job summaries. Tool inputs are not in that list. The Site does not offer a paid plan. You can clear stored data through your browser settings." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="7. Legal basis" /></h2>
        <p>
          <I18nText id="Where the GDPR or comparable legislation applies, we rely on legitimate interest for basic operation and security of the Site, and on consent for advertising and any non-essential cookies." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="8. Your rights" /></h2>
        <p>
          <I18nText id="Depending on where you live, you may have the right to access, correct, delete, or port your personal data, to object to or restrict processing, to withdraw consent, and to complain to a supervisory authority. Because we do not maintain user accounts and do not collect data from the tools themselves, most requests are handled simply by contacting us. For advertising data held by Google, you can manage your preferences through the Google Ads Settings page linked above." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="9. International transfers" /></h2>
        <p>
          <I18nText id="Advertising providers may process data in countries other than your own. Where that happens, the transfer is covered by the provider's own safeguards, such as Standard Contractual Clauses." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="10. Children" /></h2>
        <p>
          <I18nText id="This Site is not directed at children under 13, and we do not knowingly collect personal information from them." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="11. Changes to this policy" /></h2>
        <p>
          <I18nText id="We may update this policy from time to time. The date at the top of this page always reflects the current version, and material changes will be summarised here." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="12. Contact" /></h2>
        <p>
          <I18nText id="Questions about this policy, or a request to exercise your rights, can be sent to" />{" "}
          <a
            href="mailto:hello@toolbox-hub.io"
            className="font-medium text-foreground underline underline-offset-4"
          >
            hello@toolbox-hub.io
          </a>
          . <I18nText id="See also our" />{" "}
          <I18nLink href="/contact/" className="font-medium text-foreground underline underline-offset-4">
            <I18nText id="contact page" />
          </I18nLink>
          .
        </p>
      </div>
    </div>
  );
}
