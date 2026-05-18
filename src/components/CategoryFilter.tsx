/**
 * 分类过滤组件
 * 横向滚动的分类标签芯片，支持单选过滤
 */
import React, { useCallback, memo, useRef, useEffect } from "react";
import { categoryIcons, allCategories } from "@/utils/categoryIcons";
import { CATEGORY_COLORS } from "@/utils/constants";

/** 组件 Props */
interface CategoryFilterProps {
  /** 当前选中的分类 */
  selected: string;
  /** 分类选择回调 */
  onSelect: (category: string) => void;
}

/** 分类过滤组件 */
const CategoryFilterComponent: React.FC<CategoryFilterProps> = ({
  selected,
  onSelect,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  /** 处理分类选择 */
  const handleSelect = useCallback(
    (category: string) => {
      onSelect(category);
    },
    [onSelect]
  );

  /** 确保选中项可见 */
  useEffect(() => {
    if (!scrollRef.current) return;
    const activeChip = scrollRef.current.querySelector('[data-active="true"]');
    if (activeChip) {
      activeChip.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [selected]);

  return (
    <div
      ref={scrollRef}
      className="
        flex items-center gap-2 overflow-x-auto
        scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent
        pb-1 -mx-1 px-1
      "
      style={{ scrollbarWidth: "thin" }}
    >
      {/* 全部标签 */}
      <button
        onClick={() => handleSelect("all")}
        data-active={selected === "all"}
        className={`
          flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5
          rounded-full text-xs font-medium
          transition-all duration-200 ease-out
          ${
            selected === "all"
              ? "bg-accent text-white shadow-md shadow-accent/30"
              : "bg-glass-light text-white/50 hover:text-white/70 hover:bg-glass-medium border border-glass-border"
          }
        `}
      >
        <span className="text-sm">📋</span>
        <span>全部</span>
      </button>

      {/* 各分类标签 */}
      {allCategories.map((category) => {
        const info = categoryIcons[category];
        const isActive = selected === category;

        return (
          <button
            key={category}
            onClick={() => handleSelect(category)}
            data-active={isActive}
            className={`
              flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5
              rounded-full text-xs font-medium
              transition-all duration-200 ease-out
              ${
                isActive
                  ? `${CATEGORY_COLORS[category]} border border-current/20 shadow-md`
                  : "bg-glass-light text-white/50 hover:text-white/70 hover:bg-glass-medium border border-glass-border"
              }
            `}
          >
            <span className="text-sm">{info.icon}</span>
            <span>{info.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export const CategoryFilter = memo(CategoryFilterComponent);
