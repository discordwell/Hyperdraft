# T5 r5 p1: player-model-d

The seat: a model player with the engine's tools, playing to win, on Hard. I read the job first
(`run/jobs/T5/r5/p0/*.json`, 25 chunks, all done), then played three whole runs of the act through
`pnpm play:session` on the lane's build (branch `yard/beast/T5`): two as decided, and one under the fork arm
`left:cornered-quarter` on the same seed with the same picks and the same lines, so the arm's cost reads by
fight. Notes: `run/notes/T5-r5p1-player-model-d.md`. Logs, summaries and the count tool are in the seat's scratch
folder, `yard-trunk-lanes/beast/scratch/T5/r5/p1/player-model-d/` (`run1`, `run2`, `run3`, `tools/count.py`).

**What I kept from round 4, and why.** Round 4 played beast v0.5's pen (the tally, the pot, the held room). The
pen is gone (LN186, LN187), so none of round 4's readings or my round 1 fork leans carry. I kept the method:
seeds by seat from the dev pool, a run under a fork arm, and a count of actions from the log.

## What was played

| Run | Seed (dev index) | Arm | Nan's trophy | Result | Health at the end | Fights |
|---|---|---|---|---|---|---|
| run1 | 1037803 (5400) | as decided | Party Popper | won | 28 of 70 | 8, 2 Hard |
| run2 | 1037803 (5400) | `left:cornered-quarter` | Party Popper | won | 16 of 70 | 8, 2 Hard |
| run3 | 1037810 (5401) | as decided | The Biscuit Tin | won | 24 of 70 | 9, 1 Hard |

Health lost by fight, run1 / run2 (same cards, same choices, same lines):

| Fight | run1 | run2 | Why they differ |
|---|---|---|---|
| The Drain | 17 | 15 | run1 holds a 6-health error of mine (see the first finding) |
| The Coat Rack | 4 | 5 | a chair at 6 of 8 Cornered |
| Two Chairs | 5 | 6 | a chair at 5 of 8 Cornered |
| The Night Shift's Lockers | 2 | 2 | |
| The Hall Monitor (Hard) | 24 | 32 | 28 and 34 of 38 at two turn ends: Cornered twice |
| Side by Side (Hard) | 13 | 14 | a rat at 13 of 19 |
| Cell Nine | 6 | 6 | |
| The Counting Man | 13 | 16 | 71 of 75 at one turn end |

run3: The Drain 6, The Tenant 0, Two Chairs 8 (6 of it a lost turn, second finding), Lockers 12, The Hall
Monitor 23, The Prize Cupboard 0, The Room With No Door 0, Cell Nine 3 (all three caged on turn 1), the boss 15.

## Mechanic actions used

| Action | run1 | run2 | run3 |
|---|---|---|---|
| Surprise! | 24 | 24 | 21 |
| Put Up Bars | 23 | 23 | 21 |
| Duck (Block and calm) | 16 | 17 | 15 |
| End turn: shut the door | 14 | 14 | 13 |
| Hello, Everybody! | 10 | 9 | 12 |
| End turn with the cage empty | 7 | 7 | 10 |
| Jump Scare / Double Take | 5 / 3 | 5 / 3 | 4 / 0 |
| Lean In Hard / Lean on It / Steel Bars | 4 / 5 / 0 | 4 / 5 / 0 | 6 / 0 / 5 |
| End turn: hold the door | 3 (4, 4, 2 health) | 3 (4, 4, 2) | 1 (3, under Spare Key) |
| Wall of Sound / Scaffolding / Last to Leave | 2 / 2 / 2 | 2 / 2 / 2 | 0 |
| Slam the Door / Crowd Barrier / Encore / Wait For It | 0 | 0 | 4 / 4 / 4 / 2 |
| End turn: the cage bursts | 1 (not chosen: first finding) | 0 | 0 |

- Every held door bought a cell of two or three that ended a fight a turn sooner. Each was a real choice:
  4 health for a two-cell against a turn of hits.
- Duck was played 48 times in 25 fights. Every overshoot was calmed by it or held at the door; no fight came near
  a lock.
- Dares: Last to Leave twice a run in run1 and run2, won once each (+10), lost once each on the boss (free:
  fourth finding).
- Hype (run3 only): The Biscuit Tin's 3 and Wait For It's 2, read only by Crowd Barrier (bars 12 to 16). The
  Unboxing came at row 10 and was never drawn in time.

## Each time the game surprised me

- run1 line 12: I typed `End turn: shut the door on one` with the bars 2 short, and the log reads
  `End turn: the cage bursts (1 gets out)`: "Hall Moth mends 4, to 4. Hall Moth has Cornered +2." (finding 1).
- run3 line 36: `End turn: shut the door on one` on an empty cage was taken as `End turn`: the turn passed with
  nothing played and "Night Guard hits for 6 and you take 6." (finding 1).
- run1 line 12, then turn 4: "Hall Moth has Cornered +2.", then "Hall Moth has Cornered +3." with no second
  escape. The chip number is the extra hit sized from each intent, and the cage line says "It got out once."
- run2 line 96: "Rat Swarm 2's Cornered ends." while it still held its Cornered count; the next intent read
  "Swarm 4x3 (counts its Cornered +1 by then)" (finding 5).
- run1 line 145: "Dare lost as the room clears: a forfeit of 7 health is owed at the next fight." and then
  "The run is won." (finding 4).
- run1 line 85: "A Thousand Eyes, loose ahead: you walked past A Thousand Eyes, and what was in it climbs the
  stairs ahead of you to the front gate." Nothing came to the boss (open ask `T5-walked-hard`).
- "You lose 4 nerve. / You hold the door, and lose 4 health." on every held door (open ask `T4-hero-lost`).
- "Incoming: 19, 14 after Block" with a hold that cost 2 and let no hit through (open ask `T4-incoming-hold`).
- run2: "It got out once." and "half again as hard" of things that never got out, under the `left` arm
  (finding 6, the arm only).

## Turns where one choice was plainly the only one

- A hand with no Fright in it (run3 Two Chairs turn 2: two Put Up Bars, Steel Bars, Lean In Hard, Duck; run3
  Lockers turn 1: Crowd Barrier, two Put Up Bars, Lean In Hard, Slam the Door on an empty cage for its noise):
  play every card and end the turn.
- A lone thing one card from its nerve with bars up (run1 Lockers turn 2, Hall Monitor turn 5, run3 Prize
  Cupboard turn 2): the loud card, then shut.
- Row 11 of both maps: three or four Rest stops, all one room. A chooser with one choice.
- Each Rest before a fight at under half health: heal, never read.

## Rules I read twice

- Panic counts on the target's own overshoot too. In run1 at The Drain turn 3 I put up 6 bars for a moth one
  short of its nerve and played Surprise!: 6 of Fright for 2 of room, so it pushed 8. Duck then calms it; I ended
  the turn first.
- The cell takes every bar, so bars played before a shut are gone and bars played after Slam the Door stand
  (run3 Hall Monitor turn 2: two Put Up Bars after the slam stood for the next cage).
- Earplugs: the noise of a card no longer lands on what is in the cage, but the card that brings a thing in
  still lands its own overshoot. Double Take's doubling is the card's act, so it panics.
- The big noise counts only cards of Loud 3 or more as they land; Hello, Everybody! is one, so Wall of Sound after
  Hello and Jump Scare put up 27 bars (run1 Hall Monitor turn 3).

## The forks, from my play

My runs played every fork's as-decided arm, and run2 played `left:cornered-quarter`. Where my play does not reach
a fork, the lean is the job's numbers and says so. Each lean is the arm, the turns that show it, and the routes it
leaves.

1. **door-price: two a bar (as decided).** Every held door was a priced choice that a strong player takes
   (run1 Coat Rack turn 1, Two Chairs turn 2, Lockers turn 1; run3 Cell Nine turn 1 at 1 a bar under Spare Key).
   At one a bar Spare Key is a dead trophy and the careless player clears 20 acts of 40 against 2. No held door
   leaves the burst and Duck as the only answers (the careless player bursts 1.3 times a fight) and takes away a
   decision a turn; its 0 against 2 careless acts is under the noise. Routes: none changes.
2. **cell-bars: every bar (as decided).** Excess bars went with every cell (46 against 13, 33 against 23).
   Scaffolding is the "needed" rule as a card I took and arranged; under "needed" it and The Old Padlock do
   nothing. Job: careless 2 against 16 acts, reference 17 against 28.
3. **hype-rule: named (as decided).** In run3 The Biscuit Tin gave Hype 3 from turn 1. Under "aimed" every
   Surprise! would be 8 and Jump Scare 15 from a trophy that keeps no place, which is LN139's complaint. Job: the
   Show 5 against 2 acts, its makers 0 under both.
4. **push: a third (as decided).** Bars were the limit in fights 1 to 4 of every run; at half the boss pushes about
   37 and every plain fight's two-cell costs a held door. Job: half clears 0 acts with every deck.
5. **left: nothing (as decided).** run2 is the evidence: the quarter arm cost 18 health over the act with the same
   cards and lines, 8 of it at the Hall Monitor, whose 38 of nerve takes three turns of Fright. Hello, Everybody!
   alone puts a hall moth at half its nerve, so the arm also taxes the room's ordinary noise. My theory for the
   job's reading (the reference player clears 17 acts of 40 under "nothing" and 0 under every other arm): the
   reference's 40 acts end with 3.2 health left on average, a loss counted as 0, so its wins are narrow, and 15 to
   20 health more of hits an act turns each of them into a loss. No arm makes the slow player's cost rise with turns (every slope is negative), so the arm taxes the
   build-up a big thing needs and not the wait.
6. **draw-back: put back (as decided), on the job's numbers.** I took no Read Me the Rules (offered once, row 9).
   Job: draw3 clears 0 against the Show's 5 put back, and 4 against 9 free.
7. **gate: no arm meets its floor.** No route clears three acts in ten under any arm (the Show 5, 6, 8 of 40, the
   Volume 0, 1, 0). My runs reach only Act 1's boss, who counts 1 a move: he cost 13, 15 and 16 health in 4 turns
   each. I lean to keeping it open as a named variant until a route clears 12 acts of 40 (finding 3).

## The job's readings, as my play reads them

- **Routes (gate, push, LN250, LN252).** The real modules clear far fewer acts than the synthesis's simulation
  said: the Show 5 and the Volume 0 of 40 at Act 2 here, against 17 (24) and 16 (14) in section 16. In run3 Hype
  only became bars (Crowd Barrier); Fright was the deck's limit all run. Encore was the strongest found card I
  held: Loud 3 that replaces itself, and twice the card it drew won the turn (run3 Cell Nine turn 1, boss turn 1).
- **Strength.** The work table reads 0% damage and 0% effort for every bars and Block card (Put Up Bars, Steel
  Bars, Wall of Sound), so it cannot see a far-stronger bars card. Wall of Sound after Hello is 18 bars and after
  Hello and Jump Scare 27; the slot reading has it at +0.3, near the median.
- **The census and growth players never enter a Hard fight.** `run/lab/boss.md`: "no run reached A Thousand
  Eyes, The Hall Monitor, Side by Side", so each elite is read in the lab only. In my play the Hall Monitor was
  the act's most costly fight (24, 23, 32 health), more than the boss. Its cause is the open ask `T5-relic-value`
  (the run policy values trophies at 0, so a Hard room's pay reads as nothing).
- **Duds.** Double Dare's bet asks a cell of three in rooms of one to three things, and its Hype needs a reader:
  it pays nothing in Act 1 for both reasons. Rattle the Bars spends the bars the same turn's cage needs.
- **Safe wait (LN179, LN180, LN254).** I found no safe wait. Every turn I did not cage, the room hit me (run3
  Lockers turn 1: 12 health for a turn of bars). The price is steady in a room and rises only at the boss.

## Findings for the fixer

1. **A typed shut is read as press whatever press does.** `mechanics/cage/index.ts` `endTurn.read` maps any text
   that starts with "shut", "the door shuts" or "the cage bursts" to `press`. `press` bursts a short cage and ends
   the turn on an empty one. So `End turn: shut the door on one` burst the cage (run1 line 12: 6 health and
   Cornered) and passed a turn with nothing played (run3 line 36: 6 health). Exact names already match before
   `read` runs (protocol `parseCommand`), so `read` needs to stop mapping words that name an outcome; a typed
   "shut" when press does not shut is refused. The regression test types `End turn: shut the door on one` with
   the bars short and with the cage empty, and expects a refusal.
2. **The Hall Monitor costs a third of the hero's health and the harness never fights it.** It took 23 to 24 health
   as decided, more than the boss, and pays +2 prize money (two cells of one) beside plain fights' +3 to +9;
   its pay is the trophy and the card. Its reading waits on `T5-relic-value`.
3. **No route carries Act 2** (job: the Show 5, the Volume 0 of 40; LN250, LN252, LN201's T1). Building toward the
   core mechanic does not yet beat plain decks by enough to pass the act's gate.
4. **The last fight's dare is free.** A dare lost as the run's last room clears is "owed at the next fight", which
   never comes (run1 and run2: Last to Leave's 10 bars on the boss for nothing).
5. **"Cornered ends" while it has not.** `corneredStacks` rounds a small hit down to 0 and the text says it ended
   (run2 line 96). As decided, any hit of 1 does the same.
6. **Under `left:cornered`, the words are wrong** (the arm only): the status note is built from `CAGE_TUNING`
   ("half again") and the cage line says "It got out once" of a thing that never got out.

Filed: `T5-target-slot` to the harness. The action list names a target by its slot ("Night Guard 3"), while the
enemy line and the cage lines name it with no number. My mistyped "Night Guard 1" was refused, and finding 1
then cost the turn.

## Late notes (as the file stood at my last read: LN6 to LN256)

Taken: LN37 (each reading has a theory, as above), LN41 and LN42 (the route reading against plain decks is the
job's, and finding 3 carries it), LN154 (no lock met; Duck and the held door answered every overshoot), LN172 and
LN174 (the counts I could not explain are named: Cornered's number), LN175 (Hype read as built), LN179 and LN180
(no safe wait found, and what the slow line costs), LN250 to LN255 (read above: Encore and the draw, the
bar and crowd families, Take Cover and A Hundred Days never offered to me in 15 reward screens and 2 shops, the steady price, the kept
starter cards never dead (Put Up Bars played 21 to 23 times a run, Hello 9 to 12); on Hard the remover's real
limit is Buffering, which never leaves), LN171 and LN173
(the tally and the pot are gone from the fight; Hype took the pot's place as more bars in run3).
Not mine: every other row, each placed at another stage (T1, T2, T3, T4, T6, T7, A1, A2, A3, G4, G5, W1, the
harness) or a direction of the run (LN186, LN187).

## Done and open

Done: three whole runs (all won), one under a fork arm paired by seed; a lean for each fork with the turns that
show it; six findings; one ask filed.
Open: finding 1 (the fixer's), findings 2 and 3 (tuning, waiting on `T5-relic-value` and the route work), the
gate fork with no arm meeting its floor. I did not run the stage's gate; the closing seat runs it.
