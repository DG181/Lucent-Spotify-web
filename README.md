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
```

---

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
