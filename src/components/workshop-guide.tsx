import I18nLink from "@/components/i18n-link";
import { I18nText } from "@/components/i18n-text";
import {
  FILE_GUIDES,
  IMAGE_DECISIONS,
  MORE_LINKS,
  PDF_DECISIONS,
  VIDEO_DECISIONS,
  type FileDecision,
} from "@/lib/file-catalog";

function DecisionColumn({ title, items }: { title: string; items: FileDecision[] }) {
  const shown = items.filter((item) => item.home);
  return (
    <div className="rounded-2xl border bg-card p-4">
      <h3 className="text-sm font-semibold text-foreground">
        <I18nText id={title} />
      </h3>
      <ul className="mt-3 space-y-3">
        {shown.map((item) => (
          <li key={`${item.href}#${item.hash ?? ""}`}>
            <I18nLink href={item.href} hash={item.hash} className="text-sm font-semibold text-primary">
              <I18nText id={item.label} />
            </I18nLink>
            <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
              <I18nText id={item.when} />
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 首页磁贴下面的任务说明。磁贴负责入口，这里负责「手里的文件该开哪一页」。 */
export default function WorkshopGuide() {
  return (
    <>
      <section className="mt-12">
        <h2 className="text-[22px] font-bold tracking-[-0.03em] text-foreground">
          <I18nText id="Open the page that matches the file" />
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
          <I18nText id="The tiles above are the tools. These lines are the same tools, sorted by the file you already have. A tool that is not listed is not offered." />
        </p>
        <div className="mt-4 grid gap-3 min-[900px]:grid-cols-3">
          <DecisionColumn title="PDF" items={PDF_DECISIONS} />
          <DecisionColumn title="Image" items={IMAGE_DECISIONS} />
          <DecisionColumn title="Video" items={VIDEO_DECISIONS} />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-[22px] font-bold tracking-[-0.03em] text-foreground">
          <I18nText id="Read the job before you run it" />
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
          <I18nText id="Each guide follows one file through the pages that can actually change it, and names the limit before the button." />
        </p>
        <div className="mt-4 grid gap-3 min-[900px]:grid-cols-3">
          {FILE_GUIDES.map((guide) => (
            <I18nLink
              key={guide.href}
              href={guide.href}
              className="block rounded-2xl border bg-card p-4 transition-colors hover:border-primary"
            >
              <span className="block text-sm font-semibold text-foreground">
                <I18nText id={guide.title} />
              </span>
              <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                <I18nText id={guide.detail} />
              </span>
            </I18nLink>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-[22px] font-bold tracking-[-0.03em] text-foreground">
          <I18nText id="The rest of the workshop" />
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">
          <I18nText id="Calculators, text tools, and developer utilities stay in the full directory. They are working tools. This site is not a PDF-only product." />
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {MORE_LINKS.map((item) => (
            <li key={item.href}>
              <I18nLink
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-full border px-3 text-sm font-medium text-foreground hover:border-primary"
              >
                <I18nText id={item.label} />
              </I18nLink>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          <I18nLink href="/tools/" className="text-sm font-semibold text-primary">
            <I18nText id="Browse the full directory" />
          </I18nLink>
        </p>
      </section>
    </>
  );
}
