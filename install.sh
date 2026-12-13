#!/bin/bash
# Token Dance · macOS 12+ on Apple Silicon. Default mode checks the package only.
set -euo pipefail
export PATH=/usr/bin:/bin:/usr/sbin:/sbin
fail() { printf '%s\n' "$*" >&2; exit 1; }
mode=${1:---check}
[[ $# -le 1 && ( "$mode" == --install || "$mode" == --check ) ]] || fail 'Usage: bash install.sh [--check | --install]'
[[ "$(uname -s)" == Darwin ]] || fail 'macOS required.'
[[ "$(uname -m)" == arm64 || "$(sysctl -n hw.optional.arm64 2>/dev/null)" == 1 ]] || fail 'Apple Silicon required.'
[[ "$(sw_vers -productVersion | cut -d. -f1)" -ge 12 ]] || fail 'This installer requires macOS 12 or later.'
[[ $EUID -ne 0 ]] || fail 'Run as the signed-in user without sudo.'
name='Token Dance.app'
dest="$HOME/Applications/$name"
if [[ "$mode" == --install ]]; then
  for item in "/Applications/$name" "$dest"; do
    if [[ -e "$item" || -L "$item" ]]; then
      fail "Already present at $item. No changes made. Use Check for Updates in the app."
    fi
  done
fi
dir=$(mktemp -d "${TMPDIR:-/tmp}/token-dance.XXXXXXXX")
trap 'rm -rf -- "$dir"' EXIT
cd "$dir"
get() {
  curl -q --proto '=https' --proto-redir '=https' --fail --silent --show-error --location \
    --max-time 120 --retry 2 --output "$2" "$1"
}
base=https://github.com/Hyzenciaga/token-dance-releases/releases
pkg=Token-Dance-macOS-arm64.app.tar.gz
get "$base/latest/download/latest.json" latest.json
version=$(plutil -extract version raw -o - latest.json)
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-alpha\.[0-9]+)?$ ]] || fail 'Unsupported release version.'
url="$base/download/v$version"
[[ "$(plutil -extract platforms.darwin-aarch64.url raw -o - latest.json)" == "$url/$pkg" ]] || fail 'Unexpected release asset.'
printf 'Checking Token Dance %s\n' "$version"
get "$url/SHA256SUMS" SHA256SUMS
expected=$(awk -v pkg="$pkg" '$2 == pkg {print $1}' SHA256SUMS)
[[ "$expected" =~ ^[0-9a-f]{64}$ ]] || fail 'Missing or ambiguous SHA-256 digest.'
get "$url/$pkg" "$pkg"
printf '%s  %s\n' "$expected" "$pkg" | shasum -a 256 -c -
tar -tzf "$pkg" | awk '$0 !~ /^Token Dance[.]app(\/|$)/ || /(^|\/)\.\.(\/|$)/ {exit 1}' || fail 'Unexpected archive path.'
tar -tvzf "$pkg" | awk '!/^[-d]/ {exit 1}' || fail 'Unsupported archive entry.'
tar -xzf "$pkg"
info="$name/Contents/Info.plist"
[[ "$(plutil -extract CFBundleIdentifier raw -o - "$info")" == com.hyzenciaga.token-dance ]] || fail 'Bundle ID mismatch.'
[[ "$(plutil -extract CFBundleShortVersionString raw -o - "$info")" == "$version" ]] || fail 'Version mismatch.'
[[ -x "$name/Contents/MacOS/token-dance" ]] || fail 'Missing app executable.'
codesign --verify --deep --strict "$name"
echo 'Package integrity verified. This check does not establish Apple notarization.'
if [[ "$mode" == --check ]]; then
  echo 'Check complete. No app installed or launched.'
  exit 0
fi
mkdir -p "$HOME/Applications"
mv -n "$name" "$HOME/Applications/"
[[ ! -e "$name" ]] || fail 'Destination changed. No overwrite attempted.'
printf 'Installed Token Dance %s in %s. Installation complete. The app has not been launched.\n' "$version" "$dest"
