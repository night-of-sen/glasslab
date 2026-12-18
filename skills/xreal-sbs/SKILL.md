---
name: glasslab-xreal-sbs
description: Verified native development rules, optical limits, and 3D/asset budgets for XREAL One / Air (Native 3DoF / SBS) (XREAL One / Air（分体式 3DoF / SBS）). Auto-synced from profiles/xreal-sbs.json (verified 2026-12-17).
---

# XREAL One / Air (Native 3DoF / SBS) — XREAL One / Air（分体式 3DoF / SBS）

> **Single Source of Truth**: Auto-generated from `profiles/xreal-sbs.json` (Last Verified: `2026-12-17`, Vendor: XREAL, Region: global).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `3840x1080` (landscape, `full-color`, `8-bit`, SBS: `full-sbs`)
- **Optics**: Waveguide=`false` | Black Is Transparent=`true` | FOV ~`50°` | Max APL=`70%`
- **Permissions**: Camera=`allowed` | Microphone=`allowed` | Hover=`true` | On-Glasses Password=`true`
- **Primary Input**: gamepad-kb

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **Yes**
- **Scene Triangles**: <= `100,000` tris | **Single Asset**: <= `20,000` tris
- **Draw Calls**: <= `80` | **Materials/Asset**: <= `3` | **Max Skin Bones**: <= `48`
- **Realtime Shadows**: **Disabled (bake lightmaps)**
- **Max Texture / Image**: `1024px` | Power-of-Two Required: `true` | Compression: `ASTC_6x6, ETC2`
- **Max Asset File Size**: `8192 KB` | **VRAM Budget**: `256 MB` | **Target FPS**: `60`

## 3. Native SDK & Verification Loop
- **Official SDK**: XREAL SDK 3.x (Unity XR Plugin)
- **Recommended Engines**: Unity 2022.3 LTS / Unity 6 (URP)
- **Graphics APIs**: OpenGLES3, Vulkan | Required ABI: `arm64-v8a` | Min Android API: `31`
- **Official Simulator**: XREAL SDK Play Mode Emulator inside Unity Editor
- **Deploy Command**: `adb install -r build/xreal-app.apk`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device xreal-sbs`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Birdbath micro-OLED renders pure black (#000000) as optical see-through; avoid opaque full-screen skyboxes in AR mode.
- Keep stereoscopic disparity comfortable (UI plane at 1.5m–4.0m) to prevent eye strain.
- Thermal throttling on tethered Android phones / Beam Pro requires strict draw-call & shader control.
- Use XREAL SDK 3.x in Unity URP; treat `#000000` as optical see-through on birdbath micro-OLED and avoid opaque skyboxes in AR mode.
- Support Full-SBS 3840x1080 and Half-SBS 1920x1080 fallback; keep stereo UI convergence between 1.5m and 4.0m.

## 5. Official Documentation Sources
- [XREAL Developer Portal](https://developer.xreal.com/download/tryexperimental)
