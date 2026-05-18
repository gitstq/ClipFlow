/**
 * ClipFlow 应用常量
 */

/** 应用信息 */
export const APP_INFO = {
  name: "ClipFlow",
  version: "1.0.0",
  description: "智能剪贴板管理器",
} as const;

/** 搜索防抖延迟（毫秒） */
export const SEARCH_DEBOUNCE_MS = 200;

/** 内容预览最大长度 */
export const PREVIEW_MAX_LENGTH = 120;

/** 快捷键映射 */
export const KEYBOARD_SHORTCUTS = {
  /** 聚焦搜索框 */
  SEARCH: "f" as const,
  /** 复制选中项 */
  COPY: "c" as const,
  /** 删除选中项 */
  DELETE: "d" as const,
  /** 切换置顶 */
  PIN: "p" as const,
  /** 切换隐私模式 */
  PRIVACY: "Shift+P" as const,
  /** 打开设置 */
  SETTINGS: "," as const,
  /** 关闭弹窗/面板 */
  ESCAPE: "Escape" as const,
  /** 上下导航 */
  NAV_UP: "ArrowUp" as const,
  NAV_DOWN: "ArrowDown" as const,
  /** 确认选择 */
  ENTER: "Enter" as const,
} as const;

/** 分类颜色映射 - 覆盖后端全部 14 个分类 */
export const CATEGORY_COLORS: Record<string, string> = {
  text: "bg-blue-500/20 text-blue-300",
  url: "bg-purple-500/20 text-purple-300",
  email: "bg-green-500/20 text-green-300",
  phone: "bg-orange-500/20 text-orange-300",
  address: "bg-yellow-500/20 text-yellow-300",
  code: "bg-cyan-500/20 text-cyan-300",
  credit_card: "bg-red-500/20 text-red-300",
  api_key: "bg-pink-500/20 text-pink-300",
  password: "bg-rose-500/20 text-rose-300",
  ssn: "bg-amber-500/20 text-amber-300",
  json: "bg-emerald-500/20 text-emerald-300",
  ip_address: "bg-indigo-500/20 text-indigo-300",
  color: "bg-fuchsia-500/20 text-fuchsia-300",
  unknown: "bg-gray-500/20 text-gray-300",
};

/** 窗口尺寸 */
export const WINDOW_SIZE = {
  width: 400,
  height: 600,
} as const;
