# A3 r1 p1: contract, the pool as typed skeletons

Seat `contract`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`. Lane: the gameplay lane of beast
(branch `yard/beast/A3`, head `be1a998f6`), uncommitted for the stage's end, beside p0's three edits. Notes:
`run/notes/A3-r1p1-contract.md`. Scratch: `pnpm yard stage scratch A3 --game beast --round r1 --part p1 --seat contract`
(the skeleton's generator in `gen/`, each check's output).

The pool is p0's synthesis (`run/results/A3/r1/p0/synthesis.md`) as its fixer amended it (`run/results/A3/r1/p0/fixer.md`:
F1 numbered guests and On Camera, F2 floors and roles, F4 the copy rule, F7 Not You, F9 Cut to Black). No card, trophy
or status body is written here: every number is the parts'.

## 1. In short

- **The skeleton.** `yard/games/beast/content/pool/skeleton.ts` holds a typed entry for every card (the starter's 4 kinds
  and 118 reward cards: 35 common, 53 uncommon, 30 rare), every trophy (56: 17, 19, 11 and 9 boss), the 3 statuses and 7
  marks, the starter, each route's spike and the split. A card's entry is its part, pool file, group (its archetype
  tag), route and role, rarity, kind (aimed, used up, power, stays in hand, kept), each face's words in order, the count
  it reads, and the synthesis's draft faces. A trophy's is its rarity, its builder, its lean, its point, whether it is
  one of Nan's ten. The three cards and four trophies waiting on asks sit apart, as `bible/plan.ts` `WAITING` counts them.
- **The types.** `yard/games/beast/mechanics/types.ts` gains the pool's 63 new card words by family (`POOL_WORDS`), the
  six routes, four roles (maker, reader, converter, multiplier), the new groups, 13 new counts a card grows with, every
  trophy key, the families' fight state (`CageState.fam`), nine port verbs, a family's own events, and the probe's
  powers and this turn's switches as counts (held at one copy's act until P-rules builds B2 to B5).
- **The dispatch, so parts share no file.** `mechanics/cage/ops/family.ts` (what a family gives the cage) and
  `ops/index.ts` (the registry). One family file a part under `ops/`, plus `mechanics/cage/trophies.ts` and
  `mechanics/dare/cage-side.ts`. Every pool word goes from rules.ts, words.ts, value.ts, scales.ts and counts.ts to its
  family. The cage calls the families at 23 named points (a fight's and a turn's start and end, a card's Loud before and
  after it lands, a card aimed, Fright landed, a run-in, a door and the bars it leaves, a burst, a held door and its
  price, a calm, a dare, a prize, the push and the heads of a thing in the cage, a cut, the Hype a card reads, the
  fight's close). Each word throws "not built, P-x builds it" until its part builds it; with no family acting, the
  rules are the probe's.
- **Moves.** The 53 probe kinds went to one file a part (`mechanics/cage/pool/<file>.ts`), unchanged; their shape and
  helpers to `mechanics/cage/kind.ts`; `cards.ts` joins them in the probe's order, so the pack deals as before (the 54
  card ids in the same order, checked).
- **Scaffold.** The pack carries no scaffold mark (T4 replaced it). Its name stays `beast-probe`: replay refuses a run log
  whose game name differs (`packages/protocol/src/runlog/replay.ts`).
- **Art handoff.** Not written again: the pack's cards and trophies are the probe's, none added, renamed or dropped.

## 2. The split

No path is two parts' (held by `test/pool/contract.test.ts`). The contract's files, which no part writes:
`mechanics/types.ts`, `mechanics/cage/kind.ts`, `mechanics/cage/cards.ts`, `mechanics/cage/ops/family.ts`,
`mechanics/cage/ops/index.ts`, `content/pool/skeleton.ts`, `test/pool/contract.test.ts`, `test/pool/kit.ts`. The
integrator's: `bible/**`, `game.json`, `tsconfig.json`, and `test/{plan,promises,rules-file,story}.test.ts`. Every path
is under `yard/games/beast/`.

| Part | Writes | Builds |
|---|---|---|
| P-rules | `mechanics/cage/{rules,words,value,counts,scales,index,port,data,tuning}.ts`, `mechanics/cage/pool/starter.ts`, `content/{index,fights,map,things,intro,keys}.ts`, `players/**`, `examples/**`, `variants/**`, the 26 existing test files, `test/helpers/{cage-fixture,fake-room,paths-fixture}.ts`, `test/fixtures/**`, `test/pool/rules.test.ts` | the probe's words and trophies as the pool changes them: B2 to B5's copies, B6 Starstruck's stacks, B7 Spooked's stacks, B8 Party Popper, B12's third, B14 The Bullhorn, synthesis 2's caps on the probe's trophies (F1, F10), F4 on the probe's powers, F2's floors on the probe's readers, the heads readers' words (9.2), TT-0.1, TT-0.2, TT-0.4, the probe's trophies worded from data (TT-0.3); the new marks' chips in the view; offers, rare pity, a boss's rares and the opening's list (12.4); the six census decks (F8) |
| P-marks | `mechanics/cage/pool/{plain,marks}.ts`, `ops/marks.ts`, `content/statuses.ts`, `test/pool/marks.test.ts` | 5.1 to 5.3 and 5.11's cards; Jittery, Starstruck's readers, Cornered and the count answered, findAll, weld, hushNext, drawMore, barsByHundreds, spookLoose; the statuses' notes (F3) |
| P-show | `pool/show.ts`, `ops/show.ts`, `test/pool/show.test.ts` | 5.4; On Camera and its number, Live Stream, Going Live, The Front Row, Superfan, Premiere Night; Running Commentary |
| P-volume | `pool/volume.ts`, `ops/volume.ts`, `test/pool/volume.test.ts` | 5.5; Mosh Pit, Stage Dive, Speaker Stack, Up to Eleven, Mic Drop; Air Horn and Wall of Sound stay in hand |
| P-dread | `pool/dread.ts`, `ops/dread.ts`, `test/pool/dread.test.ts` | 5.6 and Creeped Out whole (9.1): words, the tick, its count, its worth; Creepy Doll, Bedtime Story, Glow Stick, Night Light, Blackout Curtains, Found Footage |
| P-crowd | `pool/crowd.ts`, `ops/crowd.ts`, `test/pool/crowd.test.ts` | 5.7; Special Guest and its number, the heads readers, the chain; Velvet Rope, Name Tags, Collector's Shelf, Clown Car |
| P-build | `pool/build.ts`, `ops/build.ts`, `test/pool/build.test.ts` | 5.8; Measure Twice, Brace Yourself, Not You (F7), Carry the Set (F2), Cage Match, Deluxe Cage, Final Round |
| P-giveaway | `pool/giveaway.ts`, `ops/giveaway.ts`, `test/pool/giveaway.test.ts` | 5.9 and the used-up count; Gift Bag, Donation Box, The Prize Wheel, Clearance Sale |
| P-dares | `pool/dares.ts`, `mechanics/dare/**`, `test/dare.test.ts`, `test/helpers/dare-fixture.ts`, `test/pool/dares.test.ts` | 5.10, each opening with its bet; Stunt Mat (no first), Double or Nothing, Poker Chip, Prize Budget |
| P-trophies | `content/relics.ts`, `mechanics/cage/trophies.ts`, `test/pool/trophies.test.ts` | every trophy's relic (rarities with boss and Nan's shelf; core passives for Snack Bag, Clipboard, Sticky Note, Reading Glasses); the 20 trophies on the cage's shared counts |

`pool/` and `ops/` are under `mechanics/cage/`. A trophy that acts on one family's state is that family's to build; who
builds each is `TROPHIES[key].builder` in the skeleton. A part that needs a change in a path not its own, a point the
registry does not name, or another family's state says so in its report, and the integrator makes it. A part whose
card uses another family's word (Ringing Ears' `creepLooseByNoise` is P-dread's) waits on that family for that card's
play test.

## 3. Tests

- `test/pool/contract.test.ts` (17): the skeleton against the decided pool and the plan's counts; its waiting things
  equal the plan's `WAITING`; no id holds the title or the hook; every card has a rarity and a tag, and only a route card
  a route and a role; every id resolves; every status and mark has a card or a rule that puts it on; each spike's
  scalers read its count; the registry whole; the split shares no path; every card and trophy of the pack is the
  skeleton's, and no card carries written words. These 13 pass. Four read the pack and fail by
  design until the parts write it: every card at its shape, every trophy's relic, every mark put on by a card of the
  pack, each archetype's spike.
- `test/pool/kit.ts`: the checks a part's test reads (a card's shape against its entry, a word played once on a fake
  room, its words, a trophy's rule and words, the spike).
- One file a part (`test/pool/<part>.test.ts`): its cards at their shape; each of its words played and said in words of
  its own; its trophies' rules and words; its route's spike. Five name a rule the synthesis states exactly: Creeped Out
  lands again with his first card each turn and stays (9.1); two guests on one thing are three heads at its door (F1);
  Not You (F7, its four assertions); Bars on the House reads the used-up pile (5.9); and P-rules' B2, B3, B4, B7, B8,
  F4 and TT-0.3. 157 fail by design, each on "not built" or on what is left; the Show's spike already passes.
- The existing suite: 29 of its 30 files pass (659 tests). `test/census-routes.test.ts` fails by design, as the fixer's
  F8 said it would once the routes are six: P-rules writes the six census decks.
- Tests changed with the types, each keeping its claim: the probe's switches as counts (`cards`, `rules`, `refused`,
  `pilot`, `probes-r9`, `value`, `words`); the forks' decks on their two routes (`forks`); every trophy the pack holds
  states its worth (`probes-r7`), and the probe's fifteen are in the pack (`pack`); the probe's words have words of
  their own (`words`; each pool word's are its part's test).

Run in the lane: `tsc -p games/beast/tsconfig.json`, the client's and its tests' tsconfigs are clean; the client's
suite passes (22 files, 297 tests). Checks, all pass: `mechanic.contract`, `engine.text-from-data`,
`engine.promise-examples`, `content.owner-numbers`, `engine.player-text-words`, `content.map-made`,
`mechanic.scales-said`, `mechanic.scales`, `page.look-alike`, `content.card-words`.

## 4. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The probe's words and trophies keep their rules in rules.ts, words.ts, value.ts and index.ts, one part's (P-rules), which also builds the pool's changes to them; only new words dispatch | move each changed probe word and trophy into its family's file now | the pool changes most probe words and trophies inside shared functions (the noise, the door, the burst); moving them is a rewrite of the cage this seat could not prove behaviour-equal in one part, and delve's contract chose the same | move a word's rule to its family's file and its test with it |
| New rules reach the cage at 23 named points the contract wired, each a no-op until a family acts | let each family edit rules.ts | parts share no file | add a point in `ops/family.ts` and its call in rules.ts |
| A trophy that acts on one family's state is that family's (P-dread six, P-crowd four, P-show one, P-giveaway four, P-dares two new); P-trophies writes every relic and the 20 on shared counts | all trophies P-trophies' (synthesis 12.3) | Bedtime Story, Night Light and Clearance Sale change a family's own word; a rule and its words sit beside the state they read | move a trophy's `builder` in the skeleton |
| The probe's powers and this turn's switches are counts in the types, held at one copy's act until P-rules builds B2 to B5 | `+= 1` now | a count with the switch's rule would make a second used-up Make Some Noise! do nothing yet be played (`refused.test.ts`) | change the four lines in rules.ts with their rules |
| The six routes are the type's; the forks' decks keep their two (`players/decks.ts` `DECK_ROUTES`) | widen the forks' decks | the forks were settled at T5 on the Show and the Volume | add the routes to `DECK_ROUTES` with their decks |
| A thing's heads count by the `heads` point; a fight's progress counts things (`cell.kinds`) | progress by heads | a guest counting two heads would end progress before the last thing is caged (promise 23) | read `cell.heads` in `progress` |
| A give-away of the whole hand never takes a kept card (`useUpHand`) | take it | synthesis 9.7 and LN153: Duck stays his | change `useUpHand` in port.ts |
| The scalesSaid words of the 13 new counts are the synthesis's phrases, written in `bible/plan.ts` | leave them for the integrator | `mechanic.scales-said` and `test/scales.test.ts` hold every count to its words | a part that words a reader otherwise names it; the integrator moves the words |
| Keys keep the `beast_` prefix and the probe's names (`pile_in`, `hello`) | rename | the prefix is the pack's namespace since T4; the referee read it so | rename in the skeleton and every save |
| `content.name` stays `beast-probe` | `beast` | replay refuses a run log of another name | rename it and re-record the runs |
| `T5-second-route` is left open for this stage's integrator | answer or decline it here | it closes on a reading of the built pool on the trusted player; nothing is built yet | answer it with synthesis 14's design, or decline it to A6 |

## 5. Open, worst first

1. The pool is unbuilt: 161 part and contract tests and `test/census-routes.test.ts` fail by design until the parts build
   it; the stage's measured bands (routes, census, pool-seen, fights, spikes) read the joined pool.
2. `T5-second-route` waits on the integrator's reading of the built pool (synthesis 14).
3. Three cards and four trophies wait on asks `A3-replay`, `A3-tier-up`, `A3-spend-money`, `A3-run-trophies`; the
   opening's draw on `A3-nan-draw`; give-aways by choice on `A3-give-choice`, and core's words for them on `A3-used-words`.
4. The boss trophies are not offered until A4 writes the acts; each goes in `plan.unfired` with that reason.

## 6. Left

- Every card, trophy and status body; every new word's act, words, worth, count and points: the parts'.
- The new marks' chips and counts on the screen: an ask to graphics from the part that makes each (TT-0.6).
- `POOL_IN` true in `test/plan.test.ts`, promise 17's words with its floors, and `plan.unfired`: the integrator.
- The art handoff: each part that adds a card or a trophy runs `pnpm art:handoff --game beast` and names its change list.

## 7. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to the notes and before this report; none came
while this seat worked. The rows placed at A3 (LN30, LN176, LN183, LN247, LN256, LN364) are taken in the skeleton and
the split; the result lists every row.
