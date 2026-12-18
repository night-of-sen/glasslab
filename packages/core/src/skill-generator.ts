import fs from 'node:fs';
import path from 'node:path';
import { loadAllProfiles } from './profiles.js';
import type { DeviceProfile } from './schema/device-profile.schema.js';

const ABSORBED_PATTERNS: Record<string, string[]> = {
  'apple-vision-pro': [
    'Use RealityKit + SwiftUI volumetric windows positioned at 1.5m–2.0m; rely on system `.hoverEffect()` for eye-gaze feedback instead of custom cursors.',
    'Prefer USDZ / Reality Composer Pro PBR assets with baked lighting and dynamic foveated rendering.',
  ],
  'samsung-android-xr': [
    'For headsets: Unity 6 OpenXR (`com.unity.xr.androidxr-openxr`) + Vulkan + URP + Foveated Rendering + Passthrough Composition Layers.',
    'For optical see-through glasses: use Jetpack Compose Glimmer (`TitleChip`, outline focus states, zero ripple animations) for glanceable legibility.',
  ],
  'quest-webxr': [
    'Use Unity OpenXR / Meta XR All-in-One SDK with Vulkan Single-Pass Instanced, Linear color space, and MSAA 4x.',
    'Keep visible scene <= 150k tris, <= 100 Draw Calls, disable realtime shadows, and avoid full-screen bloom/SSAO post-processing.',
  ],
  'pico-4-ultra': [
    'PICO Unity Integration SDK 3.1.0+ strictly mandates 64-bit `arm64-v8a` builds.',
    'Use PICO Sense Pack (Spatial Mesh + Shared Spatial Anchors) and Single-Pass Instanced rendering; test locally with PICO Emulator.',
  ],
  'xreal-sbs': [
    'Use XREAL SDK 3.x in Unity URP; treat `#000000` as optical see-through on birdbath micro-OLED and avoid opaque skyboxes in AR mode.',
    'Support Full-SBS 3840x1080 and Half-SBS 1920x1080 fallback; keep stereo UI convergence between 1.5m and 4.0m.',
  ],
  'viture-xr': [
    'Install `com.viture.xr` + XR Interaction Toolkit + XR Hands; per official VITURE Unity docs, disable Cast Shadows in `Mobile_RPAsset`.',
    'Include `Viture Quick Actions` prefab for system Home & first-person recording, and handle 2D (1920x1080) <-> 3D SBS (3840x1080) switching.',
  ],
  'rayneo-x3': [
    'Android 12 binocular dual-display tears vanilla phone UI in half: ALWAYS use `MirrorContainerView` / `BaseMirrorActivity` (Android ARDK) or Unity OpenXR stereo camera.',
    'Use explicit discrete focus (`FocusHolder` / `TempleAction`) instead of 2D touch assumptions; sideload APKs via `adb install` into App Lab.',
  ],
  'snap-spectacles': [
    'Author in Snap Lens Studio (TypeScript/JS, NOT Unity); enforce 60 FPS with low-poly meshes, minimal alpha overdraw, and zero realtime shadows.',
    'Use Spectacles Auth Kit for OAuth2 redirects via the companion mobile app; never put password inputs on-glasses.',
  ],
  'inmo-air3': [
    'Wireless standalone Android AR waveguide: keep `#000000` transparent background, APL <= 45%, and <= 65k scene tris to prevent thermal throttling.',
    'Design navigation for discrete ring + temple-tap focus traversal rather than pointer hover.',
  ],
  'rokid-hud': [
    'Portrait 480x640 monochrome green micro-LED waveguide (1500 nits): red/blue channels emit zero light—author strictly in pure green/luminance on `#000000`.',
    'No 3D meshes on HUD glasses; use crisp >= 22px monospace/sans typography (e.g. JetBrains Mono) and keep lit pixel APL <= 35%.',
  ],
  'even-g2': [
    'Zero CSS/DOM/3D: strictly Even Hub BLE firmware container protocol (max 4 containers/page, 1000 chars startup, images 20–200 x 20–100 px).',
    '4-bit green monochrome (16 shades `0x0`–`0xF`, `0x0` transparent); ~60KB BLE frame takes ~500ms so avoid continuous animations.',
  ],
  'starv-air2': [
    '44g embedded monochrome green waveguide (640x480, 2000 nits, 32MB RAM / 64MB Flash): strictly lightweight 2D HUD cards, zero 3D.',
    'Keep lit pixels <= 35% for 204mAh battery life and drive navigation via temple wheel / StarV Ring2 events.',
  ],
  'meta-rayban-display': [
    'Monocular 600x600 full-color waveguide via Meta Wearables DAT & WebMCP: `#000000` background, APL <= 35%, images <= 600x600, video < 400px/side and <= 70,000 total pixels.',
    'No `:hover` dependencies, no on-glasses password inputs, no direct camera/mic web access; design for touchpad + Neural Band discrete navigation.',
  ],
  'brilliant-frame': [
    'On-device Lua VM over BLE (`frame.display` 640x400, max 16 palette colors simultaneously); quantize bitmaps to 4-bit indexed color before BLE transfer.',
    'Call `frame.display.power_save(true)` when idle to prevent micro-OLED burn-in; camera and mic are directly scriptable via `frame.camera` / `frame.microphone`.',
  ],
};

function renderDeviceSkill(p: DeviceProfile): string {
  const b = p.visualAssetBudgets;
  const absorbed = ABSORBED_PATTERNS[p.id] ?? [];

  return `---
name: glasslab-${p.id}
description: Verified native development rules, optical limits, and 3D/asset budgets for ${p.name} (${p.nameZh}). Auto-synced from profiles/${p.id}.json (verified ${p.lastVerified}).
---

# ${p.name} — ${p.nameZh}

> **Single Source of Truth**: Auto-generated from \`profiles/${p.id}.json\` (Last Verified: \`${p.lastVerified}\`, Vendor: ${p.vendor}, Region: ${p.region}).

## 1. Hardware & Optical Red Lines (Official Specs)
- **Display**: \`${p.display.width}x${p.display.height}\` (${p.display.orientation}, \`${p.display.colorModel}\`, \`${p.optical.colorDepthBits}-bit\`, SBS: \`${p.display.sbsMode}\`)
- **Optics**: Waveguide=\`${p.optical.waveguide}\` | Black Is Transparent=\`${p.optical.blackIsTransparent}\` | FOV ~\`${p.optical.fovDiagonalDeg ?? '?'}°\` | Max APL=\`${p.optical.maxAplPercent}%\`
- **Permissions**: Camera=\`${p.permissions.camera}\` | Microphone=\`${p.permissions.microphone}\` | Hover=\`${p.input.hoverSupported}\` | On-Glasses Password=\`${p.input.passwordEntryAllowed}\`
- **Primary Input**: ${p.input.primary.join(', ')}

## 2. Visual & 3D Asset Budgets (Recommended Frame-Pacing Limits)
- **3D Mesh Support**: ${b.supports3D ? '**Yes**' : '**NO (2D Optical HUD Only — reject 3D meshes)**'}
${
  b.supports3D
    ? `- **Scene Triangles**: <= \`${b.maxSceneTriangles.toLocaleString()}\` tris | **Single Asset**: <= \`${b.maxSingleAssetTriangles.toLocaleString()}\` tris
- **Draw Calls**: <= \`${b.maxDrawCalls}\` | **Materials/Asset**: <= \`${b.maxMaterialsPerAsset}\` | **Max Skin Bones**: <= \`${b.maxBonesPerMesh}\`
- **Realtime Shadows**: ${b.allowRealtimeShadows ? 'Allowed' : '**Disabled (bake lightmaps)**'}`
    : `- **Max Draw Calls / Containers**: <= \`${b.maxDrawCalls}\``
}
- **Max Texture / Image**: \`${b.maxTextureDimensionPx}px\` | Power-of-Two Required: \`${b.requirePowerOfTwoTextures}\` | Compression: \`${b.preferredTextureCompression.join(', ')}\`
- **Max Asset File Size**: \`${b.maxAssetFileSizeKB} KB\` | **VRAM Budget**: \`${b.maxVramBudgetMB} MB\` | **Target FPS**: \`${p.budgets.targetFps ?? 'N/A'}\`

## 3. Native SDK & Verification Loop
- **Official SDK**: ${p.nativeSdk.sdkName}
- **Recommended Engines**: ${p.nativeSdk.recommendedEngines.join(' | ')}
- **Graphics APIs**: ${p.nativeSdk.graphicsApis.join(', ')}${p.nativeSdk.requiredAbi.length ? ` | Required ABI: \`${p.nativeSdk.requiredAbi.join(', ')}\`` : ''}${p.nativeSdk.minAndroidApi ? ` | Min Android API: \`${p.nativeSdk.minAndroidApi}\`` : ''}
- **Official Simulator**: ${p.nativeSdk.officialSimulator}
- **Deploy Command**: \`${p.nativeSdk.deployCommand}\`
- **GlassLab Pre-Check**: \`pnpm glasslab check-asset <file.glb|png> --device ${p.id}\`

## 4. Battle-Tested Engineering Rules (Absorbed & Maintained by GlassLab)
${p.optical.opticalConstraints.map((c) => `- ${c}`).join('\n')}
${absorbed.map((c) => `- ${c}`).join('\n')}

## 5. Official Documentation Sources
${p.officialDocs.map((d) => `- [${d.title}](${d.url})`).join('\n')}
`;
}

function renderDirectorSkill(profiles: DeviceProfile[]): string {
  const rows = profiles
    .map((p) => {
      const b = p.visualAssetBudgets;
      const d3 = b.supports3D
        ? `Yes (${(b.maxSceneTriangles / 1000).toFixed(0)}k tris / ${b.maxDrawCalls} DC)`
        : 'No (2D HUD)';
      return `| \`${p.id}\` | ${p.name} | ${p.display.width}×${p.display.height} | ${d3} | ${b.maxTextureDimensionPx}px | ${p.permissions.camera} | ${p.nativeSdk.sdkName} |`;
    })
    .join('\n');

  return `---
name: xr-glasses-director
description: Master GlassLab router skill for developing native smart-glasses and XR apps across multiple brands. Routes to 4 T1 executable code-level skills (with starter templates & API patterns) plus 14 verified hardware spec cards.
---

# GlassLab XR & Smart-Glasses Director

> **Primary Mission**: Help developers use AI to build real, compilable, optically safe apps across smart-glasses brands without SDK hallucinations.

## Tier-1 Deep Executable Skills (Full API Patterns + Starter Templates)

Always prefer these 4 code-level skills when building real apps:

| Skill Path | Target Ecosystem | Starter Template | Install Command |
|---|---|---|---|
| \`skills/even-g2/SKILL.md\` | **Even Realities G2** (TS + Even Hub Simulator) | \`templates/even-g2-starter/\` | \`glasslab init --skill even-g2 --agent cursor --with-template\` |
| \`skills/android-xr/SKILL.md\` | **Android XR** (Glimmer Display Glasses + SceneCore Headsets) | \`templates/android-xr-glimmer-starter/\` | \`glasslab init --skill android-xr --agent cursor --with-template\` |
| \`skills/rayneo-x3/SKILL.md\` | **RayNeo X3 / X-Series** (Android ARDK Binocular Mirroring) | \`templates/rayneo-x3-starter/\` | \`glasslab init --skill rayneo-x3 --agent cursor --with-template\` |
| \`skills/unity-openxr-glasses/SKILL.md\` | **Unity OpenXR Cross-Device 3D** (Quest 3 / PICO 4 Ultra / XREAL / VITURE) | \`templates/unity-openxr-starter/\` | \`glasslab init --skill unity-openxr-glasses --agent cursor --with-template\` |

## Mandatory Routing Workflow
1. **Pick the Right T1 Skill** above (or a T2/T3 hardware spec card below) and read its \`SKILL.md\` + \`references/\` before generating code.
2. **Enforce Hard Optical & Hardware Gates**:
   - Never generate 3D meshes/WebGL for 2D HUD devices (\`even-g2\`, \`rokid-hud\`, \`starv-air2\`, \`meta-rayban-display\`, \`brilliant-frame\`).
   - For optical waveguides (\`waveguide: true\`), enforce \`#000000\` transparent background and keep lit pixel APL within device budget (\`30%–45%\`).
   - Never put on-glasses password forms or \`:hover\`-only controls on glasses without pointer hover.
3. **Verify Assets & Projects**:
   - Run \`pnpm glasslab check-asset <file> --device <id>\` for \`.glb/.gltf/.png/.jpg/.ktx2\`.
   - Run \`pnpm glasslab check-project <dir> --device <id>\` for Unity/Android projects.
   - Use \`unity/Assets/Editor/GlassLabBudgetValidator.cs\` inside Unity Editor for live scene audits.

## 14-Device Hardware Spec Matrix

| Device ID | Model | Display | 3D Budget | Max Tex | Camera | Native SDK |
|---|---|---|---|---|---|---|
${rows}
`;
}

export function buildAllSkills(skillsRootDir: string): { count: number; files: string[] } {
  const profiles = loadAllProfiles();
  const absRoot = path.resolve(skillsRootDir);
  const written: string[] = [];

  // Director skill
  const directorDir = path.join(absRoot, 'xr-glasses-director');
  fs.mkdirSync(directorDir, { recursive: true });
  const directorFile = path.join(directorDir, 'SKILL.md');
  fs.writeFileSync(directorFile, renderDirectorSkill(profiles), 'utf8');
  written.push(directorFile);

  // Clean legacy mismatched alias folder if present
  const legacyMetaDir = path.join(absRoot, 'meta-rbd');
  if (fs.existsSync(legacyMetaDir)) {
    fs.rmSync(legacyMetaDir, { recursive: true, force: true });
  }

  // Preserve hand-crafted T1 deep skills (marked tier: t1-deep or containing references/)
  const isHandCraftedDeepSkill = (dir: string, file: string): boolean => {
    if (fs.existsSync(path.join(dir, 'references'))) return true;
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes('tier: t1-deep')) return true;
    return false;
  };

  // 14 device sub-skills (auto-sync T2/T3 spec cards while preserving T1 deep skills)
  for (const p of profiles) {
    const dir = path.join(absRoot, p.id);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, 'SKILL.md');
    if (!isHandCraftedDeepSkill(dir, file)) {
      fs.writeFileSync(file, renderDeviceSkill(p), 'utf8');
    }
    written.push(file);
  }

  // Count additional cross-platform T1 skills (e.g., android-xr, unity-openxr-glasses)
  for (const extra of ['android-xr', 'unity-openxr-glasses']) {
    const extraFile = path.join(absRoot, extra, 'SKILL.md');
    if (fs.existsSync(extraFile) && !written.includes(extraFile)) {
      written.push(extraFile);
    }
  }

  return { count: written.length, files: written };
}
