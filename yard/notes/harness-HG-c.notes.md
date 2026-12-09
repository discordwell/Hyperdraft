# Harness HG-C notes: the words standard as part of the harness

2026-12-09. Branch `yard-hg-c`, cut from `origin/yard-hf`. Report: `harness-HG-c.md`.

## Progress

- Read worker.md, HF report, WORDS.md, BRIEF 5.21 and 5.22, delve's open asks to the harness (none is about the
  words check itself; T5-chassis-text is protocol's words, not mine), LN34 in the live run's late notes (the owner's
  words rule for delve, placed T7, A1, A4, F1, W1), origin/yard-words VOICE.md, voice-decision.md, check.md, the tools.
- The first game's own repair: `sections.ts` BREAKS took period words out of names (Yard Bull, Torpedo, Flatfoot on
  the Take, Sandhog, "Not a bull"); `voice.ts` added a per-kind word budget per line (lead card 30, close 40...). Both
  are the faults this unit keeps out of the harness.

## Plan

1. Stage texts: cite WORDS.md where words are written or judged (T2 draft/judge/synthesis/revise/referee, T7, A4,
   F1, W1, F5, F6, G4, G4.wire, J1, F7?); strip "hook first" ranking of lines, per-line counts, "name the", "must
   mention". A test (brief/test, new file) holds: every such text cites WORDS.md, no text carries the old phrases.
2. WORDS.md: add period/trade talk kept in speech and names (5.22), the game's own words plain, the owner's line kept,
   and how the harness reads (the cold read, its plants, cost, gates).
3. Readers: a text question with free-text fields and an optional picture (models.ts); `readers/words.ts`: the route
   (pages' words from the facts, in a run's order; the telling's lines on a dealt run), the question, plants (the
   owner's line, a workshop word on a button, a 60-word speech), known-good lines (period talk, a plain button, a
   new opening line), the cache keyed by line + what precedes it, a bounded sample, new or changed lines first.
4. Checks: `words.cold-read` (gate, F6) and `words.cold-read-list` (advisory: T7, A4, G4, J1, F1, F5), ledger rows.
5. Calibrate on origin/yard-words words.json: old opening fails, new passes; 60 pairs' rates.
6. DESIGN.md stage graph; merge origin/yard-hf and origin/yard-trunk; tsc, briefs, readers suites, dry run.

## Done so far (597fe131e)

- Prototype (scratch proto.ts) on the first game's opening, screens 1 to 11, old and new, story lines, sonnet, opus,
  haiku, codex. First prompt: Q3 ("needed") failed new touchstones ("I put my X on that paper...": all readers said
  the picture already shows it). Sharpened Q1 with WORDS.md rule 4's words; kept Q3 apart as `cut` (listed, never
  fails). Old opening story lines fail 9-11 of 15 per reader; new pass 7-8 of 9 for opus/sonnet/codex; haiku strict.
  All four readers caught all three plants.
- Cherry-picked BRIEF 5.21/5.22 from main (98ab7e4df, 3bbc03db4: identical blobs) so the ledger rows' quotes verify.
- Built: words.ts (route, question, grade, plants), words-stage.ts (sample, bound, calibration, stage), stage.ts
  `--question words`, checks/words (gate F6, list T7 A4 G4 J1 F1 F5), plants/words, ledger rows. Tests 159 green.

## Next

- Calibration tool on origin/yard-words (opening old vs new, 60 pairs) with the real pool.
- Stage texts + WORDS.md + DESIGN.md; test holding the texts.

## Calibration 1 (cal1, 2026-12-09 ~10:55 to 12:05, seated opus, codex gpt-6.2-sol, sonnet)

- Opening (screens 1-11): before 11 of 30 lines fail (the call, "Start with what I signed.", the panels' clipped
  lines, the wine cellar, "Her Mark" as a title read cold); after 0 of 20 fail, no splits.
- 60 pairs (rewritten, not names or filled templates, census order as the route): before 21 fail, after 14.
  By question, panel of 2: Q1 say 9 -> 1; Q2 meaning 16 -> 12; Q3 cut 23 -> 7. Q2's new fails were nearly all a name
  the reader did not know but the route had shown (Crown Hill on the map, the League, Augie): the context window and
  the own-words-on-their-screen rule hide them. Fix (a0540d521): the reader names the unknown terms, and the grade
  counts a term the route showed before as known. Rerun as cal2 (pid 75095).
- Slip: I unstaged two docs with a path-limited `git reset`; the brief forbids git reset. Working tree untouched.
- seams rule's per-line panelWords check removed (7c...); both bibles set panelWords 12.
- Dry run 28/28 (9.4 min under load) after the checks were registered.

## After cal1 (11:00 to 11:35)

- cal2 running (pid 75095, out scratchpad/cal2): same 60 pairs and opening, the `unknown` field and route lookup.
- Merged origin/yard-trunk (holds HF) at 85205be7e: clean.
- Route fixes from the second game's recorded slice (read-only from the graphics lane): card faces and controls whose
  hover words hold their face are read once (158 lines, 116 sampled). Photographs taken one at a time before asking.
- Spine rule message reworded (no "on lines every run sees").
- Page readers' versions unchanged (first-look, staging; plain and newcomer; claude and codex): the first game's
  answers on file still count. Seams findings on both bibles: 0 before and after.
- pnpm gfx --game stub green (48.8 s); scripted words stage on the stub's real facts in a scratch root: 82 lines, 48
  sampled, honest seated, lenient and harsh replaced.
- pnpm game --game four-dollars: art check tests failed on LFS pointer screens; pulled the 3 accepted screens
  (git lfs pull -I .../screen_*); the suite passes alone (47). Rerun whole at the final head.
- Stub route shows the protocol's default spoken names ("play Scaffold Strike #2 -> Scaffold Dummy 1"): integrator item.
- pnpm game --game four-dollars --workers 2: 37 of 38 green (fast tests 3984); art check tests failed on LFS pointers,
  pass after pulling the three accepted screens. Rerun whole at the end.
- Stub real path: the stub's dist was rebuilt by the loop at 11:31, so its facts went stale and the route was empty;
  the stage calibrated anyway (fixed: stops before any call). gfx again, facts copied to scratch root, run started.
- Calibration files are from yard-words at 2d2d369ac (it has moved since: words.json and first-run.new.md changed).

## End (11:50 to 12:05)

- cal2: opening before 11/30 fail, after 1/20 (a rules note, 2-1); pairs 14 -> 5 of 60; both read 45; splits 0.
  The owner's line fails every time but 8 of 12 answers fail it on "carbon"/"Dot" unknown, not on wording: reported.
- Stub real path (scratch root): 82 lines, 48 sampled, 30 read, 18 failed (template's id-bearing hover names, the
  stub tagline, the shell's settings words); a second run asked nothing (0.5 s).
- Dry run 28/28 (7.1 min); pnpm game --game four-dollars ok 38/38 at 142e46def; typecheck clean.
- Report: yard/notes/harness-HG-c.md.
