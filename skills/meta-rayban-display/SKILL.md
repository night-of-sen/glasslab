---
name: glasslab-meta-rayban-display
description: Verified native development rules, optical limits, and 3D/asset budgets for Meta Ray-Ban Display (DAT / WebMCP) (Meta Ray-Ban Display（单目全彩波导）). Auto-synced from profiles/meta-rayban-display.json (verified 2026-12-17).
---

# Meta Ray-Ban Display (DAT / WebMCP) — Meta Ray-Ban Display（单目全彩波导）

> **Single Source of Truth**: Auto-generated from `profiles/meta-rayban-display.json` (Last Verified: `2026-12-17`, Vendor: Meta, Region: us-eu).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: `600x600` (square, `full-color`, `8-bit`, SBS: `none`)
- **Optics**: Waveguide=`true` | Black Is Transparent=`true` | FOV ~`20°` | Max APL=`35%`
- **Permissions**: Camera=`blocked` | Microphone=`blocked` | Hover=`false` | On-Glasses Password=`false`
- **Primary Input**: touchpad, neural-band

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: **NO (2D Optical HUD Only — reject 3D meshes)**
- **Max Draw Calls / Containers**: <= `12`
- **Max Texture / Image**: `600px` | Power-of-Two Required: `false` | Compression: `WebP, PNG`
- **Max Asset File Size**: `512 KB` | **VRAM Budget**: `24 MB` | **Target FPS**: `30`

## 3. Native SDK & Verification Loop
- **Official SDK**: Meta Wearables Device Access Toolkit (DAT) / WebMCP
- **Recommended Engines**: Meta Wearables Companion SDK (iOS/Android) | HTTPS HUD WebApp + WebMCP
- **Graphics APIs**: 2D HUD / WebView | Required ABI: `arm64-v8a`
- **Official Simulator**: Official Meta Ray-Ban Display Simulator Chrome Extension
- **Deploy Command**: `Deploy HTTPS endpoint & test in official Meta Ray-Ban Display Simulator`
- **GlassLab Pre-Check**: `pnpm glasslab check-asset <file.glb|png> --device meta-rayban-display`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
- Monocular full-color waveguide: #000000 is transparent; keep APL (bright pixel area) <= 35% to prevent eye fatigue and battery drain.
- Avoid thin 1px high-saturation red/blue lines that cause waveguide chromatic fringing.
- Do not render 3D WebGL scenes; keep visuals to crisp 2D cards, <= 600x600px images, and <= 70,000px videos.
- Monocular 600x600 full-color waveguide via Meta Wearables DAT & WebMCP: `#000000` background, APL <= 35%, images <= 600x600, video < 400px/side and <= 70,000 total pixels.
- No `:hover` dependencies, no on-glasses password inputs, no direct camera/mic web access; design for touchpad + Neural Band discrete navigation.

## 5. Official Documentation Sources
- [Meta Wearables Display Access Overview](https://wearables.developer.meta.com/docs/develop/dat/display-overview/)
- [Meta Ray-Ban Display WebMCP Agent Tools](https://wearables.developer.meta.com/docs/develop/webapps/agent-tools/)
