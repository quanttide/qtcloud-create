//! qtcloud-create 命令行：读写创意云内容服务的租户 / 类别 / 创意。
//!
//! 内容是档案仓里长出来的，经 provider 上传；CLI 是把「看、改、传、删」做在命令行上的操作工具。

mod config;
mod provider;

use std::path::PathBuf;
use std::process;

use clap::{Parser, Subcommand};
use serde_json::{json, Value};

use config::AppConfig;
use provider::{ProviderClient, Resource};

#[derive(Parser)]
#[command(name = "qtcloud-create", version, about = "量潮创意云命令行")]
struct Cli {
    /// provider 基址（覆盖 QTCLOUD_CREATE_API_BASE）
    #[arg(long, global = true)]
    base: Option<String>,

    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// 与内容服务交互：看、改、传、删
    Api {
        #[command(subcommand)]
        action: ApiAction,
    },
}

#[derive(Subcommand)]
enum ApiAction {
    /// 列出全部实体（租户 / 类别 / 创意）
    List {
        /// 资源类型：tenants / categories / creatives
        resource: String,
    },
    /// 查看单个实体
    Get {
        /// 资源类型：tenants / categories / creatives
        resource: String,
        /// 实体名（与档案仓目录同名）
        name: String,
    },
    /// 上传实体（PUT 覆盖写，打印服务端保存后的结果）
    Put {
        /// 资源类型：tenants / categories / creatives
        resource: String,
        /// 实体名（以本参数为准，覆盖 JSON 里的 name）
        name: String,
        /// 实体 JSON 文件
        file: PathBuf,
    },
    /// 删除实体
    Delete {
        /// 资源类型：tenants / categories / creatives
        resource: String,
        /// 实体名
        name: String,
    },
}

fn main() {
    let cli = Cli::parse();
    let cfg = AppConfig::from_env();
    let base = cli.base.unwrap_or(cfg.api_base_url);
    let client = ProviderClient::new(&base);

    match cli.command {
        Commands::Api { action } => match action {
            ApiAction::List { resource } => {
                let resource = parse_resource(&resource);
                print_json(&expect(client.list(resource)));
            }
            ApiAction::Get { resource, name } => {
                let resource = parse_resource(&resource);
                print_json(&expect(client.get_one(resource, &name)));
            }
            ApiAction::Put {
                resource,
                name,
                file,
            } => {
                let resource = parse_resource(&resource);
                let body = read_json(&file);
                print_json(&expect(client.put(resource, &name, &body)));
            }
            ApiAction::Delete { resource, name } => {
                let resource = parse_resource(&resource);
                expect(client.delete(resource, &name));
                println!("deleted {}/{}", resource.path(), name);
            }
        },
    }
}

fn parse_resource(raw: &str) -> Resource {
    Resource::parse(raw).unwrap_or_else(|e| {
        eprintln!("{}", e);
        process::exit(2);
    })
}

fn read_json(path: &PathBuf) -> Value {
    let text = std::fs::read_to_string(path).unwrap_or_else(|e| {
        eprintln!("读取 {} 失败: {}", path.display(), e);
        process::exit(2);
    });
    serde_json::from_str(&text).unwrap_or_else(|e| {
        eprintln!("解析 {} 失败: {}", path.display(), e);
        process::exit(2);
    })
}

fn expect<T>(result: Result<T, String>) -> T {
    result.unwrap_or_else(|e| {
        eprintln!("{}", e);
        process::exit(1);
    })
}

fn print_json(value: &Value) {
    let text = serde_json::to_string_pretty(value).unwrap_or_else(|_| json!(value).to_string());
    println!("{}", text);
}
