import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'check-toml.ts';

const fixtures = useFixtures();

describe('check-toml', () => {
  it('正しい TOML なら終了コード 0', () => {
    const file = fixtures.write('a.toml', '[tools]\nnode = "26"\n');
    expect(runHook(SCRIPT, [file]).status).toBe(0);
  });

  it('壊れた TOML があればファイル名を出して終了コード 1', () => {
    const file = fixtures.write('a.toml', 'node = \n');
    const result = runHook(SCRIPT, [file]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(file);
  });
});
