import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'check-case-conflict.ts';

const fixtures = useFixtures();

/** 一時ディレクトリにファイルを作って git の index に載せ、スクリプトを実行する */
function checkIndex(...files: Array<string>): ReturnType<typeof runHook> {
  for (const file of files) {
    fixtures.write(file, '');
  }
  execFileSync('git', ['init', '-q'], { cwd: fixtures.dir() });
  execFileSync('git', ['add', '-A'], { cwd: fixtures.dir() });
  return runHook(SCRIPT, [], fixtures.dir());
}

describe('check-case-conflict', () => {
  it('大文字小文字だけが違うパスがなければ終了コード 0', () => {
    expect(checkIndex('README.md', 'src/a.ts', 'src/b.ts').status).toBe(0);
  });

  it('大文字小文字だけが違うファイル名を検出する', () => {
    const result = checkIndex('README.md', 'readme.md');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('README.md');
    expect(result.stderr).toContain('readme.md');
  });

  it('大文字小文字だけが違うディレクトリ名を検出する', () => {
    expect(checkIndex('Docs/a.md', 'docs/b.md').status).toBe(1);
  });

  it('ASCII 以外の文字の大文字小文字も検出する', () => {
    expect(checkIndex('Ä.md', 'ä.md').status).toBe(1);
  });
});
