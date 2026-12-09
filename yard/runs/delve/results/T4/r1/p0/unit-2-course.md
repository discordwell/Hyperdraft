# T4 r1 p0 unit-2-course: the course module over the fight

Lane `yard-trunk-lanes/gameplay` at `f9e5e76e` (branch `yard/delve/T4`). Paths are from the lane's root. Nothing is
committed: the integrator commits. I wrote only the architect's paths for unit 2.

## What I built

| Path | What it is |
|---|---|
| `yard/games/delve/mechanics/course/index.ts` | `course: Mechanic` (6.1, with the contract's names) and `x4b: X4bMembers` (value, cardText, hub, enemyOp, tell). |
| `yard/games/delve/mechanics/course/data.ts` | Parses `mech.course` on cards, cases and enemies. Builds `WorkRules`, `RowView` and `LaidCard`s. Holds `courseFaults`, the module's `check`. |
| `yard/games/delve/mechanics/course/port.ts` | The `WorkPort` over core's verbs (`dealHit`, `addBlock`, `removeFromHand` + `toExhausted`, `toDiscard`, `emitMech`, x4b's `hesitate`). |
| `yard/games/delve/mechanics/course/words.ts` | `cardText` (a card's words at a tier, built from its ops), `tell`, and the text game's lines for the course. |
| `yard/games/delve/mechanics/course/forge.ts` | The forge as X4b's `hub`. The menu offers `raise:<uid>` best first (sim.ts `FORGE_ORDER`). `apply` calls `raiseTier`. |
| `yard/games/delve/mechanics/course/value.ts` | X4b's `value` in HP: ore at what the forge turns it into, and what stands at what it yields past the leaf, less the blocks it holds. |
| `yard/games/delve/test/course.test.ts` | 42 examples and 6 `it.todo`s, 5 of the examples breaks. |
| `yard/games/delve/test/course-check.test.ts` | `course.check` clean on the fixture; 13 tests that each plant breaks as JSON and see them caught; one test that the same breaks written in TypeScript do not compile. |
| `yard/games/delve/test/helpers/course-fixture.ts` | A self-contained fixture game. It holds the twenty kinds, an economy with no energy, and nine foes and 13 fights of its own, each fight in its place. Foe names come from sim.ts. It has no risk module and does not import the pack. |

The members, as the architect's list asks:

- `init`: reads the place, `len` and the seam from case data or the tuning, and `litAlways` from the case's `litWhen` flag. It moves up to `firstHand` built cards to the top of the pile, in the shuffle's order.
- `run.init` is `{ ore: 0 }`. `close` adds `dug + loose`; under `seamPays` "whole", the seam's ore counts only once the seam is dug out.
- `turnStart`: rime thaws, the Fell's shy runs, and the Salt's Ravenous is set.
- `turnEnd`: the payload becomes `LaidCard`s, then `work`. After it, the shy and Ravenous run again, so a light laid this Work counts before the foes act.
- `beforeBlock` handles rime flags, walls first (nearest the foes first), `batter`, `reach`, a flat wall, `wallFlat` "leaves", `wallsFirst` false (Guard first), and the Fell's `block: false` out of the dark.
- `draw` gives "over" or "fixed", plus the chassis's extra.
- `intentHidden` hides the Fell's unlit foes behind the front (not under `fellDark` "none") and every unlit foe in the Noon Hall.
- The rest:
  - `progress` is dug over the seam's start.
  - `canPlay` refuses every card.
  - `endTurn` covers menu, seeds, grow, problem, name and cards.
  - `observe` shows blocks, rime, the face, the seam, which hand cards reach it, and lit and night per foe. It never shows an intent.
  - `narrate` prints the course's lines.
  - `rules` has 6.1's 17 ids, each with its text.
  - `enemyOp` handles rime.

## Promises and breaks (every test name carries `promise N:` or `break: ... caught by ...`)

- **Promise 2:** `canPlay` refuses every card, and a Mattock with no two touching free blocks is refused through the engine. Waiting: the observation has no energy (`WAITS.unusedParts`).
- **Promise 6:** a plain hit, a batter hit and a reach hit meet two walls and Guard. Each hit event, each course event and the HP lost are exact, and the forecast's `afterBlock` matches. F2's other way (Guard first) and F9's "leaves" are covered too.
- **Promise 13:** hands are 6, 7 and 8 on 4, 5 and 6 blocks, and a prop makes the next hand one larger. F6's fixed five is covered too.
- **Promise 14:**
  - One example for each place: the Fell's back foe unread; the Salt's Ravenous, which a light laid puts to sleep before the foes act; the Hall's glare.
  - The kit's colour.
  - The twins test.
  - Break caught: `observe` showing an unlit foe's intent.
- **Promise 16:** a wall knocked flat and an arrival from a stub risk module leave progress at 0.5. Break caught: progress that counts built things falls.
- **Promise 20:** the starter opens with its wall and lamp in 20 of 20 shuffles. A deck with four built things opens with the first two the logged shuffle gave, then the pile in order. Break caught: a first hand of three.
- **Promise 21:**
  - The back wolf's hit lands whole past Guard 9, and lands on a wall when one stands.
  - After a Lampstone the back wolf's next hit meets Guard. The course asks the chassis to shy the back wolf only, never the Noonman or the front foe, and a second light asks nothing.
  - A wolf that comes in to a standing light shies.
  - Breaks caught: a dark hit that passes a wall; a Noonman that shies.
  - Waiting: a shy foe loses its move (`WAITS.hesitate`).
- **Promises 1 and 7 through the engine:** a turn end's events come in block order, and two orders of one hand give different numbers. Ore dug on the face is in `run.mech.course` after the fight is won.
- **Promise 23:** the forge's menu on the Fell, best first, one offer for each card and tier. A bluesilver Pick is not offered, and three ore buy nothing. Waiting: apply (`WAITS.hub`).
- **`course.check` plants (16.3), each caught:**
  - a word that points left;
  - a top, on the spike data or on an op;
  - a used-up spike;
  - no ring, a `when`, or `grows` 0;
  - `blocks`, on a card or on a fight;
  - a card that is too wide;
  - a width that changes with the tier, and a width of 0;
  - a stand that is used up;
  - wall data on a move, and spike data on an edge;
  - an unknown op, and a card with no data;
  - an unknown hit word, and a foe with no night data;
  - a fight with no place, and a `litWhen` flag that does not exist;
  - a course past the cap;
  - no `ravenous` status.
- **X4b's members as they can be read now:**
  - `value` writes nothing and is finite. An ore is worth its forge price. Under "whole" a seam dug in part is worth less. A spike is worth more in a long fight, and nothing once the fight is won. A slate Hone is below zero and a slate wall above it (13.10).
  - Every kind has words at every tier, and the exact words of section 3 are checked.
  - `tell` gives the course's own events words, and returns null for the noise's.
  - The `enemyOp` rime freezes blocks.
  - Waiting: the leaf reading the value, the chassis showing a card's words, and the narration printing `tell`.

## Checks run

- `tsc -p games/delve` is green, and my two files give 57 passed and 6 todo, in under a second.
- A scratch Tier 0 run, deep, held every invariant: the event fold, the JSON round trip and the forecast. It played the random and greedy policies, the starter and all twenty kinds, on every fixture fight but the Tor's. The scratch file was removed.
- On the lane as it stands, with unit 4's pack wired:
  - `course.check` gives 0 faults, and `contractFaults` gives 0.
  - `pnpm yard check --stage T4 --game delve` passes `mechanic.contract`. I deleted the lane's `yard/runs/delve/verdicts/T4.json`, as the brief says.
- `vitest games/delve/test` on the joined lane has 4 failures, all in unit 4's `game.test.ts`. I traced them: core's event fold gives an arriving foe the classic four statuses, not the game's table (fight 20, Stowe's call). Fights 1, 8 and 15 fold clean. Unit 4's file names this as core's and leaves it open. Nothing of the course is in them.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| `shied` holds every foe a set-down light has fallen on, front and non-night included, so each is decided once. A night thing behind the front then shies. Any foe not yet in `shied` that stands at a turn's start under a standing light also counts, including a summoned one. | The architect's words: at a turn's start only a `justIn` night thing; `shied` holds only the foes that shied | sim.ts `shy` marks `f.shied` on every live foe. A foe called in during the foes' turn is not `justIn` at the next start, but it does "come in to a standing light" (2.11). | `shy` in `course/index.ts`: filter on `e.justIn` at the turn's start |
| The `shied` event is emitted only when `hesitate` returns true. Until X4b, no `shied` events. | Emit it on every decision | The event means "lost its next move" (types.ts). The stand-in loses nothing. | `shy` in `course/index.ts` |
| Rime adds up across the hits of one foes' turn | Take the largest | sim.ts `nextFrozen += p.n` | `rime` in `course/index.ts` |
| Walls take only hits whose source is a foe | Every hit on Wren | 2.8 speaks of the foes' hits. The Scene and self-damage have no place in the row. | `beforeBlock` in `course/index.ts` |
| `grow("")` is empty | `grown(view, [])`, which repeats the seeds | The leaf dedupes them anyway. The empty row's growth is the seeds. | `endTurn.search.grow` |
| A fight with no course data is fought in its act's place, and `check` names the fault | Throw at the fight's start | It keeps a broken pack playable while the check fails | `placeOf` in `data.ts` |
| The forge lists one offer for each card id and tier (the lowest uid). Cards outside `FORGE_ORDER` come after, by uid. The ceiling is the place's metal, capped by `Tuning.topTier`. | One offer for each card | A short board menu. The sim's run policy takes the first listed. | `forgeMenu` |
| `value`'s sizes come from the rules, with the constants named and cited. Ore is (the step at the place's metal) x (draws over half an act: 7 fights x 4 turns x hand/deck) x 0.6 / `forgeOre` (Fell 3.8 HP). A standing thing yields its ops for up to 6 future Works and is charged 0.6 x M at the place's tier for each block it holds. Under "whole", a part-dug seam is priced at dug²/start. | X4b's dig tool's flat 5.4 HP an ore; no price for what stands | X4-contract.md (X4b): "price each part by what the game's own rules turn it into". `EVAL_WEIGHTS.enemyHp` is 0.6. sim.ts's leaf prices what stands over 6 turns. It is checked by behaviour, never by a win rate. | `value.ts` constants |
| The shy examples replace X4b's stand-in `hesitate` with a recorder (`vi.mock`, so the file runs isolated) | Mark the whole shy part as waiting | It shows the course's side, which foes it asks to shy, now. The effect itself waits on `WAITS.hesitate`. | Drop the mock when X4b lands; the todo becomes the effect's test |
| The fixture is self-contained (its own economy, foes and fights) and does not import the harness scaffold | Build it from `harness/scaffold` | A game's test that leans on harness paths breaks when the harness moves | — |

## Late notes

As `late-notes.md` stood at my last read, it held 24 rows (LN24 came after the brief was made).

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The course's three places (the Fell, the Salt, the Noon Hall) are read from each fight's data. |
| LN2 | taken | The turn is a row worked once. `canPlay` refuses every card, and there is no energy. |
| LN3 | taken | `course.check` refuses `blocks` by name, on a card and on a fight. Tested. |
| LN4 | taken | Dig on the face, build (walls and things that stand), the forge as craft, and each place's dark. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | My visible words are the document's (Course, the Fell, the Salt, the Noon Hall) and the fixture's names are sim.ts's. I checked them against the "Belongs to one game" list. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | A card's cost is its width. The forge's ladder raises a card to the place's metal. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Every id is `course` and the fixture keys are `fx_`. No title word is used. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | (3) Things that stand. (4) What is made from what was dug: the forge, `hub`. (5) What the dark does in each place, which a light answers. |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Nothing is worked round by hand. Every X4b part waits by its `WAITS` name. |
| LN18 | not mine | T6. |
| LN19 | taken | The course, with its noise billed later: the risk module hears `dug` and `rang`. |
| LN20 | taken | (1) The first hand (promise 20). (5) The Fell's dark costs Guard and a light answers it (promise 21). (3) The spike-width switch reaches the view (`spikeWidth`). |
| LN21 | taken | No stop. Every choice above says how to overrule it. |
| LN22 | not mine | G1 and G3's painting. |
| LN23 | taken | The switches it names are read in the module: `lampFree` and `litTier` (unit 1's Work), `fellDark`, `fellShy`, `wallFlat`, `firstHand`, `spikeWidth` and `lodeHeard`. (4): the module uses the contract's names. |
| LN24 | taken | Built on the contract as it stands. X4b's members are written to its shapes in `x4b`, and their examples are `it.todo`s named by `WAITS`. |

## Done

- Read the brief, worker.md, the late notes, the architect's report, the X4 contract and its check, X4b's contract page and members on `yard-x4b`, the synthesis (sections 2, 3, 6 and 16) and sim.ts. Read core's turn, damage, zones, statuses, encounter and the gate's check.
- Built `course` and its X4b members, with the fixture and the examples above.
- Typecheck green. My tests pass. The gate passes on the joined lane. A scratch Tier 0 run was clean.

## Open, worst first

1. X4b is not in the lane. Until it lands:
   - A shy foe or a stoned foe still acts (`hesitate`).
   - The forge's `apply` throws (`raiseTier`).
   - The leaf never reads `value`, so the reference player does not dig.
   - The chassis shows no card words (`cardText`), and the narration prints "Course: dug." (`tell`).
   - The fight screen shows energy.
   Each waits by its `it.todo`.
2. Unit 4's `game.test.ts` fails on core's fold of an arriving foe's statuses (fight 20). The fix is core's, not delve's.
3. `value`'s sizes are not yet checked against the searching player's behaviour (the dig share of forks F4 and F10). That waits on X4b's leaf.
4. Rime from a multi-hit attack adds once for each hit that lands. No foe in sim.ts carries rime on a multi-hit move.
