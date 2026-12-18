import fs from 'node:fs';
import path from 'node:path';
import { loadAllProfiles } from './profiles.js';
import { loadShowcaseApps } from './showcase.js';

export function generateLlmsTxt(): string {
  const profiles = loadAllProfiles();
  const apps = loadShowcaseApps();

  const lines: string[] = [
    '# GlassLab — Open-Source Smart Glasses & XR Hardware Spec Registry',
    '',
    '> Machine-readable hardware budgets, optical constraints, native SDK requirements, and community showcase for AI coding assistants (Gemini, Cursor, Claude Code, Codex) and XR engineers.',
    '',
    '## Supported Smart Glasses & XR Hardware Budgets',
    '',
  ];

  for (const p of profiles) {
    const b = p.visualAssetBudgets;
    lines.push(`### ${p.name} (${p.id})`);
    lines.push(`- Vendor: ${p.vendor} | Region: ${p.region} | Last Verified: ${p.lastVerified}`);
    lines.push(`- Summary: ${p.summaryEn}`);
    lines.push(
      `- Display & Optics: ${p.display.width}x${p.display.height} (${p.display.colorModel}, ${p.optical.colorDepthBits}-bit, FOV ~${p.optical.fovDiagonalDeg ?? '?'}°, Waveguide=${p.optical.waveguide}, BlackIsTransparent=${p.optical.blackIsTransparent}, Max APL=${p.optical.maxAplPercent}%)`
    );
    lines.push(
      `- 3D Budget (Recommended): ${
        b.supports3D
          ? `Supports 3D | Scene <= ${b.maxSceneTriangles.toLocaleString()} tris | Single Asset <= ${b.maxSingleAssetTriangles.toLocaleString()} tris | DrawCalls <= ${b.maxDrawCalls} | Bones <= ${b.maxBonesPerMesh} | Max Texture ${b.maxTextureDimensionPx}px (${b.preferredTextureCompression.join('/')}) | Realtime Shadows=${b.allowRealtimeShadows}`
          : `NO 3D (2D HUD only) | Max Image ${b.maxTextureDimensionPx}px | Max Asset ${b.maxAssetFileSizeKB}KB`
      }`
    );
    lines.push(
      `- Native SDK: ${p.nativeSdk.sdkName} | Engines: ${p.nativeSdk.recommendedEngines.join(', ')} | Graphics: ${p.nativeSdk.graphicsApis.join(', ')}`
    );
    lines.push(
      `- Permissions: Camera=${p.permissions.camera}, Microphone=${p.permissions.microphone}, Hover=${p.input.hoverSupported}, On-Glasses Password=${p.input.passwordEntryAllowed}`
    );
    lines.push(`- Official Simulator: ${p.nativeSdk.officialSimulator}`);
    lines.push(`- Deploy: \`${p.nativeSdk.deployCommand}\``);
    for (const c of p.optical.opticalConstraints) {
      lines.push(`  - Constraint: ${c}`);
    }
    for (const doc of p.officialDocs) {
      lines.push(`  - Official Doc: [${doc.title}](${doc.url})`);
    }
    lines.push('');
  }

  lines.push('## Community Open-Source Showcase');
  lines.push('');
  for (const app of apps) {
    lines.push(`- **${app.name}** (${app.devices.join(', ')}): ${app.taglineEn} — ${app.repoUrl}`);
  }
  lines.push('');

  return lines.join('\n');
}

import { T1_SKILLS } from './installer.js';

function loadT1SkillBundles() {
  const skillsRoot = path.resolve(process.cwd(), 'skills');
  return T1_SKILLS.map((meta) => {
    const dir = path.join(skillsRoot, meta.id);
    const skillMdPath = path.join(dir, 'SKILL.md');
    const skillMd = fs.existsSync(skillMdPath) ? fs.readFileSync(skillMdPath, 'utf8') : '';
    const refsDir = path.join(dir, 'references');
    const references: Array<{ name: string; content: string }> = [];
    if (fs.existsSync(refsDir)) {
      for (const f of fs.readdirSync(refsDir).sort()) {
        if (f.endsWith('.md')) {
          references.push({ name: f, content: fs.readFileSync(path.join(refsDir, f), 'utf8') });
        }
      }
    }
    return { ...meta, skillMd, references };
  });
}

export function buildPlatformArtifacts(webOutDir: string): {
  llmsPath: string;
  dataJsonPath: string;
  deviceCount: number;
  appCount: number;
} {
  const absWebDir = path.resolve(webOutDir);
  const dataDir = path.join(absWebDir, 'data');
  fs.mkdirSync(dataDir, { recursive: true });

  const profiles = loadAllProfiles();
  const apps = loadShowcaseApps();
  const t1Skills = loadT1SkillBundles();

  const llmsContent = generateLlmsTxt();
  const llmsPath = path.join(absWebDir, 'llms.txt');
  fs.writeFileSync(llmsPath, llmsContent, 'utf8');

  const dataJsonPath = path.join(dataDir, 'glasslab-data.json');
  fs.writeFileSync(
    dataJsonPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString().slice(0, 10),
        t1Skills,
        profiles,
        showcase: apps,
      },
      null,
      2
    ),
    'utf8'
  );

  return {
    llmsPath,
    dataJsonPath,
    deviceCount: profiles.length,
    appCount: apps.length,
  };
}
