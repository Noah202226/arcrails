---
name: arcrails-git-push
description: >-
  Guided Git commit and push workflow for ArcRails. Use when the user asks to
  commit, push to GitHub, release changes to origin/main, or save work to git.
  Inspects all changes, runs the pre-push build gate, proposes a commit message
  for explicit user approval, and only then stages, commits, and pushes.
---

# ArcRails Git Commit & Push Workflow

Follow this exact sequence whenever the user asks to commit or push changes to GitHub. Never stage, commit, or push without explicit user approval of the commit message.

## 1. Inspect Changes & Check Secrets Hygiene

Run a read-only inspection first:

```powershell
git status -uall --short --branch
git diff --stat
```

- Review tracked diffs (`git diff` when needed) and list all untracked files so your suggested commit messages accurately reflect every change.
- If the working tree is clean and there are no unpushed commits (`ahead 0`), report that nothing needs to be committed or pushed and stop.
- **Secrets check:** Verify no sensitive files (`.env.local`, `.pem`, admin keys, deployment tokens, or database backup ZIPs containing sensitive data) are untracked or staged. If any sensitive file appears, stop immediately and alert the user before continuing.
- Confirm the current branch and remote (`origin` → `https://github.com/Noah202226/arcrails.git`).

## 2. Prompt with Interactive Modal (`ask_question`) & Wait for Confirmation

Summarize the target (`<current-branch> -> origin/<current-branch>`), secrets check, and grouped file list in a brief message, then call the **`ask_question`** tool (interactive choice modal) with:

1. **Commit message selection** (`is_multi_select: false`):
   - Provide **2–3 concise Conventional Commit message options** (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, <= 72 chars), placing the recommended message first prefixed with `(Recommended)`.
   - The modal automatically includes an **"Other"** input so the user can type a custom commit message if preferred.
2. **Action confirmation** (`is_multi_select: false`):
   - `(Recommended) Run pre-push build, commit, and push to origin/<branch>`
   - `Commit and push without build (docs/skills-only or offline)`
   - `Cancel (do not commit or push)`

**STOP here.** Do not run `verify.cmd --build`, `git add`, `git commit`, or `git push` until the user responds to the modal.

## 3. Run Pre-Push Build Gate, Stage, Commit & Push (After Confirmation)

- If the user chose **Cancel**, stop cleanly without touching Git.
- If the user chose **Run pre-push build, commit, and push**:
  1. Per ArcRails's two-tier verification workflow ([`context/workflows.md`](../../../context/workflows.md)), run **only** the production build (do not redundantly re-run `typecheck` and `lint` if they already passed during development):
     ```powershell
     .\.agents\skills\arcrails-feature-workflow\scripts\verify.cmd --build
     ```
  2. If `build` fails due to code, TypeScript, or Next.js errors, **stop** immediately (do not commit or push) and report the error.
  3. If `build` fails solely because `fonts.googleapis.com` is unreachable (offline / proxy) and only documentation/skill files changed, stop and ask via `ask_question` whether to still commit & push without build or cancel.
- Once the build gate passes (or the user explicitly selected docs-only/offline skip), execute in PowerShell checking `$LASTEXITCODE` between steps:

```powershell
git add -A
if ($LASTEXITCODE -eq 0) { git commit -m "<approved commit message>" }
if ($LASTEXITCODE -eq 0) { git push origin <current-branch> }
```

*(Strip any leading `(Recommended) ` prefix from the selected option before passing it to `git commit -m`! If the working tree is clean and there are only already-committed local commits ahead of `origin/<branch>`, skip `git add -A` and `git commit` after confirming and run `git push origin <current-branch>`.)*

## 4. Report Result & Safety Guardrails

- Report the created commit SHA, branch, and remote push confirmation.
- **TLS / Schannel error (`SEC_E_UNTRUSTED_ROOT`):** Report the exact error and remind the user of `git config --global http.sslBackend openssl`. **Never** set `http.sslVerify false`.
- **Non-fast-forward rejection (remote ahead):** Stop and inform the user before pulling or rebasing.
- **Never** run `git push --force` / `--force-with-lease` on `main`, and never amend already-pushed commits unless explicitly instructed by the user.
