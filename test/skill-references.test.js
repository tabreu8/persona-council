import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const referenceDir = path.join(root, 'reference');
const skillsDir = path.join(root, 'skills');
const syncScript = path.join(root, 'scripts', 'sync-skill-references.mjs');
const { citedReferences } = await import('../scripts/sync-skill-references.mjs');

/**
 * Third install path: the Agent Skills open standard (`npx skills add
 * owner/repo`, vercel-labs/skills) clones this repo and copies each
 * skills/<name>/ directory in isolation -- nothing outside it, no shared
 * reference/ directory. Confirmed by actually running the installer against
 * this repo: it landed six SKILL.md files and nothing else, leaving every
 * cited reference doc missing. skills/<name>/references/*.md is what that
 * path reads instead. These are derived files -- reference/*.md is still the
 * only place a human edits -- so what matters here is that they are never
 * allowed to drift from their source, exactly like the README test-count
 * check catches drift elsewhere in this repo.
 */
test('sync-skill-references reports no drift (run `node scripts/sync-skill-references.mjs` if this fails)', () => {
  assert.doesNotThrow(() => {
    execFileSync(process.execPath, [syncScript, '--check'], { stdio: 'pipe' });
  }, (error) => {
    const output = `${error.stdout || ''}${error.stderr || ''}`;
    throw new Error(`skill references are stale:\n${output}`);
  });
});

test('every skill/references file is byte-identical to its reference/ source', () => {
  const referenceFiles = fs.readdirSync(referenceDir).filter((f) => f.endsWith('.md'));
  const skills = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory());

  let checked = 0;
  for (const skill of skills) {
    const refsDir = path.join(skillsDir, skill.name, 'references');
    if (!fs.existsSync(refsDir)) continue;
    for (const file of fs.readdirSync(refsDir)) {
      assert.ok(referenceFiles.includes(file), `${skill.name}/references/${file} has no matching reference/${file}`);
      const derived = fs.readFileSync(path.join(refsDir, file), 'utf8');
      const canonical = fs.readFileSync(path.join(referenceDir, file), 'utf8');
      assert.equal(derived, canonical, `${skill.name}/references/${file} has drifted from reference/${file}`);
      checked += 1;
    }
  }
  assert.ok(checked > 15, 'expected a substantial number of derived reference files to exist and be checked');
});

test('every reference file a skill cites, directly or through another reference, is in its own references/ folder', () => {
  const referenceFiles = fs.readdirSync(referenceDir).filter((f) => f.endsWith('.md'));
  const skills = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory());

  for (const skill of skills) {
    const skillMdPath = path.join(skillsDir, skill.name, 'SKILL.md');
    if (!fs.existsSync(skillMdPath)) continue;
    const cited = citedReferences(skillMdPath, referenceFiles);
    if (cited.length === 0) continue;

    const refsDir = path.join(skillsDir, skill.name, 'references');
    const present = fs.existsSync(refsDir) ? fs.readdirSync(refsDir) : [];
    for (const name of cited) {
      assert.ok(present.includes(name), `${skill.name} cites ${name} but skills/${skill.name}/references/${name} is missing`);
    }
  }
});

test('every skill that cites a reference says where its references/ folder is', () => {
  const skills = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory());
  for (const skill of skills) {
    const skillMdPath = path.join(skillsDir, skill.name, 'SKILL.md');
    if (!fs.existsSync(skillMdPath)) continue;
    const text = fs.readFileSync(skillMdPath, 'utf8');
    const citesAnyReference = fs.readdirSync(referenceDir)
      .filter((f) => f.endsWith('.md'))
      .some((name) => text.includes(name));
    if (!citesAnyReference) continue;
    assert.match(text, /`references\/` next to this SKILL\.md/, `${skill.name} should point at its own references/ folder`);
  }
});

/**
 * A plugin command and a plugin skill with the same name collide: the Skill
 * tool resolves the name to the command, so the agent gets a ten-line wrapper
 * that says "use the X skill" and never the skill itself. Found in a live run,
 * where the agent then searched the whole filesystem for the SKILL.md.
 */
test('no command shares a name with a skill', () => {
  const skills = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  const commands = fs.readdirSync(path.join(root, 'commands')).map((f) => f.replace(/\.md$/, ''));
  for (const name of commands) assert.ok(!skills.includes(name), `commands/${name}.md shadows skills/${name}`);
});

test('every SKILL.md has parseable frontmatter with a quoted argument-hint', () => {
  for (const name of fs.readdirSync(skillsDir)) {
    const file = path.join(skillsDir, name, 'SKILL.md');
    if (!fs.existsSync(file)) continue;
    const front = fs.readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(front, `${name} has frontmatter`);
    assert.match(front[1], new RegExp(`^name: ${name}$`, 'm'));
    assert.match(front[1], /^description: .{40,}$/m);
    const hint = front[1].match(/^argument-hint: (.*)$/m);
    if (hint) assert.match(hint[1], /^'.*'$/, `${name}: an unquoted [..] hint parses as a YAML list`);
  }
});

test('references are followed transitively, so a skill citing dispatch.md also gets what dispatch.md cites', () => {
  const referenceFiles = fs.readdirSync(referenceDir).filter((f) => f.endsWith('.md'));
  const cited = citedReferences(path.join(skillsDir, 'persona-ask', 'SKILL.md'), referenceFiles);
  assert.ok(cited.includes('dispatch.md'));
  for (const name of ['briefing.md', 'independence.md', 'memory.md', 'resolving-personas.md']) {
    assert.ok(cited.includes(name), `persona-ask reaches ${name} through dispatch.md`);
  }
});
