# Token Dance 安装说明

[English](INSTALL.md) · [返回主页](README.zh-CN.md)

适用于用户明确要求在当前 Mac 上安装 Token Dance 的场景。仅查看链接或询问软件功能时，不执行安装。使用有本机终端和网络权限的助手，复制应用无需 GitHub 账号、管理员权限、Homebrew 或 Node.js。系统安全确认可能需要用户本人验证身份。

1. 确认电脑为 Apple Silicon Mac，脚本需要 macOS 12 或以上。已存在 `/Applications/Token Dance.app` 或 `~/Applications/Token Dance.app` 时保留原应用，提示用户打开「设置 → 检查更新」。alpha.5 用户需要先手动检查一次或下载[最新版 DMG](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg)。alpha.1 的入口在「更多」中。
2. 从官方公开仓下载 [install.sh](https://github.com/Hyzenciaga/token-dance-releases/blob/main/install.sh)，先检查脚本，再执行本地副本。不要把下载的脚本直接管道交给 shell。若没有终端权限，可提供 [DMG 下载页](https://github.com/Hyzenciaga/token-dance-releases/releases/latest)。
3. 脚本读取 Latest 版本，从同一版本下载完整应用压缩包与 SHA256SUMS，检查校验值、包结构、应用标识、版本及本地签名完整性。校验失败即停止。校验和来自同一发布仓，不能独立证明发布者身份。

```bash
workdir="$(mktemp -d)" && curl -q -fsSL --proto '=https' --proto-redir '=https' \
  https://raw.githubusercontent.com/Hyzenciaga/token-dance-releases/main/install.sh \
  -o "$workdir/install.sh" && cat "$workdir/install.sh"
```

在同一终端中，确认脚本符合上述用途后执行。只需验证时，将参数改成 `--check`。

```bash
/bin/bash "$workdir/install.sh" --install
```

## 首次打开

安装脚本已将应用放入当前用户的「应用程序」文件夹。无需挂载 DMG 或拖动图标。仅在脚本确认新安装成功且用户要求打开时，使用系统正常启动方式。

```bash
open "$HOME/Applications/Token Dance.app"
```

按用户实际看到的界面逐步引导，每次只给当前需要的一步。无法观察屏幕时，先请用户说明弹窗原文。命令返回成功只代表已请求打开。

- **菜单栏出现 Token Dance 或用量数字**。请用户点一下，看到今日面板就完成了。菜单栏应用可能没有独立主窗口。
- **应用已运行，菜单栏太挤看不到图标**。从 alpha.6 起，用 Spotlight 或访达再次打开 Token Dance 即可唤出面板。用户也可以在「设置 → 通用」开启「在程序坞显示 Token Dance」。
- **普通的互联网下载确认**。请用户核对应用名称和下载来源，愿意继续时自行点「打开」。不必去系统设置。
- **无法验证开发者，或 Apple 无法检查是否含有恶意软件**。先说明应用已安装但还未启动，目前没有 Apple 公证。仅当用户确认来源可信、文件校验通过并愿意继续时，才按下方步骤引导。
- **提示已损坏、会损坏电脑、检测到恶意软件，或校验失败**。停止操作，保留原始报错并核实下载来源和文件，不能套用下方步骤。受组织策略限制的设备请联系管理员。

### 仅针对无法验证开发者的提示

1. 请用户关闭提示，点屏幕左上角的苹果菜单，进入「系统设置」。
2. 打开「隐私与安全性」，向下滚动至「安全性」。macOS 12 可在「系统偏好设置」中找「安全性与隐私」的「通用」页。
3. 请用户核对拦截记录明确写着 Token Dance，确认信任后自行点旁边的「仍要打开」。不要更改全局允许来源。没有这条记录时，先核实是否刚刚尝试过打开应用，询问系统版本和报错原文，不要盲目继续。
4. 如果系统要求验证身份，请用户只在系统窗口内自行完成。不要索取密码、验证码或代为确认。再次出现确认框时，由用户决定是否选「打开」。
5. 回到屏幕顶部的菜单栏，请用户点开 Token Dance 确认今日面板出现。若仍未出现，分别说明安装状态和启动状态，不要重复安装。

不关闭 Gatekeeper，不移除隔离标记，不修改系统安全策略。参考 [Apple 官方图文说明](https://support.apple.com/zh-cn/102445)。
