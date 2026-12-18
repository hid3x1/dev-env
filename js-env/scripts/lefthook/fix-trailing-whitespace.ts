import { readFileSync, writeFileSync } from 'node:fs';
import { isBinary } from './lib/binary.ts';

const files = process.argv.slice(2);
let hadChanges = false;

for (const file of files) {
  const buffer = readFileSync(file);
  if (isBinary(buffer)) {
    continue;
  }

  // latin1 maps each byte to one character, so files in any encoding (Shift_JIS etc.) are written back byte for byte.
  const content = buffer.toString('latin1');
  const fixed = content
    .replaceAll(/[ \t]+(\r?\n)/g, '$1')
    .replace(/[ \t]+$/, '');

  if (fixed !== content) {
    writeFileSync(file, fixed, 'latin1');
    console.log(`Fixed trailing whitespace: ${file}`);
    hadChanges = true;
  }
}

if (hadChanges) {
  process.exitCode = 1;
}
