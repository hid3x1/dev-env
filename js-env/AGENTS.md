# dev-env

This repository is a reusable development-environment template: tooling, git hooks, CI, and devcontainer settings meant to be copied into new projects.
It has no application yet, so `src/` is empty and the `dev`, `build`, `preview`, and `deploy` scripts are intentionally blank.

## Commands

Run every command from the repository root through `just`; run `just` alone to list the recipes.

- Before finishing: `just check` (format, lint, dependency rules, file names, shell scripts, Dockerfiles, workflows, knip, typecheck, unit and browser tests with coverage, integration tests).
- One test file while iterating: `just test-unit <path>`. The other projects run with `just test-browser` and `just test-integration`.
- Fix formatting and lint: `just fix`.
- E2E tests: `just test-e2e`. It starts `pnpm dev` only when the `dev` script is defined.
- Deploy with `just deploy`. It calls `pnpm run deploy`, because `pnpm deploy` is a built-in pnpm command.

## Workflow

- Write commit messages as `<type>(<scope>): <summary>` with Conventional Commits types. commitlint checks them on commit.
- Keep the type and scope in English and write the summary and body in Japanese. The summary states what changes and does not end with `。`.
- The scope is optional and names the area changed, such as `deps`, `ci`, `devcontainer`, or `lefthook`.
- Use the body to explain why the change is needed, not what the diff shows.
- Mark a breaking change with `!` after the type and a `BREAKING CHANGE:` footer that explains the migration.
- Pull requests are squash-merged and the PR title becomes the commit message, so the title follows the same rules.
- Do not skip the lefthook hooks with `--no-verify`.
- When done, report the `just check` result.

## Conventions

- Add every task as a `justfile` recipe, and call recipes from lefthook and CI. Node tools keep their command in a `package.json` script that the recipe runs; tools from `mise.toml` (shellcheck, hadolint, actionlint, zizmor) run from the recipe itself.
- Keep every setting project-agnostic. Add framework-, product-, or service-specific values only when the task asks for them.
- Scripts under `scripts/` run directly with `node <file>.ts`, so use only erasable TypeScript syntax there (no `enum`, `namespace`, or parameter properties).
- Each script under `scripts/` has a colocated `*.test.ts` that runs it as a child process.
- Write test names (`describe`, `it`) in Japanese.
- Write property-based tests with `test.prop` from `@fast-check/vitest`, in the same `*.test.ts` files as the other unit tests. Pin boundary values with plain `it` cases as well, since random inputs rarely land exactly on a boundary.

## Gotchas

- `.devcontainer/Dockerfile` pins `PLAYWRIGHT_VERSION` separately from `package.json`. Update both together; `tests/unit/playwright-version.test.ts` fails when they differ.
- The devcontainer firewall allows only the domains listed in `.devcontainer/init-firewall.sh`. A network error inside the container usually means a domain is missing there.
- fast-check generates short arrays and strings by default, whatever `maxLength` says. Pass `size: 'max'`, or generate lengths and indexes with `fc.integer`, when a property depends on large inputs.
- pnpm rejects packages published less than 7 days ago (`minimumReleaseAge`). Choose an older version instead of lowering the setting.

## Boundaries

- Ask before adding or upgrading dependencies.
- Ask before changing `.github/workflows/deploy.yml` or the firewall allowlist.
