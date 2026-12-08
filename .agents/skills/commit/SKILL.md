---
name: commit
description: "Commit ValSpot changes following the project git rules: conventional commit format, correct branch prefix, safety scrub for secrets and local files, and the dev -> main merge flow. Use when the user asks to commit, push, create a branch, or merge work."
---

# Commit Skill

## Use When

The user asks to commit, stage, push, branch, or merge — including phrasings like "commit this", "push my changes", "save this work", "/commit".

## Arguments

`/commit [free text]` — optional hints. Interpret them as:

- A scope or subject hint: `"/commit lineup card hover"` -> use as the commit subject basis.
- `no merge` / `--no-merge`: commit and push the working branch only; skip the dev and main merges.
- `dev only`: merge to dev, stop before main.
- A branch name: use that branch instead of deriving one.

If no arguments are given, derive everything from the diff.

## Repository Layout

ValSpot is a single repository (Next.js + TypeScript). There are no submodules, so every commit happens in the repo root.

## Commit Message Format

```
<type>(<scope>): <short description>
```

- Subject in lowercase, imperative, no trailing period, aim for <= 72 chars.
- `<scope>` is the touched area: `setup`, `deps`, `layout`, `agents`, `maps`, `lineups`, `filters`, `search`, `ui`, `docs`, etc.

Allowed types — exactly these, nothing else:

| type | use for |
| --- | --- |
| `feat` | new feature |
| `fix` | bug fix |
| `chore` | setup, config, dependencies |
| `style` | CSS/styling only, no behavior change |
| `refactor` | code restructure, no behavior change |
| `docs` | documentation |

Examples:

- `chore(setup): init Next.js project with shadcn and tailwind`
- `feat(lineups): add lineup detail page with stand and aim screenshots`
- `fix(filters): fix map filter not resetting when agent changes`
- `style(agents): update agent card hover state to use accent token`

When the session's attribution guidance specifies a trailer (for example a `Co-Authored-By:` line), end the commit message body with it.

## Branch Rules

- `main` — production only. **Never commit or push directly to main** (the one exception is the repository's initial commit).
- `dev` — integration branch; everything merges here first. If `dev` does not exist yet, create it from `main` and push it before starting work branches.
- `<type>/<slug>` — work branches, always cut from `dev`.

The branch prefix must match the commit type inside it: `feat/*` holds `feat` commits, `fix/*` holds `fix` commits, and so on. If a change set mixes types, split it into separate commits and, when the types are genuinely unrelated, separate branches.

## Workflow

### 1. Survey

```
git status --short
git diff --stat
git diff --cached --stat
git branch --show-current
```

Read the actual diffs before writing a message — never infer a subject from filenames alone. Group the changes into one commit per coherent unit of work.

### 2. Safety scrub (run before every commit)

These must never be committed:

- `.claude/settings.local.json`
- anything under `.vscode/`
- anything under `.idea/`
- anything under `.planning/`
- log files (`*.log`, log directories)
- `.env` files, keys, certs, dumps
- `node_modules/`, `.next/`, build output

Procedure:

```
git status --short
git restore --staged .claude/settings.local.json .vscode .idea .planning
git status --short
```

`git restore --staged` errors on paths that were never staged — that is fine, run the paths individually or ignore the error. Confirm the second `git status --short` is clean of forbidden paths before committing. If one of these paths is already tracked from an earlier commit, stop and tell the user rather than silently rewriting history.

### 3. Choose the branch

Check the current branch.

- On `main`: stop. Do not commit. Move to a proper branch first:
  ```
  git checkout dev
  git pull origin dev
  git checkout -b <type>/<slug>
  ```
- On `dev`: acceptable for in-progress integration work, but prefer a `<type>/<slug>` branch so the work is easy to review and merge.
- On a `<type>/<slug>` branch: verify the prefix matches the commit type you are about to use. If it does not, create the correct branch instead of forcing a mismatched type.

Slug: short, kebab-case, describes the work (`feat/lineup-filters`, `fix/map-image-aspect-ratio`).

### 4. Pull first

If a remote exists, sync with `dev` before committing to avoid conflicts:

```
git pull origin dev
```

Resolve any conflicts before staging. If the pull produces conflicts you cannot resolve unambiguously, stop and report them. If no remote is configured yet, skip this step and say so.

### 5. Commit

1. Safety scrub (step 2).
2. Stage the intended paths explicitly — prefer `git add <path>` over `git add -A`.
3. Commit with the conventional message.

### 6. Push

```
git push origin <branch>
```

Use `-u` on the first push of a new branch. Never force-push a shared branch (`dev`, `main`) — and never force-push at all without the user asking. If no remote is configured, stop after committing and tell the user.

### 7. Merge

Unless the user said not to merge:

```
git checkout dev
git pull origin dev
git merge <type>/<slug>
git push origin dev
```

Then, only when dev is stable and tested and the user has not opted out:

```
git checkout main
git merge dev
git push origin main
```

`main` receives merges from `dev` only — never a direct commit, never a merge from a work branch. If the user said "no merge" or "dev only", stop at the matching point and say what was left unmerged.

## Quality Gate — verify before reporting done

1. No commit landed directly on `main` (other than the initial commit).
2. Branch prefix matches every commit type inside it.
3. `.claude/settings.local.json`, `.vscode/`, `.idea/`, `.planning/`, logs, build output, and secrets are absent from every commit.
4. Commit subjects use an allowed type, a real scope, and describe the change accurately.
5. `git pull origin dev` ran before committing (when a remote exists).
6. `git status --short` is clean (or holds only intentionally unstaged work — say which).

## Reporting

Report: branch, commit SHA and subject, push target, and merge state. Name anything deliberately left uncommitted and why. If a step was skipped or failed, say so plainly with the git output.
