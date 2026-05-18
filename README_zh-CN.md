<p align="center">
  <h1 align="center">📋 ClipFlow</h1>
  <p align="center">
    <strong>跨平台智能剪贴板管理桌面应用</strong>
  </p>
  <p align="center">
    <a href="README.md">English</a> ·
    简体中文 ·
    <a href="README_zh-TW.md">繁體中文</a>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/平台-Windows%20%7C%20macOS%20%7C%20Linux-blue" alt="Platform">
    <img src="https://img.shields.io/badge/技术栈-Tauri%20v2%20%2B%20React%2018%20%2B%20Rust-orange" alt="Tech Stack">
    <img src="https://img.shields.io/badge/许可证-MIT-green" alt="License">
    <img src="https://img.shields.io/badge/版本-1.0.0-brightgreen" alt="Version">
  </p>
</p>

---

## 🎉 项目介绍

**ClipFlow** 是一款基于 Tauri v2、React 18 和 Rust 构建的现代化跨平台智能剪贴板管理器。它能自动记录你的剪贴板历史，智能分类内容，并通过精美的毛玻璃 UI 让你快速访问所有复制过的内容。

### 💡 灵感来源与差异化亮点

ClipFlow 的诞生源于一个观察：市面上大多数剪贴板管理工具要么只支持单一平台（如仅限 Linux），要么缺乏智能内容分类能力。ClipFlow 致力于在 **Windows、macOS 和 Linux** 上提供统一的体验，并在功能上远超简单的复制粘贴记录。

### 🌟 核心差异化优势

- **真正的跨平台** — 同时支持 Windows、macOS 和 Linux（不同于大多数仅针对单一操作系统的剪贴板管理器）
- **智能内容分类** — 自动识别 URL、邮箱、电话号码、代码片段、信用卡号、API 密钥等 14 种内容类型
- **隐私优先设计** — 自动检测并脱敏敏感内容（密码、API 密钥、信用卡号），一键切换隐私模式
- **精美毛玻璃 UI** — 现代化半透明设计，流畅动画效果，渐变色彩点缀
- **零云端依赖** — 所有数据本地 SQLite 存储，绝不上传任何信息

---

## ✨ 核心特性

| 特性 | 描述 |
|------|------|
| 📋 **剪贴板历史** | 自动记录所有复制的文本内容，附带时间戳 |
| 🧠 **智能分类** | 14 种内容分类：文本、URL、邮箱、电话、地址、代码、银行卡、API 密钥、密码、身份证号、JSON、IP 地址、颜色代码、未知 |
| 🔍 **即时搜索** | 200ms 防抖实时搜索，关键词高亮显示 |
| 📌 **置顶功能** | 将重要条目置顶，始终保持在列表顶部 |
| 🛡️ **隐私模式** | 自动检测敏感内容，一键切换脱敏显示 |
| 📊 **统计面板** | 追踪总条目数、今日新增、置顶数量、敏感内容数量 |
| 📤 **导出导入** | 将剪贴板历史导出为 JSON 文件，支持跨设备迁移 |
| ⌨️ **键盘快捷键** | 完整键盘导航：F（搜索）、C（复制）、D（删除）、P（置顶）等 |
| 🎨 **毛玻璃 UI** | 精美暗色主题，背景模糊、流畅动画、渐变装饰 |
| 🖥️ **系统托盘** | 后台运行，系统托盘图标快速访问 |
| ⚡ **全局快捷键** | 按 `Ctrl+Shift+V` 即刻显示/隐藏剪贴板窗口 |
| 🗄️ **本地 SQLite 存储** | WAL 模式本地存储，性能最优 |

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18
- **Rust** >= 1.70
- **平台依赖：**
  - **Windows**：Visual Studio Build Tools（C++ 工作负载）
  - **macOS**：Xcode Command Line Tools（`xcode-select --install`）
  - **Linux**：`libwebkit2gtk-4.1-dev`、`libgtk-3-dev`、`libayatana-appindicator3-dev`、`librsvg2-dev`

### 安装步骤

```bash
# 1. 克隆仓库
git clone https://github.com/gitstq/ClipFlow.git
cd ClipFlow

# 2. 安装前端依赖
npm install

# 3. 开发模式运行
npm run tauri dev
```

### 生产构建

```bash
# 构建当前平台版本
npm run tauri build

# 输出目录：src-tauri/target/release/bundle/
```

### Linux 系统依赖安装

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

## 📖 详细使用指南

### 键盘快捷键

| 按键 | 操作 |
|------|------|
| `Ctrl+Shift+V` | 显示/隐藏 ClipFlow 窗口（全局） |
| `F` | 聚焦搜索栏 |
| `↑` / `↓` | 上下导航剪贴板条目 |
| `Enter` | 复制选中条目到剪贴板 |
| `C` | 复制选中条目 |
| `D` | 删除选中条目 |
| `P` | 切换选中条目的置顶状态 |
| `Shift+P` | 切换隐私模式 |
| `,` | 打开设置面板 |
| `Esc` | 关闭弹窗 / 清空搜索 |

### 内容分类

ClipFlow 自动将剪贴板内容分为 14 个类别：

| 图标 | 分类 | 检测方式 |
|------|------|----------|
| 📝 文本 | 纯文本 | 默认回退分类 |
| 🔗 链接 | 网页链接 | 正则表达式匹配 |
| 📧 邮箱 | 电子邮件 | 标准邮箱格式 |
| 📱 电话 | 电话号码 | 国际号码格式检测 |
| 🏠 地址 | 物理地址 | 多行地址模式 |
| 💻 代码 | 代码片段 | 语法模式评分 |
| 💳 银行卡 | 银行卡号 | Luhn 算法 + 正则 |
| 🔑 API 密钥 | API 密钥 | 平台特定模式（AWS、GitHub、GitLab 等） |
| 🔒 密码 | 密码 | 密码字段模式 |
| 🪪 身份证号 | 社保号码 | 美国社保号格式 |
| 📋 JSON | JSON 数据 | JSON 结构验证 |
| 🌐 IP 地址 | IP 地址 | IPv4/IPv6 格式 |
| 🎨 颜色 | 颜色代码 | 十六进制、RGB、HSL 格式 |
| ❓ 未知 | 未分类 | 无法识别内容的回退 |

### 隐私模式

启用隐私模式后，ClipFlow 会自动：

1. **检测**敏感内容（密码、API 密钥、信用卡号、令牌、私钥）
2. **脱敏**显示内容，用 `***` 遮罩替代
3. **阻止**敏感条目被存入历史记录

### 数据导出与导入

将剪贴板历史导出为 JSON 文件，用于备份或迁移：

1. 点击状态栏的导出按钮
2. 将 JSON 文件保存到指定位置
3. 在其他设备上使用导入按钮恢复数据

---

## 💡 设计思路与迭代规划

### 设计决策

- **选择 Tauri v2 而非 Electron** — 打包体积缩小 10 倍，性能更优，原生系统集成更好
- **Rust 后端** — 内存安全、极速剪贴板监控、零成本抽象
- **SQLite WAL 模式** — 针对频繁剪贴板更新的最优读写性能
- **毛玻璃 UI** — 现代美学，在所有平台上都有原生感
- **基于正则的分类** — 无需外部 ML 依赖，快速且确定性强

### 后续迭代计划

- [ ] **图片剪贴板支持** — 记录和预览复制的图片
- [ ] **跨设备同步** — 通过 WebRTC 或自托管服务器的可选加密同步
- [ ] **代码片段库** — 保存常用文本模板
- [ ] **插件系统** — 自定义分类规则和操作
- [ ] **多语言界面** — 界面本地化（i18n）
- [ ] **自动更新** — 内置更新机制
- [ ] **自定义主题** — 用户可配置的配色方案

---

## 📦 打包与部署指南

### 开发模式

```bash
npm run tauri dev
```

### 生产构建

```bash
# 构建当前平台版本
npm run tauri build

# 输出位置：
# Windows：src-tauri/target/release/bundle/msi/
# macOS：  src-tauri/target/release/bundle/dmg/
# Linux：  src-tauri/target/release/bundle/deb/ 或 .rpm/ 或 .AppImage
```

### 兼容环境

| 平台 | 最低版本 | 状态 |
|------|----------|------|
| Windows 10+ | Build 19041+ | ✅ 支持 |
| macOS 11+ | Big Sur+ | ✅ 支持 |
| Ubuntu 22.04+ | GTK 3.x | ✅ 支持 |
| Fedora 38+ | GTK 3.x | ✅ 支持 |
| Arch Linux | 滚动更新 | ✅ 支持 |

---

## 🤝 贡献指南

我们欢迎各种贡献！请查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详细指南。

### 快速贡献步骤

1. Fork 本仓库
2. 创建功能分支：`git checkout -b feat/your-feature`
3. 使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范提交
4. 推送并创建 Pull Request

---

## 📄 开源协议

本项目基于 **MIT 许可证** 开源 — 详见 [LICENSE](LICENSE) 文件。

---

<p align="center">
  由 <a href="https://github.com/gitstq">gitstq</a> 用 ❤️ 构建
</p>
