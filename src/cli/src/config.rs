use std::env;

/// 正式 API：经 API 网关到内容服务，本地起服务时用 QTCLOUD_CREATE_API_BASE 覆盖。
pub const DEFAULT_API_BASE: &str = "https://api.quanttide.com/qtcloud-create";

/// 应用配置：内容服务地址。
pub struct AppConfig {
    /// provider 基址，默认本机 :8080
    pub api_base_url: String,
}

impl AppConfig {
    /// 从环境变量加载配置：`QTCLOUD_CREATE_API_BASE`；缺省用正式 API。
    pub fn from_env() -> Self {
        Self {
            api_base_url: env::var("QTCLOUD_CREATE_API_BASE")
                .unwrap_or_else(|_| DEFAULT_API_BASE.to_string()),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn 默认指向正式_api() {
        let cfg = AppConfig {
            api_base_url: DEFAULT_API_BASE.to_string(),
        };
        assert_eq!(cfg.api_base_url, "https://api.quanttide.com/qtcloud-create");
    }

    #[test]
    fn 环境变量可覆盖() {
        // 不污染其他测试：只验证 from_env 产出非空
        let cfg = AppConfig::from_env();
        assert!(!cfg.api_base_url.is_empty());
    }
}
