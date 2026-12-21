# T4 r4 p0 unit-8-debt-fight: the gods in a fight

Unit `debt-fight` of the architect's plan (`run/results/T4/r4/p0/architect.md`). Lane: `yard-trunk-lanes/only-skating/gameplay`.
Paths written: `yard/games/only-skating/mechanics/debt/{fight,bailiff,run}.ts` (bodies; the exports are the architect's,
with one optional parameter added), `yard/games/only-skating/test/{debt,bailiff,cut}.test.ts`, and
`yard/games/only-skating/test/breath.test.ts` deleted. One ask filed: `T4-cost-less`. Nothing committed.

## What it does

The session arm, built to synthesis 2.8, 3 and 7.1.

- **The Bailiffs come in as the fight opens.** `debtInit` brings each owed debt's Bailiff in, oldest first. This runs
  before the first intents show, so he hits in their first turn, as 7.1 has it. At turn 1's start, core rule 54 would
  make a new arrival sit out that turn. At the Last Park the rails' Bailiffs are seated too (`seatRails`). The ones the
  case placed count toward `park.rails`. Under `park.bailiffs: "own"` they leave.
- **His size** (`bailiff.ts`). His health is the fight's act's. His first hit is the act's, 35% more for each blessing
  she took before his debt, and the Carver's half again. The Last Park is Act 4 (`fightAct`).
- **His hit doubles each turn he stands.** `sizeHits` works out every Bailiff's Dues again at each turn's start: his
  first hit, doubled once for each turn since he first hit. The turn he came in is read from his origin. Nothing is
  kept as a count, so a save, a forecast copy and a replay all read the same hit. A god's Bailiff that a room places
  (Act 3's *The Bailiffs*) hits at his face.
- **His god's coin.** The Carver's is in his first hit. The Scab's rots half her Block before his hit
  (`debtBeforeBlock`). The Kick's and the Catch's are flags on his hook, and the line reads them in `lineAfterHit`.
- **The settlement.** At her turn's end the debt hears `landed` and runs `feats.ts` `settle` on the bar it carries.
  The debts it reads are those whose Bailiff stood as she landed (7.1: "the bar is read before the damage"). For each
  debt let go: it leaves `owed`, joins `letGo`, its blessing wakes, the owner's line is said once (LN264, dated), and
  his Bailiff leaves (core `defeatEnemies`, fled). Act 1's feats seen are recorded. A refused feat says "We've seen
  that."
- **Knocked out**, he is gone for that fight (`out`). His debt stands, and he is back in the next fight.
- **The cut** (`run.ts`). For each debt whose Bailiff came to a won fight and is still owed (knocked out or not), the
  fight takes 4 most health, never under 30. It goes through core's `lowerMostHealth` (unit core) and is written once
  as a receipt `cut:<debt>:<nth>`. A lost fight takes none.
- **Chassis blessings**, awake in the session arm and held in the codex arm (`state.ts` `blessingWorks`):
  - Frenzy: energy in core's `afterDraw` (LN344).
  - Callus: Block at each turn's start.
  - Overgrowth: 8 Block as a fight opens, and her Block kept (`keepsBlock`).
  - More: two more cards (`draw`).
  - Regrowth: 15 more most health and health the fight it wakes (core `raiseMostHealth`), and a heal of 6 after every
    fight it is awake.
  - Up the Sleeve: does nothing yet. It needs a cost hook core lacks (ask `T4-cost-less`).
- **Sign Here** (the session attempt's 5.5, "no card opens a debt"). The Oathless's `sign` puts it in her hand for the
  fight. Played: the Catch's Bailiff walks in for this fight, owed nothing, then she draws 2. It exhausts. Its words open
  on the Bailiff ("The Catch's Bailiff walks in for this fight. Draw 2 cards. Exhaust."), so `page.look-alike` no longer
  pairs it with Scout.
- **The codex arm** brings no Bailiff into a fight and takes no cut. A debt stays on the board (promise 51's built
  half). Its Bailiff's line waits on `T3-judge-line`.
- `debtCheck`: a Bailiff for each god with `mech.debt.god`, every hook of his flagged `due-<god>`, his face no higher
  than his least size (per god, so the pack's Carver at 6 holds), the `dues` status, the debt's foe and card words, and
  Sign Here dealt where a foe hands it. It finds no fault on the pack.

## Tests

`test/bailiff.test.ts` (23), `test/debt.test.ts` (33 and 1 todo), `test/cut.test.ts` (6 and 1 todo). All pass on the
fixture, in under a second.

- Promise 44: in her first turn's fight and her next; he hits in their first turn; his god's feat lets the debt go,
  he leaves and the blessing wakes; another god's feat does not; knocked out, the feat cannot let it go that fight.
- Promise 45: 4, 5, 7 for blessings held; sized by act, the park at Act 4; 4, 8, 16, 32 over four turns; knocked out
  and back next fight; a placed Bailiff hits 4, 4, 4.
- Promise 26: the Carver's 6; the Scab's rot (10 Block leaves 1, not 6); the Kick's `noSaves` and the Catch's Grip, each
  only when the hit gets through; no god's hit changes the line's cards, points or bar.
- Promise 25: knocked out, left unpaid in a won fight and met again, the blessing stays. Break: a Bailiff who takes his
  blessing as he falls, caught by promise 25.
- Promise 28: four debts at an act's boss and at the Last Park all come in; the rails' Bailiffs, and none under `own`.
- Promise 23: a double (a 900, a Smith and Hang On, owing the Carver and the Scab) lets two go and says the line twice.
- Promise 43: More asleep draws 5, awake draws 7 the next turn and the next fight. Frenzy, Callus, Overgrowth and More,
  each awake and asleep. Up the Sleeve is a todo on `T4-cost-less`.
- 7.1 at The Stair, as the page has it: hooks of 4 and 8; turn 1's Hat Trick lets the Kick's go; seen `hatTrick`;
  Sister B at 23; 52 down to 44; the Carver's next hook 16; turn 2's 720 lets the Carver's go and wins with no cut.
- Promise 27: every member this unit builds runs through the engine with no write of the line. Each one with a write
  planted is caught by the engine's L62 guard (init, turnStart, afterDraw, turnEnd, draw, beforeBlock, keepsBlock,
  coming, enemyOp, cardOp, run.close). So is a planted `cleared` say. A Bailiff coming in, doubling and leaving over
  three turns leaves the line's state byte for byte.
- Promise 46: two unpaid cut 8; at 32 the cut stops at 30; knocked out counts; receipts `cut:1:1`, `cut:1:2`; a debt let
  go costs nothing; a lost fight takes none. Break: a cut that goes under the floor, caught by promise 46.
- Promise 51: in the codex arm a won fight costs no most health and the debts stay. The toll is a todo on
  `T3-judge-line`.
- Sign Here: hers for the fight only, draw 2, the Catch's Bailiff walks in owed nothing, exhausts, never joins the deck;
  he sits out his first turn, then hits 4 and doubles.
- `debtCheck` holds the fixture and finds each fault; `debtCarried` says "owes 2: the Kick, the Catch" and reads the
  fight's copy.

Carried from round 1's `debt.test.ts`: the L62 plant in each member (promise 18 then, 27 now), Sign Here held for the
fight only, the check's faults, LN344's energy through `afterDraw`. Dropped with their rules (synthesis 17): the 720 as
the only let-off, a bail telling a Bailiff, the boss's queue, the room held open, the gifts, Dues on the collectors and
the Oathless (now the line's `oath` flag). `breath.test.ts` is deleted, since Winded is gone.

## The gate in the lane

`pnpm yard check --stage T4 --game only-skating` at `16dda6b27+dirty` (mid-round, other units still writing): every
check passes except `engine.promise-examples` and the advisory `page.look-alike`. `engine.promise-examples` lacks
promises 3, 4 and 40 (line-view) and 24, 47 and 49 (debt-hub); none of them is this unit's. `page.look-alike` listed
Scout and Sign Here. Sign Here now opens on its own clause, and the check passes on its own run. `mechanic.contract`
passes ("the probe ran clean").

## For the integrator

1. `state.ts` `featsInput`'s session list reads the board after the landing has dealt its damage. A Bailiff felled by
   the landing that holds his feat drops out of it, though 7.1 reads the bar before the damage. `debt/fight.ts`
   `asLanded` therefore builds the debt list from `DebtState.standing`. That list is reconciled at every turn's start
   and end, and nothing in her turn fells a foe (promise 1). Proposed: `featsInput` reads `debtOf(es).standing` so the
   counter and the settlement share one list.
2. `bailiffSize(game, run, debt, act?)` has an optional `act`, so the Last Park sizes at Act 4.
3. Bailiffs arrive in `init`, not at turn 1's start. `types.ts`'s note on `DebtState.arrived` says "the first turn's
   Bailiffs are in" and still reads true.
4. `openDebt` has no caller in either arm as built: Sign Here opens no debt, and the codex Call cards open none. Remove
   it, or keep it for the codex arm.
5. `bringBailiff` and `bailiffSize` live in `debt/bailiff.ts`. `test/debt-value.test.ts` (debt-hub) and
   `test/probes-t5-r2.test.ts` and `test/probes-t5-r3.test.ts` (forks) still import round 1's from `debt/fight.ts`.
6. `test/words.test.ts`'s todo "page.look-alike lists no pair at all (waits on Sign Here's words)" can become a test.
7. The codex arm's Call rule (2 health on play, 4 more on a missed feat) needs those two numbers in `DebtTuning` and a
   count of calls this turn in `DebtState`. Until then `call` is the session's walk-in in both arms.

## Done

The session arm's Bailiff, his size, doubling and manners, the settlement, knocking out, the cut with receipts, the
chassis blessings but Up the Sleeve, Regrowth, Sign Here, the rails' Bailiffs, the check and the carried line. Promises
23, 25, 26, 27, 28, 43, 44, 45, 46 and 51's built half are shown. 7.1 plays on the fixture as the page has it.

## Open

1. Up the Sleeve does nothing until core can lower a card's cost (ask `T4-cost-less`).
2. The codex arm: its Bailiff's line and toll wait on `T3-judge-line`. Its Call rule waits on tuning numbers (item 7).
3. `featsInput`'s list (item 1) is the integrator's to change.
