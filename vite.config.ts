import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// https://vitejs.dev/config/
export default defineConfig(async () => ({
  plugins: [react()],

  // Vite 选项
  clearScreen: false,

  // Tauri 开发服务器端口
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      // 告知 vite 忽略监听 `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },

  // 环境变量前缀
  envPrefix: [
    "VITE_",
    "TAURI_ENV_*",
  ],

  build: {
    // Tauri 在 Windows 上使用 Chromium，在 macOS/Linux 上使用 WebKit
    target: process.env.TAURI_ENV_PLATFORM === "windows" ? "chrome105" : "safari13",
    // 开发阶段不进行 minify 以加快构建速度
    minify: !process.env.TAURI_ENV_DEBUG ? "esbuild" : false,
    // 为调试生成 sourcemap
    sourcemap: !!process.env.TAURI_ENV_DEBUG,
  },

  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
}));
