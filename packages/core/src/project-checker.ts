import fs from 'node:fs';
import path from 'node:path';
import { checkAssetFile } from './asset-checker.js';
import { getProfileById } from './profiles.js';

export interface ProjectCheckFinding {
  category: 'unity-packages' | 'unity-settings' | 'android-manifest' | 'assets';
  severity: 'pass' | 'warn' | 'fail';
  message: string;
  file?: string;
}

export interface ProjectAuditReport {
  projectDir: string;
  deviceId: string;
  deviceName: string;
  detectedType: 'unity' | 'android' | 'hybrid' | 'generic';
  scannedAssets: number;
  summary: { pass: number; warn: number; fail: number };
  findings: ProjectCheckFinding[];
}

const ASSET_EXTS = new Set(['.glb', '.gltf', '.png', '.jpg', '.jpeg', '.ktx2']);
const IGNORE_DIRS = new Set(['node_modules', 'Library', 'Temp', 'Obj', 'Logs', '.git', 'build', '.gradle']);

function walkAssetFiles(dir: string, out: string[] = [], limit = 200): string[] {
  if (!fs.existsSync(dir) || out.length >= limit) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (out.length >= limit) break;
    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name)) {
        walkAssetFiles(path.join(dir, entry.name), out, limit);
      }
    } else if (ASSET_EXTS.has(path.extname(entry.name).toLowerCase())) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

export function checkNativeProject(projectDir: string, deviceId: string): ProjectAuditReport {
  const absDir = path.resolve(projectDir);
  if (!fs.existsSync(absDir)) {
    throw new Error(`Project directory not found: ${absDir}`);
  }

  const profile = getProfileById(deviceId);
  const findings: ProjectCheckFinding[] = [];

  const unityManifestPath = path.join(absDir, 'Packages', 'manifest.json');
  const unitySettingsPath = path.join(absDir, 'ProjectSettings', 'ProjectSettings.asset');
  const androidManifestCandidates = [
    path.join(absDir, 'app', 'src', 'main', 'AndroidManifest.xml'),
    path.join(absDir, 'Assets', 'Plugins', 'Android', 'AndroidManifest.xml'),
    path.join(absDir, 'AndroidManifest.xml'),
  ];
  const androidManifestPath = androidManifestCandidates.find((p) => fs.existsSync(p));

  const isUnity = fs.existsSync(unityManifestPath) || fs.existsSync(unitySettingsPath);
  const isAndroid = Boolean(androidManifestPath);
  const detectedType =
    isUnity && isAndroid ? 'hybrid' : isUnity ? 'unity' : isAndroid ? 'android' : 'generic';

  // 1. Unity Packages check
  if (fs.existsSync(unityManifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(unityManifestPath, 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    const deps = manifest.dependencies ?? {};
    for (const reqPkg of profile.nativeSdk.requiredUnityPackages) {
      const hasPkg = Boolean(deps[reqPkg]);
      findings.push({
        category: 'unity-packages',
        severity: hasPkg ? 'pass' : 'fail',
        file: 'Packages/manifest.json',
        message: hasPkg
          ? `Required Unity package "${reqPkg}" is installed (${deps[reqPkg]}).`
          : `Missing required Unity package "${reqPkg}" for ${profile.name}.`,
      });
    }
  } else if (profile.nativeSdk.requiredUnityPackages.length > 0) {
    findings.push({
      category: 'unity-packages',
      severity: 'warn',
      message: `No Unity Packages/manifest.json detected. ${profile.name} recommends: ${profile.nativeSdk.recommendedEngines.join(', ')}.`,
    });
  }

  // 2. Unity PlayerSettings check (ARM64 + Linear Color Space + Vulkan)
  if (fs.existsSync(unitySettingsPath)) {
    const settingsText = fs.readFileSync(unitySettingsPath, 'utf8');
    if (profile.nativeSdk.requiredAbi.includes('arm64-v8a')) {
      // AndroidTargetArchitectures: 2 = ARM64, 3 = ARMv7+ARM64
      const arm64Match = settingsText.match(/AndroidTargetArchitectures:\s*(\d+)/);
      const val = arm64Match ? Number(arm64Match[1]) : 0;
      const hasArm64 = (val & 2) === 2;
      findings.push({
        category: 'unity-settings',
        severity: hasArm64 ? 'pass' : 'fail',
        file: 'ProjectSettings/ProjectSettings.asset',
        message: hasArm64
          ? 'AndroidTargetArchitectures includes ARM64 (IL2CPP).'
          : 'ARM64 is not enabled in ProjectSettings.asset (required for Quest/XREAL/Android XR).',
      });
    }
    if (profile.visualAssetBudgets.supports3D) {
      const linearMatch = settingsText.match(/m_ActiveColorSpace:\s*(\d+)/);
      const isLinear = linearMatch ? Number(linearMatch[1]) === 1 : false;
      findings.push({
        category: 'unity-settings',
        severity: isLinear ? 'pass' : 'warn',
        file: 'ProjectSettings/ProjectSettings.asset',
        message: isLinear
          ? 'Active Color Space is Linear (recommended for PBR XR rendering).'
          : 'Active Color Space is Gamma; switch to Linear for physically accurate XR lighting.',
      });
    }
  }

  // 3. AndroidManifest.xml features check
  if (androidManifestPath) {
    const xml = fs.readFileSync(androidManifestPath, 'utf8');
    for (const feature of profile.nativeSdk.requiredAndroidFeatures) {
      const hasFeature = xml.includes(feature);
      findings.push({
        category: 'android-manifest',
        severity: hasFeature ? 'pass' : 'warn',
        file: path.relative(absDir, androidManifestPath),
        message: hasFeature
          ? `AndroidManifest declares "${feature}".`
          : `AndroidManifest is missing "${feature}" required/recommended by ${profile.name}.`,
      });
    }
  }

  // 4. Scan project 3D models & textures against device budgets
  const scanRoots = [
    path.join(absDir, 'Assets'),
    path.join(absDir, 'app', 'src', 'main', 'assets'),
    path.join(absDir, 'app', 'src', 'main', 'res'),
  ].filter((p) => fs.existsSync(p));

  const assetFiles =
    scanRoots.length > 0
      ? scanRoots.flatMap((r) => walkAssetFiles(r))
      : walkAssetFiles(absDir);

  let assetFailCount = 0;
  for (const file of assetFiles) {
    try {
      const report = checkAssetFile(file, deviceId);
      const devRes = report.results[0];
      for (const f of devRes.findings) {
        if (f.severity === 'fail' || f.severity === 'warn') {
          if (f.severity === 'fail') assetFailCount++;
          findings.push({
            category: 'assets',
            severity: f.severity,
            file: path.relative(absDir, file),
            message: `[${f.ruleId}] ${f.message}`,
          });
        }
      }
    } catch {
      // Skip malformed non-target asset files
    }
  }

  if (assetFiles.length > 0 && assetFailCount === 0) {
    findings.push({
      category: 'assets',
      severity: 'pass',
      message: `Scanned ${assetFiles.length} asset(s): 0 hardware budget violations for ${profile.id}.`,
    });
  }

  const summary = {
    pass: findings.filter((f) => f.severity === 'pass').length,
    warn: findings.filter((f) => f.severity === 'warn').length,
    fail: findings.filter((f) => f.severity === 'fail').length,
  };

  return {
    projectDir: absDir,
    deviceId: profile.id,
    deviceName: profile.name,
    detectedType,
    scannedAssets: assetFiles.length,
    summary,
    findings,
  };
}
