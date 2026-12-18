import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'fix-line-endings.ts';
// 「テスト」の Shift_JIS
const SHIFT_JIS = Buffer.from([0x83, 0x65, 0x83, 0x58, 0x83, 0x67]);

const fixtures = useFixtures();

describe('fix-line-endings', () => {
  it('CRLF と CR を LF にそろえ、終了コード 1 で知らせる', () => {
    const file = fixtures.write('a.txt', 'one\r\ntwo\rthree\n');
    const result = runHook(SCRIPT, [file]);
    expect(readFileSync(file, 'utf8')).toBe('one\ntwo\nthree\n');
    expect(result.status).toBe(1);
    expect(result.stdout).toContain(file);
  });

  it('LF だけのファイルは終了コード 0', () => {
    const file = fixtures.write('a.txt', 'one\ntwo\n');
    expect(runHook(SCRIPT, [file]).status).toBe(0);
  });

  it('バイナリファイルは書き換えない', () => {
    const binary = Buffer.from([0x00, 0x0d, 0x0a]);
    const file = fixtures.write('a.bin', binary);
    expect(runHook(SCRIPT, [file]).status).toBe(0);
    expect(readFileSync(file)).toEqual(binary);
  });

  it('UTF-8 以外のファイルも改行以外のバイトを保つ', () => {
    const file = fixtures.write(
      'sjis.txt',
      Buffer.concat([SHIFT_JIS, Buffer.from('\r\n')]),
    );
    runHook(SCRIPT, [file]);
    expect(readFileSync(file)).toEqual(
      Buffer.concat([SHIFT_JIS, Buffer.from('\n')]),
    );
  });
});
