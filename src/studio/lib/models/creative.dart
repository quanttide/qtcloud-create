// 内容契约：租户 → 类别 → 创意，字段与内容服务（provider）和 Lite 的 models 一一对应。
// 两边字段改动必须同步。

class Tenant {
  const Tenant({
    required this.name,
    required this.title,
    required this.description,
  });

  final String name;
  final String title;
  final String description;

  factory Tenant.fromJson(Map<String, dynamic> json) => Tenant(
        name: json['name'] as String? ?? '',
        title: json['title'] as String? ?? '',
        description: json['description'] as String? ?? '',
      );

  Map<String, dynamic> toJson() => {
        'name': name,
        'title': title,
        'description': description,
      };
}

class Category {
  const Category({
    required this.name,
    required this.tenant,
    required this.title,
    required this.description,
  });

  final String name;
  final String tenant;
  final String title;
  final String description;

  factory Category.fromJson(Map<String, dynamic> json) => Category(
        name: json['name'] as String? ?? '',
        tenant: json['tenant'] as String? ?? '',
        title: json['title'] as String? ?? '',
        description: json['description'] as String? ?? '',
      );

  Map<String, dynamic> toJson() => {
        'name': name,
        'tenant': tenant,
        'title': title,
        'description': description,
      };
}

/// 文档内的一段：段标题 + 段落或条目。
class Section {
  const Section({
    required this.heading,
    this.paragraphs = const [],
    this.items = const [],
    this.ordered = false,
  });

  final String heading;
  final List<String> paragraphs;
  final List<String> items;
  final bool ordered;

  factory Section.fromJson(Map<String, dynamic> json) => Section(
        heading: json['heading'] as String? ?? '',
        paragraphs: (json['paragraphs'] as List<dynamic>? ?? const [])
            .map((e) => e as String)
            .toList(),
        items: (json['items'] as List<dynamic>? ?? const [])
            .map((e) => e as String)
            .toList(),
        ordered: json['ordered'] as bool? ?? false,
      );

  Map<String, dynamic> toJson() => {
        'heading': heading,
        if (paragraphs.isNotEmpty) 'paragraphs': paragraphs,
        if (items.isNotEmpty) 'items': items,
        if (ordered) 'ordered': true,
      };
}

/// 一条创意下的一篇文档（创意简报 / 导演阐述）。
class Document {
  const Document({
    required this.name,
    required this.title,
    required this.sections,
  });

  final String name;
  final String title;
  final List<Section> sections;

  factory Document.fromJson(Map<String, dynamic> json) => Document(
        name: json['name'] as String? ?? '',
        title: json['title'] as String? ?? '',
        sections: (json['sections'] as List<dynamic>? ?? const [])
            .map((e) => Section.fromJson(e as Map<String, dynamic>))
            .toList(),
      );

  Map<String, dynamic> toJson() => {
        'name': name,
        'title': title,
        'sections': sections.map((s) => s.toJson()).toList(),
      };

  Document copyWith({String? title, List<Section>? sections}) => Document(
        name: name,
        title: title ?? this.title,
        sections: sections ?? this.sections,
      );
}

/// 一条创意：创意工作的一次产物（一条片子）。
class Creative {
  const Creative({
    required this.name,
    required this.category,
    required this.title,
    required this.description,
    required this.documents,
  });

  final String name;
  final String category;
  final String title;
  final String description;
  final List<Document> documents;

  factory Creative.fromJson(Map<String, dynamic> json) => Creative(
        name: json['name'] as String? ?? '',
        category: json['category'] as String? ?? '',
        title: json['title'] as String? ?? '',
        description: json['description'] as String? ?? '',
        documents: (json['documents'] as List<dynamic>? ?? const [])
            .map((e) => Document.fromJson(e as Map<String, dynamic>))
            .toList(),
      );

  Map<String, dynamic> toJson() => {
        'name': name,
        'category': category,
        'title': title,
        'description': description,
        'documents': documents.map((d) => d.toJson()).toList(),
      };

  Creative copyWith({List<Document>? documents}) => Creative(
        name: name,
        category: category,
        title: title,
        description: description,
        documents: documents ?? this.documents,
      );
}
