"use client";

import { usePathname } from "next/navigation";
import { pageWrap } from "@/components/page-wrap";
import { useI18n } from "@/lib/i18n";

/**
 * 非英文页顶上一句实话：英文才是对照工具维护的版本。
 * 这句话保持英文，避免用机器译文来解释机器译文。
 */
export default function LocaleNotice() {
  const { lang } = useI18n();
  const pathname = usePathname() ?? "/";
  if (lang === "en") return null;

  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const english =
    path === `/${lang}/` || path.startsWith(`/${lang}/`) ? path.slice(lang.length + 1) || "/" : "/";

  return (
    <div className="border-b bg-muted/50">
      <p className={`${pageWrap} py-2 text-xs leading-5 text-muted-foreground`}>
        English is the maintained version of Toolbox Hub. This translation is machine-assisted and can lag behind the
        English page.{" "}
        <a href={english} className="font-medium text-foreground underline underline-offset-2">
          Open the English page
        </a>
      </p>
    </div>
  );
}
