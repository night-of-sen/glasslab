---
name: glasslab-pico-4-ultra
description: Verified native development rules, optical limits, and 3D/asset budgets for PICO 4 Ultra (PICO OS / OpenXR) (PICO 4 Ultra（一体式 MR 头显）). Auto-synced from profiles/pico-4-ultra.json (verified 2026-12-17).
---

# PICO 4 Ultra (PICO OS / OpenXR) — PICO 4 Ultra（一体式 MR 头显）

> **Single Source of Truth**: Auto-generated from `profiles/pico-4-ultra.json` (Last Verified: `2026-12-17`, Vendor: PICO (ByteDance), Region: china-first).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `2160x2160` (landscape, `full-color`, `8-bit`, SBS: `none`)
- **Optics**: Waveguide=`false` | Black Is Transparent=`false` | FOV ~`105°` | Max APL=`100%`
- **Permissions**: Camera=`allowed` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`true`
- **Primary Input**: controller-6dof, hand-tracking

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **Yes**
- **Scene Triangles**: <= `150,000` tris | **Single Asset**: <= `30,000` tris
- **Draw Calls**: <= `100` | **Materials/Asset**: <= `4` | **Max Skin Bones**: <= `64`
- **Realtime Shadows**: **Disabled (bake lightmaps)**
- **Max Texture / Image**: `2048px` | Power-of-Two Required: `true` | Compression: `ASTC_6x6, ETC2`
- **Max Asset File Size**: `15360 KB` | **VRAM Budget**: `512 MB` | **Target FPS**: `90`

## 3. Native SDK & Verification Loop
- **Official SDK**: PICO Unity Integration SDK 3.x / PICO OpenXR SDK 1.3
- **Recommended Engines**: Unity 2022.3 LTS / Unity 6 (URP + OpenXR) | Unreal Engine 5.3+ | WebXR (Chromium 125+)
- **Graphics APIs**: Vulkan, OpenGLES3 | Required ABI: `arm64-v8a` | Min Android API: `29`
- **Official Simulator**: PICO Emulator (Desktop XR Hardware & Room Simulator)
- **Deploy Command**: `adb install -r build/pico4ultra-app.apk`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device pico-4-ultra`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Use Single-Pass Instanced rendering with Vulkan or OpenGLES3 on URP.
- 64-bit arm64-v8a builds are mandatory since PICO Unity Integration SDK 3.1.0.
- Leverage PICO Sense Pack Spatial Mesh & Shared Spatial Anchors for MR occlusion.
- PICO Unity Integration SDK 3.1.0+ strictly mandates 64-bit `arm64-v8a` builds.
- Use PICO Sense Pack (Spatial Mesh + Shared Spatial Anchors) and Single-Pass Instanced rendering; test locally with PICO Emulator.

## 5. Official Documentation Sources
- [PICO 4 Ultra Developer Resources](https://developer.picoxr.com/pico4-ultra/)
- [PICO Unity Integration SDK Docs](https://developer.picoxr.com/document/unity/)
