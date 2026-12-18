---
name: glasslab-even-g2
tier: t1-deep
description: Executable AI development skill for Even Realities G2 smart glasses using @evenrealities/even_hub_sdk (TypeScript + Vite + Even Hub Simulator). Use when building, debugging, or testing lightweight 2D optical HUD apps for Even G2.
---

# Even Realities G2 — Executable AI Development Skill (T1)

> **Verified Stack**: TypeScript + Vite + `@evenrealities/even_hub_sdk` + `@evenrealities/evenhub-simulator` (Even Hub contract `edition: "202601"`, verified 2026-12).
> **Template Available**: `templates/even-g2-starter/` (run `glasslab init --skill even-g2 --with-template`).

## 1. Mandatory Architecture & Hard Constraints

Before writing a single line of code, enforce these hardware & SDK red lines:

1. **Architecture**: Everything runs as a web app inside the **Even App WebView** on the paired phone; the Even G2 glasses act as a BLE 5.2 dual-lens optical display + 4-mic array + temple touchpads + optional R1 ring.
2. **NO 3D / WebGL / DOM-on-Glasses**: The glasses do **NOT** render HTML/CSS directly. Your WebView calls `EvenAppBridge` container APIs (`createStartUpPageContainer`, `rebuildPageContainer`, `textContainerUpgrade`, `updateImageRawData`).
3. **Display & Color Physics**:
   - Canvas: **`576 × 288` px** (`landscape`), coordinate origin at **top-left `(0, 0)`**.
   - Color: **4-bit monochrome green** (`16` shades). Pure black (`#000000`) is transparent.
   - `textColor` in SDK accepts integer brightness levels **`0..4`** (omit to use default `4`; values outside `0..4` throw before calling native!).
   - Keep active lit area **APL <= 30%** to prevent eye fatigue, optical glow, and battery drain.
4. **Container & Event Capture Rules**:
   - `containerTotalNum`: **`1` to `12`** (`textObject`: max `8`).
   - **Exactly ONE container** per page should set `isEventCapture: 1` to receive temple/R1 ring input.
   - **Never** assume hover states or on-glasses password/text keyboard input. Use phone WebView for settings/auth, and glasses containers for glanceable output + discrete click/scroll.
   - Image containers must call `updateImageRawData` *after* container creation (grayscale bytes, LZ4-compressed internally by SDK).

## 2. Step-by-Step Build Workflow for AI Agents

Follow this exact 5-step loop when a user asks you to build an Even G2 app:

### Step 1: Scope the Glasses vs. Phone Split
- **On Glasses (`576×288`)**: Glanceable HUD (teleprompter, live captions, timer, notifications, checklist, AI assistant reply). Max 3–4 short lines per text container, high contrast, discrete click/double-click/scroll actions.
- **On Phone WebView (`index.html`)**: Configuration UI, API keys, OAuth login, long-form input, and live debug mirror.

### Step 2: Scaffold from the Verified Starter
Either copy `templates/even-g2-starter/` or initialize:
```bash
npm create vite@latest my-even-app -- --template vanilla-ts
cd my-even-app
npm install @evenrealities/even_hub_sdk@latest
```
Ensure `app.json` includes `"edition": "202601"` and `min_sdk_version` matching your installed `@evenrealities/even_hub_sdk`.

### Step 3: Implement Bridge Lifecycle (`src/main.ts`)
Read `references/api-patterns.md` for exact verified imports and code:
1. Always `await waitForEvenAppBridge()` first.
2. Subscribe to `bridge.onEvenHubEvent(...)` **before or right after** creating the startup page.
3. Call `bridge.createStartUpPageContainer(...)` once to mount the initial layout.
4. For live text updates (timers, streaming AI text, captions), use `bridge.textContainerUpgrade(...)` with the **exact same `containerID` and `containerName`** — do NOT call `rebuildPageContainer` on every tick!
5. Handle `event.sysEvent` safely using `sysEvent.eventType ?? OsEventTypeList.CLICK_EVENT` and inspect `eventSource` (`GLASSES_R`, `GLASSES_L`, `RING`) when needed.

### Step 4: Verify in Official Even Hub Simulator (Zero Hardware Needed)
```bash
npm install -g @evenrealities/evenhub-cli @evenrealities/evenhub-simulator
npm run dev
# In another terminal, launch the official simulator pointing to your Vite dev URL
evenhub-simulator
```

### Step 5: Asset & Package Preflight
- Any custom bitmap/icon sent via `updateImageRawData` must be `<= 200px` wide and pre-converted to 4-bit grayscale (`0..15` / `0..255` quantized).
- Run GlassLab asset check on any local image assets:
  ```bash
  npx glasslab check-asset ./assets/icon.png --device even-g2
  ```
- Pack for Even Hub distribution using `evenhub pack` (let CLI auto-derive `min_app_version` from SDK version).

## 3. Troubleshooting Playbook (Common AI & Dev Pitfalls)

| Symptom | Root Cause | Fix |
|---|---|---|
| Counter / text updates, then text disappears | `textContainerUpgrade` passed a `containerID` or `containerName` that doesn't match `createStartUpPageContainer` | Store container IDs & names as shared `const` identifiers and reuse them verbatim |
| SDK throws before native call on text color | `textColor` passed a hex string (`"#00FF00"`) or integer `> 4` | Pass only integer `0..4` or omit `textColor` to keep default brightness `4` |
| Temple tap / R1 ring events never fire | `isEventCapture: 1` omitted or set on multiple containers | Set `isEventCapture: 1` on **exactly one** container per page |
| Glasses MIC returns no audio | `audioControl(true, AudioInputSource.Glasses)` called before startup page exists | Call `createStartUpPageContainer(...)` first, then enable `audioControl` |
| Custom menu rejected | `menuItems.length > 10`, `itemID === 0`, duplicate `itemID`, or `itemName > 32` UTF-8 bytes | Keep `<= 10` items, non-zero unique `itemID`s, and short labels (`<= 32` UTF-8 bytes) |
| Blank screen in regular desktop browser | `waitForEvenAppBridge()` hangs outside Even App WebView / Simulator | Add a dev timeout/fallback preview in the phone WebView so local Vite UI still renders outside the simulator |

## 4. Reference Files
- Verified SDK code patterns: `references/api-patterns.md`
- Runnable Vite + TS starter: `templates/even-g2-starter/`
- Official docs: https://hub.evenrealities.com/docs/get-started/quickstart/first-app
