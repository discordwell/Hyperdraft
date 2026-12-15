# T5 r3 p0 fixer: only-skating's probes, the last look round's fixes

The lane is `yard-trunk-lanes/only-skating/gameplay` at `75273ad5e`, uncommitted. I worked the three lookers' findings
(`looker-rules.md` 1 to 10, `looker-screen.md` S1 to S11, `looker-first-timer.md` 1 to 7) and the late notes placed at
T5. Scratch: the seat's folder (`pnpm yard stage scratch T5 --game only-skating --round r3 --part p0 --seat fixer`).
Every new regression test is in `yard/games/only-skating/test/probes-t5-r3.test.ts`, named by its finding, but the
Shrine Nose test (`test/cardop.test.ts`). Each fails with its fix put back to HEAD (scratch `without.sh`: 17 of 17 fail).
All 489 fast tests of the game pass. No core, protocol or sim file changed.

## Step back to T3: a ride never risks a bail (rules 1, LN350, LN352; worst 3)

Round 2 found the cause and this round confirms it: under promises 3, 8, 9 and 30 every hit of their turn is on the
screen before she ends hers, and round 2's priced ends say the result in words, so a bail is a known result. The one
unknown the plan holds is a Forewarned move hidden while the line rides, and that move is a cycle of two (12, then 8)
that a player who watches reads. So no in-plan mend puts an unknown at the choice:

- More parties hidden while the line rides (the looker's mend) hides cycles a strong player tracks. The searching player
  prices a hidden move as no move (core `forecastTurn`), so the bails it would make come from its blindness, a measure
  LN90 does not trust.
- A real unknown needs the plan to place one: a hidden move picked at random (a party in each act), a bail that keeps a
  share of the line (promise 9), or a hit shown as a range (promises 3 and 30).

Riding is 9.9% of turn ends and 0.02 bails a run (looker-rules, forks job). Every reading the stage still fails on traces
to it: Ridden's count shows what it does in 21 fights of 66 (band `content.counts-explained`), Stalefish's Hold and Slate
Grip Tape pay only on a ride (band `content.dud-census`; finding 8), three of the five gifts pay only on a ride, so Nerve
is 62% of gifts taken and judging ties refusing (LN348, LN351), and 12 of 15 parties change how she ends her turn on
under a tenth of turns (LN352). The result's `stepBack` names T3. This round's other fixes stand on their own.

## What changed, by finding

**The screen (worst 3 and 2).**
- **S1, rules 5, first-timer 1: a hidden move is never priced as free.** The ends name each foe whose move is hidden
  (`Ends.hidden`): "If you land: you take nothing from the moves shown; the moves of Long Mask 1 and Long Mask 2 are
  hidden." and the ride says "a hidden move may bail it", never "the line holds" (`mechanics/line/observe.ts`).
- **S4, first-timer 3: each end's price names what it costs beside health.** A bail while she owes: "and the bail brings
  a Bailiff in at your next turn"; the Owing's push: "and you owe one more debt"; polish or a heave: "and the line loses
  a trick"; health taken while she owes: "and you are Winded next turn" (`priceEnd`, each read on the copy of their
  turn).
- **First-timer 2: the unwind is said.** The ride's price says "its spin unwinds to 360" (none with Air).
- **S7: Wind Up waiting is shown**: "Wound up: a half turn waits for a spin trick in the line."
- **S3: a card that opens a debt says its cost**, owing one in Act 1: "Ask Them opens a debt: its Bailiff (30 health,
  hits 9) comes for it at the boss, or after a bail." (at a boss: "comes in at once"; `mechanics/debt/observe.ts`
  `opens`).
- **First-timer 4 (the Provost's Man): the intents are not read over a landing she has not chosen.** With no ride open,
  the turn's plain end lands on the sturdiest foe (`line/payload.ts` `noneOf`), so no foe reads "it will not live to act"
  because of a landing on another.
- **S2, rules 9: no idle move at a cap.** Lord Alabaster's Call an Attendant hits 8, the Crawlers' More Come 2 and the
  Gorged Crawler's Brood 4, so a call with its summons standing is still a turn of threat (LN74, LN180).
- **S6, S9, S10 (part):** the stash has one heading ("The stash under the rail."); the boss's Bailiff line no longer says
  the cleared room twice; the owner's 720 line is in curly quotes like every other line (his words unchanged); a seize
  names the trick and the Wright as the screen does ("Wright 1 seizes Ollie from your discard pile until he falls.").
- **Rules 10 (part):** rule `line.hits` says a hit grows where its intent or a trait beside it says so.

**The rules and the players (worst 3 and 2).**
- **Rules 2 (LN90; ask T5-card-worth-check): the run policy sees what a trick and a debt do.** Both modules give
  `cardWorth`: the line a trick's number at a landing's usual spin, a reader at its route's count, each half turn a
  quarter of a landing and its share of the 720's jump, Hold, Wind Up, Scout; the debt each debt a card opens at the
  weighing's price of one more Bailiff. The prior policy's scores: 540 21.4 (was -3.5), Ollie 4.9 (was -1.3), Ask Them
  -5.2 (was 13.1), Brace 1.8; a trick's fix +3.1 against Brace's +2.4. Units: foe health, as the policy weighs a face's
  damage (`misc`'s weight is `dmg`'s).
- **Rules 3: Ask Them at a boss is priced.** A debt whose Bailiff stands is priced at what it adds to the Bailiffs still
  to come, each half again bigger (`debt/weigh.ts` `growthOnOthers`); owing two at the Pay Wagon, Ask Them lowers the leaf
  by more than owing none (was 0.0 against -3.0).
- **Rules 4 (bands `content.dud-census`, `bold.far-stronger`): the game's half of two closed asks.**
  `players/census.ts` states the five route decks (`censusRoutes`, from `players/decks.ts`), so Ask Them, Borrowed Air,
  Wind Up and Stalefish are read in the decks they are meant for. The landing names the cards behind it on its `landed`
  and `spun` events (`MechAbout.shares`): each trick its number, the spin's part to the spin tricks by their half turns.
  The strength measure on the lane: 0% of the starter's damage unnamed (was 100%), "No card does the starter's work. No
  card carries a deck." (Ollie 83% of the damage for 72% of the effort).
- **Rules 6: the forks job reads what a Bailiff takes.** `players/record.ts` `lostTo` read the `hp` event's `by`, which a
  foe's hit never carries; it reads the hits inside the Bailiff's own acts, in fights where a debt's Bailiff stood.
- **First-timer 5: a polish or heave takes the spin its tricks wound** (`line/foes.ts` `loseLast`).
- **Rules 8 (LN139, LN297, LN319, LN325): Shrine Nose lifts a first trick of a kind**, not the starter's plain trick, so
  the stash's pick asks which route the run means to build (it was Shrine Nose in 40 runs of 40).

## The gate, read where I could

| Check | Class | Now | How read |
|---|---|---|---|
| `content.card-words`, `content.count-twice` | band | pass | `pnpm yard check --check` |
| `content.act-seams`, `content.board-ways`, `fights.harder-pays` | gate | pass | `pnpm yard check --check` |
| `content.counts-explained` | band | fail: Ridden shows what it does in 21 fights of 66 | `pnpm yard check --check`; the step back's |
| `bold.far-stronger` | advisory | the hidden fault is gone on the lane's measure; the check read it stale (I changed the engine while it ran) | `strength.md` in the scratch lab |
| `content.dud-census`, `balance.*`, `players.wins-through`, `content.players-weigh-an-offer-census`, `content.boss-threatens`, `fights.every-fight-ends`, `fights.safe-wait` | | not re-read: whole-run measures the gate makes on the changed content | |

The measuring player after the mend (rules 2), 24 drafted Hard runs of the census's own player (`--bot p4 --policy prior
--la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1`, the lift table, dev seeds 0 to 23;
scratch `lift24.json`, `lift-report/`), beside the looker's sample on the same seeds:

| Reading | Looker (base) | Now |
|---|---|---|
| Runs won | 17 of 24 | 22 of 24 |
| Rest fixes | Brace 74 of 84 (40 runs) | Ollie 57, Roll Away 5, Pop Out 3, Boneless 1, Brace 0 |
| Shop removals | a 540 52 times (40 runs) | Brace 38, no 540 |
| Cards bought | Ask Them 13, nothing else (40 runs) | Kick Turn 14, Frontside 180 14, Nosegrind 12, 360 11, Roll Away 7, 540 6, Pop Out 4 |
| Rides, bails | 11.2% of turn ends, 0 | 13.5%, 0 |
| The stash | Shrine Nose 40 of 40 | Shrine Nose 24 of 24 |

The player was the cause of the looker's readings (LN90): with a trick priced it wins five more runs of 24 on harder
content (Lord's and the swarm's new hits, Shrine Nose needing a kind). Rides and bails do not move: the step back's.

## Late notes

53 rows at every read, unchanged since the start. T5's own: LN346 (every number here is on the built rules), LN347 (runs
with no 720 win: 37 of 58 in the looker's forks job), LN348 and LN351 (the offer; open with the step back), LN349 (fork
gift-size closed on `small` in round 1; not reopened), LN350 and LN352 (the step back), LN353 (no `held` count; Winded read
4.76 times a run), LN373 (a strong player takes some: 23 of 40 drafted runs). Each row's status is in the result.

## Decisions

| Choice | Alternative | Evidence | How to overrule |
|---|---|---|---|
| Step back to T3 for the ride's risk | More parties hidden while the line rides (the looker's) | Hidden moves are cycles a strong player reads; the search prices them as no move (LN90) | Drop the step back and add `seers`-style hiding to a party per act in `line/foes.ts` `lineIntentHidden` |
| `cardWorth` in foe health | In hero health (core's comment) | The policy weighs `misc` at `dmg`'s weight; in hero health a trick fix stayed under Brace's | `line/value.ts` `lineCardWorth` |
| Shrine Nose needs a trick of a kind | Keep it, or change the stash's pair | LN139 (a power-up that lifts the starter and keeps no place is too strong); 40 of 40 runs took it | `line/cardop.ts`, `tuning.ts` `parts.shrineNose` |
| Lord's call hits 8, Crawlers 2, Brood 4 | A larger summon cap | LN74: a boss's turn is never idle; round 1 cut the Attendants to one for balance | `content/act3.ts`, `content/act2.ts` |
| The plain end lands on the sturdiest foe when she cannot ride | The first foe | The intents read a kill she had not chosen | `line/payload.ts` `noneOf` |

## Open, worst first

1. **A ride never risks a bail (rules 1, LN350, LN352; worst 3).** The step back to T3 above.
2. **The gods' offer asks little judgement (rules 7, LN348, LN351; worst 2).** Three of five gifts pay only on a ride,
   so Nerve carries the offer and judging ties refusing. Waits on the step back; not re-measured here.
3. **The stash's pick reads one choice for the run policy (rules 8; worst 2).** Shrine Nose now needs a trick of a
   kind, but the policy's part prices still put it over Slate Grip Tape, whose Hold pays on a ride: 24 of 24.
4. **Ridden shows what it does in 21 fights of 66 (band `content.counts-explained`).** The step back's.
5. **Stalefish, Ask Them, Borrowed Air (band `content.dud-census`).** Not re-read: the routes are stated, the Rest fixes
   price tricks, and a standing Bailiff's debt is priced; the census on the changed content is the gate's.
6. **The Huntsman's net (first-timer 4; worst 2).** His intent reads "counts its Ridden +6 by then" where the net bails
   the line before his hit: core's intent reading (`parts.ts` `byThen`) does not see a module's act earlier in the move.
7. **Incoming is the ride's price, unlabelled (screen S5; worst 1).** `Words.plainEnd` would label it, but the plain end
   is the ride, a landing when she cannot ride, and nothing with an empty line, so one word would be wrong in two.
8. **"Walk on" walks nowhere at a Rest (screen S6; worst 1).** Promise 29 names the control "Walk on"; renaming it is the
   plan's words.
9. **Smaller words (screen S10, S11, first-timer 6; worst 1):** Bail Out says nothing of the line it takes; loot's coin is
   told twice; "Ask Them+ is upgraded"; "Debt's Bailiff (Bailiff)"; Grabbed beside "+0" chips; "Bless the Wheels: mends
   Wright 5" and the target labels (asks `T5-intent-words`, `T5-target-names`).
10. **Rules 10, the rest (worst 1):** a hard fight's growth stops after its spelled-out rounds while its trait says "each
    time".
11. **Round 2's left (worst 1):** the stash's scene plays after the stash (A1); the last row's look-alike Rests; Penance's
    first hit has no number; the Ahead line names no boss part; a hard fight's part can be two dead picks (A3's pool).
12. **`content.pool-seen-census` (advisory), A3's.** Asks `T5-boss-elites` and `T5-card-worth-check` stay with the
    harness.

## Done

- Looker findings fixed: rules 2, 3, 4, 5, 6, 8, 9; screen S1, S2, S3, S4, S6 (heading), S7, S9 (boss line), S10 (quotes);
  first-timer 1, 2, 3, 4 (the Provost's Man), 5. Each with a test that fails without it.
- Rules 1, LN350, LN352: the step back to T3, with the variants that would settle it.
- No ask filed; the lookers' asks `T5-card-worth-check`, `T5-target-names`, `T5-intent-words` and round 2's
  `T5-boss-elites` stay with the harness.
