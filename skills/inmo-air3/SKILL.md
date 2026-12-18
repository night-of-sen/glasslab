---
name: glasslab-inmo-air3
description: Verified native development rules, optical limits, and 3D/asset budgets for INMO Air3 (Standalone Android AR) (影目 INMO Air3（一体式全彩 AR）). Auto-synced from profiles/inmo-air3.json (verified 2026-12-17).
---

# INMO Air3 (Standalone Android AR) — 影目 INMO Air3（一体式全彩 AR）

> **Single Source of Truth**: Auto-generated from `profiles/inmo-air3.json` (Last Verified: `2026-12-17`, Vendor: INMO, Region: china-first).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `1920x1080` (landscape, `full-color`, `8-bit`, SBS: `none`)
- **Optics**: Waveguide=`true` | Black Is Transparent=`true` | FOV ~`36°` | Max APL=`45%`
- **Permissions**: Camera=`allowed` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`false`
- **Primary Input**: ring, temple-tap

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **Yes**
- **Scene Triangles**: <= `65,000` tris | **Single Asset**: <= `15,000` tris
- **Draw Calls**: <= `55` | **Materials/Asset**: <= `3` | **Max Skin Bones**: <= `32`
- **Realtime Shadows**: **Disabled (bake lightmaps)**
- **Max Texture / Image**: `1024px` | Power-of-Two Required: `true` | Compression: `ASTC_6x6, ETC2`
- **Max Asset File Size**: `4096 KB` | **VRAM Budget**: `128 MB` | **Target FPS**: `60`

## 3. Native SDK & Verification Loop
- **Official SDK**: INMO Air3 Unity SDK / Android Native / xg-glass-sdk
- **Recommended Engines**: Unity 2022.3 LTS (URP) | Android Studio (Kotlin/Java)
- **Graphics APIs**: OpenGLES3, Vulkan | Required ABI: `arm64-v8a` | Min Android API: `30`
- **Official Simulator**: ADB Physical Device / Community Simulator (xg-glass-sdk)
- **Deploy Command**: `adb install -r build/inmo-app.apk`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device inmo-air3`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Optical see-through waveguide: use pure black (#000000) background for transparent HUD/AR overlays.
- Keep thermal load low on wireless standalone wearable SoC: avoid realtime shadows and heavy post-processing.
- Wireless standalone Android AR waveguide: keep `#000000` transparent background, APL <= 45%, and <= 65k scene tris to prevent thermal throttling.
- Design navigation for discrete ring + temple-tap focus traversal rather than pointer hover.

## 5. Official Documentation Sources
- [Smart Glasses SDK Developer Guide (INMO Air3)](https://www.smartglasses.today/developer-guide)
- [HKUST Spark xg-glass-sdk (Cross-Brand Glasses SDK)](https://github.com/hkust-spark/xg-glass-sdk)
