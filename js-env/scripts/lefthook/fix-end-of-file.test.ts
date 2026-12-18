import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'fix-end-of-file.ts';
// 「テスト」の Shift_JIS
const SHIFT_JIS = Buffer.from([0x83, 0x65, 0x83, 0x58, 0x83, 0x67]);

const fixtures = useFixtures();

describe('fix-end-of-file', () => {
  it('末尾に改行がなければ追加し、終了コード 1 で知らせる', () => {
    const file = fixtures.write('a.txt', 'text');
    const result = runHook(SCRIPT, [file]);
    expect(readFileSync(file, 'utf8')).toBe('text\n');
    expect(result.status).toBe(1);
    expect(result.stdout).toContain(file);
  });

  it('末尾の余分な改行と空白を 1 つの改行にまとめる', () => {
    const file = fixtures.write('a.txt', 'text\n\n \r\n');
    runHook(SCRIPT, [file]);
    expect(readFileSync(file, 'utf8')).toBe('text\n');
  });

  it('改行 1 つで終わるファイルと空のファイルは触らない', () => {
    const clean = fixtures.write('clean.txt', 'text\n');
    const empty = fixtures.write('empty.txt', '');
    expect(runHook(SCRIPT, [clean, empty]).status).toBe(0);
    expect(readFileSync(clean, 'utf8')).toBe('text\n');
    expect(readFileSync(empty, 'utf8')).toBe('');
  });

  it('バイナリファイルは書き換えない', () => {
    const binary = Buffer.from([0x00, 0x61]);
    const file = fixtures.write('a.bin', binary);
    expect(runHook(SCRIPT, [file]).status).toBe(0);
    expect(readFileSync(file)).toEqual(binary);
  });

  it('マルチバイト文字で終わる UTF-8 のファイルを壊さない', () => {
    // 「ム」は UTF-8 で E3 83 A0。末尾の A0 は Latin-1 の NBSP と同じバイト
    const file = fixtures.write('a.txt', 'ム');
    runHook(SCRIPT, [file]);
    expect(readFileSync(file, 'utf8')).toBe('ム\n');
  });

  it('UTF-8 以外のファイルも末尾以外のバイトを保つ', () => {
    const file = fixtures.write('sjis.txt', SHIFT_JIS);
    runHook(SCRIPT, [file]);
    expect(readFileSync(file)).toEqual(
      Buffer.concat([SHIFT_JIS, Buffer.from('\n')]),
    );
  });
});
