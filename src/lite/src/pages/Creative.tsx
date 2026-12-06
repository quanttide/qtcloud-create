// 展示页：一眼看完一条创意的关键信息——是什么、给谁看、分几段、怎样算成，然后是简报与阐述两篇全文
// 页面只认 models/unit 的形状；数据优先取自 provider，取不到用仓内静态载荷
import { useEffect, useState } from 'react'
import { categories as staticCategories } from '../models/category'
import { creatives as staticCreatives } from '../models/creative'
import { loadContent, type Content } from '../content'

function useContent(): Content {
  const [content, setContent] = useState<Content>({
    creatives: staticCreatives,
    categories: staticCategories,
  })

  useEffect(() => {
    let alive = true
    // provider 未接通或取数失败时返回 null，保留静态载荷，不白屏
    void loadContent().then((next) => {
      if (alive && next) setContent(next)
    })
    return () => {
      alive = false
    }
  }, [])

  return content
}

function Creative() {
  const { creatives, categories } = useContent()
  // 现行只有一条创意；多条时按序直排，不做筛选与跳转
  const [creative] = creatives

  if (!creative) {
    return (
      <div className="liteEmpty">
        <h2>还没有上架的创意</h2>
      </div>
    )
  }

  const category = categories.find((item) => item.name === creative.category)

  return (
    <main className="unit">
      <header className="unitHead">
        <p className="unitKicker">{category?.title ?? creative.category}</p>
        <h2>{creative.title}</h2>
        <p className="unitMeta">{creative.description}</p>
      </header>

      {creative.documents.map((doc) => (
        <article key={doc.name} className="unitDoc">
          <h3 className="unitDocTitle">{doc.title}</h3>
          {doc.sections.map((section) => (
            <section key={section.heading} className="unitSection">
              <h4 className="unitSectionHead">{section.heading}</h4>
              {section.paragraphs?.map((line) => <p key={line}>{line}</p>)}
              {section.items &&
                (section.ordered ? (
                  <ol>
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ol>
                ) : (
                  <ul>
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ))}
            </section>
          ))}
        </article>
      ))}
    </main>
  )
}

export default Creative
