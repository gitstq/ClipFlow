<p align="center">
  <h1 align="center">📋 ClipFlow</h1>
  <p align="center">
    <strong>跨平台智慧剪貼簿管理桌面應用程式</strong>
  </p>
  <p align="center">
    <a href="README.md">English</a> ·
    <a href="README_zh-CN.md">简体中文</a> ·
    繁體中文
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/平台-Windows%20%7C%20macOS%20%7C%20Linux-blue" alt="Platform">
    <img src="https://img.shields.io/badge/技術棧-Tauri%20v2%20%2B%20React%2018%20%2B%20Rust-orange" alt="Tech Stack">
    <img src="https://img.shields.io/badge/授權條款-MIT-green" alt="License">
    <img src="https://img.shields.io/badge/版本-1.0.0-brightgreen" alt="Version">
  </p>
</p>

---

## 🎉 專案介紹

**ClipFlow** 是一款基於 Tauri v2、React 18 和 Rust 建構的現代化跨平台智慧剪貼簿管理器。它能自動記錄您的剪貼簿歷史，智慧分類內容，並透過精美的毛玻璃 UI 讓您快速存取所有複製過的內容。

### 💡 靈感來源與差異化亮點

ClipFlow 的誕生源自一個觀察：市面上大多數剪貼簿管理工具要麼只支援單一平台（如僅限 Linux），要麼缺乏智慧內容分類能力。ClipFlow 致力於在 **Windows、macOS 和 Linux** 上提供統一的體驗，並在功能上遠超簡單的複製貼上記錄。

### 🌟 核心差異化優勢

- **真正的跨平台** — 同時支援 Windows、macOS 和 Linux（不同於大多數僅針對單一作業系統的剪貼簿管理器）
- **智慧內容分類** — 自動識別 URL、電子郵件、電話號碼、程式碼片段、信用卡號、API 金鑰等 14 種內容類型
- **隱私優先設計** — 自動偵測並脫敏敏感內容（密碼、API 金鑰、信用卡號），一鍵切換隱私模式
- **精美毛玻璃 UI** — 現代化半透明設計，流暢動畫效果，漸層色彩點綴
- **零雲端依賴** — 所有資料本地 SQLite 儲存，絕不上傳任何資訊

---

## ✨ 核心特性

| 特性 | 描述 |
|------|------|
| 📋 **剪貼簿歷史** | 自動記錄所有複製的文字內容，附帶時間戳 |
| 🧠 **智慧分類** | 14 種內容分類：文字、URL、電子郵件、電話、地址、程式碼、信用卡、API 金鑰、密碼、身分證字號、JSON、IP 位址、顏色代碼、未知 |
| 🔍 **即時搜尋** | 200ms 防抖即時搜尋，關鍵字高亮顯示 |
| 📌 **置頂功能** | 將重要條目置頂，始終保持在列表頂部 |
| 🛡️ **隱私模式** | 自動偵測敏感內容，一鍵切換脫敏顯示 |
| 📊 **統計面板** | 追蹤總條目數、今日新增、置頂數量、敏感內容數量 |
| 📤 **匯出匯入** | 將剪貼簿歷史匯出為 JSON 檔案，支援跨裝置遷移 |
| ⌨️ **鍵盤快捷鍵** | 完整鍵盤導航：F（搜尋）、C（複製）、D（刪除）、P（置頂）等 |
| 🎨 **毛玻璃 UI** | 精美暗色主題，背景模糊、流暢動畫、漸層裝飾 |
| 🖥️ **系統托盤** | 背景執行，系統托盤圖示快速存取 |
| ⚡ **全域快捷鍵** | 按 `Ctrl+Shift+V` 即刻顯示/隱藏剪貼簿視窗 |
| 🗄️ **本地 SQLite 儲存** | WAL 模式本地儲存，效能最優 |

---

## 🚀 快速開始

### 環境需求

- **Node.js** >= 18
- **Rust** >= 1.70
- **平台依賴：**
  - **Windows**：Visual Studio Build Tools（C++ 工作負載）
  - **macOS**：Xcode Command Line Tools（`xcode-select --install`）
  - **Linux**：`libwebkit2gtk-4.1-dev`、`libgtk-3-dev`、`libayatana-appindicator3-dev`、`librsvg2-dev`

### 安裝步驟

```bash
# 1. 複製仓库
git clone https://github.com/gitstq/ClipFlow.git
cd ClipFlow

# 2. 安裝前端依賴
npm install

# 3. 開發模式執行
npm run tauri dev
```

### 生產建構

```bash
# 建構當前平台版本
npm run tauri build

# 輸出目錄：src-tauri/target/release/bundle/
```

### Linux 系統依賴安裝

**Debian / Ubuntu：**
```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev
```

**Fedora：**
```bash
sudo dnf install webkit2gtk4.1-devel gtk3-devel libappindicator-gtk3-devel librsvg2-devel
```

**Arch Linux：**
```bash
sudo pacman -S webkit2gtk-4.1 gtk3 libappindicator-gtk3 librsvg
```

---

## 📖 詳細使用指南

### 鍵盤快捷鍵

| 按鍵 | 操作 |
|------|------|
| `Ctrl+Shift+V` | 顯示/隱藏 ClipFlow 視窗（全域） |
| `F` | 聚焦搜尋欄 |
| `↑` / `↓` | 上下導航剪貼簿條目 |
| `Enter` | 複製選中條目到剪貼簿 |
| `C` | 複製選中條目 |
| `D` | 刪除選中條目 |
| `P` | 切換選中條目的置頂狀態 |
| `Shift+P` | 切換隱私模式 |
| `,` | 開啟設定面板 |
| `Esc` | 關閉對話框 / 清空搜尋 |

### 內容分類

ClipFlow 自動將剪貼簿內容分為 14 個類別：

| 圖示 | 分類 | 偵測方式 |
|------|------|----------|
| 📝 文字 | 純文字 | 預設回退分類 |
| 🔗 連結 | 網頁連結 | 正規表達式匹配 |
| 📧 電子郵件 | 電子郵件 | 標準電子郵件格式 |
| 📱 電話 | 電話號碼 | 國際號碼格式偵測 |
| 🏠 地址 | 實體地址 | 多行地址模式 |
| 💻 程式碼 | 程式碼片段 | 語法模式評分 |
| 💳 信用卡 | 信用卡號 | Luhn 演算法 + 正規表達式 |
| 🔑 API 金鑰 | API 金鑰 | 平台特定模式（AWS、GitHub、GitLab 等） |
| 🔒 密碼 | 密碼 | 密碼欄位模式 |
| 🪪 身分證字號 | 社保號碼 | 美國社保號格式 |
| 📋 JSON | JSON 資料 | JSON 結構驗證 |
| 🌐 IP 位址 | IP 位址 | IPv4/IPv6 格式 |
| 🎨 顏色 | 顏色代碼 | 十六進位、RGB、HSL 格式 |
| ❓ 未知 | 未分類 | 無法識別內容的回退 |

### 隱私模式

啟用隱私模式後，ClipFlow 會自動：

1. **偵測**敏感內容（密碼、API 金鑰、信用卡號、令牌、私鑰）
2. **脫敏**顯示內容，用 `***` 遮罩替代
3. **阻止**敏感條目被存入歷史記錄

### 資料匯出與匯入

將剪貼簿歷史匯出為 JSON 檔案，用於備份或遷移：

1. 點擊狀態列的匯出按鈕
2. 將 JSON 檔案儲存到指定位置
3. 在其他裝置上使用匯入按鈕恢復資料

---

## 💡 設計思路與迭代規劃

### 設計決策

- **選擇 Tauri v2 而非 Electron** — 打包體積縮小 10 倍，效能更優，原生系統整合更好
- **Rust 後端** — 記憶體安全、極速剪貼簿監控、零成本抽象
- **SQLite WAL 模式** — 針對頻繁剪貼簿更新的最優讀寫效能
- **毛玻璃 UI** — 現代美學，在所有平台上都有原生感
- **基於正規表達式的分類** — 無需外部 ML 依賴，快速且確定性強

### 後續迭代計畫

- [ ] **圖片剪貼簿支援** — 記錄和預覽複製的圖片
- [ ] **跨裝置同步** — 透過 WebRTC 或自架伺服器的可選加密同步
- [ ] **程式碼片段庫** — 儲存常用文字模板
- [ ] **外掛系統** — 自訂分類規則和操作
- [ ] **多語言介面** — 介面在地化（i18n）
- [ ] **自動更新** — 內建更新機制
- [ ] **自訂主題** — 使用者可配置的配色方案

---

## 📦 打包與部署指南

### 開發模式

```bash
npm run tauri dev
```

### 生產建構

```bash
# 建構當前平台版本
npm run tauri build

# 輸出位置：
# Windows：src-tauri/target/release/bundle/msi/
# macOS：  src-tauri/target/release/bundle/dmg/
# Linux：  src-tauri/target/release/bundle/deb/ 或 .rpm/ 或 .AppImage
```

### 相容環境

| 平台 | 最低版本 | 狀態 |
|------|----------|------|
| Windows 10+ | Build 19041+ | ✅ 支援 |
| macOS 11+ | Big Sur+ | ✅ 支援 |
| Ubuntu 22.04+ | GTK 3.x | ✅ 支援 |
| Fedora 38+ | GTK 3.x | ✅ 支援 |
| Arch Linux | 滾動更新 | ✅ 支援 |

---

## 🤝 貢獻指南

我們歡迎各種貢獻！請查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解詳細指南。

### 快速貢獻步驟

1. Fork 本倉庫
2. 建立功能分支：`git checkout -b feat/your-feature`
3. 使用 [Conventional Commits](https://www.conventionalcommits.org/) 規範提交
4. 推送並建立 Pull Request

---

## 📄 開源協議

本專案基於 **MIT 授權條款** 開源 — 詳見 [LICENSE](LICENSE) 檔案。

---

<p align="center">
  由 <a href="https://github.com/gitstq">gitstq</a> 用 ❤️ 建構
</p>
