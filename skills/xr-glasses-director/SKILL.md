---
name: xr-glasses-director
description: Master GlassLab router skill for developing native smart-glasses and XR apps across multiple brands. Routes to 4 T1 executable code-level skills (with starter templates & API patterns) plus 14 verified hardware spec cards.
---

# GlassLab XR & Smart-Glasses Director

> **Primary Mission**: Help developers use AI to build real, compilable, optically safe apps across smart-glasses brands without SDK hallucinations.

## Tier-1 Deep Executable Skills (Full API Patterns + Starter Templates)

Always prefer these 4 code-level skills when building real apps:

| Skill Path | Target Ecosystem | Starter Template | Install Command |
|---|---|---|---|
| `skills/even-g2/SKILL.md` | **Even Realities G2** (TS + Even Hub Simulator) | `templates/even-g2-starter/` | `glasslab init --skill even-g2 --agent cursor --with-template` |
| `skills/android-xr/SKILL.md` | **Android XR** (Glimmer Display Glasses + SceneCore Headsets) | `templates/android-xr-glimmer-starter/` | `glasslab init --skill android-xr --agent cursor --with-template` |
| `skills/rayneo-x3/SKILL.md` | **RayNeo X3 / X-Series** (Android ARDK Binocular Mirroring) | `templates/rayneo-x3-starter/` | `glasslab init --skill rayneo-x3 --agent cursor --with-template` |
| `skills/unity-openxr-glasses/SKILL.md` | **Unity OpenXR Cross-Device 3D** (Quest 3 / PICO 4 Ultra / XREAL / VITURE) | `templates/unity-openxr-starter/` | `glasslab init --skill unity-openxr-glasses --agent cursor --with-template` |

## Mandatory Routing Workflow
1. **Pick the Right T1 Skill** above (or a T2/T3 hardware spec card below) and read its `SKILL.md` + `references/` before generating code.
2. **Enforce Hard Optical & Hardware Gates**:
   - Never generate 3D meshes/WebGL for 2D HUD devices (`even-g2`, `rokid-hud`, `starv-air2`, `meta-rayban-display`, `brilliant-frame`).
   - For optical waveguides (`waveguide: true`), enforce `#000000` transparent background and keep lit pixel APL within device budget (`30%–45%`).
   - Never put on-glasses password forms or `:hover`-only controls on glasses without pointer hover.
3. **Verify Assets & Projects**:
   - Run `pnpm glasslab check-asset <file> --device <id>` for `.glb/.gltf/.png/.jpg/.ktx2`.
   - Run `pnpm glasslab check-project <dir> --device <id>` for Unity/Android projects.
   - Use `unity/Assets/Editor/GlassLabBudgetValidator.cs` inside Unity Editor for live scene audits.

## 14-Device Hardware Spec Matrix

| Device ID | Model | Display | 3D Budget | Max Tex | Camera | Native SDK |
|---|---|---|---|---|---|---|
| `apple-vision-pro` | Apple Vision Pro (visionOS) | 3660×3200 | Yes (500k tris / 250 DC) | 4096px | blocked | visionOS SDK (SwiftUI + RealityKit + ARKit) / Unity PolySpatial |
| `brilliant-frame` | Brilliant Labs Frame / Halo (Open-Source Lua) | 640×400 | No (2D HUD) | 400px | allowed | Brilliant SDK (Python / Flutter / WebBluetooth) + On-Device Lua VM |
| `even-g2` | Even Realities G2 (Even Hub BLE) | 576×288 | No (2D HUD) | 200px | blocked | @evenrealities/even_hub_sdk + @evenrealities/evenhub-cli |
| `inmo-air3` | INMO Air3 (Standalone Android AR) | 1920×1080 | Yes (65k tris / 55 DC) | 1024px | allowed | INMO Air3 Unity SDK / Android Native / xg-glass-sdk |
| `meta-rayban-display` | Meta Ray-Ban Display (DAT / WebMCP) | 600×600 | No (2D HUD) | 600px | blocked | Meta Wearables Device Access Toolkit (DAT) / WebMCP |
| `pico-4-ultra` | PICO 4 Ultra (PICO OS / OpenXR) | 2160×2160 | Yes (150k tris / 100 DC) | 2048px | allowed | PICO Unity Integration SDK 3.x / PICO OpenXR SDK 1.3 |
| `quest-webxr` | Meta Quest 3 / Android XR (Native OpenXR) | 2064×2208 | Yes (150k tris / 100 DC) | 2048px | blocked | Meta XR All-in-One SDK / Unity OpenXR |
| `rayneo-x3` | RayNeo X3 Pro / X-Series | 1280×480 | Yes (60k tris / 50 DC) | 1024px | allowed | RayNeo ARDK (Android Native & Unity OpenXR) / RayNeo iO SDK |
| `rokid-hud` | Rokid Glasses / AR Lite (Android CXR) | 480×640 | No (2D HUD) | 480px | companion-only | Rokid CXR SDK (Android Kotlin/Java) |
| `samsung-android-xr` | Android XR (Headsets & Glimmer Glasses) | 2560×2560 | Yes (200k tris / 120 DC) | 2048px | allowed | Jetpack XR SDK (Compose XR / SceneCore / Glimmer) & Unity OpenXR |
| `snap-spectacles` | Snap Spectacles (Snap OS / Lens Studio) | 1280×1280 | Yes (60k tris / 50 DC) | 1024px | allowed | Snap Lens Studio + Spectacles Interaction Kit (TypeScript) |
| `starv-air2` | Meizu StarV Air2 (Flyme XR 2.0) | 640×480 | No (2D HUD) | 480px | blocked | Flyme XR 2.0 Companion / BLE Protocol |
| `viture-xr` | VITURE Pro / Luma XR + Neckband | 3840×1080 | Yes (100k tris / 80 DC) | 1024px | allowed | VITURE XR SDK for Unity (com.viture.xr) & Cross-Platform Glasses SDK |
| `xreal-sbs` | XREAL One / Air (Native 3DoF / SBS) | 3840×1080 | Yes (100k tris / 80 DC) | 1024px | allowed | XREAL SDK 3.x (Unity XR Plugin) |
