import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach } from 'vitest';

type HookResult = {
  status: number | null;
  stdout: string;
  stderr: string;
};

type Fixtures = {
  /** テストごとの一時ディレクトリ */
  dir: () => string;
  /** 一時ディレクトリにファイルを書き、そのパスを返す */
  write: (name: string, content: string | Uint8Array) => string;
};

/** lefthook.yml と同じく node でフックのスクリプトを実行する */
export function runHook(
  script: string,
  args: Array<string>,
  cwd = process.cwd(),
  input = '',
): HookResult {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [join(import.meta.dirname, '..', script), ...args],
    { cwd, input, encoding: 'utf8' },
  );
  return { status, stdout, stderr };
}

/** テストごとに空の一時ディレクトリを用意し、終わったら消す */
export function useFixtures(): Fixtures {
  let dir = '';
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'lefthook-test-'));
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });
  return {
    dir: () => dir,
    write: (name, content) => {
      const file = join(dir, name);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
      return file;
    },
  };
}
