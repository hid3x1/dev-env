import { statSync } from 'node:fs';

const DEFAULT_MAX_KB = 500;

const args = process.argv.slice(2);
let maxKb = DEFAULT_MAX_KB;
const files: Array<string> = [];

for (const arg of args) {
  const match = /^--maxkb=(\d+)$/.exec(arg);
  const maxKbValue = match?.[1];
  if (maxKbValue !== undefined) {
    maxKb = Number(maxKbValue);
  } else {
    files.push(arg);
  }
}

let hasLargeFile = false;

for (const file of files) {
  const { size } = statSync(file);
  const sizeKb = Math.floor(size / 1024);
  if (sizeKb > maxKb) {
    console.error(`File too large (${sizeKb}KB > ${maxKb}KB): ${file}`);
    hasLargeFile = true;
  }
}

if (hasLargeFile) {
  process.exitCode = 1;
}
