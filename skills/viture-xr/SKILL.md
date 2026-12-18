---
name: glasslab-viture-xr
description: Verified native development rules, optical limits, and 3D/asset budgets for VITURE Pro / Luma XR + Neckband (VITURE Pro / Luma XR + 颈环). Auto-synced from profiles/viture-xr.json (verified 2026-12-17).
---

# VITURE Pro / Luma XR + Neckband — VITURE Pro / Luma XR + 颈环

> **Single Source of Truth**: Auto-generated from `profiles/viture-xr.json` (Last Verified: `2026-12-17`, Vendor: VITURE, Region: global).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `3840x1080` (landscape, `full-color`, `8-bit`, SBS: `full-sbs`)
- **Optics**: Waveguide=`false` | Black Is Transparent=`true` | FOV ~`46°` | Max APL=`75%`
- **Permissions**: Camera=`allowed` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`true`
- **Primary Input**: hand-tracking, gamepad-kb

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **Yes**
- **Scene Triangles**: <= `100,000` tris | **Single Asset**: <= `20,000` tris
- **Draw Calls**: <= `80` | **Materials/Asset**: <= `3` | **Max Skin Bones**: <= `48`
- **Realtime Shadows**: **Disabled (bake lightmaps)**
- **Max Texture / Image**: `1024px` | Power-of-Two Required: `true` | Compression: `ASTC_6x6, ETC2`
- **Max Asset File Size**: `8192 KB` | **VRAM Budget**: `256 MB` | **Target FPS**: `60`

## 3. Native SDK & Verification Loop
- **Official SDK**: VITURE XR SDK for Unity (com.viture.xr) & Cross-Platform Glasses SDK
- **Recommended Engines**: Unity 2022.3 LTS / Unity 6 (URP + XRI + XR Hands) | Android/Desktop C++/Kotlin IMU SDK
- **Graphics APIs**: Vulkan, OpenGLES3 | Required ABI: `arm64-v8a` | Min Android API: `26`
- **Official Simulator**: Unity Editor Play Mode with VITURE XR Setup Wizard
- **Deploy Command**: `adb install -r Build/viture-app.apk`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device viture-xr`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Official VITURE Unity docs recommend URP with Mobile_RPAsset Cast Shadows disabled for stable frame pacing.
- Include Viture Quick Actions prefab for system home & first-person recording (requires Android camera permission).
- Support dynamic 2D (1920x1080) and 3D SBS (3840x1080) resolution switching.
- Install `com.viture.xr` + XR Interaction Toolkit + XR Hands; per official VITURE Unity docs, disable Cast Shadows in `Mobile_RPAsset`.
- Include `Viture Quick Actions` prefab for system Home & first-person recording, and handle 2D (1920x1080) <-> 3D SBS (3840x1080) switching.

## 5. Official Documentation Sources
- [VITURE Developer Portal (XR & Unity SDKs)](https://www.viture.com/developer)
- [VITURE XR SDK for Unity Documentation](https://www.viture.com/developer/unity-sdk/unity)
