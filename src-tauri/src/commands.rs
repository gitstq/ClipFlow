// commands.rs - Tauri 命令模块
// 暴露给前端 JavaScript 调用的所有 Tauri 命令

use crate::clipboard::ClipboardManager;
use crate::content_classifier::ContentClassifier;
use crate::database::{ClipboardItem, ClipboardStats, Database};
use crate::privacy::{PrivacyGuard, RedactionResult};
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tauri::State;

/// 应用全局状态
pub struct AppState {
    /// 数据库实例
    pub database: Arc<Database>,
    /// 剪贴板管理器
    pub clipboard_manager: Arc<ClipboardManager>,
}

/// 获取剪贴板历史记录
///
/// # 参数
/// - offset: 分页偏移量 (默认 0)
/// - limit: 每页条目数 (默认 50)
#[tauri::command]
pub fn get_clipboard_history(
    state: State<'_, AppState>,
    offset: Option<usize>,
    limit: Option<usize>,
) -> Result<Vec<ClipboardItem>, String> {
    let offset = offset.unwrap_or(0);
    let limit = limit.unwrap_or(50);
    state.database.get_history(offset, limit)
}

/// 搜索剪贴板条目
///
/// # 参数
/// - query: 搜索关键词
/// - category: 可选的分类过滤
#[tauri::command]
pub fn search_items(
    state: State<'_, AppState>,
    query: String,
    category: Option<String>,
) -> Result<Vec<ClipboardItem>, String> {
    state
        .database
        .search_items(&query, category.as_deref())
}

/// 切换条目的置顶状态
///
/// # 参数
/// - id: 条目 ID
#[tauri::command]
pub fn toggle_pin(state: State<'_, AppState>, id: String) -> Result<bool, String> {
    state.database.toggle_pin(&id)
}

/// 删除指定条目
///
/// # 参数
/// - id: 条目 ID
#[tauri::command]
pub fn delete_item(state: State<'_, AppState>, id: String) -> Result<bool, String> {
    state.database.delete_item(&id)
}

/// 批量删除条目
///
/// # 参数
/// - ids: 条目 ID 列表
#[tauri::command]
pub fn delete_items(state: State<'_, AppState>, ids: Vec<String>) -> Result<usize, String> {
    let mut deleted_count = 0;
    for id in ids {
        if state.database.delete_item(&id)? {
            deleted_count += 1;
        }
    }
    Ok(deleted_count)
}

/// 清空所有历史记录
#[tauri::command]
pub fn clear_history(state: State<'_, AppState>) -> Result<usize, String> {
    state.database.clear_history()
}

/// 导出数据为 JSON 字符串
#[tauri::command]
pub fn export_data(state: State<'_, AppState>) -> Result<String, String> {
    state.database.export_data()
}

/// 导入数据
///
/// # 参数
/// - json_str: JSON 格式的导入数据
#[tauri::command]
pub fn import_data(state: State<'_, AppState>, json_str: String) -> Result<usize, String> {
    state.database.import_data(&json_str)
}

/// 切换隐私模式
///
/// 返回新的隐私模式状态
#[tauri::command]
pub fn toggle_privacy_mode(state: State<'_, AppState>) -> Result<bool, String> {
    Ok(state.clipboard_manager.toggle_privacy_mode())
}

/// 获取隐私模式状态
#[tauri::command]
pub fn get_privacy_mode(state: State<'_, AppState>) -> Result<bool, String> {
    Ok(state.clipboard_manager.is_privacy_mode())
}

/// 获取剪贴板统计信息
#[tauri::command]
pub fn get_stats(state: State<'_, AppState>) -> Result<ClipboardStats, String> {
    state.database.get_stats()
}

/// 手动捕获当前剪贴板内容
#[tauri::command]
pub fn capture_clipboard(state: State<'_, AppState>) -> Result<Option<ClipboardItem>, String> {
    state.clipboard_manager.capture_current(&state.database)
}

/// 将内容写入系统剪贴板
///
/// # 参数
/// - content: 要写入的内容
#[tauri::command]
pub fn paste_to_clipboard(content: String) -> Result<(), String> {
    ClipboardManager::write_text(&content)
}

/// 对内容进行敏感信息检测
///
/// # 参数
/// - content: 要检测的内容
#[tauri::command]
pub fn detect_sensitive(content: String) -> Result<Vec<String>, String> {
    let detected = PrivacyGuard::detect_sensitive(&content);
    Ok(detected.iter().map(|t| t.to_string()).collect())
}

/// 对内容进行脱敏处理
///
/// # 参数
/// - content: 要脱敏的内容
#[tauri::command]
pub fn redact_content(content: String) -> Result<RedactionResult, String> {
    Ok(PrivacyGuard::redact(&content))
}

/// 对内容进行智能分类
///
/// # 参数
/// - content: 要分类的内容
#[tauri::command]
pub fn classify_content(content: String) -> Result<ClassifyResult, String> {
    let category = ContentClassifier::classify(&content);
    let display_name = ContentClassifier::category_display_name(&category);
    let is_sensitive = ContentClassifier::is_sensitive_category(&category);

    Ok(ClassifyResult {
        category: category.to_string(),
        display_name,
        is_sensitive,
    })
}

/// 内容分类结果
#[derive(Debug, Serialize, Deserialize)]
pub struct ClassifyResult {
    /// 分类标识符
    pub category: String,
    /// 分类显示名称 (中文)
    pub display_name: String,
    /// 是否为敏感内容
    pub is_sensitive: bool,
}

/// 按分类获取条目
///
/// # 参数
/// - category: 内容分类
/// - offset: 分页偏移量
/// - limit: 每页条目数
#[tauri::command]
pub fn get_items_by_category(
    state: State<'_, AppState>,
    category: String,
    offset: Option<usize>,
    limit: Option<usize>,
) -> Result<Vec<ClipboardItem>, String> {
    let offset = offset.unwrap_or(0);
    let limit = limit.unwrap_or(50);
    state.database.get_by_category(&category, offset, limit)
}

/// 获取单个条目详情
///
/// # 参数
/// - id: 条目 ID
#[tauri::command]
pub fn get_item_detail(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<ClipboardItem>, String> {
    state.database.get_item(&id)
}

/// 清理过期记录
///
/// # 参数
/// - keep_days: 保留最近多少天的数据
#[tauri::command]
pub fn cleanup_old_items(
    state: State<'_, AppState>,
    keep_days: Option<i64>,
) -> Result<usize, String> {
    let keep_days = keep_days.unwrap_or(30); // 默认保留 30 天
    state.database.cleanup_old_items(keep_days)
}

/// 获取所有可用的内容分类列表
#[tauri::command]
pub fn get_categories() -> Vec<CategoryInfo> {
    let categories = vec![
        ("text", "纯文本", "普通文本内容"),
        ("url", "网址链接", "HTTP/HTTPS 网址"),
        ("email", "电子邮件", "邮箱地址"),
        ("phone", "电话号码", "电话号码"),
        ("address", "邮寄地址", "地址信息"),
        ("code", "代码片段", "编程代码"),
        ("json", "JSON 数据", "JSON 格式数据"),
        ("ip_address", "IP 地址", "IPv4 地址"),
        ("color", "颜色代码", "HEX/RGB 颜色值"),
        ("credit_card", "信用卡号", "信用卡号码 (敏感)"),
        ("api_key", "API 密钥", "API 密钥 (敏感)"),
        ("password", "密码", "密码信息 (敏感)"),
        ("ssn", "社会安全号码", "SSN (敏感)"),
        ("unknown", "未分类", "无法识别的内容类型"),
    ];

    categories
        .into_iter()
        .map(|(id, name, description)| CategoryInfo {
            id: id.to_string(),
            name: name.to_string(),
            description: description.to_string(),
        })
        .collect()
}

/// 分类信息
#[derive(Debug, Serialize, Deserialize)]
pub struct CategoryInfo {
    /// 分类 ID
    pub id: String,
    /// 分类名称
    pub name: String,
    /// 分类描述
    pub description: String,
}
