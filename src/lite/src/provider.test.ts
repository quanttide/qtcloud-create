import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchAll, providerEnabled, providerBase } from './provider'
import { loadContent } from './content'

// 测试环境未设置 VITE_API_BASE：provider 视为未接通
describe('provider 客户端', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('未接通时基址为空、取数返回 null', async () => {
    expect(providerBase).toBe('')
    expect(providerEnabled).toBe(false)
    await expect(fetchAll('creatives')).resolves.toBeNull()
    await expect(loadContent()).resolves.toBeNull()
  })
})
