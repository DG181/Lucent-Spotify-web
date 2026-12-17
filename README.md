<<<<<<< HEAD
# Spotify (Tidewater Desktop + Liquid Glass Mobile Edition)

A lightweight, fast Spotify Web client and browser extension featuring the **Tidewater 3-column Desktop UI**, **Liquid Glass Mobile UI**, multi-provider synced lyrics (`Spotify`, `LRCLIB`, `Kugou`, `NetEase`, `Lyrics.ovh`), music video / Canvas fullscreen playback, 5-band equalizer + spatial audio FX, custom drag-to-reorder queue, local audio uploads, and built-in ad blocking.

---

## Table of Contents
- [Screenshots](#screenshots)
- [How This App Is Made](#how-this-app-is-made)
  - [Windows & Linux Desktop Architecture](#windows--linux-desktop-architecture)
  - [Phone Architecture (Android, Mobile Browsers & iPhone)](#phone-architecture-android-mobile-browsers--iphone)
  - [Browser Extension Architecture](#browser-extension-architecture)
- [Installation Guide (All Devices)](#installation-guide-all-devices)
  - [1. Windows (`Spotify-Setup.exe`)](#1-windows-spotify-setupexe)
  - [2. Linux — All Distros (`linux/build_linux.sh`)](#2-linux--all-distros-linuxbuild_linuxsh)
  - [3. Desktop Browsers (Chrome, Edge, Brave, Opera, Vivaldi)](#3-desktop-browsers-chrome-edge-brave-opera-vivaldi)
  - [4. Android Phone (APK or Mobile Extension Browser)](#4-android-phone-apk-or-mobile-extension-browser)
  - [5. iPhone / iPad (iOS via Extensions)](#5-iphone--ipad-ios-via-extensions)
- [Controls & Features Guide](#controls--features-guide)

---

## Screenshots

### Desktop (Windows & Linux — Fullscreen Music Video / Canvas + Synced Lyrics)
| Fullscreen Video & Lyrics | Fullscreen Player Controls & Lyric Sources |
| :---: | :---: |
| ![Desktop Fullscreen Video and Lyrics](docs/screenshots/desktop-lyrics-video-1.jpg) | ![Desktop Fullscreen Controls and Sources](docs/screenshots/desktop-lyrics-video-2.jpg) |

### Phone (Liquid Glass UI — Now Playing & Synced Lyrics)
| Liquid Glass Player | Mobile Synced Lyrics |
| :---: | :---: |
| ![Mobile Player UI](docs/screenshots/mobile-player.jpg) | ![Mobile Synced Lyrics](docs/screenshots/mobile-lyrics.jpg) |

---

## How This App Is Made

### Windows & Linux Desktop Architecture
- **Rust Native Shell ([src/lib.rs](src/lib.rs), [src/policy.rs](src/policy.rs), [Cargo.toml](Cargo.toml)):**
  - Uses `tao` for native windowing and `wry` for WebView rendering (**WebView2** on Windows, **GTK3 + WebKitGTK** on Linux), with Widevine/PlayReady DRM and autoplay enabled.
  - Domain-locked (`policy.rs`) strictly to `spotify.com` and its subdomains (`open.spotify.com`, `accounts.spotify.com`, `www.spotify.com`) while blocking external popups and unwanted navigations.
- **Desktop Extension Parity Bridge ([src/desktop_bridge.js](src/desktop_bridge.js)):**
  - Embedded directly into `spotify.exe` / Linux `spotify` so the standalone desktop executable gets the exact same features as the Chrome Extension without installing a browser extension.
  - Uses a host-allowlisted Rust IPC HTTPS proxy (`curl.exe` on Windows without flashing a console window, `curl` on Linux) to fetch profile followers/following, multi-provider lyrics (`LRCLIB`, `Kugou`, `NetEase`, `Lyrics.ovh`), iTunes music video previews, and canvas artwork hue extraction.
- **Dual UI Layer ([src/player_ui.js](src/player_ui.js) + [extension/desktop_ui.js](extension/desktop_ui.js)):**
  - `player_ui.js` handles Spotify WebPlayback/Harmony integration, IndexedDB local track storage, queue management, equalizer & 8D/Atmos DSP, ad blocking, and synced lyric alignment.
  - `desktop_ui.js` mounts the 3-column **Tidewater UI**, Apple-frosted context menus, drag-and-drop queue with auto-scroll, artist/album/profile pages, and the **Fullscreen Video/Canvas + Lyrics** overlay.

### Phone Architecture (Android, Mobile Browsers & iPhone)
- **Native Android App (`android/`):**
  - Compiles the same Rust crate as an Android shared library (`cdylib` → `libspotify_browser.so`) hosted inside Kotlin (`WryActivity` / `MainActivity`).
  - `desktop_ui.js` is compiled out on Android (`#[cfg(not(target_os = "android"))]`), so `player_ui.js` automatically renders the touch-first **Liquid Glass** mobile UI hooked into Android `MediaPlaybackService`, lock-screen notifications, Quick Settings tile, and home-screen widget.
- **Mobile Browsers & iPhone/iOS Extension Mode:**
  - `extension/page_bridge.js` detects phone/tablet browsers automatically (`window.__MP_MOBILE_EXT__ = true`). When running inside a mobile browser extension host, `desktop_ui.js` skips itself and `player_ui.js` launches the **Liquid Glass Mobile UI** shown in the screenshots above.

### Browser Extension Architecture
- Built on **Chrome Manifest V3** ([extension/manifest.json](extension/manifest.json)):
  - `page_bridge.js` + `player_ui.js` + `desktop_ui.js` run in the page's `MAIN` world on `https://open.spotify.com/*`.
  - `content_bridge.js` relays RPC calls across the isolated sandbox to `background.js` (CORS-free lyrics/video/profile service worker), and `rules.json` blocks Spotify ad & telemetry endpoints via `declarativeNetRequest`.

---

## Installation Guide (All Devices)

### 1. Windows (`Spotify-Setup.exe`)
**Easiest method (pre-built installer with extension & icon bundled):**
1. Download or open **[windows/Spotify-Setup.exe](windows/Spotify-Setup.exe)**.
2. Click **Browse...** to choose **any custom install folder** (default: `%LOCALAPPDATA%\Programs\Spotify`).
3. Keep Desktop / Start Menu shortcuts checked if desired, then click **Install**.
4. Sign in with your Spotify account when the window opens.

*(Optional — build Windows `.exe` from source with Rust GNU + MinGW `windres` + `.NET csc.exe`):*
```powershell
node scripts\build_extension.mjs
cargo build --release
=======
# ✨ Lucent Music Player

**A Spotify-focused music experience for Android and desktop, with a customizable browser extension.**

Lucent brings together a dedicated Spotify WebView application, a desktop browser built with Rust, and the Lucent & Tidewater browser extension(WIP).

The project focuses on enhancing the Spotify Web experience with additional interface customization, playback controls, lyrics integrations, and useful music-player features.

<p align="center">
  <a href="https://github.com/DG181/Lucent-Music-player/releases">
    <strong>⬇️ Download Latest Release</strong>
  </a>
  ·
  <a href="https://github.com/DG181/Lucent-Music-player">
    <strong>GitHub Repository</strong>
  </a>
</p>

---

## 🌟 Features

### 📱 Android Application
- Dedicated Spotify WebView application.
- Native Android integration using Kotlin and Rust.
- Media playback service integration.
- Playback notifications and media controls.
- Android home-screen widget support.
- Quick Settings tile integration.
- Spotify link handling and deep-link support.
- Customizable Lucent and Spotify launcher branding.
- Persistent application profile support.

### 💻 Desktop Application
- Native desktop application built with Rust.
- Spotify Web Player integration.
- Custom music-player interface injected into Spotify.
- Spotify-only HTTPS navigation restrictions.
- Persistent browser profile.
- Back and forward navigation gestures.
- Keyboard zoom support.

### 🌊 Lucent & Tidewater Browser Extension

The Chrome extension provides additional Spotify customization.

**Interface options**
- Tidewater three-column desktop interface.
- Spotify Normal UI mode.
- Dark and frosted-light themes.
- Fullscreen mode.

**Music controls**
- Previous and next track controls.
- Play and pause controls.
- Shuffle controls.
- Queue access.
- Equalizer and audio effects.

**Additional features**
- Multi-provider synchronized lyrics integrations.
- Lyrics menu.
- Ad and promotional-content blocking controls.
- Offline download functionality.
- Extension settings and quick controls.

Some features depend on Spotify and external service availability.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Rust | Core application and browser runtime |
| Kotlin | Native Android integration |
| JavaScript | Music-player interface and extension |
| HTML & CSS | Extension interface |
| Tao | Window and event-loop management |
| Wry | WebView integration |
| Android SDK | Android application |
| Gradle | Android build system |
| Chrome Manifest V3 | Browser extension |

---

## 📂 Project Structure

```text
Lucent-Music-player/
│
├── .cargo/
│
├── android/
│   └── app/
│       └── src/main/
│           ├── java/
│           ├── kotlin/
│           ├── jniLibs/
│           └── res/
│
├── dist/
│
├── extension/
│   ├── background.js
│   ├── content_bridge.js
│   ├── desktop_ui.js
│   ├── manifest.json
│   ├── page_bridge.js
│   ├── player_ui.js
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
│
├── scripts/
│   ├── build_extension.mjs
│   └── train_music_ai.mjs
│
├── src/
│   ├── lib.rs
│   ├── main.rs
│   ├── player_ui.js
│   └── policy.rs
│
├── Cargo.toml
└── README.md
>>>>>>> a07ada1f9bdf637504eac0349b769fb0fea50551
```

---

<<<<<<< HEAD
### 2. Linux — All Distros (`linux/build_linux.sh`)
Works out of the box on **Debian / Ubuntu / Linux Mint / Pop!_OS (`apt`)**, **Fedora / RHEL / Nobara (`dnf`)**, **Arch / Manjaro / EndeavourOS (`pacman`)**, **openSUSE (`zypper`)**, **Void (`xbps`)**, and **Alpine (`apk`)**:

1. Clone the repository and run the Linux installer:
   ```bash
   git clone https://github.com/<your-username>/Lucent-Music-player.git
   cd Lucent-Music-player
   chmod +x linux/build_linux.sh
   ./linux/build_linux.sh
   ```
2. **Custom Install Location:** When prompted (`Install location [~/.local]:`), press **Enter** for `~/.local` or type any custom folder (for example `/opt/spotify` or `~/Apps/Spotify`). You can also pass it non-interactively:
   ```bash
   ./linux/build_linux.sh --prefix ~/Apps/Spotify
   ```
3. The script automatically installs GTK3 / WebKitGTK / `curl` / `rustup` if missing, builds the release binary, sets the Spotify app icon, creates an application menu entry (**Spotify**), and generates `uninstall-spotify.sh` inside your chosen directory.

---

### 3. Desktop Browsers (Chrome, Edge, Brave, Opera, Vivaldi)
1. Download/clone this repo (or download the extension zip archive from GitHub Releases if provided).
2. Open **`chrome://extensions`** (or `edge://extensions` / `brave://extensions`).
3. Turn **ON** **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the **`extension/`** folder inside the repo.
5. Open **`https://open.spotify.com/`** — Tidewater UI loads automatically.

---

### 4. Android Phone (APK or Mobile Extension Browser)
**Option A — Mobile Browser + Extension (No Android Studio needed):**
1. Install a mobile browser that supports Chrome Manifest V3 extensions: **Kiwi Browser**, **Lemur Browser**, **Quetta**, or **Microsoft Edge Canary** (Android).
2. Copy the **`extension/`** folder (or zip) to your phone.
3. Open Extensions (`kiwi://extensions` or menu → **Extensions**), enable **Developer mode**, tap **+ (from .zip / directory)**, and select `extension/`.
4. Visit **`https://open.spotify.com/`** (desktop site mode **off**). The extension detects your phone screen and automatically switches to the **Liquid Glass Mobile UI**.

**Option B — Native Android APK (`android/`):**
1. Open the **`android/`** folder in **Android Studio** (with Android SDK & NDK installed).
2. Build the Rust `aarch64-linux-android` library (`cargo build --target aarch64-linux-android --release`) and place `libspotify_browser.so` in `android/app/src/main/jniLibs/arm64-v8a/`.
3. Click **Run** or **Build APK(s)** in Android Studio.

---

### 5. iPhone / iPad (iOS via Extensions)
You can load the **`extension/`** folder on iOS/iPadOS using either of these two methods:

**Option A — Orion Browser by Kagi (App Store, no Mac required):**
1. Install **Orion Browser** from the iOS App Store.
2. Open Orion **Settings → Extensions** and enable **Chrome Extensions** support.
3. Zip the **`extension/`** folder via the iOS Files app (or use an extension `.zip` from Releases) and import it in Orion.
4. Visit **`https://open.spotify.com/`** — Orion runs `page_bridge.js` + `player_ui.js` in mobile mode (**Liquid Glass UI**).

**Option B — Safari Web Extension (via Xcode on a Mac):**
1. On a Mac with Xcode installed, run Apple's converter on the `extension/` folder:
   ```bash
   xcrun safari-web-extension-converter /path/to/extension --app-name "Spotify Liquid Glass"
   ```
2. Select your Apple Developer Team in Xcode and run on your iPhone/iPad.
3. On iPhone: go to **Settings → Safari → Extensions**, enable **Spotify Liquid Glass**, and grant permission for **`open.spotify.com`**.
4. *(Note: On iOS browsers, full DRM streaming on `open.spotify.com` is subject to Safari/iOS WebKit playback policies; desktop Windows/Linux or Android APK provide native WebView DRM playback.)*

---

## Controls & Features Guide

### Switching UI Modes (Desktop)
- **1-Click Top-Right Button:** Click **Normal UI** (in Tidewater) or **Tidewater UI** (in Spotify Normal UI).
- **Keyboard Shortcut:** Press **`Ctrl + Shift + U`** or **`Alt + U`**.
- **Settings Menu:** Click **`⚙` (Settings)** → **Account & Desktop UI** → **Desktop Interface Layout**.

### Keyboard Shortcuts
| Shortcut | Action |
| :--- | :--- |
| `Space` | Play / Pause |
| `←` / `→` | Previous / Next track |
| `F` | Toggle Fullscreen Lyrics / Video player |
| `Esc` | Exit Fullscreen or close context menu |
| `Ctrl + Shift + U` / `Alt + U` | Switch between Tidewater UI & Spotify Normal UI |

### Audio, Lyrics & Library Features
- **Synced Lyrics & Music Video:** Automatically tries Spotify lyrics, then falls back to `LRCLIB`, `Kugou`, `NetEase`, and `Lyrics.ovh`. Toggle Canvas / Music Video directly from the top-left pill in fullscreen (auto-disabled when no video/Canvas exists for a track).
- **Queue Drag & Reorder:** Open Queue (`≡`), drag tracks up/down (auto-scrolls near edges), or right-click any track for **Play next**, **Add to queue**, **Add to playlist**, **Go to album**, **Song radio**, or **Lyrics options**.
- **Audio FX & Equalizer:** Click the EQ icon (bottom-right) or right-click menu → **Equalizer & Audio FX** for 5-band EQ presets, bass boost, 8D / Atmos spatial audio, and playback speed.
- **Upload Local Songs:** Click the upload button (`↑`) in the sidebar to import local `.mp3`, `.m4a`, `.flac`, `.wav`, or `.ogg` files and add them to playlists.
=======
## 📥 Installation

### Android

1. Open the [Releases](https://github.com/DG181/Lucent-Music-player/releases) page.
2. Download the latest Android APK.
3. Install the APK on a compatible Android device.
4. Open Lucent and sign in to Spotify if prompted.

The current Android configuration targets Android 7.0 (API 24) and above and builds for ARM64 (`arm64-v8a`).

### Chrome Extension

1. Download or clone this repository.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Select the `extension` folder.
6. Open Spotify Web Player.

---

## 🔨 Building the Project

### Android APK

1. Install Android Studio and the required Android SDK.
2. Open the repository's `android` folder in Android Studio.
3. Allow Gradle synchronization to complete.
4. Select Build → Build Bundle(s) / APK(s) → Build APK(s).
5. Find the generated APK under:

```text
android/app/build/outputs/apk/debug/
```

For public distribution, generate a signed release APK using Android Studio's **Generate Signed Bundle / APK** option.

### Rust Desktop Application

Install Rust and its required platform build dependencies.

From the repository root:

```bash
cargo build --release
```

### Browser Extension

Install Node.js, then run:

```bash
node scripts/build_extension.mjs
```

The build script prepares extension assets and validates the extension files.

---

## 🔒 Navigation & Security

The Rust browser runtime restricts top-level navigation and popup navigation to HTTPS Spotify domains.

The browser extension uses Chrome Manifest V3 and declares its required permissions in `extension/manifest.json`.

Review the permissions and external service integrations before installing.

---

## 📦 Releases

Get the latest builds here:

**[Lucent Music Player – GitHub Releases](https://github.com/DG181/Lucent-Music-player/releases)**

Releases can include:
- Android APK.
- Desktop builds when available.
- Browser extension ZIP.
- Release notes and changes.

---

## ⚠️ Disclaimer

Lucent is an independent, unofficial project and is not affiliated with, endorsed by, or sponsored by Spotify.

Spotify is a trademark of its respective owner.

Spotify account access and service availability are subject to Spotify's own terms and requirements.

---

## 👨‍💻 Developer

**DG181**

GitHub: https://github.com/DG181

Repository: https://github.com/DG181/Lucent-Music-player

---

⭐ If you enjoy the project, consider starring the repository!

**Built with Rust, Kotlin, JavaScript, and a passion for music.**
>>>>>>> a07ada1f9bdf637504eac0349b769fb0fea50551
