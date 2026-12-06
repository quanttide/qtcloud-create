import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

// 产品主页：一句话立住、功能说清、入口给全——白屏或改错指向都会在这里失败
describe('产品主页', () => {
  it('首屏给出一句话与唯一主行动', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /一条创意，一份正本/ })).toBeInTheDocument()
    const cta = screen.getByRole('link', { name: /去看看/ })
    expect(cta).toHaveAttribute('href', 'https://lite.create.cloud.quanttide.com/')
  })

  it('功能四件都在', () => {
    render(<App />)
    for (const title of ['按三级组织', '一条创意一条记录', '编辑完就提交', '一个来源供三处用']) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    }
  })

  it('入口给到 Lite 链接与其余入口的启动方式', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /打开展示站/ })).toBeInTheDocument()
    expect(screen.getByText('flutter run -d chrome')).toBeInTheDocument()
    expect(screen.getByText('cargo install --path src/cli')).toBeInTheDocument()
    expect(screen.getByText('GET /creatives')).toBeInTheDocument()
  })

  it('不摆版本号之类的开发侧信息', () => {
    render(<App />)
    expect(screen.queryByText(/v0\.\d/)).toBeNull()
  })
})

afterEach(cleanup)
