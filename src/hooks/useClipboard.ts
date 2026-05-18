/**
 * 剪贴板操作自定义 Hook
 * 通过 Tauri invoke 调用后端命令，命令名和参数签名与后端完全匹配
 */
import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type {
  ClipboardItem,
  ClipboardStats,
  CategoryInfo,
  RedactionResult,
  ClassifyResult,
} from "@/types";
import { TauriCommands } from "@/types";

/** useClipboard Hook 返回值 */
interface UseClipboardReturn {
  /** 剪贴板项列表 */
  items: ClipboardItem[];
  /** 统计信息 */
  stats: ClipboardStats;
  /** 分类列表 */
  categories: CategoryInfo[];
  /** 隐私模式状态 */
  privacyMode: boolean;
  /** 加载状态 */
  loading: boolean;
  /** 错误信息 */
  error: string | null;
  /** 刷新列表 */
  refresh: () => Promise<void>;
  /** 粘贴内容到剪贴板 */
  pasteItem: (content: string) => Promise<void>;
  /** 删除条目 */
  deleteItem: (id: string) => Promise<void>;
  /** 切换置顶 */
  togglePin: (id: string) => Promise<void>;
  /** 搜索条目 */
  searchItems: (query: string, category?: string) => Promise<void>;
  /** 清空历史 */
  clearHistory: () => Promise<void>;
  /** 导出数据（返回 JSON 字符串） */
  exportData: () => Promise<string>;
  /** 导入数据（传入 JSON 字符串） */
  importData: (jsonStr: string) => Promise<number>;
  /** 切换隐私模式 */
  togglePrivacyMode: () => Promise<boolean>;
  /** 获取隐私模式状态 */
  getPrivacyMode: () => Promise<boolean>;
  /** 检测敏感内容 */
  detectSensitive: (content: string) => Promise<string[]>;
  /** 脱敏内容 */
  redactContent: (content: string) => Promise<RedactionResult>;
  /** 分类内容 */
  classifyContent: (content: string) => Promise<ClassifyResult>;
  /** 获取分类列表 */
  getCategories: () => Promise<CategoryInfo[]>;
  /** 获取统计信息 */
  getStats: () => Promise<ClipboardStats>;
}

/** 默认统计信息 */
const defaultStats: ClipboardStats = {
  total_items: 0,
  pinned_items: 0,
  sensitive_items: 0,
  today_items: 0,
  category_counts: {},
};

/**
 * 剪贴板管理 Hook
 * 封装所有与 Tauri 后端交互的逻辑
 */
export function useClipboard(): UseClipboardReturn {
  const [items, setItems] = useState<ClipboardItem[]>([]);
  const [stats, setStats] = useState<ClipboardStats>(defaultStats);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /** 加载所有数据 */
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 并行请求所有数据
      const [fetchedItems, fetchedStats, fetchedCategories, fetchedPrivacy] = await Promise.all([
        invoke<ClipboardItem[]>(TauriCommands.GET_CLIPBOARD_HISTORY, { offset: 0, limit: 500 }),
        invoke<ClipboardStats>(TauriCommands.GET_STATS),
        invoke<CategoryInfo[]>(TauriCommands.GET_CATEGORIES),
        invoke<boolean>(TauriCommands.GET_PRIVACY_MODE),
      ]);
      setItems(fetchedItems);
      setStats(fetchedStats);
      setCategories(fetchedCategories);
      setPrivacyMode(fetchedPrivacy);
    } catch (err) {
      console.error("加载数据失败:", err);
      setError(err instanceof Error ? err.message : "加载数据失败");
    } finally {
      setLoading(false);
    }
  }, []);

  /** 初始化加载 */
  useEffect(() => {
    refresh();
  }, [refresh]);

  /** 监听后端 clipboard-update 事件 */
  useEffect(() => {
    const unlisten = listen<ClipboardItem>("clipboard-update", (event) => {
      setItems((prev) => [event.payload, ...prev]);
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  /** 粘贴内容到剪贴板 */
  const pasteItem = useCallback(async (content: string) => {
    try {
      await invoke(TauriCommands.PASTE_TO_CLIPBOARD, { content });
    } catch (err) {
      console.error("粘贴失败:", err);
      setError("粘贴失败");
    }
  }, []);

  /** 删除条目 */
  const deleteItem = useCallback(async (id: string) => {
    try {
      await invoke(TauriCommands.DELETE_ITEM, { id });
      setItems((prev) => prev.filter((item) => item.id !== id));
      // 更新统计
      const fetchedStats = await invoke<ClipboardStats>(TauriCommands.GET_STATS);
      setStats(fetchedStats);
    } catch (err) {
      console.error("删除失败:", err);
      setError("删除失败");
    }
  }, []);

  /** 切换置顶 */
  const togglePin = useCallback(async (id: string) => {
    try {
      await invoke(TauriCommands.TOGGLE_PIN, { id });
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, is_pinned: !item.is_pinned } : item
        )
      );
    } catch (err) {
      console.error("切换置顶失败:", err);
      setError("切换置顶失败");
    }
  }, []);

  /** 搜索条目 - 两个独立参数 */
  const searchItems = useCallback(async (query: string, category?: string) => {
    try {
      const results = await invoke<ClipboardItem[]>(TauriCommands.SEARCH_ITEMS, {
        query,
        category: category ?? null,
      });
      setItems(results);
    } catch (err) {
      console.error("搜索失败:", err);
      setError("搜索失败");
    }
  }, []);

  /** 清空历史 */
  const clearHistory = useCallback(async () => {
    try {
      await invoke(TauriCommands.CLEAR_HISTORY);
      setItems([]);
      setStats({ total_items: 0, pinned_items: 0, sensitive_items: 0, today_items: 0, category_counts: {} });
    } catch (err) {
      console.error("清空失败:", err);
      setError("清空失败");
    }
  }, []);

  /** 导出数据 - 返回 JSON 字符串 */
  const exportData = useCallback(async (): Promise<string> => {
    try {
      const jsonStr = await invoke<string>(TauriCommands.EXPORT_DATA);
      return jsonStr;
    } catch (err) {
      console.error("导出失败:", err);
      throw new Error("导出失败");
    }
  }, []);

  /** 导入数据 - 传入 JSON 字符串 */
  const importData = useCallback(async (jsonStr: string): Promise<number> => {
    try {
      const count = await invoke<number>(TauriCommands.IMPORT_DATA, { jsonStr });
      await refresh();
      return count;
    } catch (err) {
      console.error("导入失败:", err);
      throw new Error("导入失败");
    }
  }, [refresh]);

  /** 切换隐私模式 */
  const togglePrivacyMode = useCallback(async (): Promise<boolean> => {
    try {
      const result = await invoke<boolean>(TauriCommands.TOGGLE_PRIVACY_MODE);
      setPrivacyMode(result);
      return result;
    } catch (err) {
      console.error("切换隐私模式失败:", err);
      setError("切换隐私模式失败");
      return privacyMode;
    }
  }, [privacyMode]);

  /** 获取隐私模式状态 */
  const getPrivacyMode = useCallback(async (): Promise<boolean> => {
    try {
      const result = await invoke<boolean>(TauriCommands.GET_PRIVACY_MODE);
      setPrivacyMode(result);
      return result;
    } catch (err) {
      console.error("获取隐私模式失败:", err);
      return privacyMode;
    }
  }, [privacyMode]);

  /** 检测敏感内容 */
  const detectSensitive = useCallback(async (content: string): Promise<string[]> => {
    try {
      return await invoke<string[]>(TauriCommands.DETECT_SENSITIVE, { content });
    } catch (err) {
      console.error("检测敏感内容失败:", err);
      return [];
    }
  }, []);

  /** 脱敏内容 */
  const redactContent = useCallback(async (content: string): Promise<RedactionResult> => {
    try {
      return await invoke<RedactionResult>(TauriCommands.REDACT_CONTENT, { content });
    } catch (err) {
      console.error("脱敏失败:", err);
      throw new Error("脱敏失败");
    }
  }, []);

  /** 分类内容 */
  const classifyContent = useCallback(async (content: string): Promise<ClassifyResult> => {
    try {
      return await invoke<ClassifyResult>(TauriCommands.CLASSIFY_CONTENT, { content });
    } catch (err) {
      console.error("分类失败:", err);
      throw new Error("分类失败");
    }
  }, []);

  /** 获取分类列表 */
  const getCategories = useCallback(async (): Promise<CategoryInfo[]> => {
    try {
      const result = await invoke<CategoryInfo[]>(TauriCommands.GET_CATEGORIES);
      setCategories(result);
      return result;
    } catch (err) {
      console.error("获取分类列表失败:", err);
      return [];
    }
  }, []);

  /** 获取统计信息 */
  const getStats = useCallback(async (): Promise<ClipboardStats> => {
    try {
      const result = await invoke<ClipboardStats>(TauriCommands.GET_STATS);
      setStats(result);
      return result;
    } catch (err) {
      console.error("获取统计信息失败:", err);
      return defaultStats;
    }
  }, []);

  return {
    items,
    stats,
    categories,
    privacyMode,
    loading,
    error,
    refresh,
    pasteItem,
    deleteItem,
    togglePin,
    searchItems,
    clearHistory,
    exportData,
    importData,
    togglePrivacyMode,
    getPrivacyMode,
    detectSensitive,
    redactContent,
    classifyContent,
    getCategories,
    getStats,
  };
}
