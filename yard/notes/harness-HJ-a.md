# Harness unit HJ-A: the scaling measure

The owner, after playing the second game's slice (BRIEF 5.24): a player should break the game a little, in more than
one way, and each way has to be arranged. "You don't want something where it's just 'use it by itself' or like the
card that gets more powerful when you just place it at the end." The harness had proved a bold pool by "the starter
deck plus one card clears the growth line", which rewards exactly that card. This unit makes the harness measure what a
scaler needs, count the separate ways, and see one route that takes every win, in every game; and it shows the measure
on both games as they stand.

Branch `yard-hj`, merged with `origin/yard-trunk` (HI's merge, 9bd537b63) and pushed. Notes:
`yard/notes/harness-HJ-a.notes.md`.

## What a route is

`yard/harness/targets.ts` GOES_OFF holds the words:

- **A scaler** is a card or relic whose effect grows with a count the game keeps. It is read from content as data
  (`packages/discover/src/scalers.ts`), never from a designer's list: an amount `per` a core count (cards played this
  turn, a status's stacks, scries made, steps filled, the exhausted pile); a hit repeated against a status that adds
  to every hit (each repeat adds the stacks again); a lasting trigger that adds to a kept count each turn (it reads
  "turns") or on a recurring event (it reads that event's tally, "on:drinkPlayed"). A one-time gain, a trigger a fight
  fires once, a flat card: no scaler.
- **A module's own card** (its effects are the module's data, which core cannot read) is a scaler only when its module
  states what the card reads. The smallest contract member is `scales` (below, for the checker). With no statement
  the measure lists the cards unread and the bold checks fail by name (`bold.unread`).
- **A route** is a scaler with what feeds it: the partners the measure finds. Two routes are one when one names the
  other a partner or their partner sets are at least half the same.

## The measure

`pnpm discover:routes --game <id>` (`packages/discover/src/routes.ts`, `bin/routes.ts`) writes
`<runs>/<game>/lab/routes.json` (raw readings) and a `.md` page (the judgement).

- **Fights.** Every boss and elite of the game, on Hard, by the lab's pilot (t2), each read to turn 9 with every
  enemy's health and the player's entering health times 10, so no fight ends first by a kill or a death, while every
  hit lands as dealt and the pilot weighs it as it does. (Hits cut to a quarter let 7 and 11 of 18 of the second game's
  probe fights end in deaths before turn 9: its foes' Rise and snaps are not hits a shape scales.) The lab gained one
  thing for it: a fight's `turns` stops it as the next turn starts (`lab.ts`, `types.ts`); absent, as before.
- **Growth, read from the start**: damage a turn over turns 7 to 9 against the base's over turns 1 to 3, the base
  being the starter less its scalers (the research's G9 window, bold.growth-ratio's turn 8 against turn 2 smoothed).
  The deck's own ratio is printed beside it; it cannot see a scaler whose count starts again each turn. On the second
  game a second Drive Home reads 1.03 on its own deck's ratio and 2.34 from the start.
- **Three decks a scaler.** Alone: the starter and it, at one card more than the starter holds and at up to the lab's
  three copies while it stays under the line (another copy is no arrangement). Partners: the same and up to three
  cards found by search, each kept only when what it adds beside the scaler beyond its own worth has a 95% interval
  above zero, first on a quick look, then on the full fights; a self-starting scaler's partners are searched among
  every card (what multiplies it), any other's among cards that are not self-starting scalers (a route of its own).
  A core count's candidates are the cards whose data feeds it; a module's count searches the whole pool. Filler: the
  same among four draws of three cards at random from the pool's other cards.
- **Verdicts** (`judge`, pure: the checks read a result the way the tool printed it). Self-starting: clears the line
  alone or among filler. Arranged: clears it only with its partners, which do not clear it without it. Rides: no route
  of its own, but it lifts a self-starting scaler and joins its route. Dead. A reading under the line whose interval
  reaches it is marked "at the line".
- **What arranging costs**, for every route, on the fights as they stand: the turn from which its damage a turn
  catches a filler deck of its size, the share it gives up before, and what each deck wins.
- **Against each other.** The strongest player's whole runs (the reference, and a line drafted by the lab's own card
  values when the reference takes no card or wins too few; the one with more wins, then more fights, is read): each
  route's share of the read wins, and how alike two winning decks' added cards are (shared over the larger, a pair over
  half alike counted). No share is read under `routes.least-decks` decks.

## Targets and checks

| Row | Line | From | Held by |
|---|---|---|---|
| `routes.line` | 2.5 times | control: the first game's starter 1.03 [0.95, 1.11] and the starter with Knuckle Up (a one-time gain, the reference game's Inflame) 1.59 [1.47, 1.72] fail; the starter with Demon Form at its published value, planted, 4.05 [3.75, 4.34] (own ratio 4.19, the research's model 4.11) and with Bad Temper 5.48 [5.09, 5.88] pass; 60 fights an arm. The line is the geometric mean of 1.59 and 4.05, rounded; the gap between intervals 1.72 to 3.75. | all three checks |
| `bold.spike-proved` | no scaler clears the line alone or among filler | owner (5.24), band | `bold.spike-proved`; plant `bold.self-starting-scaler` |
| `routes.count` | more than one separate arranged route | owner (5.24), band | `bold.routes`; plant `bold.two-routes-one` |
| `routes.count-reference` | about three | reference-inferred (research `reference-spikes.md` section 2), advisory | printed by `bold.routes` |
| `routes.one-route` | no route rides every read win | owner (5.24: "it's solved"), band | `bold.one-route`; plant `bold.one-route-wins` |
| `routes.share-reference` | about three quarters | reference-unmatched, counted (Spire's most-held scaling card: 59 to 74% of a character's A20 Heart wins), advisory | printed by `bold.one-route` |
| LIMITS `routes.windows`, `routes.stress`, `routes.fights`, `routes.search`, `routes.least-decks` | the measure's numbers, mirrored by discover's `ROUTE_SHAPE` | design and measured | `harness/test/bold-routes.test.ts` holds them equal |

Why three routes for the reference figure: in the research's count of A20 Heart winners, each character's scaling
cards held by a fifth or more fall into about three groups feeding different counts (Ironclad: Strength, Exhaust,
Block; Silent: Poison, Shivs and Discard, Wraith Form; Defect: Focus, Creative AI, Echo Form; Watcher: Stances,
Mantra, Deva Form). The owner's own line is "more than one", so the band is two and three is printed beside it.

`bold.spike-proved` and `bold.routes` hold A3 and A6; `bold.one-route` holds A6 and F3 (it needs whole runs). The
plants are written at the result level, as the players' gates' are (`plants/bold/routes-base.ts` makes a sound result
from any game's own cards); the measurement-level plant is `packages/discover/test/routes.soak.test.ts`, which plants
Demon Form in the first game and asserts the measure calls it self-starting, and reads the line's controls.

`GOES_OFF.spike` and `bold.spike-proved` were rewritten: a spike is proved with its partners, and one that clears the
line with filler alone is the fault. The owner's earlier asks stand in the texts: power that spikes, things that
combine, no cap for safety; the fix for a self-starting scaler is a count the player has to arrange, never a cap.

## Stage texts

Within their page, with no game named and no number restated (`harness/brief/test`, 74 passed):

- T3 draft: names the routes the mechanic gives and what each asks the player to arrange; reads each route alone, with
  partners and among random cards in its simulation. T3 judge: ranks down a route that asks nothing; a cap is never
  the answer; one way or none ranks below several. T3 synthesis: the routes in the decision and the plan.
- T5 (forks): an arm on which a scaler reaches its height with any cards beside it, or that leaves one route winning
  every run, is the weaker arm; each fork says which routes each arm leaves.
- A3: the routes measure on the joined pool, its bands, the routes in the integrator's report, the trap that this
  unit answers. A3 draft: a route in every archetype, arranged, never reaching its height alone or among any cards.
  A3 judge: the bold critic lists self-starting scalers with the count to arrange instead. A3 synthesis and referee:
  each archetype's route named, none that asks nothing.
- A7: a game a breaker finds solved is named by its route (scaler, what feeds it, what was arranged, the turn it pays).

DESIGN 5.5 has the rows and a "Routes" part; its A3 row names the bands.

## On the second game, at the slice's head

The trunk's head and the slice's lane head (9fb60486e, T7 r7) hold delve's content, mechanics, core and sim
unchanged from this branch's base (8ae48b859), so the measure ran in this tree. Its module states nothing yet, so the
proof read a stand-in for the `scales` member written from the course's own vocabulary,
`yard/notes/harness-HJ-a/delve-scales.ts` (`pnpm discover:routes --game delve --scales
notes/harness-HJ-a/delve-scales.ts#scales`, 96 fights an arm). Without it the measure lists all 22 kinds unread and
both checks fail by `bold.unread`. Result: `yard/notes/harness-HJ-a/delve/routes.md` and `.json`.

| Scaler (reads) | Alone | Among filler | Verdict | Partners, reading |
|---|---|---|---|---|
| Drive Home (fires before it this Work) | 2.77 [2.65, 2.90] with two copies added; one added 2.34 [2.22, 2.46]; the starter's one 1.66 | 2.29 | self-starting | Temper x3: 36.6 |
| Temper (turns) | 14.47 [13.49, 15.69] beside the starter's Drive Home; 7.93 without it | 15.39 | self-starting | Sledge, Set a Prop x2: 27.7 |
| Light the Room (turns) | 6.18 | 6.38 | self-starting | Struck Lode: 12.6 |
| Struck Lode (turns) | 4.16 | 4.27 | self-starting | Light the Room: 12.6 |
| Raise the Fold (turns) | 3.96 | 4.01 | self-starting | Light the Room: 10.4 |
| Burst the Vein (ore dug) | 1.56 | 1.61 | rides Struck Lode (4.45 beside it) | none |

The base (the starter less Drive Home) deals 24.8 a turn early and 22.1 late (0.89); a Pick in Drive Home's place
reads 0.87. Each Drive Home lifts every turn from the first: 41, 56, 67 a turn early with one, two and three, its own
ratio about 1.0. Routes: **Drive Home + Temper**, self-starting; **Raise the Fold + Light the Room + Struck Lode +
Burst the Vein**, self-starting. Separate arranged routes: **0**. Self-starting: 5. Won as they stand (route against
a filler deck of its size): Drive Home with its partners 77% against 14%, Temper 79% against 32%.

Against the owner's words:

- "The drive home ... is really good": one copy doubles the base's damage a turn from turn 1 (0.89 to 1.66), the
  largest lift of any single card, and it is the same among filler (2.29) as beside the starter (2.34).
- "There are two ways of mega scaling: Temper and that guy": Temper alone 7.9, with the starter's Drive Home 14.5,
  with two 20.0 (`yard/notes/harness-HJ-a.notes.md` has the arms); the measure joins them into one route because
  Drive Home names Temper its partner (36.6 with three).
- "that guy just kind of scales by itself ... You just put it at the end": self-starting at three copies with nothing
  beside them, and filler gives it all of its lift; its count is the row, which any cards supply.
- "This feels a little bit like it's solved": no arranged route; every way to break the game asks nothing. The four
  spikes, Temper among them, were the plan's "one unconditional spike for each archetype" (T3.draft's old words),
  and all four self-start. `bold.spike-proved` fails on five scalers, `bold.routes` on 0 of 2.

What the measure cannot see here, said plainly:

- **Shares of wins.** The lab's players do not win the slice on Hard: the reference 0 of 40 (its run policy, fitted on
  the first game, takes no card in delve), the lab's values drafting 1 of 40; 4 decks reached the furthest act, under
  the 10 a share needs. `bold.one-route` is undecided. The owner's own runs are the evidence (the checker's step 1);
  every deck in delve holds the starter's Drive Home, so a Drive Home route would ride every one.
- **The forge.** Cards are read at the starter's tier. Across a run the forge raises a card's tier, and Drive Home
  multiplies its size by the row's length: the run-level side of "mega scaling" is not in the lab's fights.

## On the first game

NOIR

## The first game reads and plays as before

No file under `packages/core`, `packages/sim`, `packages/content-noir`, `packages/client` or `games/` changed
(`git diff --stat origin/yard-trunk HEAD` on them is empty), so its text digest and trace gate are untouched. The
lab's change is an optional stop on a fight read to a set turn; every fight without `turns` plays to its end as before
(the discover suite). `pnpm game` at 2 workers: GAME.

## For the checker

1. **The contract member** (`packages/core/src/mechanic.ts`, on `Mechanic`, with its doc in
   `docs/yard/harness/X4-contract.md`):

   ```ts
   /**
    * What a card this module fires grows with (BRIEF 5.24): the counts the card's effect grows with, each in the
    * module's words ("fires before it this Work"), or core's "turns" for a thing that grows each turn by itself; none
    * for a card that grows with nothing. `pnpm discover:routes` reads it for every card carrying this module's `mech`
    * data; absent, those cards are listed unread and the bold checks fail (bold.unread).
    */
   readonly scales?: (game: Game, card: CardDef) => readonly string[];
   ```

   Its gate in `mechanic.contract`: a defining module whose game's cards carry `mech` data states `scales`, and it
   returns strings for every such card. Then drop the cast in `packages/discover/src/scalers.ts` `moduleScalesOf`. The
   course module's own member reads its parsed data the way the stand-in does (`follow`, `hitPer` of the ore dug, a
   spike that grows); that is the game's lane's to write.
2. **The ledger.** A row for BRIEF 5.24's rule (every game, kept): "A player breaks the game in more than one way, and
   each way is arranged: a scaler that reaches its height with any cards beside it is a fault, and its fix is a count
   the player arranges, never a cap." Held by `bold.spike-proved`, `bold.routes`, `bold.one-route`. L124's holder
   already names `check:band:bold.spike-proved`, now registered.
3. **A6.md** lists the bands it reads; add `routes.count` and `routes.one-route` (the brief names the registered
   checks already). Not this builder's file.
4. **The brief.** This branch carries the main session's BRIEF 5.23 and 5.24 commits, cherry-picked, because
   `yard ledger check` reads the owner's quotes in `docs/yard/BRIEF.md`; they merge clean with the originals.
5. **Run** `node_modules/.bin/vitest run packages/discover/test/routes.soak.test.ts` (the line's controls and the
   planted Demon Form; SOAK).

## Not built

- The measure does not read relics as partners or filler (a relic scaler is read; its partners are cards).
- No harness job runs the measure: the A3 integrator runs the command, and the checks read its file.
- Defensive scaling (block that grows) reads as a scaler from data but a damage measure cannot see its height.
