<p align="center">
  <h1 align="center">📋 ClipFlow</h1>
  <p align="center">
    <strong>Cross-Platform Smart Clipboard Manager Desktop App</strong>
  </p>
  <p align="center">
    <a href="#-project-introduction">English</a> ·
    <a href="README_zh-CN.md">简体中文</a> ·
    <a href="README_zh-TW.md">繁體中文</a>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-blue" alt="Platform">
    <img src="https://img.shields.io/badge/Tech-Tauri%20v2%20%2B%20React%2018%20%2B%20Rust-orange" alt="Tech Stack">
    <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
    <img src="https://img.shields.io/badge/Version-1.0.0-brightgreen" alt="Version">
  </p>
</p>

---

## 🎉 Project Introduction

**ClipFlow** is a modern, cross-platform smart clipboard manager built with Tauri v2, React 18, and Rust. It automatically records your clipboard history, intelligently classifies content, and provides a beautiful glassmorphism UI for quick access to everything you've copied.

### 💡 Inspiration & Differentiation

Inspired by the need for a truly cross-platform clipboard manager, ClipFlow was born from the observation that most existing tools are either platform-specific (Linux-only) or lack intelligent content classification. ClipFlow brings a **unified experience across Windows, macOS, and Linux** with features that go beyond simple copy-paste tracking.

### 🌟 Key Differentiators

- **True Cross-Platform** — Works on Windows, macOS, and Linux (unlike most clipboard managers that target only one OS)
- **Smart Content Classification** — Automatically detects URLs, emails, phone numbers, code snippets, credit cards, API keys, and more
- **Privacy-First Design** — Auto-detects and redacts sensitive content (passwords, API keys, credit card numbers)
- **Beautiful Glassmorphism UI** — Modern, translucent design with smooth animations
- **Zero Cloud Dependency** — All data stored locally in SQLite, nothing leaves your machine

---

## ✨ Core Features

| Feature | Description |
|---------|-------------|
| 📋 **Clipboard History** | Automatically records all copied text content with timestamps |
| 🧠 **Smart Classification** | 14 content categories: Text, URL, Email, Phone, Address, Code, Credit Card, API Key, Password, SSN, JSON, IP Address, Color, Unknown |
| 🔍 **Instant Search** | Real-time search with 200ms debounce and keyword highlighting |
| 📌 **Pin & Priority** | Pin important items to keep them at the top of the list |
| 🛡️ **Privacy Mode** | Auto-detects sensitive content and redacts with one-click toggle |
| 📊 **Statistics Dashboard** | Track total items, today's clips, pinned items, and sensitive content count |
| 📤 **Export & Import** | Export clipboard history as JSON and import on another device |
| ⌨️ **Keyboard Shortcuts** | Full keyboard navigation: F (search), C (copy), D (delete), P (pin), and more |
| 🎨 **Glassmorphism UI** | Beautiful dark theme with backdrop blur, smooth animations, and gradient accents |
| 🖥️ **System Tray Integration** | Runs in background with system tray icon for quick access |
| ⚡ **Global Hotkey** | Press `Ctrl+Shift+V` to instantly show/hide the clipboard window |
| 🗄️ **Local SQLite Storage** | All data stored locally with WAL mode for optimal performance |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18
- **Rust** >= 1.70
- **Platform-specific dependencies:**
  - **Windows**: Visual Studio Build Tools (C++ workload)
  - **macOS**: Xcode Command Line Tools (`xcode-select --install`)
  - **Linux**: `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/gitstq/ClipFlow.git
cd ClipFlow

# 2. Install frontend dependencies
npm install

# 3. Run in development mode
npm run tauri dev
```

### Build for Production

```bash
# Build for current platform
npm run tauri build

# The output will be in src-tauri/target/release/bundle/
```

### Linux System Dependencies (Debian/Ubuntu)

```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev
```

### Linux System Dependencies (Fedora)

```bash
sudo dnf install webkit2gtk4.1-devel gtk3-devel libappindicator-gtk3-devel librsvg2-devel
```

### Linux System Dependencies (Arch)

```bash
sudo pacman -S webkit2gtk-4.1 gtk3 libappindicator-gtk3 librsvg
```

---

## 📖 Detailed Usage Guide

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl+Shift+V` | Show/Hide ClipFlow window (global) |
| `F` | Focus search bar |
| `↑` / `↓` | Navigate clipboard items |
| `Enter` | Copy selected item to clipboard |
| `C` | Copy selected item |
| `D` | Delete selected item |
| `P` | Toggle pin on selected item |
| `Shift+P` | Toggle privacy mode |
| `,` | Open settings panel |
| `Esc` | Close dialog / Clear search |

### Content Categories

ClipFlow automatically classifies your clipboard content into 14 categories:

| Icon | Category | Detection Method |
|------|----------|-----------------|
| 📝 Text | Plain text | Default fallback |
| 🔗 URL | Web links | Regex pattern matching |
| 📧 Email | Email addresses | Standard email format |
| 📱 Phone | Phone numbers | International format detection |
| 🏠 Address | Physical addresses | Multi-line address patterns |
| 💻 Code | Code snippets | Syntax pattern scoring |
| 💳 Credit Card | Card numbers | Luhn algorithm + regex |
| 🔑 API Key | API keys | Platform-specific patterns (AWS, GitHub, GitLab, etc.) |
| 🔒 Password | Passwords | Password field patterns |
| 🪪 SSN | Social Security Numbers | US SSN format |
| 📋 JSON | JSON data | JSON structure validation |
| 🌐 IP Address | IP addresses | IPv4/IPv6 format |
| 🎨 Color | Color codes | Hex, RGB, HSL formats |
| ❓ Unknown | Unclassified | Fallback for unrecognized content |

### Privacy Mode

When privacy mode is enabled, ClipFlow automatically:

1. **Detects** sensitive content (passwords, API keys, credit cards, tokens, private keys)
2. **Redacts** the content with `***` masking in the display
3. **Prevents** sensitive items from being stored in history

### Data Export & Import

Export your clipboard history as a JSON file for backup or transfer:

1. Click the export button in the status bar
2. Save the JSON file to your preferred location
3. On another device, use the import button to restore

---

## 💡 Design Philosophy & Roadmap

### Design Decisions

- **Tauri v2 over Electron** — 10x smaller bundle size, better performance, native OS integration
- **Rust backend** — Memory safety, blazing-fast clipboard monitoring, zero-cost abstractions
- **SQLite with WAL mode** — Optimal read/write performance for frequent clipboard updates
- **Glassmorphism UI** — Modern aesthetic that feels native on all platforms
- **Regex-based classification** — No external ML dependencies, fast and deterministic

### Future Roadmap

- [ ] **Image clipboard support** — Record and preview copied images
- [ ] **Cross-device sync** — Optional encrypted sync via WebRTC or self-hosted server
- [ ] **Snippets library** — Save frequently used text templates
- [ ] **Plugin system** — Custom classification rules and actions
- [ ] **Multi-language UI** — Interface localization (i18n)
- [ ] **Auto-updates** — Built-in update mechanism
- [ ] **Custom themes** — User-configurable color schemes

---

## 📦 Build & Deployment

### Development

```bash
npm run tauri dev
```

### Production Build

```bash
# Build for current platform
npm run tauri build

# Output locations:
# Windows: src-tauri/target/release/bundle/msi/
# macOS:   src-tauri/target/release/bundle/dmg/
# Linux:   src-tauri/target/release/bundle/deb/ or .rpm/ or .AppImage
```

### Compatible Environments

| Platform | Minimum Version | Status |
|----------|----------------|--------|
| Windows 10+ | Build 19041+ | ✅ Supported |
| macOS 11+ | Big Sur+ | ✅ Supported |
| Ubuntu 22.04+ | GTK 3.x | ✅ Supported |
| Fedora 38+ | GTK 3.x | ✅ Supported |
| Arch Linux | Rolling | ✅ Supported |

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Quick Contribution Steps

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit with [Conventional Commits](https://www.conventionalcommits.org/)
4. Push and open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/gitstq">gitstq</a>
</p>
