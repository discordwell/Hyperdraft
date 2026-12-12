# Harness unit HU, builder B: the content a screen reads, held where it can be mended

The goal: a game the harness builds reaches its screen stage with what the screens read of its content and rules
already right, so the slice never fails on work no lane of it can do. The second game's T7 took eleven rounds, two of
them on a harder fight's pay and a forced day's one way, which no stage before T7 was held to. Branch `yard-hu-b`, cut
from the trunk at HT's merge. The progress log, each theory beside its run: `yard/notes/harness-HU-b.notes.md`.
Scratch tools: `yard-hu-scratch/b/tools/`.

## What was built, item by item

| Item | What | Commits |
|---|---|---|
| 1 | `fights.harder-pays` held at T5 as well as A4 and F1. `content.board-ways` (gate: T4, T5, A1, A4, F1, F6): whole runs walked through the engine with no page (a lead board's with every foe at 1 health and the hero's health topped up; a map's read from its maps), failing a day with one way and nothing else, and a harder fight no board offers beside a plain one. `content.card-words` (band, target `cards.words`, 40 words; ask T7-card-words-budget). `content.map-made` fails a map kind with no word. `content.act-seams` (gate: T5, A4, F1, F6). `screen.harder-way`, `screen.map-shows-ahead` and `screen.scene-shown` name the content's check when the content is the cause | `40c195467`, `f332d9583`, `0a4601119`, `1173473b8` |
| 2 | A day of the lead board with one way and nothing else goes straight on where the content states `oneWay: "on"`, as a boss's day does; the lead's `leadGone` carries `straightOn` (rule 120, 132, or `one`). Absent, the board shows the page: the first game's play | `26af19550`, `f332d9583` |
| 3 | The board's view of the act ahead (core `AheadView` on `BoardView.ahead`: today, the last day, each day to come whose fight the rules fix, the boss's last; `LeadView.harder`). `screen.map-shows-ahead` reads it on a lead board's run page that offers two ways or more, and "examined 0" on a game that travels fails. `screen.scene-shown` reads the seams between acts | `1173473b8` |
| 4 | `fights.every-fight-ends` reads the runs people and lookers played: run logs (playtests/runlogs and the game's run folder) and the walks a looker names in the stage results, each long fight played from its own start by the run's own player and one five times as wide, judged as the measuring player's; a reading that did not read them is stale. `FightOut.cut`; the lab's win share and the routes count a cut fight apart from a loss | `c1db5a838`, `d0996362b` |
| 5 | The census and the growth measure read untrusted, saying why, where the measuring player wins under `measure.least-wins` (5) at the point each reads. `players.wins-through` (gate: T5, A3, A6, F3). `sim:growth` reads a person's runs of the same build alone; `players.growth-use` (advisory) | `bb9e3f371` |
| 6 | In the core: `HERO`, `JunkCardDef.says`, `EndTurnPayloads.name(…, fight)`, `run.carried(…, fight)`, a map's cold-open kind deals `run.coldOpen` first. The leaf prices a room's wave where a game states `roomWaves`. `mechanic.contract`'s probe walks the risk module's cards | `c17cf3b7d`, `9717a1862`, `d0996362b`, `77520239f`, `dd2901e32`, `bb31c419c` |

## 1. What each screen gate reads of the content and the core

| Screen gate | What it reads that is not the page's | Held now, and where |
|---|---|---|
| `screen.harder-way` | what a harder fight pays (sim `fightPays`, a module's `pays`) | `fights.harder-pays`, T5 (was A4 and F1 only) |
| `screen.harder-way` | a page with one way: the board's forced days (core `dayActions`, rules 120 and 132) | `content.board-ways`, T4 and T5; the core's `oneWay` mends it |
| `screen.harder-way` | a harder fight offered beside a plain one | `content.board-ways` |
| `screen.map-shows-ahead` | a map kind's word | `content.map-made` (T4 on), new fault |
| `screen.map-shows-ahead` | what lies ahead on a lead board | the core's `AheadView`, built for every game; the page draws it |
| `screen.scene-shown` | scenes by row, and an act's closing and the next act's opening | `content.act-seams`, T5, A4, F1, F6; a scene's row by `content.map-made` |
| `screen.words-at-rest-fight` | the cards' own words at rest | `content.card-words`, T4, T5, T7, A3, F1 (its fault naming it: the checker's line below) |
| `screen.glyphs`, `screen.truth` | intents and statuses the engine holds | none: every intent part has a glyph in the shell; what is drawn against the state is the page's |
| the rest | the page alone (clipping, cover, dress, figure size, veils, text size and contrast, resize, recording, one tuning, wiring, the readers) | none needed |

**The second game's two T7 faults at T5** (its content as it stood before round 10: trunk `7c811562e^`, the same
content and modules as T5 r10's end, `385dee731`; copied to an untracked `games/zdelve-r9`, removed after). Theory:
harder-pays fails the Ice Cave and the Thing in the Lake; board-ways fails forced days by rules 120 and 132. Read:
`fights.harder-pays` fails all three elites (the Shield-bearer too: A Mender at the Wall also gives a named thing,
which I missed); `content.board-ways` fails 7 one-way days by rule 120 (first: regular run 4, act 1 day 5, Bear in the
Hill) and 4 by rule 132 (hard run 7, act 1 day 4, the Ice Cave) in 222 boards of 20 walked runs. Both would have
failed T5's gate.

## 2. A day with one way

The first game's forced days do reach a board with one way and nothing else: 5 in 8 walked runs (theory right), 80 of
580 boards in `content.board-ways`'s walk (57 by rule 120, 23 by 132). So the rule is the game's to state:
`Content.oneWay` absent keeps the page and the first game's play, seed for seed; `"on"` goes straight on in
`startDay`, whatever the hub offers (they stood on the page the step left, as before a boss). No new event kind: the
first game's client tables a timing for every event kind, so `leadGone` carries `straightOn` instead. Contract test:
`core/test/run/one-way.test.ts` on the scaffold's pack, its midpoint given a fight of its own: the page with the rule
absent, none with it, and the state the same as the two presses the player would have made. A map's run goes on by its
own rule, as before.

## 3. The golden rule on a lead board

"Ahead" in the engine's terms is `AheadView`: today, the act's last day, and each day to come whose fight the rules
fix (the late case, the day the midpoint must be followed by, on Hard the first harder fight's, the boss by the form its
flags choose now). Each lead says whether it leads to a harder fight (`LeadView.harder`); its last day and pay were
already its own. `screen.map-shows-ahead` fails a lead board's run page that offers two ways or more and declares
neither a map nor `ahead` (`screen.ahead-undeclared`), one that declares it and does not draw a fight of it by name
(`screen.ahead-unshown`), and a game that travels whose pages offer no choice of ways (`screen.ahead-unrecorded`).
`screen.scene-shown` fails an act that ends with no scene (`screen.seam-unshown`, naming `content.act-seams`) and
counts closings and openings as scenes a page must play. Plants: `screen.ahead-unshown` (stub), `screen.seam-unshown`;
the map's stays `screen.map-next-row-only` (stub-map).

What the first game's board shows today (its own client's facts in `yard-her-acts`, read only): "Day 5 of 12", each lead
on the district map with its words, the run's numbers. No boss by name, no day the midpoint must be followed by. Under
the rule it fails: its run pages are read and declare nothing (`screen.ahead-undeclared`); it is at no stage that runs
the gate. The second game (its graphics lane's facts, read only): 60 of 135 run pages offer two ways or more and none
declares a map or `ahead`, so it fails `screen.ahead-undeclared` on those, and `screen.seam-unshown` twice. It must draw
its board's `ahead`: the act's boss and last day, and the midpoint's and the harder fight's day, by name.

## The readings of every new check today (read only; theory before each)

| Check | Theory | The first game | The second | The third |
|---|---|---|---|---|
| `content.board-ways` | first and second fail one-way, third passes (map) | fail: 80 of 580 boards (rule 120: 57, rule 132: 23) | fail: 4 of 222 (2 by rule 120, 2 by 132; the forge's raises are rarely affordable with foes at 1 health) | pass: 316 map choices, 27 with a harder way beside a plain one |
| `fights.harder-pays` (now at T5) | all pass | pass, 9 of 9 | pass, 3 of 3 (its ore, `Mechanic.pays`) | pass, 3 of 3 (a trophy) |
| `content.card-words` | first and third pass, second fails about a dozen | pass, longest 21 | fail: 6 cards (24 faces), Raise the Fold 140 | pass, longest 25. Wrong on the count |
| `content.act-seams` | first passes, second fails | pass, 2 seams shown | fail, 2 seams bare | one act: nothing yet |
| `screen.map-shows-ahead` (lead board) | first and second fail | fails (v1 boards declare nothing) | fails 60 run pages | unchanged: every run page declares its map |
| `screen.scene-shown` (seams) | second fails | v1: map scenes only, as before | fails 2 seams | unchanged |
| `players.wins-through` | second fails | not read (no census on the trunk) | would fail: HT's check read its measuring player at 0 of 200 on T5 r10 (not read again here) | not read |
| `fights.every-fight-ends`, recorded runs | Cell Nine fails from the looker's walk | (see 4) | | (see 4) |

## 4. Long fights from the runs people and lookers played

The gate's reading now reads, beside the measuring player's own runs, the game's run logs (a `.jsonl` whose header names
the game, under `playtests/runlogs` and the game's run folder: the owner's, a looker's, a session's) and the walks a
looker names in the stage results (`run-hard-<seed>.txt`, walked again by the expert, as the lookers walk). Each fight
of them past the reading's fence, or one the run stops inside, is played from its own start by the run's own player
(its recorded actions; a walk's player step for step) and by a player five times as wide, and judged by HT's `faultOf`.
A fight neither ends fails the gate with the run named; a log another build wrote is listed as not read, with why.
`pnpm sim:ends --recorded FILE` takes the list; the gate writes it beside the reading and makes the reading again when
the runs the game's folders hold change. Regression: `harness/test/fight-ends-recorded.test.ts` (the scaffold's cold
open planted so it cannot end, met by a looker's walk and by a person's run log, and by no run of the gate's own player:
judged before, nothing; now `fights.never-ends`, naming the run).

**The third game's Cell Nine** (theory: it fails as the game's, named by the walk). On this branch's copy of the third
game's content (the trunk's, unchanged since), the walk `run-hard-1001515` (named in `results/T5/r3/p0/looker-screen.md`)
by the expert, against HT's fence (ordinary fights over by turn 10), one slot, 2,783 s: 7 fights; Cell Nine (act 1, its
fight 7) cannot end: the expert and a player five times as wide both still going at turn 100, no health lost, the board
at turn 84 the board at turn 82. The gate's fault: "Cell Nine (act 1, normal), in the walk run-hard-1001515 ..., its
fight 7: the run's own player played 100 turns, and it was still going; a player 5 times as wide played 100 turns, and
it was still going. Neither side can finish it: from turn 82 the board at each turn's start comes back every 2 turns".
Right. At the gate the third game's four named Hard walks are walked again; this one is the costly one.

`FightOut.cut` carries a fight cut at the cap; the lab's `winRate` and the routes' share of fights won count over the
fights that ended (`discover/test/cut.test.ts`: two won and lost, two cut, reads 0.5 where it read 0.25). The census
already counted its capped runs apart.

## 5. A number read where nobody wins

`measure.least-wins` is 5 runs won: at the census's 200 runs, 5 wins put the share's 95% interval at 1.1% to 5.7%,
clear of zero; under it no card can show a drop from almost nothing, and no lift clears the census's interval of about 5
points of runs won. The census reads its point at the run's end, the growth measure at its act's boss (the best way of
drafting). T5 is the stage a new game must have a player that wins through the acts it has: its job reads the census
and the growth measure first, and the stage settles its forks on them; A4 only stages the acts rough with random and
greedy runs, and A5 certifies a reference player long after the pool is built on those readings. `players.wins-through`
holds it at T5 and every stage that reads the census again (A3, A6, F3). The sound census fixture had every arm lose
(its wins began at a score its base never reaches); its starter now wins about half its runs.

## 6. The asks

Answered, each for every game (the commands for the session, from `yard/` on the trunk after the merge):

- `pnpm yard ask --game delve --answer T7-pay-order --by "harness HU" --how "harness HU-b (40c195467): fights.harder-pays is held at T5 as well as A4 and F1, and content.board-ways (T4, T5, A1, A4, F1, F6) reads the run's own board through the engine, failing a day with one way and a harder fight never offered beside a plain one; screen.harder-way's faults name those checks where the content is the cause"`
- `pnpm yard ask --game delve --answer T7-forced-day --by "harness HU" --how "harness HU-b (26af19550, f332d9583): a day of the lead board with one way and nothing else goes straight on where the content states oneWay: \"on\" (core content.ts), as a boss's day does, and the lead's leadGone says straightOn; absent, the page stays, which is the first game's play"`
- `pnpm yard ask --game delve --answer T7-map-gate-zero --by "harness HU" --how "harness HU-b (1173473b8): the board's view carries the act ahead (core AheadView) and screen.map-shows-ahead fails a lead board's run page offering two ways that declares or draws none of it, and a game that travels whose pages offer no choice; screen.scene-shown fails an act that ends with no scene (content.act-seams)"`
- `pnpm yard ask --game delve --answer T7-card-words-budget --by "harness HU" --how "harness HU-b (0a4601119): targets.ts cards.words (40 words, between the first game's longest card, 21, and delve's shortest a looker found too long, 75) and content.card-words (T4, T5, T7, A3, F1) read every card at every tier as a player reads it"`
- `pnpm yard ask --game beast --answer T4-hero-speaker --by "harness HU" --how "harness HU-b (c17cf3b7d): core content.ts exports HERO, the hero's speaker a pack imports, so no pack spells another game's hero"`
- `pnpm yard ask --game beast --answer T4-owed-line --by "harness HU" --how "harness HU-b (9717a1862): Mechanic.run.carried is told the fight under way and the module's state in it on a fight's screen"`
- `pnpm yard ask --game beast --answer T4-door-heads --by "harness HU" --how "harness HU-b (c17cf3b7d): EndTurnPayloads.name is handed the fight under way, so a module names a payload by what it would do now"`
- `pnpm yard ask --game beast --answer T4-probe-dares --by "harness HU" --how "harness HU-b (dd2901e32): mechanic.contract's probe walks twice with every card the risk module reads in the deck (greedy, and the empty payload each turn); on beast's pack they take, lose and bill dares, and a throw planted in the dare's card fails the gate"`
- `pnpm yard ask --game beast --answer T7-cold-open-plan --by "harness HU" --how "harness HU-b (c17cf3b7d): a map kind whose pool is the act's cold opens deals run.coldOpen first, so a run opens on the cold open its profile and replay name"`
- `pnpm yard ask --game beast --answer T7-junk-words --by "harness HU" --how "harness HU-b (c17cf3b7d): JunkCardDef.says carries what the card is for; the chassis's card text reads it (builder C's render) and the game states its line"`
- `pnpm yard ask --game delve --answer T3-wave-leaf --by "harness HU" --how "harness HU-b (d0996362b): where a game's tuning states roomWaves: true, the searching players' leaf prices a wave a cleared room brings as foes already in the room (sim eval.ts wavesToCome), so felling the last foe is never a loss; absent, the first game's leaf is unchanged"`

Not answered, each the harness's:

- delve T3-routes-tier: not built; the routes measure's partner search over raises (or decks sampled from whole runs at
  their tiers) is its own unit's work.
- delve T5-census-smith: not built; a census read on a population inside a road's range is the census's own redesign.
- beast T4-map-act-leads: not built; ActDef's midpoint, elites and street are read by the wiki, the story lint, the
  scaffold's client, tools/words and delve's client and record (builders A and C, and a game): a split of ActDef into a
  lead act and a map act is the checker's to place across them.
- beast T4-probe-held: open; the new walks reach bursts (3 in the walk that holds every door) and held things (5 in the
  greedy one), but beast's planted progress that falls at a burst still passes (its it.fails stays failing).
- beast T5-relic-value: not built; the run policy's score is a fitted weighting of features, so a module's relic worth
  needs a unit its weights read (a feature of its own with a weight, or a worth measured by fights with and without it).
- beast T5-search-order: not built; a search over several orders of the same cards changes every game's turn search,
  the first game's trace among them, and needs a game-stated switch and its own measure.

## For the checker: lines in others' files

- **Builder C (core/src/text, protocol):** the text game prints the board's `ahead` (absent a game word for it, print
  nothing, so the first game's text digest holds), says a lead gone with `straightOn` ("It cannot wait: you go to the Ice
  Cave."), marks `LeadView.harder` on a lead's line, and `junkText` adds `JunkCardDef.says` after the rule.
- **The shell's owner:** `GamePageFacts.ahead` (the observation's `screen.ahead` handed over as `map` is, the template's
  `layerOf`), drawn on the run page by name; `FactsTable.scenes` states an act's closing and the next act's opening while
  they play (the step's `actEnded` and `actStarted` panels) and the template scripts a frame on a step that ends an act.
- **The scaffold (harness/scaffold/content):** `oneWay: "on"`, and a pool lead or two so its harder fight stands beside a
  plain one: `content.board-ways` fails the scaffold's pack as written, so every new game would fail T4's gate first.
- **`screen.words-at-rest-fight`:** where a card's own words pass `cards.words`, its fault names `content.card-words`.
- **The ledger:** rows added, each bound to its check: B5.21-one-way-board, B5.24-harder-offered (content.board-ways),
  B5.21-card-words (content.card-words), B5.14-seam-shown (content.act-seams), B5.29-wins-through (players.wins-through),
  B5.29-growth-use (players.growth-use). No other row touched.

## What is not built

1. **Asks not answered** (the list under 6): delve T3-routes-tier and T5-census-smith; beast T4-map-act-leads,
   T4-probe-held, T5-relic-value and T5-search-order.
2. **The text game's lines and the shell's facts** for what the core now says (`ahead`, `straightOn`, `harder`, a junk
   card's `says`, act seams as scenes): the lines are listed for the checker above. Until the shell declares `ahead`,
   every lead board's run page with two ways fails `screen.map-shows-ahead`, the second game's among them.
3. **The session driver's own runs** (the second game's `drive.ts`): read where they are written as run logs under the
   game's run folder, not where a driver prints only text.
4. **A run log of another build** is listed as not read by the fight-ends reading, never replayed on its own build (as
   `yard runs` does in a scratch copy of the commit).
5. **`measure.least-wins` on the boss reading and the tiers**: the census and the growth measure say they are
   untrusted where nobody wins; `content.boss-threatens` and `bold.far-stronger`'s tiers do not yet.
6. **A held pen read across a turn and then burst** in the contract's probe (T4-probe-held).

## What each live game must change at its next stage

- **The second game (delve), now in A1 and G1 on the trunk** (its A1 began while this unit ran; these gates reach it at
  its next A1 gate once merged). At A1: state `oneWay: "on"` in its content and take out `client/engine.tsx`
  `packStep` and `onlyWay` (its `nextFight` steps the core's `step`, which now goes straight on); write a closing or an
  opening at each seam between its acts (`content.act-seams`); say its six long cards in fewer words
  (`content.card-words`); hand its run layer the board's `ahead` and draw the act's boss and its forced days by name
  (`screen.map-shows-ahead`); state `roomWaves: true` in its tuning if its fight 8's stall is to go from its players
  (ask T3-wave-leaf). At A3 `players.wins-through` fails while its measuring player wins no run.
- **The third game (beast), at A1:** say the Beast's lines through the core's `HERO` in place of `{ by: "augie" }`;
  give Dead Air its `says`; its pen's `name` may read the fight to say "shut the door on two", and its dare's `carried`
  the fight to drop a forfeit already paid; `fights.every-fight-ends` fails Cell Nine from the looker's walk (run seed
  1001515). Its first-row cold opens now open where `run.coldOpen` says (its tests pass unchanged).
- **The first game:** nothing. Its content states neither `oneWay` nor `roomWaves`, so its play, its trace and its
  text digest are unchanged (the readings under Suites); its own client's board would fail the golden rule's lead-board
  reading, at no stage it still runs.

## Suites at the final head

At the final head (after the trunk's merges `04de54fec` and `0125c1249`; the second brought only the second game's
art, client and records, BRIEF 5.31 and ledger rows), at most two workers:

- `pnpm typecheck`: 37 projects clean.
- **The first game's trace gate: 101 items, 0 differ, identical** (`node packages/sim/bin/trace.ts --workers 1`, 4,048 s,
  on the code with every engine and player change of this unit). Its trace did not move. The text digest's sample holds
  (`pnpm game --game four-dollars --workers 2`: ok in 472 s; fast tests 5,102 passed, 4 expected fails; the wiki check
  375 pages).
- `pnpm game --game stub --workers 1`: ok (two files timed out under load and passed alone: intake bind, story).
  `pnpm game --game stub-map --workers 1`: ok.
- My packages' fast tests (core, sim, players, mechanics, discover): 1,318 passed; the leaf, growth and door-heads
  files again after the last changes: green.
- `harness/test`: 512 passed (66 files). `harness/checks/screen/test`: 241 passed. `harness/test/dryrun`: 38 of 38.
  `harness/brief/test`: 91.
- The second game's client tests (`games/delve/client`, on this head's core): 372 passed, 1 expected fail. The third
  game's tests: 335 passed, 2 expected fails (its probe-held test still an expected fail).
- `pnpm yard ledger check`: ok.
