// 内容来源：优先 provider，取不到就用仓内静态载荷。
// 页面只认 models/ 的形状，换数据源不改页面。
import { categories as staticCategories, type Category } from './models/category'
import { creatives as staticCreatives, type Creative } from './models/creative'
import { fetchAll } from './provider'

export interface Content {
  creatives: Creative[]
  categories: Category[]
}

// loadContent 请求 provider；未接通或失败返回 null，由页面保留静态载荷。
export async function loadContent(): Promise<Content | null> {
  const [creatives, categories] = await Promise.all([
    fetchAll<Creative>('creatives'),
    fetchAll<Category>('categories'),
  ])
  if (creatives === null && categories === null) return null
  return {
    creatives: creatives ?? staticCreatives,
    categories: categories ?? staticCategories,
  }
}
