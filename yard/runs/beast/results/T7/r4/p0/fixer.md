# T7 r4 p0: fixer

Stage T7 (the slice) of `beast`, round 4, part 0. Lane: graphics (`yard-trunk-lanes/graphics`, branch `yard/beast/T7`),
on `7029e7b9c`. My changes are uncommitted, as the brief asks. Paths are from the lane's `yard/` folder unless they start
with `docs/` or `art-runs/`. Readings, probes, logs and the gate's verdicts are in my scratch folder,
`yard-trunk-lanes/beast/scratch/T7/r4/p0/fixer/`.

## In one line

The owner's soft lock is mended in the pen's rules. A burst now calms what it lets out to half its nerve, so nothing
bursts the pen again from Fright that had already landed. Duck, in every starter, calms everything past its nerve back
down to it, and the screen says so. The forecast says what a burst leaves. The lookers' other findings in this lane are
mended at their causes, each with a test that fails without its mend. The rest are filed as asks. LN151's probe
names what fills the figure band.

## The build to play, and the loops on it

From `yard/`: `pnpm client:build --game beast`, then
`node tools/play-server/serve.ts --dir packages/shell/dist/beast --port 4861`. The loops read the build
`packages/shell/dist/beast` with `index.html` `51425e24b907`.

- **Client suite:** 10 files, 262 pass (252 at round 3's end). `tsc` is clean on the client, its tests and the game.
- **The game's fast tests:** 22 files, 372 pass and 2 expected fails, with `test/soft-lock.test.ts` new. Its soak tests
  pass: the 4 whole-run tests, and S21's fight-ends test.
- **`pnpm gfx --game beast`** (`gfx-4.log`): green in 264 s. 107 frames, 0 failing; facts at five sizes, 26 of 26
  plants.
- **`pnpm gfx:input --game beast`** (`gfx-input-4.log`): green in 311 s, 41 pass, on the same build.
- The composed screens and scenes in `art-runs/yard-beast/final/gloss/` are from that build (`screens-4.log`).
- Loop runs 1 to 3 found faults of mine (below, and the gate's harder-way), each mended before run 4.

## The soft lock (LN152 to LN156)

**Cause.** The fork `burst` was settled on `stays` (T5 r1). Under `stays`, a thing let out by a burst kept its Fright and
its panic. It ran straight back in at the next press, against no bars, and every Loud bars card frightened it more, so
its push outgrew any hand. The owner's moth pushed 9, then 10, 11 and 16, against hands of 8 bars. T5 r1 read the fork
on a player that over-frightens in 0.14% of fights. A person does it on turn one, because the card that builds the pen
is itself Loud.

**Tested first** (scratch `read/arms.ts`; `read/arms-2.log` is the reading before Duck's calm, `read/arms-3-duck.log`
after it). The arms are `stays`, `half`, and a new probe arm `spent`, where a burst spends only the panic and leaves the
thing at its nerve. The fights were played by two players. One is the reference player. The other plays every Loud card
it holds first, aimed at the thing nearest its nerve, then plays as the reference player does: a first-time person's
play. A relapse is a thing let out by a burst that starts the next turn still at or past its nerve, so it runs back in
from Fright that had already landed.

| Fight (Hard) | Player | stays | spent | half |
|---|---|---|---|---|
| The Tenant: the owner's keys to the fight and his first turn, then the player | reference | won; 4 bursts, 4 relapses; 9 health | won; 1, 1; 1 | won; 1, 0; 1 |
| the same | Loud first | lost; 5, 5; 68 | lost; 8, 8; 68 | **won; 3, 0; 5** |
| Cell Nine, run seed 1001515, the run's deck | Loud first | lost; 3, 8 | lost; 5, 14 | lost; 5, 0 |
| Cell Nine, the Hard starter | Loud first | lost; 2, 3 | lost; 3, 5 | lost; 3, 0 |
| The Barricade, seed 1000703, the Hard starter | Loud first | lost; 2, 2 | lost; 2, 2 | lost; 3, 0 |

Only `half` has no relapse anywhere. Under `half` the Loud-first player still loses Cell Nine and the Barricade, but each
of those bursts comes from new noise it chose to make, and each fight ends. With Duck's calm as well, that player won
the owner's Tenant (one burst, 1 health lost), Cell Nine with the run's deck, and the Barricade with the Hard starter.
Duck does not mend `spent`: with it, the same fights still read 10 relapses (`read/arms-final-spent.log`).

`pnpm sim:ends`, 40 dev seeds (`ends/`): on Hard, no fight that cannot end under any of the three arms. On the final
rules, 638 Hard and 626 Regular fights on 80 dev seeds, and 619 Hard and 628 Regular fights on 80 confirm seeds, none
that cannot end. The slow ones are almost all the Counting Man, under every arm (on the final rules, 54 of 59 slow fights
on Hard and 48 of 54 on Regular): ask T7-act1-wall. The final rules read on the named fights again (`read/arms-final.log`): no
relapse anywhere.

Every fight of the pack, then (`read/sweep.ts`): the Loud-first player with the Hard starter, on Hard, in each of the 25
cases on 3 seeds, Duck's calm in both arms. Under `stays`: 25 of 75 won, 306 relapses. Under `half`: 35 of 75 won, no
relapse. Every fight ended within 30 turns under both. Seventeen more seeds under `half` (`read/sweep2-half.log` to
`read/sweep4-half.log`): 425 fights, 186 won, all ended, no relapse. On Regular with the starter, on 9 seeds
(`read/sweep-regular-half.log`, `read/sweep-regular2-half.log`): 225 fights, 99 won, all ended, no relapse.

**Mends.**
1. The fork `burst` moves to `half` (`mechanics/pen/tuning.ts`, with the reading in a dated comment). `spent` stays as a
   probe arm (`press.ts burstPen`, `types.ts`).
2. **LN153's means.** Duck calms everything past its nerve back down to it, loose or behind the door, and each calm is
   told (pen card event `calm`, pen event `calmed`: `cards.ts`, `index.ts applyCard`, `words.ts`). Duck was the
   starter's one card with no word to the pen: he ducks out of sight, and what was screaming at him settles. The page
   shows it three ways: the card's text ("Gain 6 Block. Everything past its nerve calms back down to it."), the plate tip
   of a thing past its nerve ("Duck calms it back down to its nerve."), and Duck's preview, which draws the panic run
   dashed and the Fright ghost at the nerve (`fight.tsx NerveBar`).
3. **The forecast says what the burst leaves** (LN156 (3)). The END TURN line says "The bars go to none, and everything
   in it gets out riled, back down to half its nerve." The burst glyph's tip, the text game's note and the rule `burst`
   say the same. A rule `calm` is new.
4. The synthesis says it (`docs/yard/beast/mechanic/synthesis.md`: 2.1, 2.4, an "As built (T7 r4)" block, promises 4 and
   24). The bible's promise text and the fork's settled arm are gameplay's (ask T7-burst-half).

**Tests.** Each fails with `burst` set back to `stays` or Duck's calm taken off (run red, then restored):
- `games/beast/test/soft-lock.test.ts`: the owner's run rebuilt from his keys. His first turn bursts the pen with the
  moth 3 past its nerve; the pack's burst leaves it at 4 of 8, so the next press does not burst (under `stays` it does);
  on his second hand, Duck lets Lean on It and Put Up Bars hold the moth.
- `test/pen.test.ts` promise 4 (`promise4Calms`, breaks under `stays` and `spent`) and promise 21.
- `test/press.test.ts` promises 4 and 24, the out-of-turn burst, the break `burstKeeps`.
- `client/test/engine.test.tsx` "Duck's preview (LN153)"; `client/test/fight.test.tsx`: the plate tip names Duck, and
  the burst forecast's words.
- Tests that held the old rule now hold the new one: probes-r3 N1, probes-t7 M2, variants, words (the note, Duck's
  text), facts (the burst moment).

## The lookers' findings

S is looker-screen, R looker-rules, F the first-timer.

| # | Finding | Cause | Mend | Test |
|---|---|---|---|---|
| 1 | S1, R1, F1 (3/4): the soft lock | above | above | above |
| 2 | R2, S2 (2): a plotted course lost on entering an Unknown, and after every fight | `useCourse` keyed the course by every room's kind, and an Unknown or a fight is dealt as he enters it | The course is kept by the plan's rooms and corridors (`grid.tsx planKey`), and drawn from where he stands while it still follows (`courseNow`) | run-pages "is kept by the plan's rooms and corridors..." |
| 3 | F3 (2): a course that cannot be walked | A press added any room | A walkable chain: a room off the course is reached from the furthest room that reaches it, by the fewest rooms; one no room reaches starts again from where he stands; a room on it cuts the course there (`plotCourse`). Its tip says what a click does | run-pages "is a walkable chain..." |
| 4 | S3 (2): a drawn card stood raised with a forecast | A card laid where the pointer was, or a button focused as the clicked card left, took the pointing and never fired a leave | As the hand changes, a card keeps the pointing only while hovered or holding visible focus (`stillPointed`); focus points only when visible | fight "as the hand changes, keeps a card's pointing only while..." |
| 5 | R3, S4 (2): fanned cards stayed spines after the cards over them were played | `keepPlaces` keeps the turn's slots, and every slot of the fan kept its spine | A spine whose right-hand neighbours are gone shows its whole face, or a narrow face as wide as the gap (`table.tsx revealed`); nothing moves | fight "shows a fanned card's face once the cards over it are played..." |
| 6 | R4, F7 (2): Hello, Everybody!'s name under its Loud chip | The chip stood at a fifth of the card, over a two-line title's foot | The chip stands low in the picture (`LOUD_OFF_TOP` 0.44) | fight "takes the Loud chip off the title bar..." extended |
| 7 | F2 (2): Indoor Voice's quiet card frightened as the turn ended | "your last is one louder" read as the last card's own Loud | "Your first card each turn makes no noise. If you played a card this turn, every loose thing takes 1 more Fright as you end it." (`content/relics.ts`) | words "Indoor Voice's words say its Fright lands..." |
| 8 | S5 (1): an aimed card held over the floor drew its target's number on every plate | Each plate showed the play aimed at itself | Each plate shows what the card does to it aimed elsewhere, its Loud (`unpointed`) | fight "with an aimed card held and no thing pointed at..." |
| 9 | S6 (1): "Got out, waits ahead" ran past the key | Too long for its row | "Waits ahead", every key word held to the row (`KEY_WORDS`) | run-pages "names each mark in words short enough..." |
| 10 | S7, F5 (1): the shop jumped as a card went out or was bought; its deck row had no word | The page was centred, and the deck row was sized for the deck now | The shop stands from its top; the deck row is sized for every card on the shelf bought; "Your deck" over it | run-pages "stands the shop from its top..." |
| 11 | S9 (1): the won ending's bar said what got out "is waiting further on" | One line for every screen | Over, it says only that it got out (`behindTip`) | run-pages "says what got out waits further on while..." |
| 12 | F6 (1): Loud chips hung in the hand as the cards flew | The chip beside the card stayed while the shell hid the flying card | The chip hides while its card flies (`chipWhileFlying`) | fight "hides a Loud chip drawn beside its card while the card flies" |
| 13 | F10 (1): long plan tips all in capitals | The shell sets a tip's title in capitals, and the title held the sentence | The kind is the title (a Hard room's adds "pays a trophy"), the rest the line | none (tiny); screen.harder-way holds the pay in the title |
| 14 | R7 (1): "The Stores: pick a trophy" over one | Always "pick" | "The Stores: a trophy" over one | run-pages "heads each page between fights..." extended |
| 15 | R7 (1): "Door stays open" under a tip titled "Hold the door", and over a burst | The tip took the control's title | The one setting's tip is titled with its words; over a burst it says "Pen will burst" (`oneDoorWord`) | fight "draws one setting plain..." extended |
| 16 | R7 (1): "it hits you 2 times, for 2 each in all" | "in all" was put after "each" | "2 times, for 2 each: 4 in all" | fight hit-chip test extended |
| 17 | R7 (1): a dare of one met by a door shut on two said "on one" | The line said the bet as the count | "You shut the door on one or more" | fight dare test extended |
| 18 | R7 (1): the lost ending's sulk poked out of the cage | Its foot stood left of the middle | Stood a little right of it (tiny, no test) | none |

The gfx loop then found two faults of mine, both mended before the final loops. The shop's LEAVE stood off the window at
1280 by 720 (the label's gap was not counted). A whole fan of nine at 1440 named every card and read 33 words at rest,
over the owner's 30 (L108), so `revealed` now opens a spine only where its neighbour is gone; a whole fan is the
shell's (ask T7-fan-names).

## LN151: what fills the figure band

The screens tool (`games/beast/art/screens.ts`) gained `--hide <selector>`: a probe that hides one part in every frame
it photographs, and refuses the final folder. `probe/probe.sh` composed the fight screens at 1920 and 1024 with each part
hidden and read the band as `art.screens` does (`probe/band.json`). A second reading split the edges by the figure masks.

| Band edges, 1920 (1024) | boss | caged | cells | eyes |
|---|---|---|---|---|
| As drawn | 12.6 (14.9) | 13.3 (13.2) | 15.9 (18.5) | 12.3 (13.6) |
| The stage hidden (figures and ground) | 6.2 (6.4) | 5.3 (4.6) | 7.3 (8.5) | 5.1 (6.2) |
| The plates hidden | 10.6 (10.9) | 12.2 (10.9) | 13.5 (13.9) | 10.8 (10.3) |
| The hand hidden | 11.3 (14.8) | 11.8 (13.2) | 15.0 (18.4) | 11.8 (13.5) |
| Captions, intents, pen, page cages, timeline hidden, each | within 0.4 of as drawn | | | |

**Cause.** At 1920 the figures' own drawing carries 4.2 to 6.4 points: their insides read 22% to 35% edges, the caged
ones most, because the cage bars are drawn on them in the stage. The ground carries about 2 points. The plates carry 1.2
to 2.4 points at 1920 and up to 4.6 at 1024, the largest part the slice added since this style's screens were read
(9.2% to 11.8%). The hand's top carries 0.5 to 1.5 at 1920. The packet's section 12 records it. Not mended: the figures
and the ground are the kept style's paint, and the plates are the fight's reading by eye (L74; packet section 8: flat
paper with the ink line). See decision 5. art.screens stays a band item.

## The gate

`pnpm yard check --stage T7 --game beast --record`, on build `51425e24b907` (`gate-2.log`), and again after the cold
read (`gate-3.log`; verdicts in `yard-trunk-lanes/beast/scratch/checks/beast/verdicts/T7.json`): **every gate check
passes**.

- Fail, band: `art.screens`, 38 faults, as at round 3's end: the figure band over the line at every size, and two
  screens at 1280 by 720 under the hue line (caged 3.45, eyes 3.66, against 3.83). The cause is above.
- Fail, advisory: `words.cold-read-list`. 180 entries (179 at round 3's end): 130 lines the readers would cut and 44
  that do not read cold. The cold read (`node harness/readers/stage.ts --game beast --question words`, two runs,
  `coldread-1.log` and `coldread-2.log`) read all 351 lines with three trusted readers; 834 answers are on file. This
  round's Duck text, plate tip, forecast and Indoor Voice lines are not on the list. Three of its words are: "Waits
  ahead" (2 of 3 readers ask who waits), and "The Stores: a trophy" and "Pen will burst" (2 of 3 would cut them). The
  rest are older lines. One page, `example-2-laid`, was refused a photograph in run 1 (drawn otherwise than its fact
  file).
- The first gate of this round (`gate-1.log`) blocked on `screen.harder-way`: my room tooltip had moved the Hard room's
  pay out of its title, which the check reads. The title keeps "pays a trophy" now, and run 4 and gate 2 were made after.

## Asks filed

- **T7-burst-half** (gameplay): the bible's promises 4 and 24, and the fork's settled arm, to say the new rule.
- **T7-room-lines** (gameplay): 8A's gym line and One Wish's lines name what the rooms do not deal (S10, R5).
- **T7-won-speaker** (gameplay): the won ending's speaker is met cold (R7).
- **T7-act1-wall** (gameplay, A2): Act 1 flat until a wall, and the Counting Man slow (F12, sim:ends; LN44).
- **T7-keyword-break** (harness): the shell's rules text splits a keyword from its number (S11).
- **T7-rest-seen** (harness): a Rest and the straight-on travel after it happen in one step, off screen (F4).
- **T7-pen-source** (harness): the pen's own Fright has no source, so it is told as Bleeding (R7).
- **T7-relic-word** (harness): the narration says "Relic:" for a trophy (R7, F11; LN124).
- **T7-shaken-count** (harness): the status row draws "1" on Shaken (R7).
- **T7-caption-wrap** (harness): a wrapped caption centres its lines far from its speaker's label (S8).

LN154's harness part, a measuring arm that plays as a first-time person does, is the open ask T7-abandoned-run.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The burst calms to half its nerve | `spent` (panic only), or `stays` with a means alone | Only `half` had no relapse on any fight read; `spent` lost the owner's Tenant with 8 relapses | `tuning.mech.pen.burst` in `mechanics/pen/tuning.ts` |
| 2 | Duck carries LN153's means | A new starter card, or a third door setting | Duck was the starter's one card with no word to the pen; one card in every starter, with its picture; a door setting needs a third end-turn payload and a price | Move `pen("calm")` in `cards.ts` to another kind |
| 3 | Duck can still be taken out at the Shop | A card the Shop never takes out | Core has no keep flag for an action card; every deck holds Duck at its first fight; under `half` no state undoes work every turn without it | File an ask for a kept action card |
| 4 | A fanned card opens only where its neighbour is gone | Open every spine the step leaves room for | A whole fan of nine at 1440 then read 33 words at rest, over the owner's 30 (L108) | `revealed` in `table.tsx` |
| 5 | LN151: the cause is named, and the plates and the figures are not restyled | Darker plates, or thinner figure lines | The figures and ground are the kept style's; the plates are read by eye (L74) and are paper by the packet (section 8) | A style round on the plates' paper, or a repaint |
| 6 | The Shop stands from its top | Centred, with a fixed height for every part | Centred, the shelf dropped 180 px when the take-out row went | `SHOP_BODY` in `views.tsx` |
| 7 | A course is a walkable chain, re-plotted from where he stands when a room cannot follow | Refuse the press | A refusal is a dead control; the chain is what the dashes draw | `plotCourse` in `grid.tsx` |
| 8 | An aimed card held over the floor shows its Loud on each plate | Show nothing until a thing is pointed at | The Loud lands on each thing whatever the target, so the plate tells the truth | `unpointed` in `fight.tsx` |
| 9 | The synthesis is edited by this stage | Leave it to the mechanic seat | LN156 puts the mend in this stage, and the synthesis is the game's document | The "As built (T7 r4)" block in synthesis 2.4 |

## Late notes

Read at the start, at each append to my notes, and before finishing. At the start: 52 rows, LN6 to LN44, LN115, LN116,
LN119, LN124 to LN127, LN151 to LN156. LN160 and LN161 were added at 06:42 UTC, after the last gate, and were in the
file at my last read. LN161 is A1's. LN160 (placed T7) builds on the harness's HU-c (the shell's `GameWords.kinds`,
`handRow` with `wholeLeast` and `wholeMost`, the shell's own quiet disc and wells, `screen.tip-every-control`), none of
which is in this lane's tree at `7029e7b9c`; the trunk's merge into the lane is not a fixer's, so it goes to the next
round with that merge. The result lists each row.

## Done

- The soft lock mended in the pen's rules: the burst calms to half its nerve, Duck calms past the nerve, and the
  forecast says what a burst leaves. The three arms were read on the owner's fight, Cell Nine, the Barricade and
  `sim:ends`, by the reference player and by a player that plays every Loud card it holds.
- 15 more mends from the lookers' findings, each with its test, and two tiny ones with none.
- LN151's probe tool and its reading, written into the packet.
- 10 asks filed (4 to gameplay, 6 to the harness).
- The client suite, the game's tests and soak tests, both loops on one build, the composed screens, the gate, and the
  cold read.

## Open

Worst first. Each waits on the ask or band it names, or is this lane's own and small.

- art.screens, a band: the fight screens' figure band is over the line at every size (12.3% to 18.5%), and two
  composed screens at 1280 by 720 hold fewer hues than the line. The cause is above (LN151).
- A whole fan of seven or more cards is nameless spines (ask T7-fan-names).
- A Rest, and the straight-on travel after it, happen off screen (ask T7-rest-seen).
- Act 1 is flat until a wall, and the Counting Man ends slowly (ask T7-act1-wall; LN44).
- The bible's promises 4 and 24 and the burst fork's settled arm still say the old rule (ask T7-burst-half).
- Rooms whose lines name what they do not deal: the gym and One Wish (ask T7-room-lines); the Tenant (ask
  T7-tenant-moth).
- The won ending's speaker is met cold (ask T7-won-speaker).
- A keyword split from its number on a reward card (ask T7-keyword-break).
- The pen's own scare told as Bleeding (ask T7-pen-source).
- "Relic:" in the screen-reader line (ask T7-relic-word).
- Shaken's chip shows "1" (ask T7-shaken-count).
- A wrapped caption centred away from its speaker (ask T7-caption-wrap).
- This lane's, each weight 1: the fight reads more as a game with counters than as a video (LN26; the packet refuses a
  scrubber or play head); the Counting Man's attack reads cross rather than dreadful (LN28); the forecast of a press
  that meets a dare does not say it meets it; wide fans on the plan run 3 px apart; the row-6 scene's picture shows no
  lockers.
- LN160's client changes (the kinds' meanings, the shell's hand row, the disc's quiet and the wells left to the shell,
  the style's screens floor again, a tooltip on every control) wait on the trunk's HU-c merged into this lane.
- Carried asks, unchanged this round: T5-nan-take, T5-trophy-leave, T5-gus-early, T7-close-true, T7-ruth-cold,
  T7-last-blow-hold, T7-lost-cells, T7-loss-report, T7-dress-tips, T7-rarity-pin, T7-scene-click, T7-scene-steady,
  T7-health-forms, T7-undo-look, T7-junk-words, T7-abandoned-run (LN154's harness part), T1-credits (G1's).

## Left

- The plates and the figures are not restyled for the band (decision 5).
- The fight still reads as a game with counters more than as a video (LN26).
- The Counting Man's attack is not repainted (LN28).
- The forecast of a press that meets a dare does not say so.
- The arms were compared on one run of 40 dev seeds each for `sim:ends`, and on six named fights. Only the final rules
  were read on confirm seeds.
- The cold-read list (advisory, 180 entries) is not worked through. Of this round's words, "Waits ahead" could say who
  ("It got out"), and "The Stores: a trophy" and "Pen will burst" could go.
- No lookers' play of this build: that is the next look round's.
