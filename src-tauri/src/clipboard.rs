// clipboard.rs - 剪贴板监控和管理模块
// 负责监控系统剪贴板变化，存储内容到数据库

use crate::content_classifier::{ContentClassifier, ContentCategory};
use crate::database::{ClipboardItem, Database};
use crate::privacy::PrivacyGuard;
use arboard::Clipboard;
use base64::{engine::general_purpose::STANDARD as BASE64, Engine};
use chrono::Utc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};
use uuid::Uuid;

/// 剪贴板管理器
/// 负责监控剪贴板变化并存储内容
pub struct ClipboardManager {
    /// 隐私模式开关
    privacy_mode: Arc<AtomicBool>,
    /// 是否正在监控
    is_monitoring: Arc<AtomicBool>,
    /// 上一次剪贴板内容 (用于检测变化)
    last_content: Arc<std::sync::Mutex<String>>,
    /// 监控间隔 (毫秒)
    poll_interval_ms: u64,
}

impl ClipboardManager {
    /// 创建新的剪贴板管理器
    pub fn new() -> Self {
        Self {
            privacy_mode: Arc::new(AtomicBool::new(false)),
            is_monitoring: Arc::new(AtomicBool::new(false)),
            last_content: Arc::new(std::sync::Mutex::new(String::new())),
            poll_interval_ms: 500, // 默认每 500ms 检查一次
        }
    }

    /// 获取隐私模式状态
    pub fn is_privacy_mode(&self) -> bool {
        self.privacy_mode.load(Ordering::Relaxed)
    }

    /// 切换隐私模式
    pub fn toggle_privacy_mode(&self) -> bool {
        let current = self.privacy_mode.load(Ordering::Relaxed);
        let new_state = !current;
        self.privacy_mode.store(new_state, Ordering::Relaxed);
        new_state
    }

    /// 设置隐私模式
    pub fn set_privacy_mode(&self, enabled: bool) {
        self.privacy_mode.store(enabled, Ordering::Relaxed);
    }

    /// 获取监控状态
    pub fn is_monitoring(&self) -> bool {
        self.is_monitoring.load(Ordering::Relaxed)
    }

    /// 设置监控间隔
    pub fn set_poll_interval(&mut self, interval_ms: u64) {
        self.poll_interval_ms = interval_ms;
    }

    /// 从系统剪贴板读取文本内容
    pub fn read_text() -> Result<Option<String>, String> {
        let mut clipboard =
            Clipboard::new().map_err(|e| format!("初始化剪贴板失败: {}", e))?;

        match clipboard.get_text() {
            Ok(text) => {
                if text.is_empty() {
                    Ok(None)
                } else {
                    Ok(Some(text))
                }
            }
            Err(arboard::Error::ContentNotAvailable) => Ok(None),
            Err(e) => Err(format!("读取剪贴板文本失败: {}", e)),
        }
    }

    /// 从系统剪贴板读取图片内容 (返回 Base64 编码)
    pub fn read_image() -> Result<Option<String>, String> {
        let mut clipboard =
            Clipboard::new().map_err(|e| format!("初始化剪贴板失败: {}", e))?;

        match clipboard.get_image() {
            Ok(image) => {
                // 将 RGBA 像素数据编码为 PNG 格式的 Base64
                let width = image.width as usize;
                let height = image.height as usize;
                let bytes = image.bytes.into_owned();

                // 使用简单的 PPM 格式作为中间格式，然后 Base64 编码
                // 注意: 生产环境应使用 image crate 编码为 PNG
                let mut ppm_data = format!("P6\n{} {}\n255\n", width, height).into_bytes();
                // 将 RGBA 转换为 RGB
                for chunk in bytes.chunks(4) {
                    if chunk.len() >= 3 {
                        ppm_data.push(chunk[0]); // R
                        ppm_data.push(chunk[1]); // G
                        ppm_data.push(chunk[2]); // B
                    }
                }

                let encoded = BASE64.encode(&ppm_data);
                Ok(Some(encoded))
            }
            Err(arboard::Error::ContentNotAvailable) => Ok(None),
            Err(e) => Err(format!("读取剪贴板图片失败: {}", e)),
        }
    }

    /// 将文本写入系统剪贴板
    pub fn write_text(text: &str) -> Result<(), String> {
        let mut clipboard =
            Clipboard::new().map_err(|e| format!("初始化剪贴板失败: {}", e))?;

        clipboard
            .set_text(text.to_string())
            .map_err(|e| format!("写入剪贴板失败: {}", e))?;

        Ok(())
    }

    /// 处理剪贴板内容变化
    /// 包括: 分类、隐私检测、存储
    pub fn process_clipboard_change(
        &self,
        content: &str,
        content_type: &str,
        db: &Database,
    ) -> Result<Option<ClipboardItem>, String> {
        // 检查是否与上次内容相同 (避免重复)
        {
            let last = self.last_content.lock().unwrap();
            if *last == content {
                return Ok(None);
            }
        }

        // 检查数据库中是否已存在相同内容
        if db.content_exists(content)? {
            return Ok(None);
        }

        // 内容分类
        let category = if content_type == "text" {
            ContentClassifier::classify(content)
        } else {
            ContentCategory::Unknown
        };

        // 敏感内容检测
        let is_sensitive = ContentClassifier::is_sensitive_category(&category)
            || PrivacyGuard::is_sensitive(content);

        // 生成预览文本
        let preview = if content_type == "text" {
            content.chars().take(200).collect()
        } else {
            format!("[图片 {}x{}]", "image", "data")
        };

        // 如果隐私模式开启且内容为敏感内容，则不存储
        if self.is_privacy_mode() && is_sensitive {
            return Ok(None);
        }

        // 创建剪贴板条目
        let item = ClipboardItem {
            id: Uuid::new_v4().to_string(),
            content: content.to_string(),
            content_type: content_type.to_string(),
            category: category.to_string(),
            is_pinned: false,
            is_sensitive,
            created_at: Utc::now().to_rfc3339(),
            preview,
            content_length: content.len(),
        };

        // 存储到数据库
        db.insert_item(&item)?;

        // 更新最后内容记录
        {
            let mut last = self.last_content.lock().unwrap();
            *last = content.to_string();
        }

        Ok(Some(item))
    }

    /// 启动剪贴板监控 (在后台线程中运行)
    pub fn start_monitoring(
        self: &Arc<Self>,
        app_handle: AppHandle,
        db: Arc<Database>,
    ) -> Result<(), String> {
        if self.is_monitoring.load(Ordering::Relaxed) {
            return Err("剪贴板监控已在运行中".to_string());
        }

        self.is_monitoring.store(true, Ordering::Relaxed);

        let manager = Arc::clone(self);
        let interval = self.poll_interval_ms;

        // 在后台线程中轮询剪贴板
        std::thread::spawn(move || {
            log::info!("剪贴板监控已启动，轮询间隔: {}ms", interval);

            while manager.is_monitoring.load(Ordering::Relaxed) {
                // 尝试读取文本内容
                if let Ok(Some(text)) = Self::read_text() {
                    if !text.is_empty() {
                        match manager.process_clipboard_change(&text, "text", &db) {
                            Ok(Some(item)) => {
                                // 通知前端有新的剪贴板内容
                                let _ = app_handle.emit("clipboard-update", &item);
                                log::debug!(
                                    "检测到新的剪贴板内容: {} (分类: {})",
                                    &item.preview.chars().take(50).collect::<String>(),
                                    item.category
                                );
                            }
                            Ok(None) => {
                                // 内容未变化或已存在，跳过
                            }
                            Err(e) => {
                                log::error!("处理剪贴板内容失败: {}", e);
                            }
                        }
                    }
                }

                // 按照设定间隔休眠
                std::thread::sleep(Duration::from_millis(interval));
            }

            log::info!("剪贴板监控已停止");
        });

        Ok(())
    }

    /// 停止剪贴板监控
    pub fn stop_monitoring(&self) {
        self.is_monitoring.store(false, Ordering::Relaxed);
    }

    /// 获取当前剪贴板内容并存储到数据库
    /// 供手动触发使用
    pub fn capture_current(&self, db: &Database) -> Result<Option<ClipboardItem>, String> {
        // 优先尝试读取文本
        if let Ok(Some(text)) = Self::read_text() {
            return self.process_clipboard_change(&text, "text", db);
        }

        // 尝试读取图片
        if let Ok(Some(image_data)) = Self::read_image() {
            return self.process_clipboard_change(&image_data, "image", db);
        }

        Ok(None)
    }
}

/// 创建剪贴板条目的辅助函数
pub fn create_clipboard_item(
    content: &str,
    content_type: &str,
) -> Result<ClipboardItem, String> {
    let category = if content_type == "text" {
        ContentClassifier::classify(content)
    } else {
        ContentCategory::Unknown
    };

    let is_sensitive = ContentClassifier::is_sensitive_category(&category)
        || PrivacyGuard::is_sensitive(content);

    let preview = if content_type == "text" {
        content.chars().take(200).collect()
    } else {
        "[图片数据]".to_string()
    };

    Ok(ClipboardItem {
        id: Uuid::new_v4().to_string(),
        content: content.to_string(),
        content_type: content_type.to_string(),
        category: category.to_string(),
        is_pinned: false,
        is_sensitive,
        created_at: Utc::now().to_rfc3339(),
        preview,
        content_length: content.len(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_create_clipboard_item_text() {
        let item = create_clipboard_item("Hello, World!", "text").unwrap();
        assert_eq!(item.content, "Hello, World!");
        assert_eq!(item.content_type, "text");
        assert!(!item.is_pinned);
    }

    #[test]
    fn test_create_clipboard_item_url() {
        let item = create_clipboard_item("https://www.example.com", "text").unwrap();
        assert_eq!(item.category, "url");
    }

    #[test]
    fn test_create_clipboard_item_sensitive() {
        let item = create_clipboard_item("password: MySecret123!", "text").unwrap();
        assert!(item.is_sensitive);
    }

    #[test]
    fn test_privacy_mode_toggle() {
        let manager = ClipboardManager::new();
        assert!(!manager.is_privacy_mode());

        let new_state = manager.toggle_privacy_mode();
        assert!(new_state);
        assert!(manager.is_privacy_mode());

        let new_state = manager.toggle_privacy_mode();
        assert!(!new_state);
        assert!(!manager.is_privacy_mode());
    }

    #[test]
    fn test_process_clipboard_change() {
        let db = Database::open_in_memory().unwrap();
        let manager = ClipboardManager::new();

        let result = manager
            .process_clipboard_change("Test content", "text", &db)
            .unwrap();

        assert!(result.is_some());
        let item = result.unwrap();
        assert_eq!(item.content, "Test content");

        // 重复内容不应再次存储
        let result2 = manager
            .process_clipboard_change("Test content", "text", &db)
            .unwrap();
        assert!(result2.is_none());
    }

    #[test]
    fn test_privacy_mode_blocks_sensitive() {
        let db = Database::open_in_memory().unwrap();
        let manager = ClipboardManager::new();
        manager.set_privacy_mode(true);

        let result = manager
            .process_clipboard_change("password: secret123", "text", &db)
            .unwrap();
        assert!(result.is_none()); // 隐私模式下敏感内容被阻止

        let result2 = manager
            .process_clipboard_change("Normal text content", "text", &db)
            .unwrap();
        assert!(result2.is_some()); // 非敏感内容正常存储
    }
}
