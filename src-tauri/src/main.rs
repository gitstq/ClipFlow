// main.rs - ClipFlow 应用程序入口
// ClipFlow - 跨平台智能剪贴板管理器

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    clipflow::run()
}
