/**
 * 状态栏组件
 * 底部状态栏，显示统计信息和快捷操作按钮
 */
import React, { memo, useCallback } from "react";
import type { ClipboardStats } from "@/types";

/** 组件 Props */
interface StatusBarProps {
  /** 统计信息 */
  stats: ClipboardStats;
  /** 当前过滤结果数量 */
  filteredCount: number;
  /** 是否正在搜索 */
  isSearching: boolean;
  /** 打开设置回调 */
  onOpenSettings: () => void;
  /** 打开导出/导入对话框回调 */
  onOpenExportImport: () => void;
  /** 清空所有回调 */
  onClearAll: () => void;
}

/** 状态栏组件 */
const StatusBarComponent: React.FC<StatusBarProps> = ({
  stats,
  filteredCount,
  isSearching,
  onOpenSettings,
  onOpenExportImport,
  onClearAll,
}) => {
  /** 处理清空 */
  const handleClearAll = useCallback(() => {
    onClearAll();
  }, [onClearAll]);

  return (
    <div className="
      flex items-center justify-between px-4 py-2
      bg-glass-light/50 border-t border-glass-border
      backdrop-blur-md
    ">
      {/* 左侧统计信息 */}
      <div className="flex items-center gap-3 text-[11px] text-white/40">
        {isSearching ? (
          <span>
            找到 <span className="text-accent-light font-medium">{filteredCount}</span> 条结果
          </span>
        ) : (
          <>
            <span>
              共 <span className="text-white/60 font-medium">{stats.total_items}</span> 条
            </span>
            {stats.today_items > 0 && (
              <span>
                今日 <span className="text-green-400/80 font-medium">+{stats.today_items}</span>
              </span>
            )}
            {stats.pinned_items > 0 && (
              <span>
                置顶 <span className="text-accent-light font-medium">{stats.pinned_items}</span>
              </span>
            )}
            {stats.sensitive_items > 0 && (
              <span>
                敏感 <span className="text-red-400/80 font-medium">{stats.sensitive_items}</span>
              </span>
            )}
          </>
        )}
      </div>

      {/* 右侧操作按钮 */}
      <div className="flex items-center gap-1">
        {/* 导出/导入按钮 */}
        <button
          onClick={onOpenExportImport}
          className="
            p-1.5 rounded-lg text-white/30 hover:text-white/60
            hover:bg-white/5 transition-all duration-150
          "
          title="导出/导入"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </button>

        {/* 清空按钮 */}
        <button
          onClick={handleClearAll}
          className="
            p-1.5 rounded-lg text-white/30 hover:text-red-400
            hover:bg-red-500/10 transition-all duration-150
          "
          title="清空所有"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>

        {/* 设置按钮 */}
        <button
          onClick={onOpenSettings}
          className="
            p-1.5 rounded-lg text-white/30 hover:text-white/60
            hover:bg-white/5 transition-all duration-150
          "
          title="设置"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export const StatusBar = memo(StatusBarComponent);
