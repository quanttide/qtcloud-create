// provider 客户端：Lite 从 content provider 取数。
// 构建期环境变量 VITE_API_BASE 未设置时视为未接通，页面退回仓内静态载荷（契约不变）。

const BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '')

export const providerBase = BASE
export const providerEnabled = BASE !== ''

// fetchAll 取一张资源表（tenants / categories / creatives）。
// 未接通、网络失败、非 2xx 一律返回 null，由调用方决定回退——页面不为取数失败白屏。
export async function fetchAll<T>(resource: string): Promise<T[] | null> {
  if (!providerEnabled) return null
  try {
    const res = await fetch(`${BASE}/${resource}`, { headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    return (await res.json()) as T[]
  } catch {
    return null
  }
}
