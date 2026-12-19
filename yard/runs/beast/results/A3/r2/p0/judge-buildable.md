# A3 r2 p0, judge-buildable: the pool as built, through what the engine can express and the checks can prove

Seat `judge-buildable`, stage A3 (the pool) of `beast`, round 2 (a fix round), part 0. Lane: the gameplay lane of
beast, branch `yard/beast/A3` at `000dfe21d` (the trunk merged in). I changed no file in it. Notes:
`run/notes/A3-r2p0-judge-buildable.md`. Scratch: `pnpm yard stage scratch A3 --game beast --round r2 --part p0 --seat
judge-buildable`. It holds the pool's words at both tiers (`pool.txt`, from `dump.ts`), the test census of every card
and trophy (`test-census.txt`), and the fire census run on the merged lane (`coverage.txt`, `coverage.json`).

Every path is under `yard/games/beast/` unless it says otherwise.

## 1. In short

- **No drafts this round.** A fix round has no drafts, so I rank nothing by draft line. Section 2 ranks the round's
  targets (LN432) by what the lane can build now and which check proves it.
- **The gate's hold is the harness's reading.** The soft lock on seed 1000080 is a lost race that ends (section 3.1).
  Both players lose in 9 turns, nothing repeats, and the fight ends. The rule that calls it a soft lock is
  `yard/packages/sim/src/soft-lock.ts` line 67. Do not resize the boss for it.
- **The fire census, read again on the game's drafter, lists 7 cards and 2 trophies** (section 3.2). The 27 were the
  old default drafter's. I ran the gate's command on the merged lane: 500 T2 runs, 497 won.
- **Of the round's targets, only the opening needs core.** Starstruck, On Camera, Going Live, the Dread's and the
  Crowd's mends, and a trophy that makes "used up" can each be built in the lane with points and words the cage
  already has, or one new port verb. The opening's three trophies wait on `A3-nan-draw`: core's `FirstChoice` draws
  cards only. The soft lock waits on the harness's reading.
- **Two measuring-player defects block proof.** Module worth cannot see the deck (core `cardWorth` and `relicWorth`),
  so the drafter does not take a bridge or a deck-bound trophy it has few fit labels for. And Nightmare Fuel's worth
  prices its stacks as Fright that lands once (section 3.2).
- **The Dread and the Crowd have no registered check.** "Clears an act at Act 2's size" is read only by two scratch
  scripts of round 1. The fixer's 25 retunes changed numbers only. Every structural mend needs a new cage word
  (section 6).

## 2. The round's targets, ranked by what can be built and proved now

There are no drafts to rank. These are LN432's targets and the gate's other faults, ranked from the most buildable and
provable to the least.

| Rank | Target | Built in the lane? | The edit, by the operation it uses | The check that proves it | Waits on |
|---|---|---|---|---|---|
| 1 | Starstruck shows what it does in 23 fights of 24 (`content.counts-explained`) | yes | the marks family takes the `push` point (`mechanics/cage/ops/family.ts` line 156), as the crowd and dread families do: a Starstruck thing in the cage pushes less | `content.counts-explained`, `content.count-twice`, a played test | nothing |
| 2 | Going Live pays nothing (`content.dud-census`) and is never played | yes | a census deck that holds both its halves (`players/census.ts`); a floor that pays in the deck it is read in | `content.dud-census`, `content.fire-census` | nothing |
| 3 | 7 cards and 2 trophies never played (`content.fire-census`, gate) | yes, partly | worth terms in the cage's value for Nightmare Fuel and Squeeze In; retunes for the five a skip beats | `content.fire-census` | a deck-aware worth for the two trophies (section 4, item 5) |
| 4 | On Camera shows what it does in 2 fights of 49 | yes, or the ask | a Hype reader on its makers (Thumbnail Face, Like and Subscribe) | `content.counts-explained` | `A3-count-feeds`, if not built in the lane |
| 5 | "Used up" has no trophy that makes or spends it (`content.core-share`) | yes, with a port verb | a port verb that uses up one card (the port has only `useUpHand`) | `content.core-share` | `A3-share-heard` for the four payers |
| 6 | The Dread and the Crowd clear no act | yes, with new words | a Dread reader of the Creeped Out on things in the cage; a Crowd reader of the heads on the run's block (section 6) | no registered check; the round-1 scratch readings | nothing to build; hours to read |
| 7 | The gate's soft lock (`fights.every-fight-ends`) | not content | none in the game | `fights.every-fight-ends` once the harness reads a lost race as lost | an ask to the harness (section 3.1) |
| 8 | The opening's same three trophies (`balance.pool-seen`) | no | `FirstChoice` draws its relics | `balance.pool-seen` | `A3-nan-draw` |

## 3. The gate's faults, and whose each is

### 3.1 `fights.every-fight-ends` (gate): a lost race, not a soft lock

The probe LN432 asks for is in the reading itself (`run/lab/fight-ends.json`, `first.traps`, seed 1000080):

- From turn 2, the strongest player and the player five times as wide each **lost in 9 turns**. Each cost the hero
  all 36 health and took 72 nerve off the foes. The fight ends.
- `why` is empty: nothing repeats, no count resets, and no work is undone.
- The first-time player's first turn cost no health (36 of 36). The board changed only as every turn changes it: the
  count is +1 and the draw has moved.
- From the fight's start, the strongest player won in 10 turns. A race won with one turn to spare is lost by one wasted
  turn against a boss whose hits rise each move.

It is called a soft lock only by `trapOf` (`yard/packages/sim/src/soft-lock.ts` line 67): both lost, the start was
won, and `healthyAt` (line 76) reads 36 of 70 as healthy (36 × 2 ≥ 70). Every other Counting Man trap in the same
reading has the hero under half, and each reads "lost". LN154's soft lock is a fight that cannot be won or left. This
one ends.

The ask the reviser files to the harness (LN432), worded for it: "`trapOf` reads a state as a soft lock when both
players lose, nothing repeats, the strongest player won from the fight's start, and the hero is at half his most
health. beast's seed 1000080 meets all four. The first turn cost no health and changed only what every turn changes.
The fight ends in 9 turns for both players. It is a race lost by one turn. Read such a state as a lost position unless
the first turn left something a rule keeps, or the start's win had more than a turn to spare."

No content change answers it, and the boss is A4's to size.

### 3.2 `content.fire-census` (gate): read again on the game's drafter

Since `000dfe21d`, `yard/packages/sim/bin/coverage.ts` (line 126) drafts its T2 runs by `players/run-policy.json`. I ran
`node packages/sim/bin/coverage.ts --game beast --workers 2` on the merged lane, into my scratch. It took 816 s, with
500 T2 runs and 497 won. Its list is the round-1 fixer's `coverage-refit` list, card for card:

| Never played | Why no player takes it | What would prove it fires |
|---|---|---|
| Squeeze In | The lookahead finds it better than a skip (+4.0 an act, 6 offers; round-1 fixer). The fit leaves it at 0 on so few labels, so the drafter reads it by module worth (3.2), below a skip. | A worth term that matches the lookahead (`mechanics/cage/value.ts` line 418, `barsByPush`), or more fit labels |
| Nightmare Fuel | The same: +12.6 ± 9.3 on 3 offers, read by module worth (4.8). Its worth is `fright(n) * loose * doors` (`mechanics/cage/ops/dread.ts` line 509). Every other Dread maker's worth multiplies by `f.ticks`, because its stacks land every turn. So its stacks are priced as Fright that lands once. | The worth term with the ticks, and a regression test that prices it above a one-time Fright (LN90: mend the player before reading the card) |
| Going Live | A bridge: it reads the Volume's count and makes the Show's. No census deck and few drafted decks hold both halves (section 3.6). | A census deck with both halves; a floor that pays in either deck |
| Like and Subscribe | A bridge into Hype. It is in no census deck (`players/census.ts` line 24 lacks it). | Its place in the Show's census deck; a Hype reader on it (section 3.5) |
| Group Photo | A bridge from heads into Hype. It is in no census deck (line 37 lacks it). | A Crowd and Show bridge deck |
| Quiet on Set! | The lookahead finds a skip better (-10.0 an act, 9 offers). The dud census reads it paying over a dead card, but under the place it holds (a place costs +0.70 fights a run). | A retune that pays more than its place |
| Musical Chairs | The same: -9.9 an act, 7 offers. | The same |

Trophies never fired: the nine boss trophies (in `plan.unfired`, rightly, while the pack is one act), and **Crowd
Pleaser** and **Double or Nothing**. No player takes either. Each is priced at a fixed 0.3 dares a fight
(`mechanics/cage/value.ts` line 246, `mechanics/dare/index.ts` line 217). Neither price can read how many dares the deck
holds, because core's `relicWorth(game, relic)` takes no deck (section 4, item 5). Each is either a retune, so it pays at
0.3 dares, or it waits on that ask, or it gets more fit labels.

### 3.3 `balance.pool-seen` (band): the opening

`content/index.ts` line 183 offers `NAN_THREE` (`content/relics.ts` line 170). Core's `FirstChoice.relics` offers every
listed relic, and `draw` samples cards only (`yard/packages/core/src/content.ts` lines 1036 to 1046). No list in the
lane meets the band's 67%: a list of N offers all N. `NAN_TEN` (line 167) is ready for the day `A3-nan-draw` lands.
This band waits on that ask and fails on nothing else.

### 3.4 `bold.routes` and `bold.spike-proved` (bands): no reading yet

They prove nothing until `runs/beast/lab/routes.json` exists. Round 1's run reached 5,218 of its first phase's 5,284
tasks in 3.4 hours on two workers (`run/lab/routes.progress.json`). Any card change after the reading makes it stale,
and the gate makes it again. So run it once, after the revision's last change to a card. judge-bold is running it now in
its own scratch.

### 3.5 `content.counts-explained` (band): Starstruck and On Camera

- **Starstruck (the game's).** The line is one fight a run, so 24 fights in 24 runs; it showed in 23. Core's `dealsLess`
  is one factor at any number of stacks (`yard/packages/core/src/statuses.ts`). A second stack changes no hit. It feeds
  only Short Circuit, Never Seen This Before and Prop Box, and the check's deck holds none of them. Its cards also
  frighten the thing they mark, so it is often caged before it moves. Two ways it could show more:
  - **In the lane:** the marks family takes the `push` point (`ops/family.ts` line 156; the crowd family's use is at
    `ops/crowd.ts` line 475), so a Starstruck thing in the cage pushes less for each Starstruck. It then shows at
    every door it stands at. Keep Cut to Black inside the 40 words of `cards.words`: it reads 35 now
    (`mechanics/cage/pool/marks.ts` line 41), so the Starstruck clause may grow by 5 words at most. Read
    `content.count-twice` after it, since panic moves push too.
  - **In core:** a per-stack softening needs a status behaviour core does not have. That is an ask, and it is slower.
- **On Camera (mostly the harness's reading).** Its only effect is Hype. The check reads it on a deck of its makers,
  which holds no Hype reader. Core's `CountDef` has no field naming a feed's readers. In the lane, a Hype reader on
  Thumbnail Face or Like and Subscribe (`mechanics/cage/pool/show.ts` lines 26 and 34) puts a reader in the deck the check
  builds. Otherwise it waits on `A3-count-feeds`.

### 3.6 `content.dud-census` (band): Going Live

It is read only in the Volume's census deck (`players/census.ts` line 31). That deck makes the big noise but holds no
Hype reader, so its Hype is spent on nothing. The Show's deck holds Hype readers but no noise beyond Hype Man's 3. The
census takes any route id (`yard/packages/discover/src/census-read.ts` line 113), and a card is a dud only when it
lowers every deck it is meant for. So a bridge deck is the lane's to state. One example: Encore, Lights Out, Jump Scare,
Going Live, The Unboxing, Crowd Barrier and Premiere Night. Its floor (`c("hype", 1)`, `pool/show.ts` line 36) is in a
coin its own census deck never reads, though promise 17 asks a reader for a floor. The fire census needs the floor to
pay on its own as well (3.2).

### 3.7 `content.core-share` (band): "used up"

Two faults, and only one is the probe's:

- The probe sees none of the four trophies that pay on the count (Gift Bag, Donation Box, The Prize Wheel and Clearance
  Sale; ask `A3-share-heard`).
- With the probe mended, the band still wants a trophy that **makes or spends** the count. All four only pay. A maker
  needs a port verb that uses up one card. The port has `useUpHand` alone (`mechanics/cage/port.ts` lines 158 and 251).
  Adding `useUpOne` to the port's type, the real port, the dry port and the fake room is the path the integrator took for
  `counted`. Its choice of card must be stated (the leftmost card not kept, for one). The turn search answers a
  give-away by using up junk alone (`A3-give-choice`), so a rule must not leave that choice to the player.

### 3.8 The advisories

- `page.look-alike`: Gift Card opens like Check the Locks and Encore ("Draw a card."), which is a true pair. Give It
  Away and Bargain Bin are the check's reading (`A3-fate-count-words`).
- `players.growth-use` is untrusted with no reading. It needs `pnpm sim:growth --game beast --hard --out
  runs/beast/lab/growth-use.json`.

## 4. Buildable: what the engine cannot express, with the operation each needs

Every card and trophy in the pack plays. The fire census sampled each in encounters. These cannot be expressed, or
cannot be priced or read, as the engine stands:

| # | Effect | Cards and trophies | The operation it needs | Ask |
|---|---|---|---|---|
| 1 | The run's opening draws its trophies | Nan's opening (`NAN_TEN`) | `FirstChoice.draw` for relics | `A3-nan-draw` (open) |
| 2 | The game's word on core's give-away | Give It Away, Bargain Bin, Clear the Shelves, Bury the Tape say "Exhaust up to N card(s) from your hand"; Bargain Bin says "Exhaust" and "used up" in one card | core's grammar reads `Words.exhaust` for `exhaustFromHand` | `A3-used-words` (open) |
| 3 | The measuring player gives a card away to feed a count | the four above; every Giveaway reading | the turn search branches `exhaustFromHand` past junk and cards worth less than nothing | `A3-give-choice` (open) |
| 4 | Waiting cards and trophies | Instant Replay, Training Montage, Solid Gold Bars; Ruth's Bookmark, House Account, Knitting Basket, Tea Cosy (`bible/plan.ts` `WAITING`) | a replay flag, a hand tier-up, a port verb on prize money, economy fields | `A3-replay`, `A3-tier-up`, `A3-spend-money`, `A3-run-trophies` (open) |
| 5 | A payoff priced by what the deck holds | Going Live, Group Photo, Like and Subscribe, Squeeze In, Nightmare Fuel where the fit has few labels; Crowd Pleaser and Double or Nothing always | `Mechanic.cardWorth` and `relicWorth` given the run's deck and trophies (`yard/packages/core/src/mechanic.ts` lines 260 and 269; read at `yard/packages/sim/src/policy.ts` line 405) | **none filed.** The reviser files it, or the fit gets labels for these offers. |
| 6 | Starstruck by stacks in a hit | Selfie, Free Samples, Cut to Black, Short Circuit | a stacking `dealsLess`, or a hit that loses n a stack | none needed if the lane's push point gives it its job (3.5) |
| 7 | A count read with its feed's readers | On Camera | the counts reading reads a count's output count with that count's readers | `A3-count-feeds` (open) |
| 8 | A count raised by a turn's power or trophy | Creeped Out (Nightmare Fuel, Glow Stick), Hype (Live Stream, The Front Row) | the counts reading's deck holds the turn makers | `A3-count-turn-makers` (open) |
| 9 | A close lost race read as lost | the gate's seed 1000080 | `trapOf` (3.1) | **none filed.** The reviser files it (LN432). |

## 5. Cards and trophies no test or check proves as the pool stands

| Cards or trophies | Why nothing proves it | What proves it |
|---|---|---|
| Cardboard Box, Over Your Shoulder, Sneak Peek | No test file names them (scratch `test-census.txt`). Every other card is named in at least one test file. Their operations are tested on other cards. | A played test each. This is the cheapest item here. |
| The nine boss trophies | One act offers no boss reward, so no whole run holds one. Each is named by one test. | A4's acts. Until then `plan.unfired`, as it stands. |
| Going Live, Group Photo, Like and Subscribe | No census deck holds the two halves each bridges (3.6). | A bridge deck in `players/census.ts`. |
| The Dread and the Crowd as routes that clear an act | No registered check reads acts cleared at Act 2's size. The only readings are round 1's scratch scripts: the integrator's `second-route.ts` (40 dev seeds, decks of 17, the fork gate's as-decided arm) and the fixer's `act-var.ts`, under `pnpm yard stage scratch A3 --game beast --round r1 --part p1 --seat <integrator or fixer>`. | The same scripts on the revised pool, the same seeds and decks. `act-var.ts` rewrites faces with existing words only, so a new word must be built before it can be read. |
| The Giveaway's give-away half on Regular | The measuring player gives away only junk (`A3-give-choice`). On Regular the deck has none, so Give It Away's give-away does nothing for it. On Hard it gives away Buffering. | `A3-give-choice` |
| Crowd Pleaser, Double or Nothing | No player takes them (3.2). | Item 5 of section 4, or a retune that pays at 0.3 dares a fight |

## 6. The Dread and the Crowd: what a mend needs

The round-1 fixer measured 21 Dread retunes and 4 Crowd retunes in memory. Each changed numbers on existing words, and
none cleared more than one act in ten. The traces gave each a cause:

- **The Dread** runs the whole room in at once. Its landing and Lights Flicker put several things past their nerve on
  one turn, and the hold then costs 20 to 42 health.
- **The Crowd** loses to the big lone things (the Eyes and the boss). Its heads readers read one head there.

What the engine holds for a mend of each cause:

| Mend | Expressible? | Where |
|---|---|---|
| A Dread card that holds what it runs in: bars from the Creeped Out on things in the cage | Yes, in the dread family. Stacks stay on a thing until it is shut in (`ops/dread.ts` header), and `CageState.inCage` lists the uids. | A new dread word with its family's seven members (apply, text, worth, grows, line, counts, value), a `ScalesCount` and its `scalesSaid` words, and a played test |
| A Dread tick that never runs a thing in by itself | Only by changing promise 3 ("a thing runs into the cage the moment its Fright reaches its nerve"). That is a step back to T3 under this stage's brief. | none in this stage |
| No panic from Creeped Out past the nerve, as a rule | Yes, at the dread landing. It is Night Light's effect, so that trophy would be left with nothing to do. | `ops/dread.ts` |
| A Crowd card that pays on a lone thing from heads shut earlier in the run | Yes. The families' `init` point receives the run's block (`ops/family.ts` line 122). Tally Marks and Studio Audience already read it (`ops/marks.ts` line 424). | A new crowd word reading the block's heads, with its seven members and a test |
| A Crowd card that pays from the heads shut this fight | Yes. `CageState.cells` holds this fight's cells. It pays nothing on a lone thing at a fight's start, though, which is the cause. | A new crowd word |

Each new word needs a worth term. A2's first round found that the search plays a power wrongly when the leaf does not
price it. Each word also has to be read with the round-1 scripts (section 5). A route reading takes hours.

## 7. A list to build from, one edit each

1. `mechanics/cage/ops/marks.ts`: an `at.push` that lowers a thing's push in the cage for each Starstruck on it. Add
   the words to the Starstruck clause (`content/statuses.ts` and the marks family's text), with Cut to Black kept within
   40 words. Add a test: a door with a Starstruck thing in it needs fewer bars.
2. `players/census.ts`: a bridge route deck holding the Volume's noise makers, Going Live and the Show's Hype readers.
   Add Like and Subscribe to `SHOW_DECK`. Add a Crowd and Show bridge deck with Group Photo.
3. `mechanics/cage/ops/dread.ts` line 509: price `creepOnDoor` with the landings its stacks make, as `creepLoose` does.
   Add a regression test that fails on the old price.
4. `mechanics/cage/value.ts` line 418: check `barsByPush`'s worth against the lookahead's +4.0 an act for Squeeze In.
   Mend it where it falls short.
5. `mechanics/cage/pool/show.ts` line 36: give Going Live a floor in a coin its census deck reads.
6. `mechanics/cage/pool/show.ts` lines 26 and 34: a Hype reader on an On Camera maker, or leave On Camera to
   `A3-count-feeds`.
7. `mechanics/types.ts` `CagePort`, `mechanics/cage/port.ts` (the real port and the dry port), and
   `test/helpers/fake-room.ts`: a `useUpOne` verb, then a trophy that makes "used up" through it.
8. File to the harness: a deck-aware `cardWorth` and `relicWorth` (section 4, item 5), and the `trapOf` reading
   (section 3.1).
9. Run `pnpm discover:routes --game beast` once, after the last card change (3.4).
10. `test/`: a played test each for Cardboard Box, Over Your Shoulder and Sneak Peek.

## 8. Done and open

**Done.** The pool as built was read card by card at both tiers against the engine's operations, the cage's family
contract, and the gate's verdicts (`run/verdicts/A3.json`). The gate's soft lock was read from its own reading and
traced to the rule that calls it one. The fire census was run again on the merged lane, and it lists 7 cards and 2
trophies. Every effect the engine cannot express or price is listed with the operation it needs (section 4). Every card
no test or check proves is listed with what would prove it (section 5). The round's targets are ranked by
buildability (section 2), and section 7 gives the edits one by one.

**Open, worst first.**

1. The gate's `fights.every-fight-ends` fault is the harness's reading. The ask is the reviser's to file (LN432).
2. The fire census's 7 cards and 2 trophies are not mended. Two of the causes are the measuring player's.
3. The Dread and the Crowd have no registered check. Their proof is round 1's scratch readings, run again by hand.
4. A deck-aware module worth is not filed as an ask.
5. `balance.pool-seen` waits on `A3-nan-draw`.
6. On Camera waits on `A3-count-feeds` unless a maker carries a Hype reader.

## 9. Late notes

135 rows at my last read (LN6 to LN432, S1-Q1, S1-Q2). I read them at the start, at each append to my notes, and
before this report. None came while I worked. My result lists every row. The rows this lens bears on:

- **LN432** (the round's direction): the soft-lock probe answered from the reading and its ask worded (3.1). The fire
  census read again on the game's drafter (3.2). Each named target is ranked by buildability (section 2). The routes
  measure is left to judge-bold's run and the reviser (3.4).
- **LN176, LN183:** the mechanic's depth is in the pack. Each Dread and Crowd mend is checked against the operations
  that exist (section 6).
- **LN172, LN174, LN175:** Starstruck and On Camera are read as counts a check must prove (3.5). Hype is left as built.
- **LN177, LN189:** the "used up" share's real gap is a trophy that makes the count, and the port verb it needs (3.7).
- **LN247, LN256:** the pool's size stands. The Crowd's and the Build's decks have no registered act check
  (section 5).
- **LN364:** the opening waits on `A3-nan-draw` (3.3).
- **LN90, LN86:** two never-played cards are the measuring player's (3.2), each with a theory and the test that
  would show it.
- **LN154, LN384, LN385:** the soft lock is read as a lost race. Nothing is thrown away, and what stays open is carried.
