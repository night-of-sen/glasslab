---
name: glasslab-starv-air2
description: Verified native development rules, optical limits, and 3D/asset budgets for Meizu StarV Air2 (Flyme XR 2.0) (星纪魅族 StarV Air2（单色绿光波导）). Auto-synced from profiles/starv-air2.json (verified 2026-12-17).
---

# Meizu StarV Air2 (Flyme XR 2.0) — 星纪魅族 StarV Air2（单色绿光波导）

> **Single Source of Truth**: Auto-generated from `profiles/starv-air2.json` (Last Verified: `2026-12-17`, Vendor: Meizu (Xingji Meizu), Region: china-first).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `640x480` (landscape, `green-monochrome`, `8-bit`, SBS: `none`)
- **Optics**: Waveguide=`true` | Black Is Transparent=`true` | FOV ~`30°` | Max APL=`35%`
- **Permissions**: Camera=`blocked` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`false`
- **Primary Input**: ring, temple-tap

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **NO (2D Optical HUD Only — reject 3D meshes)**
- **Max Draw Calls / Containers**: <= `12`
- **Max Texture / Image**: `480px` | Power-of-Two Required: `false` | Compression: `PNG-8, 1-bit/4-bit-BMP`
- **Max Asset File Size**: `128 KB` | **VRAM Budget**: `8 MB` | **Target FPS**: `30`

## 3. Native SDK & Verification Loop
- **Official SDK**: Flyme XR 2.0 Companion / BLE Protocol
- **Recommended Engines**: Android / iOS Companion App (Flyme XR)
- **Graphics APIs**: 2D Monochrome HUD
- **Official Simulator**: Physical StarV Air2 paired via Bluetooth 5.2
- **Deploy Command**: `Pair via Flyme AR Companion App (BT 5.2)`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device starv-air2`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Monochrome green micro-LED only (2000 nits peak): design strictly in green/luminance contrast on #000000 transparent background.
- Ultra-constrained embedded memory (32MB RAM / 64MB Flash): no 3D meshes, keep bitmap assets compact and lightweight.
- Controlled via temple wheel / StarV Ring2 discrete scroll & tap actions.
- 44g embedded monochrome green waveguide (640x480, 2000 nits, 32MB RAM / 64MB Flash): strictly lightweight 2D HUD cards, zero 3D.
- Keep lit pixels <= 35% for 204mAh battery life and drive navigation via temple wheel / StarV Ring2 events.

## 5. Official Documentation Sources
- [Meizu StarV Air2 Official Specifications](https://www.meizu.com/global/product/starv-air2/specs)
