# T4 r2 p0 unit-6-dare: the dare, judged at the next door

The lane is `yard-trunk-lanes/harness` (branch `yard/beast/T4`). Every path below is from that folder's root. I wrote
only the unit's four paths. Nothing is committed.

| Path | What it is now |
|---|---|
| `yard/games/beast/mechanics/dare/judge.ts` | `judge` and `judgeAll`, pure. The first mark at a dare's `from` place or after it judges it: a door of at least its bet wins, a smaller door or a burst loses, no such mark leaves it open. |
| `yard/games/beast/mechanics/dare/index.ts` | The module, every member the architect named, built. |
| `yard/games/beast/test/helpers/dare-fixture.ts` | The scaffold's pack under a stub `cage` (`atZero: "stays"`) that keeps the turn's marks as the cage does (mark first, then `defeatEnemies`), shuts a door mid-turn with its own Slam the Door and A Hundred Days, holds and bursts at the turn's end. `KINDS`' dare cards, Slam, A Hundred Days, Steel Bars and Duck. A five-thing case. It does not import the pack. |
| `yard/games/beast/test/dare.test.ts` | 34 tests, all passing (0.6 s). |

## What the module does

- **The bet.** `cardOp` `bet` opens a dare with `from` = the marks so far. Its forfeit is the tuning's, plus the step
  for each dare still open. A dare a door has already judged this turn is not open (section 6: "each dare open").
- **Judging.** The turn's end judges by `turnMarks`. A won dare pays prize money (`gainGold`, twice under Double or
  Nothing). A lost one books its forfeit for the next turn's start. `cleared` (most 1) judges the same way as the room
  clears, so a slammed door that takes the room's last thing judges every dare before the fight ends (G3, LN248). As the
  room clears, a dare no door judged is lost too: no door shuts again in that fight, and nothing forgives a forfeit. In
  play this never happens, because the clearing door's mark comes after every bet.
- **A door in the middle of a turn** judges at once on the screen ("Dare met: it pays 10 prize money as the turn ends").
  It pays or bills at the turn's end, or at the clear if that comes first. The dare has no member that runs as the cage
  shuts a door.
- **Forfeits.** `turnStart` sets every open dare's `from` to 0, then lands the forfeits due through `dealHit` with no
  attacker. The Stunt Mat takes the first each fight. `run.close` owes what is booked and not landed, and owes every open
  dare on a loss (LN229). On a win, any dare still open is judged by the marks before the case pays. In play, the clear's
  say has already judged them all.
- **`value`**: a met dare is worth its pay × `GOLD_WORTH` (the leaf's `optionalGold`) × `runWorth`. A lost dare and every
  forfeit booked cost the forfeit. An open dare costs its forfeit, half off when the cage holds as many as its bet. The
  Stunt Mat takes the first bill. At a won leaf every unmet dare is lost and the Mat belongs to the next fight.
- **`counts`**: one count, `dares`, the open dares, which belongs to no core mechanic. Claims: a card raises it, the turn
  lowers it, and taken away it `costs` at `turn-start`. All three are shown by test.
- **`check`**: a dare card is any card in the cage's group `dare` or any card with a dare operation. At each face it
  needs exactly one bet on a whole number of 1 or more, `exhaust`, and the cage's `dared`. The tuning is checked too.
- **Words.** The bet's clause is "dare: the next door shuts on two or more, for 10 prize money, or lose 7 health, 3 more
  for each dare open". Last to Leave comes to about 30 words, under the card budget. The rules have one entry each. Tell
  and narrate keep v0.5's lessons: prize money, the money told once by the chassis's line, and every forfeit naming
  health. The run line says nothing during a fight (T4-owed-line). Each word passed `belongs.py`, `entries.py` and
  `titles.py` check.
- `writes: [DARE]`, `scales` none, `cardText` null, no `canPlay`.

## Promises and breaks

- **promise 19**: all nine fights of 20.2 and LN248 run on the stub cage:
  1. a shut door;
  2. a held door;
  3. a burst, whose forfeit is the next turn's first act;
  4. met as the room clears;
  5. missed as it clears, whose forfeit is the next fight's first act;
  6. Slam the Door on three, then the turn's door of one;
  7. a dare taken after a Slam, then lost to the turn's door of one;
  8. A Hundred Days' cell of one, then the turn's door of two;
  9. a Slam that clears the room, one dare met and one owed, paid before the case pays, with no turn end.

  The LN249 cases are in the test too: Slam on an empty cage and on short bars judges nothing, and a dare stays open over
  three empty turns. A separate test shows the say judging inside the card's own play, before `encounterEnded`.
- **promise 20**: three dares in a turn come out at 7, 10 and 13, all open, and none is refused. A deck with one Last to
  Leave takes one bet in ten turns. A dare met mid-turn does not raise the next dare's forfeit.
- **promise 21**: the stub cage's state is unchanged after every dare member, over a fight that wins, loses to the Mat,
  loses and lands, and is cleared by a Slam with one dare open, then the next fight's debt.
- **Breaks, each run on a planted copy and caught:**
  - a forfeit forgiven at the win (19);
  - a dare judged by a door shut before it (19, fight 7);
  - a dare deaf to mid-turn doors (19, fight 6);
  - G3 as round 4 left it, with no say and a close that owes (19, fight 9);
  - v0.5's next-turn rule (19, fight 1);
  - a dare card not used up (20 and `dare.check`);
  - a bar taken off the cage (the watcher in 21, and the engine's own L62 error);
  - a dare card with no bet (`dare.check` and `contractFaults`' `mechanic.dare.bet`).

## The gate: one fault the harness must mend (ask `T4-cleared-stays`, filed)

`mechanic.contract`'s probe fells a room by setting health to 0 and calling `settle`. Under `atZero: "stays"`, `settle`
removes no one, so the room never clears and the say is never called. The probe then reports "a cleared room was held
open 4 times". I ran the real check on the fixture: it fails `mechanic.cleared` with the dare as written. It passes,
probe walks included, with `cleared` taken out. A test in `dare.test.ts` holds that pass. The real pair will fail the
same way at the join.

I kept `cleared`, because the brief says to work to the contract as written, and only the say meets promise 19's
"before the fight closes" strictly. **The change the integrator can make, if the ask is not answered by the join:**
delete the `cleared:` line in `mechanics/dare/index.ts`. `run.close` then judges the same dares by the same marks,
before the case pays. The test "promise 19 holds with the clear's say taken out" shows the nine fights still pass. Only
the narration order changes: the dare's lines then follow "encounter ended". Docs (unit 10) and plan promise 19 would say
"as the fight closes, before the case pays".

## Kept from round 1, and why

v0.5's words and lessons (prize money, the chassis's line for the money, the stakes on the card, health named on every
forfeit), the Stunt Mat and Double or Nothing rules, `dealHit` with no attacker for a forfeit, the debt moved into the
next fight at `init`, and the fixture's helpers (`turn`, `withHand`, `nextFight`, `byBlock`). The judging, the used-up
dare card, the fixture's defining module and every test were rebuilt for the cage (synthesis 6, 13.2; LN248, LN249).

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Keep `cleared`, and file `T4-cleared-stays` | Drop it now so `mechanic.contract` passes | The brief: work to the contract as written. Only the say meets "before the fight closes" strictly. `run.close` makes dropping it a one-line change with no change in behaviour (tested) | Delete `cleared` in `dare/index.ts` |
| A dare met or lost by a mid-turn door is paid or billed at the turn's end or the clear | Settle it at the door | No dare member runs as the cage shuts a door; only the clear's say runs mid-turn. The screen shows it met or lost | A core path that lets the cage tell the risk module a door, with an ask |
| The forfeit step counts only dares no mark has judged | Count every dare not yet settled | Section 6: "each dare open when another is taken"; a met dare is not open | `openNow` → `d.open.length` in `cardOp.apply` |
| At a clear, a dare no door judged is lost and owed | Forgive it or leave it open | It cannot happen in play (the clearing door's mark follows every bet); section 6: nothing forgives a forfeit | `settle`'s `clearing` branch |
| The bet's clause names the step ("3 more for each dare open") | The stub's shorter clause | v0.5's lesson: the stakes on the card before it is played; about 30 words, under `cards.words` | `betText` |
| `value`'s "near" counts things at 0 on the board, which are in the cage under `atZero: "stays"` | Read the cage's own list | The dare reads no cage state but its marks (`turnMarks`, L62) | `dareValue` |
| A dare card needs `dared` and exactly one bet at each face (`dare.check` codes `dared`, `bet`) | Bet only | 13.3: Crowd Pleaser counts dares from `dared`; two bets would take two dares from one card | `cardFaults` |
| The run line says nothing during a fight | Say the run's debt everywhere (v0.5) | The debt moves into the fight at `init` and lands on turn 1 (ask T4-owed-line) | `run.carried` |

## Late notes

109 rows, LN6 to LN256, as at my last read. None came while I worked.

- **Taken here:** LN12, LN14, LN20, LN38, LN124, LN154, LN172, LN179, LN180, LN186, LN187, LN229, LN232, LN248 and
  LN249, each as the result says.
- **Not mine:** the rest. They belong to other stages or units, or are rules of the cage the dare only reads.

## Done

- `judge.ts` and `index.ts` built to the architect's members.
- The fixture and 34 tests written. They pass in 0.6 s, and `tsc -p games/beast` gives no error in my files.
- The dare's words checked against the research lists.
- The real `mechanic.contract` check run on the fixture.
- One ask filed, `T4-cleared-stays`, to the harness.

## Open, worst first

1. `mechanic.contract` will fail at the join on `mechanic.cleared` until `T4-cleared-stays` is answered, or until the
   integrator takes `cleared` out (above).
2. The dare is not simulated (16.8). `NEAR_OFF` and `GOLD_WORTH` are draft weights, read by no measure.
