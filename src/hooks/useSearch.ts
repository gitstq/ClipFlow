/**
 * 搜索 Hook
 * 支持防抖和实时过滤
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { SEARCH_DEBOUNCE_MS } from "@/utils/constants";

/** 搜索过滤条件 */
export interface SearchFilter {
  /** 搜索关键词 */
  query: string;
  /** 分类过滤（字符串类型，与后端一致） */
  category: string;
}

/** useSearch Hook 返回值 */
interface UseSearchReturn {
  /** 搜索关键词 */
  query: string;
  /** 当前选中的分类 */
  category: string;
  /** 是否正在搜索（防抖期间） */
  isSearching: boolean;
  /** 设置搜索关键词 */
  setQuery: (q: string) => void;
  /** 设置分类 */
  setCategory: (c: string) => void;
  /** 重置所有过滤条件 */
  resetFilters: () => void;
  /** 获取当前过滤条件 */
  getFilter: () => SearchFilter;
  /** 清空搜索 */
  clearSearch: () => void;
}

/**
 * 搜索 Hook
 * 提供带防抖的搜索功能和分类过滤
 */
export function useSearch(onSearch?: (filter: SearchFilter) => void): UseSearchReturn {
  const [query, setQueryState] = useState("");
  const [category, setCategory] = useState("all");
  const [isSearching, setIsSearching] = useState(false);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;

  /** 获取当前过滤条件 */
  const getFilter = useCallback((): SearchFilter => {
    return { query, category };
  }, [query, category]);

  /** 执行搜索（带防抖） */
  const performSearch = useCallback(() => {
    setIsSearching(false);
    if (onSearchRef.current) {
      onSearchRef.current(getFilter());
    }
  }, [getFilter]);

  /** 设置搜索关键词（带防抖） */
  const setQuery = useCallback(
    (q: string) => {
      setQueryState(q);
      setIsSearching(true);

      // 清除之前的定时器
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      // 设置新的防抖定时器
      debounceTimer.current = setTimeout(() => {
        performSearch();
      }, SEARCH_DEBOUNCE_MS);
    },
    [performSearch]
  );

  /** 设置分类 */
  const handleSetCategory = useCallback(
    (c: string) => {
      setCategory(c);
      // 分类切换立即触发搜索
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      // 使用 setTimeout 确保状态已更新
      setTimeout(() => {
        if (onSearchRef.current) {
          onSearchRef.current({ query, category: c });
        }
      }, 0);
    },
    [query]
  );

  /** 重置所有过滤条件 */
  const resetFilters = useCallback(() => {
    setQueryState("");
    setCategory("all");
    setIsSearching(false);

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    setTimeout(() => {
      if (onSearchRef.current) {
        onSearchRef.current({
          query: "",
          category: "all",
        });
      }
    }, 0);
  }, []);

  /** 清空搜索 */
  const clearSearch = useCallback(() => {
    setQuery("");
    setIsSearching(false);
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    setTimeout(() => {
      if (onSearchRef.current) {
        onSearchRef.current({ query: "", category });
      }
    }, 0);
  }, [category]);

  /** 组件卸载时清理定时器 */
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return {
    query,
    category,
    isSearching,
    setQuery,
    setCategory: handleSetCategory,
    resetFilters,
    getFilter,
    clearSearch,
  };
}
