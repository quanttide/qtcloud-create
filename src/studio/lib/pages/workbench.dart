// 一条创意的操作台：左栏改文档（Markdown），右栏看学员/读者视角的形态，点提交写回内容服务。
// 内容是档案仓里长出来的，Studio 不留第二份正本——提交即 PUT 到 provider。
import 'package:flutter/material.dart';

import '../models/creative.dart';
import '../services/api.dart';
import '../services/creative_md.dart';

class Workbench extends StatefulWidget {
  const Workbench({super.key, required this.api});

  final ContentApi api;

  @override
  State<Workbench> createState() => _WorkbenchState();
}

class _WorkbenchState extends State<Workbench> {
  bool _loading = true;
  String? _error;
  List<Creative> _creatives = const [];
  List<Category> _categories = const [];
  int _docIndex = 0;
  final Map<String, TextEditingController> _controllers = {};
  List<String> _problems = const [];
  bool _submitting = false;
  String? _status;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    for (final controller in _controllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  Creative? get _creative => _creatives.isEmpty ? null : _creatives.first;

  Document? get _document {
    final creative = _creative;
    if (creative == null || creative.documents.isEmpty) return null;
    return creative.documents[_docIndex.clamp(0, creative.documents.length - 1)];
  }

  TextEditingController _controllerFor(Document document) {
    return _controllers.putIfAbsent(
      document.name,
      () => TextEditingController(text: serializeDocument(document)),
    );
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final creatives = await widget.api.creatives();
      final categories = await widget.api.categories();
      if (!mounted) return;
      setState(() {
        _creatives = creatives;
        _categories = categories;
        _loading = false;
        _problems = const [];
        _status = null;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  /// 把当前所有文档的编辑器内容解析回契约；有毛病就摆出来，不提交。
  Creative? _parsedCreative() {
    final creative = _creative;
    if (creative == null) return null;
    final documents = <Document>[];
    final problems = <String>[];
    for (final document in creative.documents) {
      final parsed = parseDocument(
        _controllerFor(document).text,
        name: document.name,
      );
      documents.add(parsed.document);
      for (final problem in parsed.problems) {
        problems.add('${document.title}：$problem');
      }
    }
    if (problems.isNotEmpty) {
      setState(() => _problems = problems);
      return null;
    }
    setState(() => _problems = const []);
    return creative.copyWith(documents: documents);
  }

  Future<void> _submit() async {
    final parsed = _parsedCreative();
    if (parsed == null) {
      setState(() => _status = '没提交：文档里有问题，见下方清单');
      return;
    }
    setState(() {
      _submitting = true;
      _status = null;
    });
    try {
      final saved = await widget.api.submit(parsed);
      if (!mounted) return;
      setState(() {
        _submitting = false;
        _status = '已提交：服务端返回「${saved.title}」，${saved.documents.length} 篇文档';
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _submitting = false;
        _status = '提交失败：$e';
      });
    }
  }

  String get _categoryTitle {
    final creative = _creative;
    if (creative == null) return '';
    for (final category in _categories) {
      if (category.name == creative.category) return category.title;
    }
    return creative.category;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('量潮创意云 Studio'),
        actions: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Center(
              child: _submitting
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Text(''),
            ),
          ),
          FilledButton.icon(
            onPressed: _creative == null || _submitting ? null : _submit,
            icon: const Icon(Icons.cloud_upload_outlined),
            label: const Text('提交'),
          ),
          const SizedBox(width: 12),
        ],
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('读不到内容服务：$_error'),
            const SizedBox(height: 12),
            OutlinedButton(onPressed: _load, child: const Text('重试')),
          ],
        ),
      );
    }
    final creative = _creative;
    if (creative == null) {
      return const Center(child: Text('内容服务里还没有创意'));
    }
    final document = _document;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _header(creative),
        if (document != null) _docTabs(creative, document),
        if (_problems.isNotEmpty) _problemList(),
        if (_status != null)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Text(_status!, style: const TextStyle(color: Color(0xFF1A7F37))),
          ),
        const SizedBox(height: 8),
        Expanded(
          child: document == null
              ? const Center(child: Text('这条创意下还没有文档'))
              : Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Expanded(child: _editor(document)),
                    const VerticalDivider(width: 1),
                    Expanded(child: _preview(document)),
                  ],
                ),
        ),
      ],
    );
  }

  Widget _header(Creative creative) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(_categoryTitle, style: Theme.of(context).textTheme.labelMedium),
          Text(creative.title, style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 4),
          Text(creative.description,
              style: Theme.of(context).textTheme.bodySmall),
        ],
      ),
    );
  }

  Widget _docTabs(Creative creative, Document document) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Wrap(
        spacing: 8,
        children: [
          for (var i = 0; i < creative.documents.length; i++)
            ChoiceChip(
              label: Text(creative.documents[i].title),
              selected: i == _docIndex,
              onSelected: (_) => setState(() => _docIndex = i),
            ),
        ],
      ),
    );
  }

  Widget _problemList() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final problem in _problems)
            Text('· $problem', style: const TextStyle(color: Color(0xFFCF222E))),
        ],
      ),
    );
  }

  Widget _editor(Document document) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: TextField(
        key: const Key('editor'),
        controller: _controllerFor(document),
        maxLines: null,
        expands: true,
        textAlignVertical: TextAlignVertical.top,
        style: const TextStyle(fontFamily: 'monospace', fontSize: 13, height: 1.6),
        decoration: const InputDecoration(
          border: OutlineInputBorder(),
          alignLabelWithHint: true,
          hintText: '# 文档标题\n## 段标题\n正文段落\n- 条目',
        ),
        onChanged: (_) => setState(() {}),
      ),
    );
  }

  Widget _preview(Document document) {
    final parsed = parseDocument(_controllerFor(document).text, name: document.name);
    final preview = parsed.document;
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(preview.title, style: Theme.of(context).textTheme.titleMedium),
          for (final section in preview.sections) ...[
            const SizedBox(height: 16),
            Text(section.heading,
                style: Theme.of(context).textTheme.labelLarge),
            for (final paragraph in section.paragraphs)
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: Text(paragraph),
              ),
            for (var i = 0; i < section.items.length; i++)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: Text(section.ordered
                    ? '${i + 1}. ${section.items[i]}'
                    : '· ${section.items[i]}'),
              ),
          ],
        ],
      ),
    );
  }
}
