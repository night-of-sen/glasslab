import { z } from 'zod';

/**
 * GlassLab V2 Device Profile Schema (Single Source of Truth)
 * Separates Verified Official Hardware/SDK Specs from Community Recommended Engineering Budgets.
 */

export const DeviceCategorySchema = z.enum([
  'monocular-hud',
  'binocular-mono-hud',
  'binocular-color-ar',
  'tethered-sbs',
  'spatial-xr',
]);

export const RuntimeModeSchema = z.enum([
  'native-unity-android',
  'native-android-only',
  'native-ble-firmware',
  'companion-webapp',
]);

export const SupportTierSchema = z.enum(['v1-full', 'v1-preview']);

export const DisplaySpecSchema = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  orientation: z.enum(['square', 'landscape', 'portrait']),
  colorModel: z.enum(['full-color', 'green-4bit-16', 'green-monochrome']),
  sbsMode: z.enum(['none', 'half-sbs', 'full-sbs', 'dual-sbs']).default('none'),
  safeMarginPercent: z.number().min(0).max(20).default(6),
  defaultFont: z.string().optional(),
  notes: z.string().optional(),
});

export const OpticalSpecSchema = z.object({
  waveguide: z.boolean(),
  blendMode: z.enum(['screen', 'normal']),
  blackIsTransparent: z.boolean(),
  fovDiagonalDeg: z.number().positive().optional(),
  colorDepthBits: z.number().int().positive().default(8),
  maxAplPercent: z.number().min(1).max(100).default(100),
  minFontArcmin: z.number().positive().optional(),
  opticalConstraints: z.array(z.string()).default([]),
  ambientOpacity: z.object({
    darkRoom: z.number().min(0.1).max(1),
    office: z.number().min(0.1).max(1),
    brightOutdoor: z.number().min(0.1).max(1),
    nightStreet: z.number().min(0.1).max(1),
  }),
});

export const VisualAssetBudgetsSchema = z.object({
  supports3D: z.boolean(),
  maxSceneTriangles: z.number().int().min(0),
  maxSingleAssetTriangles: z.number().int().min(0),
  maxDrawCalls: z.number().int().min(0),
  maxMaterialsPerAsset: z.number().int().min(0),
  maxBonesPerMesh: z.number().int().min(0).default(0),
  maxTextureDimensionPx: z.number().int().positive(),
  requirePowerOfTwoTextures: z.boolean().default(false),
  preferredTextureCompression: z.array(z.string()).default([]),
  maxAssetFileSizeKB: z.number().int().positive(),
  maxVramBudgetMB: z.number().int().min(0),
  allowRealtimeShadows: z.boolean().default(false),
});

export const NativeSdkSpecSchema = z.object({
  platform: z.enum([
    'android-xr',
    'visionos-realitykit',
    'pico-openxr',
    'snap-lens-studio',
    'unity-xreal',
    'unity-viture',
    'android-rayneo',
    'android-cxr',
    'android-inmo',
    'flyme-xr',
    'ble-firmware',
    'brilliant-lua',
    'wearables-dat',
  ]),
  sdkName: z.string().min(2),
  recommendedEngines: z.array(z.string()).min(1),
  graphicsApis: z.array(z.string()).min(1),
  requiredAbi: z.array(z.string()).default([]),
  minAndroidApi: z.number().int().positive().optional(),
  requiredUnityPackages: z.array(z.string()).default([]),
  requiredAndroidFeatures: z.array(z.string()).default([]),
  officialSimulator: z.string().min(2),
  deployCommand: z.string().min(2),
});

export const ResourceBudgetsSchema = z.object({
  minImageWidthPx: z.number().int().positive().optional(),
  maxImageWidthPx: z.number().int().positive().optional(),
  minImageHeightPx: z.number().int().positive().optional(),
  maxImageHeightPx: z.number().int().positive().optional(),
  maxVideoSidePx: z.number().int().positive().optional(),
  maxVideoTotalPixels: z.number().int().positive().optional(),
  maxContainersPerPage: z.number().int().positive().optional(),
  maxTextCharsStartup: z.number().int().positive().optional(),
  maxBrightPixelRatio: z.number().min(0).max(1).default(0.4),
  targetFps: z.number().int().positive().optional(),
  bleFrameTransferMs: z.number().int().positive().optional(),
});

export const InputSpecSchema = z.object({
  primary: z
    .array(
      z.enum([
        'touchpad',
        'neural-band',
        'temple-tap',
        'ring',
        'controller-6dof',
        'hand-tracking',
        'gamepad-kb',
      ])
    )
    .min(1),
  hoverSupported: z.boolean(),
  passwordEntryAllowed: z.boolean(),
  keyMap: z.record(z.string(), z.string()),
});

export const PermissionsSpecSchema = z.object({
  camera: z.enum(['allowed', 'blocked', 'companion-only']),
  microphone: z.enum(['allowed', 'blocked', 'companion-only']),
  webMcpSupported: z.boolean().default(false),
  webXrRequired: z.boolean().default(false),
});

export const AuditRuleSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  severity: z.enum(['fail', 'warn']),
  check: z.enum([
    'bright-pixel-ratio',
    'image-dimensions',
    'video-pixel-budget',
    'no-hover-dependency',
    'keyboard-focus-order',
    'no-password-input',
    'permission-fallback',
    'container-count-limit',
    'sbs-aspect-ratio',
    'webxr-secure-context',
  ]),
  description: z.string().min(5),
});

export const OfficialDocLinkSchema = z.object({
  title: z.string().min(2),
  url: z.string().url(),
});

export const DeviceProfileSchema = z.object({
  schemaVersion: z.literal('2.0.0'),
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(2),
  nameZh: z.string().min(2),
  vendor: z.string().min(2),
  region: z.enum(['global', 'china-first', 'us-eu']),
  lastVerified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  summaryEn: z.string().min(10),
  summaryZh: z.string().min(6),
  category: DeviceCategorySchema,
  runtimeMode: RuntimeModeSchema,
  tier: SupportTierSchema,
  display: DisplaySpecSchema,
  optical: OpticalSpecSchema,
  visualAssetBudgets: VisualAssetBudgetsSchema,
  nativeSdk: NativeSdkSpecSchema,
  budgets: ResourceBudgetsSchema,
  input: InputSpecSchema,
  permissions: PermissionsSpecSchema,
  auditRules: z.array(AuditRuleSchema).min(1),
  officialDocs: z.array(OfficialDocLinkSchema).min(1),
});

export const DeviceProfileCollectionSchema = z.array(DeviceProfileSchema);

export type DeviceProfile = z.infer<typeof DeviceProfileSchema>;
export type AuditRule = z.infer<typeof AuditRuleSchema>;
export type VisualAssetBudgets = z.infer<typeof VisualAssetBudgetsSchema>;
export type NativeSdkSpec = z.infer<typeof NativeSdkSpecSchema>;

export function validateDeviceProfile(raw: unknown): DeviceProfile {
  return DeviceProfileSchema.parse(raw);
}
