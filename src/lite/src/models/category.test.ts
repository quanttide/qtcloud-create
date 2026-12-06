import { describe, it, expect } from 'vitest'
import { selectCategories, categories, getCategory, categoriesOf } from './category'

describe('类别契约与内容', () => {
  it('载荷文件名与 name 对不上时被过滤', () => {
    const sample = {
      '/data/categories/qtclass.ts': {
        name: 'qtclass',
        tenant: 'quanttide-tech',
        title: '量潮课堂',
        description: '示例',
      },
      '/data/categories/mismatch.ts': {
        name: 'not-the-file-name',
        tenant: 'quanttide-tech',
        title: '对不上号',
        description: '文件名与 name 不一致',
      },
    }
    expect(selectCategories(sample).map((category) => category.name)).toEqual(['qtclass'])
  })

  it('量潮课堂类别挂在量潮科技租户下', () => {
    expect(categories.map((category) => category.name)).toEqual(['qtclass'])
    expect(getCategory('quanttide-tech', 'qtclass')?.title).toBe('量潮课堂')
    expect(categoriesOf('quanttide-tech')).toHaveLength(1)
    expect(categoriesOf('quanttide-founder')).toHaveLength(0)
  })
})
