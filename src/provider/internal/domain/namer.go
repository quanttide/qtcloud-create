package domain

// GetName 实现 store.Namer：名字即 id。

func (t Tenant) GetName() string   { return t.Name }
func (c Category) GetName() string { return c.Name }
func (c Creative) GetName() string { return c.Name }
