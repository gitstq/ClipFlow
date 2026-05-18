/**
 * 键盘快捷键 Hook
 * 监听全局键盘事件，提供快捷键支持
 */
import { useEffect, useCallback, useRef } from "react";
import { KEYBOARD_SHORTCUTS } from "@/utils/constants";

/** 快捷键回调映射 */
interface KeyboardCallbacks {
  /** 聚焦搜索框 */
  onSearch?: () => void;
  /** 复制选中项 */
  onCopy?: () => void;
  /** 删除选中项 */
  onDelete?: () => void;
  /** 切换置顶 */
  onPin?: () => void;
  /** 切换隐私模式 */
  onPrivacy?: () => void;
  /** 打开设置 */
  onSettings?: () => void;
  /** 关闭弹窗/面板 */
  onEscape?: () => void;
  /** 向上导航 */
  onNavUp?: () => void;
  /** 向下导航 */
  onNavDown?: () => void;
  /** 确认选择 */
  onEnter?: () => void;
}

/**
 * 键盘快捷键 Hook
 * @param callbacks 快捷键回调函数
 * @param enabled 是否启用快捷键（搜索框聚焦时禁用部分快捷键）
 */
export function useKeyboard(callbacks: KeyboardCallbacks, enabled: boolean = true) {
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  /** 判断是否在输入框中 */
  const isInputFocused = useCallback(() => {
    const el = document.activeElement;
    if (!el) return false;
    return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
  }, []);

  /** 处理键盘事件 */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;

      const { key, shiftKey, ctrlKey, metaKey } = e;
      const cb = callbacksRef.current;

      // Escape 始终生效
      if (key === KEYBOARD_SHORTCUTS.ESCAPE) {
        e.preventDefault();
        cb.onEscape?.();
        return;
      }

      // 如果在输入框中，只处理 Escape 和 Enter
      if (isInputFocused()) {
        if (key === KEYBOARD_SHORTCUTS.ENTER) {
          e.preventDefault();
          cb.onEnter?.();
        }
        return;
      }

      // 以下快捷键仅在非输入框时生效
      switch (key) {
        case KEYBOARD_SHORTCUTS.SEARCH:
          if (!ctrlKey && !metaKey) {
            e.preventDefault();
            cb.onSearch?.();
          }
          break;
        case KEYBOARD_SHORTCUTS.COPY:
          if (!ctrlKey && !metaKey) {
            e.preventDefault();
            cb.onCopy?.();
          }
          break;
        case KEYBOARD_SHORTCUTS.DELETE:
          if (!ctrlKey && !metaKey) {
            e.preventDefault();
            cb.onDelete?.();
          }
          break;
        case KEYBOARD_SHORTCUTS.PIN:
          if (!ctrlKey && !metaKey) {
            e.preventDefault();
            cb.onPin?.();
          }
          break;
        case "p":
          if (shiftKey && !ctrlKey && !metaKey) {
            e.preventDefault();
            cb.onPrivacy?.();
          }
          break;
        case KEYBOARD_SHORTCUTS.SETTINGS:
          if (!ctrlKey && !metaKey) {
            e.preventDefault();
            cb.onSettings?.();
          }
          break;
        case KEYBOARD_SHORTCUTS.NAV_UP:
          e.preventDefault();
          cb.onNavUp?.();
          break;
        case KEYBOARD_SHORTCUTS.NAV_DOWN:
          e.preventDefault();
          cb.onNavDown?.();
          break;
        case KEYBOARD_SHORTCUTS.ENTER:
          e.preventDefault();
          cb.onEnter?.();
          break;
      }
    },
    [enabled, isInputFocused]
  );

  /** 注册/注销键盘事件监听 */
  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);
}
