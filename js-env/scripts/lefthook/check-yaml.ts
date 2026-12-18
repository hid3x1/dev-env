import { readFileSync } from 'node:fs';
import { parseAllDocuments } from 'yaml';

const files = process.argv.slice(2);
let hasError = false;

for (const file of files) {
  const content = readFileSync(file, 'utf8');
  const documents = parseAllDocuments(content);

  for (const doc of documents) {
    for (const error of doc.errors) {
      console.error(`${file}: ${error.message}`);
      hasError = true;
    }
  }
}

if (hasError) {
  process.exitCode = 1;
}
