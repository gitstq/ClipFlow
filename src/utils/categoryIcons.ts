/**
 * 分类图标映射
 * 覆盖后端全部 14 个分类，每个分类对应一个 emoji 图标和显示名称
 */

/** 分类图标信息 */
export interface CategoryIconInfo {
  /** emoji 图标 */
  icon: string;
  /** 中文显示名称 */
  label: string;
  /** 英文标识 */
  labelEn: string;
}

/** 分类图标映射表 - 与后端 ContentCategory 枚举完全对应 */
export const categoryIcons: Record<string, CategoryIconInfo> = {
  text: { icon: "📝", label: "文本", labelEn: "Text" },
  url: { icon: "🔗", label: "链接", labelEn: "URL" },
  email: { icon: "📧", label: "邮箱", labelEn: "Email" },
  phone: { icon: "📱", label: "电话", labelEn: "Phone" },
  address: { icon: "🏠", label: "地址", labelEn: "Address" },
  code: { icon: "💻", label: "代码", labelEn: "Code" },
  credit_card: { icon: "💳", label: "银行卡", labelEn: "Credit Card" },
  api_key: { icon: "🔑", label: "密钥", labelEn: "API Key" },
  password: { icon: "🔒", label: "密码", labelEn: "Password" },
  ssn: { icon: "🪪", label: "身份证号", labelEn: "SSN" },
  json: { icon: "📋", label: "JSON", labelEn: "JSON" },
  ip_address: { icon: "🌐", label: "IP 地址", labelEn: "IP Address" },
  color: { icon: "🎨", label: "颜色", labelEn: "Color" },
  unknown: { icon: "❓", label: "未知", labelEn: "Unknown" },
};

/**
 * 获取分类图标
 * @param category 分类类型字符串
 * @returns emoji 图标字符串
 */
export function getCategoryIcon(category: string): string {
  return categoryIcons[category]?.icon ?? "📝";
}

/**
 * 获取分类标签
 * @param category 分类类型字符串
 * @returns 中文标签
 */
export function getCategoryLabel(category: string): string {
  return categoryIcons[category]?.label ?? "未知";
}

/** 所有分类列表（用于筛选器） */
export const allCategories = Object.keys(categoryIcons);
