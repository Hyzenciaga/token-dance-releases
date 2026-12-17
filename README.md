# Token Dance — AI token usage tracker for macOS

[![Latest release](https://img.shields.io/github/v/release/Hyzenciaga/token-dance-releases?display_name=tag&label=release&logo=github&color=7254df)](https://github.com/Hyzenciaga/token-dance-releases/releases/latest "Latest macOS release")
[![Total DMG downloads](https://img.shields.io/github/downloads/Hyzenciaga/token-dance-releases/Token-Dance-macOS-arm64.dmg?displayAssetName=false&label=DMG%20downloads&color=13856f)](https://github.com/Hyzenciaga/token-dance-releases/releases "DMG downloads across all releases, excluding updater files")
![Estimated README views](https://hits.sh/github.com/Hyzenciaga/token-dance-releases.svg?style=flat&label=README%20hits&color=347bc5 "Badge requests across both languages, not unique visitors")
[![GitHub stars](https://img.shields.io/github/stars/Hyzenciaga/token-dance-releases?label=stars&color=d1952b&style=flat)](https://github.com/Hyzenciaga/token-dance-releases/stargazers "GitHub stargazers")

**[Download for Apple Silicon (.dmg)](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg)** · [简体中文](README.zh-CN.md) · [Install with an AI assistant](INSTALL.md) · [Releases](https://github.com/Hyzenciaga/token-dance-releases/releases)

Token Dance tracks **token usage and estimated costs** for Claude Code, OpenAI Codex, Qoder and other AI coding tools in the macOS menu bar. It reads local session logs. Open the flow chart to see which project used which model and how much input came from cache.

![Token Dance overview with daily usage, project flow, model costs, interactive medals, AI profiles, receipts and reports](images/token-dance-overview-en.jpg)

*Screenshots use sample data. Monthly coins and the two app-specific badge collections are concepts.*

## Install on your Mac

**With an AI assistant** — Send this to a coding assistant with terminal access on your Mac.

> Please install and open Token Dance from https://github.com/Hyzenciaga/token-dance-releases using its INSTALL.md. Keep any existing installation. If macOS needs my confirmation, walk me through it.

The [installer](install.sh) uses built-in tools on macOS 12 or later. It checks the download and puts the app in `~/Applications`. No Homebrew, Node.js or manual dragging required.

**With Finder** — Open the [latest DMG](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg), drag Token Dance into Applications and open it. Look for the menu bar icon at the top of the screen.

**First launch** — The current alpha is not notarized by Apple. If macOS cannot verify the developer, read the [first-launch guide](INSTALL.md#first-launch) before deciding whether to open it.

**Upgrading from alpha.5?** Run **Settings → Check for updates** once or download the [latest DMG](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg). In alpha.1, look under **More**.

## What do the menu bar icons mean?

The star is the everyday icon. Stacked medals appear on first import, and a single medal marks a new achievement. An orange arrow signals an available update. If a medal is still unread, the arrow appears in its upper-right corner.

![Four Token Dance menu bar states, an unread medal with an update arrow, the version button, and settings. The alpha.7 update is simulated](images/menu-bar-en.jpg)

- **Update the app.** Starting with alpha.6, Token Dance checks every six hours by default and catches up after sleep. Click the version at the top of the panel, confirm **Download & Install**, then choose when to restart. You can turn off automatic checks in **Settings → General**.
- **Find a hidden icon.** If the menu bar is crowded, reopen Token Dance from Spotlight or Finder to bring up the panel. You can also enable **Show Token Dance in the Dock** under **Settings → General**.
- **Get notified.** Enable macOS notifications in **Settings → Notifications & goals** for alerts when an update is available and when installation finishes. You can mute notification sounds separately.

## Where did my tokens go?

Open **Flow** to follow a path on the Sankey diagram from a coding tool to a project, model and token type. Select a project to isolate it, or hover over a connection to see its contribution.

![Monthly token flow by tool, project and model alongside the Today panel with activity rings and project timelines](images/token-flow-en.jpg)

**Where does 87.7% come from?** The monthly chart shows 174.4M cache reads and 24.4M uncached input tokens. Dividing 174.4 by (174.4 + 24.4) gives a cache read rate of about 87.7%. Click **Cache read rate** to see the formula for your selection. If Qoder reports cache writes separately, they also count toward the denominator. The Today panel on the right covers one day.

| Question | Where to look |
| --- | --- |
| Which project cost the most this month? | Open **Details**, select the month and compare projects by estimated cost. |
| Which models did I use on a busy day? | Pick a day in the 2D or 3D activity heatmap, then view the model breakdown. |
| How often did an agent call a tool? | Filter by app or project, then inspect tool calls, MCP servers, skills and subagent activity where recorded. |

<details>
<summary>How can I hide project names before sharing a screenshot?</summary>

Click the eye in the upper-right corner of Flow to blur project names. Apps, models and token counts stay visible. Drag the left or bottom edge to resize the chart.

![Project privacy in Flow blurs project names while keeping model names and usage visible](images/project-privacy-en.jpg)

</details>

## When did I first reach a milestone?

Open **Awards** to explore **79 stages across five series** covering lifetime tokens, peak daily usage, active streaks, model makers and cache reads. Drag a medal to rotate it or press Space to flip it over. The back of *Sea of Clouds*, for example, shows the first day you used 100 million tokens.

![Token Dance rank and five medal series alongside the front and dated back of Sea of Clouds](images/milestones-en.jpg)

You can also set a monthly token goal in **Settings → Notifications & goals**. With notifications enabled, you’ll get an alert when you earn a new medal or reach your goal. The initial import is silent.

## How do you work with AI?

Do you ask AI for several options or explore one idea in depth? Answer **20 questions** in **Profile** to see how you approach ideas, what feedback you prefer and who starts and finishes the work. WIND, *The Sampler*, likes AI to suggest several starting points and prefers to write the final version. You can also browse all 16 profiles without taking the quiz.

![AI collaboration quiz, a sample WIND result and the directory of 16 profiles](images/ai-profile-en.jpg)

## Usage receipts and AI reports

Save a receipt for today, this week, this month or all time. Monthly and yearly reports show your most-used models, peak day, cache reads and activity streaks.

![Token Dance daily receipt with cost per model, annual model mix and yearly AI usage report](images/usage-receipt-en.jpg)

<details>
<summary>View all six annual report cards</summary>

![Annual AI usage, model mix, peak day, prompt cache reads, activity streaks and yearly totals](images/report-cards-en.jpg)

</details>

## Frequently asked questions

### Which coding tools can I track?

Token Dance reads local records from **Claude Code, OpenAI Codex, Google Antigravity, Qoder Desktop, Gemini CLI, OpenCode, WorkBuddy, Kimi and DeepSeek Harness**. Available metrics depend on what each tool records. An app can report token totals without recording individual tool calls.

### Do I need an API key?

Local usage tracking needs no provider API key. If the panel is empty, run a session in a supported tool on this Mac, check **Sources** and confirm the selected date range. Both automatic and manual update checks contact the public GitHub repository.

### Is the estimated cost my subscription bill?

Token Dance multiplies logged usage by available model prices. Your invoice, plan allowance and remaining quota come from the provider. A high token count can include a large share of lower-priced cached input.

### What should I share in a bug report?

[Open an issue](https://github.com/Hyzenciaga/token-dance-releases/issues/new) with the app version, macOS version, affected tool and steps to reproduce. Remove private paths, project names and credentials from screenshots. Keep raw session logs private.
