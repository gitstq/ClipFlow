/**
 * 剪贴板列表组件
 * 主列表视图，展示所有剪贴板条目，支持排序和滚动
 */
import React, { memo, useCallback, useRef, useEffect } from "react";
import type { ClipboardItem as ClipboardItemType } from "@/types";
import { ClipboardItem } from "./ClipboardItem";
import { EmptyState } from "./EmptyState";

/** 组件 Props */
interface ClipboardListProps {
  /** 剪贴板项列表 */
  items: ClipboardItemType[];
  /** 选中的条目 ID */
  selectedId: string | null;
  /** 是否为隐私模式 */
  privacyMode: boolean;
  /** 搜索关键词 */
  searchQuery: string;
  /** 是否启用搜索高亮 */
  searchHighlight: boolean;
  /** 是否正在搜索 */
  isSearching: boolean;
  /** 选中回调 */
  onSelect: (id: string) => void;
  /** 复制回调 */
  onCopy: (item: ClipboardItemType) => void;
  /** 切换置顶回调 */
  onTogglePin: (id: string) => void;
  /** 删除回调 */
  onDelete: (id: string) => void;
}

/** 剪贴板列表组件 */
const ClipboardListComponent: React.FC<ClipboardListProps> = ({
  items,
  selectedId,
  privacyMode,
  searchQuery,
  searchHighlight,
  isSearching,
  onSelect,
  onCopy,
  onTogglePin,
  onDelete,
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLDivElement>(null);

  /** 排序：置顶优先，然后按时间倒序 */
  const sortedItems = React.useMemo(() => {
    return [...items].sort((a, b) => {
      // 置顶的排在前面
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      // 相同置顶状态按时间倒序
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [items]);

  /** 选中项滚动到可见区域 */
  useEffect(() => {
    if (selectedRef.current && listRef.current) {
      selectedRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedId]);

  /** 处理选中 */
  const handleSelect = useCallback(
    (id: string) => {
      onSelect(id);
    },
    [onSelect]
  );

  /** 处理复制 */
  const handleCopy = useCallback(
    (item: ClipboardItemType) => {
      onCopy(item);
    },
    [onCopy]
  );

  /** 处理置顶 */
  const handleTogglePin = useCallback(
    (id: string) => {
      onTogglePin(id);
    },
    [onTogglePin]
  );

  /** 处理删除 */
  const handleDelete = useCallback(
    (id: string) => {
      onDelete(id);
    },
    [onDelete]
  );

  // 空状态
  if (sortedItems.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto">
        <EmptyState
          isSearching={isSearching}
          searchQuery={searchQuery}
        />
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      className="
        flex-1 overflow-y-auto px-3 py-2 space-y-2
        scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent
      "
      style={{ scrollbarWidth: "thin" }}
    >
      {sortedItems.map((item) => (
        <div
          key={item.id}
          ref={item.id === selectedId ? selectedRef : undefined}
        >
          <ClipboardItem
            item={item}
            isSelected={item.id === selectedId}
            privacyMode={privacyMode}
            searchQuery={searchQuery}
            searchHighlight={searchHighlight}
            onSelect={handleSelect}
            onCopy={handleCopy}
            onTogglePin={handleTogglePin}
            onDelete={handleDelete}
          />
        </div>
      ))}
    </div>
  );
};

export const ClipboardList = memo(ClipboardListComponent);
