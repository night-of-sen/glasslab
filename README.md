# GlassLab — Open-Source Smart Glasses & XR Developer Platform

> **CanIUse + Native Hardware Budget Linter + AI `llms.txt` / MCP + Community App Showcase** for Smart Glasses & XR (Bilingual EN / 中文).

Smart-glasses development is deeply fragmented across Meta Quest / Android XR, XREAL, VITURE, RayNeo (雷鸟), Rokid, INMO (影目), Even Realities G2, and Meta Ray-Ban Display. Each device has drastically different optical limits, 3D polygon/draw-call budgets, camera/mic permissions, and native SDKs.

**GlassLab** solves this with a single open-source source of truth (`profiles/*.json` + `showcase/apps.json`):

1. **Verified Hardware Capability Matrix (`profiles/`)**: 8 global + China-first smart-glasses profiles separating verified official specs (`lastVerified` + official doc links) from recommended engineering budgets (triangles, draw calls, bones, texture size, APL luminance, FOV, native SDK).
2. **Zero-Bloat Native Asset & Project Linter (`packages/core`)**: Parse binary `.glb/.gltf` 3D models and `.png/.jpg/.ktx2` textures locally in milliseconds; preflight Unity (`Packages/manifest.json`, `ProjectSettings.asset`) and Android (`AndroidManifest.xml`) projects.
3. **Unity Editor C# Validator (`unity/Assets/Editor/GlassLabBudgetValidator.cs`)**: Drop into any Unity project for in-editor Scene triangle, bone, shadow-light, and texture audits.
4. **AI Agent Context (`llms.txt` + `skills/` + `@glasslab/mcp`)**: Give Gemini, Cursor, Claude Code, and Codex accurate 2026 smart-glasses SDK constraints without API hallucinations.
5. **Bilingual Platform Website & Community Showcase (`apps/web/`)**: Static, zero-server-cost site (Cloudflare Pages / Vercel / GitHub Pages ready) featuring the Device Comparison Matrix, Open-Source App Showcase, and a zero-upload browser-local `.glb`/texture budget checker.

## Quick Start

```bash
pnpm install
pnpm build
pnpm build:web
pnpm web
```

Open `http://localhost:4180` to preview the bilingual GlassLab Platform Website locally.

## CLI Commands

```bash
pnpm specs                                                                  # Full hardware & 3D budget table
pnpm showcase                                                               # List community showcase apps
pnpm glasslab check-asset examples/sample-heavy-prop.glb --device all       # Audit 3D model / texture
pnpm glasslab check-project <unityOrAndroidDir> --device quest-webxr        # Preflight native project
pnpm export-unity                                                           # Regenerate Unity Editor validator
pnpm doctor                                                                 # Inspect local Unity / ADB / Android SDK
```

## Contributing (30 Seconds, No JSON Needed)

- **Submit your Smart-Glasses App**: Open a `[Showcase]` GitHub Issue using `.github/ISSUE_TEMPLATE/submit-app.yml`.
- **Add or Correct a Device Spec**: Open a `[Device Spec]` Issue with an official documentation URL, or submit a PR to `profiles/*.json`.

## License

MIT
