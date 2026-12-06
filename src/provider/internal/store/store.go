// Package store 提供按名组织的内容存储。
//
// 两个后端：内存（默认，进程内、重启即丢）与本地文件（path 非空，落 {path}/{table}.json，
// 用于本地端到端核对与单机部署）。对象存储后端留到部署形态定下来再接——
// 契约里只有 List/Get/Put/Delete 四个动作，换后端不惊动 handler 与前端。
package store

import (
	"encoding/json"
	"os"
	"path/filepath"
	"sort"
	"sync"
)

// Namer 用于取出实体的名字（名字即 id，与磁盘目录同名）。
type Namer interface {
	GetName() string
}

// Store 一个资源表。name 是表名，也是本地文件后端的文件名。
type Store[T Namer] struct {
	mu    sync.RWMutex
	name  string
	path  string // 空 = 纯内存
	items map[string]T
}

// New 建立存储。path 为空时纯内存；否则启动即从 {path}/{name}.json 读入。
func New[T Namer](name, path string) (*Store[T], error) {
	s := &Store[T]{name: name, path: path, items: map[string]T{}}
	if path == "" {
		return s, nil
	}
	if err := s.load(); err != nil {
		return nil, err
	}
	return s, nil
}

func (s *Store[T]) file() string {
	return filepath.Join(s.path, s.name+".json")
}

func (s *Store[T]) load() error {
	data, err := os.ReadFile(s.file())
	if os.IsNotExist(err) {
		return nil
	}
	if err != nil {
		return err
	}
	var list []T
	if err := json.Unmarshal(data, &list); err != nil {
		return err
	}
	for _, item := range list {
		s.items[item.GetName()] = item
	}
	return nil
}

// flush 由写操作在持锁时调用，把整表落盘。
func (s *Store[T]) flush() error {
	if s.path == "" {
		return nil
	}
	list := s.listLocked()
	data, err := json.MarshalIndent(list, "", "  ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(s.path, 0o755); err != nil {
		return err
	}
	return os.WriteFile(s.file(), append(data, '\n'), 0o644)
}

func (s *Store[T]) listLocked() []T {
	list := make([]T, 0, len(s.items))
	for _, item := range s.items {
		list = append(list, item)
	}
	sort.Slice(list, func(i, j int) bool { return list[i].GetName() < list[j].GetName() })
	return list
}

// List 按名字升序返回全表。
func (s *Store[T]) List() []T {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.listLocked()
}

// Get 按名字取一条。
func (s *Store[T]) Get(name string) (T, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	item, ok := s.items[name]
	return item, ok
}

// Exists 判断名字是否已占用。
func (s *Store[T]) Exists(name string) bool {
	s.mu.RLock()
	defer s.mu.RUnlock()
	_, ok := s.items[name]
	return ok
}

// Put 写入一条（新增或覆盖），名字取自实体本身。
func (s *Store[T]) Put(item T) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.items[item.GetName()] = item
	return s.flush()
}

// Delete 删除一条，返回是否原本存在。
func (s *Store[T]) Delete(name string) (bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.items[name]; !ok {
		return false, nil
	}
	delete(s.items, name)
	return true, s.flush()
}
