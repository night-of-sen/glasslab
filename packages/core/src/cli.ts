#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { getProfileById, loadAllProfiles } from './profiles.js';
import { loadShowcaseApps } from './showcase.js';
import { checkAssetFile } from './asset-checker.js';
import { checkNativeProject } from './project-checker.js';
import { exportUnityValidator } from './unity-generator.js';
import { buildPlatformArtifacts, generateLlmsTxt } from './llms-generator.js';
import { buildAllSkills } from './skill-generator.js';
import { installSkillBundle, T1_SKILLS, type TargetAgent } from './installer.js';
import { runNativeDoctor } from './doctor.js';

function getFlag(args: string[], name: string, fallback?: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

function printUsage(): void {
  console.log(`GlassLab — Open-Source Smart-Glasses & XR Platform CLI (v0.2.0)

Commands:
  glasslab init --skill <even-g2|android-xr|rayneo-x3|unity-openxr-glasses|all-t1> [--agent <cursor|claude|gemini|codex|windsurf|all>] [--with-template] [--dir <path>]
      Install executable T1 AI coding skills into Cursor/Claude/Gemini/Codex/Windsurf & optionally scaffold starter code

  glasslab specs [deviceId] [--json]
      Show verified hardware specs & recommended 3D/optical/SDK budgets

  glasslab showcase [--device <id>] [--json]
      List community open-source smart-glasses & XR apps

  glasslab check-asset <file.glb|.gltf|.png|.jpg|.ktx2> [--device <id|all>] [--json]
      Parse binary 3D model / texture & audit against glasses hardware limits

  glasslab check-project <unityOrAndroidDir> --device <id> [--json]
      Preflight Unity (Packages/ProjectSettings) or Android (AndroidManifest) + scan assets

  glasslab export-unity [--out unity/Assets/Editor/GlassLabBudgetValidator.cs]
      Generate native Unity Editor C# validator script synced from profiles/*.json

  glasslab build-skills [--out skills]
      Auto-compile xr-glasses-director + all 14 device SKILL.md files from profiles/*.json

  glasslab build-web [--out apps/web]
      Build static platform data (glasslab-data.json), llms.txt, AI skills & Unity script

  glasslab serve-web [--dir apps/web] [--port 4180]
      Preview the GlassLab bilingual platform website locally

  glasslab doctor [--json]
      Check local ADB devices, Unity Hub, Android SDK, Blender & official deploy commands
`);
}

function formatSpecsTable(deviceId?: string): void {
  const list = deviceId ? [getProfileById(deviceId)] : loadAllProfiles();
  for (const p of list) {
    const b = p.visualAssetBudgets;
    console.log(`\n=== ${p.name} / ${p.nameZh} (${p.id}) ===`);
    console.log(`  Verified  : ${p.lastVerified} | Region: ${p.region} | Vendor: ${p.vendor}`);
    console.log(`  Display   : ${p.display.width}x${p.display.height} (${p.display.colorModel}, ${p.optical.colorDepthBits}-bit, FOV ~${p.optical.fovDiagonalDeg ?? '?'}°, Max APL ${p.optical.maxAplPercent}%)`);
    console.log(`  3D Budget : ${b.supports3D ? `Scene <= ${b.maxSceneTriangles.toLocaleString()} tris | Single <= ${b.maxSingleAssetTriangles.toLocaleString()} tris | DrawCalls <= ${b.maxDrawCalls} | Bones <= ${b.maxBonesPerMesh}` : 'NO 3D (2D Optical HUD only)'}`);
    console.log(`  Textures  : Max ${b.maxTextureDimensionPx}px | POT=${b.requirePowerOfTwoTextures} | Compression=[${b.preferredTextureCompression.join(', ')}] | MaxFile=${b.maxAssetFileSizeKB}KB | VRAM <= ${b.maxVramBudgetMB}MB`);
    console.log(`  Native SDK: ${p.nativeSdk.sdkName} | Graphics=[${p.nativeSdk.graphicsApis.join(', ')}] | Target FPS=${p.budgets.targetFps ?? 'N/A'}`);
    console.log(`  Simulator : ${p.nativeSdk.officialSimulator}`);
    console.log(`  Deploy    : ${p.nativeSdk.deployCommand}`);
  }
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.cs': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

function serveWebDir(dir: string, port: number): void {
  const absDir = path.resolve(dir);
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const target = path.resolve(absDir, rel);
    if (!target.startsWith(absDir) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(target).pipe(res);
  });

  server.listen(port, () => {
    console.log(`GlassLab Platform Website running at http://localhost:${port}`);
    console.log(`Serving static directory: ${absDir}`);
  });
}

async function main(): Promise<void> {
  const [, , cmd, ...args] = process.argv;

  if (!cmd || cmd === '--help' || cmd === '-h') {
    printUsage();
    return;
  }

  if (cmd === 'init' || cmd === 'install-skill') {
    if (args.includes('--list')) {
      console.log('Available T1 Deep Executable Skills:');
      for (const s of T1_SKILLS) {
        console.log(`  - ${s.id.padEnd(22)} ${s.titleZh}  [${s.stack}]`);
      }
      return;
    }
    const skill = getFlag(args, '--skill') || getFlag(args, '--device') || 'all-t1';
    const agent = (getFlag(args, '--agent', 'all') as TargetAgent);
    const targetDir = getFlag(args, '--dir', process.cwd())!;
    const withTemplate = args.includes('--with-template') || args.includes('-t');
    const res = installSkillBundle({ skill, agent, targetDir, withTemplate });
    console.log(`Installed GlassLab AI skills (${res.installedSkills.join(', ')}) for [${agent}] into ${path.resolve(targetDir)}:`);
    for (const f of res.writtenFiles) {
      console.log(`  + ${path.relative(path.resolve(targetDir), f)}`);
    }
    if (res.scaffoldedTemplateDir) {
      console.log(`\nStarter project scaffolded at: ${res.scaffoldedTemplateDir}`);
    }
    return;
  }

  if (cmd === 'specs' || cmd === 'list') {
    const target = args[0] && !args[0].startsWith('--') ? args[0] : undefined;
    if (args.includes('--json')) {
      console.log(JSON.stringify(target ? getProfileById(target) : loadAllProfiles(), null, 2));
    } else {
      formatSpecsTable(target);
    }
    return;
  }

  if (cmd === 'showcase') {
    const device = getFlag(args, '--device');
    const apps = loadShowcaseApps().filter((a) => !device || a.devices.includes(device));
    if (args.includes('--json')) {
      console.log(JSON.stringify(apps, null, 2));
      return;
    }
    for (const app of apps) {
      console.log(`- ${app.name} [${app.devices.join(', ')}] — ${app.taglineZh}`);
      console.log(`  ${app.repoUrl}`);
    }
    return;
  }

  if (cmd === 'check-asset') {
    const file = args[0];
    if (!file) throw new Error('Usage: glasslab check-asset <file.glb|.gltf|.png|.jpg> [--device <id|all>]');
    const device = getFlag(args, '--device', 'all')!;
    const report = checkAssetFile(file, device);
    if (args.includes('--json')) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }

    console.log(`\nAsset: ${report.filePath}`);
    if (report.parsed.kind === 'gltf-model') {
      const m = report.parsed;
      console.log(`Type : 3D Model (${m.fileSizeKB} KB) | Triangles: ${m.triangles.toLocaleString()} | Meshes: ${m.meshCount} | Primitives(DC): ${m.primitiveCount} | Materials: ${m.materialCount} | MaxBones: ${m.maxBonesPerSkin} | Textures: ${m.textures.length}`);
    } else {
      const t = report.parsed.texture;
      console.log(`Type : Texture (${report.parsed.fileSizeKB} KB) | ${t.width}x${t.height} (${t.format}) | POT: ${t.isPowerOfTwo}`);
    }

    let anyFail = false;
    for (const dev of report.results) {
      if (dev.summary.fail > 0) anyFail = true;
      const badge = dev.summary.fail > 0 ? 'FAIL' : dev.summary.warn > 0 ? 'WARN' : 'PASS';
      console.log(`\n[${badge}] ${dev.deviceName} (${dev.deviceId})  (PASS ${dev.summary.pass} | WARN ${dev.summary.warn} | FAIL ${dev.summary.fail})`);
      for (const f of dev.findings) {
        if (f.severity !== 'pass' || device !== 'all') {
          console.log(`  - [${f.severity.toUpperCase()}] ${f.ruleId}: ${f.actual} (limit: ${f.limit}) -> ${f.message}`);
        }
      }
    }
    if (anyFail && device !== 'all') process.exitCode = 1;
    return;
  }

  if (cmd === 'check-project') {
    const dir = args[0];
    const device = getFlag(args, '--device', 'quest-webxr')!;
    if (!dir) throw new Error('Usage: glasslab check-project <projectDir> --device <id>');
    const report = checkNativeProject(dir, device);
    if (args.includes('--json')) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }
    console.log(`\nProject : ${report.projectDir} (${report.detectedType})`);
    console.log(`Target  : ${report.deviceName} (${report.deviceId})`);
    console.log(`Assets  : ${report.scannedAssets} scanned | PASS ${report.summary.pass} | WARN ${report.summary.warn} | FAIL ${report.summary.fail}\n`);
    for (const f of report.findings) {
      const loc = f.file ? ` (${f.file})` : '';
      console.log(`  [${f.severity.toUpperCase()}] [${f.category}]${loc} ${f.message}`);
    }
    if (report.summary.fail > 0) process.exitCode = 1;
    return;
  }

  if (cmd === 'export-unity') {
    const out = getFlag(args, '--out', 'unity/Assets/Editor/GlassLabBudgetValidator.cs')!;
    const saved = exportUnityValidator(out);
    console.log(`Generated Unity Editor Validator: ${saved}`);
    return;
  }

  if (cmd === 'llms') {
    console.log(generateLlmsTxt());
    return;
  }

  if (cmd === 'build-skills') {
    const outDir = getFlag(args, '--out', 'skills')!;
    const built = buildAllSkills(outDir);
    console.log(`Compiled ${built.count} GlassLab AI Skills in ${outDir}:`);
    for (const f of built.files) console.log(`  - ${f}`);
    return;
  }

  if (cmd === 'build-web') {
    const outDir = getFlag(args, '--out', 'apps/web')!;
    const res = buildPlatformArtifacts(outDir);
    const unityOut = exportUnityValidator(path.join(outDir, 'downloads', 'GlassLabBudgetValidator.cs'));
    exportUnityValidator('unity/Assets/Editor/GlassLabBudgetValidator.cs');
    const skillsRes = buildAllSkills('skills');
    console.log(`Built GlassLab Platform artifacts (${res.deviceCount} devices, ${res.appCount} showcase apps, ${skillsRes.count} AI skills):`);
    console.log(`  - ${res.dataJsonPath}`);
    console.log(`  - ${res.llmsPath}`);
    console.log(`  - ${unityOut}`);
    console.log(`  - skills/ (${skillsRes.count} SKILL.md files synced)`);
    return;
  }

  if (cmd === 'serve-web') {
    const dir = getFlag(args, '--dir', 'apps/web')!;
    const port = Number(getFlag(args, '--port', '4180'));
    serveWebDir(dir, port);
    return;
  }

  if (cmd === 'doctor') {
    const report = runNativeDoctor();
    if (args.includes('--json')) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }
    console.log(`\nGlassLab Native Toolchain Doctor (${report.platform}, Node ${report.nodeVersion})\n`);
    for (const t of report.tools) {
      console.log(`  [${t.installed ? 'OK  ' : 'MISS'}] ${t.name.padEnd(18)} ${t.detail}`);
    }
    console.log(`\nConnected ADB Devices (${report.adbDevices.length}):`);
    if (report.adbDevices.length === 0) {
      console.log('  (none detected)');
    } else {
      for (const d of report.adbDevices) console.log(`  - ${d}`);
    }
    return;
  }

  printUsage();
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
