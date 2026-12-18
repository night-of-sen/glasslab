#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import {
  checkAssetFile,
  checkNativeProject,
  generateLlmsTxt,
  getProfileById,
  loadAllProfiles,
  loadShowcaseApps,
} from '@glasslab/core';

const server = new Server(
  {
    name: 'glasslab-mcp',
    version: '0.2.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'list_devices',
      description: 'List all supported smart-glasses and XR hardware profiles with 3D/optical/SDK summaries.',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'get_device_spec',
      description: 'Get full verified hardware specs, 3D polycount/texture budgets, optical constraints, and native SDK details for a device.',
      inputSchema: {
        type: 'object',
        properties: {
          device_id: { type: 'string', description: 'Device ID, e.g. quest-webxr, xreal-sbs, rayneo-x3, viture-xr, rokid-hud, inmo-air3, even-g2, meta-rayban-display' },
        },
        required: ['device_id'],
      },
    },
    {
      name: 'check_asset',
      description: 'Audit a local 3D model (.glb/.gltf) or texture (.png/.jpg/.ktx2) against smart-glasses hardware budgets.',
      inputSchema: {
        type: 'object',
        properties: {
          file_path: { type: 'string', description: 'Absolute or relative path to the asset file' },
          device_id: { type: 'string', description: 'Target device ID or "all"', default: 'all' },
        },
        required: ['file_path'],
      },
    },
    {
      name: 'check_project',
      description: 'Preflight a local Unity or Android native smart-glasses project directory against a target device.',
      inputSchema: {
        type: 'object',
        properties: {
          project_dir: { type: 'string', description: 'Path to the Unity or Android project root' },
          device_id: { type: 'string', description: 'Target device ID' },
        },
        required: ['project_dir', 'device_id'],
      },
    },
    {
      name: 'list_showcase_apps',
      description: 'List curated open-source smart-glasses and XR apps from the GlassLab community showcase.',
      inputSchema: {
        type: 'object',
        properties: {
          device_id: { type: 'string', description: 'Optional device ID filter' },
        },
      },
    },
    {
      name: 'generate_llms_txt',
      description: 'Return the complete GlassLab llms.txt hardware spec context for AI coding agents.',
      inputSchema: { type: 'object', properties: {} },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  const input = (args ?? {}) as Record<string, unknown>;

  if (name === 'list_devices') {
    const summary = loadAllProfiles().map((p) => ({
      id: p.id,
      name: p.name,
      nameZh: p.nameZh,
      vendor: p.vendor,
      region: p.region,
      lastVerified: p.lastVerified,
      supports3D: p.visualAssetBudgets.supports3D,
      maxSceneTriangles: p.visualAssetBudgets.maxSceneTriangles,
      maxTextureDimensionPx: p.visualAssetBudgets.maxTextureDimensionPx,
      sdk: p.nativeSdk.sdkName,
    }));
    return { content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }] };
  }

  if (name === 'get_device_spec') {
    const spec = getProfileById(String(input.device_id));
    return { content: [{ type: 'text', text: JSON.stringify(spec, null, 2) }] };
  }

  if (name === 'check_asset') {
    const report = checkAssetFile(String(input.file_path), String(input.device_id || 'all'));
    return { content: [{ type: 'text', text: JSON.stringify(report, null, 2) }] };
  }

  if (name === 'check_project') {
    const report = checkNativeProject(String(input.project_dir), String(input.device_id));
    return { content: [{ type: 'text', text: JSON.stringify(report, null, 2) }] };
  }

  if (name === 'list_showcase_apps') {
    const deviceId = input.device_id ? String(input.device_id) : undefined;
    const apps = loadShowcaseApps().filter((a) => !deviceId || a.devices.includes(deviceId));
    return { content: [{ type: 'text', text: JSON.stringify(apps, null, 2) }] };
  }

  if (name === 'generate_llms_txt') {
    return { content: [{ type: 'text', text: generateLlmsTxt() }] };
  }

  throw new Error(`Unknown tool: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
