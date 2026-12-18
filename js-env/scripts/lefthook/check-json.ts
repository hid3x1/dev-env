import { readFileSync } from 'node:fs';

const files = process.argv.slice(2);
let hasError = false;

for (const file of files) {
  const content = readFileSync(file, 'utf8');
  try {
    JSON.parse(content);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`${file}: ${message}`);
    hasError = true;
  }
}

if (hasError) {
  process.exitCode = 1;
}
