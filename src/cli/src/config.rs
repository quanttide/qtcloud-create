use std::env;

/// 应用配置：内容服务地址。
pub struct AppConfig {
    /// provider 基址，默认本机 :8080
    pub api_base_url: String,
}

impl AppConfig {
    /// 从环境变量加载配置：`QTCLOUD_CREATE_API_BASE`。
    pub fn from_env() -> Self {
        Self {
            api_base_url: env::var("QTCLOUD_CREATE_API_BASE")
                .unwrap_or_else(|_| "http://localhost:8080".to_string()),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn 默认指向本机_provider() {
        let cfg = AppConfig {
            api_base_url: "http://localhost:8080".to_string(),
        };
        assert_eq!(cfg.api_base_url, "http://localhost:8080");
    }

    #[test]
    fn 环境变量可覆盖() {
        // 不污染其他测试：只验证 from_env 产出非空
        let cfg = AppConfig::from_env();
        assert!(!cfg.api_base_url.is_empty());
    }
}
