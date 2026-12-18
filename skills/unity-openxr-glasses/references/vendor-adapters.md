# Unity OpenXR Vendor Adapters (Quest 3 · PICO 4 Ultra · XREAL · VITURE · Android XR)

Use the shared core packages (`com.unity.xr.openxr`, `com.unity.xr.interaction.toolkit`, `com.unity.xr.hands`, `com.unity.render-pipelines.universal`) and enable the specific vendor adapter below.

## 1. Meta Quest 3 (`quest-webxr`)
- **UPM Package**: `"com.unity.xr.meta-openxr": "2.5.0"` (or Meta XR All-in-One SDK via Asset Store / UPM).
- **Graphics**: Vulkan + Single-Pass Instanced + Fixed Foveated Rendering (Medium/High).
- **Simulator**: Meta XR Simulator (runs inside Unity Play Mode on Windows/macOS).
- **Docs**: https://developers.meta.com/horizon/documentation/unity/unity-perf/

## 2. PICO 4 Ultra (`pico-4-ultra`)
- **SDK**: PICO Unity Integration SDK 3.x / PICO OpenXR SDK 1.3 (`com.unity.xr.picoxr` via PICO Developer Portal).
- **Hard Requirement**: **IL2CPP + `arm64-v8a` only** (32-bit dropped since SDK 3.1.0).
- **MR & Hands**: Supports Sense Pack spatial anchors, VST passthrough, and 60Hz hand tracking.
- **Simulator**: PICO Emulator in Unity Editor.
- **Docs**: https://developer.picoxr.com/document/unity/

## 3. XREAL One / Air (`xreal-sbs`)
- **SDK**: XREAL SDK 3.x Unity XR Plugin (download tarball from `https://developer.xreal.com/`).
- **Display**: Dual `1920×1080` Micro-OLED (`3840×1080` Full-SBS). Set Camera Clear Color to `#000000` alpha `0` for optical see-through.
- **Input**: Phone-as-3DoF-laser-pointer or XREAL Beam Pro controller; keep UI hit targets large (`>= 48dp` equivalent at `1.5m`).
- **Budget**: `<= 100,000` scene tris, `<= 80` draw calls, `<= 1024px` textures.

## 4. VITURE Pro / Luma / Beast XR (`viture-xr`)
- **UPM Package**: `com.viture.xr` (VITURE XR SDK for Unity from `https://www.viture.com/developer/unity-sdk/unity`).
- **Required URP Tweak**: Use `Mobile_RPAsset` with **Cast Shadows disabled**, pair with `com.unity.xr.interaction.toolkit` + `com.unity.xr.hands`.
- **Display**: `1920×1080` / `3840×1080` SBS (Beast up to `1200p` / `120Hz`). Clear color `#000000` alpha `0`.

## 5. Android XR Headsets (`samsung-android-xr`)
- **UPM Package**: `"com.unity.xr.androidxr-openxr": "1.3.0-pre.2"` (Unity 6+ recommended).
- **Graphics**: Vulkan + URP + Foveated Rendering + OpenXR hand/eye interaction profiles.
- **Simulator**: Android Studio Android XR Emulator.
- **Docs**: https://developer.android.com/develop/xr/unity
