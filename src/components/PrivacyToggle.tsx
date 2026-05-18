/**
 * 隐私模式切换组件
 * 带盾牌图标的开关，启用后隐藏敏感内容
 */
import React, { memo, useCallback } from "react";

/** 组件 Props */
interface PrivacyToggleProps {
  /** 是否启用隐私模式 */
  enabled: boolean;
  /** 切换回调 */
  onToggle: (enabled: boolean) => void;
}

/** 隐私模式切换组件 */
const PrivacyToggleComponent: React.FC<PrivacyToggleProps> = ({
  enabled,
  onToggle,
}) => {
  /** 处理切换 */
  const handleToggle = useCallback(() => {
    onToggle(!enabled);
  }, [enabled, onToggle]);

  return (
    <button
      onClick={handleToggle}
      className="
        flex items-center gap-2 px-3 py-1.5
        rounded-xl transition-all duration-300 ease-out
        hover:bg-glass-light
      "
      title={enabled ? "关闭隐私模式" : "开启隐私模式"}
    >
      {/* 盾牌图标 */}
      <div
        className={`
          relative transition-all duration-300
          ${enabled ? "text-green-400" : "text-white/30"}
        `}
      >
        <svg
          className="w-4 h-4 transition-all duration-300"
          fill={enabled ? "currentColor" : "none"}
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
        {/* 启用时的光晕效果 */}
        {enabled && (
          <div className="absolute inset-0 bg-green-400/20 rounded-full blur-md animate-pulse" />
        )}
      </div>

      {/* 标签文字 */}
      <span
        className={`
          text-xs font-medium transition-colors duration-300
          ${enabled ? "text-green-400" : "text-white/30"}
        `}
      >
        {enabled ? "隐私保护中" : "隐私模式"}
      </span>

      {/* 开关指示器 */}
      <div
        className={`
          relative w-8 h-4 rounded-full
          transition-all duration-300 ease-out
          ${enabled ? "bg-green-500/40" : "bg-white/10"}
        `}
      >
        <div
          className={`
            absolute top-0.5 w-3 h-3 rounded-full
            transition-all duration-300 ease-out
            ${enabled
              ? "left-4.5 bg-green-400 shadow-md shadow-green-400/50"
              : "left-0.5 bg-white/40"
            }
          `}
        />
      </div>
    </button>
  );
};

export const PrivacyToggle = memo(PrivacyToggleComponent);
