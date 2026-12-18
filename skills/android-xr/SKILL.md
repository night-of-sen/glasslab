---
name: glasslab-android-xr
tier: t1-deep
description: Executable AI development skill for Android XR across both Optical See-Through Display Glasses (Jetpack Compose Glimmer + Jetpack Projected) and Immersive XR Headsets (Jetpack SceneCore + Compose for XR). Verified Dec 2026.
---

# Android XR — Executable AI Development Skill (T1)

> **Verified Stack**: Kotlin 2.2+ · `compileSdk = 37` · `androidx.xr.glimmer:glimmer:1.0.0-alpha23` · `androidx.xr.projected:projected:1.0.0-alpha13` · `androidx.xr.scenecore` (`1.0.0-beta02+`) · Android Studio XR Emulator.
> **Template Available**: `templates/android-xr-glimmer-starter/` (run `glasslab init --skill android-xr --with-template`).

## 1. CRITICAL FIRST DECISION: Display Glasses vs. Immersive Headset

Android XR splits into **two completely different dependency stacks**. Never mix them up:

| Target Form Factor | Required Jetpack Libraries | Do NOT Use |
|---|---|---|
| **Display / Audio Glasses** (Optical See-Through, e.g., Projected AI Glasses) | `androidx.xr.glimmer:glimmer` + `androidx.xr.glimmer:glimmer-google-fonts` + `androidx.xr.projected:projected` | Do **NOT** import `SceneCore` or `ARCore for Jetpack XR` |
| **Immersive XR Headsets & Wired XR Glasses** (Samsung Galaxy XR, XREAL Aura) | `androidx.xr.scenecore` + `androidx.xr.compose` + `androidx.xr.arcore` (or Unity `com.unity.xr.androidxr-openxr`) | Do **NOT** use Material phone layouts without spatial panels |

## 2. Hard Red Lines for Optical Display Glasses (Glimmer)

1. **Pure Black Optical Canvas**: Background MUST be pure black (`#000000` / Glimmer default surface). Black pixels are optically transparent on additive waveguide lenses. Keep lit pixel APL **<= 35%**.
2. **No Material3 Ripples or Standard Dialogs**:
   - Use **`GlimmerTheme`** (with `createGoogleSansFlexTypography()`), **`ActionCard`**, **`Card`**, **`ButtonGroup`**, **`GlimmerLazyList`**, **`GlimmerHorizontalPager`**, and **`androidx.xr.glimmer.AlertDialog`**.
   - **Never** use `android.app.AlertDialog` or Material3 `AlertDialog` / touch ripples.
3. **`Modifier.surface()` Is Visual-Only (alpha21+ Breaking Change)**:
   - `Modifier.surface(...)` no longer accepts `focusable` or `clickable` overloads. You MUST chain `.focusable()` / `.clickable()` / `.onIndirectPointerGesture(...)` explicitly!
4. **Projected Activity Manifest Requirement**:
   - The glasses `Activity` MUST declare `android:exported="true"` and `android:requiredDisplayCategory="android.hardware.display.category.XR_PROJECTED"` in `AndroidManifest.xml`.
5. **Input Model (Indirect Pointer & Temple Gestures)**:
   - Glasses do not have direct screen touch. Handle swipe/tap via `Modifier.onIndirectPointerGesture(onClick = ..., onSwipeForward = ..., onSwipeBackward = ...)` on a focusable container, plus explicit initial focus.

## 3. Step-by-Step Build Workflow for AI Agents

### Step 1: Confirm Target Form Factor
- If user says *"Android glasses / AI 眼镜 / 提词器 / 导航 HUD"*: use **Glimmer + Projected** (`templates/android-xr-glimmer-starter/`).
- If user says *"Samsung XR headset / 空间计算 / 3D 场景"*: use **SceneCore + Compose for XR** (see `references/api-patterns.md` §5) or route to `skills/unity-openxr-glasses/SKILL.md`.

### Step 2: Configure Gradle & Manifest
- Require **Kotlin 2.2+** (`kotlinc 2.2`) and `compileSdk = 37`.
- Always check `gradle/libs.versions.toml` first; never guess stale `1.0.0-alpha01` versions.
- Add `android:requiredDisplayCategory="android.hardware.display.category.XR_PROJECTED"` to the projected glasses Activity, and add a `"Launch on Glasses"` entry button in the companion phone Activity.

### Step 3: Build Glimmer UI & Gestures
- Wrap root UI in `GlimmerTheme(typography = createGoogleSansFlexTypography())`.
- Use `ActionCard` for single-action glanceable cards, or `Card` + `ButtonGroup(rememberButtonGroupState())` for multi-action cards.
- Attach `Modifier.onIndirectPointerGesture(...)` to focusable containers for temple swipe/tap navigation.

### Step 4: Verify in Android Studio XR Emulator
```bash
# Build debug APK
./gradlew assembleDebug

# Install & verify via ADB (works with Android Studio Android XR Emulator or device)
adb install -r app/build/outputs/apk/debug/app-debug.apk
```
Run GlassLab project check before shipping:
```bash
npx glasslab check-project ./my-android-xr-app --device samsung-android-xr
```

## 4. Troubleshooting Playbook

| Symptom | Root Cause | Fix |
|---|---|---|
| Compile error: `Modifier.surface(clickable = ...)` unresolved | Recent Glimmer removed `focusable`/`clickable` overloads from `Modifier.surface()` | Apply `Modifier.surface().focusable().clickable { ... }` as separate chained modifiers |
| Compile error: Kotlin metadata mismatch | `glimmer:1.0.0-alpha23` requires Kotlin 2.2 (`kotlinc 2.2`) | Upgrade Kotlin Gradle plugin to `2.2.x` in `build.gradle.kts` / `libs.versions.toml` |
| Activity launches on phone screen instead of glasses | Missing `requiredDisplayCategory` in `AndroidManifest.xml` | Add `android:requiredDisplayCategory="android.hardware.display.category.XR_PROJECTED"` and `android:exported="true"` |
| Swipe on glasses temple ignored | `onIndirectPointerGesture` applied to non-focusable composable | Ensure `.focusTarget()` or `.focusable()` is attached and request initial focus |
| Background washes out real-world view on waveguide | Light/gray Material theme background leaked in | Wrap root in `GlimmerTheme` on a `#000000` background; remove Material `Surface` defaults |

## 5. Reference Files
- Verified Glimmer + SceneCore code patterns: `references/api-patterns.md`
- Runnable Gradle + Kotlin Glimmer starter: `templates/android-xr-glimmer-starter/`
- Official docs: https://developer.android.com/jetpack/androidx/releases/xr-glimmer
