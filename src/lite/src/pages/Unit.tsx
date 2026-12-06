// 交付单元页：打开就看单元下的文档全文，不做层级导航，页尾不放文字提示
// 页面只认 models/unit 的形状；文字与事实源一致（照抄，不改写）
import { categories } from '../models/category'
import { units } from '../models/unit'

function Unit() {
  // 现行只有一个单元；多个时按序直排，不做筛选与跳转
  const [unit] = units

  if (!unit) {
    return (
      <div className="liteEmpty">
        <h2>还没有上架的交付单元</h2>
      </div>
    )
  }

  const category = categories.find((item) => item.name === unit.category)

  return (
    <main className="unit">
      <header className="unitHead">
        <p className="unitKicker">{category?.title ?? unit.category}</p>
        <h2>{unit.title}</h2>
        <p className="unitMeta">{unit.description}</p>
      </header>

      {unit.documents.map((doc) => (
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

export default Unit
