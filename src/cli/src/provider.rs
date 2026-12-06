//! 内容服务（provider）客户端：租户 / 类别 / 创意三级的读与写。
//!
//! CLI 是验证层——内容的正本是创意工作档案仓，凡是通过 CLI 改的，都以服务端返回值核对；
//! 上传走同一个 `PUT`，与 provider 的 `cmd/seed` 等价。

use serde_json::Value;

/// 内容实体类型，对应服务端的三条资源路径。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Resource {
    Tenant,
    Category,
    Creative,
}

impl Resource {
    /// 从命令行字符串解析；单复数都收。
    pub fn parse(raw: &str) -> Result<Self, String> {
        match raw {
            "tenant" | "tenants" => Ok(Resource::Tenant),
            "category" | "categories" => Ok(Resource::Category),
            "creative" | "creatives" => Ok(Resource::Creative),
            other => Err(format!(
                "未知资源 {}（可用：tenants / categories / creatives）",
                other
            )),
        }
    }

    /// 服务端路径名。
    pub fn path(&self) -> &'static str {
        match self {
            Resource::Tenant => "tenants",
            Resource::Category => "categories",
            Resource::Creative => "creatives",
        }
    }
}

/// Provider 客户端。
pub struct ProviderClient {
    base_url: String,
    agent: ureq::Agent,
}

impl ProviderClient {
    pub fn new(base_url: &str) -> Self {
        Self {
            base_url: base_url.trim_end_matches('/').to_string(),
            agent: ureq::Agent::new(),
        }
    }

    /// 全表（服务端按名字升序）。
    pub fn list(&self, resource: Resource) -> Result<Value, String> {
        self.get(&format!("{}/{}", self.base_url, resource.path()))
    }

    /// 单条。
    pub fn get_one(&self, resource: Resource, name: &str) -> Result<Value, String> {
        self.get(&format!("{}/{}/{}", self.base_url, resource.path(), name))
    }

    /// 上传（覆盖写）：名字以路径为准，返回服务端保存后的实体。
    pub fn put(&self, resource: Resource, name: &str, body: &Value) -> Result<Value, String> {
        let url = format!("{}/{}/{}", self.base_url, resource.path(), name);
        let resp = self
            .agent
            .put(&url)
            .set("Content-Type", "application/json")
            .send_json(body.clone())
            .map_err(|e| match e {
                ureq::Error::Status(422, _) => "内容不合契约（422）".to_string(),
                other => format!("请求失败: {}", other),
            })?;
        resp.into_json()
            .map_err(|e| format!("解析响应失败: {}", e))
    }

    /// 删除。
    pub fn delete(&self, resource: Resource, name: &str) -> Result<(), String> {
        let url = format!("{}/{}/{}", self.base_url, resource.path(), name);
        self.agent.delete(&url).call().map(|_| ()).map_err(|e| match e {
            ureq::Error::Status(404, _) => "资源不存在（404）".to_string(),
            other => format!("请求失败: {}", other),
        })
    }

    fn get(&self, url: &str) -> Result<Value, String> {
        let resp = self.agent.get(url).call().map_err(|e| match e {
            ureq::Error::Status(404, _) => "资源不存在（404）".to_string(),
            other => format!("请求失败: {}", other),
        })?;
        resp.into_json()
            .map_err(|e| format!("解析响应失败: {}", e))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn 资源名单复数都收() {
        for raw in ["tenant", "tenants"] {
            assert_eq!(Resource::parse(raw).unwrap(), Resource::Tenant);
        }
        for raw in ["category", "categories"] {
            assert_eq!(Resource::parse(raw).unwrap(), Resource::Category);
        }
        for raw in ["creative", "creatives"] {
            assert_eq!(Resource::parse(raw).unwrap(), Resource::Creative);
        }
    }

    #[test]
    fn 未知资源给出可用清单() {
        let err = Resource::parse("units").unwrap_err();
        assert!(err.contains("tenants / categories / creatives"));
    }

    #[test]
    fn 路径与资源对应() {
        assert_eq!(Resource::Tenant.path(), "tenants");
        assert_eq!(Resource::Category.path(), "categories");
        assert_eq!(Resource::Creative.path(), "creatives");
    }

    #[test]
    fn 基址尾部斜杠被去掉() {
        let client = ProviderClient::new("http://localhost:8080/");
        assert_eq!(client.base_url, "http://localhost:8080");
    }
}
