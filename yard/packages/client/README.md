# @yard/client

The browser game: a static site that runs the core's `step`, `legalActions`
and `observe` in the page and animates each step by replaying its event log.
The design is [docs/yard/noir/ui/SPEC.md](../../../docs/yard/noir/ui/SPEC.md);
this file says how the code is laid out and how to work in it.

## Commands

Run each command from `yard/`.

| Command | What it does |
|---|---|
| `pnpm client:dev` | Syncs the art, renders the sounds and starts Vite on port 4317. |
| `pnpm client:build` | The same syncs, then writes the static site to `packages/client/dist/`, and copies the wiki (`pnpm wiki:build` writes `packages/wiki/dist/`) to `dist/wiki/`, where the WIKI button and the inspect panels link. Every URL is relative, so the site works from any subpath. |
| `pnpm client:test` | Runs the client's Vitest suites (`test/`). `pnpm test` runs them too. |
| `pnpm client:e2e` | Builds, serves `dist/` under `/play/yard-noir/`, and runs Playwright (about 15 minutes). `e2e/act1.spec.ts` plays a won Act 1 run, a run that ends in a death, and every executable example, every action by clicking the real controls; after each action the page's observation must equal a Node copy's, the drawing must end where the state is, what the page shows (read back from its data attributes) must equal the observation, and no console error or missing, silent or late sound may appear. Its last test fails when a row of SPEC §8.5 or a sound of §8.7 never played, and writes `shots/cue-census.json`. `e2e/acceptance.spec.ts` takes SPEC §15's shots into `shots/acceptance/`, checks every line a page can answer, and writes `shots/acceptance.json`. `e2e/faces.spec.ts` measures every card face, plain and upgraded, at both hand sizes and the inspect size, every lead at a board's narrowest card, and the 1280 by 720 layouts, through `__yard.gallery`. `e2e/verify-fixes.spec.ts` replays the defects of `yard/VERIFY-client.md` through the page's controls, and `e2e/verify-b.spec.ts` measures those of `yard/VERIFY-client-b.md` at the sizes they were found at (plates, bubbles over heads, the big enemies' sizes with no bubble over a face or another bubble, the runner's Advance and the rival's meter, Paired cards, a filled step's on-fill tooltip, the inspect panel, END ANYWAY, Strand at Room 9's desk). `e2e/band.spec.ts` photographs the case band on every reference state and the two-way, meter, optional and on-fill states at the three sizes, opens tiles' tooltips by hover, focus and long-press, checks that a staged spend's ghost pips are where the end of turn puts its symbols, catches PASSED as a case is passed by fighting, and measures the band's palette. `e2e/stage.spec.ts` reads the whole-picture stage back from its probe at 1440 by 900, 1280 by 720 and 1024 by 768 (the picture the box's width with at most 12% of its top above the screen, every figure's feet on its 82% line, the hand over its bottom edge) and checks that it rains exactly where the art's manifest says, still under reduced motion and without WebGL. `e2e/stage-v2.spec.ts` photographs the staging (audit 5.3 C3) on every reference state and the stage's own states at the three sizes, and holds it to the observation: Augie at his step's spot in its pose, every fighter's feet on the 82% line and everyone else's on their spot, no face under a figure in front of it or under a chip, a plate, the tell, the line or the band; with five enemies, a big one, a bystander and a line, every chip row over its own enemy's head, the line's tail at its speaker's face and nothing touching; a rat knee-high; an aimed card dropped on a bystander or a waiting figure springs back and one with no target plays, and pointing says who (audit 5.6 item 3); a card dragged at a target stands lifted in its place, the ring and the line on its target, nothing over the target's plate, chips or tag, and no drop zone's frame or label over a chip row (an aimed card draws no PLAY frame; the aim's rings are its zone); every legal spend staged under an opening line, the line over no chip row, and on every Act 1 case's first turn its tail's wedge over none; a wave waiting at a way's opening with its head in it; the room's chips in no enemy's column; with every legal spend staged through the cellars and the Jungle, no row of what is off the fight line (the room's chips, a tell, an arrival a spend brings) in a fighter's column or on another; a cut from a mirrored plate to an unmirrored one (the School) drawing the new plate over the picture; a by-then mark over neither its number nor a rider; Augie walks to the step he works; the picture cuts to the reverse shot through its dip on the beat's event and not before; the aim preview's tag; the stage's palette. `e2e/cases.spec.ts` photographs every Act 1 case's first turn into `shots/v2/a4/` and holds Augie's drawn pose and spot to the observation. `e2e/run-words.spec.ts` plays a won run at 1440 by 900 and a lost one at 1024 by 768 from the title and holds every screen between fights to its words (`words.ts RUN_TARGETS`), into `shots/v2/run-words.json` and `shots/v2/r4/`. `e2e/stage-play.spec.ts` plays the first case, the cellar and Big Sal's office from their first turn to their last at 1440 by 900, in lockstep with a Node copy, and photographs every turn into `shots/v2/play-*.png`. `e2e/plan.spec.ts` stages spends in the page (Talk terms bringing Big Sal in, a closing spend, Read the debts, a Goon whose move is a pick) and holds the chips, the arrival's chips and the heart tag to the plan, the end of turn taking the tag's HP. `e2e/room.spec.ts` photographs the rival's meter with its face and end glyph, the optional's coin and "+10", the room's chips on their hazards, and the receipt and LOG with no turn number. The other specs cover seams between the parts, the screens a run rarely reaches, and the sound. |
| `pnpm client:art` | Writes the asset catalog from content and copies the skin's art style (B) into `public/art/B/`, with the finals' `manifest.json` (see "Art"). |
| `pnpm client:sfx` | Renders the effect sounds into `public/audio/sfx/` (`tools/audio/render-sfx.ts`). |
| `pnpm client:music` | Downloads the music and ambience beds, checks each licence page says CC0, normalizes and encodes them into `public/audio/music/`, and writes `public/audio/CREDITS.md` and `src/audio/manifest.gen.ts`. Dev and build run it with `--ensure`, which builds only missing beds, from the download cache when it can. |
| `pnpm client:audio-report` | Reports every audio file's peak, loudness and length, and fails on one that breaks a rule. |
| `pnpm typecheck` | Includes `tsc -p packages/client`. |

`?hooks=1` on the page installs `window.__yard` (SPEC §14.2), plus
`__yard.cues()`, the count of each SPEC §8.5 row played in motion. `?nowebgl=1`
forces the DOM stage. Playwright uses the Chromium that `@playwright/test`
1.65.0 installed in `~/Library/Caches/ms-playwright`; no browser download.
`YARD_E2E_PORT=4531 pnpm --filter @yard/client e2e e2e/acceptance.spec.ts`
runs one spec on its own port and results folder beside another run.
`YARD_E2E_SKIN=A` opens every page in skin A (`e2e/serve.ts` adds `?skin=A` to a
page opened without one), so every spec holds skin A to the same promises; a
palette check reads the page's skin (`e2e/palette.ts skinOf`) and holds skin A
to ink, paper and the act's spot colour, one hue. A test that names its skin
keeps it: `skins.spec.ts` and `faces.spec.ts` name both, and END ANYWAY's
pennant in `verify-b.spec.ts` is skin B's.

`__yard.gallery(sizes, leadSizes)` draws every card and lead over the page for measuring (`hooks/gallery.tsx`).

With `?hooks=1` the stage also installs `window.__yardStage.probe()`: each
figure's pose, place, ink, flash and pool now, its top and its idle's head, the picture's key and
rectangle, whether it rains and where the rain has scrolled, and the last
frames' cost (`frameMs` for laying out, `tickMs` for the whole tick with its
render).
Under `pnpm client:dev`, `src/stage/harness/index.html?hooks=1` shows the
stage alone with the same hooks (`&reduced=1` for reduced motion); the build
leaves it out.

## How the client reads the core

- **`shared/session/session.ts` is the only file that holds a `GameState`.**
  It calls `step`, and hands out `observe()`, each legal key with its
  `actionNames` name, the step's `playerEvents`, `playerView`, `narrate`
  lines, and previews run on `publicSample`. Nothing else reads the state.
- **`shared/timeline/timeline.ts` is the event player.** It lays a step's
  player events out as timed cues, depth first in log order
  (`durations.ts`), and folds each event into the presented `View` as its
  cue starts. Skip and speed change timing only. When a replay ends, the
  presented View must equal `playerView` of the new state; development
  throws, production snaps and records the error.
- **`shared/app/store.ts` is the press path.** Every control calls
  `store.press(key)`. The store re-reads the key against the legal actions,
  steps, starts the replay, cuts screens as cues land (SPEC §3.4), turns a
  press during a replay the player did not start into a skip, and holds
  commit buttons for 300 ms after one. It also holds the client's own state:
  staging, selection, aiming, drawers.
- **Screens draw labels from the newest observation and numbers from the
  presented View.** `encounter/model.ts` builds the encounter's view of one
  snapshot. A control that sends an action is an `ActionButton` with the
  legal key; it is enabled exactly when the key is legal.
- **The save** is one localStorage slot, written with every accepted step and
  every undo (`session/save.ts`). Settings have their own key.

## Layout and owners

Each area edits only its own folder. A change another area needs goes
through that area's owner. `shared/` changes rarely and carries tests.

| Folder | Owner | Holds |
|---|---|---|
| `src/shared/` | shared | `app/` (store, shell, keys routing), `session/`, `timeline/`, `preview/`, `layout/`, `theme/` (the skin binding, skin A's and skin B's values, glyphs, poses), `assets/` (catalog, resolver, code drawings), `ui/` (`card/`: the card face every screen draws, its keywords and CSS; CardFace, the compact face for lists; ActionButton, RunBar, Drawer, Inspect and the other primitives), `hooks/` (`window.__yard`, fixtures, the client's own scenarios, the §8.5 rows) |
| `src/stage/` | stage | the Pixi app, the rig and effects, the DOM fallback, `cues.ts` |
| `src/encounter/` | encounter UI | every React element of the encounter screen, targeting, keys, `cues.ts` |
| `src/run/` | run screens | title, new run, intro card, board, reward, Fence, Study, Rest, Room 9, summary, settings, credits, drawers, `teach/`, keys, `cues.ts` |
| `src/audio/` | audio | the audio engine, `cues.ts`, the beds, the mixer's rules, the manifest; `tools/audio/` (patches, render, music, measure); `window.__yardAudio` under `?hooks=1` |
| `src/assets/` | art | the stand-ins drawn in code: a figure per enemy kind and Augie's poses (`figures.ts`), a plate per district and case (`plates.ts`, from `settings.ts`), a bust per person (`busts.ts`, `cast.ts`) |
| `scripts/sync-art.ts`, `e2e/`, `test/shared/` | shared | `e2e/policy.ts` is the e2e player (sim's greedy bot, steered to the Fence and Rest); `e2e/mirror.ts` the Node copy; `e2e/displayed.ts` reads what the page shows; `e2e/drive.ts` turns an action into presses |

Tests live in `test/<area>/` as `*.test.ts`. They run in Node; a test can
render a screen to markup with `react-dom/server`, as
`test/shared/controls.test.ts` does. The client has its own tsconfig (DOM
and JSX), so `tsconfig.test.json` leaves `packages/client` out.

## Adding a cue

A cue is one moment of a replay: an event, a block's start or end, or a
client beat (the intro card, Rest).

1. **A new event or block kind in `core/src/events.ts`** fails the typecheck
   until every table has an entry: `shared/timeline/durations.ts` (its ms),
   `stage/cues.ts`, `encounter/cues.ts`, `run/cues.ts` and `audio/cues.ts`.
   Write `null` (or `"silent"` in audio) for nothing; never leave it out.
2. **To react to a cue**, fill your area's table entry, or subscribe with
   `store.timeline.subscribe((d) => ...)`. `d.at` and `d.dur` are the cue's
   window on the client's clock (`store.clock`), and `d.view` is the
   presented View once it has landed. `d.snap` is true when the replay was
   skipped or runs at Instant: show the end state, with no motion and no
   sound. A listener never changes game state.
3. **A new client beat** is a `BeatKind` in `shared/timeline/cue.ts`, its ms
   in `beatTimings`, and an entry in each beat table.
4. **A mark** is a moment core makes without an event: a miss (rule 167).
   `shared/session/marks.ts` reads it from a step's action and the
   observation before it, the timeline lays each after
   the event it belongs to (`markTimings`), and the encounter, stage and audio
   each have a `MarkCueTable` (`encounterMarkCues`, `stageMarkCues`,
   `markSounds`). A new `Mark` fails the typecheck until each has an entry.

Motion reads `store.clock`, never `performance.now()`, so `__yard.clock`
can freeze a frame for a screenshot.

## Art

The owner chose style B on 2026-12-03 ("I love the vibrancy of B I just wish
it weren't so busy"); the skin's `art` names it. `scripts/sync-art.ts` writes
`src/shared/assets/catalog.gen.ts` from content (committed; a test fails when
it is stale) and fills `public/art/B/` (gitignored): stand-ins from
`art-runs/yard-noir/style/B/locked/` when there are any, and real art by flat
file name, such as `char.augie.boot.webp`, from `YARD_ART_OUT`, else
`art-runs/yard-noir/final/B/`, else, when that is missing or holds no image,
`art-runs/yard-noir/final/B-standin/` (`pnpm art:finals B --out ...` made from
the stopped run's raw images). It copies that folder's `manifest.json` too.
`public/art/B/status.json` says which files exist and which folder they came
from (`source`); the page loads it and the manifest at start-up. A key with
no file is drawn in code (characters, plates and busts in `src/assets/`, card
motifs, relic emblems and panels in `shared/assets/draw/`). A fresh clone
without `art-runs/` draws everything.

Nothing is mirrored: style B's light comes from the upper left in screen
space, so every pose is painted facing the way it is shown (the maintainer's
ruling, 2026-12-03). A character stand-in that faces the wrong way is drawn
in code instead. A step that faces left (core `StepView.faces`, toward its
subject: Bridget at his left for *Calm her*) turns Augie only where the
finals' manifest lists the pose painted facing left (`characters.augie.poses`
holding `"lips.left"`, the file `char.augie.lips.left`, copied by
`sync-art.ts` with no catalog row; `resolve.ts leftFacing`); until it does he
is drawn in the pose facing right, as before. Art top-ups 2 and 3 painted lips,
force, boot, book, lens and look facing left. A Debtor is drawn as the person
its cast name shows (the manifest's `casts.debtor`: the first figure on the
name's list that no other standing Debtor is drawn as, in the order they came
in, kept while it stands; `store.ts learnEnemies`, `resolve.ts castFigure`),
else as its own art, the Mugger's. Every line's speaker has a bust
(`cast.ts PEOPLE` and `SPEAKERS`), and Study's tile shows `duty/study`.

## Skins

Two skins draw the same screens: B, style B's pulp cover cleared out (the
default), and A, the first ink-and-paper look. `src/shared/theme/skin.ts`
holds the `Skin` type and the one binding, `skin`, chosen at start-up:
`?skin=A` or `?skin=B` on the page, else the LOOK setting (Settings, which
reloads the page), else B. Each skin's values are in one file,
`skin-a.ts` and `skin-b.ts`; every colour a component or the stage draws is a
token there, so a palette is reset in that file and no component
(`test/shared/theme.test.ts` fails on a colour literal or colour keyword
outside the theme folder, and on any `var(--x)` a component reads that the
skins do not define). B's colours are B3's corrected palette
(`art-runs/yard-noir/style/B3/scripts/compose.py`) until the palette probe
sets them.

A skin's `parts` say how a few things are built: END TURN as A's ruled box
or B's slanted pennant, the energy as A's ringed disc or B's starburst (both
painted in code in `encounter/pulp.tsx`), a card's type as A's frame shape or
B's coloured name bar, the case band's steps as A's cards or B's row on one
band, and a run screen's picture as A's drawn plate or B's district plate
shown whole. `e2e/skins.spec.ts` photographs every screen in both skins into
`shots/skin-b/`.

## The stage

The encounter's Pixi canvas covers the whole screen behind the interface
(the maintainer's ruling, 2026-12-03: "a background is shown whole, behind the
whole encounter screen, with the characters' heads at about 40% of its height
and their feet at about 82%, and the hand of cards over its bottom edge"; and,
later that day, "the picture keeps its full width and its bottom, and up to 12%
of its top may stand behind the run bar and case band").
`shared/layout/encounter.ts` stacks the screen from the foot up: the hand (each
card's slot number a badge on its corner), the plates under the figures' feet,
the figures, the intent lane under the case band. The lane holds a whole intent
(three lines) and no head of the detective's height stands in it; each bubble
hangs from the lane's foot, a longer intent grows up it, and a tail points at
its enemy. The picture is the box's width at the plates' 16:9 shape; its top
rises above the screen by what the plates need above the hand (none at 1024 by
768), never more than 12% of it, and where the lane leaves less room above the
feet than the ruling's figure, every figure is drawn that much shorter.
A big enemy stands at its story size (`shared/layout/figures.ts`: the art
manifest's `height`, Big Sal 1.2 of the detective and the Peacoat 1.5; a sewer
rat knee-high, the manifest's 0.25 since art top-up 2), its head rising into the
lane up to the lane's top, and its chips stand over its head in the case band's
strip under the run bar (screen look 1, defect 11: beside the head, on the side
it faces as the maintainer's ruling of 2026-12-03 had the old bubbles, Big
Sal's chip stood between his Goon's chip and him and read as the Goon's); beside
the head only where the band's panel or a tab stands over it. Every chip row
stands clear of its figure's breathing. In a fight whose case can bring an enemy taller than
that room allows (core's `enemiesOfCase`), every figure is drawn shorter as one
from the first turn, by at most an eighth, and the Scene's chips stand against
Augie's side of their gap to give the lane room. The stage and its DOM fallback
draw each figure at the layout's height.
One to three enemies stand at 0.62, 0.77 and
0.92; four to six spread evenly from 0.48 to 0.92; on the fight line the first
stands clear of Augie's reach in his step's pose and of its own toward him
(`AUGIE_AHEAD`, measured on the finals; screen look 3, defect 8: his boot landed in
the first of four), the row drawn together toward its right end; and the row shrinks as one
until no two neighbours overlap by more than a fifth of the narrower (the stage
measures each idle's reach and reports the row's scale, `stage/fit.ts`, so the
chips, the line and the aim stand by the figures as drawn: the layout's
`enemyDrawn`); a wave walks in to the right end of the row from where it waited,
its way in, or the right edge.
Augie stands at the spot of the step he last worked, in its pose (encounter v2
2.6; the owner, 2026-12-04: "the characters will need to change their positions
relative to what they're doing"), or, once the beat has only its Defeat left, at
the Defeat's spot squaring up to the one he fights (core `openNextBeat`; screen look
3, defect 4), walks there when it changes, and goes to the
enemy his Attack is aimed at and back; his plate follows him. The people a step
names stand a step upstage, smaller and darker, swaying, with no plate and no
ring; an aimed card dropped on one goes back (a card with no target plays
wherever it is dropped on the stage), and pointing says who and "Not in the
fight." Enemies of a wave still to come stand where they wait, dark, their rim lit
while their tell shows; the tell (the door, their faces, how many) stands at their
way in. A raised spot (stairs, a sill) stands further back, as small as the
picture's perspective makes it, its head on the 40% line (`shared/layout/stand.ts`).
The case's opening line and a beat's line are a bubble over the speaker until the
next action. A beat that moves the picture cuts to it (a 300 ms dip; the reverse
shot is the plate flipped), and the stage as presented moves on its events
(`shared/app/stage.ts`). Real art
stands by the manifest: each character's canvas drawn at the picture's height
over `spritePxPerUnit`, with its anchor and baseline on the feet. A raining
background (the manifest's `raining`) gets the rain layer (`stage/rain.ts`)
over the picture and the figures, and the rain ambience bed. A shade rises
over the picture's foot behind the bottom band and reaches solid ink at the
picture's bottom edge (`stage/shade.ts`). Text that sat on
flat ink stands on a panel (`--panel`); every colour the stage draws is a
token in the skin's `stage` block.

`pnpm art:catalog <A|B|C|D>` (`tools/art/catalog.ts`) lists every image to
make as jobs for `tools/art/codex_image.py batch`, with prompts from the named
style packet and the story's descriptions and each image's status on disk.

## Where this departs from the spec

- The timeline folds core's `playerEvents` into `playerView` (the unseen
  pile in uid order) where SPEC §3.2 says `projectView`. The check is the
  same, and the true draw order never reaches the client.
- Which art files exist is read at start-up from `status.json`, not baked
  into `catalog.gen.ts`, so the generated file does not change with what
  is on one machine's disk.
- At 1024 five 120 px cards with 12 px gaps are wider than the hand row, so
  they overlap.
- Vite 8.4.1 is one day old; it is the copy already in the lockfile.
  `node-web-audio-api` is 2.2.0, because 2.3.0 is under two weeks old.
- The encounter's hand keeps a staged card's place as an empty dashed
  outline (ui-v2 D19 has the card leave the row). Hand order decides Pairs
  (rule 91), so staging moves no other card and a number key always names
  the place it shows; the outline's tooltip says where the card went.
- A card's keywords show their wiki definition on pointing, quoted from
  `packages/wiki/data/rules.json` through the wiki's own `terms.ts` matcher.
  Resting the pointer does not open the inspect panel; right-click and a
  400 ms press do (SPEC §6.1 item 1 asks for both).
- The spend's symbol tokens fly to the steps that take them by the symbol
  words in each step's text, until request K8 puts the symbols on `placed`.
- Fixtures load the wiki's examples by path (`hooks/fixtures.ts`), as the card
  keywords read the wiki's rules, until request K9 exports them. A run
  example's actions are found by matching each step of its trace.
  `hooks/scenarios.ts` adds the client's own examples for moments no example
  or seeded run reaches (Under the Table's closed spend slot).
- A played card hangs at three quarters of hand size, high on the stage
  between Augie's reach and the first enemy's slot, under the intent lane
  (SPEC §8.4 says "above Augie"); hung at hand size beside him, it hid the
  pose the play causes.
- Room 9 draws in `NO_SPOT_ACT`: the one thing a bust colours with the spot
  prints in paper there.
- The receipt shows HEALED even when the heal is 0. It says how the case ended (CASE CLOSED, or CASE PASSED when it was passed by fighting) and not on which turn: SPEC §7.3's "CLOSED ON TURN n" went with the owner's "I don't want a timer" (screen look 1, defect 8). The LOG draws a rule where a turn starts, with no number, and the run's summary says how each case went; the text game keeps its turn numbers.
- SPEC §11.2's margin notes are gone. On a played encounter they broke the owner's 30 words (screen look 3, defect 2), and on the board and the card reward, read by eye since screen R4 (2026-12-05), every idea a note taught (a lead's last day and its hint, the days off, the card pick) is the tooltip of the symbol it was about; the MARGIN NOTES setting went with them. WATCH THE EXAMPLE is not built.
- The guided cellar's panel (SPEC §11.1) stands in the stage's left margin: the beat as "GUIDED 4/10", the next move in words, and one line of what the screen cannot show (how to drag, what the heart or Paired means). Since screen R4 it no longer captions the example's checks: what happened is on the screen. The title offers NEW RUN first and the guided cellar second, on the very first launch too (screen R4: "On the title NEW RUN is the first choice and the guided wine cellar the second").
- Run screens, the run bar and the calendar draw from the observation of the screen presented (`Snapshot.shown`): the step's first until a cut (§3.4), so a screen being left never goes blank and Rest's heal plays before the day turns.
- The screens between fights are read by eye (screen R4, 2026-12-05; the owner, BRIEF 5.4: "there are way too many words"): every fact of the rules is a symbol and a number with its words in a tooltip (hover, a 400 ms press, the keyboard's focus), and the words that stay carry the story. The run bar: ACT 1 and the act's name, the day boxes, a heart and HP, the coin and gold, the deck, the Casebook and the Log as glyphs (SPEC §4.2 printed DAY, HP, GOLD, DECK, CASEBOOK and LOG). The board (SPEC §7.1's folders): a lead is a crop of its case's picture as the encounter opens (`LeadCard.tsx CasePicture`, at its first step's spot, mirror-aware), its name, and its hook of at most 12 words (`content-noir/src/act1/hooks.ts`, keyed by lead); its facts the hint, the days left as pips, what it pays (core's `LeadView.pays`: the coin and its gold, a card, a relic), what going cold does (core's `LeadView.goesCold`: a snowflake for vanishes, a lemon for sours, a warning sign for a consequence with its later case named), the red pencil for an elite, a link to a lead of the same case and a runner for one pushed off tomorrow; a click or the keyboard's focus turns it over to its whole text, which the Casebook lists too. The calendar has no words: a past day's case picture or day-off symbol, each lead's picture on its last day, the boss's burst on day 12. The days off are picture tiles with what each gives (Rest the heal and the HP the engine's own Rest step gives now, Study the upgrade symbol and its count, the Fence the coin and your gold), the days left as pips, a tile the observation does not allow drawn closed with why as its tooltip (`Board.tsx offDutyWhyNot`, which reads the observation's `offDutyNot` when the retuning run adds it). Study shows each card once, upgraded, its changes marked on the face (`Card` `was`, `shared/ui/card/diff.ts`); the card is the button. The Fence's cards and relics are their own buttons with a coin and price; what you cannot afford is dim with its price in red. The reward's cards and relics are their own buttons; a relic choice lays out one, two or three. The summary is a row of days, each case's picture with its HP cost and heal. The run screens stand on the slate with their boxes in charcoal. `e2e/words.ts RUN_TARGETS` holds each screen's words at rest (board 90 with four leads, Study 8, the Fence 40, a reward 20, the summary 60, the title 20, the new run 40; card and relic text apart) and `e2e/run-words.spec.ts` plays two whole runs against them.
- Without art for `panel/ending`, a won run's summary shows CASE CLOSED and the Ragman's line in the panel's place; the panel shows once art exists.
- The picture's top stands behind the run bar and the case band at 1440 by 900 and 1280 by 720: 75 px (9.2%) and 86 px (12.0%), inside the maintainer's ruling of 2026-12-03 ("the picture keeps its full width and its bottom, and up to 12% of its top may stand behind the run bar and case band", which closed VERIFY-client-b defect 5 as it stood). The layout caps the cut at 12% (`MAX_TOP_CUT`): at 1280 by 720 the stack under the feet asked for 12.04%, and the plates give up the third of a pixel. At 1024 by 768 the picture is whole.
- At 1280 by 720 the picture fills the 1280 by 768 design box, which the app shows 1200 by 720 with 40 px of ink each side, as on every screen.
- No head of the detective's height stands in the intent lane, so no intent, however long, covers a face (VERIFY-client-b defect 2). A big enemy's head may rise into the lane (VERIFY-client-b defect 6, the maintainer's ruling of 2026-12-03): Big Sal stands at 1.2 of Augie at every size, and the Peacoat at 1.44 at 1440 by 900, 1.39 at 1280 by 720 and 1.5 at 1024 by 768, where the story says 1.5. The room under the case band holds 1.26 of the ruling's figure at 1440 and 1.21 at 1280 by 720 (the band is one tile tall since audit 5.3 C2; at 1024 Big Sal's head stands under the lane), so in the Peacoat's fight every figure is drawn an eighth shorter (Augie's head at 0.45 of the picture at 1440, not 0.4). In a crowd of six round a big enemy at 1024 (a fight Act 1 never deals) the lane is shared out evenly and a bubble may stand off its enemy's feet.
- Big Sal always stands left of his Goons (an arrival takes the right end of the row), so "Big Sal between two Goons" is measured on a fixture that reorders the row (`order` in a FixtureSpec, `hooks/fixtures.ts`).
- The IN PLAY rail and the guided cellar's panel keep the left margin (16 to 216 px at 1440), which reaches about 30 px into Augie when his step's spot is 0.17 of the width.
- A selected card's PLAY and SPEND controls sit on the card's own foot, not above it: the plates now stand right over the hand, and controls above a card covered a plate's preview cut.
- A card's slot number is a badge on its top-left corner, 6 px above the card, not a tab over it: the row of tabs took 22 px the plates and the lane needed (VERIFY-client-b defects 1 and 2).
- An enemy's Block and statuses stand on one row of its plate under the name, HP and bar. When their words ("BLEEDING 2") do not fit the plate's width, every chip shows its glyph and count and says its word on pointing and to a screen reader (SPEC §4.2 draws "GRIT 2"); content that still needs more height grows the plate up over the floor, never cut (VERIFY-client-b defect 1).
- A step's on-fill is a tab of glyphs under its tile (who leaves, who comes, whose move changes, with their faces); its sentence is the tile's tooltip, its accessible name and its panel (audit 5.3 C2).
- The inspect panel stands between Augie and the enemies, under the Scene's chips, and may reach down over the hand, which waits while it is open.
- In skin B a hit lights the painted figure half way to paper: skin A's paper flash read as a cut-out on the painting (VERIFY-client-b defect 7). Block is drawn in neither skin on the stage, only as the shield at the left of its owner's plate: a shield in front of a figure stood on its neighbour in a row and repeated the plate's (screen look 1, defect 4); a hit Block takes says so in the pop over the plate ("BLOCKED 4").
- The painted Room 9 panel is an empty room (its scene asks for the bulb "over a bare wooden table"), so Strand's bust is set at the desk over it, as SPEC §7.8 places him, its hard cut on the table's back edge (`STRAND` in run/Room9.tsx, measured on style B's panel).
- Eight case pictures and the three act plates are not drawn yet (`chalk_on_the_water_tower`, `the_jungle_under_the_viaduct`, `twelve_dollars_and_a_watch`, `bg/act/1` to `3` and others), so each of those cases shows its district's plate instead: Chalk on the Water Tower, the Jungle and Twelve Dollars all show the Flats, the title's picture (VERIFY-client-b, declined: the art run makes them, and the client shows each one once it is on disk).
- The energy reads "3/3" in both skins (owner 2026-12-03: "I like the more stylised End Turn banner and 3/3"): the presented energy large, and "/3", the observation's `energyPerTurn` (rule 13, Gin Mill's 1 included), small at its foot. The burst is B's 112 px at 1440 by 900, 92 at 1280 by 720 and 84 at 1024 by 768.
- The table has no words at rest (audit 5.3 C4; ui-v2 D19): the burst alone; the piles as a glyph and a count; the window as the eye and a small face per card, only while it holds any; the spend limit as that many dashed slots (`spendSlotRects`, one call for the layout and the clip), a staged card in its slot as a small card with its symbols; under the slots, as symbols, what the staged spend holds for a later beat and what it loses (core's `SpendLanding.held` and `.lost`), each on a small chip of its family (held on paper in a dashed rim, lost struck on the hurt chip), and the wilds Hunch adds and the Floor's wilds a step takes (`SpendLanding.floorPlaced`; a Floor wild that goes nowhere is in the held or lost chip with the rest); undo as its glyph; END TURN with nothing under it ("CLOSE THE CASE" when the spend closes the case). What each part used to say is its tooltip (hover, long-press, keyboard focus); the hand's fate at the end of the turn is the HAND and KEEP rows of END TURN's forecast. Key hints are keycaps, drawn only while the keyboard was the last input (`shared/app/input.ts`): a number's (a card's, a slot's) whenever it was, a letter's (D, X, S, Z, E) only on the control the keyboard's focus is on and in its tooltip, so the keyboard adds no word at rest (screen look 2, defect 8). A tooltip names no rule and no key in its words; `useTip` throws in development and tests when one does. A pending choice's screen is its one prompt and glyphs (the scry tray's count, gaps and discard pile; the hand choice's glyph on each card), and words.spec counts every choice the rules have and every reference state with the keyboard last used. Label mode (the menu's NAMES, key N; ui-v2 section 8 said "?", which opens the keys here) prints every tooltip's title under its part (`encounter/LabelLayer.tsx`). Every symbol and number is 12 px or more at 1024 by 768. A press that selects a card puts its controls on the half of the card the press did not land on (`controlsAt`), and Enter on a focused control presses that control. `e2e/table.spec.ts` holds all of this at the three sizes and photographs it into `shots/v2/table-*.png`; `e2e/words.spec.ts` counts the words of every reference state and of every settled screen of three played encounters (at most 30).
- The case band is one panel of tiles at the top left (ui-v2 D9; audit 5.3 C2), without the composed screens' "THE CASE" (owner 2026-12-03: "It doesn't need to say 'The CASE' in capital letters") and without a title block: the case's name is the band's tooltip and accessible name and the Casebook's, where SPEC §15 S1 now reads it (the turn and the fuse went with Heat, encounter v2, 2026-12-04). The Scene plaque went with it: the Scene's intent is chips in its slot of the lane (behind Augie when his spot leaves no room there), and a wave's tell stands at its way in (audit 5.3 C3). After the optional step's dashed tile stands its reward as a glyph and a number (the coin and "+10", the clue, the heart and "+4", from `optional.rewardParts`); the rival's meter carries the face of whoever fills it (`meter.by`) and, after its chevron, the glyph of what a full meter does (`meter.resultParts`); their words in the tooltips are the parts' (a flag's in the content's `meaning`), never a sentence parsed.
- Skin B's title shows Act 1's district plate whole behind the whole screen, Augie on its 82% line, and rains only when the art's manifest says that picture is wet; SPEC §7.9 asks for rain drawn in code on every title (owner 2026-12-03: "we just don't want rain all the time! Occasionally is good!"). Skin A keeps the drawn plate and its rain.
- Drinking (SPEC §6.5; rules 165-172; the third design of 2026-12-04; ui-v2 D18) is Augie's Drunk chip, a status chip with his count; while the next turn's chances (`drinking.next`) are above 0 it is red-rimmed and carries the miss and dead glyphs with both percentages; its tooltip says the chances as his next turn starts and that it drops by 1; at 10 it is the refused glass. A Drink being picked or dragged shows its Drunk as the chip's dashed ghost. On the cards, exactly as this turn's draw rolled them: a round stamp of the miss glyph on an Attack that misses (Iron Liver's paid miss in slate), its struck symbols faded with the red dead socket on a card's band, and the refused glass on a Drink at 10, which cannot be played. The forecast over END TURN has a DRUNK row. `test/encounter/drink-truth.test.ts` plays every stamped card and spends every struck one.
- With a spend staged the wave's tell is the plan's (`EndTurnPlan.tell`): who the told wave brings if the turn ends with that spend, which a fill in it can change (the coal chute blocked brings 3 where nothing spent brings 2), with rule 55's cap in its words where the cap can cut (`TellView.upTo`) and the count drawn as a bound ("≤3") only where hidden intents act first. Held symbols fly from the spend into the held tray and, as a beat opens (at a spend or after a kill), out of it to their step (`encounter/fx/fx.ts`, `held`); with nothing staged the tray reads the presented View, so it empties as they leave. An enemy no observation shows (one that walks in as the case closes) is named from its `arrived` event ("Yard Bull 3"), and a wave with nobody in it draws nothing.
- What ending the turn does is one call, core's `endTurnPlan` (`session.plan`, `encounter/plan.ts`): with a spend staged the chips over the heads, an arriving enemy's chips over his waiting figure, the Scene's chips, the heart tag, the hatch, the ghost pips, END TURN's label and its forecast all show the plan after the spend, and a chip of an actor who will not act (gone first, or the case closed first) is not drawn; with nothing staged the chips are rule 155's (an action that would do nothing dashed with 0). Where part of it cannot be known (an arrival's pick not rolled yet, hidden intents, an unseen card drawn at the end of the turn), the tag shows the known part with "+" and each cause (the arriver's face, the hidden glyph, the draw pile), and its tooltip says what is not known and why; it is never a bare "?".
- An Attack card marked to miss wears a "DRUNK · THIS MISSES" stamp in hand, and a miss stamps MISS on the enemy as the card reaches the play point. A card with dead symbols says so to a screen reader only, until the redraw.
- Skin B keeps skin A's three faces (League Gothic, Source Serif 4, Courier Prime): B's mocks letter in Futura Condensed ExtraBold, Rockwell and American Typewriter, system fonts a web page cannot count on, and a new font package would change the workspace's lockfile.
- Skin B's colours are B3's corrected palette as placeholders: the palette probe sets the final values in `skin-b.ts` alone.
- The stage (audit 5.3 C3) draws at a way in the tell's chip only, over the heads of who would stand there; a wave's waiting figures (`stage.waiting`) are drawn. The room's chips stand on its hazard (`scene.at`: the cellar's drain, Pier Nine's water, Tar Street's fire), above whoever stands there and under the case band; and in the lane only for a room that acts nowhere in particular. The room's chips, a wave's tell and an arriving enemy's chips are placed together (`encounter/ways.ts`, drawn by `WayChips.tsx`): none stands in an enemy's chip column, where it would read as that enemy's move (screen look 2, defect 7: the drain's chip over a rat on the drain; screen look 3, defect 3: the coal heap's tell over the first rat's bite, the Yard Bull's arrival over the road kid), but steps to the nearest free stretch of the chips' line, over it, with a dashed tail down to its hazard or way; and each stands over the rows placed before it that it would touch (the drain's arrivals and the tell at the drain), or beside them where there is no room above, a row stacked over one about the same spot sharing its tail; an enemy the room brings walks in from that spot (`arrived.from`), not from the right edge. Where the art's manifest cuts a way's opening (`backgrounds[key].ways`, art top-up 2), a wave that comes in by it stands in it while it waits or its tell shows, and who the room brings in this turn stands in the opening its spot lies in: a fifth of their value, rim-lit, clipped to the polygon and placed by it (`layout/stand.ts standInOpening`: deep under the Jungle's arch at the spot, on a doorway's sill, or at a window, the cab's window or the drain's gap from the chest up with the face in the glass), behind the plate's cut foreground and every fighter; a bystander whose spot lies in an opening is seen through it (the driver in the truck's cab). Bystanders and waiting figures stand behind a plate's occluders (`backgrounds[key].occluders`: Big Sal's desk, the cellar's barrels, the bed and the torn blind, the lamp posts), flipped with a reverse shot, on the Pixi stage and the DOM fallback alike.
- The aim preview's tag (ui-v2 D13) reads "Clears the room · 1 Ragpicker comes in" where the design wrote "Kills him": the rule turns on the room clearing, true for a rat, for anyone, and for a card that reaches every enemy. It is what that play's own step on its public sample does (`Preview.cleared`, core's `clearedBy`): the case closing first (cracked or passed, the case's folder), else who comes in; the observation's `ifCleared` is the engine's own kill run on a copy, the Defeat step and the symbols held for the beat it opens before the cleared room (screen look 2, defect 1; `test/encounter/aim-truth.test.ts`). The tag wears the aim's own yellow rim, which no tell wears; every enemy the previewed card can reach wears a dashed ring at its feet and the one it hits a solid one, and a dashed line runs from the card to that one's chest, under the plates and chips (`encounter/AimLayer.tsx`, mock a1). A card dragged at a target over the stage stands lifted in its own place, as Slay the Spire's targeting does, so it never covers the target's plate, bar or chips (screen look 1, defect 6).
- A line carries its speaker's face at its head (a bust, or an enemy's face as it is drawn), and its tail is drawn from the bubble to the speaker's face, wherever the bubble stands: over the head, beside the face on either side, or over the speaker's own chips with the tail run down beside them (screen look 1, defect 11); a waiting figure's tell over its head counts as its chips, and no place whose tail's wedge meets a chip row is taken while another keeps clear (screen M3: the Peacoat's line ran its tail through his door chip; screen A4: Sal's tail through his arrival chip's number, "12" read as "1 2"). The bubble keeps off every face, every chip row as the page draws it (an arrival's that a staged spend brings in, the tell's and the room's among them), the case band and its tabs, and prefers to keep off other figures' bodies.
- Every chip wears a thin dark ring outside its rim, so its edge stands 3:1 or more from any picture; the harm chip's red is a shade deeper than B3's pulp red so its cream number reads 4.5:1 or more; a bare plate's HP numbers stand on their own dark back (screen look 1, defect 12; `test/shared/contrast.test.ts` holds the tokens to it against every background luminance).
- The symbols the look could not tell apart or read were redrawn toward the plain object and each shown bare to a fresh reader (`notes/screen-t2-readings/`): a dagger and a cudgel crossing, a cargo hook, a bullet, a breaking wave, a frightened face for Shaken, a flexed arm for Grit, a crossed card for junk, an arrow to a flag for an Advance, a runner for one who leaves, an arrow into a door for who comes in, two arrows round for "again", a person per enemy standing, a struck punch for a miss, a card with its symbols crossed for dead symbols. Screen look 2's confusions were redrawn the same way (`notes/screen-fix2-readings/`): Grit a strongman, the refusal a "no" sign round the glass, Rewrite a pencil on its point, a broad knife and a heavy-barrelled club, a miss that swings wide, the ghost pip the empty ring with the staged disc in it. The by-then mark is its number's small print, high after it in the chip's own colours inside a dashed rim, with the count the status will have, struck out when it will be gone, never drawn as the rider beside it is; an action that would do nothing now is struck out on its dashed chip beside its 0. `e2e/symbols.spec.ts` fails two symbols of one slot that overlap 0.71 or more, or two long thin ones that point within 30 degrees of each other; `test/shared/symbols.test.ts` fails two that share a drawn part.
- The case's title card holds 1.5 s (ui-v2 section 9; SPEC §7.2 had 900 ms) and cuts in and out: the screen's motion comes from the client's clock, not CSS. A card dropped where nothing takes it springs back over 180 ms by a CSS transition (a drag is not on the replay's clock). Augie's plate and the Scene's chips stand at his new spot as his walk starts.
- The encounter's run bar is `RunBar fight`: no HP (the player plate owns it) and "ACT 1" without the act's name, which is its tooltip (SPEC §4.2 prints the name on every screen); every run screen keeps the name. A temporary card carries no TEMPORARY tag in hand (SPEC §5's corner tag); the inspect panel draws it with the word's definition. Both spent words of the owner's 30 on what the fight does not read, and a sixth card in hand passed the count (screen look 3, defect 6).
- A Scene's Rewrite draws how many more symbols its step will take ("+1") on its chip, and the step's tile wears a dashed pencil with the same count while the Rewrite is coming (screen look 3, defect 9); the chip's tooltip says both counts.
- A turn starts with no sound of its own (SPEC §8.7's `clock.tick` is gone): a tick each turn was the sound of a timer (screen look 3, defect 10). The new hand's draws make their sounds.
- A spent card no longer turns Augie to its first symbol's pose (SPEC §8.2): he works his step in the pose encounter v2 2.6 authors for it, a lift for each card, so a boot spent on a door never shows a punch (the maintainer's ruling 4, 2026-12-04); a spend that lands on another step walks him there.
