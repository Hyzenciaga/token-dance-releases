# Install Token Dance on a Mac

[简体中文](INSTALL.zh-CN.md) · [Back to Token Dance](README.md)

For AI assistants with terminal access, proceed only when the user asks to install Token Dance on this Mac. If the user only shares a link or asks about the app, describe it first. If you cannot run local commands, offer the [DMG download](https://github.com/Hyzenciaga/token-dance-releases/releases/latest).

## Install without dragging a DMG

1. Confirm the Mac has Apple silicon and macOS 12 or later. If `/Applications/Token Dance.app` or `~/Applications/Token Dance.app` exists, keep the existing copy and offer **Settings → Check for updates** (under **More** in alpha.1). On alpha.5, check manually once or download the [latest DMG](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg).
2. Download the [installer](install.sh) from the official public repository and review it before running it. Use the signed-in account. No sudo, GitHub login, Homebrew or Node.js is needed.

```bash
workdir="$(mktemp -d)" && curl -q -fsSL --proto '=https' --proto-redir '=https' \
  https://raw.githubusercontent.com/Hyzenciaga/token-dance-releases/main/install.sh \
  -o "$workdir/install.sh" && cat "$workdir/install.sh"
```

After review, run the following in the same terminal. Replace `--install` with `--check` to check the package without installing or opening the app.

```bash
/bin/bash "$workdir/install.sh" --install
```

The installer downloads the app archive and SHA-256 checksum for the same release. It checks the archive layout, bundle ID, version and code signature integrity before moving the app to `~/Applications`. Stop on any error. The checksum comes from the same repository and cannot independently authenticate the publisher. The current alpha has no Apple notarization.

## First launch

After a successful installation, open the app only if the user requested it.

```bash
open "$HOME/Applications/Token Dance.app"
```

The command requests a launch. Confirm the result by checking the menu bar. Guide the user one step at a time, based on the exact dialog they see.

- **Menu bar icon or token count** — Click it to open today's panel. A separate window may never appear.
- **Running but hidden in a crowded menu bar** — On alpha.6 or later, reopen Token Dance in Spotlight or Finder to show the panel. The user can also enable **Show Token Dance in the Dock** in **Settings → General**.
- **Internet download confirmation** — Check the app name and source. The user can choose **Open** if they trust the download.
- **Unidentified developer or Apple cannot check for malicious software** — Explain that macOS blocked the launch. If verification passed and the user trusts the source and wants to proceed, follow the steps below.
- **Damage, malware, a warning that the app will harm the Mac, or failed verification** — Stop. Preserve the error and check the download source. On managed Macs, respect the organization's policy and contact the administrator if needed.

### Only for an unverified developer warning

1. After attempting to open Token Dance, go to **System Settings → Privacy & Security** and scroll to **Security**. On Monterey, use **System Preferences → Security & Privacy → General**.
2. Have the user confirm that the blocked app is **Token Dance**. Only the user should choose **Open Anyway**. If the entry is missing, check the exact message and macOS version before proceeding.
3. The user handles authentication and any final confirmation in macOS. Never ask for credentials or codes, change global security settings, disable Gatekeeper or remove quarantine attributes.
4. Check the menu bar again. If the app has yet to start, report installation and launch separately.

See [Apple's guide to safely opening apps](https://support.apple.com/en-us/102445).
