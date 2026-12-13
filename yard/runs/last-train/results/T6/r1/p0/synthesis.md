# T6 r1 p0 synthesis: the style, picked

Stage T6 (style) of `last-train` (*The Last Train Out of Hell*), round 1, 2026-12-13. Work is in the graphics lane
(`yard-trunk-lanes/last-train/graphics`), uncommitted. Paths are from that lane's root unless they start with `run/`.

**In one line.** The kept style is `night-line`: draft-1's painted *Night Line* (its finish, its cars painted by
role, its near lane for foes), with draft-2's three bets (a night of its own for each act with the moon climbing
past the line, raspberry for everything the Devil owns, the Devil riding taller than the engine) and draft-codex's
whole cow on an open footplate and its chart that climbs. It is painted. The stage's gate passes on it, and the art
check passes on all 16 composed screens and all 6 scenes.

## The pick

**Draft-1 as the base.** All three judges rank it first, draft-2 second, draft-codex third, and all three name the
same graft: draft-1's paint carrying draft-2's ideas.

| | draft-1 as drafted | `night-line`, kept |
|---|---|---|
| Hues a fight holds (line 3.83) | 2.59 to 3.59, every act led by violet | 3.86 to 4.89, each act led by its own |
| A fight's figure band, 1024 wide (line 12.1%) | 16.8% to 21.3% | 3.3% to 9.1% |
| A fight's figure band, 2560 wide (line 10.7%) | 14.9% to 19.2% | 5.5% to 10.0% |
| The busiest plate's band (line 6.6%) | 13.4% | 3.7% |
| Tallest figure on a fight, 1024 x 768 (the figure gate 20.8%) | 15.5% to 20.1% | 21.2% and over, at any train length |
| The hand | cut by the bottom edge | whole, every word read |
| The hero | a head in a window, about 20 px | a whole cow on an open footplate |
| Chroma, the cast (6.0 to 19.1) | 13.9 | 17.9 |
| Strong colour, the cast | 9.2% | 16.6% |

## What is new, from no draft

- **The train heads screen-left.** The engine is at the left and the caboose at the right. Every draft ran the train
  to the right with its foes facing left, so a foe "alongside" met the train head-on. Now a foe alongside or aboard,
  facing left as the art check asks of every enemy, runs with it. The hero is at the left, as in the kind. Firing
  order, locomotive to caboose, is reading order. The rear car is the one nearest the pursuers (LN220).
- **The train stands above the figure band and the foes in it.** The rail is on row 0.39 of every plate. The art
  check reads rows 39.8% to 81.5% as where figures stand. So that band holds open ground, foes and plates, and a
  longer train does not make it busier or its foes smaller.
- **Each place's horizon is put on the rail's row** by `compose/plates.py`, which also draws the roadbed and rail
  into the plate. The client reads the rail as one share of the plate's height at every size.
- **The ground has a colour of its own in each act** (sage green, sea green, ash). A bone-grey ground under a violet
  sky held 2.5 hues, both the sky's.

## What I took from each draft, and what I dropped

**From draft-1 (the base).**

- Took: the storybook finish and plum line; the light split (a clear light for figures, the night's colour kept in
  the sky); every card its own painted car, by outline and by one of a few paints, with the same stripe on the card;
  three depths, with foes alongside on a near lane at a size of their own and a foe aboard on a car; the chip over
  each car and the ring on the next to fire; brackets round the carriage an intent names; the boiler gauge and the
  whistle disc; a card's cost as a small gauge; the cab as the home with the owner's LN213 line; the chart's states
  (soot, lamp-lit, washed out with a disc); Clinker; the scene layout.
- Carried as pictures, 13: Daisy's sheet, Clinker, six cars at rest, the intro's first picture, four cards.
- Dropped: violet over all three acts; the rose rim on every figure; jade on the Devil and his engine; Daisy clipped
  to a cab window (the shell cannot clip); the near ground and the rail drawn over the plate in the composing script;
  the hand as a strip of card tops; "the train grows" with no rule; painted defeats; the chart's names under the
  line; the skulls in the Devil's panel; its own `jobs.py` and `finish.py` (the art tool's route is used).

**From draft-2, *Under the Green Moon*.**

- Took: a night of its own for each act, from the story's own table, and the moon lower each act; raspberry for what
  the Devil owns, his engine's driving wheels first; his engine dark and her cars lighter; the Devil riding as a foe
  on the fight, taller than the engine; Act 3's picture of the burning trestle with the moon below; a number under
  each car for the firing order; a free carriage as a bare flatcar; a coupling mark on a card; a car at rest and
  firing as two pictures; a beaten foe left behind, so no defeat is painted; the whole hand; the packet in the one
  format; the train fitted to the width.
- Dropped: lime as the rim on every figure and the cars' trim (L58); places drawn in code; the train fitted to 70%
  with every foe ahead on the rail; End turn as a plate; the half-empty chart.

**From draft-codex, *Malachite Grade*.**

- Took: Daisy whole in an open cab; the chart that climbs to the boss; a boarded foe's plate under its carriage; the
  cars proved at the research's length (the long train, below).
- Dropped: the palette, the rust engine, the plain controls, its Clinker (two judges saw a film's creature in it),
  target words on intents, its file names.

## Where the judges disagreed, and what I decided

| Question | The judges | Decided | To overrule |
|---|---|---|---|
| Places | buildable: draft-2's drawn grounds, quiet and free. rows, bold: paint them | Painted, three pictures; roadbed, rail and Act 3's trestle drawn into the plate | `drawn.place` in `yard/games/last-train/art/tables.ts`, and draw them in the client |
| The number under a car | rows, buildable: take it. bold: drop it, the chip does more | Both: the number under, the chip over | `car_chips` in `compose/screens.py` |
| Words on an intent's target | rows: take them. buildable, bold: no | No words: brackets round the carriage and a carriage glyph | `target` in `compose/screens.py` |
| Car pictures | bold: every card its own, never shared bodies. buildable: three to a sheet | One picture a car, painted from the coal car passed by path; a second for a car that fires | `vehicles` in the art tables |
| Daisy in the cab | rows, bold: a whole cow. buildable: bake her into one engine picture | Her own figure stood on the open footplate; no bake, no clip, her poses her own | bake her in `compose/`, one engine picture a pose |
| The train's length | buildable: fit it to the width. bold: a train that shrinks as it grows is the wrong way round | Fitted, with a largest size, and the foes do not shrink | `ENGINE_MOST`, `CAR` in `compose/screens.py` |
| Foes' colour | bold: his side needs a colour. rows: silent | Raspberry on each: a hatband and neckerchief, a band round a boiler, a collar | "Character colours" in the packet |

## The asked step and one step beyond, both shown (L138)

| Direction | The asked step | One step beyond |
|---|---|---|
| LN221, the look | `3-Over-the-Moon-fight`: a 19th-century Western engine with Gothic arches on its footplate | `6-one-beyond-the-engine`: the same fight, the engine wholly Gothic, a cathedral on wheels (`char.engine_gothic.idle`) |
| LN222, a card seen on the train | `2-the-Steerworks-fight`: each installed card its own painted car | `7-one-beyond-the-train-fires`: the same fight mid-fire. The coal car and the hammer are their pictures at work, Daisy shoves the throttle, the blow lands, and the smoke takes the colour of the car that fired last |

The step beyond is not built into the kept fights. Four cars have a firing picture.

## What I made

| Part | Where |
|---|---|
| The packet, in the one format | `docs/yard/last-train/style/packet-night-line.md` |
| The manifest's art: run, style `night-line`, references, table | `yard/games/last-train/game.json` |
| The art tables | `yard/games/last-train/art/tables.ts` (and `tsconfig.json`) |
| The pose plan | `yard/games/last-train/style/poses.json` |
| 50 kept finals and their manifest | `art-runs/yard-last-train/final/night-line/` |
| Raw pictures, mattes, jobs, the pictures set aside | `art-runs/yard-last-train/raw/night-line/`, `matte/`, `catalog/`, `rejected/` |
| 16 composed screens with masks; 6 scenes | `art-runs/yard-last-train/style/night-line/screens/`, `scenes/` |
| The references file | `docs/yard/last-train/style/references.json` |
| The scripts and the test | `art-runs/yard-last-train/style/night-line/compose/` |

- **Figures:** Daisy (sheet; idle, attack, hit, facing left), the Devil on foot, the Devil riding (idle, attack,
  hit), Clinker, the herd, a brand hand, Model One and a hound (idle, attack, hit each), the engine, the engine one
  step beyond, ten cars at rest (the owner's eight example cards, a free carriage, the caboose), four cars firing.
- **Places:** the Low Country, the Steerworks, Over the Moon. **Pictures:** the cab, three story pictures, six
  cards, three fittings.
- **Screens** at 2560 x 1440 and 1024 x 768: a fight in each act's place, the run, the home, the two steps beyond,
  and the long train (eight cars and the caboose).

**The route is the art tool's own (P13).** `pnpm art:catalog` wrote the jobs from the packet and the tables;
`codex_image.py batch` painted them; `pnpm art:finals` finished them. No job was written by hand.

**Cost.** 44 generations in five passes, three at once, 44 to 78 seconds each, none failed. 38 kept. Six set aside:
Model One's first idle (a gauge over a grate read as a face), two cards (the tool added an upright cow in a hat
driving an engine), the Low Country twice (a grey ground; the moon behind the run bar), the cab once (busy where
the two stand).

## Checked

- **The gate** (`pnpm yard check --stage T6 --game last-train`): `art.hue-spread` pass (examined 34),
  `art.public-paths` pass (223), `art.vibrancy-and-busyness` pass (37).
- **The art check on the finals:** pass. Red plus orange 0.9% (references 12.8%). Chroma 17.9 (6.0 to 19.1). Strong
  colour 16.6% (the floor it sets: 11.5%). Busiest plate 3.7% (line 6.6%). Consistency: 34 figures, 0 faults.
- **The art check on the screens:** pass, 16 of 16 and 6 of 6. Hues 3.86 to 4.89 (line 3.83). Figure band 3.3% to
  11.7% at 1024 wide (line 12.1%) and 5.5% to 10.4% at 2560 (line 10.7%). 105 figures keep their outline; the weakest
  reads median 21.5 with 11.9% of its edge under 10.
- **`compose/test_style.py`:** 12 tests pass. `test_a_fight_s_tallest_figure_stands_at_least_half_the_figure_band`
  is the regression for the judges' finding on every draft; it failed once here (the rider's attack pose at 1024 x
  768, 158 px) and both Act 3 screens now show him at rest.
- **`refs.mts --check`:** the references file is what the script writes. `plates.py --check`: the same for plates.
- **Names:** `belongs.py check` exits 0 on the packet, the tables, the jobs and the scripts.
- **`pnpm game --game last-train`:** ok in 553.5 s, `tsc games/last-train/art` among its steps. Three suites timed
  out under load in the whole loop ("story check tests", "intake, stop page, restart job", "harness tests"); the loop
  ran each again alone and each passed.
- I opened every new picture and every screen.

## Asks

Filed, to the harness: `T6-moving-ground` (a place that moves past and wheels that turn), `T6-train-stage` (a
figure stood on a figure, a blow that travels up, left behind, the train's fit; it narrows `T6-train-figure`),
`T6-foe-ahead-facing` (the art check gives every enemy the facing left), `T6-car-coverage` (nothing asks a card for
its car), `T6-stale-anchors` (the first game's carried lines were measured by an older `screen.py`).

No open ask is addressed to the graphics lane.

## Late notes

Read at the start, at each append to my notes and before this report: LN209 to LN225 and LN275 to LN278, 21 rows.

| Row | Status | How, or why |
|---|---|---|
| LN209 | taken | Every picture and screen made in this run through the yard's own art tools |
| LN210 | taken | Daisy, a cow on four legs, whole on the stolen engine's footplate; the intro's first picture under the owner's first clause |
| LN211 | taken | The chart prints the story's pun station names clear of the line; no pun on a control |
| LN212 | not mine | Balance is T3's |
| LN213 | taken | The herd rides the tender; the owner's line is Clinker's at home; energy is the boiler's gauge |
| LN214 | taken | A card's face says both uses and carries a coupling mark; a free carriage is a bare flatcar. The rule is T3's |
| LN215 | taken | Cars fire in reading order from the locomotive; a number under each, the next lit |
| LN216 | taken | The three example cards painted as cars; Coal Shovel's and Steam Hammer's words and numbers on the cards are the owner's |
| LN217 | taken | The five example cards painted as cars, four of them as cards; their rules are T3's |
| LN218 | not mine | The draw cycle is T3's |
| LN219 | taken | Foes aboard and alongside composed, and an intent brackets its carriage; ahead is described and asked (`T6-foe-ahead-facing`) |
| LN220 | taken | The Devil riding painted in three poses and fought on Act 3's screen; the Hangman Express drawn and named on the chart; the rear car is nearest the pursuers. The two rail bosses are not painted |
| LN221 | taken | The whole look, and one step beyond it shown |
| LN222 | taken | One painted car a card, by outline and paint, and one step beyond shown |
| LN223 | not mine | T3's and A6's |
| LN224 | not mine | T3's |
| LN225 | not mine | A verdict on the pitch |
| LN275 | not mine | Story mends for T7 |
| LN276 | not mine | Words for T7; the chart's key still says "Boss", and names the Hangman Express in print |
| LN277 | not mine | Facts for T3 |
| LN278 | not mine | Act 3's names for A4 |

## Decisions the owner would have been asked

1. **The pick:** draft-1's paint with draft-2's bets, kept as `night-line`. Other choice: draft-2 as the base.
   Evidence: three judges of three. To overrule: name another style in `game.json`; the drafts are on disk.
2. **The train heads left.** Other choice: right, as every draft. Evidence: foes face left by the kind and by the art
   check, so only a train heading left is chased. To overrule: `facing` in the art tables, then the engine, Daisy's
   three poses and the two panels again.
3. **Painted, not rendered from models** (ask `T1-rendered-route`). Evidence: all three drafts and judges. To
   overrule: ask for a built treatment.
4. **Raspberry is the Devil's; jade is hers.** Other choice: draft-1's jade Devil. To overrule: "Character colours".
5. **The first game's accepted lines are carried** (plates 6.6%, hues 3.83, the figure band), as the second and
   third games carried them, until the owner accepts a screen of this game. Other choice: no line. To overrule:
   `compose/refs.mts`, or `record.ts --screens` on screens the owner accepts.
6. **The ground has its own colour in each act**, and Act 1's is sage green where the story says bone-pale dust and
   grey-green grass. Evidence: 2.5 hues on a grey ground. To overrule: the Low Country's scene in the art tables.
7. **A fourth paint, bone white,** for cars that work the train itself. The roles are stand-ins for T3.
8. **Daisy stands on an open footplate**, where the story has her head out of a cab window. Evidence: two judges; a
   head read about 20 px. To overrule: the engine's look in the art tables.
9. **No defeat is painted for a foe:** it is left behind. To overrule: `poses.json`.
10. **The cab is a panel**, shown whole, and not a fight's plate. To overrule: name it `bg.home.cab`.
11. **The chart runs right to left and up.** Other choice: left to right. Evidence: the train heads left everywhere
    else. To overrule: `pos` in `compose/chart.py`.
12. **Model One's front holds nothing.** The first painting read as a face. To overrule: its look in the tables.
13. **Thirteen pictures are carried from draft-1.** To overrule: delete them from `raw/night-line` and run the jobs.

## Done

- Picked one treatment and grafted from the other two.
- Wrote the packet, the manifest's art, the art tables, the pose plan and the references file.
- Painted 38 pictures through the art tool, finished 50 finals, composed 16 screens and 6 scenes.
- Built the asked step and one step beyond for both of the owner's directions, and showed both.
- Measured everything with the art check, ran the gate, and wrote a test of the style's files.

## Open, worst first

1. **The long train on the smallest screen.** At eight cars and the caboose on 1024 x 768 the engine is 66 px tall
   and Daisy about 20 px: each car reads by its paint, the cow does not read as a cow. At 2560 x 1440 the engine is
   165 px. T3 sets how many carriages there are.
2. **Nothing moves.** The train stands on a still plate with its smoke drawn. LN221 asks for it tearing through the
   underworld; the shell has no route (`T6-moving-ground`).
3. **Two fights sit just over the hue line at 2560 wide:** the Low Country 3.86 and the Steerworks 3.94 against
   3.83. A client that draws its furniture otherwise could cross it.
4. **Daisy's likeness rests on the eye.** Her three poses face left and her sheet faces right, so her patches are
   the tool's. The art check finds four faces in the cast.
5. **The cast's chroma is 17.9 against a top of 19.1.** The cars' paint lifts it; a batch of many more cars is read
   with the kept cast in it.
6. **Act 1's moon** sits behind the engine on some screens.
7. **The carried lines are stale by the check's own word** (`T6-stale-anchors`).
8. **A foe ahead is not painted or composed** (`T6-foe-ahead-facing`).

## Left

- The Hangman Express and the Company Town as figures; Buck, Bright and the Cash Cow; every boss's contact frame.
- Firing pictures for six of the ten cars; the engine's attack and hit.
- The intro's second and third pictures, the seams, the ending and the loss.
- The chart's trouble marks and the herd's count wait on `T2-trouble-mark` and `T2-herd-count`.
- No screen is composed into `final/night-line/screens/`: T7 photographs the client's own there.
- The skin and the client are T7's. Every number, rule line and car order on a screen is a stand-in for T3.
- The three drafts stay in `art-runs/yard-last-train/style/` (402 MB) as the alternatives the pick was made from.
