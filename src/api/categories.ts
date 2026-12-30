import { createSignal } from "solid-js";
import type { ApiCategory } from "./ska-web";

/**
 * 主站内容分类注册表。
 * 内置「文章 / 笔记」作为兜底；启动后由 ska-web `/api/v1/categories`
 * 拉取启用中的全部分类（文章、笔记、游记……）替换，UI 与客户端按表驱动。
 */
export interface ContentCategory {
  id: string;
  label: string;
  /** 相对站点根，如 api/v1/content/posts */
  listPath: string;
  /** 须含 {slug}，如 api/v1/content/posts/{slug} */
  detailPath: string;
  /** 列表计数单位，默认「篇」 */
  unit?: string;
}

/** 兜底分类：分类接口不可用时保持原有行为。 */
export const CONTENT_CATEGORIES: readonly ContentCategory[] = [
  {
    id: "posts",
    label: "文章",
    listPath: "api/v1/posts",
    detailPath: "api/v1/posts/{slug}",
    unit: "篇",
  },
  {
    id: "notes",
    label: "笔记",
    listPath: "api/v1/notes",
    detailPath: "api/v1/notes/{slug}",
    unit: "条",
  },
];

const [categoriesSignal, setCategoriesSignal] =
  createSignal<readonly ContentCategory[]>(CONTENT_CATEGORIES);

/** 当前生效的内容分类（响应式）。 */
export const contentCategories = categoriesSignal;

export function contentCategoryFromApi(item: ApiCategory): ContentCategory {
  const slug = item.slug;
  return {
    id: slug,
    label: item.name,
    listPath: `api/v1/content/${slug}`,
    detailPath: `api/v1/content/${slug}/{slug}`,
    unit: item.layout === "note" ? "条" : "篇",
  };
}

/** 用 ska-web 分类接口返回的列表替换当前分类；空列表时保留兜底。 */
export function applyApiCategories(items: readonly ApiCategory[]): void {
  const mapped = items.map(contentCategoryFromApi);
  if (mapped.length > 0) setCategoriesSignal(mapped);
}

export function resetContentCategories(): void {
  setCategoriesSignal(CONTENT_CATEGORIES);
}

export const DEFAULT_CONTENT_CATEGORY_ID = CONTENT_CATEGORIES[0]!.id;

export function getContentCategory(id?: string | null): ContentCategory {
  const list = categoriesSignal();
  return list.find((c) => c.id === id) ?? list[0] ?? CONTENT_CATEGORIES[0]!;
}

export function contentCategoryIndex(id?: string | null): number {
  const idx = categoriesSignal().findIndex((c) => c.id === id);
  return idx >= 0 ? idx : 0;
}

export function resolveApiPath(path: string, params: Record<string, string> = {}): string {
  let resolved = path.replace(/^\/+/, "");
  for (const [key, value] of Object.entries(params)) {
    resolved = resolved.replaceAll(`{${key}}`, encodeURIComponent(value));
  }
  return resolved;
}
