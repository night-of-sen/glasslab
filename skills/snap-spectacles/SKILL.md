---
name: glasslab-snap-spectacles
description: Verified native development rules, optical limits, and 3D/asset budgets for Snap Spectacles (Snap OS / Lens Studio) (Snap Spectacles（Snap OS 全彩光波导）). Auto-synced from profiles/snap-spectacles.json (verified 2026-12-17).
---

# Snap Spectacles (Snap OS / Lens Studio) — Snap Spectacles（Snap OS 全彩光波导）

> **Single Source of Truth**: Auto-generated from `profiles/snap-spectacles.json` (Last Verified: `2026-12-17`, Vendor: Snap, Region: us-eu).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `1280x1280` (square, `full-color`, `8-bit`, SBS: `none`)
- **Optics**: Waveguide=`true` | Black Is Transparent=`true` | FOV ~`46°` | Max APL=`45%`
- **Permissions**: Camera=`allowed` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`false`
- **Primary Input**: hand-tracking, touchpad

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **Yes**
- **Scene Triangles**: <= `60,000` tris | **Single Asset**: <= `15,000` tris
- **Draw Calls**: <= `50` | **Materials/Asset**: <= `3` | **Max Skin Bones**: <= `32`
- **Realtime Shadows**: **Disabled (bake lightmaps)**
- **Max Texture / Image**: `1024px` | Power-of-Two Required: `true` | Compression: `ASTC, PNG`
- **Max Asset File Size**: `8192 KB` | **VRAM Budget**: `128 MB` | **Target FPS**: `60`

## 3. Native SDK & Verification Loop
- **Official SDK**: Snap Lens Studio + Spectacles Interaction Kit (TypeScript)
- **Recommended Engines**: Snap Lens Studio (TypeScript / JS)
- **Graphics APIs**: Lens Studio Mobile Renderer
- **Official Simulator**: Lens Studio Spectacles Preview Panel (Windows / macOS)
- **Deploy Command**: `Lens Studio -> Preview -> Spectacles -> Push Lens over USB-C / Wi-Fi`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device snap-spectacles`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Target 60 FPS strictly: keep meshes low-poly, minimize transparency overdraw, and avoid realtime shadows.
- Pure black (#000000) is transparent on waveguide optics.
- OAuth authentication runs via Spectacles Companion App deep links (Auth Kit).
- Author in Snap Lens Studio (TypeScript/JS, NOT Unity); enforce 60 FPS with low-poly meshes, minimal alpha overdraw, and zero realtime shadows.
- Use Spectacles Auth Kit for OAuth2 redirects via the companion mobile app; never put password inputs on-glasses.

## 5. Official Documentation Sources
- [Snap Spectacles Developer Docs (Auth Kit)](https://developers.snap.com/spectacles/spectacles-frameworks/auth-kit/getting-started)
- [Lens Studio Documentation](https://docs.lensstudio.com/develop/frameworks/auth-kit/getting-started)
