import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = join(import.meta.dirname, 'prune-overrides.ts');
const YAML = createRequire(import.meta.url).resolve('yaml');

// `pnpm install --lockfile-only` の代役。EFFECTIVE に挙げた override だけが解決結果（packages）を変え、
// FAIL_WITHOUT に挙げた override が無いと install が失敗する。
const FAKE_PNPM = `#!/usr/bin/env node
const { readFileSync, writeFileSync } = require('node:fs');
const { parse, stringify } = require(${JSON.stringify(YAML)});
const list = (name) => (process.env[name] ?? '').split(',').filter(Boolean);
const overrides = parse(readFileSync('pnpm-workspace.yaml', 'utf8')).overrides ?? {};
if (list('FAIL_WITHOUT').some((key) => !(key in overrides))) process.exit(1);
const packages = Object.keys(overrides).filter((key) => list('EFFECTIVE').includes(key));
writeFileSync('pnpm-lock.yaml', stringify({ lockfileVersion: '9.0', overrides, packages }));
`;

let dir = '';
let bin = '';

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'prune-overrides-'));
  bin = mkdtempSync(join(tmpdir(), 'prune-overrides-bin-'));
  writeFileSync(join(bin, 'pnpm'), FAKE_PNPM, { mode: 0o755 });
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
  rmSync(bin, { recursive: true, force: true });
});

function prune(workspace: string, { effective = '', failWithout = '' } = {}) {
  writeFileSync(join(dir, 'pnpm-workspace.yaml'), workspace);
  writeFileSync(join(dir, 'pnpm-lock.yaml'), "lockfileVersion: '9.0'\n");
  // The shell puts the fake pnpm first on the inherited PATH for the script it runs.
  const { status, stdout, stderr } = spawnSync(
    'sh',
    [
      '-c',
      'PATH="$1:$PATH" EFFECTIVE="$2" FAIL_WITHOUT="$3" exec "$0" "$4"',
      process.execPath,
      bin,
      effective,
      failWithout,
      SCRIPT,
    ],
    { cwd: dir, encoding: 'utf8' },
  );
  return {
    status,
    stdout,
    stderr,
    workspace: readFileSync(join(dir, 'pnpm-workspace.yaml'), 'utf8'),
    lockfile: readFileSync(join(dir, 'pnpm-lock.yaml'), 'utf8'),
  };
}

const WORKSPACE = `saveExact: true
overrides:
  a@<1.2.0: '>=1.2.0'
  b@<2.0.0: '>=2.0.0'
`;

describe('prune-overrides', () => {
  it('解決結果を変えない override だけを消す', () => {
    const result = prune(WORKSPACE, { effective: 'a@<1.2.0' });

    expect(result.status).toBe(0);
    expect(result.workspace).toContain('a@<1.2.0');
    expect(result.workspace).not.toContain('b@<2.0.0');
    expect(result.workspace).toContain('saveExact: true');
    expect(result.stdout).toContain('Kept a@<1.2.0');
    expect(result.stdout).toContain('Removed b@<2.0.0');
    expect(result.stdout).toContain('Removed 1 of 2 overrides.');
  });

  it('残した override の lockfile を元に戻す', () => {
    const result = prune(WORKSPACE, { effective: 'a@<1.2.0,b@<2.0.0' });

    expect(result.workspace).toBe(WORKSPACE);
    expect(result.lockfile).toContain('a@<1.2.0');
    expect(result.lockfile).toContain('b@<2.0.0');
    expect(result.stdout).toContain('Removed 0 of 2 overrides.');
  });

  it('すべて消えたら overrides キーごと消す', () => {
    const result = prune(WORKSPACE);

    expect(result.workspace).toBe('saveExact: true\n');
  });

  it('外すと install が失敗する override は残す', () => {
    const result = prune(WORKSPACE, { failWithout: 'b@<2.0.0' });

    expect(result.status).toBe(0);
    expect(result.workspace).toContain('b@<2.0.0');
    expect(result.workspace).not.toContain('a@<1.2.0');
    expect(result.stdout).toContain('Kept b@<2.0.0: pnpm install failed');
  });

  it('最初の install が失敗したら何も変えずに失敗する', () => {
    const result = prune(WORKSPACE, { failWithout: 'c' });

    expect(result.status).toBe(1);
    expect(result.workspace).toBe(WORKSPACE);
    expect(result.stderr).toContain('failed before pruning');
  });

  it('override がなければ何もしない', () => {
    const result = prune('saveExact: true\n');

    expect(result.status).toBe(0);
    expect(result.workspace).toBe('saveExact: true\n');
    expect(result.stdout).toContain('No overrides');
  });
});
