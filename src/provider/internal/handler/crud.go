// Package handler 提供资源的 REST 处理器：List / Get / Create / Put / Delete。
// 名字即 id，与磁盘目录同名；资源之间不设跨表校验，归属由实体字段自述（如 Creative.category）。
package handler

import (
	"encoding/json"
	"net/http"

	"github.com/quanttide/qtcloud-create-provider/internal/store"
)

// CRUD 一个资源的处理器。
type CRUD[T store.Namer] struct {
	// Resource 资源路径名，如 creatives
	Resource string
	store    *store.Store[T]
	validate func(T) string
	setName  func(*T, string)
}

// New 建立处理器。setName 让 PUT 路径里的名字覆盖请求体里的名字。
func New[T store.Namer](resource string, s *store.Store[T], validate func(T) string, setName func(*T, string)) *CRUD[T] {
	return &CRUD[T]{Resource: resource, store: s, validate: validate, setName: setName}
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

// List GET /{resource}
func (h *CRUD[T]) List(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, h.store.List())
}

// Get GET /{resource}/{name}
func (h *CRUD[T]) Get(w http.ResponseWriter, r *http.Request) {
	item, ok := h.store.Get(r.PathValue("name"))
	if !ok {
		writeError(w, http.StatusNotFound, "not found")
		return
	}
	writeJSON(w, http.StatusOK, item)
}

// Create POST /{resource}：名字已存在则 409，不静默覆盖。
func (h *CRUD[T]) Create(w http.ResponseWriter, r *http.Request) {
	var item T
	if err := json.NewDecoder(r.Body).Decode(&item); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json: "+err.Error())
		return
	}
	if msg := h.validate(item); msg != "" {
		writeError(w, http.StatusUnprocessableEntity, msg)
		return
	}
	if h.store.Exists(item.GetName()) {
		writeError(w, http.StatusConflict, "name already exists")
		return
	}
	if err := h.store.Put(item); err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, item)
}

// Put PUT /{resource}/{name}：名字以路径为准，覆盖写，做上传入口。
func (h *CRUD[T]) Put(w http.ResponseWriter, r *http.Request) {
	var item T
	if err := json.NewDecoder(r.Body).Decode(&item); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json: "+err.Error())
		return
	}
	h.setName(&item, r.PathValue("name"))
	if msg := h.validate(item); msg != "" {
		writeError(w, http.StatusUnprocessableEntity, msg)
		return
	}
	if err := h.store.Put(item); err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, item)
}

// Delete DELETE /{resource}/{name}
func (h *CRUD[T]) Delete(w http.ResponseWriter, r *http.Request) {
	found, err := h.store.Delete(r.PathValue("name"))
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if !found {
		writeError(w, http.StatusNotFound, "not found")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
