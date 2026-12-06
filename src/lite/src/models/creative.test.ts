import { describe, it, expect } from 'vitest'
import { selectCreatives, creatives, getCreative, creativesOf } from './creative'

describe('创意契约与内容', () => {
  it('载荷文件名与 name 对不上时被过滤', () => {
    const sample = {
      '/data/creatives/vibe-coding.ts': {
        name: 'vibe-coding',
        category: 'qtclass',
        title: '编程课宣传片',
        description: '示例',
        documents: [],
      },
      '/data/creatives/mismatch.ts': {
        name: 'not-the-file-name',
        category: 'qtclass',
        title: '对不上号',
        description: '文件名与 name 不一致',
        documents: [],
      },
    }
    expect(selectCreatives(sample).map((creative) => creative.name)).toEqual(['vibe-coding'])
  })

  it('编程课这条创意在 qtclass 类别下，含简报与阐述两篇', () => {
    expect(creatives.map((creative) => creative.name)).toEqual(['vibe-coding'])
    const creative = getCreative('qtclass', 'vibe-coding')
    expect(creative?.title).toBe('编程课宣传片')
    expect(creative?.documents.map((doc) => doc.name)).toEqual(['brief', 'treatment'])
    expect(creativesOf('qtclass')).toHaveLength(1)
  })

  it('每篇文档都有段，段落或条目至少一项', () => {
    for (const creative of creatives) {
      for (const doc of creative.documents) {
        expect(doc.sections.length).toBeGreaterThan(0)
        for (const section of doc.sections) {
          expect(section.paragraphs ?? section.items).toBeTruthy()
        }
      }
    }
  })
})
