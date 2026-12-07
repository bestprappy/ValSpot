---
name: commit
description: "Commit Navio changes following the project git rules: conventional commit format, correct branch prefix, submodule-first commit order (services -> server -> root), forbidden-path safety scrub, and the dev -> main merge flow. Use when the user asks to commit, push, create a branch, or merge work."
---

# Commit Skill

Authoritative rules live in `.claude/rules/git-commit.md`. This skill is the executable procedure for them. If the two ever disagree, the rules file wins.

## Use When

The user asks to commit, stage, push, branch, or merge — including phrasings like "commit this", "push my changes", "save this work", "/commit".

## Arguments

`/commit [free text]` — optional hints. Interpret them as:

- A scope or subject hint: `"/commit sidebar active color"` -> use as the commit subject basis.
- `no merge` / `--no-merge`: commit and push the working branch only; skip the dev and main merges.
- `dev only`: merge to dev, stop before main.
- A branch name: use that branch instead of deriving one.

If no arguments are given, derive everything from the diff.

## Repository Layout

Navio is a nested submodule tree. Commit order is always innermost first:

```
Navio/ (root, github.com/bestprappy/Navio)
├── client/                            -> Navio-Client
└── server/                            -> Navio-Server
    ├── user-management-service/       -> User-Management-Service
    ├── trip-planning-service/         -> Trip-Planning-Service
    ├── mobility-and-ev-service/       -> Mobility-and-EV-Service
    └── community-service/             -> Community-Service
```

Commit order: `server/<service>` -> `server` -> root. And `client` -> root.

Never commit the root repo before a changed child is committed and pushed — the root would record a stale or unreachable submodule SHA.

## Commit Message Format

```
<type>(<scope>): <short description>
```

- Subject in lowercase, imperative, no trailing period, aim for <= 72 chars.
- `<scope>` is the touched area: `setup`, `deps`, `layout`, `form`, `sidebar`, `auth`, `deploy`, `garage`, `planner`, a service name, etc.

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
- `feat(form): add multi-step project registration form`
- `fix(form): fix step 2 validation not triggering on next`
- `style(sidebar): update sidebar active color to match MODACT orange`

When the session's attribution guidance specifies a trailer (for example a `Co-Authored-By:` line), end the commit message body with it.

## Branch Rules

- `main` — production only. **Never commit or push directly to main.**
- `dev` — integration branch; everything merges here first.
- `<type>/<slug>` — work branches, always cut from `dev`.

The branch prefix must match the commit type inside it: `feat/*` holds `feat` commits, `fix/*` holds `fix` commits, and so on. If a change set mixes types, split it into separate commits and, when the types are genuinely unrelated, separate branches.

## Workflow

### 1. Survey

Run in the root and in every submodule that reports changes:

```
git status --short
git diff --stat
git diff --cached --stat
git branch --show-current
```

Read the actual diffs before writing a message — never infer a subject from filenames alone. Group the changes into one commit per coherent unit of work.

### 2. Safety scrub (run before every commit, in every repo)

These must never be committed:

- `CLAUDE.md`
- anything under `.claude/`
- anything under `.vscode/`
- anything under `.idea/`
- anything under `.planning/`
- log files (`*.log`, log directories)
- `.env` files, keys, certs, dumps

Procedure:

```
git status --short
git restore --staged CLAUDE.md .claude .vscode .idea .planning
git status --short
```

`git restore --staged` errors on paths that were never staged — that is fine, run the paths individually or ignore the error. Confirm the second `git status --short` is clean of forbidden paths before committing. If one of these paths is already tracked from an earlier commit, stop and tell the user rather than silently rewriting history.

### 3. Choose the branch

Check the current branch in the repo you are about to commit.

- On `main`: stop. Do not commit. Move to a proper branch first:
  ```
  git checkout dev
  git pull origin dev
  git checkout -b <type>/<slug>
  ```
- On `dev`: acceptable for in-progress integration work, but prefer a `<type>/<slug>` branch so the work is easy to review and merge.
- On a `<type>/<slug>` branch: verify the prefix matches the commit type you are about to use. If it does not, create the correct branch instead of forcing a mismatched type.

Slug: short, kebab-case, describes the work (`feat/registration-form`, `fix/nginx-auth-callback-buffers`).

### 4. Pull first

Before committing, always sync with `dev` to avoid conflicts:

```
git pull origin dev
```

Resolve any conflicts before staging. If the pull produces conflicts you cannot resolve unambiguously, stop and report them.

### 5. Commit, innermost repo first

For each changed submodule, deepest first:

1. `cd` into it (or use `git -C <path>`).
2. Safety scrub (step 2).
3. Stage the intended paths explicitly — prefer `git add <path>` over `git add -A`.
4. Commit with the conventional message.
5. `git push origin <branch>` — the parent needs a reachable SHA.

Then in the parent: `git status --short` should now show the submodule pointer moved. Stage the submodule path itself (`git add client`, `git add server/community-service`) and commit. A pointer-only bump is usually `chore(submodule): bump <name> to <subject>`; if the parent also has its own source changes, commit those separately with their own type.

Repeat outward until the root repo is committed.

### 6. Push

```
git push origin <branch>
```

Use `-u` on the first push of a new branch. Never force-push a shared branch (`dev`, `main`) — and never force-push at all without the user asking.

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

1. No commit landed directly on `main`.
2. Branch prefix matches every commit type inside it.
3. `CLAUDE.md`, `.claude/`, `.vscode/`, `.idea/`, `.planning/`, logs, and secrets are absent from every commit.
4. Every changed submodule was committed and pushed before its parent.
5. The root repo records the new submodule SHAs, and those SHAs exist on their remotes.
6. Commit subjects use an allowed type, a real scope, and describe the change accurately.
7. `git pull origin dev` ran before committing.
8. `git status --short` is clean (or holds only intentionally unstaged work — say which).

## Reporting

Report, per repository: branch, commit SHA and subject, push target, and merge state. Name anything deliberately left uncommitted and why. If a step was skipped or failed, say so plainly with the git output.
