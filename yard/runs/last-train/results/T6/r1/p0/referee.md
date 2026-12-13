# T6 r1 p0 referee: the kept style, held to the rows and the story

Stage T6 (style) of `last-train`, round 1, 2026-12-13. The kept style is `night-line`, in the graphics lane,
uncommitted. Paths are from that lane's root unless they start with `run/`. I changed no file but this report and
my notes.

**In one line.** The stage's gate passes and no prompt or picture takes anything from one work. The style
contradicts the story in two places (the Devil's dress and his size in Act 3), holds `L58` only in part, and rests
on five readings of the owner's words that he should see before they are built on. Fourteen findings follow.

## What I ran and opened

| What | Result |
|---|---|
| `pnpm yard check --stage T6 --game last-train`, in the lane | 3 of 3 pass at `4e4efd2249db+dirty`: `art.hue-spread` (examined 34), `art.public-paths` (223), `art.vibrancy-and-busyness` (37). Every number it prints is the one in the packet's section 9 |
| `belongs.py check` on the packet, the art tables, the pose plan, the jobs, the sheets, five compose scripts, `screens.json`, the finals' manifest | exit 0 on all 12 |
| `compose/test_style.py` | 12 pass |
| The 50 jobs' prompts, read for a word that pulls one work's look | none. No game, film, artist or person is named. "Storybook plate" and "comic Western" are kinds |
| `compose/refs.mts` | It measures with the art check's own modules (`pixels`, `batch`, `rules`, `record`) and the research's 49 references. The measures are the check's own |
| Pictures | All 8 screens (four at both sizes), the 3 scenes, and all 50 finals on contact sheets |
| `game.json` | names the run, the style `night-line`, the references and the table |

Outputs are in my scratch folder.

## Every row, one by one

| Row | Verdict | Where, or what is missing |
|---|---|---|
| `L13-style` | answered | `game.json` names the kept style and T3 has not started. Every number and rule line on a screen is marked a stand-in |
| `L57` | partly | Vibrant: yes, by eye and by the check. Not busy: yes by eye; the check's reading is of open ground and not of the train (finding 11). "Picked from candidates shown side by side": the three candidates are composed on the same screens, but no one sheet shows them beside the kept style, and the pick was the synthesis's on three judges (finding 14) |
| `L58` | partly | Clause one is read one way only (reading 2). Clause two holds in Acts 2 and 3. In Act 1 and in the home, rose is both the light and the Devil's colour (finding 4) |
| `L61` | answered | Energy is a pressure gauge with the count, End turn is a whistle on a disc with its words, panels are flat. One fault beside it: lemon and jade each mean two things on a card (finding 7) |
| `P13` | partly | The packet names the yard's tools and the jobs came from `pnpm art:catalog`. One step is the style's own, between the tool's paint and its finish: `compose/plates.py` (finding 12) |
| `P17` | answered | The synthesis ends with done, open and left, and offers no automation. So does this report |
| `B5.27-run-page` | answered | The chart on `4-the-run`: the way taken in soot, the ways open lit, the ways shut washed out with a disc, the engine where she is, each stop's kind, a key. The packet's words give its direction wrongly (finding 5) and three labels overprint (finding 6) |
| `B5.25-kind` | answered | The theme names no game and no genre. The fight keeps the kind's furniture and takes no work's own |
| `B5.26-send-up` | answered | No real person, company, product or site in a prompt or a picture. The Devil's brand is a bar with two horns |
| `LN209` | answered | Every picture came through `codex_image.py` in this run; 13 are carried from draft-1 of this same round |
| `LN210` | answered | Daisy is a cow on four legs, whole on the footplate, and the intro's first picture carries the owner's first clause. At eight cars on the smallest screen she is about 20 px (the synthesis's open item 1) |
| `LN221` | partly | Held: side-on, whole, Western, sparks, riders in the smoke, a trestle burning far off in Act 3. Missing: nothing moves (ask `T6-moving-ground`); the engine is 8.6% to 20% of the screen's height and is the smaller thing on its own screen (reading 3); Gothic is a row of arches on a roof (reading 5); "rendered" is read as painted (reading 1) |
| `LN222` | answered | Each installed card is its own painted car, by outline and by paint, with a chip over it and a number under it; a free carriage is a bare flatcar. Four cars of ten have a firing picture. Four card pictures do not show their car (finding 8). No check holds the row (`LN222-holder`, `T6-car-coverage`) |

No row is contradicted. The two contradictions are of the story (findings 2 and 3).

## Readings to overrule before they are built

Each is a choice the style made where the owner's words allow another. All five are defensible. They are listed
because the mechanic and the client are built on them next.

1. **"A fully rendered side-on locomotive" is read as painted, not rendered from models.** The synthesis's decision 3.
   Ask `T1-rendered-route` is still open and unanswered. Defensible: three drafts and three judges painted. It is the
   one word of `LN221` that names a way of making the picture, so it is the reading most worth a yes or no.
   To overrule: ask for a built treatment.
2. **No orange anywhere, and nothing near black.** The core block bans orange, gold, brass, copper, scarlet and rust
   outright. Every fire, the boiler's and the trestles' too, burns lemon-white, pale blue or lime. The Devil, his
   horse and his engine are slate. The check printed red plus orange at 0.9% of the cast against the references'
   12.8%, and near-black at 14.0% against their 34.3%. The check's line is one-sided, so this passes. `L58` says the
   art matches real examples of the named style; here it is read as "no more orange than they are". The story asks
   less: no place *led* by orange or near-black, and in Act 3 the Devil and his horse as the only near-black shapes.
   Defensible: the owner's verdict on orange on the first game, and `L57`. The cost: a game about a hot boiler in
   Hell with no warm fire in it, and Act 3 without its one black shape. To overrule: the core block's last two
   sentences in the packet.
3. **The train stands above the open ground and the foes stand on it, larger than the engine.** The rail is on row
   0.39. A foe alongside is 21.2% of the screen's height at every train length. The engine is 20% at most and 8.6% at
   eight cars on the smallest screen, where a brand hand is 163 px and the engine 66 px. The packet calls this depth:
   the foes are nearer. Defensible, and it keeps the foes readable as the train grows. The cost: the lower two fifths
   of every fight is open ground, the bold judge's finding on draft-1 carried over, and the locomotive `LN221` asks
   for is small. Two judges asked that the hero of the screen not shrink. To overrule: `ENGINE_MOST`, `FOE` and
   `RAIL` in `compose/screens.py` and `compose/plates.py`.
4. **Each act's ground and sky take colours the story does not give.** Act 1's ground is sage green where the
   story has bone-pale dust and grey-green grass (the synthesis's decision 6). Act 2's is sea green where the story
   has blue-grey slag, black iron and cinder roads; decision 6 does not name this one (finding 9). Acts 1 and 2 have
   a lime moon the story gives only to Act 3. Act 1 has a wide rose horizon; the story's Act 1 light is violet and
   blue, and rose is Act 3's first light over the rim. Defensible: the hue line, and the moon sets up the third
   act's name. The cost is in findings 4 and 9. To overrule: the three scenes in `PLACES` in the art tables.
5. **"Industrial Gothic" is small pointed arches on the footplate's roof and the Steerworks' skyline.** The
   engine wholly Gothic is shown as the step beyond (`6-one-beyond-the-engine`) and is not in the kept fights. The
   owner picks. Defensible, since both are on a screen.

Also read another way, each small and each stated by the synthesis: the train heads left (decision 2); Daisy on an
open footplate where the story has her head out of a cab window (decision 8); a beaten foe is left behind and no
defeat is painted (decision 9); the chart runs right to left (decision 11); Act 3's fight stands on a low trestle
over level ground with the moon as a glow from a crack, where the story has high trestles over canyons.

## Findings

Worst first within each kind. "Gate" fails this stage's own task words. "Tuning" is data for a later stage.

### Gate

1. **The train alone never reaches the figure gate's line, so a fight with no foe alongside fails at T7.** (worst 3)
   `ENGINE_MOST` is 0.20 in `compose/screens.py`. The line of `screen.figure-size` is higher (`FIGURE_LEAST` in
   `yard/harness/checks/screen/figure-size.check.ts`). A foe aboard is drawn at 0.78 of the engine's height, and the
   packet stands a foe ahead on the line with no size of its own. Only a foe alongside, at 21.2%, meets the line. The
   story marks every fight Ahead, Alongside or Aboard, so two marks of three can hold no foe alongside.
   `test_a_fight_s_tallest_figure_stands_at_least_half_the_figure_band` reads six fights and each holds a foe
   alongside, so it does not hold what its name says. Fix at the layout: give the engine a largest size over the
   line, or give the rule that every fight holds a figure on the near lane, and add a composed fight with foes only
   aboard to the test.
2. **The Devil is in shirtsleeves in Act 3; the story puts him in a new black coat from Act 2's close.** (worst 2)
   Story 8.3: "the Devil on his horse, in a new black coat". Story 13, to T6: shirtsleeves "through Act 1". The
   packet's section 2 says shirtsleeves with no act, and `DEVIL` in the art tables says "no coat". So
   `char.devil_rider.idle`, `.attack`, `.hit` and `panel.act3_open` all show Act 3's boss in a white shirt and a
   raspberry waistcoat. The coat is also what would make him the act's one dark shape. Fix: the rider's look and the
   panel, or an ask to the words lane if the style's reading is to stand.
3. **The Devil's size in Act 3 cannot be seen.** (worst 2) The story has him a man's size until Act 3 and then as
   tall as the engine. On the fights every foe alongside already stands as tall as the engine or taller: a brand
   hand at 21.2% of the screen, Model One the same, the rider at 23.7% (`FOE * 1.12`). A mounted man drawn 1.12 times
   a standing imp is under a man's scale beside him. On `3-Over-the-Moon-fight.1024x768` he is twice the engine's
   height and so is a brand hand on `8-the-long-train`. Fix with finding 1: the near lane needs one scale for a man,
   so that the rider can break it.
4. **In Act 1 and in the home, one hue is both the light and the Devil's clothes (`L58`).** (worst 2) The Low
   Country's horizon glow is rose and magenta: by my own crude count, 58% and 34% of the saturated pixels in rows 25%
   to 38% of the plate. Raspberry, the Devil's own, is the rose band on each of his figures. The home's cab is lined
   in the same pink, with a pink sky in its windows. The packet says the night's colour stays in the sky and
   raspberry is his alone; in the first act the two are one hue. `art.hue-spread` reads red plus orange only and
   does not see this. Fix: take the rose band out of Act 1's sky and the cab's lining, or give him another hue.
5. **The packet gives the chart's direction wrongly.** (worst 1) Section 4: "from the yards at the bottom left to the
   boss at the top right". `compose/chart.py` and both screens run from the bottom right to the top left, as the
   synthesis's decision 11 says. T7 builds from the packet.
7. **Lemon and jade each mean two things on one card.** (worst 2) `RARITY` in `compose/parts.py` is steel, jade,
   lemon. `ROLE` in `compose/kit.py` gives lemon to Heat and jade to cards and energy, on the stripe and on the car.
   Runaway Boiler has a lemon frame because it is rare and a lemon stripe because it makes Heat. Coupling Rod has a
   lemon frame and makes no Heat. Fix: mark rarity by something that is not one of the four paints.
8. **Four card pictures do not show the kept cars, and one shuts cattle in.** (worst 2) `card.coal_shovel`,
   `card.steam_hammer`, `card.dining_car` and `card.runaway_boiler` are draft-1's, carried, in the violet all three
   judges asked to drop. The Dining Car's card is a plum car; its car is jade. The Runaway Boiler's card is a violet
   locomotive; its car is a lemon tank. The Dining Car's card has a cow's head at every window: story 5.3 says
   nobody rides shut in, and the car's own prompt says "nobody inside". Fix: paint the four from the packet.
9. **Act 2's ground reads as water.** (worst 2) The Steerworks' ground averages hue 189 at saturation 0.40, a pale
   sea green, level and smooth, with round shapes at its edges that read as islands. The story has blue-grey slag,
   black iron and cinder roads. The synthesis's decision 6 names Act 1's ground as a departure and not this one.
10. **The home's cab is a closed room; the fight's engine has no cab.** (worst 1) `panel.home_cab` has walls,
    windows and a wall for the chart. `char.engine.idle` has an open footplate on four posts. Decision 8 changed
    one and not the other. The Devil's coat is cut by the right edge at both sizes and is violet, and the windows
    show a jade and rose sky under Act 1's bar.
12. **`plates.py` is a step of the style's own in the pictures' route (`P13`).** (worst 1) Every place goes paint,
    then `compose/plates.py`, then `pnpm art:finals`, and the style test fails without it. It lives under the style's
    sample folder. What it does (put the horizon on the rail's row, draw the roadbed) is the art tool's to do. No ask
    is filed.
13. **Clinker and Buck are on no fight.** (worst 1) Story 13 puts Clinker on the footplate and Buck in the back car.
    The fights show Daisy and, in Acts 2 and 3, the herd on the tender.
14. **No sheet shows the candidates side by side with the kept style (`L57`).** (worst 1) The three drafts' screens
    are on disk under `art-runs/yard-last-train/style/`. Stop 1 needs one picture or page of the same screen in each.

### Tuning

6. **Parts overprint on the smallest screen.** (worst 2) On `3-Over-the-Moon-fight.1024x768` the Devil's intent
   covers car 1's order number and the hound is cut by the right edge. On `1-the-Low-Country-fight.1024x768` the
   brand hand's intent touches car 2's number. The cause is one: a foe's head at 21.2% reaches the row under the
   rail. On the chart, Brand Crossing's label covers a shut-way disc, the engine covers its own stop's trouble mark,
   and at 1024 wide Hornswoggle Siding's label covers part of a stop. The synthesis says station names stand clear
   of the line; they do, and they do not stand clear of the stops.
11. **The busyness reading is of the open ground.** (worst 2) The art check's figure band is rows 430 to 880 of
    1080. The rail is at 0.39, so the whole train stands above the band. The drafts read 14.9% to 21.3% there with
    the train in it; the kept screens read 3.3% to 11.7%, because the train left the band. The synthesis says so in
    plain words. The band's verdict on a fight of this game says nothing of the train. This is the check's to mend:
    an ask to the harness to read a game's own figure rows, with this game's rail row.

## Held, and how I know

- **No word pulls one work's look.** 50 prompts read by script and four in full.
- **Nothing of one work's is taken.** By eye against the research's look rows: no train has a face or legs, no car is
  a cutaway, nothing is stacked on a deck, the engine is not armoured, the Devil is ash-grey with a face, no cattle
  cross the sky. Two to watch: in `panel.act3_open` his Drovers gallop across the sky as a pack, where the packet's
  own table says "on the skyline" (`underworld-52` is the cattle, which are absent); and the cost on a card is a
  round disc at the top left, as the reference's is.
- **One face, one person.** The rider is the man on foot. Daisy's eye patch differs between her three poses (the
  synthesis's open item 4).
- **The composed screens show every part the drafts' task lists:** a fight in each act's place, figures where a fight
  stands them, intents as a glyph and a number, a whole hand with a rarity mark on each frame, plates under feet,
  the run, the home, at the grid's largest and smallest sizes.
- **The measures are the art check's own.** Three of the packet's lines are floors the kept style sets itself (a
  screen's strong colour, a scene's hues, the outline). They bind later work and prove nothing now. The carried
  lines are stale by the check's word (`T6-stale-anchors`).

## Asks

I filed none: this seat writes its report and its notes only. A fixer files two, both to `harness`:

- The art check's figure band, read at a game's own figure rows (finding 11).
- The place's horizon on a given row and its roadbed, done by the art tool (finding 12).

## Late notes

Read at the start, at my notes' append and before this report: LN209 to LN225 and LN275 to LN278, 21 rows, unchanged.

| Row | Status | How, or why |
|---|---|---|
| LN209 | taken | Checked every picture came through the yard's tools in this run |
| LN210 | taken | Held the hero to it: a cow on four legs, whole, and the intro's first clause |
| LN211 | not mine | Names and lines are the story's and T7's; the chart prints the story's station names |
| LN212 | not mine | Balance is T3's |
| LN213 | taken | Checked the owner's line is Clinker's at home, as given, and the herd rides the tender |
| LN214 | taken | Checked a card's face says both uses and a free carriage is drawn; the rule is T3's |
| LN215 | taken | Checked the order reads from the locomotive, with a number under each car; found the overprint at 1024 |
| LN216 | taken | Checked the three example cards are painted as cars and Coal Shovel's and Steam Hammer's words are the owner's |
| LN217 | taken | Checked the five example cards are painted as cars |
| LN218 | not mine | The draw cycle is T3's |
| LN219 | taken | Checked foes aboard and alongside are composed and an intent brackets its carriage; found that a fight with none alongside fails the figure gate |
| LN220 | taken | Held the Devil riding to the story: his dress and his size are findings 2 and 3. The two rail bosses are not painted |
| LN221 | taken | Row by row above: partly, with three readings |
| LN222 | taken | Row by row above: answered, with finding 8 |
| LN223 | not mine | T3's and A6's |
| LN224 | not mine | T3's |
| LN225 | not mine | A verdict on the pitch |
| LN275 | not mine | Story mends for T7 |
| LN276 | not mine | Words for T7; the chart's key says "Boss" |
| LN277 | not mine | Facts for T3 |
| LN278 | not mine | Act 3's names for A4 |

## Decisions the owner would have been asked

1. **The story's document outranks the packet on the Devil's coat.** Other choice: call shirtsleeves the style's
   reading. Evidence: story 8.3 and 13. To overrule: change the story's words, in the words lane.
2. **The no-orange rule and the train above the ground are readings, not defects.** Other choice: findings against
   `L58` and `LN221`. Evidence: the check passes, the owner's verdict on orange, and both are said openly by the
   synthesis. To overrule: say so at stop 1.
3. **I filed no ask.** Other choice: write `run/asks.jsonl`. Evidence: the brief gives this seat two paths. To
   overrule: the fixer files the two named above.

## Done

- Held the kept style to the thirteen rows the brief names, the late notes and the story's light and dark.
- Ran the gate, the names check and the style's test, and read the references script.
- Opened every screen, scene and final.
- Listed fourteen findings and five readings.

## Open, worst first

1. Nothing moves (`T6-moving-ground`).
2. A figure stood on a figure, and a blow that travels up (`T6-train-stage`).
3. "Rendered" as painted waits on `T1-rendered-route`.
4. The busyness band does not read this game's train: no ask filed.
5. `L58`'s second clause is read by no check.
6. `LN221` and `LN222` are held by no check (`LN221-holder`, `LN222-holder`, `T6-car-coverage`).
7. The carried lines are stale (`T6-stale-anchors`).
8. A foe ahead is neither painted nor composed (`T6-foe-ahead-facing`).

## Left

- I did not run `pnpm yard art check` on the screens folder again; I read the gate's verdicts and the packet's table.
- I opened the finals on contact sheets, not each at full size.
- I read judge-rows whole, judge-bold in part and judge-buildable by search; the three drafts' documents not at all.
- The Hangman Express, the Company Town, Buck, Bright and the Cash Cow are not painted, so not judged.
