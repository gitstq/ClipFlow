/**
 * 剪贴板条目组件
 * 单个剪贴板项的卡片展示，支持置顶、敏感标记、复制、删除操作
 */
import React, { memo, useCallback } from "react";
import type { ClipboardItem as ClipboardItemType } from "@/types";
import { getCategoryIcon, getCategoryLabel } from "@/utils/categoryIcons";
import { formatRelativeTime, formatContentLength, maskText, highlightSearch } from "@/utils/formatters";
import { CATEGORY_COLORS } from "@/utils/constants";

/** 组件 Props */
interface ClipboardItemProps {
  /** 剪贴板项数据 */
  item: ClipboardItemType;
  /** 是否选中 */
  isSelected: boolean;
  /** 是否为隐私模式 */
  privacyMode: boolean;
  /** 搜索关键词（用于高亮） */
  searchQuery: string;
  /** 是否启用搜索高亮 */
  searchHighlight: boolean;
  /** 点击选中回调 */
  onSelect: (id: string) => void;
  /** 双击复制回调 */
  onCopy: (item: ClipboardItemType) => void;
  /** 切换置顶回调 */
  onTogglePin: (id: string) => void;
  /** 删除回调 */
  onDelete: (id: string) => void;
}

/** 剪贴板条目组件 */
const ClipboardItemComponent: React.FC<ClipboardItemProps> = ({
  item,
  isSelected,
  privacyMode,
  searchQuery,
  searchHighlight,
  onSelect,
  onCopy,
  onTogglePin,
  onDelete,
}) => {
  /** 处理点击选中 */
  const handleClick = useCallback(() => {
    onSelect(item.id);
  }, [item.id, onSelect]);

  /** 处理双击复制 */
  const handleDoubleClick = useCallback(() => {
    onCopy(item);
  }, [item, onCopy]);

  /** 阻止操作按钮的点击冒泡 */
  const stopPropagation = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  /** 处理置顶 */
  const handlePin = useCallback(
    (e: React.MouseEvent) => {
      stopPropagation(e);
      onTogglePin(item.id);
    },
    [item.id, onTogglePin, stopPropagation]
  );

  /** 处理复制 */
  const handleCopy = useCallback(
    (e: React.MouseEvent) => {
      stopPropagation(e);
      onCopy(item);
    },
    [item, onCopy, stopPropagation]
  );

  /** 处理删除 */
  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      stopPropagation(e);
      onDelete(item.id);
    },
    [item.id, onDelete, stopPropagation]
  );

  /** 获取显示内容 */
  const displayContent = privacyMode
    ? maskText(item.content)
    : item.content;

  /** 获取预览文本（支持搜索高亮） */
  const previewText =
    searchHighlight && searchQuery
      ? highlightSearch(displayContent, searchQuery)
      : displayContent;

  /** 分类颜色 */
  const categoryColorClass = CATEGORY_COLORS[item.category] ?? "bg-gray-500/20 text-gray-300";

  return (
    <div
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      className={`
        group relative rounded-xl p-3 cursor-pointer
        transition-all duration-200 ease-out
        animate-fade-in
        ${
          isSelected
            ? "bg-accent/20 border border-accent/40 shadow-lg shadow-accent/10"
            : "bg-glass-light border border-glass-border hover:bg-glass-medium hover:border-accent/20"
        }
      `}
    >
      {/* 置顶指示条 */}
      {item.is_pinned && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-accent rounded-r-full" />
      )}

      {/* 头部：分类标签 + 时间 + 操作按钮 */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          {/* 分类标签 */}
          <span
            className={`
              inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
              ${categoryColorClass}
            `}
          >
            <span className="text-sm">{getCategoryIcon(item.category)}</span>
            <span>{getCategoryLabel(item.category)}</span>
          </span>

          {/* 置顶标记 */}
          {item.is_pinned && (
            <span className="text-xs text-accent-light flex items-center gap-0.5">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.828 3.828a.75.75 0 011.344 0l.828 1.656a.75.75 0 00.565.41l1.828.266a.75.75 0 01.416 1.28l-1.324 1.29a.75.75 0 00-.216.664l.312 1.824a.75.75 0 01-1.088.79l-1.636-.86a.75.75 0 00-.698 0l-1.636.86a.75.75 0 01-1.088-.79l.312-1.824a.75.75 0 00-.216-.664l-1.324-1.29a.75.75 0 01.416-1.28l1.828-.266a.75.75 0 00.565-.41l.828-1.656z" />
              </svg>
              已置顶
            </span>
          )}

          {/* 敏感内容标记 */}
          {item.is_sensitive && (
            <span className="text-xs text-red-400/80 flex items-center gap-0.5">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              敏感
            </span>
          )}
        </div>

        {/* 时间 */}
        <span className="text-xs text-white/40">
          {formatRelativeTime(item.created_at)}
        </span>
      </div>

      {/* 内容预览 */}
      <div
        className="text-sm text-white/80 leading-relaxed break-all line-clamp-2 min-h-[2.5rem]"
        dangerouslySetInnerHTML={{ __html: previewText }}
      />

      {/* 底部：内容长度 + 操作按钮 */}
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-3 text-xs text-white/30">
          <span>{formatContentLength(item.content_length)}</span>
        </div>

        {/* 操作按钮组 - hover 时显示 */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {/* 置顶按钮 */}
          <button
            onClick={handlePin}
            className={`
              p-1.5 rounded-lg transition-colors duration-150
              ${item.is_pinned
                ? "text-accent hover:text-accent-light"
                : "text-white/40 hover:text-white/70 hover:bg-white/5"
              }
            `}
            title={item.is_pinned ? "取消置顶" : "置顶"}
          >
            <svg className="w-3.5 h-3.5" fill={item.is_pinned ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </button>

          {/* 复制按钮 */}
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors duration-150"
            title="复制"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>

          {/* 删除按钮 */}
          <button
            onClick={handleDelete}
            className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors duration-150"
            title="删除"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

/** 使用 memo 优化渲染性能 */
export const ClipboardItem = memo(ClipboardItemComponent);
