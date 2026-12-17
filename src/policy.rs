use std::path::PathBuf;
use url::{Host, Url};

/// Initial landing URL for the Spotify-only browser.
pub const HOME_URL: &str = "https://open.spotify.com/";

/// Base application title shown before a document title arrives.
pub const DEFAULT_WINDOW_TITLE: &str = "Spotify";

/// Root domain that all top-level navigations and popups are locked to.
const ALLOWED_ROOT_DOMAIN: &str = "spotify.com";

/// Returns `true` only for HTTPS URLs targeting `spotify.com` or a subdomain
/// such as `open.spotify.com` or `accounts.spotify.com`.
pub fn is_allowed_spotify_navigation(raw_url: &str) -> bool {
    let Ok(parsed) = Url::parse(raw_url) else {
        return false;
    };

    if parsed.scheme() != "https" {
        return false;
    }

    if !parsed.username().is_empty() || parsed.password().is_some() {
        return false;
    }

    if !matches!(parsed.port(), None | Some(443)) {
        return false;
    }

    let Some(Host::Domain(domain)) = parsed.host() else {
        return false;
    };

    let host = domain.to_ascii_lowercase();
    if host.starts_with('.') || host.ends_with('.') {
        return false;
    }

    // Spotify navigation domains
    host == ALLOWED_ROOT_DOMAIN || host.ends_with(".spotify.com")
}

/// Allowed HTTPS hosts for the desktop extension bridge (Spotify APIs, lyrics, music videos).
const ALLOWED_BRIDGE_HOSTS: &[&str] = &[
    "lrclib.net",
    "lyrics.kugou.com",
    "music.163.com",
    "api.lyrics.ovh",
    "itunes.apple.com",
];

/// Returns `true` for HTTPS URLs permitted through the desktop extension fetch bridge.
pub fn is_allowed_bridge_fetch(raw_url: &str) -> bool {
    if is_allowed_spotify_navigation(raw_url) {
        return true;
    }
    let Ok(parsed) = Url::parse(raw_url) else {
        return false;
    };
    if parsed.scheme() != "https" || !parsed.username().is_empty() || parsed.password().is_some() {
        return false;
    }
    if !matches!(parsed.port(), None | Some(443)) {
        return false;
    }
    let Some(Host::Domain(domain)) = parsed.host() else {
        return false;
    };
    let host = domain.to_ascii_lowercase();
    if host.starts_with('.') || host.ends_with('.') {
        return false;
    }
    ALLOWED_BRIDGE_HOSTS.contains(&host.as_str()) || host.ends_with(".itunes.apple.com")
}

/// Formats the browser's native window title from the active document title.
pub fn format_window_title(document_title: &str) -> String {
    let trimmed = document_title.trim();
    if trimmed.is_empty() {
        return DEFAULT_WINDOW_TITLE.to_string();
    }

    let low = trimmed.to_ascii_lowercase();
    if low.contains(ALLOWED_ROOT_DOMAIN.trim_end_matches(".com")) || low.contains("lucent") {
        trimmed.to_string()
    } else {
        format!("{trimmed} — {DEFAULT_WINDOW_TITLE}")
    }
}

/// Returns the persistent browser profile directory in the user's local app data.
pub fn profile_data_dir() -> Option<PathBuf> {
    dirs::data_local_dir().map(|dir| dir.join("spotify-browser"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn allows_spotify_root_and_subdomains() {
        let allowed = [
            "https://spotify.com/",
            "https://open.spotify.com/",
            "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=123",
            "https://accounts.spotify.com/en/login",
            "https://www.spotify.com/us/",
            "https://OPEN.SPOTIFY.COM/artist/0TnOYISbd1XYRBk9myaseg",
            "https://open.spotify.com:443/search",
        ];

        for url in allowed {
            assert!(is_allowed_spotify_navigation(url), "expected allowed: {url}");
        }
    }

    #[test]
    fn blocks_non_https_schemes() {
        let blocked = [
            "http://open.spotify.com/",
            "http://spotify.com/",
            "file:///C:/Windows/System32/drivers/etc/hosts",
            "javascript:alert(1)",
            "data:text/html,<h1>blocked</h1>",
            "blob:https://open.spotify.com/00000000-0000-0000-0000-000000000000",
            "about:blank",
            "edge://settings",
            "view-source:https://open.spotify.com/",
            "spotify:track:4uLU6hMCjMI75M1A2tKUQC",
        ];

        for url in blocked {
            assert!(
                !is_allowed_spotify_navigation(url),
                "expected blocked scheme: {url}"
            );
        }
    }

    #[test]
    fn blocks_external_lookalike_and_ip_hosts() {
        let blocked = [
            "https://google.com/",
            "https://youtube.com/",
            "https://evilspotify.com/",
            "https://my-spotify.com/",
            "https://spotify.com.evil.com/",
            "https://open.spotify.com.attacker.net/login",
            "https://127.0.0.1/",
            "https://[::1]/",
        ];

        for url in blocked {
            assert!(
                !is_allowed_spotify_navigation(url),
                "expected blocked host: {url}"
            );
        }
    }

    #[test]
    fn blocks_credentials_custom_ports_trailing_dots_and_malformed() {
        let blocked = [
            "https://user@open.spotify.com/",
            "https://user:pass@spotify.com/",
            "https://open.spotify.com:8443/",
            "https://.spotify.com/",
            "https://spotify.com./",
            "",
            "not a url",
            "open.spotify.com",
        ];

        for url in blocked {
            assert!(
                !is_allowed_spotify_navigation(url),
                "expected blocked edge case: {url}"
            );
        }
    }

    #[test]
    fn formats_window_titles_cleanly() {
        assert_eq!(format_window_title(""), "Spotify");
        assert_eq!(format_window_title("   "), "Spotify");
        assert_eq!(
            format_window_title("Lucent"),
            "Lucent"
        );
        assert_eq!(
            format_window_title("Spotify – Web Player: Music for everyone"),
            "Spotify – Web Player: Music for everyone"
        );
        assert_eq!(
            format_window_title("Bohemian Rhapsody • Queen"),
            "Bohemian Rhapsody • Queen — Spotify"
        );
    }

    #[test]
    fn validates_bridge_fetch_urls() {
        assert!(is_allowed_bridge_fetch("https://spclient.wg.spotify.com/user-profile-view/v3/profile/123"));
        assert!(is_allowed_bridge_fetch("https://lrclib.net/api/get?track_name=a"));
        assert!(is_allowed_bridge_fetch("https://lyrics.kugou.com/search?keyword=test"));
        assert!(is_allowed_bridge_fetch("https://music.163.com/api/search/get"));
        assert!(is_allowed_bridge_fetch("https://api.lyrics.ovh/v1/a/b"));
        assert!(is_allowed_bridge_fetch("https://itunes.apple.com/search?term=test"));
        assert!(!is_allowed_bridge_fetch("http://lrclib.net/api/get"));
        assert!(!is_allowed_bridge_fetch("https://evil.com/steal"));
        assert!(!is_allowed_bridge_fetch("file:///C:/Windows/win.ini"));
    }
}
