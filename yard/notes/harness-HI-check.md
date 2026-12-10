# Harness HI, the independent check

2026-12-09 and 10. Branch `yard-hi-a`, checked and merged by me. I built none of HI-A's or HI-B's work. I merged
`origin/yard-hi-b` (`4773b2639`) into `yard-hi-a` (`49593fea9`) with no conflict and no file touched by both
(`961a1a446`); `origin/yard-trunk` had nothing past `8ebb1e85b`, the base of both, at the start or the end. I made the
lines each builder left for the other and fixed five defects, each with its test. Running notes: `hi-check.notes.md`.
The unit's report: `harness-HI.md`.

Scratch, in the session's scratchpad (`hi/`): `lane/`, a worktree on a local branch `hicheck/lane-scratch` holding the
live graphics lane as it stood at 01:57 UTC (its head `3842eef27`, clean, its records copied), with this branch merged
and its own install; `runs/delve/` and `gates/`, copies of the live run folder and of each T7 gate's state, verdicts
and asks from the trunk's history; `base/` and `head/`, archives of the trunk `8ebb1e85b` and of this branch, each with
its own install; and the tools named below (`hi/tools/`, `hi/pw/`). The worktree and its branch were removed at the
end. The live run and lanes were only read.

## For the maintainer

**Asks answered, on the real path.** Nine: `T7-cold-read-seat`, `T7-narrate-felled`, `T7-fall-cut`,
`T7-knock-edge`, `T7-shield-digits`, `T7-unread-name`, `T7-undo-start`, `T7-screens-build` and `T7-screens-stamp`. The
last two were filed at r6's and r7's gates, after the builders started. The build's id now leaves out the commit
(`T7-screens-stamp`), and the gate makes the composed screens again when they are not of that id (`T7-screens-build`),
once delve's manifest names its screens tool (shown on the scratch lane, part 3). I broke each of B's six in a real
browser on a fixture, my own break each time, and each break showed on the page and turned its test red (part 5). The
cold read seats two readers on delve and reads its lines (part 2), with a limit (finding 6).

**Not answered.** Four asks filed at r6's gate, after the builders started: `T7-tip-on-open`, `T7-rest-walk`,
`T7-wide-card-words`, `T7-names-card-size`. Also open: the owner's line as a plant on any game but the first (finding
6), and the one-line end screen (`T5-chassis-text`).

**T7 has no next gate.** While I checked, r7's gate ran at 03:07 UTC on the trunk's harness (HH, without this branch).
Every gate passed, `art.screens` passed (20 of 20), and `words.cold-read-list` (advisory) examined nothing. T7 ended
listed, its lane merged (`9fb60486e`), and T8 passed. The run now holds A1 and G1 at stop 1. I merged that trunk into
this branch at the end (`b22293783`). It brought delve's T7 work, a third game's start (`beast`, T0) and run records,
and no harness code. The suites ran again at that head (below).

**What this branch does at delve's next gates** (A1, G1 and on, once the run leaves stop 1 and this branch is on the
trunk). This was shown on a copy of the graphics lane as it stood at r7's start (part 3), and through `afterGate`:

1. The first gate that reads the client's records makes the facts and the resize sweep again once, about 2.5
   minutes, because the build id's formula changed. After that, a merge that changes nothing the page is built from
   keeps them (2.7 s).
2. Delve's composed screens are read as they stand until its manifest names its screens tool. After that the gate
   makes them again with that tool when they are not of the build, and commits them with the round's records.
3. Open items carry `ask` and `band` from the next launch on. A band item goes to the band loop and opens no look
   round. If its band passes at the gate, it opens nothing. That was r7's case: a band round that brought
   `art.screens` in. Under HI-A's rule as built, an item the fixer left on that band would have failed the round
   (finding 4).
4. `words.cold-read-list` (advisory) reads lines once delve's lane runs the reader stage. On the copy, after one run
   of 12 lines, it examined 181: 12 lines had answers from both seated readers, and 169 had none yet.
5. Without `b275b5cad` a gate could fail on the harness's own race (finding 2). On the copy, the resize sweep failed a
   gate under load, and `afterGate` on the live state (then at r7) opened a fix round on it.

**The first game** reads and plays as before (part 6). "run expert regular 1063010" no longer stalls. It runs in
about 50 s and gives the same line at the trunk and here, and the trace gate's record now holds it.

## Findings, worst first

1. **A gate's composed screens left the lane dirty** (worst 3; harness, `harness/cmd/advance.ts`; fixed, `3e2b293e3`).
   HI-A's gate makes the composed screens again with the game's own tool. They go into the game's art run, which the
   lane tracks, and the gate writes them after the round's checkpoint. On the scratch lane with delve's tool named, one
   gate left `screens.json` changed (the tool's timestamp). A later gate left ten screens changed: the tool's pictures
   differ from run to run. So the stage's end refused the lane as dirty, which opens a fix round with nothing to fix,
   and a regate refused it as changed. The gate now checkpoints the stage's paths after its checks ("<stage> r<n>
   records") and holds a regate to that head. Test `harness/test/lanes-run/gate-records.test.ts` (the dry run's
   scripted check can now write files): red on the old code (T1 at round 3, a fix round), green after.
2. **The page waited on `build.json` before it made its hooks** (worst 3; shell, `packages/shell/src/main.tsx`; fixed,
   `b275b5cad`). HI-B's page awaited the file before the store and the test hooks. Every loop opens a page and asks
   `__yard.ready()` at once, so while the file was slow the hooks were missing. On the scratch lane, under load, the
   resize sweep failed a gate: "reward could not be swept: page.evaluate: TypeError: Cannot read properties of
   undefined (reading 'ready')". On the stub with the file 800 ms late (`pw/race.ts`), 3 of 3 opens had no hooks; on
   the trunk, 3 of 3 had them. A player's page also drew nothing until the file answered. Now the store and the run log
   start with no commit and get it when the file answers (`Store.nameCommit` draws the title again). `ready()` waits
   for the commit, so a recorded run still names it, and the first render waits for the fonts alone. Spec
   `gfx/input/build-file.spec.ts` (the file 1.5 s late): red on the old code, green after.
3. **`build.json` put the commit back in the build's id** (worst 2; harness, `loops/facts.ts`; fixed, `87d6301b6`).
   At the merge, HI-A's id hashed every built file, and HI-B's build wrote the commit beside the page, so every commit
   made a new id again. The id now leaves out the root `build.json`. `harness/test/records.test.ts` now builds a page
   that carries the file: red at the merge, green after.
4. **An open item on a band that passed failed the round** (worst 2; harness, `harness/run/state.ts placeOpen`; fixed,
   `e0460c36c`). The FIX duty has a fixer name the band that failed at the gate before its round. When the round's
   work, or the screens the gate makes again, bring the band in, the item failed the round: a band round that did its
   work opened a fix round. Such an item is now settled (a journal row `settled|<stage>|r<n>`) and opens nothing. A band
   field that names no band check of the stage, and asks beside a band, still fail the round. "1 defects still open"
   now reads "1 defect". Test `harness/test/open-asks.test.ts`: red on the old code. DESIGN 2.5's row says it.
5. **The wrapper fan was not in the facts step** (worst 1; `loops/facts.ts`; done, `87d6301b6`). This was HI-B's line
   2. On the stub the facts step shows 26 of 26 plants. With a card's wrapper lifted as a layer again (`cover.ts`, my
   break), it shows 24 of 26, "cards in reach in overlapping wrappers NOT SHOWN" at 1440 and 1024, and fails.
6. **On delve's route the owner's line fails for the wrong reason** (worst 2; harness, `readers/words.ts plantsOn`; not
   fixed). Every reader said a person would say "Read me this carbon. Bring my Dot home.". Each failed it only because
   "carbon" and "Dot" are not yet known on delve's route. Opus and codex even gave the line itself as what a person
   would say. I then laid it on the reference's route after Ida's "That's my Dot ... Will you bring her home?", where
   its words are known (`tools/owner-probe.ts`, one call each). There opus fails it on its wording, and codex, sonnet
   and haiku pass it. So on any game but the first, every reader fails the plant and it tells nothing. A reader that
   passes the owner's line in its own context is seated: codex here, and in the HH check. A right plant would be laid
   where its words are known and graded on its wording. By this probe it would seat at most opus, which passes the
   long speech, so there would be no panel. That needs a design from the next unit. It is not a small fix.
7. **The cold read's seats vary from run to run** (worst 1; not changed). HI-A's run seated codex, sonnet and haiku.
   Mine, on the same lane and build, seated codex and sonnet: haiku passed the 124-word speech this time. Two seats is
   the fewest that can decide.

## The merge and the builders' lines

| Line | Done |
|---|---|
| B 1: `buildId` leaves out `build.json` | `87d6301b6` (finding 3) |
| B 2: the wrapper fan in the facts step | `87d6301b6` (finding 5) |
| B 3: `packages/sim/test/contract/fixture.ts` (`CHASSIS_WORDS`) | kept: no other branch touches it |
| B 4 and A 2: `packages/core/src/manifest.ts` (`art.screens`) | read: B did not touch it, and A's parse holds |
| A 1: delve's manifest names its screens tool | for delve's graphics lane (`harness-HI.md`); shown on the scratch lane (part 3) |
| A 3: the live T7 r5's items carry no `band` | true of r7 too (above) |
| A 4: delve's voice page leaves off control words | for delve's words lane |

## 1. The rounds rule, on the real record

`tools/replay.ts` replays each T7 gate through `afterGate` at this branch. From the trunk's history it takes the
`state.json` before the gate, and the `verdicts/T7.json` and `asks.jsonl` the gate wrote. From the run folder it takes
the fixers' `results/T7/rK`. There are three readings:

- the results as filed (no `band`: they were written before the field);
- the fields set by me from each item's words, with r2's "Small things" split into its four defects, as the duty asks;
- r1 and r3 with their gate checks passed (under the old harness they examined nothing).

| Gate | Live | As filed, now | Fields set |
|---|---|---|---|
| r1 | fix round r2 (examined 0) | the same | the same; gates passed: look round on the three own items (the overlap, the lantern and the horizon, the wrapped status line) |
| r2 | look r3, six items in the why | the same | look r3 on three own items (the act seam, the shy wolf, the Great Tor's line); the band item and five ask items leave the why |
| r3 | fix round r4 (examined 0) | the same | the same; gates passed: look r4 on four (the item on asks HG had closed, and three own items) |
| r4 | look r5, the band and the walk | the same | look r5 on the walk alone |
| r5 | look r6, the band and the walk | the same | look r6 on the walk (its ask `T7-presence-walk` was closed at that gate, so the lane could take the trunk) |
| r6 | ceiling, band r7 | the same | band r7, "(the fixer: art.screens (band) is out on 15 of 20 ...)" |

The band item goes to the band loop and opens no look round. An item on filed open asks waits and is listed. An own
defect goes round. Made-up items on r5's gate, with one look round left:

| Item | Then |
|---|---|
| an ask never filed | fix round: "open items name what is not there: ... (names ask T7-lantern-front, which is not filed)" |
| a band field naming a gate check, or no check | fix round: "... which is not a band check at this stage" |
| asks and a band on one item | fix round: "one defect an item" |
| a band that did not fail at this gate | it was a fix round; now settled, no round (finding 4) |
| `ask` left out, or both left out | the lane's own, so a look round (the words are never read) |
| `band` left out, on a filed open ask | waits |
| an own defect naming an open ask in passing | goes round |
| the ask filed and closed | goes round |

The shapes' schema (`look-fix.js`'s result, checked with a JSON schema validator) refuses an item that leaves out
`ask` or `band`, and refuses `ask` given as a string.

## 2. The cold read

I ran it on the scratch lane, after the gate had made its records (client build `8e805ae7a966`): `node
harness/readers/stage.ts --game delve --question words --sample 12`. The route held 181 lines, from 52 recorded pages
and the telling's 20 scenes.

- Seated: codex and claude-sonnet.
- Replaced: claude-opus and claude-haiku, each because it "passed the plant a speech of 124 words in one mouth".
- Asked: 24 answers, 12 lines from each of the two readers. The run exited 1, "lines left: run it again", because of
  its 12-line bound.
- Delve has no voice page yet.

The owner's line, planted where delve's first story line stands, was failed by all four readers (finding 6 says why
that is not enough). Every reader read every known-good line, the yard bull's line among them.

**Ten answers read** (picked at random, seed 20261210): each is a reader's own. Each names its control or line, says
what it does for the player, and says what a player would lose without it. For example: "this setting controls how
fast each replay step plays and that Instant goes straight to the end"; "turning Motion off stops the screen shaking
and sliding, while all numbers are still displayed"; and, for the hook, "someone buried the sun, so night goes on
forever". For a label, the "instead" repeats the label, which the question allows. None is boilerplate. The sample's
twelve lines are the title page's and the settings drawer's, in route order.

## 3. Records

On the scratch lane I ran `yard check --stage T7 --record --game delve`, the command the gate runs in a lane, on port
4972:

| Gate | What changed | Build | Records |
|---|---|---|---|
| G1 | this branch merged | `8e805ae7a966` | facts and sweep "not this tree's" (filed under the old id, `f5951c0a8635`), made again in 60.3 s and 80.4 s; 2 min 26 s |
| G2 | a commit to a note alone (`build.json` names `5665b535`; no file of the bundle names a commit) | `8e805ae7a966` | both "this tree's, read as they stand"; 2.7 s |
| G3 | one character in `games/delve/client/intro.ts` | `a397700d930a` | both made again |
| G4 | delve's manifest names `yard/games/delve/art/screens.ts` | `a397700d930a` | facts and sweep as they stand; "the composed screens: not this tree's (no gate has filed which build they are of)", made again in 8.7 s; the lane left dirty (finding 1) |
| G5 | nothing | `a397700d930a` | all three as they stand; 4.1 s |
| G6a | one screen copied over another by hand | `a397700d930a` | "the folder changed since the gate filed them", made again in 10.0 s |
| G6b | the character put back | `8e805ae7a966` (one source, one id) | all three made again; the screens "composed from client build a397700d930a"; the resize sweep failed a gate (finding 2) |
| G7 | this branch's last code merged | `a6550e5b098c` | all three made again (76.8 s, 81.8 s, 10.0 s); every gate passes, the resize sweep among them; 2 min 54 s |

`art.screens` read 15 of 20 out at every gate.

## 4. The story lints on the first game

`tools/storyfind.ts` runs every story check on Four Dollars, with its content and its bible each read alone. I ran it
at the trunk (an archive with the art run and docs beside it) and here:

| Check | Trunk | Here |
|---|---|---|
| `story.seams`, content | 8: no closing caps act 1 or act 2; no opening sets up act 2 or act 3; act 2 and act 3 start with no safe place; Last Call at the Gilded Bell and The Civic Improvement Ball are forced fights after a boss | none |
| `story.optional-step-pays`, content | 6 | 4: Rosa's tip and The night wire are gone |
| `story.refrains`, content | examined 443, 3 findings | examined 469, the same 3 |
| `story.no-text-says-no-effect`, content | examined 3965, none | examined 3980, none |
| every other check, content and bible | | the same |

My first trunk run had no art run beside it. It showed a false new `story.one-face-one-person` finding, because the
client's picture fallback reads the art run. With the art run beside it, there was none.

All 17 story plants are caught here. My breaks, each put back:

| Break | What caught it |
|---|---|
| an empty cutscene slot read as a cutscene | `story.act-ends-bare` (the plant passed), and a lint test |
| an empty reward read as a tip | `story.tip-pays-nothing` alone |
| a flag read as a pay | not that plant (its step's reward is the tip alone); the content test ("The lamp on the floor") and the lint unit test |

## 5. HI-B's items, each by my own break

In Chromium on a fixture, port 4971 (`pw/items.ts`). I used the stub, and the bench for the felled foe, because the
bench's FIRE fells a foe and lets the foes act in one step. I put back every scratch edit to the fixture (a defeat
pose, the hero near the edge, every intent unread) and every break, and made the build again.

| Item | Head | My break | On the page | Its test |
|---|---|---|---|---|
| The felled foe's line (bench, pair fight, Dummy 1 at 6, the step out of the save, a Strike benched, FIRE) | "Scaffold Dummy 1 is defeated. Scaffold Dummy 2: you take 6." | a felled foe still takes its kind's next act | "... Scaffold Dummy 1: you take 6." | `narrate-felled.test.ts` red |
| | | the walk does not go into the Work's block | "... Scaffold Dummy: you take 6." | 2 red |
| A fight won on a slow fall (a defeat pose; the normal fight and the boss fight, the same) | off: 262 ms, the foe in its hit pose (nothing waits at off); light: 1342 ms, alpha 0.03 on the frame before; lively: 1330 ms, alpha 0.15 | a going's end read from 0, not from its beat | light 1197 ms and lively 1176 ms, the foe at alpha 0.88 and 0.91 as the page swaps | `fall-cut.test.ts` red |
| Three blows at the edge, 1024 by 768 (the hero's feet at x 70; fight-3, END TURN) | the leftmost ink 7.8 px inside (light), 11.3 px (lively) | the room read from the feet, not the drawing's back | 20.2 px and 16.7 px out of the stage | `knock-edge.test.ts` 10 red |
| A three-digit shield (every Block 7, 42, 100, 999; the ink against the shield's body) | 19, 14.5 and 9.7 px; inside by 7, 4.6, 4.6 and 4.6 px at 1024 and 1440 | digits counted one short | 42 at 19 px and 100 at 14.5 px, inside by only 2.4 and 1.1 px on the stub's narrow face (delve's digits, at 0.617 em, would stand out) | `parts.test.ts` red |
| The unread stamp with Names on (every intent unread; Names on in the drawer) | "Unread" under both stamps | named only when the game has its own unread glyph | no name | `words.test.ts` red |
| The Undo tooltip | at the start, "Nothing to undo yet."; after a play, "Takes back your last play."; after END TURN, "You can't take back your last move, because it showed you something you hadn't seen." | the page of the step that cannot be taken back is never kept | after END TURN, "Nothing to undo yet." | `undo-words.test.ts` red |

## 6. The first game

Compared with the trunk `8ebb1e85b` (its archive with its own install), at most two workers at once:

- **Its text.** I ran the full text digest (`notes/x4c-check-tools/text-shard.ts`, two shards) at the head's code. With
  "run expert regular 1063010" skipped, 100 of 100 items are the same. Run alone (`tools/one-item.ts`), that item gives
  the same line at both, "won act 3 day 12 actions 919", in 47.4 s and 51.9 s: it no longer stalls. So 101 of 101 are
  the same.
- **Its play.** The trace gate (`trace-shard.ts`, two shards) against the game's record: 101 played, 0 differ.
- **Its loop.** `pnpm game --game four-dollars --workers 2`: ok, 38 of 38, in 341 s. That covers fast tests 4068 (22
  skipped), harness tests 263, screen check tests 179, briefs 74, story checks 47, intake 69, the wiki check's 360
  pages, and the art check 47 (12 skipped: this worktree holds the accepted screens as LFS pointer files).
- **Its wiki, byte for byte.** I ran `packages/wiki/bin/build.ts --game four-dollars` at the base and at the head, each
  into its own folder: 365 files and the report each, and `diff -r` is empty.
- **What it draws.** No file under `games/four-dollars`, `packages/content-noir` or `packages/client` changed. Its
  manifest names no screens tool, so its gates make no screens record. Its records and its cold read's calibration are
  made again once, as `harness-HI-a.md` says.

## Runs at the merged head

At `d22e5cea2` (the last code commit is `b275b5cad`), at most two workers:

| Suite | Result |
|---|---|
| `pnpm typecheck` | 27 projects clean |
| Harness unit (`harness/test`) | 263 |
| Stage, lanes-run, machine, dry run | 49; 16; 42; 28 of 28 |
| Briefs and shapes, screen and readers, story, intake | 74, 179, 47 (one skipped), 69 |
| Shell (`packages/shell/vitest.config.ts`) | 47 files, 281 |
| `pnpm gfx --game stub` | ok in 50 s; facts 26 of 26 plants |
| `pnpm gfx:input --game stub` | ok in 3 min 20 s; sweep 8 screens, 3 plants; 22 specs, `build-file.spec.ts` among them |
| Delve's client tests, on the merged scratch lane | 7 files, 250 |
| `pnpm game --game four-dollars --workers 2` | ok, 38 of 38, 341 s |

Again at `b22293783`, with the trunk's T7 merge, `beast`'s start and the run records merged in: `pnpm typecheck` 31
projects clean (beast's among them); `yard ledger check` ok; `pnpm game --game four-dollars --workers 2` ok, 38 of 38,
263 s (fast tests 4071, 22 skipped; harness 263; screen 179; story 47; intake 69; briefs 74; wiki 360 pages); stage
49; lanes-run 16; dry run 28 of 28; shell 281; delve's client tests 268.

## Open

- The four asks above, and finding 6.
- The composed screens' pictures differ from run to run. At each gate here the band still read 15 of 20.
