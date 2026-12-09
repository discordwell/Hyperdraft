# HD: the model readers, running notes

Branch `yard-hd`, worktree `yard-hd`. My part: the model readers for `screen.first-look` (pictures, a model reader
pool, cost and time, calibration on pictures, the stage texts). The other builder here owns `harness/checks` (the new
wiring check, the jobs' checks), `loops/full.ts` and the dry run.

## 2026-12-08

- Read worker.md, the HC notes and the HC check. The gap: `harness/readers/stage.ts` hands a reader `picture: null`,
  the pool is scripted, and in a lane the stage exits 2 ("no model reader is set"), so `screen.first-look` is
  `untrusted` on every game.
- No `loops/.cache` in this worktree yet: no facts, no frames.
- Tried the tools by hand: `claude -p --input-format stream-json` takes the picture as a base64 image block and
  `--json-schema` returns `structured_output` (haiku 1.8 s wall, 671 tokens on a small picture); `codex exec
  --image=<file> --output-schema` answers in 5 s with about 16.6k tokens in (its own system prompt). `-i <file>` eats
  the prompt as a second image: use `--image=`.
- Built: `types.ts` (a model reader is handed a `Picture` and the question's `Words`, nothing else; a scripted reader
  reads facts), `models.ts` (claude and codex readers, the pool, a time limit a call, one retry on "retry after",
  at most 4 at once), `pictures.ts` (the camera), `calibrate.ts` (a plant graded by the one field it breaks),
  `stage.ts` (the bill, waves of calibration, pages), the cache moved to `games/<game>/readers/`, and the check counts
  a scripted calibration only on a plant.
- Known-good frames: the reference game is the stub (the harness's template on the shell, built in 2.4 s from any
  lane). The first game's frames were the facts-only set's; drawing them needs the first game's client build and a
  frames record (sims), which a delve lane would have to make each run, and their ids drift with the engine.
- First stub run: only opus trusted. Two faults of mine: the tray was 97% opaque (the cards showed through; readers
  said "seen", fairly), and the protocol's fast photograph (`loops/facts.ts photograph`) came back 87 px short on most
  pages (the DONE button cut off; sonnet and haiku then said "play"). Now `page.screenshot()` as the frames pass does,
  and an opaque tray. Second run: opus, codex, sonnet seated, 15 page calls, ok in about a minute.
  `yard check --check screen.first-look --game stub`: pass, examined 90 (it was untrusted, 0 readers).
- Open: the facts step's contrast reads that short photograph too (loops/facts.ts): not mine; to report.
