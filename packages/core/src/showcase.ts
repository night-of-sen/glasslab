import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { type ShowcaseApp, validateShowcaseApps } from './schema/showcase.schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function resolveShowcaseFile(): string {
  const candidates = [
    path.resolve(process.cwd(), 'showcase/apps.json'),
    path.resolve(__dirname, '../../../showcase/apps.json'),
    path.resolve(__dirname, '../../../../showcase/apps.json'),
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) return file;
  }
  throw new Error(`Could not locate showcase/apps.json. Checked: ${candidates.join(', ')}`);
}

export function loadShowcaseApps(): ShowcaseApp[] {
  const file = resolveShowcaseFile();
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  return validateShowcaseApps(raw);
}
