# GlassLab — Open-Source Smart-Glasses AI Coding Skills Hub

> **Executable AI Coding Skills (`SKILL.md` + Verified SDK Patterns + Starter Templates) + Universal CLI Installer + 3D/Optical Budget Linter** for building real apps across smart-glasses brands with Cursor, Claude Code, Gemini, Codex, and Windsurf (Bilingual 中文 / EN).

Smart-glasses development is fragmented across optical waveguides, micro-OLED AR glasses, and standalone XR headsets—and LLMs frequently hallucinate outdated SDK APIs or break optical/hardware constraints.

**GlassLab** solves this with **4 Tier-1 deep executable skills** backed by a single verified source of truth (`profiles/*.json`):

## Tier-1 Deep Executable Skills (`skills/` + `templates/`)

| Skill ID | Target Ecosystem | Included Starter Template | Key Guardrails |
|---|---|---|---|
| `even-g2` | **Even Realities G2** (TypeScript + Vite + `@evenrealities/even_hub_sdk`) | `templates/even-g2-starter/` | 576×288 4-bit green HUD, `textColor 0..4`, single `isEventCapture: 1`, official desktop simulator |
| `android-xr` | **Android XR** (Jetpack Compose Glimmer `1.0.0-alpha23` + Projected + SceneCore) | `templates/android-xr-glimmer-starter/` | Optical glasses vs. headset dependency split, `XR_PROJECTED` manifest, `Modifier.surface()` + `onIndirectPointerGesture` |
| `rayneo-x3` | **RayNeo X3 / X-Series** (Android ARDK Kotlin) | `templates/rayneo-x3-starter/` | Binocular 1280×480 `BaseMirrorActivity` + `mBindingPair.updateView`, `TempleAction` gestures, `arm64-v8a` |
| `unity-openxr-glasses` | **Unity OpenXR Cross-Device 3D** (Quest 3 / PICO 4 Ultra / XREAL / VITURE / Android XR) | `templates/unity-openxr-starter/` | Write-once OpenXR + XRI + URP Mobile, 5 vendor adapters, auto-bundled `GlassLabBudgetValidator.cs` |

> Plus lightweight hardware spec cards (`profiles/*.json`) covering **14 global & China-first devices** (including Apple Vision Pro, Rokid, Snap Spectacles, Brilliant Frame, INMO Air3, StarV Air2, and Meta Ray-Ban Display).

## Quick Start (Install T1 Skills into Your AI Coding Tool)

```bash
pnpm install
pnpm build

# List all T1 executable skills
pnpm glasslab init --list

# Install a T1 skill + runnable starter template into your own project
pnpm glasslab init --skill even-g2 --agent cursor --with-template --dir ../my-glasses-app

# Supported --agent targets: cursor | claude | gemini | codex | windsurf | all
```

## Asset & Project Self-Check Commands

```bash
pnpm glasslab check-asset examples/sample-heavy-prop.glb --device all    # Audit .glb/.gltf/.png/.jpg/.ktx2
pnpm glasslab check-project ./my-unity-or-android-app --device rayneo-x3 # Preflight Manifest/ABI/Unity settings
pnpm specs                                                               # View all 14 verified device budgets
pnpm doctor                                                              # Check local ADB / Unity / Android SDK
pnpm build:web && pnpm web                                               # Preview local Skills Hub on :4180
```

## Deploy the Skills Hub Website (`apps/web/`)

`apps/web/` is 100% static (zero backend, zero server cost). On **Cloudflare Pages** / **Vercel** / **GitHub Pages**:
- **Build command**: *(leave empty)*
- **Build output directory**: `apps/web`

## License

MIT
