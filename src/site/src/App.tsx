import './App.css'

// 产品主页：一句话、几件功能、几个入口。不摆版本号，不列内容清单（那是 Lite 的活）。

const LITE_URL = 'https://lite.create.cloud.quanttide.com/'

const features = [
  {
    title: '按三级组织',
    body: '租户 → 类别 → 创意。一个主体的项目放一处，一类业务收一叠创意，一条片子一个目录。',
  },
  {
    title: '一条创意一条记录',
    body: '创意简报写要什么，导演阐述写怎么拍；文档分篇落盘，编号与目录同名。',
  },
  {
    title: '编辑完就提交',
    body: '操作台左栏改、右栏当场看，点提交即写回内容服务，不留第二份副本。',
  },
  {
    title: '一个来源供三处用',
    body: '展示站、操作台、命令行读的是同一份内容，谁改了都走同一条路。',
  },
]

const entries = [
  {
    name: 'Lite',
    what: '在线看一条创意',
    action: '打开展示站 →',
    href: LITE_URL,
  },
  {
    name: 'Studio',
    what: '本地起操作台',
    action: 'flutter run -d chrome',
  },
  {
    name: 'CLI',
    what: '命令行读写',
    action: 'cargo install --path src/cli',
  },
  {
    name: 'Provider',
    what: '内容服务接口',
    action: 'GET /creatives',
  },
]

export default function App() {
  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">量潮创意云</p>
        <h1>一条创意，一份正本，走到屏幕上。</h1>
        <p className="lede">
          组织创意、写简报与阐述、提交上线，都在一处完成；看的人、改的人、跑批量的人读的是同一份内容。
        </p>
        <div className="actions">
          <a className="primary" href={LITE_URL}>
            去看看 →
          </a>
          <span className="hint">不用注册，打开就是内容</span>
        </div>
      </header>

      <section className="features">
        <h2>它能做什么</h2>
        <ul className="grid">
          {features.map((feature) => (
            <li key={feature.title} className="card">
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="entries">
        <h2>从哪儿进</h2>
        <ul className="grid">
          {entries.map((entry) => (
            <li key={entry.name} className="entry">
              <h3>{entry.name}</h3>
              <p>{entry.what}</p>
              {entry.href ? (
                <a className="entryLink" href={entry.href}>
                  {entry.action}
                </a>
              ) : (
                <code className="entryCmd">{entry.action}</code>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
