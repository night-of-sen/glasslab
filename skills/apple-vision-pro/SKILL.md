---
name: glasslab-apple-vision-pro
description: Verified native development rules, optical limits, and 3D/asset budgets for Apple Vision Pro (visionOS) (Apple Vision Pro（visionOS 空间计算）). Auto-synced from profiles/apple-vision-pro.json (verified 2026-12-17).
---

# Apple Vision Pro (visionOS) — Apple Vision Pro（visionOS 空间计算）

> **Single Source of Truth**: Auto-generated from `profiles/apple-vision-pro.json` (Last Verified: `2026-12-17`, Vendor: Apple, Region: global).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `3660x3200` (landscape, `full-color`, `10-bit`, SBS: `none`)
- **Optics**: Waveguide=`false` | Black Is Transparent=`false` | FOV ~`100°` | Max APL=`100%`
- **Permissions**: Camera=`blocked` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`true`
- **Primary Input**: hand-tracking

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **Yes**
- **Scene Triangles**: <= `500,000` tris | **Single Asset**: <= `100,000` tris
- **Draw Calls**: <= `250` | **Materials/Asset**: <= `8` | **Max Skin Bones**: <= `128`
- **Realtime Shadows**: Allowed
- **Max Texture / Image**: `4096px` | Power-of-Two Required: `true` | Compression: `ASTC, KTX2/Basis`
- **Max Asset File Size**: `30720 KB` | **VRAM Budget**: `2048 MB` | **Target FPS**: `90`

## 3. Native SDK & Verification Loop
- **Official SDK**: visionOS SDK (SwiftUI + RealityKit + ARKit) / Unity PolySpatial
- **Recommended Engines**: Xcode + SwiftUI + RealityKit | Unity 6 (PolySpatial)
- **Graphics APIs**: Metal | Required ABI: `arm64`
- **Official Simulator**: Xcode visionOS Simulator (macOS Apple Silicon)
- **Deploy Command**: `Build & Run via Xcode to Apple Vision Pro / visionOS Simulator`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device apple-vision-pro`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Use visionOS glass material & dynamic scale; keep primary windows comfortably centered at ~1.5m–2.0m.
- Eye-tracking + indirect pinch is the primary input model—provide clear hover effects via visionOS system highlight rather than custom pointer cursors.
- Prefer USDZ / Reality Composer Pro assets with physically based materials and baked lighting.
- Use RealityKit + SwiftUI volumetric windows positioned at 1.5m–2.0m; rely on system `.hoverEffect()` for eye-gaze feedback instead of custom cursors.
- Prefer USDZ / Reality Composer Pro PBR assets with baked lighting and dynamic foveated rendering.

## 5. Official Documentation Sources
- [Apple visionOS Developer Documentation](https://developer.apple.com/documentation/visionOS)
