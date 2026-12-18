---
name: glasslab-unity-openxr-glasses
tier: t1-deep
description: Executable cross-device Unity OpenXR + XR Interaction Toolkit (XRI) AI development skill covering Meta Quest 3, PICO 4 Ultra, XREAL One/Air, VITURE Pro/Luma, and Android XR headsets from one shared C# codebase.
---

# Unity OpenXR Cross-Device 3D Glasses & Headsets — Executable AI Skill (T1)

> **Verified Stack**: Unity 2022.3 LTS / Unity 6 (`URP Mobile`) · `com.unity.xr.openxr` · `com.unity.xr.interaction.toolkit` (XRI 3.x) · `com.unity.xr.hands` · Vulkan + Single-Pass Instanced · IL2CPP `arm64-v8a`.
> **Vendor Adapters**: Quest 3 (`com.unity.xr.meta-openxr`), PICO 4 Ultra (PICO Unity Integration SDK 3.x), XREAL (XREAL SDK 3.x), VITURE (`com.viture.xr`), Android XR (`com.unity.xr.androidxr-openxr`).
> **Template Available**: `templates/unity-openxr-starter/` (run `glasslab init --skill unity-openxr-glasses --with-template`).

## 1. Write-Once Architecture (Stop Maintaining 4 Separate Unity Projects)

Keep **95% of gameplay, UI, and 3D assets hardware-agnostic** using Unity's standard OpenXR + XRI layer, and isolate vendor differences into a thin build-target adapter (`references/vendor-adapters.md`):

- **Rendering**: Always use **URP Mobile (`Mobile_RPAsset`)** with **Vulkan**, **Single-Pass Instanced (Multiview)** stereo rendering, **SRP Batcher ON**, and **Realtime Cast Shadows OFF** (bake lightmaps / blob shadows instead).
- **Camera Background**:
  - For **Optical See-Through / AR Passthrough** (XREAL, VITURE, RayNeo, Quest/PICO MR Passthrough): set `Camera.clearFlags = CameraClearFlags.SolidColor` and `backgroundColor = new Color(0f, 0f, 0f, 0f)` (`#000000` with `0` alpha).
- **Input Abstraction**:
  - Bind actions through Unity **Input System + XR Interaction Toolkit** (`XRI Default Input Actions`) rather than hardcoding Oculus/PICO/XREAL SDK controller calls inside gameplay scripts.
- **Android Build Settings**:
  - Scripting Backend: **IL2CPP** (Mono will fail on PICO 3.1+ and Quest store checks).
  - Target Architectures: **`ARM64` (`arm64-v8a`) ONLY** (disable ARMv7).

## 2. Hard Per-Device 3D Budgets (Enforced by GlassLab)

When targeting multiple devices from one scene, author against the **lowest common target** you plan to ship on (or use LOD groups):

| Target Device | Max Scene Tris | Max Single Asset | Max Draw Calls | Max Bones | Max Texture | Target FPS |
|---|---:|---:|---:|---:|---:|---:|
| **Quest 3** (`quest-webxr`) | `150,000` | `35,000` | `100` | `64` | `2048px` (ASTC) | `90 Hz` |
| **PICO 4 Ultra** (`pico-4-ultra`) | `150,000` | `35,000` | `100` | `64` | `2048px` (ASTC) | `90 Hz` |
| **XREAL One / Air** (`xreal-sbs`) | `100,000` | `25,000` | `80` | `48` | `1024px` (ASTC) | `60–90 Hz` |
| **VITURE Pro / Luma** (`viture-xr`) | `100,000` | `25,000` | `80` | `48` | `1024px` (ASTC) | `60–120 Hz` |
| **Android XR Headset** (`samsung-android-xr`) | `200,000` | `50,000` | `120` | `64` | `2048px` (ASTC) | `90 Hz` |

## 3. Step-by-Step Build & Self-Check Workflow for AI Agents

### Step 1: Initialize Project & Pick Vendor Adapter
1. Start from `templates/unity-openxr-starter/Packages/manifest.json` (contains OpenXR + XRI + XR Hands + URP).
2. Read `references/vendor-adapters.md` and add ONLY the active vendor plugin package(s) the user needs (Quest, PICO, XREAL, VITURE, or Android XR).
3. Copy `unity/Assets/Editor/GlassLabBudgetValidator.cs` into `Assets/Editor/` so Unity Editor has a built-in **GlassLab → Validate Scene Budgets** menu item.

### Step 2: Implement Gameplay Against Unified Rig
- Use `CrossDeviceGlassesRig.cs` (from starter template) to configure transparent `#000000` clear color for AR glasses, lock target frame rate, and keep world-space Canvas UI at `1.2m–2.0m` comfort distance (`~0.001` canvas scale) so users never suffer vergence-accommodation eye strain.

### Step 3: Run Automated Pre-Build Audits (Zero Guesswork)
Before building an APK, run GlassLab CLI checks from the project root:
```bash
# Audit every .glb/.png asset against your target device
npx glasslab check-asset Assets/Models/hero.glb --device quest-webxr

# Audit Unity Packages/manifest.json, ProjectSettings & assets together
npx glasslab check-project . --device pico-4-ultra
```
In Unity Editor, open **Tools → GlassLab → Validate Scene Budgets**, select the target device, and resolve all `FAIL` items (oversized textures, realtime shadow casters, over-budget triangles/bones).

### Step 4: Build & Deploy via ADB
```bash
adb devices
adb install -r Builds/GlassLabXR.apk
```

## 4. Troubleshooting Playbook

| Symptom | Root Cause | Fix |
|---|---|---|
| Black screen or crash on PICO 4 Ultra | Built with Mono or `ARMv7` enabled (PICO SDK 3.1+ requires 64-bit `arm64-v8a`) | Switch Scripting Backend to **IL2CPP** and check **ARM64** only |
| Frame rate drops below 60 FPS on XREAL / VITURE | URP Cast Shadows enabled or Multi-Pass stereo rendering active | Disable Cast Shadows in `Mobile_RPAsset`, enable **Single-Pass Instanced** + **SRP Batcher** |
| Skybox blocks real-world view on AR glasses | Camera Clear Flags left on `Skybox` instead of transparent black | Set `CameraClearFlags.SolidColor` with `new Color(0, 0, 0, 0)` |
| World-space UI causes eye fatigue / double vision | Canvas placed `< 0.7m` from camera | Keep HUD/panels at `1.2m–2.0m` distance and avoid full-bleed bright panels |
| Hands / controllers don't respond across Quest & PICO | Hardcoded vendor input API (`OVRInput` / `PXR_Input`) | Route input through Unity Input System + XRI `InputActionProperty` |

## 5. Reference Files
- Vendor UPM package IDs & adapter configs: `references/vendor-adapters.md`
- Starter Unity package manifest & C# scripts: `templates/unity-openxr-starter/`
- Unity Editor live scene validator: `unity/Assets/Editor/GlassLabBudgetValidator.cs`
