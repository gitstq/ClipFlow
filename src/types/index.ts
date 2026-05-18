/**
 * ClipFlow 类型定义
 * 与后端 Rust 结构体完全匹配
 */

/** 剪贴板内容分类 - 与后端 ContentCategory 枚举对应的字符串类型 */
export type ContentCategory =
  | "text"
  | "url"
  | "email"
  | "phone"
  | "address"
  | "code"
  | "credit_card"
  | "api_key"
  | "password"
  | "ssn"
  | "json"
  | "ip_address"
  | "color"
  | "unknown";

/** 剪贴板项 - 与后端 ClipboardItem 结构体完全匹配 */
export interface ClipboardItem {
  /** 唯一标识符 */
  id: string;
  /** 剪贴板内容 */
  content: string;
  /** 内容类型 */
  content_type: string;
  /** 内容分类 */
  category: string;
  /** 是否已置顶 */
  is_pinned: boolean;
  /** 是否为敏感内容 */
  is_sensitive: boolean;
  /** 创建时间（ISO 字符串） */
  created_at: string;
  /** 内容摘要（截断后的预览文本） */
  preview: string;
  /** 内容长度 */
  content_length: number;
}

/** 统计信息 - 与后端 ClipboardStats 结构体完全匹配 */
export interface ClipboardStats {
  /** 总条数 */
  total_items: number;
  /** 置顶条数 */
  pinned_items: number;
  /** 敏感条数 */
  sensitive_items: number;
  /** 今日新增 */
  today_items: number;
  /** 各分类条目计数 */
  category_counts: Record<string, number>;
}

/** 分类信息 - 与后端 CategoryInfo 结构体匹配 */
export interface CategoryInfo {
  /** 分类标识名 */
  name: string;
  /** 显示名称 */
  display_name: string;
  /** 图标 */
  icon: string;
  /** 该分类条目数 */
  count: number;
}

/** 脱敏结果 - 与后端 RedactionResult 结构体匹配 */
export interface RedactionResult {
  /** 脱敏后的内容 */
  redacted_content: string;
  /** 是否包含敏感信息 */
  has_sensitive: boolean;
  /** 检测到的敏感类型列表 */
  detected_types: string[];
}

/** 分类结果 - 与后端 ClassifyResult 结构体匹配 */
export interface ClassifyResult {
  /** 分类名称 */
  category: string;
  /** 置信度 */
  confidence: number;
}

/** Tauri 后端命令名称 - 与后端 #[tauri::command] 完全匹配 */
export const TauriCommands = {
  /** 获取剪贴板历史 */
  GET_CLIPBOARD_HISTORY: "get_clipboard_history",
  /** 捕获剪贴板 */
  CAPTURE_CLIPBOARD: "capture_clipboard",
  /** 粘贴到剪贴板 */
  PASTE_TO_CLIPBOARD: "paste_to_clipboard",
  /** 搜索条目 */
  SEARCH_ITEMS: "search_items",
  /** 按分类获取条目 */
  GET_ITEMS_BY_CATEGORY: "get_items_by_category",
  /** 获取条目详情 */
  GET_ITEM_DETAIL: "get_item_detail",
  /** 切换置顶 */
  TOGGLE_PIN: "toggle_pin",
  /** 删除条目 */
  DELETE_ITEM: "delete_item",
  /** 批量删除 */
  DELETE_ITEMS: "delete_items",
  /** 清空历史 */
  CLEAR_HISTORY: "clear_history",
  /** 清理旧条目 */
  CLEANUP_OLD_ITEMS: "cleanup_old_items",
  /** 导出数据 */
  EXPORT_DATA: "export_data",
  /** 导入数据 */
  IMPORT_DATA: "import_data",
  /** 切换隐私模式 */
  TOGGLE_PRIVACY_MODE: "toggle_privacy_mode",
  /** 获取隐私模式状态 */
  GET_PRIVACY_MODE: "get_privacy_mode",
  /** 检测敏感内容 */
  DETECT_SENSITIVE: "detect_sensitive",
  /** 脱敏内容 */
  REDACT_CONTENT: "redact_content",
  /** 分类内容 */
  CLASSIFY_CONTENT: "classify_content",
  /** 获取分类列表 */
  GET_CATEGORIES: "get_categories",
  /** 获取统计信息 */
  GET_STATS: "get_stats",
} as const;
