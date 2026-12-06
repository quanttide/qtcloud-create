// Package domain 定义创意云服务端的内容实体：租户 → 类别 → 创意（一条 creative）。
// 字段与 Lite 的 models/tenant.ts、models/category.ts、models/creative.ts 一一对应，
// 前端换数据源时不改契约。
package domain

// Tenant 租户：创意项目属于谁。
type Tenant struct {
	Name        string `json:"name"`
	Title       string `json:"title"`
	Description string `json:"description"`
}

// Category 类别：租户下的业务类别（qtclass 等）。
type Category struct {
	Name        string `json:"name"`
	Tenant      string `json:"tenant"`
	Title       string `json:"title"`
	Description string `json:"description"`
}

// Section 文档内的一段：段标题 + 段落或条目。
type Section struct {
	Heading    string   `json:"heading"`
	Paragraphs []string `json:"paragraphs,omitempty"`
	Items      []string `json:"items,omitempty"`
	Ordered    bool     `json:"ordered,omitempty"`
}

// Document 交付单元下的一篇文档（创意简报 / 导演阐述）。
type Document struct {
	Name     string    `json:"name"`
	Title    string    `json:"title"`
	Sections []Section `json:"sections"`
}

// Creative 创意：创意工作的一条产物（一条片子、一份宣传片），字段与 Lite 的 models/creative.ts 对应。
type Creative struct {
	Name        string     `json:"name"`
	Category    string     `json:"category"`
	Title       string     `json:"title"`
	Description string     `json:"description"`
	Documents   []Document `json:"documents"`
}
