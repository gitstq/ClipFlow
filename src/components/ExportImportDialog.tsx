/**
 * 导出/导入对话框组件
 * 支持导出剪贴板数据为 JSON 文件和从 JSON 文件导入
 * export_data 返回 JSON 字符串，import_data 接收 JSON 字符串
 */
import React, { useState, useCallback, useRef, memo } from "react";
import { APP_INFO } from "@/utils/constants";

/** 组件 Props */
interface ExportImportDialogProps {
  /** 是否显示 */
  isOpen: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 导出回调（返回 JSON 字符串） */
  onExport: () => Promise<string>;
  /** 导入回调（接收 JSON 字符串，返回导入条数） */
  onImport: (jsonStr: string) => Promise<number>;
}

/** 导出/导入对话框组件 */
const ExportImportDialogComponent: React.FC<ExportImportDialogProps> = ({
  isOpen,
  onClose,
  onExport,
  onImport,
}) => {
  const [activeTab, setActiveTab] = useState<"export" | "import">("export");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** 处理导出 */
  const handleExport = useCallback(async () => {
    setStatus("loading");
    setMessage("正在导出...");
    try {
      // export_data 返回 JSON 字符串
      const jsonStr = await onExport();
      // 创建 JSON 文件并下载
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `clipflow-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatus("success");
      setMessage("导出成功！");
    } catch {
      setStatus("error");
      setMessage("导出失败，请重试");
    }
  }, [onExport]);

  /** 处理导入 */
  const handleImport = useCallback(async () => {
    fileInputRef.current?.click();
  }, []);

  /** 处理文件选择 */
  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setStatus("loading");
      setMessage("正在导入...");
      try {
        // 读取文件内容为 JSON 字符串
        const jsonStr = await file.text();

        // 简单验证是否为有效 JSON
        JSON.parse(jsonStr);

        // import_data 接收 JSON 字符串，返回导入条数
        const count = await onImport(jsonStr);
        setStatus("success");
        setMessage(`成功导入 ${count} 条记录`);
      } catch {
        setStatus("error");
        setMessage("导入失败，请检查文件格式");
      }

      // 重置文件输入
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [onImport]
  );

  /** 关闭对话框 */
  const handleClose = useCallback(() => {
    setStatus("idle");
    setMessage("");
    setActiveTab("export");
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      {/* 遮罩层 */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* 对话框内容 */}
      <div className="
        relative w-[340px] max-h-[400px]
        bg-surface-raised/95 backdrop-blur-xl
        border border-glass-border rounded-2xl
        shadow-2xl shadow-black/40
        animate-scale-in
      ">
        {/* 头部 */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 className="text-sm font-semibold text-white/90">数据管理</h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab 切换 */}
        <div className="flex mx-5 mb-4 bg-glass-light rounded-xl p-1">
          <button
            onClick={() => { setActiveTab("export"); setStatus("idle"); setMessage(""); }}
            className={`
              flex-1 py-2 text-xs font-medium rounded-lg transition-all duration-200
              ${activeTab === "export"
                ? "bg-accent text-white shadow-md"
                : "text-white/40 hover:text-white/60"
              }
            `}
          >
            导出数据
          </button>
          <button
            onClick={() => { setActiveTab("import"); setStatus("idle"); setMessage(""); }}
            className={`
              flex-1 py-2 text-xs font-medium rounded-lg transition-all duration-200
              ${activeTab === "import"
                ? "bg-accent text-white shadow-md"
                : "text-white/40 hover:text-white/60"
              }
            `}
          >
            导入数据
          </button>
        </div>

        {/* 内容区 */}
        <div className="px-5 pb-5">
          {activeTab === "export" ? (
            <div className="space-y-3">
              <p className="text-xs text-white/40 leading-relaxed">
                将所有剪贴板记录导出为 JSON 文件，可用于备份或迁移到其他设备。
              </p>
              <p className="text-[10px] text-white/20">
                版本: {APP_INFO.version} | 格式: JSON
              </p>

              {/* 导出按钮 */}
              <button
                onClick={handleExport}
                disabled={status === "loading"}
                className="
                  w-full py-2.5 rounded-xl text-sm font-medium
                  bg-accent hover:bg-accent-dark
                  text-white transition-all duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed
                  shadow-lg shadow-accent/20
                "
              >
                {status === "loading" ? "导出中..." : "导出到文件"}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-white/40 leading-relaxed">
                从 JSON 文件导入剪贴板记录。导入的数据将与现有数据合并。
              </p>

              {/* 隐藏的文件输入 */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* 导入按钮 */}
              <button
                onClick={handleImport}
                disabled={status === "loading"}
                className="
                  w-full py-2.5 rounded-xl text-sm font-medium
                  bg-glass-medium hover:bg-glass-heavy
                  text-white/80 border border-glass-border
                  transition-all duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed
                "
              >
                {status === "loading" ? "导入中..." : "选择文件导入"}
              </button>
            </div>
          )}

          {/* 状态消息 */}
          {message && (
            <div
              className={`
                mt-3 px-3 py-2 rounded-lg text-xs text-center animate-fade-in
                ${status === "success"
                  ? "bg-green-500/10 text-green-400 border border-green-500/20"
                  : status === "error"
                    ? "bg-red-500/10 text-red-400 border border-red-500/20"
                    : "bg-accent/10 text-accent-light border border-accent/20"
                }
              `}
            >
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ExportImportDialog = memo(ExportImportDialogComponent);
