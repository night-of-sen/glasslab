---
name: glasslab-brilliant-frame
description: Verified native development rules, optical limits, and 3D/asset budgets for Brilliant Labs Frame / Halo (Open-Source Lua) (Brilliant Labs Frame / Halo（开源 Lua 极客眼镜）). Auto-synced from profiles/brilliant-frame.json (verified 2026-12-17).
---

# Brilliant Labs Frame / Halo (Open-Source Lua) — Brilliant Labs Frame / Halo（开源 Lua 极客眼镜）

> **Single Source of Truth**: Auto-generated from `profiles/brilliant-frame.json` (Last Verified: `2026-12-17`, Vendor: Brilliant Labs, Region: global).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `640x400` (landscape, `full-color`, `4-bit`, SBS: `none`)
- **Optics**: Waveguide=`true` | Black Is Transparent=`true` | FOV ~`20°` | Max APL=`35%`
- **Permissions**: Camera=`allowed` | Microphone=`allowed` | Hover=`false` | On-Glasses Password=`false`
- **Primary Input**: temple-tap

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **NO (2D Optical HUD Only — reject 3D meshes)**
- **Max Draw Calls / Containers**: <= `8`
- **Max Texture / Image**: `400px` | Power-of-Two Required: `false` | Compression: `4-bit-Indexed-Bitmap`
- **Max Asset File Size**: `48 KB` | **VRAM Budget**: `2 MB` | **Target FPS**: `20`

## 3. Native SDK & Verification Loop
- **Official SDK**: Brilliant SDK (Python / Flutter / WebBluetooth) + On-Device Lua VM
- **Recommended Engines**: Python Host + Lua VM | Flutter Mobile + Lua VM | VSCode AR Studio Extension
- **Graphics APIs**: Lua 16-Color Vector/Bitmap Canvas
- **Official Simulator**: VSCode AR Studio Extension + Physical Frame over BLE
- **Deploy Command**: `Push Lua scripts over Bluetooth LE via brilliant_sdk`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device brilliant-frame`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Palette limited to 16 colors at once (4-bit indexed color); quantize bitmaps before sending over BLE.
- High static brightness increases OLED burn-in risk; use frame.display.power_save(true) when idle.
- On-device camera and microphone are directly scriptable via frame.camera and frame.microphone.
- On-device Lua VM over BLE (`frame.display` 640x400, max 16 palette colors simultaneously); quantize bitmaps to 4-bit indexed color before BLE transfer.
- Call `frame.display.power_save(true)` when idle to prevent micro-OLED burn-in; camera and mic are directly scriptable via `frame.camera` / `frame.microphone`.

## 5. Official Documentation Sources
- [Brilliant Labs Frame Lua API Reference](https://docs.brilliant.xyz/frame/frame-sdk-lua/)
- [Brilliant Labs Open-Source SDK (GitHub)](https://github.com/brilliantlabsAR/brilliant_sdk)
