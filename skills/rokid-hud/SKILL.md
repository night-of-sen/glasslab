---
name: glasslab-rokid-hud
description: Verified native development rules, optical limits, and 3D/asset budgets for Rokid Glasses / AR Lite (Android CXR) (Rokid Glasses / AR Lite（Android CXR）). Auto-synced from profiles/rokid-hud.json (verified 2026-12-17).
---

# Rokid Glasses / AR Lite (Android CXR) — Rokid Glasses / AR Lite（Android CXR）

> **Single Source of Truth**: Auto-generated from `profiles/rokid-hud.json` (Last Verified: `2026-12-17`, Vendor: Rokid, Region: china-first).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `480x640` (portrait, `green-monochrome`, `8-bit`, SBS: `none`)
- **Optics**: Waveguide=`true` | Black Is Transparent=`true` | FOV ~`23°` | Max APL=`35%`
- **Permissions**: Camera=`companion-only` | Microphone=`companion-only` | Hover=`false` | On-Glasses Password=`false`
- **Primary Input**: temple-tap

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **NO (2D Optical HUD Only — reject 3D meshes)**
- **Max Draw Calls / Containers**: <= `16`
- **Max Texture / Image**: `480px` | Power-of-Two Required: `false` | Compression: `PNG-8, WebP-Lossless`
- **Max Asset File Size**: `256 KB` | **VRAM Budget**: `32 MB` | **Target FPS**: `30`

## 3. Native SDK & Verification Loop
- **Official SDK**: Rokid CXR SDK (Android Kotlin/Java)
- **Recommended Engines**: Android Studio (Kotlin / Jetpack Compose / Canvas) | Rokid UXR3 (for AR Lite Station)
- **Graphics APIs**: Android 2D Canvas, OpenGLES3 (AR Lite only) | Required ABI: `arm64-v8a` | Min Android API: `29`
- **Official Simulator**: Rokid CXR Android Companion / Physical Device via ADB
- **Deploy Command**: `adb install -r app/build/outputs/apk/debug/app-debug.apk`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device rokid-hud`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Monochrome green micro-LED only: red/blue channels carry zero luminance—author assets in pure green (#00FF66) or grayscale luminance.
- Keep lit pixel ratio (APL) <= 35% to prevent waveguide glare and battery drain.
- No 3D mesh rendering on lightweight HUD glasses; use 2D vector/bitmap cards with >= 22px crisp fonts.
- Portrait 480x640 monochrome green micro-LED waveguide (1500 nits): red/blue channels emit zero light—author strictly in pure green/luminance on `#000000`.
- No 3D meshes on HUD glasses; use crisp >= 22px monospace/sans typography (e.g. JetBrains Mono) and keep lit pixel APL <= 35%.

## 5. Official Documentation Sources
- [Clawsses Rokid CXR Display Reference](https://github.com/dweddepohl/clawsses)
