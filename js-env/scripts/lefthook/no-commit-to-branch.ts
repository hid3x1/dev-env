import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const blockedBranches: Array<string> = [];

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--branch') {
    const next = args[i + 1];
    if (next !== undefined) {
      blockedBranches.push(next);
      i++;
    }
  }
}

// git writes "<local ref> <local sha> <remote ref> <remote sha>" to a pre-push hook's stdin for each
// ref being pushed (lefthook forwards it with `use_stdin`). Checking the remote ref also catches
// `git push origin feature:main`, which the current branch name would miss.
for (const line of readFileSync(0, 'utf8').split('\n')) {
  const [, , remoteRef] = line.split(' ');
  const branch = blockedBranches.find(
    (name) => remoteRef === `refs/heads/${name}`,
  );
  if (branch !== undefined) {
    console.error(
      `Direct push to protected branch "${branch}" is not allowed.`,
    );
    process.exitCode = 1;
  }
}
