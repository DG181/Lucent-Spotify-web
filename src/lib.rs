pub mod policy;

use std::error::Error;
#[cfg(not(target_os = "android"))]
use std::sync::OnceLock;
use tao::{
    event::{Event, WindowEvent},
    event_loop::{ControlFlow, EventLoopBuilder},
    window::{Window, WindowBuilder},
};
#[cfg(not(target_os = "android"))]
use tao::dpi::LogicalSize;
use wry::{
    NewWindowResponse, PageLoadEvent, PermissionKind, PermissionResponse, WebContext, WebView,
    WebViewBuilder,
};

/// Desktop extension bridge & `AndroidMedia` desktop parity layer.
#[cfg(not(target_os = "android"))]
pub const DESKTOP_BRIDGE_SCRIPT: &str = include_str!("desktop_bridge.js");

/// Music Player UI overlay injected into Spotify Web.
pub const PLAYER_UI_SCRIPT: &str = include_str!("player_ui.js");

/// Desktop Tidewater UI layered on top of Music Player UI (skipped on Android / mobile).
#[cfg(not(target_os = "android"))]
pub const DESKTOP_UI_SCRIPT: &str = include_str!("../extension/desktop_ui.js");

#[cfg(not(target_os = "android"))]
fn desktop_combined_script() -> &'static str {
    static BUNDLE: OnceLock<String> = OnceLock::new();
    BUNDLE.get_or_init(|| {
        format!("{DESKTOP_BRIDGE_SCRIPT}\n;\n{PLAYER_UI_SCRIPT}\n;\n{DESKTOP_UI_SCRIPT}")
    })
}

#[cfg(not(target_os = "android"))]
struct BridgeHttpRequest {
    req_id: String,
    method: String,
    url: String,
    headers: Vec<(String, String)>,
}

#[cfg(not(target_os = "android"))]
fn js_string_literal(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            '\u{2028}' => out.push_str("\\u2028"),
            '\u{2029}' => out.push_str("\\u2029"),
            c if (c as u32) < 0x20 => {
                use std::fmt::Write;
                let _ = write!(out, "\\u{:04x}", c as u32);
            }
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

#[cfg(not(target_os = "android"))]
fn parse_bridge_http_request(raw: &str) -> Option<BridgeHttpRequest> {
    let mut lines = raw.lines();
    let req_id = lines.next()?.trim().to_string();
    let method_raw = lines.next()?.trim().to_ascii_uppercase();
    let url = lines.next()?.trim().to_string();
    if req_id.is_empty() || !req_id.chars().all(|c| c.is_ascii_alphanumeric() || c == '_') {
        return None;
    }
    let method = match method_raw.as_str() {
        "GET" => "GET".to_string(),
        "POST" => "POST".to_string(),
        _ => return None,
    };
    if !policy::is_allowed_bridge_fetch(&url) {
        return None;
    }
    let mut headers = Vec::new();
    for line in lines.take(16) {
        if let Some((k, v)) = line.split_once(':') {
            let clean_k: String = k.trim().chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').collect();
            let clean_v: String = v.trim().chars().filter(|c| !matches!(c, '\r' | '\n' | '\0')).collect();
            if !clean_k.is_empty() && !clean_v.is_empty() {
                headers.push((clean_k, clean_v));
            }
        }
    }
    Some(BridgeHttpRequest { req_id, method, url, headers })
}

#[cfg(not(target_os = "android"))]
fn execute_bridge_http(req: &BridgeHttpRequest) -> (bool, u16, String) {
    #[cfg(windows)]
    let curl_bin = "curl.exe";
    #[cfg(not(windows))]
    let curl_bin = "curl";
    let mut cmd = std::process::Command::new(curl_bin);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    cmd.args(["-sS", "-L", "--compressed", "--max-time", "8", "-X", &req.method]);
    for (k, v) in &req.headers {
        cmd.arg("-H");
        cmd.arg(format!("{k}: {v}"));
    }
    cmd.args(["-w", "\n__MP_STATUS__%{http_code}", &req.url]);

    let Ok(output) = cmd.output() else {
        return (false, 0, String::new());
    };
    let text = String::from_utf8_lossy(&output.stdout);
    if let Some((body, code_str)) = text.rsplit_once("\n__MP_STATUS__") {
        let code = code_str.trim().parse::<u16>().unwrap_or(0);
        return ((200..300).contains(&code), code, body.to_string());
    }
    (false, 0, String::new())
}

enum UserEvent {
    Navigate(String),
    TitleChanged(String),
    PageLoaded(String),
    #[cfg(not(target_os = "android"))]
    IpcHttp(String),
    #[cfg(not(target_os = "android"))]
    IpcReply(String),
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

#[cfg(all(not(target_os = "android"), windows))]
fn apply_webview_low_memory_target(_webview: &WebView) {
    // Keep WebView2 memory target normal during active playback so Widevine DRM,
    // audio timers, and Canvas video decoders are never throttled.
}

#[cfg(not(target_os = "android"))]
const SPOTIFY_ICON_RGBA: &[u8] = include_bytes!("spotify_64.rgba");

#[cfg(not(target_os = "android"))]
fn load_desktop_window_icon() -> Option<tao::window::Icon> {
    tao::window::Icon::from_rgba(SPOTIFY_ICON_RGBA.to_vec(), 64, 64).ok()
}

/// Launches the domain-locked Spotify WebView browser with Music Player UI injected.
pub fn run_app() -> Result<(), Box<dyn Error>> {
    #[cfg(all(not(target_os = "android"), windows))]
    {
        if std::env::var_os("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS").is_none() {
            std::env::set_var(
                "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
                "--renderer-process-limit=1 --disk-cache-size=25165824 --media-cache-size=12582912 --js-flags=\"--max-old-space-size=192\" --disable-background-networking --disable-extensions --disable-sync --disable-default-apps --no-pings --disable-features=msWebOOUI,msPdfOOUI,msEdgeShoppingAssist,msEdgeSidebarV2,OptimizationHints,Translate",
            );
        }
    }

    let event_loop = EventLoopBuilder::<UserEvent>::with_user_event().build();
    let nav_proxy = event_loop.create_proxy();
    let title_proxy = event_loop.create_proxy();
    let load_proxy = event_loop.create_proxy();
    #[cfg(not(target_os = "android"))]
    let ipc_proxy = event_loop.create_proxy();
    #[cfg(not(target_os = "android"))]
    let reply_proxy = event_loop.create_proxy();

    #[cfg_attr(target_os = "android", allow(unused_mut))]
    let mut window_builder = WindowBuilder::new().with_title(policy::DEFAULT_WINDOW_TITLE);
    #[cfg(not(target_os = "android"))]
    {
        window_builder = window_builder
            .with_inner_size(LogicalSize::new(1280.0, 820.0))
            .with_min_inner_size(LogicalSize::new(760.0, 540.0));
        if let Some(icon) = load_desktop_window_icon() {
            window_builder = window_builder.with_window_icon(Some(icon.clone()));
            #[cfg(windows)]
            {
                use tao::platform::windows::WindowBuilderExtWindows;
                window_builder = window_builder.with_taskbar_icon(Some(icon));
            }
        }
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
            .with_back_forward_navigation_gestures(true)
            .with_initialization_script(desktop_combined_script())
            .with_ipc_handler(move |req| {
                let _ = ipc_proxy.send_event(UserEvent::IpcHttp(req.body().clone()));
            });
    }
    #[cfg(target_os = "android")]
    {
        builder = builder.with_initialization_script(PLAYER_UI_SCRIPT);
    }

    let webview = builder
        .with_url(policy::HOME_URL)
        .with_background_color((0, 0, 0, 255))
        .with_autoplay(true)
        .with_on_page_load_handler(move |event, url| {
            if matches!(event, PageLoadEvent::Finished) {
                let _ = load_proxy.send_event(UserEvent::PageLoaded(url));
            }
        })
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

    #[cfg(all(not(target_os = "android"), windows))]
    apply_webview_low_memory_target(&webview);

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
            Event::UserEvent(UserEvent::PageLoaded(url)) => {
                #[cfg(not(target_os = "android"))]
                {
                    if url.starts_with("https://open.spotify.com") {
                        let _ = runtime.webview.evaluate_script(desktop_combined_script());
                    } else if policy::is_allowed_spotify_navigation(&url) {
                        let _ = runtime.webview.evaluate_script(DESKTOP_BRIDGE_SCRIPT);
                    }
                }
            }
            #[cfg(not(target_os = "android"))]
            Event::UserEvent(UserEvent::IpcHttp(raw)) => {
                if let Some(req) = parse_bridge_http_request(&raw) {
                    let proxy = reply_proxy.clone();
                    std::thread::spawn(move || {
                        let (ok, status, body) = execute_bridge_http(&req);
                        let script = format!(
                            "window.__mpRustIpcReply && window.__mpRustIpcReply({}, {}, {}, {});",
                            js_string_literal(&req.req_id),
                            ok,
                            status,
                            js_string_literal(&body),
                        );
                        let _ = proxy.send_event(UserEvent::IpcReply(script));
                    });
                }
            }
            #[cfg(not(target_os = "android"))]
            Event::UserEvent(UserEvent::IpcReply(script)) => {
                let _ = runtime.webview.evaluate_script(&script);
            }
            _ => {}
        }
    });
}

#[cfg(all(test, not(target_os = "android")))]
mod tests {
    use super::*;

    #[test]
    fn escapes_js_strings_safely() {
        assert_eq!(
            js_string_literal("a\"b\\c\nd\u{2028}e"),
            "\"a\\\"b\\\\c\\nd\\u2028e\""
        );
    }

    #[test]
    fn parses_valid_bridge_http_requests_and_rejects_bad_hosts() {
        let valid = "rh_1\nGET\nhttps://lrclib.net/api/get?track_name=test\nAccept: application/json\n";
        let req = parse_bridge_http_request(valid).expect("expected valid request");
        assert_eq!(req.req_id, "rh_1");
        assert_eq!(req.method, "GET");
        assert_eq!(req.headers.len(), 1);

        let evil = "rh_2\nGET\nhttps://evil.example.com/secret\n";
        assert!(parse_bridge_http_request(evil).is_none());

        let bad_method = "rh_3\nDELETE\nhttps://lrclib.net/api/get\n";
        assert!(parse_bridge_http_request(bad_method).is_none());
    }
}
