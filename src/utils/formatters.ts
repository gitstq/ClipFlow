/**
 * 文本格式化工具函数
 */

/**
 * 截断文本，超出部分用省略号替代
 * @param text 原始文本
 * @param maxLength 最大长度
 * @returns 截断后的文本
 */
export function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

/**
 * 格式化文件大小
 * @param bytes 字节数
 * @returns 格式化后的字符串，如 "1.5 KB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = parseFloat((bytes / Math.pow(k, i)).toFixed(1));
  return `${size} ${units[i]}`;
}

/**
 * 格式化相对时间
 * @param dateStr ISO 日期字符串
 * @returns 相对时间描述，如 "刚刚"、"5分钟前"
 */
export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 10) return "刚刚";
  if (diffSeconds < 60) return `${diffSeconds}秒前`;
  if (diffMinutes < 60) return `${diffMinutes}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;

  // 超过7天显示日期
  return date.toLocaleDateString("zh-CN", {
    month: "short",
    day: "numeric",
  });
}

/**
 * 格式化完整日期时间
 * @param dateStr ISO 日期字符串
 * @returns 格式化后的日期时间字符串
 */
export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * 格式化内容长度
 * @param length 内容长度（字符数）
 * @returns 格式化后的字符串
 */
export function formatContentLength(length: number): string {
  if (length < 1024) return `${length} 字符`;
  return `${(length / 1024).toFixed(1)}K 字符`;
}

/**
 * 高亮搜索关键词
 * @param text 原始文本
 * @param query 搜索关键词
 * @returns 带有 <mark> 标签的 HTML 字符串
 */
export function highlightSearch(text: string, query: string): string {
  if (!query.trim()) return escapeHtml(text);

  const escaped = escapeRegExp(query);
  const regex = new RegExp(`(${escaped})`, "gi");
  return escapeHtml(text).replace(regex, '<mark class="bg-accent/40 text-white rounded px-0.5">$1</mark>');
}

/**
 * HTML 转义
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * 正则表达式特殊字符转义
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * 脱敏处理（隐私模式下使用）
 * @param text 原始文本
 * @param visibleChars 前后保留的可见字符数
 * @returns 脱敏后的文本
 */
export function maskText(text: string, visibleChars: number = 3): string {
  if (text.length <= visibleChars * 2) {
    return "*".repeat(text.length);
  }
  const prefix = text.slice(0, visibleChars);
  const suffix = text.slice(-visibleChars);
  const masked = "*".repeat(Math.min(text.length - visibleChars * 2, 20));
  return `${prefix}${masked}${suffix}`;
}
