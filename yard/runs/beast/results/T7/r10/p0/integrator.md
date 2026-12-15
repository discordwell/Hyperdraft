# T7 r10 p0: integrator

Stage T7 (the slice) of `beast` (*Everybody Back In*), round 10, after T1 and T3 were done again. Lane: graphics
(`yard-trunk-lanes/graphics`, branch `yard/beast/T7`), on the trunk's `51f0d2431`. Paths are from the lane's root.

**In one line.** The twelve units' work is joined into one change on the cage, in 21 checkpoints. Both loops are green
on one build, apart from one frame that waits on two card names (content). The gate passes 19 of its 24 gate checks.
The five that fail wait on three asks (content, harness) and two small faults that are the fixer's. The band
`art.screens` still fails on the figure band, as in round 9.

## What was joined

One checkpoint for each unit, with its own paths: `architect` (`b41be9057`), `engine`, `cage`, `fight`, `fallen`,
`pages`, `dress`, `motion`, `frames`, `words`, `screens`, `packet` and `look` (`804f769ca`). The look unit's 31
restored finals are committed as Git LFS pointers. No unit shrank a tracked file.

Before any change of mine, `tsc` was clean on `yard/games/beast/client`, its `test` project and `yard/games/beast/art`.
The client's suite passed (21 files, 256 tests), and the art suite passed (14 tests).

`yard/games/beast/game.json` now names the screens tool (`art.screens`), as the screens unit asked.

## The loops, on one build

The last run of both loops is at checkpoint `94d7b092c`.

- **`pnpm gfx --game beast`**: typechecks, the shell's tests and the client's suite (22 files) pass, and so do the
  facts at five sizes (26 of 26 plants shown). The frames pass fails one frame of 120:
  - `fight-hand-7` at 1440 by 900 shows two card names of five words, "Never Seen Anything Like It" and "A Prize Nobody
    Asked For" (ask `T7-name-five`, to gameplay). The names are the content's (`mechanics/cage/cards.ts`), not this
    lane's.
- **`pnpm gfx:input --game beast`**: the resize sweep is green on 7 screens, with 3 of 3 plants caught. 47 specs pass
  and 11 are skipped (fixture-only). LN185 (2) and LN169 (1): the recorded-run spec passes (`play.spec.ts`: a run
  played from the title records it and sends it to the run log).

## Defects I mended, each with a regression test that fails without its fix

1. **The 3D title moved on a held clock.** The cover's `Broadcast` animated on the browser's own frames on a frozen
   page. Two photographs of one cover differed by up to 855,579 pixels, so the facts pass failed `title` and
   `title-settings` at five sizes. The title now stands still when the store's clock is held (`cover.tsx`). Test:
   `client/test/cover-still.test.tsx`.
2. **LEAVE jumped on resize** (screen `service`, the resize sweep). Nan's deck row takes a card more or fewer at some
   widths, and LEAVE moved 141 to 169 px in one frame. The move-on row now glides (`views.tsx` `Plain`, `data-glide`).
   Test: `run-pages.test.tsx` "glides LEAVE and SKIP".
3. **Plates hidden at rest after a run-in** (`rest.spec`). A thing was laid in the cage from the step's newest
   observation, which the page draws only when the replay settles. So the stage walked it in after the page reported
   rest, with its plate and intent at opacity 0. Now the slice keeps the run-ins and bursts as their cues land
   (`slice.tsx` `toldAfter`, shape `Local.told` and `CageTold`), and `standOf` reads them. The walk now happens inside
   the replay. Test: `fight.test.tsx` "is laid in the cage at its run-in cue".
4. **The fallen jumped on resize** (`resize.spec`, fight). Each body was laid afresh at every size, at the nearest
   clear place, so it jumped 33 to 71 px while the window moved 20. Bodies are now laid once on the 1440 by 900 floor
   and carried to every size by their share of the stage (`fallen.tsx` `fallenShares`, `table.tsx` `layoutWith`).
   Test: `fight.test.tsx` "moves the fallen with the window".
5. **The fallen flinched** (`stage-contract.spec`). As stage bystanders, the bodies flinched when Fright landed near
   them, with no cue naming them. They are now figures down, with a defeat pose that is their lying drawing
   (`fallen.tsx`, `art.tsx` `FALLEN_POSES`). Tests: `fallen.test.tsx` and `look.test.tsx`.
6. **No claim on a play** (`page.says-true`, 74 faults). The game spends no energy, so the template's cost mark said
   nothing, and no play's control was held to anything. Each hand card now says it leaves the hand on its plays
   (`fight.tsx` `playSays`). Test: `frame-claims.test.tsx` (no unclaimed control).
7. **HOLD DOOR disabled with no reason** (`screen.pending-choice`, 10 faults). While a held door or a burst played out,
   the turn shown still offered HOLD DOOR, but the next turn did not. The ends drawn are now those the player can take
   (`fight.tsx` `endsNow`). Test: `fight.test.tsx` "draws no end of the turn the player cannot take now".
8. **Status chips and the facts disagreed** (`screen.truth`, 35 faults). The Counting Man's chip carried its id
   (`grit`) where the facts gave its glyph (`counted`). The facts also gave Cornered's stacks where the chip shows the
   times out. Now `cage.tsx` marks chips by glyph, and `facts.tsx` gives `statusesShown` (the cage unit's seam 1).
   Test: `cage.test.tsx` "draw every status ... the count its facts give", now with the Counting Man's room.

These are the shape changes the units asked for that I made. `"calm"` is in `GLYPHS`. Duck's face and the calmed
stamp now use it, where they had borrowed the nerve glyph (LN153). `Local.told` and `Model.told` are new (item 3).

## The gate

`pnpm yard check --stage T7 --game beast --record` at `94d7b092c` (build `a4bfa791148a`), run in the lane. The gate
composed the screens again, and they are committed (`169e9d695`). A gate run in the lane writes its verdicts to the
game's scratch. The stage's own verdicts go to `run/verdicts/T7.json` when the stage ends.

**Pass:** page.credits-shown, page.every-card-renders, page.says-true, screen.dress, screen.figure-size,
screen.harder-way, screen.intro-pictured, screen.map-shows-ahead, screen.money-always-shown, screen.pending-choice,
screen.resize-sweep, screen.scene-shown, screen.text-contrast, screen.text-size, screen.tip-every-control,
screen.truth, the band content.card-words (108 cards), and the advisories page.look-alike, research.entries-list,
research.names-list, screen.covered and screen.words-at-rest.

**Fail:**

| Check | Faults | Cause | Who takes it |
|---|---|---|---|
| screen.installed-card-seen | 85 | All on frames held at a step's moment (`run-in`, the shell's `*-scare-*`). `where` is the newest observation, while the page is part way through the replay, with the played card in flight. screen.truth skips such frames | ask `T7-moment-installed` (harness) |
| screen.words-at-rest-fight | 10 | Two card names of five words, drawn whole in the hand | ask `T7-name-five` (gameplay) |
| screen.glyphs | 5 | Starstruck is on or off by the game's words (`statusCounts` none), so its chip has no count. The check wants one. Only-skating's `T7-onoff-count` names the same gap | ask `T7-onoff-starstruck` (harness) |
| screen.clipping | 3 | "SURPRISE!+" on the shop's deck row at 1440, 1920 and 2560: one word, and the shell's upgraded "+" beside it | the fixer |
| screen.hand-veiled | 1 | `pick-hundred` at 1024 by 768: the held card's peek is drawn over its own card in the hand | the fixer |
| art.screens (band) | 36 | 25 composed screens over the figure band's line (fight screens 13.7 to 21.7% against 10.5 to 12.1%; the run page 10.7 to 12.9%), and 11 scenes under the hue line (`intro-1`, `intro-3`, one `intro-2`) | the band round |
| words.cold-read-list (advisory) | | Read below | the fixer |

The band reads the screens on the 2D stage (the screens unit's decision 1). The points split as before: 9 to 15
points where the figures stand, and 4 to 10 under their feet. Round 8's premise and LN169 (2) name the cause and the
probe. I did not run the probe this round.

## The screens, the stage sample, the handoff

- **Screens:** `node yard/games/beast/art/screens.ts` wrote 25 screens of 5 frames (`cells`, `caged`, `boss`, `eyes`,
  `run`) and 20 scenes of 4 frames (`intro-1` to `intro-3`, `act1-close`) into
  `art-runs/yard-beast/final/gloss/screens/` and `scenes/`. The carried patch stays dropped (LN383).
- **Stage sample:** `run/results/T7/r10/p0/stage-sample.json`. It holds the layout at 1440 by 900 and at 1024 by 768,
  each with 7 figures, and a 6-step turn. Of 50 actions tried, none hits more than one figure or deals more than one
  hit: his scares are sweeps drawn as one pose and pops.
- **Art handoff:** `run/art-handoff.json` and `run/art-handoff.md`, written again on the lane. It holds 189 keys, 56
  with a final, and 133 with nothing. Since the architect's handoff:
  - 13 keys added: the drain hands, the thousand eyes, the three fallen roles, the guard's defeat and `panel.intro_2`;
  - 21 finals gained;
  - 2 keys reworded: `char.boss_1.attack` and `char.runner.attack`, from LN28's prompts;
  - 16 finals no key names: the `bg.cells.*` rooms, which the client reads by name. Their words wait on
    `T7-handoff-place-words`.

## The cold read

`node harness/readers/stage.ts --game beast --question words` ran three times, because a run asks at most 120 lines.
Three readers were seated: claude-opus, codex and claude-sonnet.

`words.cold-read-list` (advisory) then read all 349 lines of the route on build `a4bfa791148a`. 292 were read by two
readers or more. Its entries are the fixer's list: 57 lines not passed, and 121 that the readers would cut. Six pages
were not photographed, because they were "drawn otherwise than its fact file says": `example-1-in`, `cells`,
`hype-noise`, `pick-hundred`, `pick-last-one` and `fight-hand-7`. Their lines were read without a picture.

The 57 not passed, by kind:

- **The cage's hovers say too much, in no one's words.** These are the hovers on bars, push, a short cage, holding the
  door, a burst and a door shut ("2 bars short. The push in your cage beats the bars by 2 ...", "Holding the door takes
  4 health ..."), and the hovers on the picks. The words come from the module's `CountDef.says` and from the cage
  unit's end lines.
- **The intents' hovers.** For example, "Seek: it hits you for 9 in all. It's Counted: every hit lands harder ..." and
  "... By then it will be Cornered ...".
- **Words met cold before the game has said them.** These are Hype, loud, bars, Fright, Nan, cells, forfeit, classes,
  and the card names in "Play ..." and "Pick ...".
- **A price run into its name** in the shop and the rest page: "The Old Padlock50", "Take a card out15" and
  "Sleep+11".
- **The shell's choice labels.** For example, "Put on top Surprise!".
- **Two story lines.** "Every moth's in a cage, and they're all still looking at the light." and "It's in its cell,
  with every eye shut tight."
- **The two five-word card names** (ask `T7-name-five`).

The 121 cuts are mostly the scenes' lines, the caption halves and "You are here" marks. They also include the cover's
"Like & shut the door", which is the owner's example (LN17, LN27) and stays.

## Asks

- **Answered:** `T3-cage-screen` and `T3-noise-count` (this stage's), and also `T4-cage-marks`, `T5-chalk-shown`,
  `T1-credits` and `T2-credit-3125`.
- **Filed:**
  - `T7-moment-installed` (harness);
  - `T7-onoff-starstruck` (harness);
  - `T7-hook-site` (owner): the manifest's hook says "the Beast of YouTube", which names a real site. It was written on
    the shelf (`06ba57cf1`), and the slice leaves the owner's line as it is.
- **Still open from the units:** `T7-name-five` (gameplay), `T7-intro-lines` (gameplay), `T7-still-body` (harness;
  item 5 makes the bodies still without it), and `T7-handoff-place-words` (harness).

## What I kept, and why

Everything the units built, as their reports give it. The look, the story and the style stand as built (LN192). I
changed only what the loops or the gate showed wrong, and the shape asks above. The 3D stage is Codex's (LN367), and
the 2D stage is kept for no WebGL and for the screens.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The fallen are stage figures down, lying still | Bystanders, as the fallen unit drew them | The stage flinches a bystander and shifts its weight, and the stage contract fails a move with no cue. A figure down stays as it lies. In 3D the cinema stage flattens a figure down by about half its height; on the screenshots the bodies still read as people on the floor | `kind: "bystander"` in `fallen.tsx` (and wait on `T7-still-body`) |
| 2 | Bodies are laid on the 1440 by 900 floor and carried by their share of the stage | Laid afresh at each size | The resize spec failed jumps of 33 to 71 px. At other aspects a body may stand partly behind a fighter | `layoutWith` in `table.tsx` |
| 3 | A hand card claims it leaves the hand on each play | No claim, or a claim of a count it changes | Every play moves the card out of the hand (face up, or used up). The sweep holds the claim to the step | `playSays` in `fight.tsx` |
| 4 | The ends drawn are those legal now | The turn shown's offers | A disabled HOLD DOOR during a replay said nothing on the screen | `endsNow` in `fight.tsx` |
| 5 | The shape asks not taken: per-payload hits and forfeit fields, `played` on `BeastObs` during a choice, `DROP.takeOut`, `rest-heal` in `VALUE`, the fallen types from `art/fallen.ts`, `PlayPreview.clears`, `EndOffer.cornered` | Take them now | No check fails without them, and each is a rename or a field drawn with none | Add them to `shape.tsx` |
| 6 | The manifest's hook is left as written, and put to the owner | Rewrite it without the site's name | It is the owner's line from the shelf commit, and B5.26 forbids the name | Answer `T7-hook-site` |

## Late notes

I read the file at the start, at each append to my notes and before finishing. It held 115 rows each time, LN6 to
LN383. Each row is listed in the result as taken or not mine.

## Done and open

Done:

- The units' work joined in 21 checkpoints, with the screens and the cold read's answers (`yard/games/beast/readers/`).
- Both loops are green on one build, except the content frame.
- Eight defects mended, each with a test.
- 19 of 24 gate checks pass.
- The screens, the stage sample and the handoff are written, and the cold read is run.
- Six asks answered and three filed.

Open, worst first:

- screen.installed-card-seen (85), waiting on `T7-moment-installed`.
- screen.words-at-rest-fight (10) and the frame `fight-hand-7`, waiting on `T7-name-five`.
- screen.glyphs (5), waiting on `T7-onoff-starstruck`.
- The band art.screens (36).
- screen.clipping (3) and screen.hand-veiled (1), for the fixer.
- On both stages at 1440 one body lies inside the open cage's box, and on the 2D stage two lie hidden behind the
  moths. This is a look finding for the lookers.
