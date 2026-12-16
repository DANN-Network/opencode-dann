<p align="center">
  <img src="https://raw.githubusercontent.com/dann-dev/opencode-dann/main/assets/El.png" width="160" alt="DANN" />
</p>

<h1 align="center">DANN</h1>

<p align="center">
  <b>OpenCode &amp; MiMo Code upgrade layer</b><br>
  Anti-slop enforcement · 25 security domains · design craft · web search · OCR · MCP · memory · PR automation
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-brightgreen?style=flat-square" alt="License"></a>
  <a href="https://github.com/dann-dev/opencode-dann"><img src="https://img.shields.io/badge/version-v2.0.0-blueviolet?style=flat-square" alt="Version"></a>
  <img src="https://img.shields.io/badge/platform-linux%20%7C%20macOS%20%7C%20windows-orange?style=flat-square" alt="Platform">
  <a href="https://bun.sh"><img src="https://img.shields.io/badge/runtime-bun-fbf0df?style=flat-square&logo=bun&logoColor=black" alt="Bun"></a>
</p>

---

DANN is a plugin and skill pack for **OpenCode** (primary target) and **MiMo Code**,
with experimental adapters for Claude Code and OpenAI Codex. It ships 779 security
skills, 150 design systems, 115 HTML templates, and 23 craft rulebooks — plus the
tooling to actually use them.

## Contents

- [What's new in 2.0](#whats-new-in-20)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Security suite](#security-suite)
- [Design suite](#design-suite)
- [Model routing](#model-routing)
- [Anti-slop rules](#anti-slop-rules)
- [Configuration](#configuration)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [Uninstall](#uninstall)
- [Security](#security)

---

## What's new in 2.0

| Change | Detail |
|---|---|
| **Renamed** | `opencode-hexz` → `opencode-dann`, package and every tool/command |
| **10 new security domains** | Hacking ops, privilege escalation, Active Directory, wireless/hardware, cloud/container escape, CI/CD supply chain, mobile, AI/LLM security, social engineering, payload & C2 — 25 domains total |
| **Design craft expanded** | 10 new rulebooks: layout & grid, motion, pixel discipline, typographic rhythm, dark mode, responsive, microcopy, data viz, design review, anti-slop expanded |
| **6 new design templates** | `dann-dashboard`, `dann-pricing`, `dann-auth`, `dann-docs`, `dann-commerce`, `dann-app` — each with a production-grade `example.html` |
| **Menus fixed** | `/models`, `/route`, `/menu`, `/status`, `/doctor` now work in OpenCode and MiMo; installer no longer crashes on the target menu |
| **Adapter bug fixed** | MiMo/Codex/Claude adapters resolved skills by the wrong field, so domain lookups always fell back to "not found" |
| **MiMo parity** | MiMo's `dann_design` now reads craft rules, design systems, and templates like the OpenCode version |
| **Versions** | Dependencies pinned to current releases; Node 18+ and Bun 1.0+ supported |

## Features

| | |
|---|---|
| **Anti-slop engine** | Banned filler words, forced technical writing, varied sentence structure, visual slop checklist |
| **Security suite** | 25 domains, 779 skills, MITRE ATT&CK / NIST CSF 2.0 / OWASP Top 10 mappings |
| **Design suite** | 150 design systems, 115 templates, 23 craft rulebooks, 10 anti-slop gates |
| **Web search** | DuckDuckGo → SearXNG → Chromium fallback chain, cached and rate-limited |
| **Image OCR** | Text extraction from screenshots, errors, diagrams (tesseract.js) |
| **Screenshots** | Full-page capture, device emulation, custom CSS (Puppeteer) |
| **MCP** | Connect to Model Context Protocol servers for DB, filesystem, and API access |
| **Marketplace** | Install community plugins and skills from GitHub or npm |
| **PR workflow** | Status, diff, and AI-generated pull request descriptions |
| **Persistent memory** | Project context, preferences, and session summaries survive restarts |
| **Model routing** | Per-task model routing with keyword rules |
| **Build workflow** | Enforced research → plan → simulate → build → scan → review |
| **MiMo adapter** | 14 native tools via `.mimocode/tools/`, auto-detected |

## Installation

### Prerequisites

- [Bun](https://bun.sh) 1.0+ (or Node 18+ for the MiMo/Codex/Claude adapters)
- [OpenCode](https://opencode.ai) or [MiMo Code](https://mimo.xiaomi.com/mimocode/start)

### Quick install

```bash
# OpenCode, project-local (./.opencode/)
./install.sh

# OpenCode, global (~/.config/opencode/)
./install.sh -g

# Both
./install.sh -b

# MiMo Code
./install.sh --mimo -g

# Claude Code (experimental)
./install.sh --claude -g

# OpenAI Codex (experimental)
./install.sh --codex -g
```

Non-interactive:

```bash
./install.sh -g -y
```

Windows:

```bat
install.bat
```

### Manual install

```bash
bun install
bun run build
mkdir -p .opencode/plugins/dann
cp dist/dann.js .opencode/plugins/dann/index.js
cp src/dann.ts .opencode/plugins/dann/index.ts
cp src/shared.ts .opencode/plugins/dann/shared.ts
cp -r src/design src/cybersecurity .opencode/plugins/dann/
```

Then add the plugin to `opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["./.opencode/plugins"]
}
```

## Usage

### Activate / deactivate

```
/active     Engage DANN (senior-engineer + anti-slop mode)
/off        Revert to default behaviour
/menu       Show commands, tools, and quickstart
/models     Model routing configuration
/route ...  Routing control
/status     Runtime status
/doctor     Health check
```

### Tools

| Tool | Description |
|---|---|
| `dann_search` | Web search — DuckDuckGo → SearXNG → Chromium |
| `dann_scan` | Security audit: injection, XSS, secrets, deps, CVSS v3.1 |
| `dann_design` | Design scaffold with craft rules, design systems, templates |
| `dann_image` | OCR text extraction from images |
| `dann_webss` | Website screenshots via Puppeteer |
| `dann_cyber` | 25 security domains + 779 skills + framework mappings |
| `dann_mcp` | MCP server management |
| `dann_memory` | Persistent memory (get/set/list/clear) |
| `dann_pr` | Git PR workflow |
| `dann_mkp` | Plugin and skill marketplace |
| `dann_status` | Active state, uptime, search count |
| `dann_doctor` | Runtime, scanner, browser, git readiness |
| `dann_sim` | Simulation sandbox before destructive actions |
| `dann_codebase` | Generate `codebase.md` with file connections |

### Examples

```text
dann_cyber list=true
dann_cyber domain=hacking_ops
dann_cyber domain=active_directory
dann_cyber query=kerberoast

dann_design brief="Analytics dashboard for a payments team" \
            template=dann-dashboard \
            design_system=linear-app \
            save=preview/index.html

dann_scan target=src mode=full
dann_sim name=refactor-auth plan="Move auth into src/auth" files="src/auth.ts,src/app.ts"
```

## Security suite

25 domains, 779 skills (25 curated domains + 754 specialist skills).

### Core (01–15)

| # | Domain | Folder |
|---|---|---|
| 01 | Reconnaissance & OSINT | `01-recon-osint` |
| 02 | Vulnerability Scanning & Assessment | `02-vulnerability-scanner` |
| 03 | Exploit Development & Payload Engineering | `03-exploit-development` |
| 04 | Reverse Engineering & Binary Analysis | `04-reverse-engineering` |
| 05 | Malware Analysis & Sandboxing | `05-malware-analysis` |
| 06 | Threat Hunting & IOC Analysis | `06-threat-hunting` |
| 07 | Incident Response & Digital Forensics | `07-incident-response` |
| 08 | Network Security & Traffic Analysis | `08-network-security` |
| 09 | Web Application Security Testing | `09-web-security` |
| 10 | Cloud Security & Container Hardening | `10-cloud-security` |
| 11 | CSOC Operations & Playbook Automation | `11-csoc-automation` |
| 12 | Log Analysis & SIEM Integration | `12-log-analysis` |
| 13 | Cryptographic Analysis & Assessment | `13-crypto-analysis` |
| 14 | Red Team Operations | `14-red-team-ops` |
| 15 | Blue Team Defense & Hardening | `15-blue-team-defense` |

### Added in 2.0 (16–25)

| # | Domain | Folder |
|---|---|---|
| 16 | Hacking Operations & Full Kill Chain | `16-hacking-ops` |
| 17 | Privilege Escalation | `17-privilege-escalation` |
| 18 | Active Directory & Entra ID | `18-active-directory` |
| 19 | Wireless & Hardware | `19-wireless-hardware` |
| 20 | Cloud & Container Escape | `20-cloud-container-escape` |
| 21 | CI/CD & Supply Chain | `21-cicd-supply-chain` |
| 22 | Mobile App Security | `22-mobile-app-security` |
| 23 | AI / LLM Security | `23-ai-llm-security` |
| 24 | Social Engineering | `24-social-engineering` |
| 25 | Payload Engineering & C2 | `25-payload-c2` |

Each domain ships:

```
16-hacking-ops/
├── SKILL.md                  # full playbook, tooling, opsec, reporting
├── examples/example_usage.md # worked engagement
└── scripts/*.py              # runnable helpers
```

Mappings live in `src/cybersecurity/mappings/` (MITRE ATT&CK navigator layer,
NIST CSF 2.0, OWASP).

## Design suite

| Directory | Count | Purpose |
|---|---|---|
| `src/design/craft/` | 23 | Universal craft rules (typography, colour, motion, layout, a11y, anti-slop) |
| `src/design/design-systems/` | 150 | Brand visual languages (`DESIGN.md` per system) |
| `src/design/design-templates/` | 115 | Artifact shapes with `SKILL.md` + `example.html` |

### New templates in 2.0

| Template | What you get |
|---|---|
| `dann-dashboard` | Dense analytics dashboard: KPI row, chart grid, data table |
| `dann-pricing` | Three-tier pricing with annual toggle and comparison table |
| `dann-auth` | Sign in / sign up with validation states and providers |
| `dann-docs` | Documentation layout: sidebar, TOC, code blocks with copy |
| `dann-commerce` | Product grid, filters, cart drawer |
| `dann-app` | Mobile app shell: tabs, feed, floating action |

### New craft rulebooks in 2.0

`layout-grid` · `motion-discipline` · `pixel-discipline` · `typographic-rhythm` ·
`dark-mode` · `responsive-breakpoints` · `microcopy` · `data-visualization` ·
`design-review` · `anti-slop-expanded`

## Model routing

Routing maps task keywords to models. Off by default.

```text
/route enable
/route add gpt-4o design,ui,typography
/route add claude-3-opus security,audit,exploit
/route list
/route remove 1
/route disable
```

Routes are stored in the DANN memory file and survive restarts.

## Anti-slop rules

DANN rejects the standard AI output signature:

**Copy** — no "delve", "leverage", "robust", "seamless", "elevate", "supercharge",
"game-changing", no exclamation marks in errors, no lorem ipsum.

**Visual** — no default indigo, no purple→blue gradient hero, no glassmorphism
everywhere, no emoji icons, no three identical feature cards, no rounded-3xl on
every element, no shadow + border + gradient on one card.

**Structure** — no hero + 3 features + testimonial + CTA template with no
variation, no 30-link footer, no "Welcome to your dashboard!" as an empty state.

Full rules: `src/design/craft/anti-slop-expanded.md` and
`src/design/craft/design-review.md`.

## Configuration

### opencode.json / mimocode.json

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["./.opencode/plugins"]
}
```

### Data storage

| Runtime | Path |
|---|---|
| OpenCode | `~/.config/opencode/dann-memory.json` |
| MiMo | `~/.config/mimocode/dann-memory.json` |

Simulations are written to `.sims/simscode-<name>/` inside the project.

### Environment

| Variable | Purpose |
|---|---|
| `DANN_DESIGN_DIR` | Override the design directory (MiMo adapter) |
| `BUN_INSTALL` | Bun install prefix (used by `install.sh`) |

## Development

```bash
bun install
bun run typecheck     # tsc --noEmit
bun run build         # dist/dann*.js
bun test              # 12 tests
bun run lint          # biome
bun run verify        # typecheck + build + test
```

Layout:

```
src/
├── dann.ts           # OpenCode plugin
├── dann-mimo.ts      # MiMo Code adapter
├── dann-codex.ts     # Codex adapter (experimental)
├── dann-claude.ts    # Claude Code adapter (experimental)
├── shared.ts         # path/URL/HTML helpers
├── design/           # craft, design-systems, design-templates
└── cybersecurity/    # skills, skills-mukul, mappings
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| `bun: command not found` | `curl -fsSL https://bun.sh/install \| bash` and add `~/.bun/bin` to `PATH` |
| Tools return "DANN not active" | Type `/active` first |
| `dann_cyber domain=x` returns "not found" | Run `dann_cyber list=true`; domain ids use underscores (`hacking_ops`) |
| Design tool returns "template not found" | Check `src/design/design-templates/<slug>/` exists; pass the folder name exactly |
| Screenshots fail | `npx puppeteer browsers install chrome` |
| MiMo does not load the plugin | Ensure `.mimocode/tools/dann.js` exists and restart MiMo |
| Installer exits on the target menu | Fixed in 2.0 — verify you are running the 2.0 `install.sh` |

## Uninstall

```bash
./uninstall.sh          # project-local
./uninstall.sh -g       # global
./uninstall.sh --mimo -g
```

Windows: `uninstall.bat`.

## Security

- All file writes are constrained to the project directory.
- Screenshot URLs reject localhost and private ranges.
- Secrets are redacted before being written to memory.
- Directory secret scanning is on by default for `dann_scan`.
- Destructive actions should be simulated first with `dann_sim`.
- MCP connections are explicit; no automatic server trust.

Report issues via the repository issue tracker. Do not include live credentials
in reports — use the redaction helpers in `src/shared.ts`.

---

<p align="center">MIT © DANN · Built for OpenCode and MiMo Code</p>
