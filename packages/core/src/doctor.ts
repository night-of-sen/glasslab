import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { loadAllProfiles } from './profiles.js';

export interface ToolchainStatus {
  name: string;
  installed: boolean;
  detail: string;
}

export interface DoctorReport {
  platform: string;
  nodeVersion: string;
  tools: ToolchainStatus[];
  adbDevices: string[];
  sdkTargets: Array<{
    deviceId: string;
    name: string;
    sdk: string;
    simulator: string;
    deployCommand: string;
  }>;
}

function tryCommand(cmd: string): string | null {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 4000 })
      .toString('utf8')
      .trim();
  } catch {
    return null;
  }
}

function findUnityEditors(): string[] {
  const candidates = [
    'C:\\Program Files\\Unity\\Hub\\Editor',
    '/Applications/Unity/Hub/Editor',
  ];
  for (const base of candidates) {
    if (fs.existsSync(base)) {
      return fs
        .readdirSync(base, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name);
    }
  }
  return [];
}

export function runNativeDoctor(): DoctorReport {
  const tools: ToolchainStatus[] = [];

  // 1. ADB
  const adbVer = tryCommand('adb version');
  tools.push({
    name: 'Android ADB',
    installed: Boolean(adbVer),
    detail: adbVer ? adbVer.split('\n')[0] : 'Not found in PATH (install Android Platform Tools for Quest/XREAL/Rokid deploy)',
  });

  // 2. Connected ADB devices
  let adbDevices: string[] = [];
  if (adbVer) {
    const devOut = tryCommand('adb devices -l') || '';
    adbDevices = devOut
      .split('\n')
      .slice(1)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('*'));
  }

  // 3. Unity Editors
  const unityVersions = findUnityEditors();
  tools.push({
    name: 'Unity Hub Editors',
    installed: unityVersions.length > 0,
    detail:
      unityVersions.length > 0
        ? unityVersions.join(', ')
        : 'Not detected in default Unity Hub directory',
  });

  // 4. Android SDK
  const androidHome = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || '';
  tools.push({
    name: 'Android SDK',
    installed: Boolean(androidHome && fs.existsSync(androidHome)),
    detail: androidHome || 'ANDROID_HOME not set',
  });

  // 5. Blender (for 3D asset decimation/export)
  const blenderVer = tryCommand('blender --version');
  tools.push({
    name: 'Blender CLI',
    installed: Boolean(blenderVer),
    detail: blenderVer ? blenderVer.split('\n')[0] : 'Not found in PATH (optional for headless GLB decimation)',
  });

  const sdkTargets = loadAllProfiles().map((p) => ({
    deviceId: p.id,
    name: p.name,
    sdk: p.nativeSdk.sdkName,
    simulator: p.nativeSdk.officialSimulator,
    deployCommand: p.nativeSdk.deployCommand,
  }));

  return {
    platform: process.platform,
    nodeVersion: process.version,
    tools,
    adbDevices,
    sdkTargets,
  };
}
