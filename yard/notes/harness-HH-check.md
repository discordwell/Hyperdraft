# Harness HH, the independent check

2026-12-09. Branch `yard-hh-a`, checked and merged by me. I built none of HH-A's or HH-B's work. I merged
`origin/yard-hh-b` (`b1581122b`, which already held the trunk `0820ff2a4`) into `yard-hh-a` (`96f5584c6`) with no
conflict and no file touched by both, made the lines each builder left for the checker, and fixed four small defects,
each with its test. Running notes: `hh-check.notes.md`. Scratch, in the session's scratchpad (`hh/`): `lane/` (the
live graphics lane as it stood at 22:36 UTC, T7 r4 mid-round, committed as a checkpoint on a local branch
`hhcheck/lane-scratch`, with this branch merged; removed at the end with its branch, and made again the same way),
`runs/delve/` (a copy of the live run folder), `base/` (an archive of the trunk `0820ff2a4` with its own install), and
the tools named below (`hh/tools/`). The live run and lane were only read.

## For the maintainer

**Asks answered, on the real path.** All eleven open to the harness. Each was broken by me in a real browser or in its
unit, and each break was caught (part 5): `T7-intro-keys`, `T7-tip-nested`, `T7-cover-wrapper`, `T7-keyline-walk`,
`T7-drag-resize`, `T7-off-pace`. `T7-card-text-fill` is in effect on the slice (part 1) and its spec passes.
`T7-shell-words`, `T7-undo-said` and `T7-presence-walk` I took on HH-B's tests and browser runs, not broken by me.
`T5-chassis-text` is answered except the one-line end screen, which waits on delve's own ending panels; the story line
HH-B left for the checker is built, and its default no longer carries the first game's "case" (finding 4).

**Not answered.** None of the eleven. Left open by this unit, as `harness-HH.md` lists: the first game's and delve's
voice pages (lanes' files), the asks rule's reading of words (finding 2), and a build id that changes with every commit.

**What T7's gate will do when it is next run on the live lane**, once this branch is on the trunk. Shown on a copy of
the lane as it stood, with this branch merged as the gate would take the trunk (part 1):

1. It builds delve's client from the lane's tree, says the frame facts and the resize sweep are not this tree's (walker
   `5ff0a7448fd2`, now `1b22157e7936`), makes them again (about 2.5 minutes), and says so in `gate.log`.
2. Every gate passes on 250 pages: `screen.truth` now holds 565 figures and 485 controls to the state.
3. The band `art.screens` is out on 13 of 20 composed screens, delve's own (its screens under
   `art-runs/yard-delve/final/print/screens/`). The stage goes to a band round, r5, unless round 4's fixer leaves
   defects of the lane's own open: those go round first. An item that waits on one of the eleven asks goes round too
   once the session closes them, since the stage can act on it.
4. `words.cold-read-list` (advisory) reads nothing: delve has run no reader stage.
5. When the stage ends, `pnpm gfx --game delve` runs delve's client tests, and two of them fail
   (`games/delve/client/test/beats.test.tsx`): they pin the old OFF pace, which the maintainer's ruling changed. HH-B's
   three lines in `harness-HH.md` mend them. Until delve's lane takes them, the end refuses and opens a fix round.

If the records cannot be made (a port taken, a browser that will not start), the gate reads "nothing examined", holds
T7 at its gate and halts the run with `pnpm yard advance --game delve --regate T7 --why "<what mended the records>"`,
with no fix round.

**The first game** reads and plays as before (part 6).

## Findings, worst first

1. **The gate failed the merged slice on a word the player never sees** (worst 3; harness, `packages/shell/gfx/facts.ts`;
   fixed, `852a4b03b`). With this branch merged, T7's gate failed `screen.text-contrast`: a "1" at 1:1 on `fight-deck`
   at 1440 and 2560. HH-B's card text, now 16 px and centred, puts the deck drawer's last row of card words half under
   the drawer's scrolling edge (the photograph shows the drawer scrolls). The walker read the run's contrast over its
   whole box, most of it the drawer's frame in the run's own ink. In the lane's own facts before HH, the same row stood
   at y 838, unclipped, at 10.42. Now a run is read on its part in view. Plant `gfx/input/contrast.spec.ts`: 1 on the
   old code, above the floor after. With the fix, every gate passes. The stub's facts step still shows 24 of 24 plants,
   the three faint-words plants among them.
2. **The asks rule misreads the fixers' own forms both ways** (worst 2; harness, `state.ts waitsOf`; not fixed). On a
   made-up run folder of ten items copied word for word from the T7 fixers' `fixer.md` "Open" lists, with every T7 ask
   open as at their gates (`tools/asks-rule.ts`): seven wait, rightly. Two that join two waiting defects with ";" go
   round ("A dark double during a walk; Continue after a loss: `T7-keyline-walk`, `T7-title-pages`."): a round spent
   on nothing. One that lists the stage's own small defects in sentences beside two asks waits ("Small things: a told
   wolf that shies ... OFF's pace (`T7-off-pace`). ..."), and so does my own defect that names an ask in passing in
   one sentence ("Delve's fire still holds 200 ms at OFF in `games/delve/client/beats.tsx`, ... (the shell's part was
   `T7-off-pace`)."): the stage would end with its own defect listed. The item naming an ask never filed ("waiting on
   ask T7-lantern-front") opens a fix round, rightly. HH-A names the limit. The structure that closes it: `ask`
   required in the result's items, and an item waits only on what its `ask` lists.
3. **"YARD BULL" on a button passed the rule beside an enemy named Yard Bull** (worst 2; harness, `readers/words.ts
   pageLines`; fixed, `9a69b38dc`). A page's control whose label is one of the game's names was read as that name, so
   the rule for the game's own words skipped it. The plant and the calibration case lay the button by hand as the
   game's own words, so neither could see it. Now a button or link is the game's own words. Test: a recorded page with
   a "YARD BULL" button and a "Yard Bull" plate (`readers/test/words.test.ts`), which fails on the old code. Delve's
   recorded controls carry no name label, so its route does not move.
4. **The chassis said "when the first case closes" for every game that does not say** (worst 2; harness,
   `packages/core/src/text/words.ts`; fixed, `ece528c25`). HH-B made `Words.storyStarts` default to the first game's
   words, so a new game's `story` would say "case". Absent, it now says "No story yet."; the first game states its own,
   and its line is held unchanged by `packages/players/test/cli.test.ts`. HH-B's other new words (HP, every foe
   numbered, a note once a status stands) default to the first game's behaviour; they name no game, and the contract's
   fixture pins them (HH-B's line 2).
5. **A voice page that lists a word the game's own buttons use fails those buttons** (worst 1; text, T2.synthesis and
   WORDS.md "A game's voice"; not changed). A label that is only a listed word fails by rule. A mining game that lists
   "seam" as a trade word fails a button that says "SEAM". Neither text says to keep such words off the list. The first
   game's own words hold none of its calibrated list (944 lines checked; the one hit is a code string the census caught).

## 1. The gate, on the real path

The copy: the live lane at `8052d0be5` with T7 r4's uncommitted work (13 files under `games/delve/client`), its
records (facts of walker `5ff0a7448fd2`, build `28ddce25fe3c`; sweep of build `676118327f52`), its art and docs,
committed as a checkpoint, and this branch merged with no conflict. Its own `pnpm install --offline`.

| Run | What it read and did | Result |
|---|---|---|
| `yard check --stage T7` (no `--record`: as the records stood) | every screen gate and the sweep: "nothing examined: the facts were read by walker 5ff0a7448fd2, the facts module is now d1d41d936ffe" | `afterGate` on the copied live state: T7 held "the records", the run halted with the `--regate` line, no round |
| `--record`, at `9a69b38dc` merged (what `gateInLane` runs) | built `6a116fe23eb8`; facts and sweep "not this tree's ... the gate makes them again"; made again in 59.5 s and 79.8 s; 2 min 22 s in all | 250 pages; `screen.text-contrast` red (finding 1); `afterGate`: fix round r5 |
| `--record`, at `852a4b03b` merged | built `c5bea8265487`; facts 68.0 s, sweep made again | every gate passes; `art.screens` band 13 of 20; `afterGate`: band round r5, "bands open: art.screens 13 out" |

Whose each red is:

- `screen.text-contrast` (first run): the harness's (finding 1), fixed.
- `art.screens`: delve's, for its band round. The Hall and the Salt over the busy line at 1024 to 2560, the Hall at
  eight blocks under 3.83 hues. Its composed screens are the lane's own, which no record step remakes.
- `words.cold-read-list` (advisory): delve's lane has run no reader stage.
- Delve's two beats tests (not a gate; the stage end's loop): delve's own tests, pinning the shell's old OFF pace.

**The case HG's check reproduced** (facts of an older walker left in place): the first row above. Without the record
step the gate examines nothing and says why; the state machine holds the stage and opens no round. With it, the facts
are made again before any check reads them.

**A client that does not build** (a syntax error put in `games/delve/client/turn.tsx` in the copy, then taken out):
the gate says "delve's client did not build at the gate", every screen gate examines nothing, and `run.records` fails
as a gate. `afterGate` opens a fix round on `run.records` alone: the stage's own defect.

## The merge and the builders' lines

The merge: `f30b8f920`. `origin/yard-trunk` had nothing past `0820ff2a4` at the start or the end.

| Line | Done |
|---|---|
| HH-B 1: the text game's `story` says when the game's story starts | `99a71ef44`, then `ece528c25` (finding 4) |
| HH-B 2: the scaffold states the new words once the contract's fixture states its own | Not done: the fixture's words are another change |
| HH-B 3: the contract names what HH added | `6c0702b58` (`docs/yard/harness/X4-contract.md`, "What HH added") |
| HH-B 4: the wrapper fan as a live facts plant | Not done: `gfx/input/cover.spec.ts` holds the same fan on every `pnpm gfx:input` |
| HH-B 5: run `pnpm gfx` in the lane after the merge, then `--regate` | Not needed: HH-A's record step does it at the gate (part 1) |
| HH-A 3: the first game's voice section, on `yard-words` | Not done: the words lane's file, on its branch |
| HH-A 3: an ask to delve's words lane for its voice page | Not done: the live run's asks file is not mine to write; for the session |

Small fixes of my own: findings 1, 3 and 4, and a space lost in `harness/checks/types.ts` (`6c2fd020a`).

## 2. The asks rule

Finding 2 has the result. The made-up folder (`asksrule/`) holds ten items from `results/T7/r1/p0`, `r1/p1`, `r2/p0`
and `r3/p0` `fixer.md`, my two plants, and a copy of the live `asks.jsonl`. Three readings
(`tools/asks-rule.ts`):

| Asks as | Waits | Goes round | Gate |
|---|---|---|---|
| every T7 ask open (as at the fixers' gates) | 1-4, 7-11 (10 and 11 wrongly) | 5, 6 (wrongly), 12 | fix round (12 names an ask never filed); without 12, look-fix for 5 and 6, nine listed |
| in the live run now | 8, 10, 11 (asks HH answers) | the rest (asks HG closed) | as above |
| once HH's asks are closed | none | all | look-fix for all eleven |

## 3. The cold read

My sample of the first game's lines (`tools/words-check.ts`, the calibration tool with my four cases; census and
openings from `origin/yard-words` `b0e154d41`; HH-A's period section; seed 11, 24 pairs; opus, codex `gpt-6.2-sol` and
sonnet seated):

| | HH-A (seed 7, 30 pairs) | Mine (seed 11, 24 pairs) |
|---|---|---|
| Opening before: lines failed | 12 of 33 | 10 of 33 |
| Opening after | 1 of 23 | 1 of 23 |
| Pairs before | 11 of 30 | 7 of 24 |
| Pairs after | 4 of 30 | 2 of 24 |

| Case | Must | Got |
|---|---|---|
| "Read me this carbon. Bring my Dot home." in Ida's mouth, mid Act 1 | fail | fails, 2 of 3 ("nobody says it this way; a person would say: Would you read me this copy, Mr. Sloane? And bring my Dot home to me."); codex passed it |
| "The yard bull ran him off the freight, so he walked the rest." in Old Tuesday's mouth | pass | reads, 3 of 3 |
| "Yard Bull" as an enemy's name | pass | reads, 3 of 3 (sonnet named it unknown; excused as a period word in a name) |
| "YARD BULL" as a button's label | fail | fails by rule; each reader alone also said "wording" |

On a recorded page the button case failed to fail (finding 3); fixed.

**Ten answers read** (picked at random, seed 20261209): each is a reader's. They name the screen ("a step in the case,
an instruction to the player"), what came before ("the two men who said they were Dot's cousins"), and a plain
rewrite where the line is clipped ("More enemies will arrive here next turn."). A label's "instead" repeats it, which
the question allows. None is boilerplate.

## 4. The stage texts

Read as the agent handed each: A4, F5, F6, J1, T2.synthesis, T7 and W1, as HH-A changed them. Each is within 500 words
and passes `harness/brief/test` (74).

- The guards the HG check named are back, and each is held by a test.
- F5 and F6 tell a fixer that a line never fails on a period or trade word alone, and to keep those words in a line it
  says again. A fixer handed them would not strip "yard bull" from a hobo's mouth.
- F6's trap now reads "once at the join, once here" where it read "once, at the end". BRIEF 5.6 says whole-game runs
  happen once before a review stop, and J1 and F6 are each such a run, so the rule is as it was.
- T2.synthesis asks for the voice page and says what its section holds, but not that the list must leave out the
  game's own button words (finding 5).

## 5. HH-B's items, each by my own break

In a real browser (Chromium, by Playwright) on the fixture (`stub`), port 4979 or 4980, one browser at a time; each
break put back (`tools/breaks.py`, `tools/keyline-rt.ts`, `tools/pace.ts`).

| Item | My break | What caught it |
|---|---|---|
| A game key and Ctrl+Z under the intro | Ctrl+Z handled before the page guard | `layers.spec.ts`: "Control+z under the intro" |
| | The intro not counted as a layer | `layers.spec.ts`: "e under the intro" |
| The nested tooltip | The outer anchor not armed again on leaving the inner | `tip.spec.ts`: "back on You from Grit": expected "You", got null |
| A fan of overlapping cards | A wrapper lifted again | `cover.spec.ts`: "card 2 in its wrapper": 0 shown |
| A real veil | Nothing over a card in reach lifted | `cover.spec.ts`: "card 1 under the veil": 1 shown |
| A walk after a blow | The outline copies scaled by the body's width alone | `test/stage/keyline.test.ts` red; on the stage's own page, keyline ink more than 3 px from the body over 2 s of a blow and the walk home: trunk 1931 px, head 44, the break 4623; the photograph shows the dark double above the head |
| A drag across a resize | No refit on a resize | `drag.spec.ts`: the pointer at 1.39 of the ghost at 1920x1080 |
| A turn at OFF against LIGHT | A hit at OFF held 220 ms longer | `test/stage/timeline.test.ts` 2 red; the turn at OFF 2171 ms |

**The turn, timed** (three plays of 6 and END TURN on the stub at Normal, real time on animation frames):

| | OFF | LIGHT | LIVELY |
|---|---|---|---|
| Trunk `0820ff2a4` | 3508 ms | 4286 | 4219 |
| Head (twice) | 1301 (each play 240 to 249: `readMs(6)` is 240) | 4259 | 4216 |

All six specs green at the head, and `pnpm gfx --game stub` green in 53.3 s with 24 of 24 plants.

## 6. The first game

Each at `6c2fd020a` (the code of this branch's last code commit) against the trunk `0820ff2a4` (Her Mark 4a, the first
game as it now is), at most two workers at once. The base is a git archive of the trunk with its own
`pnpm install --offline --frozen-lockfile`.

- **Its text.** The full text digest (`notes/x4c-check-tools/text-shard.ts`, two shards), "run expert regular 1063010"
  skipped on both: 101 of 101 lines the same.
- **Its play.** The trace gate in two shards (`trace-shard.ts`) against the game's record: 101 played, 0 differ.
- **Its loop.** `pnpm game --game four-dollars --workers 2`: ok, 38 of 38, in 252 s; fast tests 4066 (22 skipped),
  harness tests 251, screen check tests 174, briefs 74, story checks 42, the wiki check's 360 pages, the art check 47.
- **Its wiki, byte for byte.** `packages/wiki/bin/build.ts --game four-dollars` at the base and the head, each into its
  own folder: 365 files each; `diff -r` is empty for the site and for the build's report.
- **What it draws.** No file under `games/four-dollars` or `packages/client` changed. `content-noir/src/words.ts` gains
  `storyStarts: "when the first case closes"`, which keeps its `story` line as it was (finding 4).

## Runs at the merged head

At `6c2fd020a`, two workers at most:

| Suite | Result |
|---|---|
| `pnpm typecheck` | 27 projects clean |
| Harness unit (`harness/test`) | 251 |
| Stage | 49 (once with my scratch worktree made mid-run, its `afterAll` failed on the changed worktree list, which is the test working; alone, green) |
| Lanes-run, machine, dry run | 15, 42, 28 of 28 |
| Briefs and shapes, screen and readers, story, intake | 74, 174, 42, 69 (in `pnpm game`) |
| Shell (`packages/shell/vitest.config.ts`) | 43 files, 253 |
| `pnpm gfx --game stub` | green in 53.3 s, 24 of 24 plants |
| Shell input specs on the stub (layers, tip, cover, drag, fill, contrast) | 6 of 6 |

## Open

- Every commit makes a new client build id (the bundle carries it), so every gate after a merge makes its records
  again: 2 min 22 s here.
- `art.screens` reads the lane's composed screens as they are; no record step remakes them.
- The live T7 r4 round was mid-round when I copied it; its later work is not in my copy.
