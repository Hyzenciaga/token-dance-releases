# Token Dance · Mac 菜单栏 AI 编程用量统计

[![最新版本](https://img.shields.io/github/v/release/Hyzenciaga/token-dance-releases?display_name=tag&label=release&logo=github&color=7254df)](https://github.com/Hyzenciaga/token-dance-releases/releases/latest "最新 macOS 版本")
[![DMG 累计下载次数](https://img.shields.io/github/downloads/Hyzenciaga/token-dance-releases/Token-Dance-macOS-arm64.dmg?displayAssetName=false&label=DMG%20downloads&color=13856f)](https://github.com/Hyzenciaga/token-dance-releases/releases "所有版本的 DMG 下载次数，不含更新文件")
![README 访问量估算](https://hits.sh/github.com/Hyzenciaga/token-dance-releases.svg?style=flat&label=README%20hits&color=347bc5 "中英文共用，按徽章请求次数估算，非独立访客数")
[![GitHub 星标数](https://img.shields.io/github/stars/Hyzenciaga/token-dance-releases?label=stars&color=d1952b&style=flat)](https://github.com/Hyzenciaga/token-dance-releases/stargazers "在 GitHub 上标星的用户")

**[下载 Apple Silicon 安装包（DMG）](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg)** · [English](README.md) · [让 AI 帮你安装](INSTALL.zh-CN.md) · [版本记录](https://github.com/Hyzenciaga/token-dance-releases/releases)

Token Dance 从本机的会话记录中统计 Claude Code、OpenAI Codex、Qoder 等 AI 编程工具的 **Token 用量和预估费用**。在 Mac 菜单栏看今天用了多少，打开流向图就能追到具体项目、模型和缓存读写。

![Token Dance 开发版全景，展示活力环、项目心流、Token 流向、模型费用、用量勋章、小票和报告](images/token-dance-overview-zh-CN.jpg)

*截图来自开发版，使用模拟数据，界面可能与[当前下载版](https://github.com/Hyzenciaga/token-dance-releases/releases/latest)不同。每月纪念币和两套工具专属徽章仍为概念设计。*

## 怎么安装？

**让 AI 帮你装**。把下面这句话发给有本机终端权限的 AI 助手即可。

> 请帮我安装并打开 Token Dance，按 https://github.com/Hyzenciaga/token-dance-releases 里的 INSTALL.zh-CN.md 操作。如果已经安装，请保留原版。遇到 macOS 安全提示时，请一步步教我确认。

[安装脚本](install.sh) 适用于 macOS 12 及以上，只用系统自带工具。助手会校验下载文件，把应用放进个人目录的「应用程序」，无需安装 Homebrew 或 Node.js，也不需要手动拖动。

**自己安装**。打开[最新版 DMG](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg)，把 Token Dance 拖入「应用程序」并启动。点击屏幕顶部菜单栏的图标即可查看用量。

**第一次打开**。当前测试版尚未通过 Apple 公证。如果 macOS 提示无法验证开发者，请先阅读[首次打开指南](INSTALL.zh-CN.md#首次打开)，再决定是否继续。手动更新请打开「设置 → 检查更新」。如果你还在使用 alpha.1，请从「更多」进入。

## 哪个项目用掉了最多 Token？

打开「流向」，沿桑基图从左到右查看软件、项目、模型、输入与输出。点击某个项目，可以单独看它用了哪些模型。把鼠标停在连线上，可以查看这条路径的用量。

![左侧为本月各软件、项目与模型的 Token 流向和缓存读写，右侧为今日活力环与项目心流](images/token-flow-zh-CN.jpg)

**为什么左图同时有 86.5% 和 88.2%？** 本月缓存读取占全部 Token 的 86.5%。顶部的「缓存读占比」只计算缓存读取和非缓存输入，因此是 171.0 ÷（171.0 + 22.9）≈ 88.2%，不计输出和缓存写入。右侧「今日」面板只统计当天。

| 想知道什么 | 在哪里看 |
| --- | --- |
| 这个月哪个项目预估费用最高？ | 进入「明细」，选中月份，按项目比较预估费用。 |
| 用量最高的那天用了哪些模型？ | 点选 2D 或 3D 活动热力图中的日期，切到模型明细。 |
| AI 调用了多少次工具，委派了多少次子代理？ | 按软件或项目筛选，查看工具、MCP 服务、Skill 和子代理记录。 |

## 用量小票、月报和年报

按今日、本周、本月或全部记录生成小票，逐项查看不同模型的用量和费用。月报和年报还可以回顾用量趋势、常用模型、单日峰值、缓存效率和连续活跃天数。

![Token Dance 新版用量小票、模型用量排行和年度 AI 报告，展示会话数、消息数与预估费用](images/usage-receipt-zh-CN.jpg)

<details>
<summary>展开查看六张年度报告海报</summary>

![六张年报依次展示 Token 用量、模型排行、单日峰值、缓存效率、活跃记录和全年总览](images/report-cards-zh-CN.jpg)

</details>

## 常见问题

### 支持哪些 AI 编程工具？

Token Dance 支持读取 **Claude Code、OpenAI Codex、Google Antigravity、Qoder 桌面版、Gemini CLI、OpenCode、WorkBuddy、Kimi 和 DeepSeek Harness** 的本地记录。不同软件写入的字段不同，有些会话有 Token 总量，但没有具体的工具调用记录。

### 需要填写 API Key 吗？为什么看不到数据？

统计本地用量无需填写模型 API Key。先确认这台 Mac 上有受支持的会话记录，再检查对应「数据源」是否开启、所选日期是否包含该会话。手动检查更新时，应用会访问 GitHub。

### 预估费用等于实际扣费吗？

Token Dance 根据记录到的用量和可用的模型单价估算费用。缓存读取的单价可能低于普通输入，因此用量增加时，费用未必按相同比例增加。实际账单、订阅额度和剩余配额请以服务商为准。

### 如何反馈统计问题？

请在 [Issues](https://github.com/Hyzenciaga/token-dance-releases/issues/new) 中提供应用版本、macOS 版本、使用的软件和复现步骤。截图请遮盖个人路径、项目名和凭证，不要公开上传原始会话日志。
