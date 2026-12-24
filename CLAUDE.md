# HYPERDRAFT

Card games people play in a browser, made with coding models. Two halves, each with rules of its own:

- **The card games** (`src/`, `frontend/`, `tests/`): an event-driven rules engine in Python, its AI players and its client. Rules: `src/CLAUDE.md`.
  Read it before you work in `frontend/` or `tests/` too.
- **The roguelikes** (`yard/`, `docs/yard/`): deckbuilders in TypeScript. How one is made: `docs/yard/HOW.md`; the owner's words:
  `docs/yard/HIS-WORDS.md`. Their branch is `yard-trunk`; `main` is behind it.

> Brand mark, pitch, audience, and design philosophy live in
> [`docs/design/brand.md`](docs/design/brand.md). Read that before
> writing user-visible copy.

## Claude Preferences

- When spawning >5 agents in a single command, ask user if they want to use `model: "sonnet"` instead of opus to reduce cost/latency.
- When following a skill and a turn uncovers bugs, gaps, or errors, instead of moving on to the next step first fix those bugs then move on.

## Concurrent worktree safety

This repo runs many parallel worktree-agents under `/semaphore`. The parent session does `git reset --hard HEAD` after merge waves, which silently wipes uncommitted work in the **main checkout** (not in agent worktrees).

Two safety nets are wired up:

- `scripts/safety/wip_autobackup.sh` — background daemon that snapshots tracked + untracked changes to `refs/wip/auto/<branch>/<ts>` every 60 s. Auto-started by the `SessionStart` hook in `.claude/settings.json` (singleton per repo).
- `scripts/safety/git-reset-guarded.sh` — opt-in safer reset that snapshots to `refs/wip/manual/<branch>/<ts>` before running `git reset --hard`. Use this in any script / parent workflow that does a discretionary hard-reset.

Recovery after a suspected reset wipe: `git for-each-ref refs/wip/ --sort=-creatordate | head` then `git checkout <ref> -- .`. Full details in `docs/safety/git_reset_defense.md`.

## Worktree sparse-checkout (disk space)

Tracked binary art (`assets/card_art/`, `frontend/public/scp-art/`) is ~2.7GB. Each worktree materializes its own copy, so 18 concurrent worktrees costs ~50GB of disk.

**If you start work inside a `.claude/worktrees/agent-*/` directory, run this before any task work:**

```bash
git sparse-checkout init --cone
git sparse-checkout set src tests frontend/src frontend/public/sounds scripts docs data prompts art-runs codex-pokemon-strategy
```

This drops the worktree from ~2.9GB to ~150MB. Skip only if your task explicitly involves card art or SCP art — in that case re-include with `git sparse-checkout add assets/card_art` (or `frontend/public/scp-art`).

If `git status` shows files missing that you need, the include list above is incomplete for your task — add the dir and continue.

## Card art via Git LFS

Tracked binary art (`assets/card_art/**`, `frontend/public/scp-art/**`) lives in **Git LFS on Cloudflare R2**, fronted by a small giftless server on Fly.io (`infra/giftless/`). The `.git` pack holds pointer files; the actual PNGs are fetched from R2 at clone time. Anonymous reads, JWT-gated writes.

**Fresh clone**: one-time `git lfs install` per machine, then `git clone …` smudges art automatically — no auth required for reads.

**Pushing new art** (rare; most changes touch only code): mint a fresh 2 h JWT with

```bash
./infra/giftless/scripts/issue-token.sh --install discordwell/Hyperdraft
```

Re-run whenever a token expires. The script installs credentials at both URL and host scope, so subsequent `git push` / `git lfs pull` Just Work.

**Symptom → cause**:
- Working-tree art files look like ~130 B of `version https://git-lfs…` text → run `git lfs pull` here.
- `git lfs pull` or `clone` spins forever and trace shows repeated `HTTP 401` against `hyperdraft-lfs.fly.dev` → cached JWT is expired; re-run `issue-token.sh --install`. An expired credential traps git-lfs in a tight `credential fill` → 401 → `credential reject` loop instead of falling through to anon reads.

Full ops + cost model + failure modes: `infra/giftless/README.md`. One-time migration record: `docs/safety/lfs_migration_runbook.md`.
