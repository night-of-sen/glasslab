---
name: glasslab-samsung-android-xr
description: Verified native development rules, optical limits, and 3D/asset budgets for Android XR (Headsets & Glimmer Glasses) (Android XR（三星头显 & Glimmer 眼镜生态）). Auto-synced from profiles/samsung-android-xr.json (verified 2026-12-17).
---

# Android XR (Headsets & Glimmer Glasses) — Android XR（三星头显 & Glimmer 眼镜生态）

> **Single Source of Truth**: Auto-generated from `profiles/samsung-android-xr.json` (Last Verified: `2026-12-17`, Vendor: Google / Samsung, Region: global).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `2560x2560` (landscape, `full-color`, `8-bit`, SBS: `none`)
- **Optics**: Waveguide=`false` | Black Is Transparent=`false` | FOV ~`105°` | Max APL=`100%`
- **Permissions**: Camera=`allowed` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`true`
- **Primary Input**: hand-tracking, controller-6dof

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **Yes**
- **Scene Triangles**: <= `200,000` tris | **Single Asset**: <= `40,000` tris
- **Draw Calls**: <= `120` | **Materials/Asset**: <= `5` | **Max Skin Bones**: <= `64`
- **Realtime Shadows**: **Disabled (bake lightmaps)**
- **Max Texture / Image**: `2048px` | Power-of-Two Required: `true` | Compression: `ASTC_6x6, KTX2/Basis`
- **Max Asset File Size**: `20480 KB` | **VRAM Budget**: `768 MB` | **Target FPS**: `90`

## 3. Native SDK & Verification Loop
- **Official SDK**: Jetpack XR SDK (Compose XR / SceneCore / Glimmer) & Unity OpenXR
- **Recommended Engines**: Android Studio (Jetpack XR SDK / Kotlin) | Unity 6 (URP + OpenXR: Android XR) | Godot OpenXR
- **Graphics APIs**: Vulkan | Required ABI: `arm64-v8a` | Min Android API: `34`
- **Official Simulator**: Android XR Emulator in Android Studio (Headset & Glasses AVD)
- **Deploy Command**: `adb install -r app/build/outputs/apk/debug/app-debug.apk`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device samsung-android-xr`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Use Vulkan + URP + Foveated Rendering in Unity OpenXR for Android XR.
- For optical see-through Android XR glasses, build glanceable UI with Jetpack Compose Glimmer (outline focus, no ripple distraction).
- Use Passthrough Composition Layers for clean MR blending.
- For headsets: Unity 6 OpenXR (`com.unity.xr.androidxr-openxr`) + Vulkan + URP + Foveated Rendering + Passthrough Composition Layers.
- For optical see-through glasses: use Jetpack Compose Glimmer (`TitleChip`, outline focus states, zero ripple animations) for glanceable legibility.

## 5. Official Documentation Sources
- [Android XR Developer Portal](https://developer.android.com/develop/xr)
- [Jetpack XR SDK & Compose Glimmer](https://developer.android.com/develop/xr/jetpack-xr-sdk)
