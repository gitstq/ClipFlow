/**
 * 空状态组件
 * 在没有剪贴板条目时显示的占位插图
 */
import React, { memo } from "react";

/** 组件 Props */
interface EmptyStateProps {
  /** 是否正在搜索 */
  isSearching?: boolean;
  /** 搜索关键词 */
  searchQuery?: string;
}

/** 空状态组件 */
const EmptyStateComponent: React.FC<EmptyStateProps> = ({
  isSearching = false,
  searchQuery = "",
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-fade-in">
      {/* 插图 */}
      <div className="relative mb-6">
        {/* 背景光晕 */}
        <div className="absolute inset-0 bg-accent/5 rounded-full blur-3xl scale-150" />

        {/* 剪贴板图标 */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          <svg
            className="w-16 h-16 text-white/10"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>

          {/* 浮动装饰元素 */}
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-accent/10 rounded-lg animate-bounce" style={{ animationDelay: "0.2s", animationDuration: "3s" }} />
          <div className="absolute -bottom-1 -left-3 w-4 h-4 bg-purple-500/10 rounded-full animate-bounce" style={{ animationDelay: "0.8s", animationDuration: "2.5s" }} />
          <div className="absolute top-1/2 -right-4 w-3 h-3 bg-green-500/10 rounded-md animate-bounce" style={{ animationDelay: "1.2s", animationDuration: "3.5s" }} />
        </div>
      </div>

      {/* 文字说明 */}
      {isSearching ? (
        <>
          <h3 className="text-sm font-medium text-white/50 mb-1">
            未找到匹配内容
          </h3>
          <p className="text-xs text-white/25 text-center max-w-[200px]">
            没有找到与 "{searchQuery}" 相关的剪贴板条目
          </p>
        </>
      ) : (
        <>
          <h3 className="text-sm font-medium text-white/50 mb-1">
            剪贴板为空
          </h3>
          <p className="text-xs text-white/25 text-center max-w-[200px]">
            复制任何内容后，它会自动出现在这里
          </p>
        </>
      )}

      {/* 快捷键提示 */}
      {!isSearching && (
        <div className="mt-6 flex items-center gap-4 text-[10px] text-white/15">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white/5 font-mono">Ctrl+C</kbd>
            复制
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white/5 font-mono">F</kbd>
            搜索
          </span>
        </div>
      )}
    </div>
  );
};

export const EmptyState = memo(EmptyStateComponent);
