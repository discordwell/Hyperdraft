# A3 r1 p0, judge-buildable: the three drafts through what the engine can express and the checks can prove

Seat `judge-buildable`, stage A3 (the pool) of `beast`, round 1, part 0. Lane: the gameplay lane of beast at
`be1a998f6`. I changed no file in it. Notes: `run/notes/A3-r1p0-judge-buildable.md`. I ran no simulation and no gate:
every verdict below is a reading of the drafts against the lane's code, with the file that settles it.

## 1. Ranking

1. **draft-1** (`run/results/A3/r1/p0/draft-1.md`). It needs the fewest new things. It asks for 31 new cage words and
   6 core needs, and it names nearly every one itself (lines 468 to 523). Its second-route mend uses a keyword core
   already has (`pocket`) and two cards made only of existing operations. It gets four engine facts wrong (section 4).
2. **draft-2** (`run/results/A3/r1/p0/draft-2.md`). It is built on the same cage and lists its words clearly (lines 676
   to 753), but it needs 43 new cage words, one core status change and three economy fields. Its new count, Creeped
   Out, as written lands Fright with no card as its source, is unseen by the turn search's leaf, and changes promise 3.
   Four of its trophies claim core support that core does not have.
3. **draft-codex** (`run/results/A3/r1/p0/draft-codex.md`). It is the most careful about attribution, snapshots and
   tests, but it needs the most new engine. It makes rigs card instances with their own identity, branches cards on
   what a put-back or a Burn chose, writes about ten conditions on the cage's state as core `if`s, adds shop fields and
   per-bet terms, and adds nine promises. It also rewrites five built rules and their tests.

## 2. What the engine has (the facts the verdicts rest on)

| Fact | Where |
|---|---|
| A card's mech operation takes an `Amount` (`base + per × count`), but the cage's card table takes only a whole number, and only cage words, `block`, `topdeck` and `bet` | `yard/packages/core/src/ops.ts` `MechOp`; `yard/games/beast/mechanics/cage/cards.ts` `KindOp` |
| Core's counts are worded in core's own nouns: "card Exhausted this encounter", "enemy on the board". The game's Words are not read there | `yard/packages/core/src/text/grammar.ts` |
| Core's `if` reads only core conditions (paired, flag, compare of a core count, target defeated, and so on). No condition reads the cage's state | `ops.ts` `Condition` |
| Core keywords: `exhaust`, `both`, `pocket`. A Pocket card stays in hand at the turn's end. The cage's words say only "Used up." | `yard/packages/core/src/content.ts` `Keyword`; `cage/words.ts` `cageCardText` |
| Nan's first choice samples cards only (`FirstChoice.draw`). Every relic listed is offered | `content.ts` `FirstChoice` |
| Economy fields a relic may change: `offerSize`, `studyUpgrades`, `leadLifespan`, `offDutyPerAct`, `healAfterCase`. None for a rest heal, a removal price, a card price or an offer's tier | `ops.ts` `EconomyField` |
| Rare pity and a boss's rare card offer exist | `content.ts` `rarePity`; `ops.ts` `RewardGrant` |
| A status ticks `never`, at its side's end, or after it hurts. No tick per hit | `yard/packages/core/src/statuses.ts` |
| A relic's passive slot has no mech operation. A trophy is read by the cage by its id, with a hand-written worth in `cageRelicWorth` | `ops.ts` `PASSIVE`; `cage/value.ts` |
| The cage's port: lose nerve, restore nerve, cage, count (only n above 0), corner, star (one stack at most), hesitate, draw, Block, hurt. It has no money, no heal and no hand move | `cage/port.ts` `cagePort` |
| The module's turn start runs before the turn's draw, through a port with no card, so Fright it lands has no source | `yard/packages/core/src/engine/turn.ts`; `cage/index.ts` `hooks.turnStart` |
| The turn search scores a leaf after the turn's end and the foes' turn (LN354). It answers `exhaustFromHand` by using up junk and cards worth less than nothing, and nothing else | `cage/value.ts` `cageValue`; `yard/packages/sim/src/turn-search.ts` `handChoice` |
| The fire census counts a relic with no trigger as fired when it is held. Every cage trophy has no trigger | `yard/packages/sim/src/coverage.ts`; `yard/harness/checks/content/fire-census.check.ts` |
| The pack has one act, and a trophy's rarity type has no `boss` or `fence`. The plan has no `unfired` list | `yard/games/beast/content/index.ts` `acts: [ACT]`; `content/relics.ts` `Trophy`; `bible/plan.ts` |
| A card's words: at most 40 (`cards.words`, band). One bet clause of the dare is about 24 words | `yard/harness/targets.ts`; `mechanics/dare/index.ts` `betText` |
| The brief: a change to the plan's promises or a module's members is a step back to T3 | this stage's brief, "What the screen takes from this stage" |

## 3. Buildable: each effect the engine cannot express, with the operation it needs

### 3.1 Core needs (the harness's lane; each is an ask before it can be built)

| Effect | Draft and line | Operation it needs |
|---|---|---|
| A card does the next card's act twice (Instant Replay, Clapperboard) | draft-1 107, 440 | a core `replay` turn flag that runs the next card's operations twice |
| Every card in hand at its better face for the fight (Training Montage) | draft-1 108 | a core `tierUp` on hand cards for the encounter |
| A trigger when a card is used up from the hand (Biggest Giveaway Ever, the Giveaway's trophies) | draft-1 167, 518 | a core hook on `exhaustFromHand`, heard by the module |
| Spend the run's prize money in a fight (Solid Gold Bars) | draft-1 209 | a port verb on the run's gold |
| A rest heal changed by a trophy (The Director's Ledger, Tea Cosy) | draft-1 448; draft-2 558 | an `EconomyField` for the rest heal |
| Nan's opening draws three trophies of a longer list | draft-1 463, 510; draft-2 478, 748; codex 414 | `FirstChoice.drawRelics` (codex 414 words it exactly); draft-2's "one from each of three leans" also needs a group to draw by |
| The measuring player uses up cards to feed a count (the Giveaway; codex's Burn cards) | draft-1 160 to 166, 522; codex 130, 198, 205 | the turn search branches the `exhaustFromHand` choice; today it uses up junk and negative cards only |
| Core counts worded in the game's words ("used up", "thing", "fight") | draft-1 53 (`x+y·used`, `x·room`) | core grammar reads the game's Words; or build each reader as a cage word (section 3.2) |
| A Starstruck stack spent per hit (Selfie's `star 2`) | draft-2 78, 706 | a core status tick per hit (draft-2 says so) |
| Every offer at its better face (Ruth's Bookmark) | draft-2 550 | an economy field for the offer's tier; `offerSize` alone is its price |
| Nan's take-out price (Knitting Basket) | draft-2 557 | an economy field for the removal price (draft-2 says so) |
| Every Block card gives less Block (Golden Mic's price) | draft-2 546 | a core static on the `block` operation; the module cannot change core's Block |
| What a put-back or a Burn chose, read by the rest of the card (Take Your Mark, One More Take, The Crate Drop, Bury the Tape) | codex 134, 130, 198, 205, 412 | core hands the chosen instances back to the card's later operations |
| A put-back heard by a module, or made by one (Contest Entry, Listening Booth, Call Sheet, Running Commentary, Camera Crew, Pocket Full of Tape) | codex 266, 284, 269, 308, 314, 265 | a core hook on `topdeck`, and a port verb that puts a card back |
| A status gain on a foe stopped before it lands (Cut the Feed) | codex 162 | a core hook on an intent's `applyStatus` |
| Shop prices and stock (Rush Order, House Account) | codex 313, 315 | economy fields for removal price, card price and stock size |
| A trophy shuffles junk into the deck (No Off Switch) | codex 316 | `addJunk` in the passive slot, or a port verb |
| A bet with terms of its own (Cash the Cheque) | codex 199, 415 | a dare word with payout and forfeit arguments |
| Rigs as card instances with identity, a glyph and a taken-down state | codex 83, 122, 170, 144, 145, 197, 285, 297, 306 | an installed-card zone the page draws; `screen.installed-card-seen` already fails on powers (LN401) |

### 3.2 In the lane, but more than a new cage word

| Effect | Draft and line | What the lane must change |
|---|---|---|
| Readers on core counts (`x+y·used`, `x·room`, `x+y·Cornered`) | draft-1 53, 95, 105, 120, 160 to 166 | `KindOp` takes an `Amount`, and `scales` names the count. Cheaper and truer: cage words `scareByUsed`, `barsByUsed`, `hypeByRoom`, `blockByRoom`, whose words and `scalesSaid` the cage owns |
| `exhaustFromHand`, `scry`, `pocket` on a card | draft-1 142, 143, 159 to 166; draft-2 154 | `KindOp` gains them; `cageCardText` says "Stays in your hand." for `pocket` |
| Lose Count lowers the boss's count | draft-1 96 | the port's `count` refuses n of 0 or less; it needs a member that lowers |
| Starstruck until caged | draft-1 64 | the status row `ticks: "never"`, its note, and the `star` clause's "next turn" words |
| A hit bonus on things other than the boss (Counting Gloves, Haunted Camera's price) | draft-1 443; draft-2 548 | a status row of its own; riding `COUNTED` shows the boss's "Counted" chip and note |
| A Fright tick at the turn's start (Creeped Out, Dread) | draft-2 92, 682 to 700; codex 85, 411 | a port made per stack's source card; a `cageValue` term for stacks still to land; a `CountDef` with `when: "turn-start"` |
| New routes | draft-1 506; draft-2 840; codex 330 | `Route` and `ROUTES` in `mechanics/types.ts`, and `plan.counts.archetypes` and `scalers` |
| Boss and shop trophies | draft-1 443 to 451; draft-2 544 to 558; codex 303 to 318 | the `Trophy` rarity type takes `boss` and `fence` |
| Every new trophy | all three | a `TrophyKey`, its words, its rule at a named hook, a `cageRelicWorth` formula and a test that plays it |
| Every new word | all three | an `opWorth` term in `cage/value.ts` and a `scales` count where it reads one; a power also needs a `cageValue` term (A2 r1: a power the leaf does not price is played wrong) |
| Ten conditions on the cage's state, written as core `if`s | codex 117, 123, 124, 126, 129, 132, 172, 175, 176, 178 | each a cage word of its own; core's `if` cannot read the cage |

Count of new cage words, from each draft's own list: draft-1 31 (line 473 table), draft-2 43 (lines 682 to 734), codex
over 60 by its rows, with the conditions above.

## 4. Where a draft says the engine can do what it cannot

- draft-1 line 510 puts "Nan's list of nine (`firstChoice` draws three)" in the module. It is core's: `FirstChoice.draw`
  samples cards only.
- draft-1 line 53 says core words the amount. It does, in core's nouns: "card Exhausted this encounter", "enemy on the
  board".
- draft-1 line 443: Counting Gloves' "every thing's hits land 1 harder" needs its own status (3.2).
- draft-2 line 746 calls Ruth's Bookmark a core economy static. Only its price is (`offerSize`).
- draft-2 line 558: Tea Cosy names "the run's rest" as its hook. No module hook or field holds a rest heal.
- draft-2 line 546: Golden Mic's price cannot be built by the module.
- draft-2 line 846 says rewording promise 3 is not a step back to T3. The brief says a change to the plan's promises is.
- codex lines 117 to 178: "if cage short", "if this aim found a hider", "if target's shown intent is summon" read like
  core conditions. None is one.
- codex line 84: the noise "credited only from a reward card whose printed face is big" undoes a built rule. Today
  Hello's better face is Loud 4 and feeds the noise (`cage/cards.ts`, the `hello` comment).

## 5. Cards no test or check could prove as the stage stands

| Card or set | Draft and line | Why it cannot be proved now | What proves it |
|---|---|---|---|
| Every boss trophy | draft-1 443 to 451 (8); draft-2 544 to 551 (8); codex 303 to 318 (14) | the pack has one act, so no boss offers one; the fire census reads them never held, and `content.fire-census` is a gate | a `plan.unfired` entry with the reason until A4's acts land, and a unit test of each |
| Every cage-read trophy | all three | the fire census counts it fired when held, whatever it does | its own played test in `yard/games/beast/test/` |
| The Giveaway route | draft-1 152 to 172, 284 to 296 | the measuring player uses up only junk, so the count stays near nothing and every reading of the route is untrusted (LN90) | the search branches the choice (3.1) |
| The Dread makers' share of Fright | draft-2 686 ("the source 'the dread'") | the tick is sourceless, so the strength measure and `bold.far-stronger` cannot credit the card (LN115) | per-source stacks, as codex line 85 writes them |
| Dread as the search plays it | draft-2 237 to 283; codex 119 to 121, 164 to 168, 194, 195 | the tick lands after the leaf the search scores, so a Dread card reads as doing little and the dud census calls it weak for the player's fault (LN90) | a `cageValue` term for stacks still to land |
| Jittery | draft-1 69, 98 | one uncommon makes it; `content.counts-explained` reads a count only cards raise on runs whose deck holds them, and a count met in too few fights fails | a second maker, or a mark with no count |
| Triple Dare | draft-1 221 | three bet clauses and a draw are about 79 words, past `cards.words`'s 40 | one bet |
| Trick or Treat | draft-2 438 | three statuses, each explained, are about 44 words | two statuses, or a shorter Creeped Out clause |
| Stadium Speakers | draft-2 547 | its price takes Duck's calm, the answer LN153 asks every deck to hold; `fights.every-fight-ends` must read it before it ships | a run of `pnpm sim:ends` with it held |
| Final Round | draft-2 392 | promise 6 says a hold is never offered when it would end the run; the card is refused only on an empty cage | `canPlay` refuses it when the price would end the run |
| Mounts | codex 83 and the rig cards | the page cannot yet show an installed card (LN401) | the installed zone (3.1), or mounts as a cage count with no identity |

Look-alike pairs `page.look-alike` would list (advisory): codex's used-up aimed cards that open "Frighten a thing #."
as Surprise! does (C12 line 110, C34 line 132, U23 line 162, R16 line 200, R19 line 203); draft-1's Gift Card (line 157)
beside Take Cover (both open "Gain # Block.", one used up).

## 6. Each draft: what to take and what to drop

### draft-1

Take:
- Line 142 and 143: Air Horn and Wall of Sound with `pocket`. Core has the keyword. Only the cage's words must say it.
- Lines 138 and 140: Drum Roll (`bars 6`, Loud 3) and Victory Lap (`block 7`, Loud 3). Existing operations only.
- Line 144 Mosh Pit, 147 Speaker Stack, 148 Up to Eleven: one cage word each.
- Lines 468 to 523: section 9 as the builder's list, with the four corrections of section 4.
- Lines 513 to 523: the six core needs, filed as asks by the seat that builds.
- Lines 436, 438, 439: First Aid Kit, Sticky Note, Tripod. Core passives already do them.
- Line 64: Starstruck until caged (3.2).
- Line 96: Lose Count, once the port can lower a count.

Drop, or hold until its ask lands:
- Lines 107, 108, 209, 440: Instant Replay, Training Montage, Solid Gold Bars, Clapperboard (core).
- Line 448: The Director's Ledger's drawback (core field), or give it another drawback.
- Line 221: Triple Dare as three bets (words).
- Lines 152 to 172: the Giveaway as a route the census reads, until the search uses cards up by choice.
- Line 53: readers on core counts as `Amount`s. Build them as cage words.

### draft-2

Take:
- Lines 335 and 336: Soundcheck and Fire Alarm. Existing operations only. Each has the same structure as draft-1's Drum
  Roll and Victory Lap: take one of each pair.
- Line 341 Feedback (the same act as draft-1's Mosh Pit: take one), 340 Stage Dive, 344 Mic Drop, 345 Speaker Tower
  (the same as Speaker Stack: take one).
- Lines 682 to 700: the Creeped Out plan (state, hook, count, words) as the base for a damage-over-time mark, with
  three fixes: a source per stack (codex line 85), a `cageValue` term, and promise 3 settled (section 7).
- Line 701: Special Guest. In-module and testable.
- Line 751: refusals and idle reasons. Each one is a fact a test can read.
- Lines 746 and 747: Clipboard, Snack Bag, Sweatband, Reading Glasses, Sixth Sense (core passives).
- Line 392: Final Round, with the promise-6 refusal added.

Drop, or hold until its ask lands:
- Line 550 Ruth's Bookmark's upside, 557 Knitting Basket, 558 Tea Cosy (core fields).
- Line 546: Golden Mic's price (core). Give it a price the cage can charge.
- Line 548: Haunted Camera's price, until it has its own status.
- Line 547: Stadium Speakers' price, until `sim:ends` reads it.
- Line 438: Trick or Treat at three statuses (words).
- Line 686: the sourceless tick.

### draft-codex

Take:
- Line 85: Dread's source per stack, its fall by one each tick and its credit by source. It is the only draft that keeps
  LN115's attribution through a tick, and the fall keeps a stack from growing without end.
- Lines 375 to 386: the played example for each new behaviour, as tests. Take them as tests of the cards, not as new
  promises, unless the synthesis steps back.
- Line 414: `FirstChoice.drawRelics`, worded as the ask the builder files.
- Line 412: what core must hand back after a put-back or a Burn, as the ask's text, if any such card is kept.
- Line 72: the owner's fixtures first (LN7, LN33, LN155, LN156), with their dated comments.

Drop:
- Line 84: printed-big-only noise credit. It reverses a built rule and its tests.
- Lines 83, 122, 170, 144, 145, 197, 285, 297, 306: rigs as card instances. If the Rig is kept, make mounts a cage
  count.
- Lines 117 to 178: the conditions on the cage's state as written. Each kept one becomes its own cage word.
- Lines 130, 134, 198, 205, 162, 199 and the trophies at 265, 266, 269, 284, 308, 313 to 316: core needs (3.1).
- Line 373 and lines 377 to 385: rewording promises 2, 9, 17, 22, 23 and 25 and adding 26 to 34, unless the synthesis
  steps back to T3.
- Lines 142, 144, 145, 186, 192: changes to built cards (Peer Pressure on base push, Double Up and Rattle on a mount,
  Scaffolding's paid keep, Make Some Noise!'s stacked amplifiers). Each rewrites a working rule and its tests for no
  measured cause.

## 7. Promise changes and the step back

- draft-1 changes no promise. Promise 17's own words leave its four readers to A3, so flooring them only rewords what
  promise 17 already foresees.
- draft-2 rewords promise 3 for the tick (line 696). Under the brief that is a step back to T3. The other way is to keep
  promise 3 true: a Dread tick that runs nothing in by itself. Codex line 85 already says "A Dread tick never cages a
  thing by itself", but its tick still runs things in before the draw.
- codex rewords six promises and adds nine (lines 373 to 386). That is a step back to T3 under the brief.

The synthesis decides. This seat hands no step back: a judge's result has no stage of its own to send round.

## 8. The ask `T5-second-route`, through this lens

The ask wants a second route that clears three acts in ten at Act 2's size on the trusted player. Only a built pool can
show that, so no draft answers it. Cheapest to build and read on the ask's own measure: draft-1's `pocket` readers
(lines 142, 143), one big maker of each structure (Drum Roll or Soundcheck; Victory Lap or Fire Alarm), and one panic
converter (Mosh Pit or Feedback). That is two new cage words, one keyword in the cage's words and two cards of existing
operations. Codex's Volume (lines 156, 157, 131, 202, 208) also changes how the noise is credited, so it costs more and
rewrites built tests. I leave the ask open for the seat that builds the pool.

## 9. Done and open

**Done.** The three drafts read whole and ranked by the buildable lens. Every effect none of the engine's operations
can express is listed with the operation it needs (section 3). Each place a draft claims support the engine lacks is
listed (section 4), with the cards no test or check could prove as the stage stands (section 5). Each draft has a take
and drop list by line (section 6). The promise changes are named against the brief's step-back rule (section 7).

**Open, worst first.**

1. No draft is built, so every verdict here is a reading of code. The seat that builds confirms each by building it.
2. The core needs of section 3.1 for whatever the synthesis keeps are not filed. The builder files them as asks to
   the harness.
3. Whether the Dread tick's promise-3 change is a step back to T3 is the synthesis's to settle.
4. `T5-second-route` stays open until a built pool is read on its measure.
