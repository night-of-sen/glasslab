import { z } from 'zod';

export const ShowcaseAppSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(2),
  taglineEn: z.string().min(6),
  taglineZh: z.string().min(4),
  author: z.string().min(2),
  category: z.enum([
    'sdk-tooling',
    'hud-assistant',
    'spatial-3d',
    'simulator-runtime',
    'directory-resources',
  ]),
  devices: z.array(z.string()).min(1),
  openSource: z.boolean().default(true),
  license: z.string().default('MIT'),
  repoUrl: z.string().url(),
  demoUrl: z.string().url().optional(),
  verifiedBudget: z.boolean().default(false),
  maintenanceStatus: z.enum(['official-sdk', 'active', 'reference-archive']).default('reference-archive'),
  lastChecked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default('2026-12-17'),
  absorbedIntoGlassLab: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const ShowcaseCollectionSchema = z.array(ShowcaseAppSchema);

export type ShowcaseApp = z.infer<typeof ShowcaseAppSchema>;

export function validateShowcaseApps(raw: unknown): ShowcaseApp[] {
  return ShowcaseCollectionSchema.parse(raw);
}
