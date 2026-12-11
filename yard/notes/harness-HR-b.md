# HR-B: the shell and the client template (2026-12-10)

For the owner. You said: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes." What a new game's screen now gets that it did
not, with nothing to write for it:

- **A scene plays on screen as the run reaches a row of its map.** Its picture fills the window, its lines stand under
  it, CONTINUE goes on. A save taken on it opens on it again. A game whose story sets scenes on its map and whose
  screen never shows one now fails its slice.
- **The map says what a route leaves behind.** A hard room walked past is marked on the map, the bar counts them, and
  the last fight shows how many more wait there and who, so a course is planned knowing its later cost. A game draws the
  mark in its own picture (the Beast's chalked arrow).
- **A relic is offered as itself**: its picture, its name and what it does, with LEAVE beside it, and the relics you
  hold stand in the top bar. Before, each was a button that read "TAKERELIC".
- **A hand of fifteen fits a 1024 by 768 screen.** Past five cards the hand fans: each card shows its number and its
  symbol down its edge, nothing cut; pointing at one, tabbing to it or touching it shows the whole card over the row;
  a second touch plays it.
- **A fight whose figures are drawn too small to read fails.** A screen that shrinks its figures while every word and
  button still fits no longer passes.
- **The template now builds a game's first play without work-arounds.** I built one by the slice stage's own recipe,
  dressed like the Beast's video, on a map with scenes. It ran into eight problems a new game would have had to work
  round, and the bench fixture showed a ninth; each is fixed (below).

Branch `yard-hr-b`. Notes: `harness-HR-b.notes.md`.

## The ask answered

- **beast T3-hand-fan** (3aa89cf92, 4da2bc91b, f8bf62cc6): past what stands side by side the hand fans, every card but the last
  drawn by its spine (its cost or the game's own cost mark, and its glyph; no word), each spine at least 32 px wide; the
  whole face over the row while pointed at, focused or picked; a first touch on a spine picks the card, a second plays
  it; the template's row at 1024 by 768 holds eighteen at full size. Its test is the template's frame `fight-hand-15`
  and `gfx/input/hand.spec.ts` at 1024 by 768 and 1440 by 900. **Not mine: "the text game lists such a hand"** is the
  protocol's (HR-A).

## Each item

### 1. A row's scene on screen (60f8ea213)

Reproduced at the base (a sparse scratch worktree at 1ef5f9e4e): the map fixture's settled plan drawn by the template
showed no scene, and the new check failed it: "the game's content declares 5 scenes by row of its map and no recorded
page plays one".

- **Data**: `FactsTable.scenes(obs)` (game.ts) states the scenes the run plays now as `SceneFacts { id, lines }`
  (page.ts), carried in `GamePageFacts.scenes`. The panel is named `scene:<n>` (`SCENE_OVER`), its picture from 1.
- **Drawn**: the shell's `ScenePanel` (ui/Frame.tsx, over HP-B's `SceneWindow`) from the template's `Views.over`, one
  picture at a time, in the frame's window or the page under the bar; lines by who says them (a narrated line by
  none). The slice counts the pictures gone on from (`Local.scene`) and every step starts again. The page under any
  panel is now inert, as under the introduction (App.tsx).
- **Frames**: `scene-<ids>` with `scene:<n>`; every other scripted frame stands past its scenes.
- **Check** `screen.scene-shown` (row B5.14-scene-shown, the owner's "We should have cutscenes in between acts"):
  fails a stated scene not drawn whole in its window, and a game whose content declares scenes and records no page that
  plays one. Plants `screen.scene-undrawn`, `screen.scene-unrecorded`. Pages under the introduction are not read (the
  first row's scene follows it).
- **Shown**: `games/stub-plan` (below) at 1024 by 768, 1280 by 720 and 1440 by 900 (`packages/shell/gfx/out/stub-plan/
  shots/scene-*`); the check passes 25 pages. Tests: `packages/shell/test/template-map.test.tsx`,
  `harness/checks/screen/test/scene-shown.test.ts`.

### 2. What a route left behind (60f8ea213)

- **Data**: `MapStopFacts.left { says }` on a stop walked past whose case set a flag as it was walked past
  (`MapRules.passed`) that a fight reads (an enemy slot there only with the flag), held in the run's flags;
  `MapStopFacts.waits { n, says }` on the act's last fight, chosen by the run's flags as the core chooses it. All from
  what the core already shows: a stop's `been`, the name it gives a passed stop's case, the run's flags, the pack.
  The template's `behind.ts` (plain TypeScript, any pack) computes them; `layerOf` puts them on the map.
- **Drawn**: the shell's `RunMap` draws a mark beside the stop, never faded with it (`data-stop-mark`, `data-mark-of`,
  `data-mark-n`), in the game's glyphs (`RunMap.marks`) and the skin's hot ink; the stop's tooltip says it too. The
  count stands in both run bars (`left-behind`, held to the facts' truth).
- **Check**: `screen.map-shows-ahead` fails a declared mark not seen, a count not the declared one, and, reading the
  game's content against the declared map, a passed stop whose case leaves a flag a fight reads that the map does not
  mark, and a last fight it waits at that says nothing. Plant `screen.map-left-unmarked`.
- **Shown**: stub-plan's `run-map-1-5` onward (the fixed policy walks past a hard fight on day 5): the mark on it, "1"
  at the Boss, the bar's count. Tests: `games/stub-plan/test/behind.test.ts` (on the plan, twelve seeds),
  `packages/shell/test/run-map.test.tsx`, `harness/checks/screen/test/map-left-behind.test.ts`.
- **Set aside**: a later fight on a stop other than the act's last that reads the flag. The map does not show an ahead
  stop's case unless its kind names it, so only the last fight can say what waits.
- **Found on the way**: RunMap's key named a kind, not a word: on the plan it read "Fight, Unknown, Fight, Stores,
  Unknown, Rest, Hard fight, Shop, Fight, Fight, Boss". It names each word once now (test in `run-map.test.tsx`).

### 3. A relic offered (60f8ea213, 4da2bc91b)

The shell's `ThingOffer` and `ThingHeld` (ui/Offer.tsx), as the first game's reward page lays out a relic (its
`RelicOffer`): the picture (`relic/<id>`; the template's stand-in is a medallion), the name, what it does as rules
words, the whole the button that takes it; LEAVE beside it; one, two or three side by side. The relics held stand in
both run bars, each saying its name and text when pointed at. Shown: stub-plan's `reward-relic` and `relic-taken`
(a prize stop taken aside once by the scripted run). Test: `template-map.test.tsx`.

### 4. A stage too small to read (3aa89cf92)

The walker records the stage's figures' drawn heights (`PageRead.stage.figures`, from `__yard.stage()`). New check
`screen.figure-size` (row L57-figure-size): on every fight at rest, the tallest figure stands at least half the art
check's figure band, the rows 430 to 880 of a 1080-row screen where a composed screen's figures stand
(`tools/art/check/measure.py` `BAND_ROWS`), so 20.8% of the screen's height. A test holds the two numbers equal. Plant
`screen.figures-shrunk` (figures a tenth of the screen). The template's figures stand 31% to 39%; stub-plan, 370 pages,
pass. A page with no stage is not read, and a game with no fight read is blind. "Half the band" is my line: the HP
check's window shrunk to 40% drew figures a few pixels tall, far under it, and every shipped layout stands well over it.

### 5. A hand of fifteen (3aa89cf92, 4da2bc91b, f8bf62cc6)

Reproduced at the base on the stub with a scripted hand of fifteen: at 1024 by 768 each card was a 37 px strip with cut
text ("Dea", "Ga"), no name, and 32 words at rest over the owner's 30; the frames runner failed it at three sizes, and
`hand.spec.ts` failed 4 of 6 on the base's build.

- **Data**: the shell's `handRow(n, room, card, gap, least) -> HandSlot[]` (ui/hand.ts; `spine` per slot), Card
  `spine`, `SPINE_LEAST` 32, `CARD_LEAST` 64 (past what a row holds, cards draw narrower to that, then spines narrow).
- **Template**: the row fans past what stands side by side; the peek shows the whole face over the row while a card is
  pointed at, focused or picked (no pointer, under the page's panels, drawers and tips); a first touch on a spine picks,
  a second plays; Enter plays the focused card. Every hand card is one fan for `screen.covered` (`data-fan`); the walker
  counts a card of its own row over a card's middle as a fan, not a cover. The gesture driver (`gfx/drive.ts`
  `seenPoint`) presses a control where it is seen, as a person presses a fanned card.
- **Held by**: `hand.spec.ts` (every card in sight, no card word cut or covered, words within 30, edges their own, no
  covered control; each card's face shown by pointing, by Tab, by a touch; a second touch plays; Enter plays), at both
  sizes; `test/hand.test.ts`; the frames runner on `fight-hand-15` at three sizes.

### 6. A new game's slice by the recipe (4da2bc91b, 41268009b, f8bf62cc6)

`games/zz-hr-t7`, a scratch game never committed and removed: the template copied, the plan's pack re-exported as its
content, `DRESS` filled in its copy of dress.tsx as the recipe says, then steps 3 to 8 of harness-X5.md "A game's T7".
What a new game would have had to work round, each fixed with a test or a spec:

1. **A filled dress drew no frame.** index.tsx never handed the dress's window to the shell, so the page round it, the
   stage's clip and the introduction's window were missing (stub-frame worked round it by composing its own client).
   `clientWith(dress)` now does both; stub-frame uses it. Test: `template-map.test.tsx`.
2. **dress.spec held every framed game to the frame fixture's own dress** (its face, "watching", "liked", "kept",
   `?dress=over`), and its clear-ink test found END TURN's words only in the fixture's markup. It reads any framed game
   now; the fixture's own checks run where the game says it plants its dress (`__yard.game.dressPlants`).
3. **intro.spec** held that nothing is over the page after the introduction; the first row's scene follows it.
4. **start.spec and tip-open.spec** picked a run page under a scene and clicked a stop through it.
5. **play.spec** opened the settings through a scene a reload opens on again.
6. **fan.spec** read the cards of a fight under a scene.
7. **The bench's adapter to the template's model** lacked the scene count; the shell's own typecheck did not reach it.
8. **A relic offer stood 198 px wide** in a 380 px slot (its row shrank to its content).
9. **The bench fixture's own hand** (a game in the second game's shape, its own fight) overlapped as the template's did:
   fifteen cards cut and 31 words at rest. It lays its row with `handRow`, spines and the template's peek now; and
   `hand.spec` asks keys and touch of a hand whose cards are pressed, not of one played by dragging alone.

Older than HR-B and fixed on the way: the bench's frames held at a moment of action used the template's play keys,
which the bench never makes ("That is no longer possible", 30 failing frames at the base too); they are left out.

After them: `pnpm gfx` green, every T7 screen gate passes (`yard check --stage T7`); what fails is the game's own work
(no art run, no cold read). The runs table below has the final numbers.

Not fixed, found: `screen.truth` compares a `data-value-of` number only where the game's truth states its field, so a
dress item that names a field the facts do not state (the scratch game's "day") is held to nothing.

## The fixture: games/stub-plan

The map fixture's settled plan (`games/stub-map/content/plan.ts`: scenes by row, a Stores prize, hard fights whose
flags the Boss reads) is not stub-map's manifest pack, and stub-map's folder is HR-A's. `games/stub-plan` is a manifest
(pack: the plan; client: the template itself, so it follows the template) and its own tests. Set aside: changing
stub-map's pack (its sims and route bands read it).

## For the checker

- Ledger rows appended, no other touched: `B5.14-scene-shown` (holder `screen.scene-shown`), `L57-figure-size`
  (holder `screen.figure-size`). `screen.map-shows-ahead` gains plant `screen.map-left-unmarked` (row LN22).
- A line for the stage text `harness/stages/T7.md` (HR-C's) if wanted: "a run that plays scenes on its map, a hand larger
  than a row, a relic choice and a dressed window are drawn by the template; keep them when you replace its parts".
- The answer to the ask, run from the trunk's `yard/` after the merge (safe twice):
- `pnpm yard ask --game beast --answer T3-hand-fan --by harness --how "past what stands side by side the hand fans: every card but the last drawn by its spine (its cost or the game's own cost mark, and its glyph, no word), at least 32 px wide; the whole face over the row while pointed at, focused or picked; a first touch on a spine picks the card and a second plays it; the template's row at 1024 by 768 holds eighteen at full size (packages/shell/src/ui/hand.ts handRow, ui/card/Card.tsx spine; harness/scaffold/client/fight.tsx; the template's frame fight-hand-15; packages/shell/gfx/input/hand.spec.ts at 1024 by 768 and 1440 by 900; HR-B 3aa89cf92 4da2bc91b f8bf62cc6); the text game's list of a large hand is the core's"`
- The third game's T7 copies the template and gets items 1 to 5; it gives its own glyphs for the marks (`MARKS` in
  grid.tsx: its chalked arrow), its own relic pictures (`relic/<id>`), and its scenes' pictures (`scene/<id>` or what
  its plan names).

## Runs

At the head with the trunk merged (cc8387312, Her Mark's Act 2; then 8758c8f71, run records and LN72 alone, after which
the ledger check and the harness suite were run again: ok, 380 passed) and every change in, from `yard/`, one browser at a
time, 2 workers, `TMPDIR` in scratch; the machine's load stood between 15 and 150 (other sessions' labs and stages
held the worker lock). Logs: `yard-hr-scratch/b/final/m/`.

| Command | Result |
|---|---|
| `pnpm typecheck` | clean but `games/delve/client` and its test (the trunk's own `table.tsx`, as HP left it) |
| `pnpm yard ledger check` | ok |
| `vitest --config packages/shell/vitest.config.ts` | 324 passed (313 at the base) |
| `vitest --config harness/checks/screen/test/vitest.config.ts` | 229 passed (215 at the base) |
| `vitest --config harness/test/vitest.config.ts` | 380 passed |
| `vitest --config harness/brief/test/vitest.config.ts` | 84 passed |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 31 passed (464 s) |
| `pnpm game --workers 2 --game four-dollars` | ok in 357 s; fast tests 4,310 passed, 22 skipped; wiki check 364 pages |
| `pnpm game --workers 2 --game stub`, `--game stub-map` | ok in 319 s and 321 s |
| `node packages/sim/bin/text-digest.ts --sample --workers 2 --against packages/sim/test/text/digest.txt` | the same text |
| `node packages/sim/bin/trace.ts --workers 2 --game four-dollars` | 101 items, 0 differ, identical (1,017 s) |
| `pnpm gfx --game stub-plan`, `gfx:input`, `yard check --stage T7` | green, 97 frames; 43 passed, 6 skipped (the dress specs: no frame); every screen gate passes (scene-shown 25 pages, map-shows-ahead 45, figure-size 375) |
| the same on `stub-frame` | green, 34 frames; 49 passed; every screen gate passes but `screen.harder-way` on the lead board ("a page with one choice"), as at the trunk |
| the same on `stub` | green, 34 frames; 43 passed, 6 skipped; the same, `screen.harder-way` as at the trunk |
| the same on `stub-map` | green, 34 frames; 43 passed, 6 skipped; every screen gate passes |
| the same on `bench` | green, 26 frames (its moment frames left out); 32 passed, 17 skipped (no frame, no intro, a hand played by dragging); `screen.harder-way` as the stub, and `screen.intro-pictured` (the bench declares no introduction, at the base too) |
| the same on the scratch slice `zz-hr-t7` (removed) | green, 97 frames; 47 passed, 2 skipped (the fixture's own dress plants); every screen gate passes |

Not screen gates, failing on every fixture by what a fixture is: `art.screens` (no art run) and the cold read's
advisory (no readers asked).
