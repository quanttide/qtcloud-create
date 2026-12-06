import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

// 冒烟：单页直出交付单元的文档。白屏（坏 import、渲染期崩溃、内容定位失败）会在这里失败
describe('单页展示', () => {
  it('顶栏标题、类别与交付单元', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(screen.getByRole('heading', { name: '量潮创意云' })).toBeInTheDocument()
    expect(screen.getByText('量潮课堂')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '编程课宣传片' })).toBeInTheDocument()
  })

  it('两篇文档按简报、阐述的顺序直排', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(screen.getByRole('heading', { name: '创意简报' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '导演阐述' })).toBeInTheDocument()
  })

  it('文档正文照抄事实源', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    expect(screen.getByText('会讲话就能写软件。')).toBeInTheDocument()
    expect(screen.getByText(/全片删掉文字，故事仍成立/)).toBeInTheDocument()
    expect(screen.getByText(/把前面所有的中间版本压成一段快速掠过/)).toBeInTheDocument()
  })

  it('段标题逐段出现', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    for (const heading of ['一句话立意', '给谁看', '素材边界', '验收', '结构', '画面与声音的取向']) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
    }
  })

  it('结构段按序编号，其余按条排列', () => {
    window.history.pushState({}, '', '/')
    render(<App />)
    const ordered = document.querySelectorAll('ol')
    expect(ordered).toHaveLength(1)
    expect(ordered[0].querySelectorAll('li')).toHaveLength(4)
    expect(document.querySelectorAll('ul').length).toBeGreaterThan(0)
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
    expect(screen.getByRole('heading', { name: '创意简报' })).toBeInTheDocument()
  })
})

afterEach(cleanup)
