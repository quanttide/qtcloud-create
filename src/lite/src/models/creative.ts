// 创意契约：一条创意 = 创意工作的一次产物（一条片子，如编程课宣传片），下面按文档分篇（brief / treatment）
// 静态数据先行，页面只认本形状；文本照抄事实源，只换载体不改写

// 文档内的一段：段标题 + 段落或条目
export interface Section {
  // 段标题，如「一句话立意」
  heading: string
  // 段落逐段渲染
  paragraphs?: string[]
  // 条目逐条渲染；ordered 为真时按序编号
  items?: string[]
  ordered?: boolean
}

export interface Document {
  // 文档名，与事实源同名（brief / treatment），兼可读路径
  name: string
  // 文档中文名，如「创意简报」
  title: string
  sections: Section[]
}

export interface Creative {
  // 创意名，与磁盘三级目录同名（vibe-coding），兼可读路径
  name: string
  // 所属类别名，与磁盘二级目录同名
  category: string
  title: string
  description: string
  // 该条创意下的文档，按阅读顺序排列
  documents: Document[]
}

// 载荷键 = data/creatives/<name>.ts；文件名与 name 对不上的载荷不入库
export function selectCreatives(modules: Record<string, Creative>): Creative[] {
  return Object.entries(modules)
    .map(([path, creative]) => (nameOf(path) === creative.name ? creative : null))
    .filter((item): item is Creative => item !== null)
    .sort((a, b) => a.name.localeCompare(b.name))
}

function nameOf(path: string): string | null {
  if (!path.startsWith('/data/creatives/') || !path.endsWith('.ts')) return null
  return path.slice('/data/creatives/'.length, -3)
}

// 创意内容库：data/creatives/ 静态载荷，一个文件一条创意
const creativeModules = import.meta.glob('/data/creatives/**/*.ts', {
  eager: true,
  import: 'default',
}) as Record<string, Creative>

export const creatives: Creative[] = selectCreatives(creativeModules)

export function getCreative(category: string, name: string): Creative | undefined {
  return creatives.find((item) => item.category === category && item.name === name)
}

// 某个类别下的创意；目录不存在则该项不出现
export function creativesOf(categoryName: string): Creative[] {
  return creatives.filter((item) => item.category === categoryName)
}
