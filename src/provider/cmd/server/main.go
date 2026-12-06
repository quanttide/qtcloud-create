// qtcloud-create-provider 是创意云的内容服务端：租户 → 类别 → 交付单元三级，
// Lite 通过它取数，数据也通过它上传（PUT/POST）。
package main

import (
	"log"
	"net/http"

	"github.com/quanttide/qtcloud-create-provider/internal/config"
	"github.com/quanttide/qtcloud-create-provider/internal/domain"
	"github.com/quanttide/qtcloud-create-provider/internal/handler"
	"github.com/quanttide/qtcloud-create-provider/internal/store"
)

func main() {
	cfg := config.Load()
	mux, err := newRouter(cfg)
	if err != nil {
		log.Fatalf("router init: %v", err)
	}
	log.Printf("qtcloud-create-provider starting on %s (store=%s)", cfg.Addr, cfg.Store)
	if err := http.ListenAndServe(cfg.Addr, withCORS(mux)); err != nil {
		log.Fatalf("server error: %v", err)
	}
}

// withCORS 允许浏览器端跨域读写：Lite 站点与服务不同源，前端直接 fetch 需要 CORS。
func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Access-Control-Allow-Origin", "*")
		h.Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		h.Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

// newRouter 创建并配置所有路由，可单独测试。
func newRouter(cfg *config.Config) (*http.ServeMux, error) {
	tenants, err := newStore[domain.Tenant](cfg, "tenants")
	if err != nil {
		return nil, err
	}
	categories, err := newStore[domain.Category](cfg, "categories")
	if err != nil {
		return nil, err
	}
	creatives, err := newStore[domain.Creative](cfg, "creatives")
	if err != nil {
		return nil, err
	}

	mux := http.NewServeMux()
	mount(mux, "tenants", handler.New("tenants", tenants,
		func(t domain.Tenant) string {
			if t.Name == "" {
				return "name is required"
			}
			if t.Title == "" {
				return "title is required"
			}
			return ""
		},
		func(t *domain.Tenant, name string) { t.Name = name },
	))
	mount(mux, "categories", handler.New("categories", categories,
		func(c domain.Category) string {
			if c.Name == "" {
				return "name is required"
			}
			if c.Tenant == "" {
				return "tenant is required"
			}
			if c.Title == "" {
				return "title is required"
			}
			return ""
		},
		func(c *domain.Category, name string) { c.Name = name },
	))
	mount(mux, "creatives", handler.New("creatives", creatives,
		func(c domain.Creative) string {
			if c.Name == "" {
				return "name is required"
			}
			if c.Category == "" {
				return "category is required"
			}
			if c.Title == "" {
				return "title is required"
			}
			for _, doc := range c.Documents {
				if doc.Name == "" || doc.Title == "" {
					return "document name and title are required"
				}
				if len(doc.Sections) == 0 {
					return "document sections are required"
				}
			}
			return ""
		},
		func(c *domain.Creative, name string) { c.Name = name },
	))

	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_, _ = w.Write([]byte(`{"status":"ok"}`))
	})

	return mux, nil
}

// newStore 按配置选后端：memory / local（落文件）/ oss（对象存储，生产用）。
func newStore[T store.Namer](cfg *config.Config, table string) (*store.Store[T], error) {
	if cfg.Store != "oss" {
		return store.New[T](table, cfg.StorePath())
	}
	backend, err := store.NewOSS(store.OSSConfig{
		Endpoint:        cfg.OSSEndpoint,
		Bucket:          cfg.OSSBucket,
		AccessKeyID:     cfg.OSSAccessKeyID,
		AccessKeySecret: cfg.OSSAccessKeySecret,
	})
	if err != nil {
		return nil, err
	}
	return store.NewWithBackend[T](table, backend)
}

// mount 把一个资源的五个动作挂到 mux 上。
func mount[T store.Namer](mux *http.ServeMux, resource string, h *handler.CRUD[T]) {
	base := "/" + resource
	mux.HandleFunc("GET "+base, h.List)
	mux.HandleFunc("POST "+base, h.Create)
	mux.HandleFunc("GET "+base+"/{name}", h.Get)
	mux.HandleFunc("PUT "+base+"/{name}", h.Put)
	mux.HandleFunc("DELETE "+base+"/{name}", h.Delete)
}
