/**
 * 设置面板组件
 * 滑出式设置面板，提供应用信息展示
 * 注意：后端没有 get_settings/save_settings 命令，
 * 隐私模式通过 toggle_privacy_mode/get_privacy_mode 控制
 */
import React, { memo } from "react";

/** 组件 Props */
interface SettingsPanelProps {
  /** 是否显示 */
  isOpen: boolean;
  /** 关闭回调 */
  onClose: () => void;
}

/** 设置面板组件 */
const SettingsPanelComponent: React.FC<SettingsPanelProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-fade-in">
      {/* 遮罩层 */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 设置面板 */}
      <div className="
        relative w-[320px] h-full
        bg-surface-raised/95 backdrop-blur-xl
        border-l border-glass-border
        shadow-2xl shadow-black/40
        animate-slide-down
        overflow-y-auto
      ">
        {/* 头部 */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-surface-raised/80 backdrop-blur-md border-b border-glass-border">
          <h2 className="text-sm font-semibold text-white/90">设置</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 设置项列表 */}
        <div className="px-5 py-2 divide-y divide-glass-border">
          {/* 说明信息 */}
          <div className="py-4">
            <div className="text-sm text-white/80 mb-2">隐私模式</div>
            <div className="text-[11px] text-white/30 leading-relaxed">
              隐私模式可通过标题栏的隐私开关进行切换。启用后将自动隐藏敏感内容。
            </div>
          </div>

          {/* 快捷键说明 */}
          <div className="py-4">
            <div className="text-sm text-white/80 mb-2">快捷键</div>
            <div className="space-y-2 text-[11px] text-white/30">
              <div className="flex justify-between">
                <span>聚焦搜索</span>
                <span className="text-white/50 font-mono">F</span>
              </div>
              <div className="flex justify-between">
                <span>复制选中项</span>
                <span className="text-white/50 font-mono">C</span>
              </div>
              <div className="flex justify-between">
                <span>删除选中项</span>
                <span className="text-white/50 font-mono">D</span>
              </div>
              <div className="flex justify-between">
                <span>切换置顶</span>
                <span className="text-white/50 font-mono">P</span>
              </div>
              <div className="flex justify-between">
                <span>切换隐私模式</span>
                <span className="text-white/50 font-mono">Shift+P</span>
              </div>
              <div className="flex justify-between">
                <span>打开设置</span>
                <span className="text-white/50 font-mono">,</span>
              </div>
              <div className="flex justify-between">
                <span>关闭/取消</span>
                <span className="text-white/50 font-mono">Esc</span>
              </div>
            </div>
          </div>

          {/* 关于 */}
          <div className="py-4">
            <div className="text-center">
              <div className="text-lg font-bold bg-gradient-to-r from-accent to-purple-400 bg-clip-text text-transparent">
                ClipFlow
              </div>
              <div className="text-[10px] text-white/20 mt-1">
                v1.0.0 | 智能剪贴板管理器
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SettingsPanel = memo(SettingsPanelComponent);
