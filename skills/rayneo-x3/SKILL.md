---
name: glasslab-rayneo-x3
tier: t1-deep
description: Executable AI development skill for RayNeo X3 Pro / X-Series standalone binocular full-color Android AR glasses (RayNeo ARDK Kotlin/Java + BaseMirrorActivity + TempleAction + RayNeo Emulator / ADB). Use when building, adapting, or debugging apps for RayNeo X-Series glasses.
---

# RayNeo X3 Pro / X-Series (雷鸟) — Executable AI Development Skill (T1)

> **Verified Stack**: Android 12+ (`minSdk = 31`, `arm64-v8a`) · Kotlin/Java · RayNeo Android ARDK (`BaseMirrorActivity` / `MirrorContainerView` / `TempleAction`) · RayNeo Emulator (Lite / Studio) · `adb install` to App Lab.
> **Template Available**: `templates/rayneo-x3-starter/` (run `glasslab init --skill rayneo-x3 --with-template`).

## 1. Mandatory Hardware & Optical Red Lines

1. **Binocular Dual-Screen Rendering (`1280 × 480` Dual-SBS)**:
   - RayNeo X-Series has **two optical displays side-by-side (`640×480` per eye)**.
   - **NEVER** render a normal phone `AppCompatActivity` layout directly — it will split your UI down the middle (left half in left eye, right half in right eye)!
   - **ALWAYS** extend RayNeo's `BaseMirrorActivity` (which mirrors your single `640×480` layout cleanly into both eyes via `MirrorContainerView`), OR use Unity OpenXR stereo camera for 3D apps.
   - **Fragment Caveat**: Sight-merging Fragments (`BaseMirrorFragment`) cannot be embedded inside a `BaseMirrorActivity` — keep mirroring at **either** the Activity level **or** the Fragment level, never nested!
2. **Additive Optical Waveguide Physics**:
   - Pure black **`#000000`** is optically transparent. Set window & root background to `#000000`.
   - Keep active lit pixel area **APL <= 40%** to prevent thermal throttling and waveguide glare.
   - High-contrast text (`#FFFFFF`, `#38BDF8`, `#4ADE80`) at **>= 20sp** for comfortable reading in daylight.
3. **Temple Touchpad & Ring Discrete Input**:
   - There is **NO touchscreen** on the glasses. Do not rely on `OnTouchListener` coordinates or hover states.
   - Map all user interactions to **`TempleAction`** events (Click, DoubleClick, LongClick, SlideForward, SlideBackward, SlideUp, SlideDown) and manage visible focus highlights explicitly (`FocusHolder` / discrete index state).
4. **3D & Asset Budgets (if embedding 3D / Unity)**:
   - Scene <= `60,000` tris · Single asset <= `15,000` tris · Draw Calls <= `50` · Skin Bones <= `32` · Max Texture `1024px` (POT, ASTC/ETC2) · Realtime Shadows **OFF**.

## 2. Step-by-Step Build Workflow for AI Agents

### Step 1: Decide Native Android ARDK vs. Unity OpenXR
- **2D HUD / AI Assistant / Translation / Teleprompter / Camera Vision**: Use **Native Android ARDK (Kotlin)** (`templates/rayneo-x3-starter/`). Fastest cold start, lowest power draw.
- **Spatial 3D Game / Interactive 3D Object**: Route to `skills/unity-openxr-glasses/SKILL.md` with RayNeo OpenXR ARDK (`com.unity.xr.rayneo.openxr`).

### Step 2: Configure Android Project (`minSdk 31`, `arm64-v8a`)
- Download the official RayNeo ARDK `.aar` packages from RayNeo Open Platform (`https://open.rayneo.com/`) and place them in `app/libs/`.
- Declare `abiFilters += "arm64-v8a"` in `app/build.gradle.kts`.
- Lock activity orientation to `landscape` and use a pure-black full-screen theme in `AndroidManifest.xml`.

### Step 3: Implement Dual-Eye UI + `TempleAction` Navigation
Read `references/api-patterns.md` for exact verified code:
1. Author your layout once for a single eye (`640×480` mental canvas) with `#000000` background.
2. Mirror it via `BaseMirrorActivity` (or `MirrorContainerView`).
3. Collect `templeActionViewModel.state` (or override hardware `KeyEvent` fallback for desktop testing) to map `SlideForward`/`SlideBackward`/`Click`/`DoubleClick` to your app actions.
4. Double-click or SlideDown should cleanly return/exit (`finish()`), following RayNeo OS ergonomics.

### Step 4: Verify on RayNeo Emulator or Real Glasses via ADB
```bash
# 1. Build APK
./gradlew assembleDebug

# 2. Check GlassLab project & asset budgets
npx glasslab check-project ./my-rayneo-app --device rayneo-x3

# 3. Install to RayNeo Emulator or USB-connected glasses (appears in App Lab)
adb devices
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

## 3. Troubleshooting Playbook

| Symptom | Root Cause | Fix |
|---|---|---|
| UI splits in half across left & right eyes | Activity extends vanilla `AppCompatActivity` without binocular mirroring | Extend `BaseMirrorActivity` or wrap content inside `MirrorContainerView` |
| Double-vision / misaligned depth in Fragment | Nested `BaseMirrorFragment` inside `BaseMirrorActivity` | Use mirroring at Activity level OR Fragment level only, never both |
| APK installs but crashes on launch (`UnsatisfiedLinkError`) | Missing `arm64-v8a` ABI or wrong ARDK `.aar` version | Enforce `ndk { abiFilters += listOf("arm64-v8a") }` and match ARDK version to glasses OS |
| Temple swipe does nothing | Listening to Android `View.OnTouchListener` instead of `TempleAction` / `KeyEvent` | Subscribe to `TempleAction` flow (with `DPAD_LEFT/RIGHT/CENTER` fallback for emulator) |
| Glasses heat up quickly & screen looks hazy | White/light gray card backgrounds raising APL > 50% | Switch root & card fills to `#000000`, use crisp `2dp` high-contrast outlines only |

## 4. Reference Files
- Verified RayNeo ARDK code patterns: `references/api-patterns.md`
- Runnable Kotlin + XML starter: `templates/rayneo-x3-starter/`
- Official docs: https://open.rayneo.com/ · https://rayneo-en.gitbook.io/rayneo-devdoc/x-series/android-sdk
