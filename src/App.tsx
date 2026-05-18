/**
 * ClipFlow 主应用组件
 * 整合所有子组件，管理全局状态和交互逻辑
 */
import React, { useState, useCallback } from "react";
import { useClipboard } from "@/hooks/useClipboard";
import { useSearch } from "@/hooks/useSearch";
import { useKeyboard } from "@/hooks/useKeyboard";
import { SearchBar } from "@/components/SearchBar";
import { CategoryFilter } from "@/components/CategoryFilter";
import { ClipboardList } from "@/components/ClipboardList";
import { StatusBar } from "@/components/StatusBar";
import { PrivacyToggle } from "@/components/PrivacyToggle";
import { SettingsPanel } from "@/components/SettingsPanel";
import { ExportImportDialog } from "@/components/ExportImportDialog";
import type { ClipboardItem as ClipboardItemType } from "@/types";

/** 主应用组件 */
function App() {
  // ===== 弹窗/面板状态 =====
  const [showSettings, setShowSettings] = useState(false);
  const [showExportImport, setShowExportImport] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shouldFocusSearch, setShouldFocusSearch] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // ===== 自定义 Hooks =====
  const {
    items,
    stats,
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
  } = useClipboard();

  const {
    query,
    category,
    isSearching,
    setQuery,
    setCategory,
    clearSearch,
  } = useSearch((filter) => {
    // searchItems 接收两个独立参数 (query, category?)
    const cat = filter.category === "all" ? undefined : filter.category;
    searchItems(filter.query, cat);
  });

  // ===== 事件处理 =====

  /** 处理条目选中 */
  const handleSelect = useCallback((id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  }, []);

  /** 处理复制（粘贴到剪贴板） */
  const handleCopy = useCallback(
    async (item: ClipboardItemType) => {
      await pasteItem(item.content);
    },
    [pasteItem]
  );

  /** 处理删除 */
  const handleDelete = useCallback(
    async (id: string) => {
      await deleteItem(id);
      if (selectedId === id) {
        setSelectedId(null);
      }
    },
    [deleteItem, selectedId]
  );

  /** 处理清空所有 */
  const handleClearAll = useCallback(() => {
    if (items.length === 0) return;
    setShowClearConfirm(true);
  }, [items.length]);

  /** 确认清空 */
  const confirmClearAll = useCallback(async () => {
    await clearHistory();
    setSelectedId(null);
    setShowClearConfirm(false);
  }, [clearHistory]);

  /** 处理键盘导航 - 向上 */
  const handleNavUp = useCallback(() => {
    if (items.length === 0) return;
    setSelectedId((prev) => {
      if (!prev) return items[0].id;
      const currentIndex = items.findIndex((item) => item.id === prev);
      if (currentIndex <= 0) return items[0].id;
      return items[currentIndex - 1].id;
    });
  }, [items]);

  /** 处理键盘导航 - 向下 */
  const handleNavDown = useCallback(() => {
    if (items.length === 0) return;
    setSelectedId((prev) => {
      if (!prev) return items[0].id;
      const currentIndex = items.findIndex((item) => item.id === prev);
      if (currentIndex >= items.length - 1) return items[items.length - 1].id;
      return items[currentIndex + 1].id;
    });
  }, [items]);

  /** 处理回车确认（复制选中项） */
  const handleEnter = useCallback(() => {
    if (selectedId) {
      const item = items.find((i) => i.id === selectedId);
      if (item) {
        pasteItem(item.content);
      }
    }
  }, [selectedId, items, pasteItem]);

  /** 处理聚焦搜索框 */
  const handleFocusSearch = useCallback(() => {
    setShouldFocusSearch(true);
  }, []);

  /** 聚焦搜索框完成回调 */
  const handleFocusHandled = useCallback(() => {
    setShouldFocusSearch(false);
  }, []);

  /** 处理 Escape */
  const handleEscape = useCallback(() => {
    if (showSettings) {
      setShowSettings(false);
    } else if (showExportImport) {
      setShowExportImport(false);
    } else if (showClearConfirm) {
      setShowClearConfirm(false);
    } else if (selectedId) {
      setSelectedId(null);
    } else if (query) {
      clearSearch();
    }
  }, [showSettings, showExportImport, showClearConfirm, selectedId, query, clearSearch]);

  /** 处理隐私模式切换 */
  const handlePrivacyToggle = useCallback(
    (_enabled: boolean) => {
      togglePrivacyMode();
    },
    [togglePrivacyMode]
  );

  // ===== 键盘快捷键 =====
  useKeyboard(
    {
      onSearch: handleFocusSearch,
      onCopy: () => {
        if (selectedId) handleEnter();
      },
      onDelete: () => {
        if (selectedId) handleDelete(selectedId);
      },
      onPin: () => {
        if (selectedId) togglePin(selectedId);
      },
      onPrivacy: () => {
        togglePrivacyMode();
      },
      onSettings: () => setShowSettings(true),
      onEscape: handleEscape,
      onNavUp: handleNavUp,
      onNavDown: handleNavDown,
      onEnter: handleEnter,
    },
    !showSettings && !showExportImport && !showClearConfirm
  );

  // ===== 渲染 =====
  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden">
      {/* 背景装饰 */}
      <div className="fixed inset-0 pointer-events-none">
        {/* 顶部渐变光晕 */}
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/5 rounded-full blur-3xl" />
        {/* 底部渐变光晕 */}
        <div className="absolute -bottom-20 -left-10 w-50 h-50 bg-blue-500/3 rounded-full blur-3xl" />
      </div>

      {/* 顶部标题栏 */}
      <header className="relative z-10 flex items-center justify-between px-4 py-3">
        {/* Logo 和标题 */}
        <div className="flex items-center gap-2.5">
          {/* Logo 图标 */}
          <div className="relative w-8 h-8 flex items-center justify-center rounded-xl bg-accent/15 border border-accent/20">
            <svg className="w-4.5 h-4.5 text-accent-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            {/* Logo 光晕 */}
            <div className="absolute inset-0 bg-accent/10 rounded-xl blur-md" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-gradient">ClipFlow</h1>
            <p className="text-[10px] text-white/20 -mt-0.5">智能剪贴板管理器</p>
          </div>
        </div>

        {/* 右侧操作 */}
        <PrivacyToggle
          enabled={privacyMode}
          onToggle={handlePrivacyToggle}
        />
      </header>

      {/* 搜索栏 */}
      <div className="relative z-10 px-4 pb-2">
        <SearchBar
          value={query}
          onChange={setQuery}
          onClear={clearSearch}
          isSearching={isSearching}
          shouldFocus={shouldFocusSearch}
          onFocusHandled={handleFocusHandled}
        />
      </div>

      {/* 分类过滤 */}
      <div className="relative z-10 px-4 pb-2">
        <CategoryFilter
          selected={category}
          onSelect={setCategory}
        />
      </div>

      {/* 剪贴板列表 */}
      <div className="relative z-10 flex-1 min-h-0">
        {loading ? (
          /* 加载状态 */
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-3 animate-fade-in">
              <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              <span className="text-xs text-white/30">加载中...</span>
            </div>
          </div>
        ) : (
          <ClipboardList
            items={items}
            selectedId={selectedId}
            privacyMode={privacyMode}
            searchQuery={query}
            searchHighlight={true}
            isSearching={isSearching || query.length > 0}
            onSelect={handleSelect}
            onCopy={handleCopy}
            onTogglePin={togglePin}
            onDelete={handleDelete}
          />
        )}
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="absolute top-16 left-4 right-4 z-20 animate-slide-down">
          <div className="px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/20 text-xs text-red-400 text-center">
            {error}
          </div>
        </div>
      )}

      {/* 状态栏 */}
      <StatusBar
        stats={stats}
        filteredCount={items.length}
        isSearching={isSearching || query.length > 0}
        onOpenSettings={() => setShowSettings(true)}
        onOpenExportImport={() => setShowExportImport(true)}
        onClearAll={handleClearAll}
      />

      {/* 设置面板 */}
      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {/* 导出/导入对话框 */}
      <ExportImportDialog
        isOpen={showExportImport}
        onClose={() => setShowExportImport(false)}
        onExport={exportData}
        onImport={importData}
      />

      {/* 清空确认对话框 */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowClearConfirm(false)}
          />
          <div className="relative w-[280px] bg-surface-raised/95 backdrop-blur-xl border border-glass-border rounded-2xl shadow-2xl shadow-black/40 p-5 animate-scale-in">
            <div className="text-center mb-4">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-white/90">确认清空</h3>
              <p className="text-xs text-white/40 mt-1">此操作将删除所有剪贴板记录，且无法恢复。</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="
                  flex-1 py-2 rounded-xl text-xs font-medium
                  bg-glass-light text-white/60 border border-glass-border
                  hover:bg-glass-medium transition-colors duration-200
                "
              >
                取消
              </button>
              <button
                onClick={confirmClearAll}
                className="
                  flex-1 py-2 rounded-xl text-xs font-medium
                  bg-red-500/80 hover:bg-red-500
                  text-white transition-colors duration-200
                  shadow-lg shadow-red-500/20
                "
              >
                确认清空
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
