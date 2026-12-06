import 'package:flutter_test/flutter_test.dart';
import 'package:qtcloud_create_studio/models/creative.dart';
import 'package:qtcloud_create_studio/services/creative_md.dart';

const _sample = '''# 创意简报

## 一句话立意
会讲话就能写软件。

## 给谁看
完全没写过软件的人。

## 结构
1. 门槛
2. 第一个人做出来
3. 第二、第三个人做出来
4. 结论不说出口

## 验收
- 删掉文字故事仍成立
- 没有一句需要被说服的话
''';

void main() {
  test('解析：标题、段、有序与无序条目各归各位', () {
    final parsed = parseDocument(_sample, name: 'brief');
    expect(parsed.problems, isEmpty);
    final doc = parsed.document;
    expect(doc.name, 'brief');
    expect(doc.title, '创意简报');
    expect(doc.sections.map((s) => s.heading).toList(),
        ['一句话立意', '给谁看', '结构', '验收']);
    expect(doc.sections[0].paragraphs.single, '会讲话就能写软件。');
    expect(doc.sections[2].items.length, 4);
    expect(doc.sections[2].ordered, isTrue);
    expect(doc.sections[3].ordered, isFalse);
  });

  test('往返：序列化再解析，内容不丢', () {
    final first = parseDocument(_sample, name: 'brief').document;
    final again = parseDocument(serializeDocument(first), name: 'brief').document;
    expect(again.title, first.title);
    expect(again.sections.length, first.sections.length);
    for (var i = 0; i < first.sections.length; i++) {
      expect(again.sections[i].heading, first.sections[i].heading);
      expect(again.sections[i].paragraphs, first.sections[i].paragraphs);
      expect(again.sections[i].items, first.sections[i].items);
      expect(again.sections[i].ordered, first.sections[i].ordered);
    }
  });

  test('空段与三级标题当场报出来', () {
    final parsed = parseDocument('## 空段\n\n### 三级\n', name: 'brief');
    expect(parsed.problems.any((p) => p.contains('空段')), isTrue);
    expect(parsed.problems.any((p) => p.contains('三级标题')), isTrue);
  });

  test('契约往返：Creative → JSON → Creative', () {
    final creative = Creative(
      name: 'vibe-coding',
      category: 'qtclass',
      title: '编程课宣传片',
      description: '示例',
      documents: [parseDocument(_sample, name: 'brief').document],
    );
    final back = Creative.fromJson(creative.toJson());
    expect(back.name, 'vibe-coding');
    expect(back.documents.single.sections[2].ordered, isTrue);
    expect(back.documents.single.sections[2].items.length, 4);
  });
}
