# pelagic: waiting

Play now: the text game, `pnpm yard play --game pelagic --text`; the screen comes with the slice (T7).

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-19T15:29:03.023Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 11.5 of 250 agent-hours planned; 7 model runs (not planned); most: T1 4.8 of 8.9, T6 4.1 of 8.9, T2 2.6 of 8.9, T0 0 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 47 rows; 38 taken, 9 placed, 0 open, 0 red.
Lanes: gameplay free, graphics held by T6, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Open, carried | Last notes line |
|---|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |  |
| T1 | done, passed | 1 | first |  |  |  |   before finishing: 35 rows, none new. |
| T2 | done, passed | 1 | first |  |  |  | - Next: the report at `run/results/T2/r1/p0/synthesis.md`, then the result. |
| T6 | running | 1 | first | 4.1 h (over 3 h) |  |  | - Report written: run/results/T6/r1/p0/synthesis.md. Late notes re-read before finishing: 47 rows, L |
| T3 | pending | 1 | first |  | needs T6 |  |  |
| T4 | pending | 1 | first |  | needs T3 |  |  |
| T5 | pending | 1 | first |  | needs T4 |  |  |
| T7 | pending | 1 | first |  | needs T4, T6 |  |  |
| T8 | pending | 1 | first |  | needs T7 |  |  |
| A1 | pending | 1 | first |  | needs T8, T5 |  |  |
| A2 | pending | 1 | first |  | needs A1 |  |  |
| A3 | pending | 1 | first |  | needs A2 |  |  |
| A4 | pending | 1 | first |  | needs A3 |  |  |
| A5 | pending | 1 | first |  | needs A4 |  |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |  |
| A7 | pending | 1 | first |  | needs A6 |  |  |
| G1 | pending | 1 | first |  | needs T8 |  |  |
| G2 | pending | 1 | first |  | needs G1, A1 |  |  |
| G3 | pending | 1 | first |  | needs G1, A4 |  |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |  |
| G5 | pending | 1 | first |  | needs A1 |  |  |
| W1 | pending | 1 | first |  | needs A4 |  |  |
| J1 | pending | 1 | first |  | needs A7, G4, G5, W1 |  |  |
| J2 | pending | 1 | first |  | needs J1 |  |  |
| F1 | pending | 1 | first |  | needs J2 |  |  |
| F2 | pending | 1 | first |  | needs F1 |  |  |
| F3 | pending | 1 | first |  | needs F2 |  |  |
| F4 | pending | 1 | first |  | needs F3 |  |  |
| F5 | pending | 1 | first |  | needs F3 |  |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |  |
| F7 | pending | 1 | first |  | needs F6 |  |  |
| F8 | pending | 1 | first |  | needs F7 |  |  |

## Measures running

- T6's job (round 1) (process 618827, since 2026-12-19T14:51:30.675Z; its log results/T6/r1/p1.job.log)
  no progress file yet

## Open asks: 14 to the harness, 0 a stage must close, 0 with no stage named, 0 to the owner

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- LN2013-holder (to harness, about yard/harness/ledger/rows.json): Row LN2013 ("A mechanic that many cards read has enough cards that start it, commons among them, so that a player offered a card that r
- LN2017-holder (to harness, about yard/harness/ledger/rows.json): Row LN2017 ("An effect that says it marks everything also marks what arrives after it.") waits on advisory check content.always-on-reac
- LN2018-holder (to harness, about yard/harness/ledger/rows.json): Row LN2018 ("A game's look is its own: it is compared with the looks of the other games before it is taken, and it does not come out li
- T1-titles-faces (to harness, about yard/tools/research/titles.py): titles.py fill --of --take table keeps a two-faced name as one title: Scryfall's checklist view of Magic: The Gathering's cards (the 
- T1-yard-looks (to harness, about yard/tools/research/refs.py): LN2025 asks T1 to measure the deep-sea references for hue spread beside the looks of the yard's other games, and LN2034 asks T6 to compar
- T1-titles-from (to harness, about yard/tools/research/titles.py): titles.py fill reads a page's own title from every <title> element, an inline SVG's included, so each of Scryfall's checklist pages re
- T1-titles-items-scope (to harness, about yard/tools/research/titles.py): titles.py fill --of reads more than a catalogue's names and loses some. With --take items, an item holding a nested list loses 
- T1-refs-originals (to harness, about yard/tools/research/refs.py): refs.py fetches a Wikimedia Commons file 1920 px wide or narrower as its original file (Fetcher.picture_url takes info['url'] unless 
- T1-tags-tail-clause (to harness, about yard/tools/research/readers.py): tags.py's tail rule (readers.py untagged_tail) reads a block's text after its last tag as a tail only when it opens with a capit
- T1-loop-slow (to harness, about yard/harness/targets.ts): pelagic's T1 end carried as slow, not a fault of the stage's: pnpm game green in 578 s at d95bbd549c37, past its budget of 120 s, with 5.9 s m
- T2-loop-slow (to harness, about yard/harness/targets.ts): pelagic's T2 end carried as slow, not a fault of the stage's: pnpm game green in 571.7 s at 0f2407a481ba, past its budget of 127.2 s (120 s, s
- T6-codex-browser (to harness, about yard/loops/picture-diff.ts): LN2037 has Codex build a look in three.js and render it through headless Chromium, but Codex's workspace-write sandbox cannot start Chr
- T6-heat-word (to harness, about yard/packages/shell/gfx/facts.ts): The shell's frame reader calls any text at rest on a fight page that holds the word 'heat' a clock: yard/packages/shell/gfx/facts.ts 
- T6-codex-sandbox-setting (to harness, about yard/loops/picture-diff.ts): An answer to the open ask T6-codex-browser, to write into the guide for running Codex (LN2036, LN2037): headless Chromium with 
