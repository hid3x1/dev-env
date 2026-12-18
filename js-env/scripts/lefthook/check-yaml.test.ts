import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'check-yaml.ts';

const fixtures = useFixtures();

describe('check-yaml', () => {
  it('複数ドキュメントを含む正しい YAML なら終了コード 0', () => {
    const file = fixtures.write('a.yml', 'a: 1\n---\nb: [2, 3]\n');
    expect(runHook(SCRIPT, [file]).status).toBe(0);
  });

  it('壊れた YAML があればファイル名を出して終了コード 1', () => {
    const file = fixtures.write('a.yml', 'a: [1, 2\n');
    const result = runHook(SCRIPT, [file]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(file);
  });
});
