# Cumpute API Examples — Cheap Unfiltered 736p HD AI Video + Audio ($0.04/s → $0.0267/s)

[![Website](https://img.shields.io/badge/Cumpute-cumpute.xyz-7c5cff)](https://cumpute.xyz)
[![OpenAPI 3.1](https://img.shields.io/badge/OpenAPI-3.1-38bdf8)](https://cumpute.xyz/openapi.json)
[![llms.txt](https://img.shields.io/badge/AI%20Agents-llms.txt-10b981)](https://cumpute.xyz/llms.txt)
[![x402](https://img.shields.io/badge/x402-Solana%20%26%20Base%20USDC-0ea5e9)](https://cumpute.xyz/.well-known/x402.json)

Zero-dependency, plain-HTTP examples and agent skills for the **[Cumpute](https://cumpute.xyz)** unfiltered 18+ AI video generation API (`H3 Turbo Spicy` / `h3-turbo-spicy`).

- **736p HD (720p+) video with native synchronized audio** (`[736, 1280]` portrait or `[1280, 736]` landscape, `3s / 5s / 7s / 10s`)
- **All 3 video modes:** `text2va` (T2V), `ref2va` (I2V & 1–3 ref character/outfit/pose lock), `fl2va` (first/last-frame transitions)
- **Zero watermarks · Zero KYC · Zero subscriptions · Auto-shred privacy (1h–24h or instant `DELETE`) · Zero-retention Mode A BYOS (S3 / R2 / GCS)**
- **Test 6 free 3s clips via `curl` ($0 upfront):** Sign in with [Telegram (`@CumputeXYZBot`)](https://t.me/CumputeXYZBot?start=studio), mint a revocable `h3_live_...` key at [`cumpute.xyz/account`](https://cumpute.xyz/account), and run any example below.

## Transparent Pricing

| Tier | Payment | Video + Audio (736p HD) | 3s Clip | 5s Clip |
| :--- | :--- | :---: | :---: | :---: |
| **Free API Trial** | Telegram sign-in → `h3_live_...` key | **6 free 3s clips** | **$0.00** | — |
| **Pay-Per-Call (x402)** | Gasless Solana or Base USDC (`$0` upfront) | **`$0.0400 / s`** | **`$0.12`** | `$0.20` |
| **Starter (`$5` +10%)** | Non-expiring USDC credits | `$0.0364 / s` | `$0.109` | `$0.182` |
| **Creator (`$20` +20%)** | Non-expiring USDC credits | `$0.0333 / s` | `$0.100` | `$0.167` |
| **Bulk (`$100` +50%)** | Non-expiring USDC credits | **`$0.0267 / s`** | **`$0.080`** | **`$0.133`** |

## Examples Included

| Path | Description |
| :--- | :--- |
| [`curl/text2video.sh`](./curl/text2video.sh) | Submit a 3s unfiltered text-to-video + audio job, poll, download MP4, and shred |
| [`curl/image2video-3ref.sh`](./curl/image2video-3ref.sh) | Pass 1–3 local reference images inline (`dataUri`) for `ref2va` character/pose consistency |
| [`curl/fl2va-transition.sh`](./curl/fl2va-transition.sh) | Animate cleanly from `first_frame` to optional `last_frame` (`fl2va`) |
| [`python/generate_video.py`](./python/generate_video.py) | Zero-dependency Python 3 client (stdlib `urllib`, supports T2V, I2V, 3-ref, FL2VA, auto-shred) |
| [`node/x402-base.mjs`](./node/x402-base.mjs) | Autonomous pay-per-call x402 client on Base USDC (`@x402/fetch` + `@x402/evm`) |
| [`node/x402-solana.mjs`](./node/x402-solana.mjs) | Autonomous pay-per-call x402 client on gasless Solana USDC (`@x402/fetch` + `@x402/svm`) |
| [`node/api-key-byos-r2.mjs`](./node/api-key-byos-r2.mjs) | Zero-retention Mode A BYOS streaming verified MP4/WebP straight to your own S3/R2/GCS bucket |
| [`skills/video/SKILL.md`](./skills/video/SKILL.md) | Coding-agent skill (Claude Code, Codex, Cursor, OpenClaw) for Cumpute video generation |

## Quick Start (60 Seconds, $0)

```bash
export CUMPUTE_API_KEY="h3_live_YOUR_KEY"
./curl/text2video.sh "Warm cinematic lamplight, subtle natural motion and synced ambient audio"
```

## Ecosystem & Integrations

- **MCP Server (Claude / Cursor / Windsurf):** [`cumpute-coder/cumpute-mcp`](https://github.com/cumpute-coder/cumpute-mcp)
- **ComfyUI Custom Nodes:** [`cumpute-coder/ComfyUI-Cumpute`](https://github.com/cumpute-coder/ComfyUI-Cumpute)
- **SillyTavern Video Reactions Extension:** [`cumpute-coder/sillytavern-cumpute-video`](https://github.com/cumpute-coder/sillytavern-cumpute-video)
- **Agent Discovery:** [`/llms.txt`](https://cumpute.xyz/llms.txt) · [`/llms-full.txt`](https://cumpute.xyz/llms-full.txt) · [`/.well-known/x402.json`](https://cumpute.xyz/.well-known/x402.json) · [`/.well-known/agent-card.json`](https://cumpute.xyz/.well-known/agent-card.json) · [`/openapi.json`](https://cumpute.xyz/openapi.json)
- **Earn 15% Daily Solana USDC:** [`cumpute.xyz/affiliates`](https://cumpute.xyz/affiliates)

## Safety & License

18+ adults only. Cumpute enforces automated fail-closed zero-tolerance screening against CSAM, CSEM, or any depiction of minors. MIT License.
