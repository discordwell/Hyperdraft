# Harness unit HW, builder B: what the harness holds a game's rules and content to

You want to one-shot these games, and a stage the harness stops is mended in the harness. Builder B's part of HW
(`harness-HW-plan.md`, rows of builder B) mended the measures and the rules they read:

1. **The third game's counts reading.** Money a count pays is now read (a won dare shows "pays the run money at the
   turn's end"). The reading's plain player plays the cards that raise a count before the card that reads it, and the
   cards that raise a count shown only beside its reader are found. On a copy of the game, the open dares pass once
   their sentence claims the money; the big noise still fails, and that is the game's: in 29 of the 35 turns where it
   stood and nothing used it, a search four times as wide did not use it either.
2. **The search's width.** A probe found why a wider search beat the measuring player: the search kept the same cards
   in other orders as separate lines, so its beam of 10 held one to four different lines. A switch keeps one of each:
   on 650 turns of the third game the beaten share fell from 5.1% to 0.5%. The first game's trace cannot move: the
   switch is off where nothing sets it.
3. **A measure that hangs.** Every lab tool writes where it is (chunks done of how many, the oldest running chunk). A
   chunk far past its fellows is named stuck, and past a harder bound its thread is stopped and the measure fails
   with the command that plays it alone. The second game's hang, planted on a fixture, is named in 5 seconds and
   stopped in 16.
4. **The contract probe on a game whose beaten things stay** now fells a room as the game does, and its plant is read.
5. **The other asks** (35 answered in all, below), among them: a lost fight no longer read as a soft lock, a count
   spent in the step it is made, a boss that takes money, the shop and the forge going on when one way is left, a tick
   credited to its cards, scalers read at the tier a run reaches, and verbs the games asked for.

Not built: the census and far-stronger at a run's tier (the routes reading is built), the no-cruise band, the
advisory censuses, the run policy's worth of a fight's carry, and the 2s and 1s listed below.

---

## For the maintainer

Branch `yard-hw-b`, cut from the trunk at `de94abfe5`, with `origin/yard-trunk` merged at `adda9e0cf` and again at
`d29ea8181` (last-train's T4: `hooks.afterDraw`; one import line resolved in core `turn.ts`). Notes, with
each theory written before its run: `yard/notes/harness-HW-b.notes.md`. Scratch (outside every checkout):
`yard-hw-scratch/b/` (`yc/` a copy of beast from its lane at `892d49502` with this branch's packages and harness
linked; `probes/` the probes).

### What was built, with its commits

| Item | What | Commit |
|---|---|---|
| 1a, T5-count-money | Core `CountMove` gains `pays` and `charges` (the run's money, read only where both steps end the fight alike, so a fight's own pay is "ends"); `MOVE_SAID` says them. | `e33ac7886` |
| 1b, T5-noise-order, T4-gated-makers | The counts reading's plain player is `MakersFirst` (sim `makers-first.ts`): a card that reads a count waits for the cards in hand that make it while the energy covers both. Share probes each card again with the count's reader in hand, so a count shown only beside its reader has makers (18 for beast's noise, 4 more for Hype). | `e33ac7886`, `83af9ea86` |
| 1c, T5-search-order, T5-end-turn-full-hand | `T2Params.distinct` (`--distinct 1`): a depth's beam keeps one node of each outcomeKey. Off when absent. | `27452b443` |
| T5-leaf-after-end | `Mechanic.value`'s contract says the leaf reads it after the turn's end and the foes' turn: price that state. | `27452b443` |
| 2, HW-2a | Sim `progress.ts` (the file agreed with builder A, `fenceOf`, `ChunkStuck`, kept chunks); both pools write it; discover's growth, census, boss, strength, routes, tiers and sim's `sim:cause` take `--progress` (default beside `--out`) and exit 3 on a stuck chunk; `pnpm discover:chunks status\|missing\|one [--watch N]`; sim `step-watch.ts`; `LookaheadParams.fightTurns` (the test hook); the lab checks fail `lab.chunk-stuck` with the chunk and its replay. | `45f16ebf9` |
| 3, HW-4, T4-cleared-stays, T4-held-falls-masked, T4-probe-held | `mechanic.contract` fells a room through core `defeatEnemies` where foes stay at 0; the held-falls plant's progress is the held count alone; a walk holds until something is held and lets go where the fight goes on (three runs from the starter, three from the risk deck). Fixture `harness/plants/mechanic/stays-base.ts`. | `d960ef558` |
| T5-loss-read-as-lock, T5-lock-healthy | Core `CountDef.empties: "turn-end"` (a count the module empties at each turn's end is not the player's work undone); healthy is half the hero's most health. | `27402b7c5` |
| T5-growth-table | `balance.growth-pays` makes the census first and reads again a growth result whose table found no census of its content. | `8f79fedca` |
| T4-count-same-step | Core `StepOptions.betweenTurns`; the counts reading takes a count raised at the turn's end back off there and reads the rest of the step. | `919246fe9` |
| A1-forecast-bounds | `EndTurnPayloads.before` names a fire at -1; a fire's tier has no top. | `20ee03a9b` |
| T1-threat-loot | The sim's book of a foe turn counts money taken (`FoeTurn.gold`); the boss reading reads it as a threat. | `5411bc53f`, `510d5ba1e` |
| A1-fence-one-choice, G2-fence-one-way, G2-fence-buy, G2-after-raise | A buy or a removal that leaves nothing to pay for leaves the Fence (on a map always, on the lead board where `oneWay` is "on"); a module's act on a map's board that leaves one way travels on (the lead board keeps its page: X4b). | `a31de7be7`, `83af9ea86` |
| A3-tick-credit, T7-pen-source (core halves) | `Tuning.tickCredit: "stacks"` shares each damage-over-time tick across the sources that put its stacks on; EffectSource `{ src: "module", id }` and `Mechanic.cause`. | `e116d0262`, `606e24875` |
| A1-text-intro, T5-text-intro (core half) | `Content.intro` (`IntroData`), the pack's to export. | `dff54ca60` |
| A3-block-strip, A3-move-foe, A3-guard-stays, T3-lose-for-run | Core `loseBlock`, `moveEnemy`, `loseForRun`; `Mechanic.keepsBlock`. | `606e24875` |
| G2-keepsake-leave, T5-trophy-leave (core half) | `Content.leaveRelics: "any"`: an elite's and a boss's relic choice can be left. | `95b9d7a5c` |
| A3-seeds | `FirstChoice.draw`: the first choice offers that many of its cards, drawn by the run's key. | `34d565493` |
| A1-forecast-words | The text game's forecast line in the game's words for health and foes. | `9fa3c690f` |
| A1-story-command | `story` reprints the last map scene a step played (`LogLine.scenes`). | `76eb70d13` |
| A1-loops-blind | `sim:loops` lays a turn that begins with nothing to play through the module's grown payloads and counts its fires. | `3c7afcdc8` |
| T5-relic-value | `Mechanic.relicWorth` prices a relic a module reads, weighed by the run policy as a passive's health a fight. | `457a4c9ee` |
| T5-card-now (core half) | `Mechanic.amountNow`, the amount a card's number reads now. | `8e1863778` |
| T2-trouble-mark, T2-party-mark (core half) | `CaseDef.marks`, carried on each map stop's view before it is chosen. | `f38a80776` |
| T3-routes-tier, A3-scaler-as-run-plays | `discover:routes --tier N\|reached` reads every deck at a tier a run reaches and says which; `bold.routes` counts a route found only there (`routes-tier.json`). | `7be0b2012`, `db283f305` |
| T3-run-after-draw, T4-after-draw | `mechanic.contract` holds `hooks.afterDraw` (the trunk's, from last-train's T4) and this unit's members to be functions. | `b153cd391` |
| 2 (the stop) | The stop bound is no less than three times the slowest finished chunk (the stub's 20 chunks drew it at 1.1 s). | `dd9b862a8` |

### The readings, each with its theory (full in the notes)

- **The third game's counts, on the copy.** Before: Fright 141 stood / 133 shown, panic 123/106 (pass); the big
  noise 23/14 (in the lane 24/14, failing; the copy's fence differs); open dares 49/12 (fail). With the money move:
  open dares 49/28, `pays` at the turn's end in 16 fights; they fail only "its sentence does not say so", and pass
  with the claim `{ move: "pays", when: "turn-end" }` added. I guessed 35 to 45 shown: wrong, 16 pay and 12 forfeit.
  With makers first: the share probe found no maker of the noise (it reads 0 unless a reader is in hand); the gated
  probe found 18. The noise then stands in 31 and shows in 15: I guessed 25 to 30, wrong. Of 71 turns it stood, a
  reader was played after it in 36; in 35 a reader was playable at the turn's end and not played, and T2 and a search
  four times as wide played none there; from the turn's start they used the noise in 4 and 6 of the 35. The player is
  not the cause: the noise stands beside a reader the cage cannot afford to play.
- **The search.** On 650 turn starts of the copy, T2 at its defaults was beaten by 5x on 33 (5.1%); with `distinct`,
  by its own 5x on 3 (0.5%) and by the plain 5x on 2. Every beaten plain turn dropped the wide line at depth 1 to 3,
  ranked 11th to 39th; the beam there held 10 nodes of 1 to 4 outcomes (mean 4.9 nodes an outcome). I guessed a
  set-up line falling at a shallow depth (right) for want of width (wrong: the width went to repeats) and 3-5% after
  (wrong, 0.5%).
- **The stuck chunk.** Twelve plain chunks of about 1.5 s and one whose rollout cut is raised: the fence Q3 1.56 s,
  IQR 0.24 s, stuck 4.68 s, stop 15.6 s; the planted chunk named stuck at 5.0 s and stopped at 15.8 s, as guessed.
  `chunks one <kept> --watch 3000` showed the rollout at turn 5,802 of the boss fight against a Wall at 999,912,316.
- **The contract on the copy.** The held-falls plant passed the probe even with its progress the count alone: every
  let-go in 24 of 24 won the fight. The held-then-let walk catches it ("fell from 0.5 to 0 ... after endTurn:hold");
  beast itself passes, and so does the dare with a cleared say (it failed on the old check).
- **Cornered on the copy.** Before: stood 4, moved 1. After the same-step reading: stood 6, moved 5, `costs` in the
  foes' turn in 5 fights, its claim shown.

### Each ask, answered by id

The third game (`--game beast`), 15:

- `pnpm yard ask --game beast --answer T5-count-money --by "harness HW" --how "harness HW-b (e33ac7886): core CountMove gains pays and charges, the run's money a step pays or takes read where both steps end the fight alike, so a won dare shows 'pays the run money at the turn's end' (harness/test/counts-reading.test.ts, the purse)"`
- `pnpm yard ask --game beast --answer T5-noise-order --by "harness HW" --how "harness HW-b (e33ac7886): the counts reading's plain player plays the cards in hand that make a count before the card that reads it (sim makers-first.ts), and share probes a card again with the count's reader in hand, so the noise's makers are found; on a copy of the game the noise still shows in 15 of 31 fights because in 29 of 35 such turns no wider search plays its reader either: the game's"`
- `pnpm yard ask --game beast --answer T4-gated-makers --by "harness HW" --how "harness HW-b (e33ac7886): share probes each card that did not make a count alone again with a reader of the count in the hand, so a count shown only beside its reader has its makers (beast's noise 18, Hype 4 more)"`
- `pnpm yard ask --game beast --answer T5-search-order --by "harness HW" --how "harness HW-b (27452b443): a probe found the beam of 10 held 1 to 4 different lines (the same cards in other orders, an equal card's other copy) on every turn a 5x search beat; T2Params.distinct keeps one node of each outcome: beaten turns 5.1% to 0.5% on 650 turns of the copy; the measuring rung sets it once RUN_SEARCH carries --distinct 1"`
- `pnpm yard ask --game beast --answer T5-end-turn-full-hand --by "harness HW" --how "harness HW-b (27452b443): the same cause as T5-search-order (card lines crowded out of the beam by repeats of one line), mended by T2Params.distinct"`
- `pnpm yard ask --game beast --answer T5-leaf-after-end --by "harness HW" --how "harness HW-b (27452b443): core Mechanic.value's contract says the search reads it after the turn's end and the foes' turn, the hand discarded: a module prices that state, so terms for a hand or a mid-turn cage are dead and go"`
- `pnpm yard ask --game beast --answer T4-cleared-stays --by "harness HW" --how "harness HW-b (d960ef558): mechanic.contract fells a room through core defeatEnemies where the defining module keeps foes at 0, so a cleared say is heard and every walk runs (harness/test/contract-stays.test.ts)"`
- `pnpm yard ask --game beast --answer T4-held-falls-masked --by "harness HW" --how "harness HW-b (d960ef558): the held-falls plant's progress is the held count alone, and a walk that plays until something is held lets it go where the fight goes on; on a copy of beast the plant is now caught"`
- `pnpm yard ask --game beast --answer T4-probe-held --by "harness HW" --how "harness HW-b (d960ef558): the probe's held-then-let walk holds what the module lets in across turns and lets it go with foes still standing, from the starter and from the risk deck, three runs each"`
- `pnpm yard ask --game beast --answer T5-loss-read-as-lock --by "harness HW" --how "harness HW-b (27402b7c5): core CountDef.empties 'turn-end' says a module empties a count at every turn's end by rule, and fights.every-fight-ends reads no such count as work undone"`
- `pnpm yard ask --game beast --answer T5-lock-healthy --by "harness HW" --how "harness HW-b (27402b7c5): healthy is half the hero's most health, so a fight begun at 13 of 70 and lost is a lost position (packages/sim/test/lost-not-locked.test.ts)"`
- `pnpm yard ask --game beast --answer T5-growth-table --by "harness HW" --how "harness HW-b (8f79fedca): balance.growth-pays makes the census before the growth measure and reads again a growth result whose table found no census of its content; the gate's job also orders census before growth (HW-a)"`
- `pnpm yard ask --game beast --answer T4-count-same-step --by "harness HW" --how "harness HW-b (919246fe9): core StepOptions.betweenTurns; the counts reading takes a count raised at the turn's end back off before the foes' turn and reads what the rest of the step does (Cornered now shows costs in the foes' turn)"`
- `pnpm yard ask --game beast --answer T5-relic-value --by "harness HW" --how "harness HW-b (457a4c9ee): Mechanic.relicWorth prices a relic the module reads by its id in health a fight, and the run policy weighs it as a passive that heals as much (feature misc); a module that states it has its trophies taken and bought"`
- `pnpm yard ask --game beast --answer T5-trophy-leave --by "harness HW" --how "harness HW-b (95b9d7a5c): content.leaveRelics 'any' lets every relic choice be left; the text line and the shell's 'or none' are HW-c's to draw"`

The second game (`--game delve`), 16:

- `pnpm yard ask --game delve --answer A1-forecast-bounds --by "harness HW" --how "harness HW-b (20ee03a9b): EndTurnPayloads.before names a fire at place -1, and a fire's tier is any whole number from 0; mechanic.contract reads both"`
- `pnpm yard ask --game delve --answer A1-fence-one-choice --by "harness HW" --how "harness HW-b (a31de7be7): a buy or a removal that leaves nothing to pay for leaves the Fence as leaving does, on a map and on the lead board where oneWay is 'on'; the first game is neither, so its records stay"`
- `pnpm yard ask --game delve --answer G2-fence-one-way --by "harness HW" --how "harness HW-b (a31de7be7): as A1-fence-one-choice, the removal's step leaves the Fence and its log names the card taken out"`
- `pnpm yard ask --game delve --answer G2-fence-buy --by "harness HW" --how "harness HW-b (a31de7be7): one rule for a buy and a removal: either leaves the Fence when nothing is left to pay for"`
- `pnpm yard ask --game delve --answer G2-after-raise --by "harness HW" --how "harness HW-b (a31de7be7, 83af9ea86): a module's act on a map's board that leaves one way travels on, as startDay does on arriving; the lead board keeps its page (X4b)"`
- `pnpm yard ask --game delve --answer A3-tick-credit --by "harness HW" --how "harness HW-b (e116d0262, 606e24875): Tuning.tickCredit 'stacks' shares each damage-over-time tick across the sources that put its stacks on, each share's hp event naming its source, so the routes and strength measures credit it"`
- `pnpm yard ask --game delve --answer A3-block-strip --by "harness HW" --how "harness HW-b (606e24875): core loseBlock takes Block off the hero or a foe with its event"`
- `pnpm yard ask --game delve --answer A3-move-foe --by "harness HW" --how "harness HW-b (606e24875): core moveEnemy moves a foe to a place in the line, the others keeping their order"`
- `pnpm yard ask --game delve --answer A3-guard-stays --by "harness HW" --how "harness HW-b (606e24875): Mechanic.keepsBlock is read before rule 13 drops the hero's Block"`
- `pnpm yard ask --game delve --answer T3-routes-tier --by "harness HW" --how "harness HW-b (7be0b2012, db283f305): discover:routes --tier reached reads every deck at the highest tier the strongest player's decks hold at the growth.act boss, every card added at it, and bold.routes counts a route found only there (runs/<g>/lab/routes-tier.json); A3-scaler-as-run-plays stays open for the census and far-stronger and for the gate to make the tier reading"`
- `pnpm yard ask --game delve --answer A3-seeds --by "harness HW" --how "harness HW-b (34d565493): FirstChoice.draw offers that many of its cards, drawn by the run's key in their listed order"`
- `pnpm yard ask --game delve --answer G2-keepsake-leave --by "harness HW" --how "harness HW-b (95b9d7a5c): content.leaveRelics 'any' lets an elite's and a boss's keepsake choice be left; the words are HW-c's"`
- `pnpm yard ask --game delve --answer A1-text-intro --by "harness HW" --how "harness HW-b (dff54ca60): Content.intro holds the run's introduction as data the pack exports; printing it in the text game is the protocol's"`
- `pnpm yard ask --game delve --answer A1-forecast-words --by "harness HW" --how "harness HW-b (9fa3c690f): the forecast's last line says the game's word for health and names foes as the screen does"`
- `pnpm yard ask --game delve --answer A1-story-command --by "harness HW" --how "harness HW-b (76eb70d13): each step that comes to a map row's scene keeps its lines on its log line, and story reprints the later of the last told story and the last scene"`

- `pnpm yard ask --game delve --answer A1-loops-blind --by "harness HW" --how "harness HW-b (3c7afcdc8): where a turn begins with nothing to play, the loop probe lays the largest payload the defining module grows and counts what it fires (its forecast, else the cards laid), so a laid game is read for loops"`

The fourth game (`--game last-train`), 3:

- `pnpm yard ask --game last-train --answer T3-run-after-draw --by "harness HW" --how "harness HW-b (b153cd391): Mechanic.hooks.afterDraw, merged from last-train's T4, runs after the turn's draw, and mechanic.contract holds it to be a function"`
- `pnpm yard ask --game last-train --answer T4-after-draw --by "harness HW" --how "harness HW-b (b153cd391): mechanic.contract names hooks.afterDraw in its type clause; the contract page's line is the checker's (docs/yard/harness/X4-contract.md)"`
- `pnpm yard ask --game last-train --answer T3-lose-for-run --by "harness HW" --how "harness HW-b (606e24875): core loseForRun Exhausts a card now and takes it out of the run's deck as the fight ends, logged cardRemoved"`

The sixth game (`--game only-skating`), 1:

- `pnpm yard ask --game only-skating --answer T1-threat-loot --by "harness HW" --how "harness HW-b (5411bc53f): the boss reading books money a foe turn takes and reads it as a threat (plant letter G; harness/test/boss-loot.test.ts); a run resource a module keeps is not read yet"`

Answered in part, left open for builder C's half: T7-pen-source (core's module source and `Mechanic.cause`; the
narration's line is C's), T5-text-intro (core's data; the text game's printing), T7-rest-seen (the step goes on with
its log; the page that shows the rest is C's), T5-card-now (`Mechanic.amountNow`; the hand's and the text game's
"(15 now)"), T2-trouble-mark and T2-party-mark (`CaseDef.marks` on `MapStopView`; RunMap and the text game).

Items that are no ask, answered by commit above: HW-2a, HW-4.

### For the checker: lines in other builders' files

- `yard/harness/jobs/ladder.ts` `RUN_SEARCH` (no builder's): add `"--distinct", "1"`, so the measuring rung's search
  keeps one node of each outcome (T5-search-order). Without it the switch is built and unused.
- `yard/package.json` (shared): this branch adds `"discover:chunks"`.
- `docs/yard/harness/X4-contract.md` (no builder's): name `hooks.afterDraw`, `keepsBlock`, `amountNow`, `relicWorth`,
  `cause`, `EndTurnPayloads.before` and `CountDef.empties` beside the members it lists.
- Two live games' tests read this unit's mends and must change with it at the merge (or at each game's next stage):
  `games/beast/test/game.test.ts` line 173, `it.fails(` becomes `it(` (its comment says so once T4-held-falls-masked is
  answered: the probe now catches the plant); `games/delve/test/probes-r3.test.ts` lines 174 and 182, `After it: HP`
  becomes `After it: health` (A1-forecast-words). With them unchanged, `pnpm game`'s fast tests fail on these two.
- `yard/harness/jobs/gate.ts` `GATE_MEASURES` (A's): at A3 and A6, `discover:routes --game <g> --tier reached --out
  runs/<g>/lab/routes-tier.json`, which `bold.routes` reads beside the starter's reading.
- The protocol (C's): name a module's own effect by `Mechanic.cause` ("loses 1 to the pen"); print `Content.intro`
  before the first screen; say "or none" on a relic choice `leaveRelics` "any" opens; a tick's `by` now names a card
  on a game that credits ticks, so its loss line may name the card.
- The shell (C's): draw the step a Fence buy, a removal or a raise took on the page the step comes to (T7-rest-seen,
  G2-fence-one-way); read `Content.intro` where the client's `INTRO` stands today; draw a forecast fire at -1 by
  `EndTurnPayloads.before`.

### Whether anything of the first game moved

Nothing moved. The trace gate (`node packages/sim/bin/trace.ts --workers 2`) at `adda9e0cf`: **101 items, 0 differ,
identical** (1,657 s, load 17 to 77). The commits after it that touch core or sim change nothing the first game plays:
`8e1863778` and `457a4c9ee` add module members the first game states none of (its relic features are the same
numbers: no module prices a relic), `3c7afcdc8` is the loop probe (not played by the trace), `dd9b862a8` the lab's
progress file, `f38a80776` map stop marks (the first game is not on a map), `187929446` a comment. Every switch this
unit added is off where the game states nothing: `T2Params.distinct`, `Tuning.tickCredit`, `Content.oneWay` for the
Fence and the board (the first game is on the lead board and states none), `Content.leaveRelics`, `FirstChoice.draw`,
`CountDef.empties`. Its text digest (`packages/sim/test/text-digest.test.ts`) is 2 of 2 equal at the final head (in
`pnpm game` below). No file under `games/four-dollars` or `packages/content-noir` changed.

### What is not built

- T3-routes-tier, A3-scaler-as-run-plays, in part: the gate does not make `routes-tier.json` itself (builder A's
  `jobs/gate.ts GATE_MEASURES` would list `discover:routes --tier reached --out runs/<g>/lab/routes-tier.json` at A3
  and A6); `bold.spike-proved` and `bold.one-route` read the starter's reading alone; a fixture scaler that counts
  raises was not read whole through the measure.
- A3-no-cruise, LN296; the advisory censuses LN136, LN137, LN138, LN139, LN140, LN141, LN146, LN147, LN233 to LN235,
  LN237, LN238, LN295, LN297, LN298; LN212, LN223, LN224; LN214, LN215, LN218, LN262, LN263.
- A1-route-carry (the run policy's worth of what a fight carries, a module's pay at a stop: it needs the leaf's
  runWorth price on the route's features), A3-fit-partner, T5-census-smith, A3-relic-words, T3-refill-line,
  T1-train-growth-reading.
- T3-drawn-this-turn: a member called as each card is drawn, with the count drawn this turn; the trunk's
  `hooks.afterDraw` runs once after the turn's draw. The contract page (`docs/yard/harness/X4-contract.md`, no
  builder's) does not name `afterDraw` yet. T2-scene-stop, T2-tip, T2-herd-count, T4-nan-order, T4-map-act-leads (its fields are read in the wiki and the client, C's), A3-offer-lean, L26,
  B5.14-office, HV-NH4 (no check of mine meets a shape it cannot read after this unit's mends), HU-NH9c.
- The in-gate fight readings (`checks/fights/run.ts`, `fight-ends-read.ts`) write no progress file.
- The forecast of each named payload on the observation (C's T4-incoming-hold waits on it: core's `forecastTurn`
  takes a payload already).

### What each live game's next stage meets

- **The third game (beast), T5 (held at round 7).** Its dares claim `{ move: "pays", when: "turn-end" }` beside
  their forfeit, the cage's push and bars state `empties: "turn-end"`, and the big noise's shortfall is the game's to
  mend (shown while a reader is in hand that the cage cannot afford to play); its `it.fails` on T4-held-falls-masked in
  `test/game.test.ts` now passes the probe and becomes a plain test, and the dare may state its cleared say again.
- **The second game (delve), A3 (running).** Its forecast pin in `test/probes-r3.test.ts` reads "After it: health"
  now; its quarry may state `tuning.tickCredit: "stacks"`, its seeds `firstChoice.draw`, its keepsakes
  `leaveRelics: "any"`, and its cards may call `loseBlock`, `moveEnemy` and `keepsBlock`; its Trader and forge go on by
  themselves after a step that leaves one way, which its client draws (G4).
- **The fourth game (last-train), T4 (running).** A card lost for the run is core `loseForRun`; a case's trouble mark is
  `CaseDef.marks`, which its next map stage states.
- **The sixth game (only-skating), T6 (running).** A party's boss that takes the skater's loot reads as threatening at
  T5; a case's party and spot marks are `CaseDef.marks` at its map stage.

### Suites at the final head

At most two workers, on a machine shared with the live runs (load 17 to 77):

- **The first game's trace gate** at `adda9e0cf`: 101 items, 0 differ, identical (1,657 s). Its text digest: 2 of 2
  equal (inside `pnpm game`, and alone).
- **`pnpm game --game four-dollars --workers 2` at the merged head `b153cd391`**: 37 of 38 steps ok in 495 s, fast tests
  5,928 passed and 2 failed (the same two live-game tests; last-train's new tests pass), harness tests 569 of 569, the
  ledger ok. Before the second merge, at `83af9ea86`, 37 of 38 steps ok in 502 s: every typecheck (25 projects), the
  ledger ok, harness tests 569 of 569, screen checks 258, briefs 93 (`runner.test.ts` timed out under load and passed
  run again alone), intake and stop page 140, story checks 53 and 1 skipped, the wiki 375 pages, the art check 72 and
  15 skipped, audio 15, play server 31; fast tests 5,578 passed and 2 failed, the two live games' tests named above
  for the checker (beast's `it.fails` that this unit answers, delve's forecast pin). An earlier run failed
  `harness/test/bin.test.ts` once because I committed while it ran (its verdict read one commit behind); the second
  run passed it.
- **`pnpm game` for the fixtures** `stub`, `stub-map` and `stub-frame`: each fails only those same two live-game
  tests (37, 38 and 35 steps).
- **The dry run** (`harness/test/dryrun`, one worker): 43 of 43 (586 s).
- `pnpm typecheck` (all 38 projects): clean but `games/delve/client`, which imports `art-runs/yard-delve/...` that this
  sparse checkout does not hold (it compiles on the trunk). `pnpm yard ledger check`: ok.
- The tests of this unit, each red on the code before it (read by putting the old file back): counts-reading (3),
  contract-stays (2), lab-stuck (2), growth-table (2), boss-loot (2), routes-tier (2) in `harness/test`;
  stuck-chunk (3) and routes-tier (2) in `packages/discover/test`; distinct-beam (2), lost-not-locked (3),
  loops-laid (1), relic-worth (2) in `packages/sim/test`; one-way-steps (3), tick-credit (2), module-verbs (4),
  leave-relics (4), first-choice-draw (2), map-marks (2) in `packages/core/test`; forecast-words (1) and scene-story
  (2) in `packages/players/test`. Load slowed `packages/sim/test/harness-books.test.ts` R27 and
  `run-policy.test.ts`'s fit past 5 s alone on the base code as on this branch.
