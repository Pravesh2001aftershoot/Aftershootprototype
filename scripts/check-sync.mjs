#!/usr/bin/env node
/**
 * Docs / Storybook sync check (CLAUDE.md rules 1 & 4).
 *
 *  - every DS component folder has <Name>.tsx, <Name>.stories.tsx, an export in
 *    src/design-system/index.ts and a "### <Name>" entry in DesignSystem.md
 *  - every feature folder is mentioned in Architecture.md
 *  - if source files changed (git) but none of PRD.md / DesignSystem.md /
 *    Architecture.md did, flag it
 *
 * `npm run check:sync`        → exit 1 on problems
 * `node scripts/check-sync.mjs --hook` (Claude Code Stop hook) → exit 2 so Claude fixes them
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hook = process.argv.includes('--hook');

if (hook) {
  // Avoid an endless loop: if Claude is already continuing because of this hook, let it stop.
  try {
    const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
    if (input.stop_hook_active) process.exit(0);
  } catch {
    /* no stdin */
  }
}

const read = (p) => (fs.existsSync(path.join(root, p)) ? fs.readFileSync(path.join(root, p), 'utf8') : '');
const problems = [];

const dsDoc = read('DesignSystem.md');
const archDoc = read('Architecture.md');
const prdDoc = read('PRD.md');
const dsIndex = read('src/design-system/index.ts');
for (const [name, doc] of [['PRD.md', prdDoc], ['DesignSystem.md', dsDoc], ['Architecture.md', archDoc]]) {
  if (!doc) problems.push(`${name} is missing.`);
  else if (!/^## Changelog/m.test(doc)) problems.push(`${name} has no "## Changelog" section.`);
}

const compDir = path.join(root, 'src/design-system/components');
for (const name of fs.existsSync(compDir) ? fs.readdirSync(compDir) : []) {
  const dir = path.join(compDir, name);
  if (!fs.statSync(dir).isDirectory()) continue;
  if (!fs.existsSync(path.join(dir, `${name}.tsx`))) problems.push(`DS component ${name}: missing ${name}.tsx`);
  if (!fs.existsSync(path.join(dir, `${name}.stories.tsx`))) problems.push(`DS component ${name}: missing ${name}.stories.tsx (Storybook must cover every component)`);
  if (!dsIndex.includes(`./components/${name}/${name}`)) problems.push(`DS component ${name}: not exported from src/design-system/index.ts`);
  if (!new RegExp(`^### ${name}\\b`, 'm').test(dsDoc)) problems.push(`DS component ${name}: no "### ${name}" entry in DesignSystem.md`);
}

const featDir = path.join(root, 'src/features');
const walk = (d, rel = '') =>
  fs.readdirSync(d).flatMap((n) => {
    const full = path.join(d, n);
    return fs.statSync(full).isDirectory() ? [`${rel}${n}`, ...walk(full, `${rel}${n}/`)] : [];
  });
for (const folder of fs.existsSync(featDir) ? walk(featDir) : []) {
  if (!archDoc.includes(`features/${folder}`)) problems.push(`Feature folder src/features/${folder} is not described in Architecture.md`);
}

// Changed source without a doc update (only meaningful once files are tracked by git).
try {
  const status = execSync('git status --porcelain', { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((l) => l && !l.startsWith('??'))
    .map((l) => l.slice(3));
  const srcChanged = status.some((f) => f.startsWith('src/') || f === 'package.json' || f.startsWith('.storybook/'));
  const docsChanged = status.some((f) => ['PRD.md', 'DesignSystem.md', 'Architecture.md'].includes(f));
  if (srcChanged && !docsChanged) {
    problems.push('Source files changed but none of PRD.md / DesignSystem.md / Architecture.md were updated (CLAUDE.md rule 1).');
  }
  const compChanged = status.filter((f) => /^src\/design-system\/components\/[^/]+\/[^/]+\.tsx$/.test(f) && !f.endsWith('.stories.tsx'));
  for (const f of compChanged) {
    const story = f.replace(/\.tsx$/, '.stories.tsx');
    if (!status.includes(story)) problems.push(`${f} changed but ${story} did not — update its stories (CLAUDE.md rule 4).`);
  }
} catch {
  /* not a git repo */
}

if (problems.length) {
  const msg = `Docs/Storybook sync check failed:\n- ${problems.join('\n- ')}\n`;
  process.stderr.write(msg);
  process.exit(hook ? 2 : 1);
}
if (!hook) console.log('check:sync OK — docs and stories are in step with the code.');
