# T3 r5 p0 revise: the cage, revised

Stage T3 (mechanic) of `beast`, round 5, the revise seat. 2026-12-12. Round 4's mechanic revised on its referee's
table and the session's verdict (LN201). The document is `docs/yard/beast/mechanic/synthesis.md` in the gameplay lane
(the checkout `yard-trunk-lanes/harness`, branch `yard/beast/T3`, uncommitted). Section numbers below are the
document's. Numbers are dev seeds with confirm seeds in brackets.

## The result in six lines

- **The gate's two paths are mended inside the contract as built** (13.5). No core member is asked.
- **Each route now clears more acts than every plain deck of its size**, on dev and confirm seeds, at Act 2's sizes
  and Act 3's. Over Act 2, of 40: the best plain decks 10 (8) and 3 (11), the Show 17 (24), the Volume 16 (14).
  Round 4's cards read the same way: the plain mix 28 (29), the Volume 16 (15), the Show 0 (0).
- **It took four mends, and the largest is not a card.** An act now has a gate: its boss is bigger than its rooms and
  counts by two. Without the gate the plain deck heaviest in Block clears as many acts as either route, on round 5's
  cards too.
- **The prize, the deck with nothing loud and the count off the screen's list are mended at their cause** (T2, T8, T7).
- **A Hundred Days, the Volume's readers, the dares and Megaphone are each priced** (T3, T4, T5, T9), three with a
  reading and the dares by structure.
- **The cage's rules did not change.** Twelve cards changed, one left the pool (53 kinds), a third starter card is kept.

## The gate, part by part (T3's gate in `yard/harness/graph.ts`; no check is registered, so by hand)

| Part of the gate | What was done | Where |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | The session failed this part on G1 and G2. Both read again against `packages/core/src/mechanic.ts` and found as the referee said. **G1**: the cage keeps the head count of each door shut in the turn and tells each again at its turn end, in order, as `door`; `dare` judges on `door` and `burst`, and tells a door from before a bet by the chassis's count of things caged (`enc.defeated`), noted at its turn start and at each bet. A Hundred Days' cell of one is a door and judges. **G2**: no card is refused by its target. A Hundred Days acts on the hardest pusher in the cage and Last One In on the loose thing of most nerve among those at half or more; `canPlay` refuses each while no thing fits; Too Scared to Swing is out. `cage.check` refuses any card that may be played on one loose thing and not another. Promises 18 and 19 are rewritten with their fights, and T4's first tests are four paths | 13.1, 13.2, 13.4, 13.5, 20.1, 20.2 |
| Three or more growth systems (L9) | Unchanged: four. The worked case is recomputed for round 5's cards | 7 |
| The risk module writes none of the defining module's state (L62) | Unchanged by structure. New: `dare` reads `enc.defeated` (chassis state) and writes nothing; the cage's count of dares taken comes from the dare card's own `cage` operation, since the cage hears nothing from `dare` | 6, 13.2, 13.3 |

## The ten findings, one by one

| Finding | Mend, and where | The reading |
|---|---|---|
| **T1** a route deck clears fewer acts than a plain deck | Four causes, each a theory with its test (8.0). (1) A card that does nothing alone is a dead place in a hand of five: Turn It Up and Encore now draw a card, The Unboxing and Crowd Barrier have a floor of 6, Air Horn and Wall of Sound a floor. (2) The pilot left a draw in hand: a quiet draw goes first (LN90). (3) A free draw of two made the turn bigger: Read Me the Rules puts a card back on the draw pile (core's `topdeck`). (4) The boss was no gate: Act 2's rooms 1.5 times and its boss 2.0 times counting 2; Act 3's 1.7, 2.2, 2 (12.5) | Acts of 40 with health carried, 16.3. Act 2: plain decks 0 to 10 (0 to 11), Show 17 (24), Volume 16 (14); the Show's readers alone and makers alone 0 (0); the Volume's 1 (0) and 3 (5). Act 3: plain at most 1 (2), Show 4 (11), Volume 7 (7). Six rooms cost the Show 30 (35) where round 4's cost 88 (84) |
| **T2** a prize is a safe place to wait | A card that takes a move is used up; a boss counts the move he loses; Too Scared to Swing is out (section 9) | With round 4's prize at round 5's sizes: two prizes clear 18 (19) acts of 20, four prizes and three Take Covers 20 (20), a stall line beats 12 (13) bosses. With round 5's: no act and no boss for any of them |
| **T8** a deck with nothing loud | Hello, Everybody! is kept (2.2, section 9) | The three kept cards alone: 87.5% (87.5%) of Act 1's fights, every room and not the boss, none to the cap. Round 4's kept cards alone: none won |
| **T7** a count off the screen's list | The turn's big noise is on 2.9's list and on the screen, in a deck that reads it; the ask `T3-noise-count` | none needed |
| **T3** A Hundred Days needs no partner | It acts on the hardest pusher in the cage (section 5); also G2 | Bosses of 20 in the plain mix, one copy; two. At half the nerve (round 4): 3 (10); 14 (14) at Act 2 and 7 (9); 14 (13) at Act 3. In the cage: 0 (0); 0 (1) and 0 (0); 0 (0). The plain mix alone: 2 (1) and 0 (0) |
| **T4** the Volume's readers pay twice | They read the big noise, the Loud of cards of 3 or more (8.2) | With round 4's count on round 5's cards the Volume clears 14 (9) acts of 40; with the big noise 16 (14). Its readers alone clear 1 (0) |
| **T5** dares pile over turns | A dare card is used up (section 6) | by structure: the dares are not simulated. Its test is carried to T5 (section 17) |
| **T9** Megaphone with The Biscuit Tin | Megaphone lasts a turn and keeps its place (3.2, 8.4) | At Act 1 with Hype 3 from the start, six rooms cost 18.6 (19.4) with the new card, 19.4 (21.6) with the power, 19.3 (22.7) with a blank: the reading does not tell the forms apart. The change is made on LN139's ground and the referee's theory is not borne out at this size |
| **T6, T10** | Carried to T5 with the forks, each with its tests named (8.3, 17) | not run |

## Beside last round's numbers

| Reading | Round 4 | Round 5 |
|---|---|---|
| The starter's players at Act 1 (acts of 20: careless, greedy, search) | 0, 4, 20 (0, 2, 20) | the same to the digit: no starter card and no Act 1 size changed |
| Acts with health carried, of 40, at the reading's Act 2 size | plain mix 28 (29), plain draw 24 (30), Volume 16 (15), Show 0 (0) (round 4's cards, every thing 1.7 times, the referee's size; read again here on 40 seeds with the pilot mended) | best plain 10 (8) and 3 (11), Volume 16 (14), Show 17 (24) |
| Six rooms' cost: the Show, the best plain deck | 88 (84), 36 (36) | 30 (35), 21 (26) |
| Act 2 bosses of 20 from full health: plain mix, Show, Volume | 8, 15, 13 (11, 16, 12) at 2.2 times, counting 1 | 2, 16, 10 (1, 15, 9) at 2.0 times, counting 2 |
| Act 3 bosses of 20: best plain, Show, Volume | 2, 8, 10 (2, 10, 12) at 2.6 times, counting 1 | 2, 13, 12 (3, 14, 9) at 2.2 times, counting 2 |
| A card that draws (acts of 20: blank, one, two blanks, two) | 12, 19, 3, 20 (14, 19, 0, 20) | 12, 20, 3, 20 (14, 20, 0, 20) |
| The safest slow line, bosses | 0 (the mix deck); the referee's stall line 14 (10) with prizes | 0 with every deck, the plain cover deck and the prize deck among them, slow and stall |
| The long room, first shape: Show, Volume with both halves | 1.54, 1.61 (1.49, 1.56) | 1.18, 1.31 (1.24, 1.34): fell, with four route cards in the deck where round 4 had seven |
| Fights run to the cap | 0 | 0 |

## What was tried and not taken

- **A price on a thing left half frightened** (it is Cornered once more each turn it is left; fork `left`). It is the
  rule that would press a slow line in every room. At half again a stack the search clears 3 (2) Act 1 acts of 20
  with the starter; at a quarter again, plain decks and routes read level on 40 seeds. Kept as a fork and an arm.
- **A draw used up when played.** Three in a plain deck still cleared 19 (19) acts of 20 in an early pass.
- **A draw that sends a card to the discard pile.** Reads a little stronger for every deck that holds it, in the
  same order. Not taken because a chosen discard is no card operation of core's and `topdeck` is.
- **Every thing counting; a half-frightened thing hitting half again; hits growing faster than nerve.** None put the
  routes over the plain decks.
- **Round 4's route decks** (three scalers, two partners, Steel Bars, Take Cover) with floors alone: at most 6 acts of
  20 where plain decks cleared 15.

## For `run/changes.tsv` (P8)

One more change to the owner's example, for the stage's end to write: `LN7 | 2026-12-12 | T3 r5 | A Hundred Days shuts
the thing in the cage that pushes hardest, where round 4's shut a loose thing he named at half its nerve or more |
cause: round 4's referee T3 (two copies in a plain deck beat Act 2's boss 15 (18) times in 20, level with a route;
read again here 14 (14)) and G2 (no member refuses a card by its target) | the hundred is unmoved`.

## Asks

- **Filed:** `T3-noise-count`, to graphics: the turn's big noise drawn in a deck that reads it; the put-back as the
  shell draws core's `topdeck`; A Hundred Days and Last One In showing the thing the module will pick; "Used up" on
  the prize, the dares and A Hundred Days. No new picture.
- **Standing, to the harness, and waited on:** `T3-refill-line` (open 1).
- **To gameplay, open, not this stage's to close:** as round 4's report lists them; none is answered by this round.

## The lane, and the checks besides

- Changed in the lane: `docs/yard/beast/mechanic/synthesis.md`; in `docs/yard/beast/mechanic/synthesis/`, `sim.py`,
  `runall.sh`, `example-boss.txt`, `out-dev/` and `out-confirm/` replaced by this round's, and `tables.py` added
  (section 16's tables are made from the result files, not typed). Nothing committed. No process of mine is left
  running.
- `sim.py` with `R5=0` gives round 4's result files again (checked on the plain mix, the Show and the Volume).
- `titles.py check` on the 53 card names, the 15 trophy names and the status names, and `belongs.py check` and
  `entries.py check` on the document: each exit 0.
- No target's number is written in the document, the simulation or this report. No machine path is in the lane's
  files.
- Scratch: `yard-trunk-lanes/beast/scratch/T3/r5/p0/revise/` (the working simulation, the probes and sweeps, every
  early reading this report cites, the table files).

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN208, 94 rows. LN202 to LN208 were added
while I worked.

| Rows | Status | How, or why not |
|---|---|---|
| LN201 | taken | The round's brief: G1 and G2 (13.5); T1 (8.0, 12.5, 16.3); T2, T8, T7 at their cause (9, 2.2, 2.9); T3, T4, T5, T9 priced (5, 8.2, 6, 3.2); T6 and T10 carried to T5 (8.3, 17); the cage's rules left standing |
| LN7 | taken | The example's second change, dated, the hundred unmoved, the entry for `changes.tsv` above (section 5) |
| LN10, LN12 | taken | No card renamed; the three name checks run again on 53 kinds; nothing is killed (promise 1) |
| LN13 | taken | Each route with what it asks, read three ways by acts and by bosses (8, 16.3) |
| LN14 | taken | The `scales` words updated for the big noise (8.7) |
| LN21, LN33, LN39, LN125 | taken | 12.6 stands as round 4 wrote it |
| LN36, LN38, LN115 | taken | 13.1's nerve, Fright through `loseHp` and the cage's worth stand as round 4 wrote them |
| LN74 | taken | The act's boss is a gate and counts through a prize (12.4, 12.5) |
| LN75, LN77, LN85, LN86, LN88, LN90 | taken | Four causes each with its test (8.0); every route card beside a blank (16.6); the pilot mended before a deck was read (16.8) |
| LN137, LN139, LN141 | taken | The careless player beside the search (16.3); Megaphone keeps its place (3.2); the Volume's count (8.2) |
| LN152, LN153, LN154 | taken | A deck always holds a loud card; the table of states (section 9) |
| LN170 to LN177, LN181, LN182, LN183, LN189 | taken | A deck built toward a core mechanic is no longer worse for it (8.0); one more count on the list (2.9); the share recounted at 53 kinds (3.3) |
| LN178 | not mine | T1's count; carried as round 4 carried it |
| LN179, LN180, LN184 | taken | The prize mended; two slow lines with the safest decks measured (section 9). Not met in an ordinary room: open 3 |
| LN187, LN199 | taken | The round runs on them |
| LN192, LN194, LN195 | taken | Story, style and look relied on and not changed; a beaten thing goes into a cage |
| LN196, LN197, LN198 | taken | 12.4's direction for SCP-3125 stands; the story is T2's |
| LN200 | taken | `T3-noise-count` asks no new picture |
| LN6, LN8, LN9, LN11 | not mine | T1's and T2's |
| LN15 to LN20, LN22 to LN30, LN34 | not mine | T2's, T6's, T7's, A3's and the harness's |
| LN31, LN32, LN35, LN37 | not mine | Rounds 2 to 4 of v0.5's mechanic |
| LN40 to LN44 | not mine | T7's, T5's and A2's, on v0.5's pen |
| LN116, LN119, LN124, LN126, LN127, LN151, LN155, LN156, LN160, LN161, LN163, LN165, LN169, LN185, LN186, LN188, LN193 | not mine | T7's, A1's, G4's, T1's and the maintainer's |
| LN202 to LN208 | not mine | The owner's sound and fallen staff: G5's and T7's. LN208 says the staff are no count of the fight, and 2.9 lists none |

## Decided in this seat

The document's section 24 holds each with its alternative, its evidence and how to overrule it. The result's
`decisions` lists them. The four an owner would most want to see: the act's gate (sizes moved); a plain draw's price;
A Hundred Days acting on the cage; Cornered when left not taken.

## Done and open

**Done.** The two contract paths mended in the document. T1's four causes found, tested and mended, and each route
read above every plain deck over an act on both seed pools at two sizes. T2, T8 and T7 mended at their cause. T3, T4,
T5 and T9 priced, three with a reading. T6 and T10 carried to T5 with their tests. The simulation run again on
everything that changed: 46 readings a pool, acts on 40 seeds. The document's tables regenerated from the result
files. One ask filed. This report.

**Open, worst first** (the document's section 25).

1. In the routes measure's own shape no deck reads near the growth line, and the reading fell in this round.
   `T3-refill-line` stands open; `bold.routes` and `bold.spike-proved` wait on it.
2. The Volume stands over the plain decks by little: three acts of forty over the best plain deck on confirm seeds.
3. A slow line in an ordinary room pays a steady price, not a rising one: LN180 is met at the gate and not in a room.
4. From full health a plain deck of aimed scares beats Act 2's boss as often as the Show on dev seeds; it falls in
   the rooms before him.
5. The sizes were set in this round so that the gate reads as one, after the cards; Act 3's rooms cost every deck
   most of its health.
6. Megaphone, Cool Down, The Big Reveal and Make Some Noise! made every act's deck worse: readers with no floor.
7. The simulation's search sees one turn: it chooses the card put back badly.
8. Not simulated: the dares, the trophies, 7 card kinds, hiders, guards, the Porter, the Director, SCP-3125.
9. The owner's recorded soft-lock run is not replayed: no module holds these rules yet.
10. The gate has no check; this judgment is by hand.

**Not done.** T6's and T10's tests. The dares' test. Fork `left` tuned. Act 3 read at more than one size. The route
and plain builds confirmed beyond the best eight of each sweep. `run/changes.tsv` (the stage's end writes it).
