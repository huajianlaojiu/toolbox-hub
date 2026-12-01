"use client";
import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { LOCALES, getLocale } from "./locales";

/** 语言包：key 是英文原文（source-string），value 是译文 */
export type Messages = Record<string, string>;

/** 当前语言的工具卡片文案。只含标题和一句话描述，不含长篇 SEO 正文。 */
export type ToolCardCopy = Record<string, { title: string; description: string }>;

interface I18nCtx {
  lang: string;
  /** 英文原文 → 当前语言译文；查不到就回退英文原文（永远可渲染，不会开天窗） */
  L: (en: string) => string;
  /** 同 L 的别名，站点 UI 沿用历史调用名 */
  t: (key: string) => string;
  /** 带占位符插值的翻译：tl("About the {title}", { title }) → 先翻译模板再注入变量 */
  tl: (tmpl: string, vars: Record<string, string>) => string;
  setLocale: (code: string) => void;
  /** 英文为空对象，卡片回退 tools-data。其他语言只注入这一门语言的短文案。 */
  cards: ToolCardCopy;
}

const Ctx = createContext<I18nCtx>({
  lang: "en",
  L: (s) => s,
  t: (s) => s,
  tl: (tmpl, vars) => tmpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : `{${k}}`)),
  setLocale: () => {},
  cards: {},
});

const STORAGE_KEY = "tb-lang";

const NON_EN_CODES = LOCALES.filter((l) => l.code !== "en").map((l) => l.code);
const KNOWN = new Set(NON_EN_CODES);

/** 把路径切成目标语言版本：根路径加前缀，已有前缀则替换 */
export function localizePath(pathname: string, code: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (code === "en") {
    if (KNOWN.has(segments[0] ?? "")) segments.shift();
  } else if (KNOWN.has(segments[0] ?? "")) {
    segments[0] = code;
  } else {
    segments.unshift(code);
  }
  const rest = segments.join("/");
  return rest ? `/${rest}/` : "/";
}

/** 从 /zh/tools/xxx/ 取出语言段，没有则视为英文 */
export function langFromPath(pathname: string): string {
  const seg = pathname.split("/").filter(Boolean)[0] ?? "";
  return KNOWN.has(seg) ? seg : "en";
}

/** Intl 用的语言标签（站点语言码 → BCP47，保证服务端与浏览器格式一致） */
export function intlLocale(code: string): string {
  if (code === "zh") return "zh-CN";
  if (code === "pt") return "pt-BR";
  return code;
}

/**
 * 语言包由 Server Component 在构建时读取并通过 props 注入——
 * 每个语言版本只打包自己的译文，不会 15 种语言全塞进一个 bundle。
 */
export function I18nProvider({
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
  const lookup = useCallback((s: string) => dict[s] ?? s, [dict]);
  const tl = useCallback(
    (tmpl: string, vars: Record<string, string>) => lookup(tmpl).replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : `{${k}}`)),
    [lookup]
  );

  const setLocale = useCallback((code: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
    try {
      window.location.href = localizePath(window.location.pathname, code);
    } catch {
      /* ignore */
    }
  }, []);

  // RTL 语言（阿拉伯语）需要 dir="rtl"
  useEffect(() => {
    try {
      document.documentElement.dir = getLocale(lang).rtl ? "rtl" : "ltr";
    } catch {
      /* ignore */
    }
  }, [lang]);

  const value = useMemo<I18nCtx>(() => ({ lang, L: lookup, t: lookup, tl, setLocale, cards }), [lang, lookup, tl, setLocale, cards]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
