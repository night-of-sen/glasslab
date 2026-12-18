import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type TargetAgent = 'cursor' | 'claude' | 'gemini' | 'codex' | 'windsurf' | 'all';

export interface T1SkillMeta {
  id: string;
  title: string;
  titleZh: string;
  stack: string;
  templateDir: string;
  devicesCovered: string[];
}

export const T1_SKILLS: T1SkillMeta[] = [
  {
    id: 'even-g2',
    title: 'Even Realities G2 (TypeScript / Even Hub)',
    titleZh: 'Even Realities G2（TypeScript + 官方模拟器）',
    stack: 'TypeScript + Vite + @evenrealities/even_hub_sdk',
    templateDir: 'even-g2-starter',
    devicesCovered: ['even-g2'],
  },
  {
    id: 'android-xr',
    title: 'Android XR (Jetpack Compose Glimmer & SceneCore)',
    titleZh: 'Android XR（Glimmer 光学眼镜 + SceneCore 头显）',
    stack: 'Kotlin 2.2 + Jetpack Compose Glimmer / Projected',
    templateDir: 'android-xr-glimmer-starter',
    devicesCovered: ['samsung-android-xr'],
  },
  {
    id: 'rayneo-x3',
    title: 'RayNeo X3 / X-Series (Android ARDK)',
    titleZh: '雷鸟 RayNeo X3 / X 系列（双目镜像 + 镜腿交互）',
    stack: 'Kotlin + RayNeo ARDK BaseMirrorActivity + TempleAction',
    templateDir: 'rayneo-x3-starter',
    devicesCovered: ['rayneo-x3'],
  },
  {
    id: 'unity-openxr-glasses',
    title: 'Unity OpenXR Cross-Device 3D (Quest / PICO / XREAL / VITURE)',
    titleZh: 'Unity OpenXR 跨品牌 3D（Quest 3 / PICO 4 Ultra / XREAL / VITURE）',
    stack: 'Unity C# + OpenXR + XRI + URP Mobile',
    templateDir: 'unity-openxr-starter',
    devicesCovered: ['quest-webxr', 'pico-4-ultra', 'xreal-sbs', 'viture-xr', 'samsung-android-xr'],
  },
];

function findRepoRoot(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    process.cwd(),
    path.resolve(here, '..', '..', '..'),
    path.resolve(here, '..', '..'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'skills')) && fs.existsSync(path.join(c, 'profiles'))) {
      return c;
    }
  }
  return process.cwd();
}

function copyDirRecursive(src: string, dst: string): string[] {
  const copied: string[] = [];
  if (!fs.existsSync(src)) return copied;
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copied.push(...copyDirRecursive(srcPath, dstPath));
    } else {
      fs.copyFileSync(srcPath, dstPath);
      copied.push(dstPath);
    }
  }
  return copied;
}

function readSkillBundleText(skillDir: string): { skillMd: string; references: Array<{ name: string; content: string }> } {
  const skillFile = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    throw new Error(`Skill not found: ${skillFile}`);
  }
  const skillMd = fs.readFileSync(skillFile, 'utf8');
  const refsDir = path.join(skillDir, 'references');
  const references: Array<{ name: string; content: string }> = [];
  if (fs.existsSync(refsDir)) {
    for (const f of fs.readdirSync(refsDir).sort()) {
      if (f.endsWith('.md')) {
        references.push({ name: f, content: fs.readFileSync(path.join(refsDir, f), 'utf8') });
      }
    }
  }
  return { skillMd, references };
}

function stripFrontmatter(md: string): string {
  return md.replace(/^---[\s\S]*?---\s*/, '').trim();
}

function buildCursorMdc(skillId: string, skillMd: string, references: Array<{ name: string; content: string }>): string {
  const descMatch = skillMd.match(/^description:\s*(.+)$/m);
  const desc = descMatch ? descMatch[1].trim() : `GlassLab executable smart-glasses skill for ${skillId}`;
  const body = stripFrontmatter(skillMd);
  const refSection = references
    .map((r) => `\n\n---\n<!-- Reference: ${r.name} -->\n\n${r.content.trim()}`)
    .join('');

  return `---
description: ${desc}
alwaysApply: false
---

${body}${refSection}
`;
}

function upsertMarkedSection(filePath: string, markerId: string, sectionContent: string): void {
  const startTag = `<!-- GLASSLAB:${markerId}:START -->`;
  const endTag = `<!-- GLASSLAB:${markerId}:END -->`;
  const block = `${startTag}\n${sectionContent.trim()}\n${endTag}\n`;

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, block, 'utf8');
    return;
  }

  const existing = fs.readFileSync(filePath, 'utf8');
  const regex = new RegExp(`${startTag}[\\s\\S]*?${endTag}\\n?`, 'm');
  if (regex.test(existing)) {
    fs.writeFileSync(filePath, existing.replace(regex, block), 'utf8');
  } else {
    const sep = existing.endsWith('\n') ? '\n' : '\n\n';
    fs.writeFileSync(filePath, existing + sep + block, 'utf8');
  }
}

export interface InstallOptions {
  skill: string; // even-g2 | android-xr | rayneo-x3 | unity-openxr-glasses | director | all-t1 | <deviceId>
  agent: TargetAgent;
  targetDir: string;
  withTemplate?: boolean;
}

export interface InstallResult {
  installedSkills: string[];
  writtenFiles: string[];
  scaffoldedTemplateDir?: string;
}

export function installSkillBundle(opts: InstallOptions): InstallResult {
  const repoRoot = findRepoRoot();
  const absTarget = path.resolve(opts.targetDir);
  fs.mkdirSync(absTarget, { recursive: true });

  const skillIds =
    opts.skill === 'all-t1'
      ? ['xr-glasses-director', ...T1_SKILLS.map((s) => s.id)]
      : opts.skill === 'director'
        ? ['xr-glasses-director']
        : [opts.skill];

  const agents: Array<Exclude<TargetAgent, 'all'>> =
    opts.agent === 'all' ? ['cursor', 'claude', 'gemini', 'codex', 'windsurf'] : [opts.agent];

  const writtenFiles: string[] = [];

  for (const id of skillIds) {
    const srcSkillDir = path.join(repoRoot, 'skills', id);
    const { skillMd, references } = readSkillBundleText(srcSkillDir);

    if (agents.includes('cursor')) {
      const rulesDir = path.join(absTarget, '.cursor', 'rules');
      fs.mkdirSync(rulesDir, { recursive: true });
      const mdcPath = path.join(rulesDir, `glasslab-${id}.mdc`);
      fs.writeFileSync(mdcPath, buildCursorMdc(id, skillMd, references), 'utf8');
      writtenFiles.push(mdcPath);
    }

    if (agents.includes('claude')) {
      const dst = path.join(absTarget, '.claude', 'skills', `glasslab-${id}`);
      writtenFiles.push(...copyDirRecursive(srcSkillDir, dst));
    }

    if (agents.includes('gemini')) {
      const dst = path.join(absTarget, '.gemini', 'skills', `glasslab-${id}`);
      writtenFiles.push(...copyDirRecursive(srcSkillDir, dst));
      const geminiMd = path.join(absTarget, 'GEMINI.md');
      upsertMarkedSection(
        geminiMd,
        id,
        `# GlassLab Skill: ${id}\nRead \`.gemini/skills/glasslab-${id}/SKILL.md\` (and its \`references/\`) before generating or modifying smart-glasses code for \`${id}\`.`
      );
      if (!writtenFiles.includes(geminiMd)) writtenFiles.push(geminiMd);
    }

    if (agents.includes('codex')) {
      const agentsMd = path.join(absTarget, 'AGENTS.md');
      const refText = references.map((r) => `\n\n### Reference: ${r.name}\n${r.content.trim()}`).join('');
      upsertMarkedSection(agentsMd, id, `${stripFrontmatter(skillMd)}${refText}`);
      if (!writtenFiles.includes(agentsMd)) writtenFiles.push(agentsMd);
    }

    if (agents.includes('windsurf')) {
      const wsFile = path.join(absTarget, '.windsurfrules');
      upsertMarkedSection(wsFile, id, stripFrontmatter(skillMd));
      if (!writtenFiles.includes(wsFile)) writtenFiles.push(wsFile);
    }
  }

  let scaffoldedTemplateDir: string | undefined;
  if (opts.withTemplate) {
    const primaryMeta = T1_SKILLS.find((s) => s.id === opts.skill);
    if (primaryMeta) {
      const srcTpl = path.join(repoRoot, 'templates', primaryMeta.templateDir);
      if (fs.existsSync(srcTpl)) {
        const dstTpl = path.join(absTarget, primaryMeta.templateDir);
        writtenFiles.push(...copyDirRecursive(srcTpl, dstTpl));
        // If Unity template, also drop in the live Unity Editor Budget Validator!
        if (primaryMeta.id === 'unity-openxr-glasses') {
          const validatorSrc = path.join(repoRoot, 'unity', 'Assets', 'Editor', 'GlassLabBudgetValidator.cs');
          if (fs.existsSync(validatorSrc)) {
            const editorDir = path.join(dstTpl, 'Assets', 'Editor');
            fs.mkdirSync(editorDir, { recursive: true });
            const dstVal = path.join(editorDir, 'GlassLabBudgetValidator.cs');
            fs.copyFileSync(validatorSrc, dstVal);
            writtenFiles.push(dstVal);
          }
        }
        scaffoldedTemplateDir = dstTpl;
      }
    }
  }

  return {
    installedSkills: skillIds,
    writtenFiles,
    scaffoldedTemplateDir,
  };
}
