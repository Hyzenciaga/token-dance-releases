# Token Dance · Mac 菜单栏 AI 编程用量统计

[![最新版本](https://img.shields.io/github/v/release/Hyzenciaga/token-dance-releases?display_name=tag&label=release&logo=github&color=7254df)](https://github.com/Hyzenciaga/token-dance-releases/releases/latest "最新 macOS 版本")
[![DMG 累计下载次数](https://img.shields.io/github/downloads/Hyzenciaga/token-dance-releases/Token-Dance-macOS-arm64.dmg?displayAssetName=false&label=DMG%20downloads&color=13856f)](https://github.com/Hyzenciaga/token-dance-releases/releases "所有版本的 DMG 下载次数，不含更新文件")
![README 访问量估算](https://hits.sh/github.com/Hyzenciaga/token-dance-releases.svg?style=flat&label=README%20hits&color=347bc5 "中英文共用，按徽章请求次数估算，非独立访客数")
[![GitHub 星标数](https://img.shields.io/github/stars/Hyzenciaga/token-dance-releases?label=stars&color=d1952b&style=flat)](https://github.com/Hyzenciaga/token-dance-releases/stargazers "在 GitHub 上标星的用户")

**[下载 Apple Silicon 安装包（DMG）](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg)** · [English](README.md) · [让 AI 帮你安装](INSTALL.zh-CN.md) · [版本记录](https://github.com/Hyzenciaga/token-dance-releases/releases)

Token Dance 从本机的会话记录中统计 Claude Code、OpenAI Codex、Qoder 等 AI 编程工具的 **Token 用量和预估费用**。在 Mac 菜单栏看今天用了多少，打开流向图就能追到具体项目、模型和缓存读写。

![Token Dance 功能全景，展示今日用量、项目心流、模型费用、互动勋章、AI 协作画像、小票与报告](images/token-dance-overview-zh-CN.jpg)

*截图使用示例数据。每月纪念币和两套工具专属徽章仍为概念设计。*

## 怎么安装？

**让 AI 帮你装**。把下面这句话发给有本机终端权限的 AI 助手即可。

> 请帮我安装并打开 Token Dance，按 https://github.com/Hyzenciaga/token-dance-releases 里的 INSTALL.zh-CN.md 操作。如果已经安装，请保留原版。遇到 macOS 安全提示时，请一步步教我确认。

[安装脚本](install.sh) 适用于 macOS 12 及以上，只用系统自带工具。助手会校验下载文件，把应用放进个人目录的「应用程序」，无需安装 Homebrew 或 Node.js，也不需要手动拖动。

**自己安装**。打开[最新版 DMG](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg)，把 Token Dance 拖入「应用程序」并启动。点击屏幕顶部菜单栏的图标即可查看用量。

**第一次打开**。当前测试版尚未通过 Apple 公证。如果 macOS 提示无法验证开发者，请先阅读[首次打开指南](INSTALL.zh-CN.md#首次打开)，再决定是否继续。

**从 alpha.5 升级**。请先在「设置 → 检查更新」手动检查一次，或下载[最新版 DMG](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg)。alpha.1 的检查入口在「更多」中。

## 菜单栏图标变了，是什么意思？

平时显示星标，首次导入历史记录时显示叠章，解锁新成就时显示奖章。橙色箭头代表有新版本。如果同时有未读成就，箭头会叠在奖章右上角。

![Token Dance 菜单栏的四种状态、同时显示奖章和更新箭头的示例、面板顶栏版本号及通用和通知设置。alpha.7 仅用于演示](images/menu-bar-zh-CN.jpg)

- **更新应用**　从 alpha.6 起，默认每 6 小时检查一次。休眠期间错过的检查会在唤醒后补上。点面板顶栏的版本号，确认「下载并安装」，再选择何时重启。可在「设置 → 通用」关闭自动检查。
- **找不到图标**　菜单栏太挤时，用 Spotlight 或访达重新打开 Token Dance 就能唤出面板。也可以在「设置 → 通用」开启「在程序坞显示 Token Dance」。
- **接收提醒**　在「设置 → 通知与目标」开启 macOS 通知，发现新版和安装完成时都能收到提醒。通知音效可单独关闭。

## 哪个项目用掉了最多 Token？

打开「流向」，沿桑基图从左到右查看软件、项目、模型、输入与输出。点击某个项目，可以单独看它用了哪些模型。把鼠标停在连线上，可以查看这条路径的用量。

![左侧为本月各软件、项目与模型的 Token 流向和缓存读写，右侧为今日活力环与项目心流](images/token-flow-zh-CN.jpg)

**图里的 87.7% 是怎么算的？** 左图统计本月用量，缓存读取为 174.4M，非缓存输入为 24.4M。用 174.4 ÷（174.4 + 24.4）就得到约 87.7%。点「缓存读占比」可查看当前公式。如果 Qoder 单独记录了缓存写入，分母也会包含这部分。右侧「今日」面板只统计当天。

| 想知道什么 | 在哪里看 |
| --- | --- |
| 这个月哪个项目预估费用最高？ | 进入「明细」，选中月份，按项目比较预估费用。 |
| 用量最高的那天用了哪些模型？ | 点选 2D 或 3D 活动热力图中的日期，切到模型明细。 |
| AI 调用了多少次工具，委派了多少次子代理？ | 按软件或项目筛选，查看工具、MCP 服务、Skill 和子代理记录。 |

<details>
<summary>分享流向图时，怎么隐藏项目名？</summary>

点一下流向图右上角的眼睛，项目名就会模糊显示。软件、模型和用量仍然可见。拖动窗口左边缘或下边缘可以调整图表大小。

![开启项目隐私模式后的 Token 流向图，项目名已模糊，模型与用量仍然可见](images/project-privacy-zh-CN.jpg)

</details>

## 第一次达成里程碑是哪天？

打开「成就」，可以查看累计用量、单日峰值、连续活跃日、模型厂商和累计缓存读取这 **5 个系列的 79 个阶段**。选一枚勋章，拖动旋转，按空格翻到背面。比如图里的「云海」，背面记录了首次单日使用 1 亿 Token 的日期。

![Token Dance 成就等级、五个系列的勋章，以及云海勋章正反面和首次达成日期](images/milestones-zh-CN.jpg)

在「设置 → 通知与目标」中，还可以设置月度 Token 目标。开启通知后，解锁新勋章或达成目标时会收到提醒。首次导入历史勋章时不会发送通知。

## 你习惯怎么和 AI 分工？

你会先让 AI 多提几个方案，还是沿着一个思路往下挖？「画像」里的 **20 道情境题**会根据你的回答，从思路、反馈、起步和收尾四个方面总结协作偏好。比如 WIND「灵感采样者」喜欢让 AI 先提几个点子，再自己定稿。也可以直接打开「16 型图鉴」浏览其他角色。

![AI 协作画像问卷、WIND 灵感采样者的结果和 16 型图鉴](images/ai-profile-zh-CN.jpg)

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

统计本地用量无需填写模型 API Key。先确认这台 Mac 上有受支持的会话记录，再检查对应「数据源」是否开启、所选日期是否包含该会话。自动和手动检查更新都会访问 GitHub 公仓。

### 预估费用等于实际扣费吗？

Token Dance 根据记录到的用量和可用的模型单价估算费用。缓存读取的单价可能低于普通输入，因此用量增加时，费用未必按相同比例增加。实际账单、订阅额度和剩余配额请以服务商为准。

### 如何反馈统计问题？

请在 [Issues](https://github.com/Hyzenciaga/token-dance-releases/issues/new) 中提供应用版本、macOS 版本、使用的软件和复现步骤。截图请遮盖个人路径、项目名和凭证，不要公开上传原始会话日志。
