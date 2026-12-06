import 'package:flutter/material.dart';

import 'pages/workbench.dart';
import 'services/api.dart';

void main() {
  runApp(const StudioApp());
}

class StudioApp extends StatelessWidget {
  const StudioApp({super.key, this.api});

  /// 测试注入假实现；缺省走真实内容服务。
  final ContentApi? api;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '量潮创意云 Studio',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorSchemeSeed: const Color(0xFF0969DA),
        useMaterial3: true,
      ),
      home: Workbench(api: api ?? HttpContentApi()),
    );
  }
}
