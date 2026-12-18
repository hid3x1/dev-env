import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'fix-trailing-whitespace.ts';
// 「テスト」の Shift_JIS
const SHIFT_JIS = Buffer.from([0x83, 0x65, 0x83, 0x58, 0x83, 0x67]);

const fixtures = useFixtures();

describe('fix-trailing-whitespace', () => {
  it('行末の空白とタブを削除し、終了コード 1 で知らせる', () => {
    const file = fixtures.write('a.txt', 'one  \ntwo\t\r\nthree \t');
    const result = runHook(SCRIPT, [file]);
    expect(readFileSync(file, 'utf8')).toBe('one\ntwo\r\nthree');
    expect(result.status).toBe(1);
    expect(result.stdout).toContain(file);
  });

  it('変更がなければ終了コード 0', () => {
    const file = fixtures.write('a.txt', 'clean\n');
    expect(runHook(SCRIPT, [file]).status).toBe(0);
    expect(readFileSync(file, 'utf8')).toBe('clean\n');
  });

  it('バイナリファイルは書き換えない', () => {
    const binary = Buffer.from([0x00, 0x20, 0x0a]);
    const file = fixtures.write('a.bin', binary);
    expect(runHook(SCRIPT, [file]).status).toBe(0);
    expect(readFileSync(file)).toEqual(binary);
  });

  it('UTF-8 以外のファイルも空白以外のバイトを保つ', () => {
    const file = fixtures.write(
      'sjis.txt',
      Buffer.concat([SHIFT_JIS, Buffer.from('  \n')]),
    );
    runHook(SCRIPT, [file]);
    expect(readFileSync(file)).toEqual(
      Buffer.concat([SHIFT_JIS, Buffer.from('\n')]),
    );
  });
});
