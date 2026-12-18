import { readFileSync, writeFileSync } from 'node:fs';
import { isBinary } from './lib/binary.ts';

const files = process.argv.slice(2);
let hadChanges = false;

for (const file of files) {
  const buffer = readFileSync(file);
  if (isBinary(buffer) || buffer.length === 0) {
    continue;
  }

  // latin1 maps each byte to one character, so files in any encoding (Shift_JIS etc.) are written back byte for byte.
  // Only ASCII whitespace is stripped: `\s` would also match 0xA0, which ends many UTF-8 characters.
  const content = buffer.toString('latin1');
  const fixed = `${content.replace(/[\t\n\v\f\r ]+$/, '')}\n`;

  if (fixed !== content) {
    writeFileSync(file, fixed, 'latin1');
    console.log(`Fixed end of file: ${file}`);
    hadChanges = true;
  }
}

if (hadChanges) {
  process.exitCode = 1;
}
