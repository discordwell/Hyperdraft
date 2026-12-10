# Harness HH-B: the shell's open asks from the second game's slice, and what HG left of the chassis's text

2026-12-09. Branch `yard-hh-b`, cut from the trunk at `767f176e6`. I own `yard/packages/shell`, `yard/harness/scaffold`,
`yard/packages/core` and `yard/packages/protocol`. Running notes: `harness-HH-b.notes.md`. Each ask was reproduced in a
real browser (Chromium, by Playwright) on the fixture game (`stub`), on the stage's own page, or on a scratch build of
the second game's slice, before any change, and shown gone after. The harness names no game.

**Scratch, in the session's scratchpad** (nothing of it is committed): `pw/` holds the browser scripts and their
pictures and measures, and `digest/` the text digests and trace shards (`base-*`, `hhb-*`, `base2-*`, `hhb2-*`). The
worktree of the slice (`yard/delve/T7`, `bee566043`, on a local branch `hhb/delve-scratch` with `origin/yard-trunk` and
then this branch merged, its own `pnpm install`, its art as git LFS pointers that draw as broken images) and the two
base trees (git archives of `767f176e6` and `0820ff2a4` with their own installs) were removed at the end; each is made
again the same way. The slice's branch and the live run were only read.

## The asks, answered

| Ask | Answer | Commits |
|---|---|---|
| `T7-intro-keys` | `app/keys.ts`: while the run's introduction, a drawer or a panel over the page (`Views.over`) takes the page, no game key and no Ctrl+Z reach the game; Space still skips and Escape still closes a drawer. | `4a346bc03` |
| `T7-tip-nested` | `ui/Tip.tsx`: the tooltip store keeps the anchors under the mouse and one hover wait at a time; leaving an inner anchor for its outer one opens the outer's tooltip again after the hover wait. | `d79b80e79` |
| `T7-cover-wrapper` | `gfx/cover.ts liftOver`: an element that holds any card in reach is not a layer (the check's one clause). Its plant: `gfx/input/cover.spec.ts`. | `6b8949e72` |
| `T7-card-text-fill` | `ui/card/Card.tsx`: a face's words are drawn at the largest of 16 to 11 px that fits (`fitText`, measured on the drawn box; glyphs sized in em so they scale with it), then into the picture window as before, and stand in the middle of their box. | `ac76fb6a1`, `052f9868e`, `4520ec89e` |
| `T7-keyline-walk` | `stage/actors.ts`: each copy of the outline draws what the body draws, the sprite at the body's whole scale (the return's stretch with it) or, while the body bends, a mesh on the body's own mesh geometry; and the drain masks the figure with its outline. | `2e605dcf6` |
| `T7-drag-resize` | `ui/drag.ts`: on a resize the drag reads again, in the frame after the new layout, the card in its place, the pointer's design point and the targets (`refit`): the ghost takes the card's new size and the same share of it under the pointer. | `4416dec60` |
| `T7-off-pace` | `stage/timing.ts`, the maintainer's ruling: at OFF no wind-up, no step out, no hit stop, no fall and no walk home; a beat that shows a number holds `readMs(n)`, one that shows none holds nothing; a game's cue table reads the level (`CueTable.beats`' `at.level`). The rule and its times are below. | `376a96f8a` |
| `T7-shell-words` | The rarity's tooltips say how often such a card is offered; the settings drawer's last heading is "STOP FOR NOW" over "BACK TO THE TITLE"; with Names on, each glyph on a card's face has its name under it. | `ffb004782`, `ed50837a6` |
| `T5-chassis-text` (what HG left) | core `Words.health`, `foeNumbers`, `notesOnIntent`, `storyStarts`, and `Mechanic.standing`; the text game and the narration read them. A game that states none, the first game among them, reads as before. | `08ede4efb`, `797a69e5f` |

Two asks to the harness were filed by T7's third round while this unit worked, both in the shell, and are answered too:

| Ask | Answer | Commits |
|---|---|---|
| `T7-undo-said` | `app/store.ts undo`: the live region says "Taken back: <the action's name>." (the name the game gives the action, read once it is legal again). | `4e58f8fe2` |
| `T7-presence-walk` | `stage/director.ts present`: a figure the scene sends to a new place is not counted present on its way there, so its plate, intent and statuses wait for it there and fade in as it arrives; a blow struck from its place, a stagger and a new window size (every figure moved at once) leave it counted. `stage/app.ts` tells who stands in the commit that lays the scene out, so the parts wait from the first frame. | `eec73ee70`, `a65bfc5c8` |

Both shown on the stub. Undo (`pw/undo.ts`): after a play the live region said "Scaffold Dummy 1 takes 6." and after
Ctrl+Z still that; now "Taken back: Play Scaffold Strike on Scaffold Dummy." Presence (`pw/presence.ts`, the pair
fight at LIGHT, every animation frame, each foe's plate against its figure while the plate is seen): on the blow that
fells the first foe the second walks to its new place; its plate stood more than 40 px from it in 23 frames, up to 121
px, before; 1 frame after the director's change, and none once the stage told it in the layout commit. A foe's plate
still stays home while its figure steps out to strike (by design: the figure goes back). `test/undo-said.test.ts` and
`test/stage/presence.test.ts` hold them (each fails on the old code).

The asks file is the live run's; this unit wrote nothing under it, so each is closed by the session that merges this
branch, with its line above. `T5-chassis-text` closes once the story line below is in (`packages/players`, not mine).

## How each was shown, before and after

**1. Keys under the introduction** (stub, the frame `fight`, a card played, then the frame tag `intro`): before, Ctrl+Z
under the introduction undid the play (revision 1 to 2) and E ended the turn behind it (2 to 3); under the deck drawer
Ctrl+Z undid too. After, nothing changes under either. The plant, `gfx/input/layers.spec.ts`, presses every letter,
every digit, Enter and Ctrl+Z under the introduction and then under the settings drawer, on any game served: red on the
stub's old build ("e under the intro"), red on the slice's old build ("Control+z under the intro": the slice's own
guard stops W, not Ctrl+Z), green on both after. Unit: `test/keys.test.ts` (three of its four fail with the guard taken
out).

**2. A tooltip inside another's anchor** (stub, `fight-statuses`): before, the plate's "You" opened, its status chip
"Grit" opened, and back on the plate nothing opened. After, "You" opens again. `gfx/input/tip.spec.ts` finds the first
anchor inside another on the game's frames: on the slice's old build it failed on "Block 4" after its inner "4
bluesilver ore"; green on both games after. Unit: `test/tip.test.ts` (entering both at once opens the inner only;
leaving both at once opens nothing; moving between two inner anchors never opens the outer between).

**3. The cover reading** (stub, `fight-choice`, each card put in a wrapper reaching 60% of a card over the card
before): before, cards 2 to 5 read `shown` null, gone from the second photograph with their wrappers; under a 90% veil
only card 1 read hidden (0.097). After, every card reads 1, and under the veil every card 0.097. The plant
`gfx/input/cover.spec.ts` draws such a fan on a page of its own: before, card 2 read 0; after, each card reads over 0.9
and under the veil each reads under the floor of 0.3 with the veil among its layers. It runs in `pnpm gfx:input` for any
game.

**4. Card text** (`pw/fill.ts`: each card's text size as drawn, and how much of the face is free in its text box; the
window at 1024 by 768, 1280 by 800 and 1440 by 900, scale 1 at each on both games):

| | Before | After |
|---|---|---|
| Stub, hand (every size) | 12 px, 26% of the face blank under the words | 16 px, 24% free, half above and half below |
| Stub, reward | 13 px, 22 to 36% | 16 px, 19 to 34%, split |
| Slice, hand, 1024 | 12 px, 4 to 25% | 14 to 16 px, 0 to 6% |
| Slice, hand, 1280 | 12 px, 17 to 27% | 16 px, 0 to 10% |
| Slice, hand, 1440 | 12 px, 21 to 31% | 16 px, 6 to 15%, split |
| Slice, reward | 13 px, 30 to 37% | 16 px, 24 to 34%, split |
| Smallest other text | 14 px on the fight (12 on the slice's reward note) | the same |

The numbers that decide a turn are no longer the smallest text on the fight. A reward card is larger than its short
text at 16 px; its free room is split above and below the words, as a printed card's is. `gfx/input/fill.spec.ts` holds,
on every card of a game's fight and reward frames at the three sizes, that the words fit and are at 16 px or the next
size up would not fit: red on both old builds ("Scaffold Strike ... drawn at 12 px", "Drystone Wall ... drawn at 12
px"), green after.

**5. The keyline through a walk.** The stub's figures are one stand-in drawing each, so they show no double. The stage's
own page (`src/stage/harness`, a duelist with a drawing for each pose and the harness skin's keyline), built to scratch
and driven by Playwright's clock: the hero strikes and walks home; each frame counts the keyline's ink more than 3 px
from any of the body's ink, other figures left out. Over 80 frames, 4391 such pixels before, 857 after (what is left is
the hero's arm overlapping the foe it strikes, by eye its own outline). By eye: before, a dark rim offset behind the head
on the walk home and above the head in the idle breath; after, the outline sits tight (`pw/keyline-before-after.png`).
The same page showed a second fault of this class: a figure that falls into ink drained away and its keyline stood
whole on the floor (`pw/fall-after.png`); the drain now masks both (`pw/fall-after2.png`). Unit:
`test/stage/keyline.test.ts`, the keyline's bounds inside the body's plus the outline's width over a strike, a stretched
return and a breath (the old code fails at its first frame), and a drain (fails with the body-only mask).

**6. A drag through a resize** (stub, a card held at 0.31, 0.40 of its ghost at 1440 by 900): before, after a resize to
1920 by 1080 the pointer stood at -0.83, -0.21 of the ghost, about 130 px off it. After, it holds the same share at every
size. `gfx/input/drag.spec.ts` holds a card through 1024, 1920 and 1440: the ghost is the card's size in its place and
the pointer holds it where it was grabbed, and the drop still lays the card. Red on the stub's old build at 1920 and on
the slice's old build at 1024 (the ghost's size: the slice's cards shrink there, the stub's do not), green after.

**7. OFF's pace.** The rule: with motion off, nothing waits for a move; a number holds as long as it takes to read,
`readMs(n)` = 240 ms (one fixation of the eye) and 60 ms for each digit past the first. The times at OFF, against LIGHT
(unchanged):

| Beat | At OFF before | At OFF now |
|---|---|---|
| Attack (wind-up, step out) | 100 (a man's lead) | 0 |
| Hit of 6 / of 14 | 220 + 76 / 220 + 100 | 240 / 300 (a blocked hit reads its 0: 240) |
| Block gained, heal | 180, 300 | `readMs` of the number |
| Status | 460, next after 180 | `readMs` of the stacks, next after it |
| Arrival | 350 | 240 (its health to read) |
| Fall, pose, card's flight, cut, the light moving | 400; 500 (next after 140); 200 (90); 300; 120 | 0 |
| Walk home after the last hit | 150 | 0 |
| A game's own hold | its ms | its ms: its cue table now reads the level |

A still number at OFF stands only for its cue, so the next on the same plate replaces it and never lies over it. On the
stub, three plays and END TURN at Normal: OFF 3634 ms before, 1445 after; LIGHT 4406 and 4405; LIVELY 4347 and 4355.
`test/stage/timeline.test.ts` holds the rule. The play spec's checks at OFF (nobody breathes, nobody glides) pass in
`pnpm gfx:input` below.

**8. The shell's words** (stub and slice): before, the rarity corner said "A small corner and a diamond. Rarer than a
common."; the settings drawer ended on "ELSEWHERE" over TITLE; with Names on the slice's card faces named none of their
glyphs. After: "Offered less often than most cards." and "Offered least often of all cards." (core's reward roll: a
card offered is rolled rare, then uncommon, else common); "STOP FOR NOW" over "BACK TO THE TITLE"; and Width, Tier, Wall,
Stands, Hit, Seam under the slice's face glyphs (`pw/words-names-on.png`). `test/words.test.ts` (all three fail on the
old code).

**9. The chassis's text.** On the slice's text game with its pack stating the new words (one line in its
`content/index.ts`, scratch) and its course stating `standing` (one line, scratch): "Act 1, day 1 (regular). Health
70/70", "Starving Wolf 1: health 20/20", Rise's note on turn 1 beside "intends Howl: gains 2 Rise" (before: from turn 2),
"Starving Wolf 3 arrives (health 20)", "The Great Tor: health 130/130" for the lone Tor (was "The Great Tor 1: HP
130/130"), and "Exhausted: 0. Standing: 1." with a Cairn standing on block 2 (was "Exhausted: 1"). Typed actions keep a
foe's number, so the parser reads them as before. Units: `packages/protocol/test/chassis-words.test.ts`,
`packages/core/test/standing.test.ts`. The scaffold's pack keeps the chassis's words: stating the new ones there
moved the mechanic contract's fixture text (`packages/sim/test/contract`, which builds on the scaffold and pins "HP" and
numbered foes: four tests went red in `pnpm game`), so I took it back (`797a69e5f`); a new game states them in its own
pack.

## For the checker (lines in files I do not own)

1. **The story line** (`packages/players/bin/session.ts`): import `storyStartsWord` and `wordsOf` from `@yard/core`;
   make `cmdStory(a: Args, p: Played)` print ``No story yet: it starts ${storyStartsWord(wordsOf(p.game))}.``, and call
   it after `const p = ...` in `main` instead of before. The first game states nothing, so its line is unchanged. Then
   `T5-chassis-text` can close.
2. **The scaffold's words, once the contract's fixture states its own**: the fixture (`packages/sim/test/contract/
   fixture.ts`) spreads the scaffold, so `harness/scaffold/content/index.ts` can say `health: "health", foeNumbers:
   "twins", notesOnIntent: true` for every new game only after the fixture's `words` are `CHASSIS_WORDS` of its own.
3. **The contract's words** (`docs/yard/harness/X4-contract.md`, "What HH added"): `Mechanic.standing`,
   `EncounterView.standing`, `Words.health`, `foeNumbers`, `notesOnIntent`, `storyStarts`, and `CueTable.beats`' `level`.
   `mechanic.contract` (`packages/sim/test/contract`) may hold `standing` with a plant: a module that names a card
   outside the exhausted pile, which the observation leaves out (core's `mechStanding` already does).
4. **The facts step** (`loops/facts.ts`): the fan in overlapping wrappers can join the live plants beside `plantVeil`
   (wrap each card in reach in a wrapper reaching over the card before; every card must read about 1). The browser
   spec above already holds it on every `pnpm gfx:input`.
5. **The gate after this merge.** `gfx/cover.ts` is part of the facts module, so its hash moves: a lane's facts written
   before the merge read "examined 0" at its next gate (the HG check's finding 1). Run `pnpm gfx --game delve` in the
   lane after the merge, then `--regate T7`.

## What delve's lanes must change to use it

- **Gameplay** (`games/delve/content/index.ts` words): `health: "health", foeNumbers: "twins", notesOnIntent: true,
  storyStarts: "<when its story first speaks>"`. (`mechanics/course/index.ts`): `standing: (_es, s) =>
  st(s).built.map((b) => b.uid as CardUid)`. The course's own line "Foes, front first: ..." names foes itself.
- **Graphics, before its next graphics loop** (`client/beats.tsx`, `client/test/beats.test.tsx`): two of delve's
  client tests pin the old OFF pace, and go red when the lane takes this branch: "holds a fire that strikes no longer
  than Wren's wind-up" (at OFF the wind-up is now 0, and the fire's `strike` hold is 100) and "winds Wren up ... (motion
  off)" (at OFF a blow lands on its attack's cue). Three lines, tried on the slice in scratch (delve's client tests 172
  of 172, `pnpm gfx --game delve` and `pnpm gfx:input --game delve` green): in `mechBeats`, `{ beat: "hold", ms:
  at.level === "off" ? 0 : HOLD.strike }`; in the test, at `level === "off"` the blow's and the bite's `at` are
  `toBeGreaterThanOrEqual` their attack's, `toBeGreaterThan` at the other levels. Its other holds may read the level
  the same way (fire 200, wall 160, dig 240, ring 160, told 300). (`client/fight.tsx`): its
  own glide of a figure's parts after a walk (an estimate of the director's walk) can go: the parts now wait for the
  figure and fade in where it stands.

## Not built

- The one-line end screen (HG's list): not in this unit's items.
- The first game keeps "HP", every foe numbered and its notes once a status stands: its words state none of the new
  members, and the first game's text must not move.

## The runs at this head

The code under test is `a65bfc5c8` (the trunk `0820ff2a4`, Her Mark 4a, merged at `3d50ef90f` with no conflict; then
the two late asks); later commits are documents. At most two workers, one browser, ports 4911 to 4918.

- **Typecheck.** `pnpm typecheck`: 27 projects clean (the shell's, core's, protocol's and the scaffold client's among
  them).
- **The shell.** `pnpm shell:test` 43 files, 253 tests; `pnpm shell:soak` 3 of 3.
- **The fixture.** `pnpm gfx --game stub` green in 48.9 s: 31 frames, 0 failing, 24 of 24 plants on its own frames.
  `pnpm gfx:input --game stub` green, 19 of 19 (the five new specs among them); the play spec's seed 20 reached title,
  newRun, fight, reward, run, service and ending, its motion checks at OFF with them.
- **Core and protocol.** In `pnpm game`'s fast tests below (4065 passed). Run alone under load, three protocol truth
  tests timed out once and passed run again alone (19 of 19).
- **The second game's slice, in scratch** (`yard/delve/T7` + the trunk + this branch, and delve's three lines above):
  `pnpm gfx --game delve` green (49 frames, 14 of 14 own plants, 10 of 10 carried by the stub); `pnpm gfx:input --game
  delve` green, 19 of 19 (seed 11 reached title, newRun, fight, reward, run and ending). Without delve's three lines its
  client tests are red on the two named.

## How the first game was shown unchanged

- **Nothing it draws changed.** No file under `games/four-dollars` or `packages/client`, nor content-noir. Its client is
  its own: the shell's changes do not reach it.
- **Its words.** Every new member of `Words` is optional and, absent, says what the first game said (`healthWord` "HP",
  `foeNumbers` "every", `notesOnIntent` false, `storyStartsWord` "when the first case closes"); `EncounterView.standing`
  is absent where no module states `standing`, so its observation is as before.
- **Its text, whole, twice.** The full text digest (`notes/x4c-check-tools/text-shard.ts`, two shards; the item "run
  expert regular 1063010" skipped), each base a git archive with its own `pnpm install --offline --frozen-lockfile`:
  before the trunk moved, base `767f176e6` against head `08ede4efb`'s code, 101 of 101 lines the same; after merging the
  trunk, base `0820ff2a4` against head `4e58f8fe2`, 101 of 101 the same (633 s). The digest's lines carry each item's
  behaviour beside its text.
- **Its play.** The trace gate in two shards (`trace-shard.ts`) against the trunk's record: 101 played, 0 differ (the
  trunk's record now holds 1063010). Before the merge, against the old record: 100 played, 0 differ (513 s).
- **Its loop.** `pnpm game --game four-dollars --workers 2` at the merged head: ok, 38 of 38, in 232.5 s; fast tests
  4065 (22 skipped), harness tests 233, screen check tests 167, briefs 73, story 42, the wiki's 360 pages, the art check
  47. The first run at `08ede4efb` was red on two steps: the mechanic contract's four text tests (the scaffold's new
  words, taken back in `797a69e5f`) and the art check on three accepted screens that were git LFS pointers here; I
  pulled those three (`git lfs pull -I` on `screen_cleared`, `_office`, `_rooftop`) and the run after was ok 38 of 38.

## Open

- A foe's plate stays home while its figure steps out to strike and walks back (by design: it returns); the presence
  change covers a move to a new place only.
- The cover reading's plant runs in `pnpm gfx:input` on a page of its own; the facts step's live plants do not lay it
  (checker line 4).
