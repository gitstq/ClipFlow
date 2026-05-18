// lib.rs - ClipFlow 应用库入口
// 注册所有插件、命令和初始化逻辑

pub mod clipboard;
pub mod commands;
pub mod content_classifier;
pub mod database;
pub mod privacy;

use commands::AppState;
use database::Database;
use std::sync::Arc;

use clipboard::ClipboardManager;

/// 初始化数据库并返回应用状态
fn init_app_state() -> Result<AppState, String> {
    // 获取应用数据目录
    let app_dir = dirs::data_dir()
        .ok_or("无法获取应用数据目录")?
        .join("ClipFlow");

    // 创建数据库路径
    let db_path = app_dir.join("clipflow.db");

    log::info!("数据库路径: {:?}", db_path);

    // 初始化数据库
    let database = Arc::new(Database::open(&db_path)?);

    // 初始化剪贴板管理器
    let clipboard_manager = Arc::new(ClipboardManager::new());

    Ok(AppState {
        database,
        clipboard_manager,
    })
}

/// 构建 Tauri 应用
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // 初始化日志
    env_logger::Builder::from_env(env_logger::Env::default().default_filter_or("info"))
        .init();

    log::info!("ClipFlow 正在启动...");

    // 初始化应用状态
    let app_state = match init_app_state() {
        Ok(state) => state,
        Err(e) => {
            log::error!("初始化应用状态失败: {}", e);
            panic!("应用初始化失败: {}", e);
        }
    };

    // 启动剪贴板监控
    let db_for_monitor = Arc::clone(&app_state.database);
    let manager_for_monitor = Arc::clone(&app_state.clipboard_manager);

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .manage(app_state)
        .setup(move |app| {
            // 获取应用句柄
            let handle = app.handle().clone();

            // 注册全局快捷键 (Ctrl+Shift+V 打开/关闭窗口)
            #[cfg(desktop)]
            {
                use tauri_plugin_global_shortcut::{
                    Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState,
                };

                let show_shortcut: Shortcut =
                    Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::KeyV);

                app.handle().plugin(
                    tauri_plugin_global_shortcut::Builder::new()
                        .with_handler(move |_app, shortcut, event| {
                            if shortcut == &show_shortcut {
                                if event.state() == ShortcutState::Pressed {
                                    log::info!("全局快捷键触发: Ctrl+Shift+V");

                                    if let Some(window) = handle.get_webview_window("main") {
                                        if window.is_visible().unwrap_or(false) {
                                            let _ = window.hide();
                                        } else {
                                            let _ = window.show();
                                            let _ = window.set_focus();
                                        }
                                    }
                                }
                            }
                        })
                        .build(),
                )?;

                app.global_shortcut().register(show_shortcut)?;
            }

            // 启动剪贴板监控
            match manager_for_monitor.start_monitoring(handle, db_for_monitor) {
                Ok(_) => log::info!("剪贴板监控已启动"),
                Err(e) => log::error!("启动剪贴板监控失败: {}", e),
            }

            // 设置系统托盘
            setup_tray(app)?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // 剪贴板操作
            commands::get_clipboard_history,
            commands::capture_clipboard,
            commands::paste_to_clipboard,
            // 搜索和过滤
            commands::search_items,
            commands::get_items_by_category,
            commands::get_item_detail,
            // 条目管理
            commands::toggle_pin,
            commands::delete_item,
            commands::delete_items,
            commands::clear_history,
            commands::cleanup_old_items,
            // 数据导入导出
            commands::export_data,
            commands::import_data,
            // 隐私保护
            commands::toggle_privacy_mode,
            commands::get_privacy_mode,
            commands::detect_sensitive,
            commands::redact_content,
            // 内容分析
            commands::classify_content,
            commands::get_categories,
            // 统计信息
            commands::get_stats,
        ])
        .run(tauri::generate_context!())
        .expect("启动 ClipFlow 时发生错误");
}

/// 设置系统托盘图标和菜单
fn setup_tray(app: &tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    use tauri::menu::{MenuBuilder, MenuItemBuilder};
    use tauri::tray::TrayIconBuilder;

    let show_item = MenuItemBuilder::with_id("show", "显示窗口").build(app)?;
    let quit_item = MenuItemBuilder::with_id("quit", "退出").build(app)?;

    let menu = MenuBuilder::new(app)
        .item(&show_item)
        .separator()
        .item(&quit_item)
        .build()?;

    let _tray = TrayIconBuilder::new()
        .icon(app.default_window_icon().cloned().unwrap())
        .menu(&menu)
        .tooltip("ClipFlow - 剪贴板管理器")
        .on_menu_event(|app, event| {
            match event.id.as_ref() {
                "show" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
                "quit" => {
                    app.exit(0);
                }
                _ => {}
            }
        })
        .build(app)?;

    Ok(())
}
