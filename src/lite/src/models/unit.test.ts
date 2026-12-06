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
        documents: [],
      },
      '/data/units/mismatch.ts': {
        name: 'not-the-file-name',
        category: 'qtclass',
        title: '对不上号',
        description: '文件名与 name 不一致',
        documents: [],
      },
    }
    expect(selectUnits(sample).map((unit) => unit.name)).toEqual(['vibe-coding'])
  })

  it('编程课单元在 qtclass 类别下，含简报与阐述两篇', () => {
    expect(units.map((unit) => unit.name)).toEqual(['vibe-coding'])
    const unit = getUnit('qtclass', 'vibe-coding')
    expect(unit?.title).toBe('编程课宣传片')
    expect(unit?.documents.map((doc) => doc.name)).toEqual(['brief', 'treatment'])
    expect(unitsOf('qtclass')).toHaveLength(1)
  })

  it('每篇文档都有段，段落或条目至少一项', () => {
    for (const unit of units) {
      for (const doc of unit.documents) {
        expect(doc.sections.length).toBeGreaterThan(0)
        for (const section of doc.sections) {
          expect(section.paragraphs ?? section.items).toBeTruthy()
        }
      }
    }
  })
})
