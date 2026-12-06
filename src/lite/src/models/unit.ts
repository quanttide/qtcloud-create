// 交付单元契约：一个单元 = 一次可交付的产物（如编程课宣传片）
// 只装团队组织创意工作时要看的关键信息；全文留在档案仓，不上树

export interface DocumentRef {
  // 文档名，与档案仓里的文件名同名（brief / treatment）
  name: string
  // 文档中文名，如「创意简报」
  title: string
}

export interface Unit {
  // 交付单元名，与磁盘三级目录同名（vibe-coding），兼可读路径
  name: string
  // 所属类别名，与磁盘二级目录同名
  category: string
  title: string
  // 一句话交代这个单元是什么
  description: string
  // 一句话立意：这件东西要做到什么
  idea: string
  // 给谁看
  audience: string
  // 结构：按序的分段名，也能当进度清单
  outline: string[]
  // 验收：怎样算成了
  acceptance: string[]
  // 篇目：单元下有哪些文档，只列名称不上正文
  documents: DocumentRef[]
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
