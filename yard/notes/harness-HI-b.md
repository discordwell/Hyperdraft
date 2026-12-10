# Harness HI-B: the shell's open asks, what HH-B left, and the build's id

2026-12-09. Branch `yard-hi-b`, cut from the trunk at `8ebb1e85b`. Builder B of unit HI; builder A works beside it on
`yard-hi-a`. Running notes: `harness-HI-b.notes.md`. The harness names no game.

Each item was shown broken first, in Chromium (Playwright) on the fixture game (`stub`) or the bench, or in its unit,
and shown mended after, the same way. Scratch tools are in the session's scratchpad (`pw/`); none is in the repository.

## The asks, answered

Six asks open to the harness in `yard/runs/delve/asks.jsonl`. The asks file is the live run's: this unit wrote nothing
under it, so each is closed by the session that merges this branch into the trunk, with its line here.

| Ask | Answer | Commit |
|---|---|---|
| `T7-narrate-felled` | The live region's and the text game's line for the foes' turn names each act by the foe of its kind still standing when it acts: a foe the log felled before its act opens is passed over (`protocol/src/narrate.ts actingNames`). On the bench, the first of two Dummies felled by FIRE: "Scaffold Dummy 1 is defeated. Scaffold Dummy 1: you take 6." before, "... Scaffold Dummy 2: you take 6." after. Test `protocol/test/narrate-felled.test.ts`, the ask's own case. | `c0d8cf0cd` |
| `T7-fall-cut` | A cut waits until every figure going has gone. The director says how long a going runs (`stage/director.ts goingMs`, its schedule shared with `defeat`), the replay asks it as it asks the reach (`Replayer.setGoing`), and a cut is laid no earlier than the last going ends (`stage/timeline.ts lay`). At off nothing waits for a fall (the T7-off-pace ruling). Times below. Test `test/stage/fall-cut.test.ts`. | `94ffa58e5` |
| `T7-knock-edge` | A hit figure's knock and lean shrink to the room between its drawing's back, in its hit pose, and the stage's edge behind it; a pose that alone stands out is stepped in (`stage/director.ts knockFit`). Plant `test/stage/knock-edge.test.ts`: at 1024, 1280, 1440, 1920 and 2560 wide, light and lively, one to six blows, several attackers, a blocked blow, both edges. | `9aaf9a8ad` |
| `T7-shield-digits` | The shield's number is 19 for one digit, and for more as large as the shield holds a digit 0.62 of its size wide (delve's face measures 0.617): 14.5 for two, 9.7 for three, by the plate's unit (`ui/plate/PlateParts.tsx shieldFontSize`). Test in `test/parts.test.ts`. | `3d6593194` |
| `T7-unread-name` | With Names on, the unread stamp writes its name under it as every chip does: the game's unread glyph's title, else "Unread" (`ui/plate/IntentChips.tsx`). Test in `test/words.test.ts`. | `70d03c5a4` |
| `T7-undo-start` | The Undo button says "Nothing to undo yet." before any step on the page stands, and "You can't take back your last move, because it showed you something you hadn't seen." after one that cannot be taken back (`ui/UndoButton.tsx undoLine`, `app/store.ts nothingToUndo`: the page the last such step was taken on). Test `test/undo-words.test.ts`. | `53b36e4f3` |

`T7-cold-read-seat` is builder A's.

### How each was shown

| Ask | Before | After |
|---|---|---|
| `T7-narrate-felled` | Bench, pair fight, the first Dummy at 6 health and the fight's one step taken out of the save (so felling one Dummy does not win it), a Strike benched, FIRE: "Scaffold Dummy 1 is defeated. Scaffold Dummy 1: you take 6." | "Scaffold Dummy 1 is defeated. Scaffold Dummy 2: you take 6." The test fails on the old narrate. |
| `T7-undo-start` | Bench, fight frame, the tooltip: "Nothing to take back: the last step showed something new." at the start and after FIRE. | "Nothing to undo yet." at the start, "Takes back your last play." after a place, the plain reason after FIRE. |
| `T7-unread-name` | Stub, every intent unread (a scratch build, put back), Names on: no name under either stamp. | "Unread" under each. The test fails on the old stamp. |
| `T7-shield-digits` | Stub, every Block set to 7, 42, 100 and 999 in the save: 19 px at every count; "100" 27.7 px wide in the shield's 23.3 px body, 2.2 px out each side at 1024 and 1440, 3.5 at 2560. | Every count inside, 4.6 px to spare each side (7.4 at 2560). |
| `T7-knock-edge` | Stub, the hero stood 70 px from the left edge (a scratch layout, put back), the three Dummies swinging: out of the stage by 30.0 px (1024, light), 38.3 (1440, 2560, light), 48.5, 61.7, 61.6 (lively). | 8.4 to 14.0 px inside at every size and level. Without the fit, 10 of 10 plant cases red. |
| `T7-fall-cut` | Stub with a defeat pose in its art table (scratch, put back), a Dummy felled: the page swaps to the reward with the foe in its defeat pose at alpha 0.88. | The page swaps once the foe has gone. |

**The fall cut, timed** (from the press, on animation frames, real time; the stub's normal fight and its boss fight):

| Level | Before: the swap | The felled foe then | After: the swap | The felled foe then |
|---|---|---|---|---|
| off | 267 ms | cut to its pose | 262 ms | cut to its pose (nothing waits for a fall at off) |
| light | 1190 ms (boss 1192) | alpha 0.88, falling | 1345 ms (boss 1344) | alpha 0.03, the frame before it is gone |
| lively | 1206 ms (boss 1184) | alpha 0.88 | 1328 ms (boss 1325) | alpha 0.15, the frame before it is gone |

The stub's own figures have no defeat pose, so their going is the 400 ms the beat holds and their swap was already
nearly right (alpha 0.03); the scratch pose is what delve's figures have. In the unit test, without the wait 8 of 10
cases fail (a cut at 736 ms with the figure gone at 896); the 2 that pass are figures with no defeat pose felled after
the blow, whose going is the beat's own length.

## Built from HH's list

- **The scaffold's words** (`7889afdc7`). A new game starts from health "health", a lone foe with no number and a
  status's note from the turn an intent names it (`harness/scaffold/content/index.ts`). The mechanic contract's fixture
  spreads the scaffold and its tests pin the chassis's own words, so it now states `CHASSIS_WORDS` of its own
  (`packages/sim/test/contract/fixture.ts`, two lines: see "For the checker" 3). The stub's text game read "HP 60/60"
  and "Scaffold Dummy 1: HP 30/30"; it reads "Health 60/60" and "Scaffold Dummy: health 30/30".
- **The wrapper fan as a live plant** (`98d415017`). `packages/shell/gfx/plants.ts` lays the fan of overlapping
  wrappers on a game's own frame and reads it as the facts step does; a card that reads nothing fails too (over a plain
  ground the old rule's lost card reads null, not 0, and the plant passed it until it counted null). On every
  `pnpm gfx:input` (`gfx/input/fan.spec.ts`): the stub and the bench green; with cover.ts's old rule red, "4 wrappers
  laid; 1 of 5 cards read at least 0.9 shown (1, , , , )". In the facts step it needs 12 lines of `loops/facts.ts`
  ("For the checker" 2): tried here and put back, the stub's facts step shows 26 of 26 plants, and with the old rule
  "plant cards in reach in overlapping wrappers NOT SHOWN" at 1440 and 1024.

## The build's id (item 8)

**Why the HG check saw two ids for one source.** The shell's build put the commit into the bundle
(`vite.config.ts define VITE_YARD_COMMIT`), with "-dirty" when any tracked file under `yard/` had changed. The bundle's
script names are hashes of their bytes, `index.html` names the scripts, and the id hashes `index.html`. Both of the HG
check's cases ("after cover.ts alone changed", "after a scratch change to loops/play-plan.ts") left the tree dirty, so
the same source built to `0b6e873ee930` dirty and `e962c87c5f4c` clean. Reproduced at the base: the stub built clean
is `a7c13088074d`; with one line added to a tracked note it is `cb1242528432`; put back, `a7c13088074d` again.

**The fix** (`6a8745358`). The build writes the commit to `build.json` beside the page and never into the bundle
(`vite.config.ts buildFile`). It also takes `VITE_YARD_COMMIT` out of the environment once read: Vite puts every
`VITE_` variable of the environment into `import.meta.env`, and a client that reads that object whole (the client
template does) carried the commit the site's build sets (`scripts/roguelike/build-yard.sh`) back into the bundle. The
page reads `build.json` as it starts (`src/app/build.ts`), for the run log's header, its title and a variant's mark.

| Build of the stub | Id (`buildId`, the trunk's) | `build.json` |
|---|---|---|
| at `9aaf9a8a` with changes | `a05880643821` | `9aaf9a8a-dirty` |
| at `6a874535`, clean | `a05880643821` | `6a874535` |
| the same, a tracked note changed | `a05880643821` | `6a874535-dirty` |
| the same, `VITE_YARD_COMMIT=deadbeef` as the site sets it | `a05880643821` | `deadbeef` |

In Chromium the title reads "Stub · 9aaf9a8a-dirty" (base "Stub · 8ebb1e85"), and a recorded run's header
`"build":{"commit":"9aaf9a8a-dirty",...}` (base `"8ebb1e85"`). Test `test/build-id.test.ts`: two vite builds naming
two commits write one page and the same scripts byte for byte, each `build.json` its own commit; red on the old config.

## For the checker (lines in files I do not own)

1. **`loops/facts.ts buildId`, with builder A's.** HI-A's `buildId` (`78dc0b38c`) hashes every file the build wrote.
   `build.json` holds the commit, so it must be left out, or every commit makes a new id again: in its file filter add
   `basename(f) !== BUILD_FILE` (`import { BUILD_FILE } from "../packages/shell/src/app/build.ts"`). Its strip of
   `VITE_YARD_COMMIT:` is then needed for the first game's own client alone (`packages/client` still inlines it).
2. **`loops/facts.ts`, the wrapper fan in the facts step.** Import `WRAPPER_FAN, fanVerdict, layWrapperFan` from
   `../packages/shell/gfx/plants.ts`, and after `PLAY_VEIL`'s entry in `V2_PLANTS`:

   ```ts
   {
     name: WRAPPER_FAN,
     need: "play",
     lay: async (page, f, s) => {
       await loadFrame(page, f, s);
       const laid = await page.evaluate(layWrapperFan);
       await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
       return { plant: WRAPPER_FAN, frame: f.id, size: sizeName(s), ...fanVerdict(laid, await coverOf(page, await photograph(page))), mismatches: [] };
     },
   },
   ```
3. **`packages/sim/test/contract/fixture.ts`** is outside my list. I changed it (two lines: `CHASSIS_WORDS` imported,
   `words: CHASSIS_WORDS` on the fixture), since the scaffold's words cannot change without it; no other branch
   touches it. Drop it with the scaffold's words if it is not mine to change.
4. **Builder A touched `packages/core/src/manifest.ts`** (`art.screens`), which is in my list; I did not touch it.

## Not built

- `T7-cold-read-seat` (builder A's).
- The one-line end screen (`T5-chassis-text`), as before: it waits on a game's ending panels.

## What delve's lanes must change to use it

- **Graphics.** Its own last-fall hold (`client/beats.tsx HOLD.lastFall`, 900 ms) can go: the shell's cut now waits for
  every going. Its `hitRoom` (Wren stood in for three blows) can stay or go: the shell keeps a hit figure inside.
- **Gameplay.** Nothing: delve states its own words.

## The first game

It reads and plays as before. Nothing under `games/four-dollars` or `packages/client` changed; of what it runs, only
`protocol/src/narrate.ts` moved, and its new rule names an act differently only where a foe was felled before its kind
acted in the same step.

- **Its text.** The full text digest (`notes/x4c-check-tools/text-shard.ts`, two shards, "run expert regular 1063010"
  skipped on both) at a base, a git archive of the trunk `8ebb1e85b` with its own `pnpm install --offline
  --frozen-lockfile`, and at the head `f5d0eb304`: 101 of 101 lines the same.
- **Its play.** The trace gate in two shards (`trace-shard.ts`) at the head against the game's record: 101 played, 0
  differ.
- **Its loop.** `pnpm game --game four-dollars --workers 2`: ok, 38 of 38 steps in 260.5 s (fast tests 4068, 22
  skipped; harness tests 251; screen check tests 174; briefs 74; story checks 42; the wiki check's 360 pages; the art
  check 47). Its first run failed one step, the art check's screens test, on pictures this worktree held as LFS pointer
  files (`art-runs/yard-noir/review/b-quiet/img/screen_*`); with those pulled alone, it passed.

## Runs at the head

At `f5d0eb304`, two workers at most, ports 4961 and 4962:

| Suite | Result |
|---|---|
| `pnpm typecheck` | 27 projects clean |
| Shell (`packages/shell/vitest.config.ts`) | 47 files, 281 |
| Protocol, the mechanic contract, the scaffold's harness test | 39 files, 325 |
| `pnpm gfx --game stub` | green in 16.8 s; facts 24 of 24 plants, 31 frames read from the cache: the build's id held across the commits since the last facts run (`98d415017` to `f5d0eb304`), where before every commit made a new id |
| `pnpm gfx:input --game stub` | green in 210.1 s: the resize sweep (8 screens, 3 plants caught) and 21 specs, `fan.spec.ts` among them |
| `fan.spec.ts`, `cover.spec.ts` on the bench | 2 of 2 |
| `loops/player.test.ts`, delve's `noise.test.ts` (the scaffold's other users) | 42 |

No stage text changed.
