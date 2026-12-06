# qtcloud-create-studio

量潮创意云 Studio：**一条创意的操作台**。单页两栏——左栏改文档（Markdown），右栏即时显示读者视角的形态，点「提交」写回内容服务。

## 为什么这么做

- **改与看挨着**：左边动手、右边当场看结果，不用来回切窗口。文档按 provider 的契约解析（`lib/services/creative_md.dart`），右栏与 Lite 同一套块模型：段落是段落、条目是条目。
- **提交就是上线前的最后一步**：内容是档案仓里长出来的，Studio 不留第二份正本——点提交即 `PUT /creatives/{name}`，以服务端返回值回话。
- **毛病当场说**：段标题下没有内容、出现三级标题、文档为空，提交前全部列出来，不静默吞掉。

## 运行 / 测试

```bash
flutter pub get
flutter run -d chrome    # 本地运行
flutter analyze          # 零告警
flutter test             # 全部通过
```

内容服务基址由构建期参数给定，缺省本机 `:8080`：

```bash
flutter run -d chrome --dart-define=API_BASE=https://api.example.com
```

## 结构

```
lib/
├── main.dart                 应用外壳（测试可注入 ContentApi）
├── models/creative.dart      契约：Tenant / Category / Creative / Document / Section
├── services/api.dart         内容服务客户端（dart:io，读三个资源，提交创意）
├── services/creative_md.dart 文档 Markdown 约定：解析、序列化、当场报错
└── pages/workbench.dart      操作台：左编辑、右预览、提交
```

## 文档 Markdown 约定

规则只有一份，在 `lib/services/creative_md.dart`：

```markdown
# 创意简报            ← 文档标题
## 一句话立意          ← 段标题
会讲话就能写软件。      ← 段落（空行分段）
## 结构
1. 门槛                ← 有序条目
## 验收
- 删掉文字故事仍成立    ← 无序条目
```
