# Harness HI, the independent check

2026-12-09 and 10. Branch `yard-hi-a`, checked and merged by me. I built none of HI-A's or HI-B's work. I merged
`origin/yard-hi-b` (`4773b2639`) into `yard-hi-a` (`49593fea9`) with no conflict and no file touched by both
(`961a1a446`); `origin/yard-trunk` had nothing past `8ebb1e85b`, the base of both. I made the lines each builder left
for the other and fixed five small defects, each with its test. Running notes: `hi-check.notes.md`. Scratch, in the
session's scratchpad (`hi/`): `lane/` (a worktree on a local branch `hicheck/lane-scratch` holding the live graphics
lane as it stood at 01:57 UTC, its head `3842eef27`, clean, its records copied, this branch merged, its own install;
removed at the end with its branch), `runs/delve/` and `gates/` (copies of the live run folder and of each T7 gate's
state, verdicts and asks from the trunk's history), `base/` and `head/` (archives of the trunk `8ebb1e85b` and of this
branch, each with its own install), and the tools named below (`hi/tools/`, `hi/pw/`). The live run and lanes were
only read.

## For the maintainer

**Asks answered, on the real path.** Eight: `T7-cold-read-seat`, `T7-narrate-felled`, `T7-fall-cut`, `T7-knock-edge`,
`T7-shield-digits`, `T7-unread-name`, `T7-undo-start`, and `T7-screens-build` (filed at r6's gate, after the builders
started; HI-A's records answer it once delve's manifest names its screens tool). Each of B's six I broke in a real
browser on a fixture, my own break, and each break showed on the page and turned its test red (part 5). The cold read
seats a panel on a copy of delve's lane (part 2), with a limit below.

**Not answered.** Four asks filed at r6's gate, after the builders started: `T7-tip-on-open`, `T7-rest-walk`,
`T7-wide-card-words`, `T7-names-card-size`. Also open: the owner's line as a plant on any game but the first (finding
6), and the one-line end screen (`T5-chassis-text`).

**What T7's next gate will do on the live lane** (r7's, a band round running now; look rounds 3 of 3, band rounds 1
of 3), once this branch is on the trunk. Shown on the scratch lane (part 3) and through `afterGate` on the live state
(`tools/next.ts`):

1. The lane takes the trunk. Its records were filed under the old build id, so the gate makes the frame facts and the
   resize sweep again once (about 2.5 minutes); after that a merge that changes nothing the page is built from keeps
   them (2.7 s).
2. Every gate passes on 260 pages. `art.screens` is out on 15 of 20 composed screens, delve's own: read as they stand
   until delve's manifest names its tool, then made again by it at each gate and committed with the round's records.
3. r7's fixer was launched before the `band` field, so its items carry none: an `art.screens` item reads as the
   lane's own, the look rounds are at their ceiling, and it is listed. The band loop opens r8 ("bands open:
   art.screens 15 out"), then r9; at the band's ceiling the band is listed and the stage ends. From r8 on, the fixers'
   briefs carry the fields.
4. `words.cold-read-list` (advisory) reads nothing until delve's lane runs the reader stage; that stage now seats two
   readers on delve (part 2).
5. Without `b275b5cad` the gate could fail on the harness's own race (finding 2): on the scratch lane the resize sweep
   failed a gate under load, and `afterGate` on the live state opened a fix round, r8, on it.

**The first game** reads and plays as before (part 6). "run expert regular 1063010" no longer stalls: it runs in about
50 s, the same at the trunk and here, and the trace gate's record now holds it.

## Findings, worst first

1. **A gate's composed screens left the lane dirty** (worst 3; harness, `harness/cmd/advance.ts`; fixed, `3e2b293e3`).
   HI-A's gate makes the composed screens again with the game's own tool, into its art run: tracked files, written
   after the round's checkpoint. On the scratch lane with delve's tool named, the gate left `screens.json` changed
   (the tool's timestamp), and a later one ten screens (the tool's pictures differ run to run). The stage's end then
   refuses the lane as dirty, a fix round with nothing to fix, and a regate refuses it as changed. The gate now
   checkpoints the stage's paths after its checks ("<stage> r<n> records") and holds a regate to that head. Test
   `harness/test/lanes-run/gate-records.test.ts` (the dry run's scripted check can now write files): red on the old
   code (T1 at round 3, a fix round), green after.
2. **The page waited on `build.json` before it made its hooks** (worst 3; shell, `packages/shell/src/main.tsx`; fixed,
   `b275b5cad`). HI-B's page awaited the file before the store and the test hooks. Every loop opens a page and asks
   `__yard.ready()` at once, so while the file was slow the hooks were missing. On the scratch lane, under load, the
   resize sweep failed a gate: "reward could not be swept: page.evaluate: TypeError: Cannot read properties of
   undefined (reading 'ready')". On the stub with the file 800 ms late: 3 of 3 opens without hooks; the trunk 3 of 3
   with. A player's page drew nothing until the file answered, too. Now the store and the run log start with no commit
   and are given it when the file answers; `ready()` waits for it, so a recorded run still names it; the first render
   waits for the fonts alone. Spec `gfx/input/build-file.spec.ts` (the file 1.5 s late): red on the old code, green
   after.
3. **`build.json` put the commit back in the build's id** (worst 2; harness, `loops/facts.ts`; fixed, `87d6301b6`).
   At the merge, HI-A's id hashed every built file and HI-B's build wrote the commit beside the page, so every commit
   made a new id again. The id leaves out the root `build.json`. `harness/test/records.test.ts` now builds a page that
   carries it: red at the merge, green after.
4. **An open item on a band that passed failed the round** (worst 2; harness, `harness/run/state.ts placeOpen`; fixed,
   `e0460c36c`). The FIX duty has a fixer name the band that failed at the gate before its round. When the round's
   work, or the screens the gate makes again, bring the band in, the item failed the round: a band round that did its
   work opened a fix round. Such an item is now settled (a journal row `settled|<stage>|r<n>`) and opens nothing. A band
   field that names no band check of the stage, and asks beside a band, still fail the round. Also "1 defects still
   open" reads "1 defect". Test `harness/test/open-asks.test.ts`: red on the old code.
5. **The wrapper fan was not in the facts step** (worst 1; `loops/facts.ts`; done, `87d6301b6`): HI-B's line 2.
6. **The owner's line is failed on delve's route for the wrong reason** (worst 2; harness, `readers/words.ts
   plantsOn`; not fixed). Every reader answered that a person would say "Read me this carbon. Bring my Dot home." and
   failed it only because "carbon" and "Dot" are not yet known on delve's route; opus and codex gave the line itself as
   what a person would say. Laid on the reference's route after Ida's "That's my Dot ... Will you bring her home?",
   where its words are known (`tools/owner-probe.ts`, one call each): opus fails it on its wording; codex, sonnet and
   haiku pass it. So on any game but the first the plant is failed by every reader and tells nothing, and a reader that
   passes the owner's line in its own context (codex here, and in the HH check) is seated. A right plant, laid where
   its words are known and graded on its wording, would by this probe seat at most opus, which passes the long speech:
   no panel. That is a design for the next unit, not a small fix.
7. **The cold read's seats vary run to run** (worst 1; not changed). HI-A's run seated codex, sonnet and haiku; mine,
   on the same lane and build, codex and sonnet: haiku passed the 124-word speech this time. Two seats is the least that
   decides.

## The merge and the builders' lines

| Line | Done |
|---|---|
| B 1: `buildId` leaves out `build.json` | `87d6301b6` (finding 3) |
| B 2: the wrapper fan in the facts step | `87d6301b6` |
| B 3: `packages/sim/test/contract/fixture.ts` (`CHASSIS_WORDS`) | kept: no other branch touches it |
| B 4 / A 2: `packages/core/src/manifest.ts` (`art.screens`) | read: B did not touch it; A's parse holds |
| A 1: delve's manifest names its screens tool | for delve's graphics lane (`harness-HI.md`); shown on the scratch lane (part 3) |
| A 3: the live T7 r5's items carry no `band` | true of r7 too (above) |
| A 4: delve's voice page leaves off control words | for delve's words lane |

## 1. The rounds rule, on the real record

`tools/replay.ts`: each T7 gate from the trunk's history (`state.json` before the gate, `verdicts/T7.json` and
`asks.jsonl` as the gate wrote them, the fixers' `results/T7/rK`), through `afterGate` at this branch. Three readings:
the results as filed (no `band`: written before the field), the fields set by me from each item's words (r2's "Small
things" split into its four defects, as the duty asks), and r1 and r3 with their gate checks passed (they examined
nothing under the old harness).

| Gate | Live | As filed, now | Fields set |
|---|---|---|---|
| r1 | fix round r2 (examined 0) | the same | the same; gates passed: look round on the three own (the overlap, the lantern and the horizon, the wrapped status line) |
| r2 | look r3, six items in the why | the same | look r3 on three own (the act seam, the shy wolf, the Great Tor's line); the band and five ask items out of the why |
| r3 | fix round r4 (examined 0) | the same | the same; gates passed: look r4 on four (the item on asks HG had closed, and three own) |
| r4 | look r5, the band and the walk | the same | look r5 on the walk alone |
| r5 | look r6, the band and the walk | the same | look r6 on the walk (its ask `T7-presence-walk` was closed at that gate: the lane could take the trunk) |
| r6 | ceiling, band r7 | the same | band r7, "(the fixer: art.screens (band) is out on 15 of 20 ...)" |

The band item goes to the band loop and opens no look round; an item on filed open asks waits and is listed; an own
defect goes round. Made-up items on r5's gate (one look round left):

| Item | Then |
|---|---|
| an ask never filed | fix round: "open items name what is not there: ... (names ask T7-lantern-front, which is not filed)" |
| a band field naming a gate check, or no check | fix round: "... which is not a band check at this stage" |
| asks and a band on one item | fix round: "one defect an item" |
| a band that did not fail at this gate | was a fix round; now settled, no round (finding 4) |
| `ask` left out, or both left out | the lane's own: a look round (the words are never read) |
| `band` left out, on a filed open ask | waits |
| an own defect naming an open ask in passing | goes round |
| the ask filed and closed | goes round |

The shapes' schema (`look-fix.js`'s result, read with a JSON schema validator) refuses an item with `ask` or `band`
left out, and `ask` given as a string.

## 2. The cold read

On the scratch lane, its records made by the gate (client build `8e805ae7a966`): `node harness/readers/stage.ts --game
delve --question words --sample 12`. The route: 181 lines, from 52 recorded pages and the telling's 20 scenes.
Seated: codex and claude-sonnet. Replaced: claude-opus and claude-haiku, each "passed the plant a speech of 124 words in
one mouth". Asked: 24 answers, 12 lines of two readers; exit 1, "lines left: run it again" (the run's 12-line bound).
No voice page: delve has none yet.

The owner's line, planted where delve's first story line stands: failed by all four (finding 6 says why that is not
enough). Each reader's reading of the three plants and four known-good lines is in the lane's calibration file; every
known-good line read, the yard bull's among them.

**Ten answers read** (picked at random, seed 20261210): each is a reader's. Each names its control or line and what it
does for the player ("this setting controls how fast each replay step plays and that Instant goes straight to the
end"; "turning Motion off stops the screen shaking and sliding, while all numbers are still displayed"; the hook's
"someone buried the sun, so night goes on forever"), and what a player would lose without it. A label's "instead"
repeats it, as the question allows. None is boilerplate. The sample's twelve lines are the title page's and the
settings drawer's, in route order.

## 3. Records

On the scratch lane, `yard check --stage T7 --record --game delve` (what the gate runs in a lane), port 4972:

| Gate | What changed | Build | Records |
|---|---|---|---|
| G1 | this branch merged | `8e805ae7a966` | facts and sweep "not this tree's" (filed under the old id, `f5951c0a8635`), made again in 60.3 s and 80.4 s; 2 min 26 s |
| G2 | a commit to a note alone (`build.json` names `5665b535`; no file of the bundle names a commit) | `8e805ae7a966` | both "this tree's, read as they stand"; 2.7 s |
| G3 | one character in `games/delve/client/intro.ts` | `a397700d930a` | both made again |
| G4 | delve's manifest names `yard/games/delve/art/screens.ts` | `a397700d930a` | facts and sweep as they stand; "the composed screens: not this tree's (no gate has filed which build they are of)", made again in 8.7 s; the lane left dirty (finding 1) |
| G5 | nothing | `a397700d930a` | all three as they stand; 4.1 s |
| G6a | one screen copied over another by hand | `a397700d930a` | "the folder changed since the gate filed them", made again in 10.0 s |
| G6b | the character put back | `8e805ae7a966` (one source, one id) | all three made again; the screens "composed from client build a397700d930a" |
| G7 | | | |

Every gate check passed on 260 pages but G6b's resize sweep (finding 2); `art.screens` read 15 of 20 out each time.

## 4. The story lints on the first game

`tools/storyfind.ts`: every story check on Four Dollars, its content and its bible each alone, at the trunk (an
archive with the art run and docs beside it) and here:

| Check | Trunk | Here |
|---|---|---|
| `story.seams`, content | 8: no closing caps act 1 and act 2; no opening sets up act 2 and act 3; act 2 and act 3 start with no safe place; Last Call at the Gilded Bell and The Civic Improvement Ball are forced fights after a boss | none |
| `story.optional-step-pays`, content | 6 | 4: Rosa's tip and The night wire gone |
| `story.refrains`, content | examined 443, 3 findings | examined 469, the same 3 |
| `story.no-text-says-no-effect`, content | examined 3965, none | examined 3980, none |
| every other check, content and bible | | the same |

My first trunk run had no art run beside it and showed a false new `story.one-face-one-person` finding (the client's
picture fallback reads the art run); with it, none.

Every story plant is caught here (17). My breaks, each put back:

| Break | What caught it |
|---|---|
| an empty cutscene slot read as a cutscene | `story.act-ends-bare` (the plant passed), and a lint test |
| an empty reward read as a tip | `story.tip-pays-nothing` alone |
| a flag read as a pay | not that plant (its step's reward is the tip alone); the content test ("The lamp on the floor") and the lint unit test |

## 5. HI-B's items, each by my own break

In Chromium on the fixture, port 4971 (`pw/items.ts`): the stub, or the bench for the felled foe (its FIRE fells and
lets the foes act in one step). Scratch edits to the fixture (a defeat pose, the hero near the edge, every intent
unread) and every break were put back and the build made again.

| Item | Head | My break | On the page | Its test |
|---|---|---|---|---|
| The felled foe's line (bench, pair fight, Dummy 1 at 6, the step out of the save, a Strike benched, FIRE) | "Scaffold Dummy 1 is defeated. Scaffold Dummy 2: you take 6." | a felled foe still takes its kind's next act | "... Scaffold Dummy 1: you take 6." | `narrate-felled.test.ts` red |
| | | the walk not into the Work's block | "... Scaffold Dummy: you take 6." | 2 red |
| A fight won on a slow fall (a defeat pose; fight and boss fight) | off 262 ms, the foe in its hit pose (nothing waits at off); light 1342 ms, alpha 0.03 the frame before; lively 1330 ms, 0.15 | a going's end read from 0, not from its beat | light 1197 ms, lively 1176 ms, the foe at alpha 0.88 and 0.91 as the page swaps | `fall-cut.test.ts` red |
| Three blows at the edge, 1024 by 768 (the hero's feet at x 70; fight-3, END TURN) | leftmost ink 7.8 px inside (light), 11.3 (lively) | the room read from the feet, not the drawing's back | 20.2 px and 16.7 px out of the stage | `knock-edge.test.ts` 10 red |
| A three-digit shield (every Block 7, 42, 100, 999; ink against the body) | 19 / 14.5 / 9.7 px; inside by 7 / 4.6 / 4.6 / 4.6 px at 1024 and 1440 | digits counted one short | 42 at 19 px and 100 at 14.5, inside by only 2.4 and 1.1 px on the stub's narrow face (delve's digits, 0.617 em, would stand out) | `parts.test.ts` red |
| The unread stamp with Names on (every intent unread; Names on in the drawer) | "Unread" under both stamps | named only with the game's own unread glyph | no name | `words.test.ts` red |
| The Undo tooltip | at the start "Nothing to undo yet."; after a play "Takes back your last play."; after END TURN "You can't take back your last move, because it showed you something you hadn't seen." | the kept step's page never kept | after END TURN "Nothing to undo yet." | `undo-words.test.ts` red |

## 6. The first game

Against the trunk `8ebb1e85b` (its archive with its own install), at most two workers at once:

- **Its text.** The full text digest (`notes/x4c-check-tools/text-shard.ts`, two shards) at the head's code: 100 of 100
  items the same with "run expert regular 1063010" skipped, and that item alone (`tools/one-item.ts`) the same line at
  both, "won act 3 day 12 actions 919", in 47.4 s and 51.9 s: it no longer stalls. 101 of 101.
- **Its play.** The trace gate (`trace-shard.ts`, two shards) against the game's record:
- **Its loop.** `pnpm game --game four-dollars --workers 2`:
- **Its wiki, byte for byte.**
- **What it draws.** No file under `games/four-dollars`, `packages/content-noir` or `packages/client` changed.

## Runs at the merged head

| Suite | Result |
|---|---|
| `pnpm typecheck` | 27 projects clean |

## Open

- The four asks above, and finding 6.
- The composed screens' pictures differ run to run; the band read the same at each gate here.
