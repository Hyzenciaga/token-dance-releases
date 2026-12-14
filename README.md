# Token Dance — AI token usage tracker for macOS

[![Latest release](https://img.shields.io/github/v/release/Hyzenciaga/token-dance-releases?display_name=tag&label=release&logo=github&color=7254df)](https://github.com/Hyzenciaga/token-dance-releases/releases/latest "Latest macOS release")
[![Total DMG downloads](https://img.shields.io/github/downloads/Hyzenciaga/token-dance-releases/Token-Dance-macOS-arm64.dmg?displayAssetName=false&label=DMG%20downloads&color=13856f)](https://github.com/Hyzenciaga/token-dance-releases/releases "DMG downloads across all releases, excluding updater files")
![Estimated README views](https://hits.sh/github.com/Hyzenciaga/token-dance-releases.svg?style=flat&label=README%20hits&color=347bc5 "Badge requests across both languages, not unique visitors")
[![GitHub stars](https://img.shields.io/github/stars/Hyzenciaga/token-dance-releases?label=stars&color=d1952b&style=flat)](https://github.com/Hyzenciaga/token-dance-releases/stargazers "GitHub stargazers")

**[Download for Apple Silicon (.dmg)](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg)** · [简体中文](README.zh-CN.md) · [Install with an AI assistant](INSTALL.md) · [Releases](https://github.com/Hyzenciaga/token-dance-releases/releases)

Token Dance tracks **token usage and estimated costs** for Claude Code, OpenAI Codex, Qoder and other AI coding tools in the macOS menu bar. It reads local session logs. Open the flow chart to see which project used which model and how much input came from cache.

![Token Dance development preview with activity rings, project timelines, token flow, model costs, medals and shareable reports](images/token-dance-overview-en.jpg)

*These screenshots show a development build with sample data. The [latest public release](https://github.com/Hyzenciaga/token-dance-releases/releases/latest) may look different. Monthly coins and the two app-specific badge collections are concepts.*

## Install on your Mac

**With an AI assistant** — Send this to a coding assistant with terminal access on your Mac.

> Please install and open Token Dance from https://github.com/Hyzenciaga/token-dance-releases using its INSTALL.md. Keep any existing installation. If macOS needs my confirmation, walk me through it.

The [installer](install.sh) uses built-in tools on macOS 12 or later. It checks the download and puts the app in `~/Applications`. No Homebrew, Node.js or manual dragging required.

**With Finder** — Open the [latest DMG](https://github.com/Hyzenciaga/token-dance-releases/releases/latest/download/Token-Dance-macOS-arm64.dmg), drag Token Dance into Applications and open it. Look for the menu bar icon at the top of the screen.

**First launch** — The current alpha is not notarized by Apple. If macOS cannot verify the developer, read the [first-launch guide](INSTALL.md#first-launch) before deciding whether to open it. To check for updates, open **Settings → Check for updates**. In alpha.1, look under **More**.

## Where did my tokens go?

Open **Flow** to follow a path on the Sankey diagram from a coding tool to a project, model and token type. Select a project to isolate it, or hover over a connection to see its contribution.

![Monthly token flow by tool, project and model alongside the Today panel with activity rings and project timelines](images/token-flow-en.jpg)

In the monthly flow chart, cache reads make up **86.5% of all tokens**. The **88.2% cache read rate** uses a smaller total. It divides cache reads by the sum of cache reads and uncached input, excluding output and cache writes. The Today panel on the right covers a single day.

| Question | Where to look |
| --- | --- |
| Which project cost the most this month? | Open **Details**, select the month and compare projects by estimated cost. |
| Which models did I use on a busy day? | Pick a day in the 2D or 3D activity heatmap, then view the model breakdown. |
| How often did an agent call a tool? | Filter by app or project, then inspect tool calls, MCP servers, skills and subagent activity where recorded. |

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

Local usage tracking needs no provider API key. If the panel is empty, run a session in a supported tool on this Mac, check **Sources** and confirm the selected date range. On-demand update checks contact GitHub.

### Is the estimated cost my subscription bill?

Token Dance multiplies logged usage by available model prices. Your invoice, plan allowance and remaining quota come from the provider. A high token count can include a large share of lower-priced cached input.

### What should I share in a bug report?

[Open an issue](https://github.com/Hyzenciaga/token-dance-releases/issues/new) with the app version, macOS version, affected tool and steps to reproduce. Remove private paths, project names and credentials from screenshots. Keep raw session logs private.
