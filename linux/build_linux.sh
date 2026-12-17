#!/usr/bin/env bash
set -euo pipefail

# Build and install Spotify Desktop (Tidewater UI) on any Linux distro.
# Usage:
#   ./linux/build_linux.sh                  # Interactive custom path prompt (default: ~/.local)
#   ./linux/build_linux.sh --prefix /path   # Non-interactive custom install path

PREFIX=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --prefix)
      PREFIX="$2"
      shift 2
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

DEFAULT_PREFIX="${HOME}/.local"
if [[ -z "$PREFIX" ]]; then
  if [[ -t 0 ]]; then
    read -r -p "Install location [${DEFAULT_PREFIX}]: " USER_PREFIX
    PREFIX="${USER_PREFIX:-$DEFAULT_PREFIX}"
  else
    PREFIX="$DEFAULT_PREFIX"
  fi
fi

# Expand leading ~/ if entered interactively
PREFIX="${PREFIX/#\~/$HOME}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

install_deps() {
  local sudo_cmd=""
  if [[ $EUID -ne 0 ]] && command -v sudo >/dev/null 2>&1; then
    sudo_cmd="sudo"
  fi
  if command -v apt-get >/dev/null 2>&1; then
    $sudo_cmd apt-get update && $sudo_cmd apt-get install -y libgtk-3-dev libwebkit2gtk-4.1-dev curl pkg-config build-essential
  elif command -v dnf >/dev/null 2>&1; then
    $sudo_cmd dnf install -y gtk3-devel webkit2gtk4.1-devel curl pkgconf-pkg-config gcc
  elif command -v pacman >/dev/null 2>&1; then
    $sudo_cmd pacman -Sy --needed --noconfirm gtk3 webkit2gtk-4.1 curl pkgconf base-devel
  elif command -v zypper >/dev/null 2>&1; then
    $sudo_cmd zypper install -y gtk3-devel webkit2gtk3-soup2-devel curl pkg-config gcc
  elif command -v xbps-install >/dev/null 2>&1; then
    $sudo_cmd xbps-install -Sy gtk+3-devel webkit2gtk-devel curl pkg-config base-devel
  elif command -v apk >/dev/null 2>&1; then
    $sudo_cmd apk add --no-cache gtk+3.0-dev webkit2gtk-4.1-dev curl pkgconf build-base
  else
    echo "Unsupported package manager. Please install GTK3, WebKitGTK 4.1, curl, pkg-config, and a C compiler manually." >&2
    return 1
  fi
}

if ! command -v pkg-config >/dev/null 2>&1 || ! pkg-config --exists gtk+-3.0 || (! pkg-config --exists webkit2gtk-4.1 && ! pkg-config --exists webkit2gtk-4.0); then
  echo "Installing system GTK3 / WebKitGTK dependencies..."
  install_deps
fi

if ! command -v cargo >/dev/null 2>&1; then
  echo "Rust (cargo) not found. Installing via rustup..."
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
  # shellcheck disable=SC1091
  source "${HOME}/.cargo/env"
fi

echo "Building Spotify release binary for Linux..."
cargo build --release

BIN_DIR="${PREFIX}/bin"
APP_DIR="${HOME}/.local/share/applications"
ICON_DIR="${HOME}/.local/share/icons/hicolor/256x256/apps"
TARGET_BIN="${BIN_DIR}/spotify"
UNINSTALLER="${PREFIX}/uninstall-spotify.sh"

mkdir -p "$BIN_DIR" "$APP_DIR" "$ICON_DIR"
cp -f "target/release/spotify" "$TARGET_BIN"
chmod +x "$TARGET_BIN"

if [[ -f "linux/spotify.png" ]]; then
  cp -f "linux/spotify.png" "${ICON_DIR}/spotify.png"
fi

cat > "${APP_DIR}/spotify.desktop" <<EOF
[Desktop Entry]
Name=Spotify
Comment=Spotify Desktop with Tidewater UI & multi-provider lyrics
Exec=${TARGET_BIN}
Icon=spotify
Terminal=false
Type=Application
Categories=AudioVideo;Audio;Player;
StartupWMClass=spotify
EOF

cat > "$UNINSTALLER" <<EOF
#!/usr/bin/env bash
rm -f "${TARGET_BIN}" "${APP_DIR}/spotify.desktop" "${ICON_DIR}/spotify.png" "${UNINSTALLER}"
echo "Spotify Desktop uninstalled."
EOF
chmod +x "$UNINSTALLER"

echo ""
echo "Installed Spotify Desktop:"
echo "  Binary:      ${TARGET_BIN}"
echo "  Desktop App: ${APP_DIR}/spotify.desktop"
echo "  Uninstaller: ${UNINSTALLER}"
if [[ ":${PATH}:" != *":${BIN_DIR}:"* ]]; then
  echo "Tip: Add '${BIN_DIR}' to your PATH or launch Spotify from your app menu."
fi
