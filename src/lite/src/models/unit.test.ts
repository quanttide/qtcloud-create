import { describe, it, expect } from 'vitest'
import { selectUnits, units, getUnit, unitsOf } from './unit'

describe('交付单元契约与内容', () => {
  it('载荷文件名与 name 对不上时被过滤', () => {
    const sample = {
      '/data/units/vibe-coding.ts': {
        name: 'vibe-coding',
        category: 'qtclass',
        title: '编程课宣传片',
        description: '示例',
        idea: '示例立意',
        audience: '示例受众',
        outline: ['一段'],
        acceptance: ['一条'],
        documents: [],
      },
      '/data/units/mismatch.ts': {
        name: 'not-the-file-name',
        category: 'qtclass',
        title: '对不上号',
        description: '文件名与 name 不一致',
        idea: '示例',
        audience: '示例',
        outline: [],
        acceptance: [],
        documents: [],
      },
    }
    expect(selectUnits(sample).map((unit) => unit.name)).toEqual(['vibe-coding'])
  })

  it('编程课单元在 qtclass 类别下，篇目只有名称', () => {
    expect(units.map((unit) => unit.name)).toEqual(['vibe-coding'])
    const unit = getUnit('qtclass', 'vibe-coding')
    expect(unit?.title).toBe('编程课宣传片')
    expect(unit?.documents.map((doc) => doc.title)).toEqual(['创意简报', '导演阐述'])
    expect(unitsOf('qtclass')).toHaveLength(1)
  })

  it('关键项齐全：立意、受众、结构、验收都不空', () => {
    for (const unit of units) {
      expect(unit.idea.length).toBeGreaterThan(0)
      expect(unit.audience.length).toBeGreaterThan(0)
      expect(unit.outline.length).toBeGreaterThan(0)
      expect(unit.acceptance.length).toBeGreaterThan(0)
    }
  })
})
