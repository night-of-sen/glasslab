import fs from 'node:fs';
import path from 'node:path';
import { getProfileById, loadAllProfiles } from './profiles.js';
import type { DeviceProfile } from './schema/device-profile.schema.js';

export type AssetSeverity = 'pass' | 'warn' | 'fail';

export interface AssetCheckFinding {
  ruleId: string;
  severity: AssetSeverity;
  actual: string;
  limit: string;
  message: string;
}

export interface ParsedTextureMeta {
  name: string;
  format: 'png' | 'jpeg' | 'ktx2' | 'webp' | 'unknown';
  width: number;
  height: number;
  sizeBytes: number;
  isPowerOfTwo: boolean;
}

export interface ParsedModelMeta {
  kind: 'gltf-model';
  filePath: string;
  fileSizeKB: number;
  triangles: number;
  meshCount: number;
  primitiveCount: number;
  materialCount: number;
  maxBonesPerSkin: number;
  textures: ParsedTextureMeta[];
  extensionsUsed: string[];
}

export interface ParsedImageAssetMeta {
  kind: 'image-texture';
  filePath: string;
  fileSizeKB: number;
  texture: ParsedTextureMeta;
}

export type ParsedAssetMeta = ParsedModelMeta | ParsedImageAssetMeta;

export interface DeviceAssetAudit {
  deviceId: string;
  deviceName: string;
  summary: { pass: number; warn: number; fail: number };
  findings: AssetCheckFinding[];
}

export interface AssetAuditReport {
  filePath: string;
  parsed: ParsedAssetMeta;
  results: DeviceAssetAudit[];
}

function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

export function parseImageDimensions(buf: Buffer, name = 'image'): ParsedTextureMeta {
  // PNG: 89 50 4E 47 0D 0A 1A 0A, IHDR width at offset 16, height at 20
  if (
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    return {
      name,
      format: 'png',
      width,
      height,
      sizeBytes: buf.length,
      isPowerOfTwo: isPowerOfTwo(width) && isPowerOfTwo(height),
    };
  }

  // KTX2: AB 4B 54 58 20 32 30 BB 0D 0A 1A 0A, pixelWidth at offset 20 (uint32LE), pixelHeight at 24
  if (
    buf.length >= 28 &&
    buf[0] === 0xab &&
    buf[1] === 0x4b &&
    buf[2] === 0x54 &&
    buf[3] === 0x58 &&
    buf[4] === 0x20 &&
    buf[5] === 0x32
  ) {
    const width = buf.readUInt32LE(20);
    const height = buf.readUInt32LE(24);
    return {
      name,
      format: 'ktx2',
      width,
      height,
      sizeBytes: buf.length,
      isPowerOfTwo: isPowerOfTwo(width) && isPowerOfTwo(height),
    };
  }

  // JPEG: FF D8 ... scan SOF0/SOF1/SOF2 markers
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = buf[offset + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        const height = buf.readUInt16BE(offset + 5);
        const width = buf.readUInt16BE(offset + 7);
        return {
          name,
          format: 'jpeg',
          width,
          height,
          sizeBytes: buf.length,
          isPowerOfTwo: isPowerOfTwo(width) && isPowerOfTwo(height),
        };
      }
      const segLen = buf.readUInt16BE(offset + 2);
      if (segLen < 2) break;
      offset += 2 + segLen;
    }
  }

  return {
    name,
    format: 'unknown',
    width: 0,
    height: 0,
    sizeBytes: buf.length,
    isPowerOfTwo: false,
  };
}

interface GltfPrimitive {
  attributes?: Record<string, number>;
  indices?: number;
  mode?: number;
}

interface GltfJson {
  accessors?: Array<{ count?: number }>;
  meshes?: Array<{ primitives?: GltfPrimitive[] }>;
  materials?: Array<unknown>;
  skins?: Array<{ joints?: number[] }>;
  bufferViews?: Array<{ byteOffset?: number; byteLength?: number }>;
  images?: Array<{ name?: string; uri?: string; bufferView?: number; mimeType?: string }>;
  extensionsUsed?: string[];
}

function parseGltfOrGlb(filePath: string): ParsedModelMeta {
  const buf = fs.readFileSync(filePath);
  const fileSizeKB = Math.round((buf.length / 1024) * 10) / 10;
  const ext = path.extname(filePath).toLowerCase();

  let json: GltfJson;
  let binChunk: Buffer | null = null;

  if (ext === '.glb') {
    if (buf.length < 20 || buf.toString('ascii', 0, 4) !== 'glTF') {
      throw new Error(`Invalid GLB header in ${filePath}`);
    }
    const jsonChunkLength = buf.readUInt32LE(12);
    const jsonChunkType = buf.readUInt32LE(16);
    if (jsonChunkType !== 0x4e4f534a) {
      throw new Error(`Expected JSON chunk in GLB ${filePath}`);
    }
    const jsonText = buf.toString('utf8', 20, 20 + jsonChunkLength);
    json = JSON.parse(jsonText) as GltfJson;

    const binHeaderOffset = 20 + jsonChunkLength;
    if (binHeaderOffset + 8 <= buf.length) {
      const binLen = buf.readUInt32LE(binHeaderOffset);
      const binType = buf.readUInt32LE(binHeaderOffset + 4);
      if (binType === 0x004e4942) {
        binChunk = buf.subarray(binHeaderOffset + 8, binHeaderOffset + 8 + binLen);
      }
    }
  } else {
    json = JSON.parse(buf.toString('utf8')) as GltfJson;
  }

  const accessors = json.accessors ?? [];
  const meshes = json.meshes ?? [];
  let triangles = 0;
  let primitiveCount = 0;

  for (const mesh of meshes) {
    for (const prim of mesh.primitives ?? []) {
      primitiveCount++;
      const mode = prim.mode ?? 4; // 4 = TRIANGLES
      const count =
        prim.indices !== undefined
          ? (accessors[prim.indices]?.count ?? 0)
          : prim.attributes?.POSITION !== undefined
            ? (accessors[prim.attributes.POSITION]?.count ?? 0)
            : 0;

      if (mode === 4) {
        triangles += Math.floor(count / 3);
      } else if ((mode === 5 || mode === 6) && count >= 3) {
        triangles += count - 2;
      }
    }
  }

  const maxBonesPerSkin = (json.skins ?? []).reduce(
    (max, skin) => Math.max(max, skin.joints?.length ?? 0),
    0
  );

  const textures: ParsedTextureMeta[] = [];
  const baseDir = path.dirname(filePath);
  for (let i = 0; i < (json.images ?? []).length; i++) {
    const img = json.images![i];
    const imgName = img.name || img.uri || `embedded-image-${i}`;
    if (img.bufferView !== undefined && binChunk && json.bufferViews?.[img.bufferView]) {
      const bv = json.bufferViews[img.bufferView];
      const start = bv.byteOffset ?? 0;
      const end = start + (bv.byteLength ?? 0);
      textures.push(parseImageDimensions(binChunk.subarray(start, end), imgName));
    } else if (img.uri && !img.uri.startsWith('data:')) {
      const imgPath = path.resolve(baseDir, img.uri);
      if (fs.existsSync(imgPath)) {
        textures.push(parseImageDimensions(fs.readFileSync(imgPath), imgName));
      }
    } else if (img.uri && img.uri.startsWith('data:')) {
      const b64 = img.uri.split(',')[1];
      if (b64) {
        textures.push(parseImageDimensions(Buffer.from(b64, 'base64'), imgName));
      }
    }
  }

  return {
    kind: 'gltf-model',
    filePath,
    fileSizeKB,
    triangles,
    meshCount: meshes.length,
    primitiveCount,
    materialCount: (json.materials ?? []).length,
    maxBonesPerSkin,
    textures,
    extensionsUsed: json.extensionsUsed ?? [],
  };
}

export function parseAssetFile(filePath: string): ParsedAssetMeta {
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Asset file not found: ${abs}`);
  }
  const ext = path.extname(abs).toLowerCase();
  if (ext === '.glb' || ext === '.gltf') {
    return parseGltfOrGlb(abs);
  }
  if (ext === '.png' || ext === '.jpg' || ext === '.jpeg' || ext === '.ktx2') {
    const buf = fs.readFileSync(abs);
    return {
      kind: 'image-texture',
      filePath: abs,
      fileSizeKB: Math.round((buf.length / 1024) * 10) / 10,
      texture: parseImageDimensions(buf, path.basename(abs)),
    };
  }
  throw new Error(`Unsupported asset format "${ext}". Supported: .glb, .gltf, .png, .jpg, .jpeg, .ktx2`);
}

function evaluateAgainstProfile(parsed: ParsedAssetMeta, profile: DeviceProfile): DeviceAssetAudit {
  const b = profile.visualAssetBudgets;
  const findings: AssetCheckFinding[] = [];

  // 1. File size budget
  const sizeOk = parsed.fileSizeKB <= b.maxAssetFileSizeKB;
  findings.push({
    ruleId: 'asset-file-size',
    severity: sizeOk ? 'pass' : 'fail',
    actual: `${parsed.fileSizeKB} KB`,
    limit: `<= ${b.maxAssetFileSizeKB} KB`,
    message: sizeOk
      ? `File size (${parsed.fileSizeKB} KB) fits ${profile.id} budget.`
      : `File size (${parsed.fileSizeKB} KB) exceeds ${profile.id} limit (${b.maxAssetFileSizeKB} KB).`,
  });

  if (parsed.kind === 'gltf-model') {
    // 2. 3D hardware support gate
    if (!b.supports3D) {
      findings.push({
        ruleId: 'device-3d-support',
        severity: 'fail',
        actual: `${parsed.triangles} tris (3D glTF/GLB)`,
        limit: '0 tris (2D HUD only)',
        message: `${profile.name} does NOT support native 3D mesh rendering. Render pre-baked 2D icons/cards or target Quest/XREAL instead.`,
      });
    } else {
      // 3. Single-asset triangle count
      const triSeverity: AssetSeverity =
        parsed.triangles <= b.maxSingleAssetTriangles
          ? 'pass'
          : parsed.triangles <= b.maxSceneTriangles
            ? 'warn'
            : 'fail';
      findings.push({
        ruleId: 'model-triangles',
        severity: triSeverity,
        actual: `${parsed.triangles.toLocaleString()} tris`,
        limit: `<= ${b.maxSingleAssetTriangles.toLocaleString()} (single) / ${b.maxSceneTriangles.toLocaleString()} (scene)`,
        message:
          triSeverity === 'pass'
            ? `Triangle count (${parsed.triangles.toLocaleString()}) is within single-asset budget.`
            : triSeverity === 'warn'
              ? `Triangle count (${parsed.triangles.toLocaleString()}) exceeds recommended single-asset budget (${b.maxSingleAssetTriangles.toLocaleString()}); decimate or add LODs.`
              : `Triangle count (${parsed.triangles.toLocaleString()}) exceeds ENTIRE scene budget (${b.maxSceneTriangles.toLocaleString()}) for ${profile.id}.`,
      });

      // 4. Primitive / draw-call estimate
      const dcSeverity: AssetSeverity =
        parsed.primitiveCount <= Math.ceil(b.maxDrawCalls * 0.25)
          ? 'pass'
          : parsed.primitiveCount <= b.maxDrawCalls
            ? 'warn'
            : 'fail';
      findings.push({
        ruleId: 'model-draw-calls',
        severity: dcSeverity,
        actual: `${parsed.primitiveCount} primitives`,
        limit: `<= ${b.maxDrawCalls} scene draw calls`,
        message:
          dcSeverity === 'pass'
            ? `Primitive count (${parsed.primitiveCount}) is well-batched.`
            : `High primitive count (${parsed.primitiveCount}); merge static meshes and share material atlases to save mobile XR draw calls.`,
      });

      // 5. Materials per asset
      const matOk = parsed.materialCount <= b.maxMaterialsPerAsset;
      findings.push({
        ruleId: 'model-materials',
        severity: matOk ? 'pass' : 'warn',
        actual: `${parsed.materialCount} materials`,
        limit: `<= ${b.maxMaterialsPerAsset}`,
        message: matOk
          ? `Material count (${parsed.materialCount}) fits mobile XR batching budget.`
          : `Model uses ${parsed.materialCount} materials (recommended <= ${b.maxMaterialsPerAsset}); bake into a texture atlas.`,
      });

      // 6. Skinning bones
      if (parsed.maxBonesPerSkin > 0) {
        const bonesOk = parsed.maxBonesPerSkin <= b.maxBonesPerMesh;
        findings.push({
          ruleId: 'model-bones',
          severity: bonesOk ? 'pass' : 'fail',
          actual: `${parsed.maxBonesPerSkin} joints`,
          limit: `<= ${b.maxBonesPerMesh}`,
          message: bonesOk
            ? `Skinned mesh bone count (${parsed.maxBonesPerSkin}) is within mobile XR limit.`
            : `Skinned mesh has ${parsed.maxBonesPerSkin} joints (max ${b.maxBonesPerMesh}); simplify rig to avoid CPU skinning stalls.`,
        });
      }

      // 7. Embedded textures check
      const oversizedTex = parsed.textures.filter(
        (t) => t.width > b.maxTextureDimensionPx || t.height > b.maxTextureDimensionPx
      );
      findings.push({
        ruleId: 'model-textures',
        severity: oversizedTex.length === 0 ? 'pass' : 'fail',
        actual:
          parsed.textures.length === 0
            ? '0 embedded textures'
            : parsed.textures.map((t) => `${t.width}x${t.height} (${t.format})`).join(', '),
        limit: `<= ${b.maxTextureDimensionPx}x${b.maxTextureDimensionPx}`,
        message:
          oversizedTex.length === 0
            ? `All ${parsed.textures.length} model texture(s) fit ${b.maxTextureDimensionPx}px limit.`
            : `${oversizedTex.length} texture(s) exceed ${b.maxTextureDimensionPx}px max dimension; downscale and compress (${b.preferredTextureCompression.join('/')}).`,
      });
    }
  } else {
    // Standalone texture / bitmap asset
    const t = parsed.texture;
    const dimOk =
      t.width > 0 &&
      t.width <= b.maxTextureDimensionPx &&
      t.height <= b.maxTextureDimensionPx &&
      (profile.budgets.maxImageHeightPx ? t.height <= profile.budgets.maxImageHeightPx : true);

    findings.push({
      ruleId: 'texture-dimensions',
      severity: dimOk ? 'pass' : 'fail',
      actual: `${t.width}x${t.height} (${t.format})`,
      limit: `<= ${b.maxTextureDimensionPx}x${profile.budgets.maxImageHeightPx ?? b.maxTextureDimensionPx}`,
      message: dimOk
        ? `Texture resolution (${t.width}x${t.height}) fits ${profile.id}.`
        : `Texture (${t.width}x${t.height}) violates ${profile.id} max dimensions.`,
    });

    if (b.requirePowerOfTwoTextures) {
      findings.push({
        ruleId: 'texture-pot',
        severity: t.isPowerOfTwo ? 'pass' : 'warn',
        actual: `${t.width}x${t.height}`,
        limit: 'Power-of-Two (e.g. 512, 1024, 2048)',
        message: t.isPowerOfTwo
          ? 'Texture dimensions are Power-of-Two for GPU mipmaps & ASTC/KTX2 compression.'
          : 'Non-POT texture cannot use hardware ASTC/ETC2 mipmap chains efficiently on mobile XR GPUs.',
      });
    }
  }

  const summary = {
    pass: findings.filter((f) => f.severity === 'pass').length,
    warn: findings.filter((f) => f.severity === 'warn').length,
    fail: findings.filter((f) => f.severity === 'fail').length,
  };

  return {
    deviceId: profile.id,
    deviceName: profile.name,
    summary,
    findings,
  };
}

export function checkAssetFile(filePath: string, deviceId = 'all'): AssetAuditReport {
  const parsed = parseAssetFile(filePath);
  const targets: DeviceProfile[] =
    deviceId === 'all' ? loadAllProfiles() : [getProfileById(deviceId)];

  return {
    filePath: parsed.filePath,
    parsed,
    results: targets.map((p) => evaluateAgainstProfile(parsed, p)),
  };
}
