pub mod policy;

use std::error::Error;
use tao::{
    event::{Event, WindowEvent},
    event_loop::{ControlFlow, EventLoopBuilder},
    window::{Window, WindowBuilder},
};
#[cfg(not(target_os = "android"))]
use tao::dpi::LogicalSize;
use wry::{
    NewWindowResponse, PermissionKind, PermissionResponse, WebContext, WebView, WebViewBuilder,
};

/// Music Player UI overlay injected into Spotify Web.
pub const PLAYER_UI_SCRIPT: &str = include_str!("player_ui.js");

enum UserEvent {
    Navigate(String),
    TitleChanged(String),
}

struct BrowserRuntime {
    // Keep drop order explicit: webview first, then host window and web context.
    webview: WebView,
    window: Window,
    _web_context: Option<WebContext>,
}

#[cfg(not(target_os = "android"))]
fn prepare_web_context() -> WebContext {
    let data_dir = policy::profile_data_dir().and_then(|dir| match std::fs::create_dir_all(&dir) {
        Ok(()) => Some(dir),
        Err(err) => {
            eprintln!("Failed to create browser profile directory {}: {err}", dir.display());
            None
        }
    });

    WebContext::new(data_dir)
}

#[cfg(target_os = "android")]
#[no_mangle]
pub extern "C" fn init_android() {
    tao::android_binding!(
        com_spotifybrowser,
        app,
        Rust,
        wry::android_setup,
        _start_app
    );
    wry::android_binding!(com_spotifybrowser, app);
}

#[cfg(target_os = "android")]
fn _start_app() {
    if let Err(err) = run_app() {
        eprintln!("Spotify Browser error: {err}");
    }
}

/// Launches the domain-locked Spotify WebView browser with Music Player UI injected.
pub fn run_app() -> Result<(), Box<dyn Error>> {
    let event_loop = EventLoopBuilder::<UserEvent>::with_user_event().build();
    let nav_proxy = event_loop.create_proxy();
    let title_proxy = event_loop.create_proxy();

    #[cfg_attr(target_os = "android", allow(unused_mut))]
    let mut window_builder = WindowBuilder::new().with_title(policy::DEFAULT_WINDOW_TITLE);
    #[cfg(not(target_os = "android"))]
    {
        window_builder = window_builder
            .with_inner_size(LogicalSize::new(1280.0, 820.0))
            .with_min_inner_size(LogicalSize::new(760.0, 540.0));
    }
    let window = window_builder.build(&event_loop)?;

    #[cfg(not(target_os = "android"))]
    let mut web_context = Some(prepare_web_context());
    #[cfg(target_os = "android")]
    let mut web_context: Option<WebContext> = None;

    #[cfg_attr(target_os = "android", allow(unused_mut))]
    let mut builder = match web_context.as_mut() {
        Some(ctx) => WebViewBuilder::new_with_web_context(ctx),
        None => WebViewBuilder::new(),
    };

    #[cfg(not(target_os = "android"))]
    {
        builder = builder
            .with_hotkeys_zoom(true)
            .with_back_forward_navigation_gestures(true);
    }

    let webview = builder
        .with_url(policy::HOME_URL)
        .with_background_color((0, 0, 0, 255))
        .with_autoplay(true)
        .with_initialization_script(PLAYER_UI_SCRIPT)
        .with_navigation_handler(|url| {
            let allowed = policy::is_allowed_spotify_navigation(&url);
            if !allowed && cfg!(debug_assertions) {
                eprintln!("[blocked navigation] {url}");
            }
            allowed
        })
        .with_new_window_req_handler(move |url, _features| {
            if policy::is_allowed_spotify_navigation(&url) {
                let _ = nav_proxy.send_event(UserEvent::Navigate(url));
            } else if cfg!(debug_assertions) {
                eprintln!("[blocked popup] {url}");
            }
            // Keep all browsing inside the single domain-locked window.
            NewWindowResponse::Deny
        })
        .with_document_title_changed_handler(move |title| {
            let _ = title_proxy.send_event(UserEvent::TitleChanged(title));
        })
        .with_permission_handler(|kind| match kind {
            // Allow EME protected media DRM and autoplay so Spotify playback works in WebView.
            PermissionKind::MediaKeySystemAccess | PermissionKind::Autoplay => {
                PermissionResponse::Allow
            }
            _ => PermissionResponse::Default,
        })
        .build(&window)?;

    let runtime = BrowserRuntime {
        webview,
        window,
        _web_context: web_context,
    };

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;

        match event {
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => {
                *control_flow = ControlFlow::Exit;
            }
            Event::UserEvent(UserEvent::Navigate(url)) => {
                if policy::is_allowed_spotify_navigation(&url) {
                    let _ = runtime.webview.load_url(&url);
                }
            }
            Event::UserEvent(UserEvent::TitleChanged(title)) => {
                runtime
                    .window
                    .set_title(&policy::format_window_title(&title));
            }
            _ => {}
        }
    });
}
