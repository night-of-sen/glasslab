---
name: glasslab-quest-webxr
description: Verified native development rules, optical limits, and 3D/asset budgets for Meta Quest 3 / Android XR (Native OpenXR) (Meta Quest 3 / Android XR（原生 OpenXR）). Auto-synced from profiles/quest-webxr.json (verified 2026-12-17).
---

# Meta Quest 3 / Android XR (Native OpenXR) — Meta Quest 3 / Android XR（原生 OpenXR）

> **Single Source of Truth**: Auto-generated from `profiles/quest-webxr.json` (Last Verified: `2026-12-17`, Vendor: Meta / Google, Region: global).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `2064x2208` (landscape, `full-color`, `8-bit`, SBS: `none`)
- **Optics**: Waveguide=`false` | Black Is Transparent=`false` | FOV ~`110°` | Max APL=`100%`
- **Permissions**: Camera=`blocked` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`true`
- **Primary Input**: controller-6dof, hand-tracking

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **Yes**
- **Scene Triangles**: <= `150,000` tris | **Single Asset**: <= `30,000` tris
- **Draw Calls**: <= `100` | **Materials/Asset**: <= `4` | **Max Skin Bones**: <= `64`
- **Realtime Shadows**: **Disabled (bake lightmaps)**
- **Max Texture / Image**: `2048px` | Power-of-Two Required: `true` | Compression: `ASTC_6x6, KTX2/Basis`
- **Max Asset File Size**: `15360 KB` | **VRAM Budget**: `512 MB` | **Target FPS**: `72`

## 3. Native SDK & Verification Loop
- **Official SDK**: Meta XR All-in-One SDK / Unity OpenXR
- **Recommended Engines**: Unity 2022.3 LTS / Unity 6 (URP + OpenXR) | Unreal Engine 5 | Android Native C++/Vulkan
- **Graphics APIs**: Vulkan | Required ABI: `arm64-v8a` | Min Android API: `32`
- **Official Simulator**: Meta XR Simulator (Unity Package: com.meta.xr.simulator)
- **Deploy Command**: `adb install -r build/quest-app.apk`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device quest-webxr`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Keep primary UI within 1.25m–3.0m comfort zone to avoid vergence-accommodation conflict.
- Use Linear color space and MSAA 4x with Vulkan Single-Pass Instanced rendering.
- Avoid full-screen post-processing bloom/SSAO that blows mobile tile-based GPU bandwidth.
- Use Unity OpenXR / Meta XR All-in-One SDK with Vulkan Single-Pass Instanced, Linear color space, and MSAA 4x.
- Keep visible scene <= 150k tris, <= 100 Draw Calls, disable realtime shadows, and avoid full-screen bloom/SSAO post-processing.

## 5. Official Documentation Sources
- [Meta XR Performance & Asset Guidelines](https://developers.meta.com/horizon/documentation/unity/unity-perf/)
- [Meta IWER (Immersive Web Emulation Runtime)](https://github.com/meta-quest/immersive-web-emulation-runtime)
