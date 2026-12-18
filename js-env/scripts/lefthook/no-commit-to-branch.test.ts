import { describe, expect, it } from 'vitest';
import { runHook } from './testing/run-hook.ts';

const SCRIPT = 'no-commit-to-branch.ts';
const SHA = 'a'.repeat(40);
const ZERO = '0'.repeat(40);

/** git が pre-push フックの stdin に渡す形式で push 内容を与えて実行する */
function push(
  args: Array<string>,
  ...refs: Array<[local: string, remote: string]>
) {
  const input = refs
    .map(([local, remote]) => `${local} ${SHA} ${remote} ${ZERO}\n`)
    .join('');
  return runHook(SCRIPT, args, process.cwd(), input);
}

describe('no-commit-to-branch', () => {
  it('保護されたブランチへの push を止める', () => {
    const result = push(
      ['--branch', 'main'],
      ['refs/heads/feature', 'refs/heads/main'],
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('"main"');
  });

  it('ローカルのブランチ名ではなく push 先で判定する', () => {
    expect(
      push(['--branch', 'main'], ['refs/heads/main', 'refs/heads/feature'])
        .status,
    ).toBe(0);
    expect(push(['--branch', 'main'], ['HEAD', 'refs/heads/main']).status).toBe(
      1,
    );
  });

  it('複数の ref のうち 1 つでも保護対象なら止める', () => {
    const result = push(
      ['--branch', 'main', '--branch', 'release'],
      ['refs/heads/a', 'refs/heads/a'],
      ['refs/heads/b', 'refs/heads/release'],
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('"release"');
  });

  it('同名のタグや保護対象外のブランチは通す', () => {
    expect(
      push(['--branch', 'main'], ['refs/tags/main', 'refs/tags/main']).status,
    ).toBe(0);
    expect(push([], ['refs/heads/main', 'refs/heads/main']).status).toBe(0);
  });

  it('push する ref がなければ通す', () => {
    expect(push(['--branch', 'main']).status).toBe(0);
  });
});
