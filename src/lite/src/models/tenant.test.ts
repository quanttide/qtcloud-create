import { describe, it, expect } from 'vitest'
import { selectTenants, tenants, getTenant } from './tenant'

describe('租户契约与内容', () => {
  it('载荷文件名与 name 对不上时被过滤', () => {
    const sample = {
      '/data/tenants/quanttide-tech.ts': {
        name: 'quanttide-tech',
        title: '量潮科技',
        description: '示例',
      },
      '/data/tenants/mismatch.ts': {
        name: 'not-the-file-name',
        title: '对不上号',
        description: '文件名与 name 不一致',
      },
    }
    expect(selectTenants(sample).map((tenant) => tenant.name)).toEqual(['quanttide-tech'])
  })

  it('科技租户在库', () => {
    expect(tenants.map((tenant) => tenant.name)).toEqual(['quanttide-tech'])
    expect(getTenant('quanttide-tech')?.title).toBe('量潮科技')
    expect(getTenant('quanttide-founder')).toBeUndefined()
  })
})
