/**
 * 搜索栏组件
 * 支持实时搜索、清空、聚焦快捷键提示
 */
import React, { useRef, useEffect, useCallback, memo } from "react";

/** 组件 Props */
interface SearchBarProps {
  /** 搜索关键词 */
  value: string;
  /** 搜索输入回调 */
  onChange: (value: string) => void;
  /** 清空搜索回调 */
  onClear: () => void;
  /** 是否正在搜索 */
  isSearching: boolean;
  /** 是否自动聚焦 */
  autoFocus?: boolean;
  /** 外部控制是否聚焦 */
  shouldFocus: boolean;
  /** 聚焦后的回调（用于重置 shouldFocus） */
  onFocusHandled: () => void;
}

/** 搜索栏组件 */
const SearchBarComponent: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onClear,
  isSearching,
  autoFocus = false,
  shouldFocus,
  onFocusHandled,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  /** 自动聚焦 */
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  /** 外部触发聚焦 */
  useEffect(() => {
    if (shouldFocus && inputRef.current) {
      inputRef.current.focus();
      onFocusHandled();
    }
  }, [shouldFocus, onFocusHandled]);

  /** 处理输入 */
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(e.target.value);
    },
    [onChange]
  );

  /** 处理键盘事件 */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Escape 清空搜索并失焦
      if (e.key === "Escape") {
        onClear();
        inputRef.current?.blur();
      }
    },
    [onClear]
  );

  return (
    <div className="relative group">
      {/* 搜索图标 */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 transition-colors duration-200 group-focus-within:text-accent">
        {isSearching ? (
          /* 加载动画 */
          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        )}
      </div>

      {/* 输入框 */}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="搜索剪贴板内容..."
        className="
          w-full pl-10 pr-20 py-2.5
          bg-glass-light border border-glass-border
          rounded-xl text-sm text-white/90
          placeholder-white/30
          focus:outline-none focus:border-accent/50 focus:bg-glass-medium
          transition-all duration-200
        "
      />

      {/* 右侧操作区 */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {/* 快捷键提示 */}
        {!value && (
          <span className="text-[10px] text-white/20 px-1.5 py-0.5 rounded bg-white/5 font-mono">
            F
          </span>
        )}

        {/* 清空按钮 */}
        {value && (
          <button
            onClick={onClear}
            className="
              p-1 rounded-lg text-white/30 hover:text-white/60
              hover:bg-white/5 transition-all duration-150
              animate-scale-in
            "
            title="清空搜索"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export const SearchBar = memo(SearchBarComponent);
