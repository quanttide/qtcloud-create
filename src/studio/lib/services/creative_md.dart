// 文档 Markdown 约定：一篇文档 ↔ 一段 Markdown，规则这一份。
//
//   # 创意简报            ← 文档标题（可选，缺省用原题）
//   ## 一句话立意          ← 段标题
//   会讲话就能写软件。      ← 段落（空行分隔两段）
//   ## 素材边界
//   - 条目一               ← 无序条目
//   ## 结构
//   1. 第一段              ← 有序条目
//
// 解析当场报错：段标题下既没段落也没条目、文件里出现三级以上标题，都直接说出来，不静默吞掉。
import '../models/creative.dart';

/// 解析结果：文档 + 问题清单（空表示没问题）。
class ParsedDocument {
  const ParsedDocument(this.document, this.problems);

  final Document document;
  final List<String> problems;
}

ParsedDocument parseDocument(String markdown, {required String name}) {
  final problems = <String>[];
  var title = '';
  final sections = <Section>[];

  String? heading;
  final paragraphs = <String>[];
  final items = <String>[];
  var ordered = false;
  var buffer = <String>[];

  void flushParagraph() {
    if (buffer.isEmpty) return;
    final text = buffer.join(' ').trim();
    if (text.isNotEmpty) paragraphs.add(text);
    buffer = <String>[];
  }

  void flushSection() {
    flushParagraph();
    if (heading == null) {
      if (paragraphs.isEmpty && items.isEmpty) return;
      heading = title.isEmpty ? name : title;
    }
    if (paragraphs.isEmpty && items.isEmpty) {
      problems.add('段「$heading」下面既没有段落也没有条目');
    }
    sections.add(Section(
      heading: heading!,
      paragraphs: List.of(paragraphs),
      items: List.of(items),
      ordered: ordered,
    ));
    heading = null;
    paragraphs.clear();
    items.clear();
    ordered = false;
  }

  for (final rawLine in markdown.split('\n')) {
    final line = rawLine.trimRight();
    if (line.startsWith('### ')) {
      problems.add('三级标题不支持：$line');
      continue;
    }
    if (line.startsWith('## ')) {
      flushSection();
      heading = line.substring(3).trim();
      continue;
    }
    if (line.startsWith('# ')) {
      flushSection();
      title = line.substring(2).trim();
      continue;
    }
    if (line.trim().isEmpty) {
      flushParagraph();
      continue;
    }
    final trimmed = line.trimLeft();
    if (trimmed.startsWith('- ')) {
      flushParagraph();
      items.add(trimmed.substring(2).trim());
      continue;
    }
    final numbered = RegExp(r'^\d+\.\s+(.*)$').firstMatch(trimmed);
    if (numbered != null) {
      flushParagraph();
      ordered = true;
      items.add(numbered.group(1)!.trim());
      continue;
    }
    buffer.add(trimmed);
  }
  flushSection();

  if (sections.isEmpty) problems.add('文档里没有任何内容');
  if (ordered && items.isEmpty) problems.add('有序条目为空');

  return ParsedDocument(
    Document(name: name, title: title.isEmpty ? name : title, sections: sections),
    problems,
  );
}

String serializeDocument(Document document) {
  final out = <String>['# ${document.title}', ''];
  for (final section in document.sections) {
    out.add('## ${section.heading}');
    for (final paragraph in section.paragraphs) {
      out.add(paragraph);
      out.add('');
    }
    for (var i = 0; i < section.items.length; i++) {
      out.add(section.ordered ? '${i + 1}. ${section.items[i]}' : '- ${section.items[i]}');
    }
    out.add('');
  }
  return '${out.join('\n').trimRight()}\n';
}
