import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'check-json.ts';

const fixtures = useFixtures();

describe('check-json', () => {
  it('正しい JSON なら終了コード 0', () => {
    const file = fixtures.write('a.json', '{ "a": [1, 2] }\n');
    expect(runHook(SCRIPT, [file]).status).toBe(0);
  });

  it('壊れた JSON があればファイル名を出して終了コード 1', () => {
    const valid = fixtures.write('valid.json', '{}');
    const invalid = fixtures.write('invalid.json', '{ "a": }');
    const result = runHook(SCRIPT, [valid, invalid]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(invalid);
    expect(result.stderr).not.toContain(valid);
  });
});
