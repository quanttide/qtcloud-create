// 展示页：一眼看完交付单元的关键信息——是什么、要做到什么、给谁看、分几段、怎样算成、有哪些文档
// 页面只认 models/unit 的形状；全文不上树，要看全文去档案仓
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

      <section className="unitCard">
        <h3 className="unitCardHead">{unit.idea}</h3>
        <p className="unitAudience">给谁看：{unit.audience}</p>
      </section>

      <section className="unitBlock">
        <h4 className="unitBlockHead">结构</h4>
        <ol>
          {unit.outline.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ol>
      </section>

      <section className="unitBlock">
        <h4 className="unitBlockHead">验收</h4>
        <ul>
          {unit.acceptance.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="unitBlock">
        <h4 className="unitBlockHead">文档</h4>
        <ul className="unitDocs">
          {unit.documents.map((doc) => (
            <li key={doc.name}>{doc.title}</li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default Unit
