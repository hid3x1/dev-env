import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'check-merge-conflict.ts';

const fixtures = useFixtures();

describe('check-merge-conflict', () => {
  it('コンフリクトマーカーがあれば終了コード 1', () => {
    const file = fixtures.write(
      'a.txt',
      '<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> branch\n',
    );
    const result = runHook(SCRIPT, [file]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(file);
  });

  it('CRLF のファイルでも区切り行を検出する', () => {
    const file = fixtures.write('a.txt', 'ours\r\n=======\r\ntheirs\r\n');
    expect(runHook(SCRIPT, [file]).status).toBe(1);
  });

  it('行頭以外のマーカーや長さの違う区切り線は無視する', () => {
    const file = fixtures.write('a.md', 'see <<<<<<< HEAD\nTitle\n========\n');
    expect(runHook(SCRIPT, [file]).status).toBe(0);
  });

  it('バイナリファイルは調べない', () => {
    const file = fixtures.write(
      'a.bin',
      Buffer.concat([Buffer.from([0x00]), Buffer.from('\n<<<<<<< HEAD\n')]),
    );
    expect(runHook(SCRIPT, [file]).status).toBe(0);
  });
});
