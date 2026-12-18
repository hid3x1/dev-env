import { readFileSync } from 'node:fs';
import { parse } from 'smol-toml';

const files = process.argv.slice(2);
let hasError = false;

for (const file of files) {
  const content = readFileSync(file, 'utf8');
  try {
    parse(content);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`${file}: ${message}`);
    hasError = true;
  }
}

if (hasError) {
  process.exitCode = 1;
}
