import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import packageJson from '../../package.json' with { type: 'json' };

describe('Playwright のバージョン', () => {
  // devcontainer の Dockerfile は package.json を読めないため、OS 依存パッケージを入れる版を別に持っている。
  // Renovate はこれらを 1 つの PR で更新するが、手で上げたときのずれをここで止める。
  it('Dockerfile の PLAYWRIGHT_VERSION が package.json の playwright と一致する', () => {
    const dockerfile = readFileSync(
      new URL('../../.devcontainer/Dockerfile', import.meta.url),
      'utf8',
    );
    const pinned = /^ARG PLAYWRIGHT_VERSION=(\S+)$/mu.exec(dockerfile)?.[1];
    const { devDependencies } = packageJson;

    expect(pinned).toBe(devDependencies.playwright);
    expect(devDependencies['@playwright/test']).toBe(
      devDependencies.playwright,
    );
  });
});
