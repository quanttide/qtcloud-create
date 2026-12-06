package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/quanttide/qtcloud-create-provider/internal/config"
	"github.com/quanttide/qtcloud-create-provider/internal/domain"
)

// newTestServer 起一个内存后端的服务。
func newTestServer(t *testing.T) *httptest.Server {
	t.Helper()
	mux, err := newRouter(&config.Config{Addr: ":0", Store: "memory"})
	if err != nil {
		t.Fatalf("router: %v", err)
	}
	srv := httptest.NewServer(withCORS(mux))
	t.Cleanup(srv.Close)
	return srv
}

func do(t *testing.T, method, url string, body any) *http.Response {
	t.Helper()
	var buf *bytes.Reader
	if body != nil {
		data, err := json.Marshal(body)
		if err != nil {
			t.Fatalf("marshal: %v", err)
		}
		buf = bytes.NewReader(data)
	} else {
		buf = bytes.NewReader(nil)
	}
	req, err := http.NewRequest(method, url, buf)
	if err != nil {
		t.Fatalf("request: %v", err)
	}
	req.Header.Set("Content-Type", "application/json")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatalf("do: %v", err)
	}
	return resp
}

func sampleCreative() domain.Creative {
	return domain.Creative{
		Name:        "vibe-coding",
		Category:    "qtclass",
		Title:       "编程课宣传片",
		Description: "示例",
		Documents: []domain.Document{{
			Name:     "brief",
			Title:    "创意简报",
			Sections: []domain.Section{{Heading: "一句话立意", Paragraphs: []string{"会讲话就能写软件。"}}},
		}},
	}
}

func TestCreativeCRUD(t *testing.T) {
	srv := newTestServer(t)

	// 空表
	resp := do(t, http.MethodGet, srv.URL+"/creatives", nil)
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("list empty: %d", resp.StatusCode)
	}
	var list []domain.Creative
	if err := json.NewDecoder(resp.Body).Decode(&list); err != nil {
		t.Fatalf("decode list: %v", err)
	}
	_ = resp.Body.Close()
	if len(list) != 0 {
		t.Fatalf("want empty list, got %d", len(list))
	}

	// PUT 上传
	resp = do(t, http.MethodPut, srv.URL+"/creatives/vibe-coding", sampleCreative())
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("put: %d", resp.StatusCode)
	}
	_ = resp.Body.Close()

	// GET 单条
	resp = do(t, http.MethodGet, srv.URL+"/creatives/vibe-coding", nil)
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("get: %d", resp.StatusCode)
	}
	var got domain.Creative
	if err := json.NewDecoder(resp.Body).Decode(&got); err != nil {
		t.Fatalf("decode creative: %v", err)
	}
	_ = resp.Body.Close()
	if got.Title != "编程课宣传片" || got.Documents[0].Sections[0].Heading != "一句话立意" {
		t.Fatalf("unexpected creative: %+v", got)
	}

	// PUT 路径名字覆盖请求体名字
	body := sampleCreative()
	body.Name = "wrong-name"
	resp = do(t, http.MethodPut, srv.URL+"/creatives/vibe-coding", body)
	_ = resp.Body.Close()

	// POST 同名冲突
	resp = do(t, http.MethodPost, srv.URL+"/creatives", sampleCreative())
	if resp.StatusCode != http.StatusConflict {
		t.Fatalf("post duplicate: want 409, got %d", resp.StatusCode)
	}
	_ = resp.Body.Close()

	// 校验：缺 category
	bad := sampleCreative()
	bad.Name = "no-category"
	bad.Category = ""
	resp = do(t, http.MethodPost, srv.URL+"/creatives", bad)
	if resp.StatusCode != http.StatusUnprocessableEntity {
		t.Fatalf("post invalid: want 422, got %d", resp.StatusCode)
	}
	_ = resp.Body.Close()

	// 删除
	resp = do(t, http.MethodDelete, srv.URL+"/creatives/vibe-coding", nil)
	if resp.StatusCode != http.StatusNoContent {
		t.Fatalf("delete: %d", resp.StatusCode)
	}
	_ = resp.Body.Close()
	resp = do(t, http.MethodDelete, srv.URL+"/creatives/vibe-coding", nil)
	if resp.StatusCode != http.StatusNotFound {
		t.Fatalf("delete missing: want 404, got %d", resp.StatusCode)
	}
	_ = resp.Body.Close()
}

func TestTenantAndCategory(t *testing.T) {
	srv := newTestServer(t)

	resp := do(t, http.MethodPut, srv.URL+"/tenants/quanttide-tech", domain.Tenant{
		Name: "quanttide-tech", Title: "量潮科技", Description: "示例",
	})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("put tenant: %d", resp.StatusCode)
	}
	_ = resp.Body.Close()

	resp = do(t, http.MethodPut, srv.URL+"/categories/qtclass", domain.Category{
		Name: "qtclass", Tenant: "quanttide-tech", Title: "量潮课堂", Description: "示例",
	})
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("put category: %d", resp.StatusCode)
	}
	_ = resp.Body.Close()

	for _, path := range []string{"/tenants", "/categories"} {
		resp := do(t, http.MethodGet, srv.URL+path, nil)
		var list []map[string]any
		_ = json.NewDecoder(resp.Body).Decode(&list)
		_ = resp.Body.Close()
		if len(list) != 1 {
			t.Fatalf("%s: want 1 item, got %d", path, len(list))
		}
	}
}

func TestHealthzAndCORS(t *testing.T) {
	srv := newTestServer(t)

	resp := do(t, http.MethodGet, srv.URL+"/healthz", nil)
	if resp.StatusCode != http.StatusOK || resp.Header.Get("Access-Control-Allow-Origin") != "*" {
		t.Fatalf("healthz: %d, cors=%q", resp.StatusCode, resp.Header.Get("Access-Control-Allow-Origin"))
	}
	_ = resp.Body.Close()

	resp = do(t, http.MethodOptions, srv.URL+"/creatives", nil)
	if resp.StatusCode != http.StatusNoContent {
		t.Fatalf("preflight: %d", resp.StatusCode)
	}
	_ = resp.Body.Close()
}
