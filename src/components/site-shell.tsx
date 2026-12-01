import { I18nProvider, type Messages, type ToolCardCopy } from "@/lib/i18n";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ConsentBanner from "@/components/shared/consent-banner";

/**
 * 站点外壳。访客站点只有英文：lang="en"，字典为空，文案用英文源串。
 * [lang] 路由仍可传入译文，但当前不会生成那些页面。
 */
export default function SiteShell({
  lang,
  dict,
  cards = {},
  children,
}: {
  lang: string;
  dict: Messages;
  cards?: ToolCardCopy;
  children: React.ReactNode;
}) {
  return (
    <I18nProvider lang={lang} dict={dict} cards={cards}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {/* 同意管理横幅放在 Provider 内，文案可随当前语言字典翻译 */}
      <ConsentBanner />
    </I18nProvider>
  );
}
