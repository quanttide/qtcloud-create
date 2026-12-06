// 内容服务（provider）客户端：读租户 / 类别 / 创意，提交（PUT）一条创意。
// 只用 dart:io，不引第三方包；基址由 --dart-define=API_BASE 给定，缺省本机 :8080。
import 'dart:convert';
import 'dart:io';

import '../models/creative.dart';

/// 内容服务接口，测试里换成假实现。
abstract class ContentApi {
  Future<List<Category>> categories();

  Future<List<Creative>> creatives();

  Future<Creative> submit(Creative creative);
}

class HttpContentApi implements ContentApi {
  HttpContentApi({String? baseUrl, HttpClient? client})
      : baseUrl = _trim(baseUrl ?? defaultBaseUrl),
        _client = client ?? HttpClient();

  /// 构建期 --dart-define=API_BASE=https://api.example.com 覆盖。
  static const String defaultBaseUrl = String.fromEnvironment(
    'API_BASE',
    defaultValue: 'http://localhost:8080',
  );

  final String baseUrl;
  final HttpClient _client;

  static String _trim(String url) =>
      url.endsWith('/') ? url.substring(0, url.length - 1) : url;

  @override
  Future<List<Category>> categories() async {
    final list = await _getList('categories');
    return list.map(Category.fromJson).toList();
  }

  @override
  Future<List<Creative>> creatives() async {
    final list = await _getList('creatives');
    return list.map(Creative.fromJson).toList();
  }

  @override
  Future<Creative> submit(Creative creative) async {
    final json = await _request(
      'PUT',
      'creatives/${creative.name}',
      body: creative.toJson(),
    );
    return Creative.fromJson(json as Map<String, dynamic>);
  }

  Future<List<Map<String, dynamic>>> _getList(String path) async {
    final json = await _request('GET', path);
    return (json as List<dynamic>).cast<Map<String, dynamic>>();
  }

  Future<Object?> _request(String method, String path, {Object? body}) async {
    final uri = Uri.parse('$baseUrl/$path');
    final HttpClientRequest request;
    try {
      request = await _client.openUrl(method, uri);
    } on SocketException catch (e) {
      throw ApiException('连不上内容服务（$baseUrl）：${e.message}');
    }
    request.headers.set(HttpHeaders.acceptHeader, 'application/json');
    if (body != null) {
      request.headers.contentType = ContentType.json;
      request.write(jsonEncode(body));
    }
    final response = await request.close();
    final text = await response.transform(utf8.decoder).join();
    if (response.statusCode >= 400) {
      throw ApiException('服务端返回 ${response.statusCode}：$text');
    }
    if (text.isEmpty) return null;
    return jsonDecode(text);
  }
}

class ApiException implements Exception {
  ApiException(this.message);

  final String message;

  @override
  String toString() => message;
}
