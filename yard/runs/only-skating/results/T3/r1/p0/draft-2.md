# T3 r1 p0 draft-2: report

The draft is `docs/yard/only-skating/mechanic/draft-2.md` in the gameplay lane, written blind on 2026-12-13. Its
simulation is in this seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r1 --part p0
--seat draft-2` prints it): `rules.mjs`, `players.mjs`, `run.mjs`, `routes.mjs`, `modes.mjs`, `all.sh`, and the
`out-dev-*.txt` and `out-confirm-*.txt` files the draft's tables are read from. Notes: `run/notes/T3-r1p0-draft-2.md`.

## The mechanic in brief

- **The line.** Every card is a trick, and every trick goes into her line. The line hits nobody while it is in the
  air. At the turn's end she lands it on a foe (Style, plus a third for each half turn of spin, up to the 720; what
  the foe does not need runs on to the next) or rolls on through the foes' turn.
- **Scarce in a turn:** cover. Three energy buys tricks that grow the line or Block that lets it ride out the foes'
  turn, and a line with no cover must land now.
- **The roll.** While the line is up, a hit past Block knocks her off (a bail): the line is lost. A line that rides out
  their turn picks up Speed (+3 Style on every later trick) and comes out of its spin.
- **The 720 (LN263, LN264), built first as given and dated.** Four half turns in one landing. Landed while a debt's
  Bailiff stands, it sends him away, gives back his bite, and the gods say "yeah, consequences are for other people."
- **The dark gods (risk module `owing`).** Five gifts (Speed, Air, Grip, Nerve, Luck), offered at the first stash and
  every Rest, given first. Each is a debt that comes due the turn after a bail, one at Acts 1 and 2's bosses, all at the
  last boss: a bite (10, 12, 15) and a Bailiff.
- **The spot.** Each fight's spot shape (the story's page) favours one kind of trick; Attendants rope it off, the
  Teeming eat it. Every party's want is a threat to the line (draft 10.5).
- **Routes.** Air (spin), Roll (Speed), Flow (kinds of trick), Dark (debts owed).

## The gate, part by part

The gate (`yard/harness/graph.ts`, T3): the module's contract fits; three or more growth systems; the risk module
writes none of the defining module's state.

1. **The contract fits (X4).** Draft section 11: every member of `line` (defining) and `owing` (risk) the design uses,
   each mapped to `docs/yard/harness/X4-contract.md`: the payload `land:<uid>` / `roll`, the bail in `beforeBlock`,
   party operations in `enemyOp`, hidden intent in `intentHidden`, the open line priced in `value`, `scales` for every
   payer, `hub` for the offer, bills at `turnStart` through `loseHp` and `addEnemy`, the let-off heard at `turnEnd`,
   `cleared` for a debt still coming. Section 11.4 names what core lacks: two S asks filed (`T3-hub-at-stop`,
   `T3-line-goal`) and two already filed (`T1-threat-loot`, `T2-ending-by-fact`). Section 12 gives each engine kind's
   size from `engine-costs.md`: core two S, `line` M, `owing` M, client S to M.
2. **Three or more growth systems (L9).** Draft section 6: the deck, board parts, fixes at a Rest and the gods' gifts,
   and how they multiply in one landing ((Style plus Speed per trick) times (3 plus spin) over 3).
3. **The risk module writes none of the defining module's state (L62).** Draft sections 5.4 and 11.3: `owing` keeps
   its own state, reads the line's bail count and landings, bills on a later turn through chassis verbs, and the gifts
   that change the line are run facts the line reads. T4's test is named there.

## The brief's list, and where each is

| The brief asks | Where |
|---|---|
| What is scarce in a turn, in one sentence | draft section 1 |
| Engine size from the research's costs | section 12 |
| A whole example fight, turn by turn | section 9 (Act 3, *The Masks*: a blind roll, a bail, a debt, a 720 that sends the Bailiff away, a ridden line landing for 64) |
| Three or more growth systems that multiply, and the routes | sections 6 and 7 (scaler and arrangement for each route; none reaches its height alone) |
| The research's copy checks, each in a line | section 13 |
| Hidden intent only with a visible answer | section 8 (the Huntsman and the Forewarned; spin shows them) |
| A place for the built things of a fight, and what is made from what | sections 2.5, 10.1, 10.2 |
| The map's kinds, rows, widths and spacing; a harder fight pays more | section 10.6 |
| Every count explained, two counts never one job (LN172, LN174) | section 2.9 |
| A safe state costs more the longer it is held (LN180) | sections 2.8 and 14.8 |
| Core mechanics with makers, payers, multipliers, converters, cash-ins (LN177) | section 3 |
| A throwaway simulation, three players, numbers with population | section 14 |
| Each route's scaler three ways | section 14.5 |
| LN315's five readings, on a player shown to play its plain plays | sections 14.2 and 14.3 |

## The simulation's numbers (dev seeds 1 to 40 / confirm seeds 10001 to 10040)

- **Players.** Every encounter of each act with the decks a searching run held at that act's start (Act 1: 1,200
  fights for random and greedy, 600 searching): the searching player loses 13.1 / 13.4 health a fight in Act 1, 8.6 /
  9.1 in Act 2, 10.5 / 11.9 in Act 3; greedy (always lands) 18.0 / 17.9, 11.4 / 12.6, 14.1 / 15.3; random 61.1 / 61.5,
  55.9 / 56.4, 52.8 / 54.3. Whole runs, 40 each: searching wins 22.5 / 20.0%, greedy 0 / 0, random 0 / 0.
- **Plain plays (LN315).** The searching player leaves 0.00 to 0.04 energy a turn and ends 0.1% to 5.6% of turns with
  energy and a playable card.
- **LN315's readings.** (1) A 720 lets a debt go in 30.0 / 25.0% of air runs in Act 1, 45.0 / 37.5% in Act 2, 32.5 /
  20.0% in Act 3; under 8% of runs for every other route. (2) Under the smart policy every route takes 1.3 to 3.5 gifts
  a run; it wins more than never taking them on dev seeds for every route (air +50 points, plain +15, roll and flow
  +7.5, dark +5), less on confirm for flow (-2.5); taking every gift ruins every route but air. (3) A debt that comes
  due costs 13.4 to 20.7 / 13.8 to 20.6 health, 4.6 to 7.2 for air. (4) No route cruises once online (health a fight
  rises after it comes online, fights last 2.5 to 4.1 turns); no scaler counts the starter. (5) 11 / 12 of 15 parties
  ask something the average fight does not.
- **Routes three ways** (40 stress fights and 40 Cook fights a variant): partners against random cards, damage a turn:
  air 18.5 against 14.8, roll 46.8 against 20.4, flow 22.2 against 15.3, dark 52.4 against 14.1; every "alone" deck is
  weaker than a plain deck.
- **The other way.** With no rolling the searching player wins 0 / 0% of runs. The waiter who blocks and keeps rolling
  loses 24.8 / 25.1 health a fight in Act 1 against 13.5 / 13.5. No fight reached the 40-turn cap.

## Open, worst first

1. **Air needs the gods' Air, and with it wins most.** Air without gifts wins 2.5%; with every gift 42.5 / 72.5%.
   Theory: airs carry little Style, and the gods' Air keeps spin through a ride, which makes two turns of airs one 720
   that also clears every Bailiff. Fork F1.
2. **Roll and dark are weak in whole runs** (roll 10.0 / 20.0%, dark 5.0 / 0% with the smart policy). Theory: neither
   lands 720s, so every debt is paid in full, and every boss stops a roll one turn in three. Forks F2 and F4.
3. **Flow's count asks little.** Kinds read 77 / 80% as high among random cards as with partners, since every pool card
   has a kind. Fork F3.
4. **Debts have four cards in the sample pool**, one under LN177's floor of five; A3 adds two.
5. **The searching player plans with hidden intents in view** (the sim's leaf reads them), so the B5.23 answer's use is
   unmeasured.
6. **Win rates at 40 runs move 10 to 30 points between seed sets** in the small arms; fight readings are tight.

## Left

- No pack, module or test is written: T4 builds the plan and the modules from the synthesis.
- The asks `T3-hub-at-stop` and `T3-line-goal` wait on the harness.
- The foes' numbers are placeholders for A3.
