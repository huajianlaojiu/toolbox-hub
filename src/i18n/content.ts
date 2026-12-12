// 服务端运行时：按语言读取构建期生成的译文并插值。
// 仅被 Server Component 引入（不进入客户端 bundle 的“全语言内容”）。
import type { ToolContent } from "@/lib/tool-content";
import { contentOverrides, getToolContent } from "@/lib/tool-content";
import { tools } from "@/lib/tools-data";
import { toolTranslationIndexable } from "@/lib/locale-index";
import { pickLocalizedToolContent } from "./pick-content";
import { CONTENT } from "./content/index";

const toolMap = new Map(tools.map((t) => [t.slug, t]));

function interpolate(s: string, vars: Record<string, string>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : `{${k}}`));
}

function interpolateContent(c: ToolContent, vars: Record<string, string>): ToolContent {
  return {
    intro: c.intro ? interpolate(c.intro, vars) : c.intro,
    howTo: (c.howTo || []).map((h) => ({ step: interpolate(h.step, vars), detail: interpolate(h.detail, vars) })),
    faq: (c.faq || []).map((f) => ({ q: interpolate(f.q, vars), a: interpolate(f.a, vars) })),
    useCases: (c.useCases || []).map((u) => interpolate(u, vars)),
    tips: (c.tips || []).map((t) => interpolate(t, vars)),
    ...(c.example ? { example: interpolate(c.example, vars) } : {}),
    ...(c.instead
      ? {
          instead: c.instead.map((item) => ({
            ...item,
            when: interpolate(item.when, vars),
            ...(item.label ? { label: interpolate(item.label, vars) } : {}),
          })),
        }
      : {}),
  };
}

export interface ToolMetaI18n {
  title: string;
  description: string;
  keywords: string[];
}

/** 取某语言下的工具元数据（标题/描述/关键词），缺译文回退英文 */
export function getMeta(lang: string, slug: string): ToolMetaI18n {
  const base = toolMap.get(slug);
  if (!base) return { title: slug, description: "", keywords: [] };
  if (lang === "en" || !CONTENT[lang] || !toolTranslationIndexable(lang, slug)) {
    return { title: base.title, description: base.description, keywords: base.keywords };
  }
  const m = CONTENT[lang]?.meta?.[slug];
  if (!m) return { title: base.title, description: base.description, keywords: base.keywords };
  return {
    title: m.title ?? base.title,
    description: m.description ?? base.description,
    keywords: m.keywords?.length ? m.keywords : base.keywords,
  };
}

export { pickLocalizedToolContent } from "./pick-content";

/** 取某语言下的工具 SEO 内容（已插值 {title}/{desc}），缺译文回退英文 */
export function getContent(lang: string, slug: string): ToolContent {
  const base = toolMap.get(slug);
  const title = base?.title ?? slug;
  const desc = base?.description ?? "";
  const english = interpolateContent(getToolContent(slug), { title, desc });
  // 译文缺段、过短，或步骤/问答对不上当前英文时，显示英文，不展示过时的机器译文。
  if (lang === "en" || !CONTENT[lang] || !toolTranslationIndexable(lang, slug)) return english;

  const langContent = CONTENT[lang];
  const override = langContent.overrides?.[slug] as ToolContent | undefined;
  const chosen = pickLocalizedToolContent(english, slug in contentOverrides, override, langContent.generic);
  if (chosen === english) return english;
  const meta = getMeta(lang, slug);
  return interpolateContent(chosen, { title: meta.title, desc: meta.description });
}

export interface CardCopy {
  title: string;
  description: string;
}

/**
 * 首页卡片和头部搜索只用得到标题与一句话描述。
 * 完整 CONTENT（含 intro/faq，15 语言约 4.8MB）只能留在服务端。
 * 这里按语言抽出短文案，由布局作为 props 注入当前语言，不进共享 JS。
 */
export function getCardCopy(lang: string): Record<string, CardCopy> {
  if (lang === "en" || !CONTENT[lang]) return {};
  const meta = CONTENT[lang].meta as Record<string, { title?: string; description?: string }> | undefined;
  if (!meta) return {};
  const out: Record<string, CardCopy> = {};
  for (const [slug, m] of Object.entries(meta)) {
    if (!m?.title && !m?.description) continue;
    out[slug] = { title: m.title || "", description: m.description || "" };
  }
  return out;
}
