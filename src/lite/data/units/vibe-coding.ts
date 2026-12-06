import type { Unit } from '../../src/models/unit'

// 编程课宣传片的关键信息。立意、受众、验收与 profile 仓 quanttide-tech/qtclass/vibe-coding/ 下
// brief.md 一致，结构与 treatment.md 一致——只取关键信息，不上全文
const unit: Unit = {
  name: 'vibe-coding',
  category: 'qtclass',
  title: '编程课宣传片',
  description: '量潮课堂编程课的宣传片：一张创意简报，一份导演阐述。',
  idea: '会讲话就能写软件。',
  audience:
    '完全没写过软件、但已经愿意跟 AI 打交道的人。看完要留下的不是「这门课教什么」，而是「我上完会经历什么」。',
  outline: ['门槛', '第一个人做出来', '第二、第三个人做出来', '结论不说出口'],
  acceptance: [
    '给没上过课的人看，他问的是「我也能做吗」，不是「这个课讲啥」',
    '全片删掉文字，故事仍成立',
    '全片没有一句需要被说服的话',
    '每一段都有人在做，没有一段是人在讲',
  ],
  documents: [
    { name: 'brief', title: '创意简报' },
    { name: 'treatment', title: '导演阐述' },
  ],
}

export default unit
