import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:qtcloud_create_studio/main.dart';
import 'package:qtcloud_create_studio/models/creative.dart';
import 'package:qtcloud_create_studio/services/api.dart';

class _FakeApi implements ContentApi {
  _FakeApi();

  Creative? submitted;
  bool failNextSubmit = false;

  @override
  Future<List<Category>> categories() async => const [
        Category(
          name: 'qtclass',
          tenant: 'quanttide-tech',
          title: '量潮课堂',
          description: '示例',
        )
      ];

  @override
  Future<List<Creative>> creatives() async => [
        Creative(
          name: 'vibe-coding',
          category: 'qtclass',
          title: '编程课宣传片',
          description: '示例',
          documents: [
            Document(name: 'brief', title: '创意简报', sections: const [
              Section(heading: '一句话立意', paragraphs: ['会讲话就能写软件。']),
            ]),
          ],
        ),
      ];

  @override
  Future<Creative> submit(Creative creative) async {
    if (failNextSubmit) throw ApiException('服务端返回 500');
    submitted = creative;
    return creative;
  }
}

void main() {
  testWidgets('打开即进操作台：显示类别、标题与右栏预览', (tester) async {
    final api = _FakeApi();
    await tester.pumpWidget(StudioApp(api: api));
    await tester.pumpAndSettle();

    expect(find.text('量潮创意云 Studio'), findsOneWidget);
    expect(find.text('量潮课堂'), findsOneWidget);
    expect(find.text('编程课宣传片'), findsOneWidget);
    // 预览里能看到段落，说明右栏按契约渲染了
    expect(find.text('会讲话就能写软件。'), findsWidgets);
    // 左栏是可编辑的文档
    expect(find.byKey(const Key('editor')), findsOneWidget);
  });

  testWidgets('改完提交：把编辑后的文档推给内容服务', (tester) async {
    final api = _FakeApi();
    await tester.pumpWidget(StudioApp(api: api));
    await tester.pumpAndSettle();

    await tester.enterText(
      find.byKey(const Key('editor')),
      '# 创意简报\n\n## 一句话立意\n会讲话就能写软件，也能写网页。\n',
    );
    await tester.tap(find.text('提交'));
    await tester.pumpAndSettle();

    expect(api.submitted, isNotNull);
    expect(
      api.submitted!.documents.single.sections.single.paragraphs.single,
      '会讲话就能写软件，也能写网页。',
    );
    expect(find.textContaining('已提交'), findsOneWidget);
  });

  testWidgets('文档有毛病时不提交，把问题摆出来', (tester) async {
    final api = _FakeApi();
    await tester.pumpWidget(StudioApp(api: api));
    await tester.pumpAndSettle();

    await tester.enterText(find.byKey(const Key('editor')), '## 空段\n');
    await tester.tap(find.text('提交'));
    await tester.pumpAndSettle();

    expect(api.submitted, isNull);
    expect(find.textContaining('空段'), findsWidgets);
    expect(find.textContaining('没提交'), findsOneWidget);
  });

  testWidgets('提交失败把服务端错误摆出来', (tester) async {
    final api = _FakeApi()..failNextSubmit = true;
    await tester.pumpWidget(StudioApp(api: api));
    await tester.pumpAndSettle();

    await tester.tap(find.text('提交'));
    await tester.pumpAndSettle();

    expect(find.textContaining('提交失败'), findsOneWidget);
  });
}
