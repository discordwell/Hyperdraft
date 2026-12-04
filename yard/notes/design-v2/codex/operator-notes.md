# Operator notes: the Codex encounter-screen design (design v2)

The operator (a Claude session) writes the brief, runs Codex, and reports what
it chose. The operator does not design and does not edit Codex's design.

- 2026-12-03 21:20 local. Read the inputs the brief points at: BRIEF 1.4, 5,
  5.1 to 5.4, `yard/notes/act1-rulings.md`, `yard/README.md`, skin B's
  palette, the art manifest, and `B-encounter-1440x900.png`. The text game
  still prints "Heat on turn 5" and "Drunk 0 (free to 2, cap 4), Spend
  limit 2", which 5.3 and 5.4 retire; the brief says the rulings win.
- Model: pstack's `models.json` `codex` block names `gpt-6.2-sol` as default
  and worker, which matches the task and the parent's override
  (`gpt-6.2-astra -> gpt-6.2-sol @xhigh`). Codex CLI 0.170.0.
- Playwright inside Codex's sandbox does not work. Tested with
  `codex sandbox -c sandbox_mode="workspace-write" -- node shot.mjs`:
  Chromium dies with `bootstrap_check_in org.chromium.Chromium.MachPortRendezvousServer: Permission denied (1100)`;
  Firefox and WebKit die too. Chose not to widen Codex to
  `danger-full-access` (other agents share this worktree). Instead wrote
  `shoot-service.mjs`: it runs outside the sandbox, picks up request files
  Codex writes into `shoot/`, renders only HTML from Codex's two folders,
  writes only there, blocks every non-file request, and can dump visible text
  nodes for the word count. Smoke test from inside the sandbox: request
  written, picture rendered in 620 ms with the finished art and League Gothic
  from the local fontsource copy, a remote URL blocked and reported, the text
  dump correct. Smoke files removed.
- `pnpm play` runs inside the sandbox (checked).
- `run-codex.sh` is the earlier one pointed at this folder, with
  `features.image_generation=false` added: the mocks are to use the finished
  art and code-drawn symbols.
- Wrote `brief.md`: the reading list from the operator's own task, BRIEF
  5.4's owner words in full, the task word for word under key "codex", how to
  use the shoot service, and the run's rules (no reading other files in
  `yard/notes/design-v2/` or `art-runs/yard-noir/review/ui-v2/`, no git
  writes, write only its own outputs, 90 minutes with a first pass by 40).
- 2026-12-03 21:27 local. Shoot service up (pid 61235). Run 1 started:
  thread `01a23f17-cbcc-7602-9df6-7c95e0d3404e`, limit 5400 s, prompt =
  one line plus the brief. First commands read BRIEF, the rulings, the
  mechanics, skin B, the client README and e2e specs, and played the text
  game. No command touched another designer's folder.
- 2026-12-03 21:48 local. Run 1 ended on its own after 1,246 s (exit 0),
  well inside the limit: 55 commands, 5.69 M input tokens (5.49 M cached),
  55 k output (12.7 k reasoning). The shoot service handled 97 requests, no
  errors; stopped at 21:49.
- Codex counted today's screen by running the built client itself: scratch
  pages load `yard/packages/client/dist` over `file://` with the e2e hooks
  (`window.__yard.load`) and mark `.enc-text` as card rules, so the five
  states are replayed, not read off the PNGs. It rendered its own versions of
  all five moments (`scratch/restyle-*`) to count its design, and a second
  "mask" render of each mock to measure hue on interface pixels only.
- Deliverables: `ui-codex.md` (212 lines, 8,360 words) and in
  `art-runs/yard-noir/review/ui-v2/codex/` the four mocks with their HTML
  (`turn1`, `elite-three`, `bystander-arrival`, `encounter-comparison`) plus
  `encounter-side-by-side.png`. Everything the task lists is in the file:
  decisions with what each replaces, the word table (812 to 279 at 1440, the
  1024 counts too), where each of today's texts went, 58 symbols with
  drawing brief and tooltip, the engine's missing inputs, 1024 and
  touch/keyboard, the hue measurement. No follow-up sent.
- Audit: no command opened, listed or searched another file under
  `yard/notes/design-v2/` or `art-runs/yard-noir/review/ui-v2/`. `git status`
  outside those two folders is clean. No git commands. Writes went through
  the shell into its own folders only.
- Looked at the four mocks, the side by side and `scratch/restyle-big-sal`.
  Notes for the report: the intent-with-debuff ("3 | Exposed +2") is pictured
  only in the scratch Big Sal frame, not in a delivered mock; no mock shows a
  drink bill; the status chips are small and the Exposed glyph is hard to
  read at 1440; the Peacoat mock stands in `bg.district.flats` because
  `bg.case.twelve_dollars_and_a_watch.webp` is in the manifest but not in
  `final/B` (checked); the landlady has no portrait (Codex: "owed"). The
  design document itself is dense prose; some sentences are hard to parse.
- Kept: `run-1.transcript.jsonl`, `run-1.transcript.md` (digest),
  `run-1.last-message.md`, `run-1.stderr.log`, `shoot/` (requests, results,
  service log) and `scratch/` (26 MB; the design links to it for the other
  four counted frames and the 1024 captures).
