import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  type DeviceProfile,
  validateDeviceProfile,
} from './schema/device-profile.schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function resolveProfilesDir(): string {
  if (process.env.GLASSLAB_PROFILES_DIR) {
    return path.resolve(process.env.GLASSLAB_PROFILES_DIR);
  }
  const candidates = [
    path.resolve(process.cwd(), 'profiles'),
    path.resolve(__dirname, '../../../profiles'),
    path.resolve(__dirname, '../../../../profiles'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
      return dir;
    }
  }
  throw new Error(
    `Could not locate GlassLab profiles/ directory. Checked: ${candidates.join(', ')}. Set GLASSLAB_PROFILES_DIR to override.`
  );
}

export function loadAllProfiles(): DeviceProfile[] {
  const dir = resolveProfilesDir();
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  return files.map((file) => {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
    return validateDeviceProfile(raw);
  });
}

export function getProfileById(deviceId: string): DeviceProfile {
  const profiles = loadAllProfiles();
  const found = profiles.find((p) => p.id === deviceId);
  if (!found) {
    const ids = profiles.map((p) => p.id).join(', ');
    throw new Error(`Unknown device_id "${deviceId}". Available: ${ids}`);
  }
  return found;
}
