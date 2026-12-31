import type { Metadata } from "next";
import { I18nText } from "@/components/i18n-text";
import { languageAlternates } from "@/lib/alternates";
import { pageTitle } from "@/lib/site-meta";

export const metadata: Metadata = {
  title: pageTitle("Terms of Use - Toolbox Hub"),
  description:
    "The terms that govern your use of Toolbox Hub and its free browser tools.",
  alternates: { canonical: "/terms/", languages: languageAlternates("/terms/") },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight"><I18nText id="Terms of Use" /></h1>
      <p className="mt-2 text-sm text-muted-foreground">
        <I18nText id="Last updated: 10 December 2026" />
      </p>

      <div className="mt-6 space-y-5 text-sm leading-7 text-muted-foreground">
        <p>
          <I18nText id="These terms govern your use of Toolbox Hub. By using the Site you agree to them. If you do not agree, please do not use the Site." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="1. The service" /></h2>
        <p>
          <I18nText id="Toolbox Hub provides browser tools for PDFs, images, videos, and other jobs. The tools are free and do not require an account. There is no paid plan. We may add, change, or remove tools and features at any time. A tool may be changed or withdrawn if it becomes unmaintainable, insecure, or subject to a third-party limitation." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="2. Acceptable use" /></h2>
        <p><I18nText id="You agree not to:" /></p>
        <ul className="list-disc pl-5 space-y-2">
          <li><I18nText id="Use the Site for any unlawful purpose or in breach of any regulation." /></li>
          <li>
            <I18nText id="Attempt to disrupt the Site, probe it for vulnerabilities without permission, or circumvent rate limits and access controls." />
          </li>
          <li>
            <I18nText id="Use the tools to break applicable law or the terms of a third-party service, including copyright and platform rules." />
          </li>
          <li>
            <I18nText id="Redistribute, resell, or provide the tools as a service without written permission." />
          </li>
          <li>
            <I18nText id="Scrape the Site for the purpose of republishing it substantially unchanged." />
          </li>
        </ul>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="3. Your content" /></h2>
        <p>
          <I18nText id="You keep all rights to the text and files you process with our tools. Most processing happens on your device. The Office conversion tools upload the file to our conversion server only to convert it and delete it afterward. Video Download sends the share link you paste to our parser proxy, which returns the download address. We never claim or license any rights to that content." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="4. No warranty" /></h2>
        <p>
          <I18nText id="The Site is provided &quot;as is&quot;, without warranties of any kind, whether express or implied, including merchantability, fitness for a particular purpose, and non-infringement. We do not warrant that the Site will be uninterrupted, error-free, or that any result will meet your needs. Always verify the output of any tool before relying on it, especially for financial, legal, medical, or safety-critical decisions." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="5. Limitation of liability" /></h2>
        <p>
          <I18nText id="To the maximum extent permitted by law, we are not liable for any indirect, incidental, special, consequential, or punitive damages, nor for any loss of data, profits, or goodwill, arising from your use of the Site. Where liability cannot be excluded, our total aggregate liability is limited to the greater of the amount you paid us in the twelve months before the claim, or the minimum amount required by applicable law." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="6. Advertising" /></h2>
        <p>
          <I18nText id="The Site does not display third-party advertising. The privacy policy describes the scripts that can load after you consent." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="7. Intellectual property" /></h2>
        <p>
          <I18nText id="The Site's name, design, code, and written content are owned by Toolbox Hub and protected by applicable intellectual property law. You may link to the Site and quote short excerpts with attribution. Bulk copying of content for republication requires written permission." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="8. Third-party tools" /></h2>
        <p>
          <I18nText id="Some tools reference or recommend third-party services. Those services are governed by their own terms and privacy policies, and we are not responsible for them." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="9. Termination" /></h2>
        <p>
          <I18nText id="We may suspend or block access to anyone who breaches these terms. You may stop using the Site at any time." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="10. Changes and governing law" /></h2>
        <p>
          <I18nText id="We may revise these terms at any time, and the version published on this page is the one that applies. These terms are governed by the laws of the jurisdiction in which the Site operator is established, without regard to conflict-of-law rules." />
        </p>

        <h2 className="text-xl font-semibold text-foreground"><I18nText id="11. Contact" /></h2>
        <p>
          <I18nText id="Questions about these terms can be sent to" />{" "}
          <a
            href="mailto:hello@toolbox-hub.io"
            className="font-medium text-foreground underline underline-offset-4"
          >
            hello@toolbox-hub.io
          </a>
          .
        </p>
      </div>
    </div>
  );
}
