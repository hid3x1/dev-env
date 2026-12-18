import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { isMap, isScalar, parseDocument } from 'yaml';

// Removes the pnpm overrides in pnpm-workspace.yaml that no longer change what pnpm resolves.
// Each override is dropped in turn and the lockfile re-resolved: the override stays removed only
// when every resolved package is unchanged, so an override that still pins a fixed version is kept.

const WORKSPACE = 'pnpm-workspace.yaml';
const LOCKFILE = 'pnpm-lock.yaml';

function resolveLockfile(): boolean {
  try {
    execFileSync('pnpm', ['install', '--lockfile-only'], {
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    return true;
  } catch {
    return false;
  }
}

/** The lockfile without its `overrides` record, which echoes the overrides rather than their effect. */
function resolution(lockfile: string): string {
  const doc = parseDocument(lockfile);
  doc.delete('overrides');
  return doc.toString();
}

function overrideKeys(workspace: string): Array<string> {
  const overrides = parseDocument(workspace).get('overrides');
  if (!isMap(overrides)) {
    return [];
  }
  return overrides.items.flatMap((pair) =>
    isScalar(pair.key) ? [String(pair.key.value)] : [],
  );
}

function withoutOverride(workspace: string, key: string): string {
  const doc = parseDocument(workspace);
  doc.deleteIn(['overrides', key]);
  const overrides = doc.get('overrides');
  if (isMap(overrides) && overrides.items.length === 0) {
    doc.delete('overrides');
  }
  return doc.toString();
}

let workspace = readFileSync(WORKSPACE, 'utf8');
const keys = overrideKeys(workspace);

if (keys.length === 0) {
  console.log(`No overrides in ${WORKSPACE}.`);
} else if (resolveLockfile()) {
  let lockfile = readFileSync(LOCKFILE, 'utf8');
  let removed = 0;

  for (const key of keys) {
    const candidate = withoutOverride(workspace, key);
    writeFileSync(WORKSPACE, candidate);
    const resolved = resolveLockfile();
    const next = readFileSync(LOCKFILE, 'utf8');

    if (resolved && resolution(next) === resolution(lockfile)) {
      console.log(`Removed ${key}: resolution is unchanged without it.`);
      workspace = candidate;
      lockfile = next;
      removed++;
    } else {
      console.log(
        resolved
          ? `Kept ${key}: it still changes the resolution.`
          : `Kept ${key}: pnpm install failed without it.`,
      );
      writeFileSync(WORKSPACE, workspace);
      writeFileSync(LOCKFILE, lockfile);
    }
  }

  console.log(`Removed ${removed} of ${keys.length} overrides.`);
} else {
  console.error('pnpm install --lockfile-only failed before pruning.');
  process.exitCode = 1;
}
