# T7 r5 p0: integrator

Stage T7 (the slice) of `only-skating`, round 5 (an again round, shape `build`), 2026-12-20. Lane: graphics. Paths are
from the lane's root (`yard/...`, `docs/...`, `art-runs/...`) or the run folder (`run/...`); `client/` is
`yard/games/only-skating/client/`.

## In one line

The seven units' work is joined in one change on the lane, with the trunk merged in. The slice plays in the kept
`vigil` look on the 3D stage, on the desk and on a phone. Every rule word and every thing with a meaning explains itself,
and holds and nests its explanation. A card's upgrades show in its held explanation. The join found eight faults, and
I fixed each one with a regression test. What is left: the phone form's polish (three phone gates), the look's band, the cold read's list,
and four harness gaps, each filed as an ask.

## What I joined

Each unit's result is its own checkpoint, naming its paths: `architect` (the contract), `story` (with `--amends` on
`docs/yard/only-skating/story/synthesis.md`), `look`, `fight`, `pages`, `phone`, `words` (`wiki/terms.ts` named by file,
since the folder is outside the declared paths), and `frames`. Then the trunk went in
(`merge(only-skating T7): the trunk into the lane`). T5's tuning had not landed, so no content changed. But the shell had
gained explanations on demand (held and nested explanations, `GameClient.upgradesOf`, `data-thing`). They answer this
stage's asks `T7-held-tips` and `T7-upgrade-peek`, and the runner's gate would have merged them anyway. My fixes are the
`integrator ...` checkpoints after it.

## What the join found, and what I did

| # | Fault | Fix | Regression test |
|---|---|---|---|
| 1 | The Last Park drew the Deep End's set and plate. A caller holds the park's case id as core keys it (`a4_park`), and core deals it in act 3 (ask `T7-park-place`) | `shape.tsx placeOfFight` puts the id's dashes back. `table.tsx placeIn`'s workaround is gone | `test/shape.test.tsx` "stands the Last Park's case in the Last Park by the id core deals it under" |
| 2 | The run bar said "ACT 3 The Deep End" over the Last Park (the frames unit's finding) | `bar.tsx actShown`: the park's fight is Act 4's, on the desk bar and on the phone bar | `test/facts.test.tsx` "name the Last Park's act on the run bar as Act 4, on the desk and on a phone" |
| 3 | `pnpm gfx` read the bar's blessings as "2222" against the 8 she holds. The four god marks sat in one marked region | Each god's count is its own number (`VALUE.blessingsOf`; facts `truth` gives `blessings:<god>`) | `test/facts.test.tsx` "mark each god's count on the run bar as its own number, which the truth gives" |
| 4 | The pages unit's right-click panel (`peek.tsx`) took the right click, so the shell's held explanation never opened on an offered card. The explanation walker (`gfx:input` `explain.spec.ts`, rule 7) reads that as "a right click held no explanation". The open panel also covered the reward's Skip (`pnpm gfx`, frame `reward-peek`) | The shell's way now does it. A face carries its card's id and tier (`table.tsx faceOf`), and `index.tsx upgradesOf` reads `turn.tsx upgradeFaces`: core's printed next tier, then the pack's tiers. `peek.tsx` and the frame `reward-peek` are removed | `test/peek.test.tsx` (rewritten: the upgrades the shell is given on the reward, the Shop and the fix). In the browser: explain.spec's two upgrade tests pass |
| 5 | The resize sweep (a gate) caught the fight jumping. Between 1229 by 730 and 1254 by 725, the cold open's troopers moved about 100 px, and the window explained 48. A perch took a trooper once there was room (B5.13-resize) | `table.tsx pinsOf`: each fight's perches are chosen once, at 1440 by 900, among the foes a perch is for (a boss, a hard fight's lead, a Bailiff). `rooms` bounds the one share every figure is drawn at, so the chosen perches always fit and their heads stand under the stage's top | `test/fight.test.tsx` "keeps every foe on the same floor or perch as the window is resized, on every set" (it failed before on the troopers and on the Last Park). The sweep passes now |
| 6 | Three crawlers leave Scuff the tallest figure. The stage draws her picture at about 0.92 of her layout height, so `screen.figure-size` read her at 20.2% of the screen against its 20.8% | `table.tsx LEAST_TALLEST` 0.22 to 0.23 | `test/fight.test.tsx` "draws a small crowd's tallest figure big enough that the stage's drawing of it stays over the figure check's line" |
| 7 | On a phone, the map key's four party faces were anchors of words at 20 by 20, under the press floor (the phone run stopped on the map) | `grid.tsx KeyFace` is a picture on a phone. Each fight's stop names its party | `test/phone.test.tsx` "anchors no words on the key's party faces, which are pictures on a phone". The phone run's map now has nothing under the floor |
| 8 | A card too dear to play wore `data-control="aim"`, the control the walker presses as a card picked up for its foe. Its click picked nothing up (explain.spec "a hand card is picked up by a click on a word") | `fight.tsx AimButton`: a card with no play is `hand-card`. Only a card with a foe to pick is the aim | `test/hand.test.tsx` "is no aim: its control is not the one a card picked up for its foe wears" |

Also: `line.tsx` exports `SPOT_WORDS` and `GOD_TRICK_WORDS`, and `phone/line.tsx` imports them, so one copy of those
words remains (the phone unit's open item 3). `offer.test.tsx` reads the bar's blessings region after fix 3.

## The loops

On the last full build (`f4cb4fadb`, which holds every fix except 8). Logs are in my scratch folder.

- **`pnpm gfx`:** typechecks and the shell's tests pass. The client's suite passes, 25 files. Frames: 147 frames and
  163 pictures, 3 failing. All three are a scene over the run page (`scene-a1-home`, `-2`, `scene-a2-home-2`) counted
  over the run page's 48 words. 37, 37 and 15 of those words are under the opaque scene panel, and read off the scene
  alone the pages hold 21, 25 and 36. That is the harness's reading (ask `T7-covered-words`). Facts: 147 frames at five
  sizes, 588 phone pages, 33 of 33 plants shown. Phone run: 12 passed, and 3 timed out at load 45 to 85 (`page.goto`
  at its 5 minutes, WebKit's whole run at its 20 minutes, and the step aside in both browsers). A touch run in Chromium
  reached every page kind, with 337 touches and no mouse or key.
- **`pnpm gfx:input`:** the resize sweep passes on all eight page kinds, and so do 56 specs, start among them. Red:
  - `drag.spec`: the line's ghost keeps its first size when the window is resized. The shell's refit follows cards
    alone (ask `T7-drag-refit-thing`).
  - `stage-contract`: a replay's picture differs at frame 24 (ask `T7-stage-warmup`, open since r1).
  - `play.spec`: hit its 20-minute limit at load 45 to 85.
  - `explain.spec` (three tests): run again alone on the final tree. The upgrade tests, held explanations, the hold
    key and the foe's turn pass; the hand-card tests skip, since no card takes a foe; "every word, thing and card on a
    fight keeps the rules" passes with no fault in 61 s, against the default limit of 60 (ask `T7-explain-walk-time`).
- **`pnpm game --game only-skating`:** ok. Every red step was a timeout under load, and each passed when run again
  alone.

## The composed screens, the stage sample, the art handoff

- **Screens:** `node games/only-skating/art/screens.ts` on the final build wrote 35 composed screens (seven tags at five
  sizes) into `art-runs/yard-only-skating/final/vigil/screens/` and 165 scenes into `scenes/`, with the Theatre drawn.
  Checkpoint `integrator screens`. The art check fails the band (`art.screens`):
  - the boss screen's figure band is over at every width (13.6% against 12.1% at 1024);
  - the home, the offer and the run page are dim (strong colour 0.7% to 4.3% against 6.9%), and the home is under
    3.83 hues at two sizes;
  - 38 of 83 figures lose their outline on their ground;
  - 111 of 165 scenes fall outside;
  - the act seams' stand-ins lead orange (66% to 78% of their saturated pixels; L58).
  These are the look's.
- **Stage sample:** `run/results/T7/r5/p0/stage-sample.json`: the layout at 1440 by 900 and 1024 by 768 (four figures),
  a whole turn of four steps, and a multi-target landing (16 cues). The multi-hit act is the same landing, because the
  first fight's troopers each hit once (ask `T7-sample-from`, open).
- **Art handoff:** `run/results/T7/r5/p0/art-handoff.json` and `.md`, written again after the units. Style `vigil`: 235
  keys, 51 with a final, 184 with nothing, and 27 finals that no key names. Since the architect's handoff: nothing added,
  dropped, renamed or reworded, and no final gained or lost.

## The gate

`pnpm yard check --stage T7 --game only-skating` in the lane, on facts taken from the final tree (`d75b0d10f`): 26 pass
and 7 fail. The runner's gate makes its own records again after its merge; this is my reading.

- **Pass:**
  - gates: `page.credits-shown`, `page.every-card-renders` (49345), `page.says-true` (179695), `screen.dress`,
    `screen.figure-size`, `screen.glyphs`, `screen.hand-veiled`, `screen.harder-way`, `screen.installed-card-seen`,
    `screen.intro-pictured`, `screen.map-shows-ahead`, `screen.money-always-shown`, `screen.pending-choice`,
    `screen.phone-turn`, `screen.resize-sweep`, `screen.scene-shown`, `screen.text-contrast`, `screen.text-size`,
    `screen.tip-every-control`, `screen.truth`, `screen.words-at-rest-fight`;
  - band: `content.card-words`;
  - advisory: `page.look-alike`, `screen.covered`, `research.*`.
- **Fail, gate:**
  - `screen.phone-press-size`: 150 shown, and more. 92 are the shell's rarity corner inside a card (ask
    `T7-rarity-phone`). The rest are ours:
    - a plate pressed by its neighbours on the boss and Last Park frames (the Pay Wagon's 96.5 by 30 of 170 by 44);
    - UNDO covered to 48 by 14 under a pending choice (`whistled`);
    - the bar's Rules, Map and Deck, and "You owe 1 debt", cut by 1 to 4 px;
    - Skate with her at 82.5 by 35 at 932 by 430;
    - the Bailiff's sign and god mark nested as anchors.
  - `screen.phone-fits`: 150 shown:
    - rules text under the phone's 12 px on small cards (the Shop, `line-open`);
    - card names cut ("Handplant", "Feeble", "Brace");
    - the act's page stops past the bottom of its scroller with no end in sight;
    - "Hard fight" and "Shop" cut in the run page's key.
  - `screen.phone-no-hover-only`: on a phone, a hold on the line opens its Grind cell's words, not "Your line"
    (`fight`).
  - `screen.clipping`: "Handplant" cut by 1 to 2 px in the hand at 1024 by 768 (`last-velvet`, `last-receiver`). The
    shell's name fit stops at 1 CSS px over, and the check reads a cut at over 1 px (ask `T7-name-fit-scale`, open).
- **Fail, band:** `art.screens` read nothing in the lane: the screens were composed on the build just before the
  screens' own commit, and the check reads the client under the root after it. The runner's gate composes them again.
  The art check on them failed (see the screens above).
- **Fail, advisory:** `screen.words-at-rest` (the three scenes over the run page, ask `T7-covered-words`, and the pages
  the frames unit named) and `words.cold-read-list` (below).

## The cold read

`node harness/readers/stage.ts --game only-skating --question words`, last: three readers seated and trusted
(claude-opus, codex, claude-sonnet). The route holds 442 lines. This run asked 120 of them, its bound, so 360 answers
are filed and 321 lines are left for the next runs. Every entry of `words.cold-read-list` is in
`run/results/T7/r5/p0/integrator-cold-read-list.txt`: 388 entries, of which 321 answered the line as it stands. The rest
are the fixer's:

- **Would cut (54):** mostly control tooltips that say what the control is ("Deck 10", "Map", "Close"), which row
  B5.4-tip-every-control requires (ask `T7-tip-cut`, open). Also the act's place on the bar, the blessing names "More"
  and "Again", and the DON'T scrawled on the gift, which a reader reads as words.
- **Does not read cold (12):** the stash's parts and blessings use "grind", "bar", "symbols" and "debt" before the
  player knows them; "Walk on, for take no more" (core's own control words); the map key's kinds "Hands" and "Flip".
- **A finding of the join:** "Nice line down the steps." reached the readers as "Nice", "line" and "down the steps.",
  each one cut. The terms (`wiki/terms.ts`) mark "line" as a rule word inside Velvet's speech, so the shell draws it as
  a rule word in small capitals mid-sentence, and the route reads the parts apart. A spoken line should not mark rule
  words: the fixer narrows the terms' forms, or the harness keeps story captions unmarked.

## Carried and dropped

- **Carried:** every unit's work as its report says, and the base T4 r4 left (the line, the landing marks, the priced
  ends, the beats, the walked run of frames).
- **Dropped:**
  - the pages unit's upgrade panel (`peek.tsx`) and its frame `reward-peek`, for the shell's held explanation;
  - plain foes on perches: only a boss, a hard fight's lead or a Bailiff perches now, chosen once a fight.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | I merged the trunk before the loops, though T5's tuning had not landed | Wait for T5, as the plan said | The trunk's shell gained the explanations two of this stage's asks wait on, and the runner's gate merges the trunk before it reads anyway | Nothing to undo: the merge holds no content change |
| 2 | Cards show their upgrades in the shell's held explanation, and the game's panel is gone | Keep the pages unit's panel beside the shell's | The panel took the right click the walker reads (rule 7) and doubled a finger's hold on a phone. The coordinators' note asks a game to drop its peek when it gives `upgradesOf` | Bring back `peek.tsx` from checkpoint `pages`, and drop `upgradesOf` in `index.tsx` |
| 3 | Only a boss, a hard fight's lead or a Bailiff stands on a perch, chosen at 1440 by 900 | Any foe perches where there is room, as the fight unit built it | The resize sweep, a gate, fails a foe that jumps. The plan said "a boss or a hard fight's lead on the first perch" | `table.tsx pinsOf` |
| 4 | I did not hide the page under a scene to pass the words count | Draw nothing under an opaque scene | The count is the harness's misreading (ask `T7-covered-words`), and the brief says never to do by hand what the harness should do | Answer the ask |

## Asks

- **Filed to the harness:**
  - `T7-covered-words`: `pnpm gfx` counts words under an opaque scene panel.
  - `T7-rarity-phone`: the shell's rarity corner is its own 22 to 28 px anchor inside a card on a phone. That is 92 of
    `screen.phone-press-size`'s first 150 faults.
  - `T7-drag-refit-thing`: a dragged thing that is not a card keeps its first size through a resize.
  - `T7-explain-walk-time`: the fight's explanation walk needs about 61 s, against the default 60.
- **Answered here:** `T7-park-place` (fix 1). `T2-client-pins`: the pages unit took part 1, and the look and frames
  units took the stand-ins and frames of part 2.

## Open

1. **The phone form fails three gates** (`screen.phone-press-size`, `screen.phone-fits`, `screen.phone-no-hover-only`),
   as listed under the gate. Apart from the shell's rarity corner (ask `T7-rarity-phone`), these are the phone unit's
   pages, line and bar, with the shell's small card faces. They need a fix round.
2. **`screen.clipping`:** "Handplant" is 1 to 2 px too wide for its 120 px hand card at 1024 by 768 (ask
   `T7-name-fit-scale`).
3. **The look's band (`art.screens`):** the boss screen is busy; the home, the offer and the run page are dim; outlines
   are lost on the ground; the act seams' stand-ins lead orange (L58).
4. **`pnpm gfx` is red on three scene frames.** Words under the opaque panel are counted (ask `T7-covered-words`). The
   stage's end loop is `pnpm gfx`, so it stays red until the ask is answered.
5. **`gfx:input` drag:** the line's ghost keeps its first size through a resize (ask `T7-drag-refit-thing`). Also the
   stage contract's replay picture (ask `T7-stage-warmup`).
6. **Carried open from the architect and units:**
   - no run reaches Act 4 (ask `T2-fourth-act`);
   - a won run has no ending pictures (ask `T7-act3-ending`);
   - the Shop's removal shows the deck before a click (ask `T7-removal-back`);
   - on the 3D stage every trick is one blend and Velvet does not hang (ask `T6-cinema-pose`);
   - the Receiver walks in from the right (ask `T7-rise-in-place`);
   - the two hard fights and the Lantern Men are not in the game (ask `T7-page-adds`);
   - the feats' figures rest on no rule (ask `T7-feat-rule`).

## Left

- The phone gates' fix round, the look's band and the cold read's list: the fixer's.
- The phone run's three timeouts, and `play.spec`'s, each to run again alone at an ordinary load (load 45 to 85 here).
- The lookers' play of `--build`, by mouse at 1440 by 900 and 1024 by 768, and by touch at a phone size.
