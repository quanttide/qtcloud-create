// 类别契约：租户下的业务类别（qtclass 等），一个类别收一叠交付单元
// 对应 docs/intro 三级结构的第二级；静态数据先行，页面只认本形状

export interface Category {
  // 类别名，与磁盘二级目录同名（qtclass），兼可读路径
  name: string
  // 所属租户名，与磁盘一级目录同名
  tenant: string
  title: string
  description: string
}

// 载荷键 = data/categories/<name>.ts；文件名与 name 对不上的载荷不入库
export function selectCategories(modules: Record<string, Category>): Category[] {
  return Object.entries(modules)
    .map(([path, category]) => (nameOf(path) === category.name ? category : null))
    .filter((item): item is Category => item !== null)
    .sort((a, b) => a.name.localeCompare(b.name))
}

function nameOf(path: string): string | null {
  if (!path.startsWith('/data/categories/') || !path.endsWith('.ts')) return null
  return path.slice('/data/categories/'.length, -3)
}

// 类别内容库：data/categories/ 静态载荷，一个文件一个类别
const categoryModules = import.meta.glob('/data/categories/**/*.ts', {
  eager: true,
  import: 'default',
}) as Record<string, Category>

export const categories: Category[] = selectCategories(categoryModules)

export function getCategory(tenant: string, name: string): Category | undefined {
  return categories.find((item) => item.tenant === tenant && item.name === name)
}

// 某个租户下的类别；目录不存在则该项不出现
export function categoriesOf(tenantName: string): Category[] {
  return categories.filter((item) => item.tenant === tenantName)
}
