// database.rs - SQLite 数据库操作模块
// 管理剪贴板历史记录的持久化存储

use chrono::Utc;
use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::sync::Mutex;

/// 剪贴板条目数据结构
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClipboardItem {
    /// 唯一标识符
    pub id: String,
    /// 剪贴板内容 (文本或 Base64 编码的图片)
    pub content: String,
    /// 内容类型: text 或 image
    pub content_type: String,
    /// 内容分类 (智能分类结果)
    pub category: String,
    /// 是否置顶
    pub is_pinned: bool,
    /// 是否为敏感内容
    pub is_sensitive: bool,
    /// 创建时间 (ISO 8601 格式)
    pub created_at: String,
    /// 内容预览 (截断后的内容，用于列表显示)
    pub preview: String,
    /// 内容长度
    pub content_length: usize,
}

/// 数据库统计信息
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClipboardStats {
    /// 总条目数
    pub total_items: usize,
    /// 置顶条目数
    pub pinned_items: usize,
    /// 敏感条目数
    pub sensitive_items: usize,
    /// 今日新增条目数
    pub today_items: usize,
    /// 各分类的条目数量
    pub category_counts: std::collections::HashMap<String, usize>,
}

/// 导出数据格式
#[derive(Debug, Serialize, Deserialize)]
pub struct ExportData {
    /// 导出版本号
    pub version: String,
    /// 导出时间
    pub exported_at: String,
    /// 剪贴板条目列表
    pub items: Vec<ClipboardItem>,
}

/// 数据库管理器
pub struct Database {
    /// SQLite 连接 (使用 Mutex 保证线程安全)
    conn: Mutex<Connection>,
}

impl Database {
    /// 打开或创建数据库
    /// 如果数据库文件不存在，将自动创建并初始化表结构
    pub fn open(db_path: &Path) -> Result<Self, String> {
        // 确保父目录存在
        if let Some(parent) = db_path.parent() {
            std::fs::create_dir_all(parent)
                .map_err(|e| format!("创建数据库目录失败: {}", e))?;
        }

        let conn = Connection::open(db_path)
            .map_err(|e| format!("打开数据库失败: {}", e))?;

        // 启用 WAL 模式以提升并发性能
        conn.execute_batch("PRAGMA journal_mode=WAL;")
            .map_err(|e| format!("设置 WAL 模式失败: {}", e))?;

        // 启用外键约束
        conn.execute_batch("PRAGMA foreign_keys=ON;")
            .map_err(|e| format!("启用外键约束失败: {}", e))?;

        let db = Self {
            conn: Mutex::new(conn),
        };

        // 初始化数据库表
        db.init_tables()?;

        Ok(db)
    }

    /// 打开内存数据库 (用于测试)
    #[cfg(test)]
    pub fn open_in_memory() -> Result<Self, String> {
        let conn = Connection::open_in_memory()
            .map_err(|e| format!("打开内存数据库失败: {}", e))?;

        let db = Self {
            conn: Mutex::new(conn),
        };

        db.init_tables()?;
        Ok(db)
    }

    /// 初始化数据库表结构
    fn init_tables(&self) -> Result<(), String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        conn.execute_batch(
            "
            -- 剪贴板条目表
            CREATE TABLE IF NOT EXISTS clipboard_items (
                id              TEXT PRIMARY KEY NOT NULL,
                content         TEXT NOT NULL,
                content_type    TEXT NOT NULL DEFAULT 'text',
                category        TEXT NOT NULL DEFAULT 'text',
                is_pinned       INTEGER NOT NULL DEFAULT 0,
                is_sensitive    INTEGER NOT NULL DEFAULT 0,
                created_at      TEXT NOT NULL,
                preview         TEXT NOT NULL DEFAULT '',
                content_length  INTEGER NOT NULL DEFAULT 0
            );

            -- 创建索引以加速查询
            CREATE INDEX IF NOT EXISTS idx_clipboard_items_created_at
                ON clipboard_items(created_at DESC);

            CREATE INDEX IF NOT EXISTS idx_clipboard_items_category
                ON clipboard_items(category);

            CREATE INDEX IF NOT EXISTS idx_clipboard_items_is_pinned
                ON clipboard_items(is_pinned);

            CREATE INDEX IF NOT EXISTS idx_clipboard_items_content_type
                ON clipboard_items(content_type);

            CREATE INDEX IF NOT EXISTS idx_clipboard_items_is_sensitive
                ON clipboard_items(is_sensitive);
            ",
        )
        .map_err(|e| format!("初始化数据库表失败: {}", e))?;

        Ok(())
    }

    /// 插入新的剪贴板条目
    pub fn insert_item(&self, item: &ClipboardItem) -> Result<(), String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        conn.execute(
            "INSERT INTO clipboard_items (id, content, content_type, category, is_pinned, is_sensitive, created_at, preview, content_length)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
            params![
                item.id,
                item.content,
                item.content_type,
                item.category,
                item.is_pinned as i32,
                item.is_sensitive as i32,
                item.created_at,
                item.preview,
                item.content_length as i64,
            ],
        )
        .map_err(|e| format!("插入条目失败: {}", e))?;

        Ok(())
    }

    /// 获取剪贴板历史记录
    /// - offset: 分页偏移量
    /// - limit: 每页条目数
    pub fn get_history(&self, offset: usize, limit: usize) -> Result<Vec<ClipboardItem>, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let mut stmt = conn
            .prepare(
                "SELECT id, content, content_type, category, is_pinned, is_sensitive, created_at, preview, content_length
                 FROM clipboard_items
                 ORDER BY is_pinned DESC, created_at DESC
                 LIMIT ?1 OFFSET ?2",
            )
            .map_err(|e| format!("准备查询语句失败: {}", e))?;

        let items = stmt
            .query_map(params![limit as i64, offset as i64], |row| {
                Ok(ClipboardItem {
                    id: row.get(0)?,
                    content: row.get(1)?,
                    content_type: row.get(2)?,
                    category: row.get(3)?,
                    is_pinned: row.get::<_, i32>(4)? != 0,
                    is_sensitive: row.get::<_, i32>(5)? != 0,
                    created_at: row.get(6)?,
                    preview: row.get(7)?,
                    content_length: row.get::<_, i64>(8)? as usize,
                })
            })
            .map_err(|e| format!("查询历史记录失败: {}", e))?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| format!("解析历史记录失败: {}", e))?;

        Ok(items)
    }

    /// 搜索剪贴板条目
    /// - query: 搜索关键词
    /// - category: 可选的分类过滤
    pub fn search_items(
        &self,
        query: &str,
        category: Option<&str>,
    ) -> Result<Vec<ClipboardItem>, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let search_pattern = format!("%{}%", query);

        let sql = if category.is_some() {
            "SELECT id, content, content_type, category, is_pinned, is_sensitive, created_at, preview, content_length
             FROM clipboard_items
             WHERE (content LIKE ?1 OR preview LIKE ?1) AND category = ?2
             ORDER BY is_pinned DESC, created_at DESC
             LIMIT 100"
        } else {
            "SELECT id, content, content_type, category, is_pinned, is_sensitive, created_at, preview, content_length
             FROM clipboard_items
             WHERE content LIKE ?1 OR preview LIKE ?1
             ORDER BY is_pinned DESC, created_at DESC
             LIMIT 100"
        };

        let mut stmt = conn.prepare(sql).map_err(|e| format!("准备搜索语句失败: {}", e))?;

        let items = if let Some(cat) = category {
            stmt.query_map(params![search_pattern, cat], |row| {
                Ok(ClipboardItem {
                    id: row.get(0)?,
                    content: row.get(1)?,
                    content_type: row.get(2)?,
                    category: row.get(3)?,
                    is_pinned: row.get::<_, i32>(4)? != 0,
                    is_sensitive: row.get::<_, i32>(5)? != 0,
                    created_at: row.get(6)?,
                    preview: row.get(7)?,
                    content_length: row.get::<_, i64>(8)? as usize,
                })
            })
        } else {
            stmt.query_map(params![search_pattern], |row| {
                Ok(ClipboardItem {
                    id: row.get(0)?,
                    content: row.get(1)?,
                    content_type: row.get(2)?,
                    category: row.get(3)?,
                    is_pinned: row.get::<_, i32>(4)? != 0,
                    is_sensitive: row.get::<_, i32>(5)? != 0,
                    created_at: row.get(6)?,
                    preview: row.get(7)?,
                    content_length: row.get::<_, i64>(8)? as usize,
                })
            })
        }
        .map_err(|e| format!("搜索失败: {}", e))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| format!("解析搜索结果失败: {}", e))?;

        Ok(items)
    }

    /// 切换条目的置顶状态
    pub fn toggle_pin(&self, id: &str) -> Result<bool, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        // 先查询当前状态
        let current: bool = conn
            .query_row(
                "SELECT is_pinned FROM clipboard_items WHERE id = ?1",
                params![id],
                |row| row.get::<_, i32>(0).map(|v| v != 0),
            )
            .map_err(|e| format!("查询置顶状态失败: {}", e))?;

        let new_state = !current;

        conn.execute(
            "UPDATE clipboard_items SET is_pinned = ?1 WHERE id = ?2",
            params![new_state as i32, id],
        )
        .map_err(|e| format!("更新置顶状态失败: {}", e))?;

        Ok(new_state)
    }

    /// 删除指定条目
    pub fn delete_item(&self, id: &str) -> Result<bool, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let rows_affected = conn
            .execute("DELETE FROM clipboard_items WHERE id = ?1", params![id])
            .map_err(|e| format!("删除条目失败: {}", e))?;

        Ok(rows_affected > 0)
    }

    /// 清空所有历史记录
    pub fn clear_history(&self) -> Result<usize, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let rows_affected = conn
            .execute("DELETE FROM clipboard_items", [])
            .map_err(|e| format!("清空历史记录失败: {}", e))?;

        Ok(rows_affected)
    }

    /// 获取数据库统计信息
    pub fn get_stats(&self) -> Result<ClipboardStats, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        // 总条目数
        let total_items: usize = conn
            .query_row("SELECT COUNT(*) FROM clipboard_items", [], |row| {
                row.get(0)
            })
            .map_err(|e| format!("查询总条目数失败: {}", e))?;

        // 置顶条目数
        let pinned_items: usize = conn
            .query_row(
                "SELECT COUNT(*) FROM clipboard_items WHERE is_pinned = 1",
                [],
                |row| row.get(0),
            )
            .map_err(|e| format!("查询置顶条目数失败: {}", e))?;

        // 敏感条目数
        let sensitive_items: usize = conn
            .query_row(
                "SELECT COUNT(*) FROM clipboard_items WHERE is_sensitive = 1",
                [],
                |row| row.get(0),
            )
            .map_err(|e| format!("查询敏感条目数失败: {}", e))?;

        // 今日新增条目数
        let today_start = Utc::now().format("%Y-%m-%dT00:00:00").to_string();
        let today_items: usize = conn
            .query_row(
                "SELECT COUNT(*) FROM clipboard_items WHERE created_at >= ?1",
                params![today_start],
                |row| row.get(0),
            )
            .map_err(|e| format!("查询今日条目数失败: {}", e))?;

        // 各分类的条目数量
        let mut category_counts = std::collections::HashMap::new();
        let mut stmt = conn
            .prepare(
                "SELECT category, COUNT(*) as count FROM clipboard_items GROUP BY category",
            )
            .map_err(|e| format!("准备分类统计查询失败: {}", e))?;

        let rows = stmt
            .query_map([], |row| {
                Ok((row.get::<_, String>(0)?, row.get::<_, usize>(1)?))
            })
            .map_err(|e| format!("查询分类统计失败: {}", e))?;

        for row in rows {
            if let Ok((category, count)) = row {
                category_counts.insert(category, count);
            }
        }

        Ok(ClipboardStats {
            total_items,
            pinned_items,
            sensitive_items,
            today_items,
            category_counts,
        })
    }

    /// 导出所有数据为 JSON 字符串
    pub fn export_data(&self) -> Result<String, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let mut stmt = conn
            .prepare(
                "SELECT id, content, content_type, category, is_pinned, is_sensitive, created_at, preview, content_length
                 FROM clipboard_items
                 ORDER BY created_at DESC",
            )
            .map_err(|e| format!("准备导出查询失败: {}", e))?;

        let items: Vec<ClipboardItem> = stmt
            .query_map([], |row| {
                Ok(ClipboardItem {
                    id: row.get(0)?,
                    content: row.get(1)?,
                    content_type: row.get(2)?,
                    category: row.get(3)?,
                    is_pinned: row.get::<_, i32>(4)? != 0,
                    is_sensitive: row.get::<_, i32>(5)? != 0,
                    created_at: row.get(6)?,
                    preview: row.get(7)?,
                    content_length: row.get::<_, i64>(8)? as usize,
                })
            })
            .map_err(|e| format!("导出数据失败: {}", e))?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| format!("解析导出数据失败: {}", e))?;

        let export = ExportData {
            version: "1.0.0".to_string(),
            exported_at: Utc::now().to_rfc3339(),
            items,
        };

        serde_json::to_string_pretty(&export)
            .map_err(|e| format!("序列化导出数据失败: {}", e))
    }

    /// 从 JSON 字符串导入数据
    /// 返回成功导入的条目数量
    pub fn import_data(&self, json_str: &str) -> Result<usize, String> {
        let export: ExportData = serde_json::from_str(json_str)
            .map_err(|e| format!("解析导入数据失败: {}", e))?;

        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let mut imported_count = 0;

        // 使用事务批量导入，提升性能
        let tx = conn
            .unchecked_transaction()
            .map_err(|e| format!("开始事务失败: {}", e))?;

        for item in &export.items {
            // 检查是否已存在 (通过 ID 去重)
            let exists: bool = tx
                .query_row(
                    "SELECT COUNT(*) FROM clipboard_items WHERE id = ?1",
                    params![item.id],
                    |row| row.get::<_, i32>(0).map(|c| c > 0),
                )
                .unwrap_or(false);

            if !exists {
                tx.execute(
                    "INSERT OR IGNORE INTO clipboard_items (id, content, content_type, category, is_pinned, is_sensitive, created_at, preview, content_length)
                     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
                    params![
                        item.id,
                        item.content,
                        item.content_type,
                        item.category,
                        item.is_pinned as i32,
                        item.is_sensitive as i32,
                        item.created_at,
                        item.preview,
                        item.content_length as i64,
                    ],
                )
                .map_err(|e| format!("导入条目失败 (id: {}): {}", item.id, e))?;

                imported_count += 1;
            }
        }

        tx.commit()
            .map_err(|e| format!("提交导入事务失败: {}", e))?;

        Ok(imported_count)
    }

    /// 根据内容检查是否已存在相同条目 (避免重复记录)
    pub fn content_exists(&self, content: &str) -> Result<bool, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let count: i32 = conn
            .query_row(
                "SELECT COUNT(*) FROM clipboard_items WHERE content = ?1",
                params![content],
                |row| row.get(0),
            )
            .map_err(|e| format!("检查内容是否存在失败: {}", e))?;

        Ok(count > 0)
    }

    /// 获取指定 ID 的条目
    pub fn get_item(&self, id: &str) -> Result<Option<ClipboardItem>, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let result = conn.query_row(
            "SELECT id, content, content_type, category, is_pinned, is_sensitive, created_at, preview, content_length
             FROM clipboard_items WHERE id = ?1",
            params![id],
            |row| {
                Ok(ClipboardItem {
                    id: row.get(0)?,
                    content: row.get(1)?,
                    content_type: row.get(2)?,
                    category: row.get(3)?,
                    is_pinned: row.get::<_, i32>(4)? != 0,
                    is_sensitive: row.get::<_, i32>(5)? != 0,
                    created_at: row.get(6)?,
                    preview: row.get(7)?,
                    content_length: row.get::<_, i64>(8)? as usize,
                })
            },
        );

        match result {
            Ok(item) => Ok(Some(item)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(format!("查询条目失败: {}", e)),
        }
    }

    /// 按分类获取条目
    pub fn get_by_category(
        &self,
        category: &str,
        offset: usize,
        limit: usize,
    ) -> Result<Vec<ClipboardItem>, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let mut stmt = conn
            .prepare(
                "SELECT id, content, content_type, category, is_pinned, is_sensitive, created_at, preview, content_length
                 FROM clipboard_items
                 WHERE category = ?1
                 ORDER BY is_pinned DESC, created_at DESC
                 LIMIT ?2 OFFSET ?3",
            )
            .map_err(|e| format!("准备分类查询失败: {}", e))?;

        let items = stmt
            .query_map(params![category, limit as i64, offset as i64], |row| {
                Ok(ClipboardItem {
                    id: row.get(0)?,
                    content: row.get(1)?,
                    content_type: row.get(2)?,
                    category: row.get(3)?,
                    is_pinned: row.get::<_, i32>(4)? != 0,
                    is_sensitive: row.get::<_, i32>(5)? != 0,
                    created_at: row.get(6)?,
                    preview: row.get(7)?,
                    content_length: row.get::<_, i64>(8)? as usize,
                })
            })
            .map_err(|e| format!("按分类查询失败: {}", e))?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| format!("解析分类查询结果失败: {}", e))?;

        Ok(items)
    }

    /// 清理过期的历史记录 (保留最近 N 天的数据)
    pub fn cleanup_old_items(&self, keep_days: i64) -> Result<usize, String> {
        let conn = self.conn.lock().map_err(|e| format!("获取数据库锁失败: {}", e))?;

        let cutoff = Utc::now() - chrono::Duration::days(keep_days);
        let cutoff_str = cutoff.format("%Y-%m-%dT%H:%M:%S").to_string();

        let rows_affected = conn
            .execute(
                "DELETE FROM clipboard_items WHERE created_at < ?1 AND is_pinned = 0",
                params![cutoff_str],
            )
            .map_err(|e| format!("清理过期记录失败: {}", e))?;

        Ok(rows_affected)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn create_test_item(content: &str) -> ClipboardItem {
        ClipboardItem {
            id: uuid::Uuid::new_v4().to_string(),
            content: content.to_string(),
            content_type: "text".to_string(),
            category: "text".to_string(),
            is_pinned: false,
            is_sensitive: false,
            created_at: Utc::now().to_rfc3339(),
            preview: content.chars().take(100).collect(),
            content_length: content.len(),
        }
    }

    #[test]
    fn test_open_in_memory() {
        let db = Database::open_in_memory().unwrap();
        let stats = db.get_stats().unwrap();
        assert_eq!(stats.total_items, 0);
    }

    #[test]
    fn test_insert_and_get() {
        let db = Database::open_in_memory().unwrap();
        let item = create_test_item("Hello, World!");
        db.insert_item(&item).unwrap();

        let history = db.get_history(0, 10).unwrap();
        assert_eq!(history.len(), 1);
        assert_eq!(history[0].content, "Hello, World!");
    }

    #[test]
    fn test_search() {
        let db = Database::open_in_memory().unwrap();
        db.insert_item(&create_test_item("Hello, World!")).unwrap();
        db.insert_item(&create_test_item("Rust programming")).unwrap();
        db.insert_item(&create_test_item("Tauri framework")).unwrap();

        let results = db.search_items("Rust", None).unwrap();
        assert_eq!(results.len(), 1);
        assert_eq!(results[0].content, "Rust programming");
    }

    #[test]
    fn test_toggle_pin() {
        let db = Database::open_in_memory().unwrap();
        let item = create_test_item("Pinned item");
        db.insert_item(&item).unwrap();

        let new_state = db.toggle_pin(&item.id).unwrap();
        assert!(new_state);

        let history = db.get_history(0, 10).unwrap();
        assert!(history[0].is_pinned);
    }

    #[test]
    fn test_delete_item() {
        let db = Database::open_in_memory().unwrap();
        let item = create_test_item("To be deleted");
        db.insert_item(&item).unwrap();

        let deleted = db.delete_item(&item.id).unwrap();
        assert!(deleted);

        let history = db.get_history(0, 10).unwrap();
        assert_eq!(history.len(), 0);
    }

    #[test]
    fn test_clear_history() {
        let db = Database::open_in_memory().unwrap();
        db.insert_item(&create_test_item("Item 1")).unwrap();
        db.insert_item(&create_test_item("Item 2")).unwrap();

        let cleared = db.clear_history().unwrap();
        assert_eq!(cleared, 2);
    }

    #[test]
    fn test_export_import() {
        let db = Database::open_in_memory().unwrap();
        db.insert_item(&create_test_item("Export test")).unwrap();

        let exported = db.export_data().unwrap();
        assert!(exported.contains("Export test"));

        // 导入到新数据库
        let db2 = Database::open_in_memory().unwrap();
        let count = db2.import_data(&exported).unwrap();
        assert_eq!(count, 1);

        let history = db2.get_history(0, 10).unwrap();
        assert_eq!(history.len(), 1);
    }

    #[test]
    fn test_content_exists() {
        let db = Database::open_in_memory().unwrap();
        db.insert_item(&create_test_item("Unique content")).unwrap();

        assert!(db.content_exists("Unique content").unwrap());
        assert!(!db.content_exists("Non-existent content").unwrap());
    }

    #[test]
    fn test_stats() {
        let db = Database::open_in_memory().unwrap();
        let mut item = create_test_item("Stats test");
        item.is_sensitive = true;
        db.insert_item(&item).unwrap();

        let stats = db.get_stats().unwrap();
        assert_eq!(stats.total_items, 1);
        assert_eq!(stats.sensitive_items, 1);
    }
}
