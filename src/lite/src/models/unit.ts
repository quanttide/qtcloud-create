// 交付单元契约：一个单元 = 一次可交付的产物（如编程课宣传片），单元下按文档分篇（brief / treatment）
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

export interface Unit {
  // 交付单元名，与磁盘三级目录同名（vibe-coding），兼可读路径
  name: string
  // 所属类别名，与磁盘二级目录同名
  category: string
  title: string
  description: string
  // 单元内的文档，按阅读顺序排列
  documents: Document[]
}

// 载荷键 = data/units/<name>.ts；文件名与 name 对不上的载荷不入库
export function selectUnits(modules: Record<string, Unit>): Unit[] {
  return Object.entries(modules)
    .map(([path, unit]) => (nameOf(path) === unit.name ? unit : null))
    .filter((item): item is Unit => item !== null)
    .sort((a, b) => a.name.localeCompare(b.name))
}

function nameOf(path: string): string | null {
  if (!path.startsWith('/data/units/') || !path.endsWith('.ts')) return null
  return path.slice('/data/units/'.length, -3)
}

// 交付单元内容库：data/units/ 静态载荷，一个文件一个单元
const unitModules = import.meta.glob('/data/units/**/*.ts', {
  eager: true,
  import: 'default',
}) as Record<string, Unit>

export const units: Unit[] = selectUnits(unitModules)

export function getUnit(category: string, name: string): Unit | undefined {
  return units.find((item) => item.category === category && item.name === name)
}

// 某个类别下的交付单元；目录不存在则该项不出现
export function unitsOf(categoryName: string): Unit[] {
  return units.filter((item) => item.category === categoryName)
}
