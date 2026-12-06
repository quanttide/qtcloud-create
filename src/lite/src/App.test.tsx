import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

// 冒烟：单页展示交付单元的关键信息。白屏（坏 import、渲染期崩溃、内容定位失败）会在这里失败
describe('单页展示', () => {
  it('顶栏标题、类别与交付单元', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(screen.getByRole('heading', { name: '量潮创意云' })).toBeInTheDocument()
    expect(screen.getByText('量潮课堂')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '编程课宣传片' })).toBeInTheDocument()
  })

  it('一句话立意与受众摆在最前', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(screen.getByRole('heading', { name: '会讲话就能写软件。' })).toBeInTheDocument()
    expect(screen.getByText(/^给谁看：完全没写过软件/)).toBeInTheDocument()
  })

  it('结构四段按序、验收四条逐条', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    const ordered = document.querySelectorAll('ol')
    expect(ordered).toHaveLength(1)
    expect(ordered[0].querySelectorAll('li')).toHaveLength(4)
    expect(screen.getByText('第二、第三个人做出来')).toBeInTheDocument()
    expect(screen.getByText(/全片删掉文字，故事仍成立/)).toBeInTheDocument()
  })

  it('只列篇目，不上全文', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(screen.getByText('创意简报')).toBeInTheDocument()
    expect(screen.getByText('导演阐述')).toBeInTheDocument()
    // 阐述里的画面取向细节属于全文，不在关键信息里
    expect(screen.queryByText(/不拍 AI 的思考过程和结果面板/)).toBeNull()
    expect(screen.queryByText(/用密度代替数字/)).toBeNull()
  })

  it('不做层级导航：无页签、无链接', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(document.querySelectorAll('a')).toHaveLength(0)
  })

  it('未知路径回到首页', () => {
    window.history.pushState({}, '', '/workbench/quanttide-tech/qtclass/vibe-coding')
    render(<App />)
    expect(screen.getByRole('heading', { name: '编程课宣传片' })).toBeInTheDocument()
  })
})

afterEach(cleanup)
