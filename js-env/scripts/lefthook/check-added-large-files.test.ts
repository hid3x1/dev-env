import { describe, expect, it } from 'vitest';
import { runHook, useFixtures } from './testing/run-hook.ts';

const SCRIPT = 'check-added-large-files.ts';
const KB = 1024;

const fixtures = useFixtures();

describe('check-added-large-files', () => {
  it('既定では 500KB を超えるファイルで終了コード 1', () => {
    const limit = fixtures.write('limit.bin', Buffer.alloc(500 * KB));
    const over = fixtures.write('over.bin', Buffer.alloc(501 * KB));
    expect(runHook(SCRIPT, [limit]).status).toBe(0);

    const result = runHook(SCRIPT, [limit, over]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(over);
    expect(result.stderr).not.toContain(limit);
  });

  it('--maxkb で上限を変えられる', () => {
    const limit = fixtures.write('limit.bin', Buffer.alloc(KB));
    const over = fixtures.write('over.bin', Buffer.alloc(2 * KB));
    expect(runHook(SCRIPT, ['--maxkb=1', limit]).status).toBe(0);
    expect(runHook(SCRIPT, ['--maxkb=1', over]).status).toBe(1);
  });
});
