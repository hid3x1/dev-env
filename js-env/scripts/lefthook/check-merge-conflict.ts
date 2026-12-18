import { readFileSync } from 'node:fs';
import { isBinary } from './lib/binary.ts';

const CONFLICT_MARKER = /^(<{7} |={7}$|>{7} )/m;

const files = process.argv.slice(2);
let hasConflict = false;

for (const file of files) {
  const buffer = readFileSync(file);
  if (isBinary(buffer)) {
    continue;
  }

  const content = buffer.toString('utf8');
  if (CONFLICT_MARKER.test(content)) {
    console.error(`Merge conflict marker found: ${file}`);
    hasConflict = true;
  }
}

if (hasConflict) {
  process.exitCode = 1;
}
