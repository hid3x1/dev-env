import { execFileSync } from 'node:child_process';

// -z keeps non-ASCII paths unquoted, so "Ä.md" and "ä.md" can still be compared.
const output = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' });
const files = output.split('\0').filter((line) => line.length > 0);

// Directories clash too: "Docs/a.md" and "docs/b.md" collide on a case-insensitive file system.
const paths = new Set<string>();
for (const file of files) {
  const segments = file.split('/');
  for (let depth = 1; depth <= segments.length; depth++) {
    paths.add(segments.slice(0, depth).join('/'));
  }
}

const seen = new Map<string, string>();
let hasConflict = false;

for (const path of paths) {
  const key = path.toLowerCase();
  const existing = seen.get(key);
  if (existing !== undefined) {
    console.error(`Case conflict between "${existing}" and "${path}"`);
    hasConflict = true;
  } else {
    seen.set(key, path);
  }
}

if (hasConflict) {
  process.exitCode = 1;
}
