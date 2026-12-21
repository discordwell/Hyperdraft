# T5 r7 p1: player-model-d (a model player with the engine's tools, playing to win)

Two whole runs on Hard through `pnpm play:session`, session arm and the other forks' default arms, on the lane's
build. Both won. Run 1 took what wins: spin, a 720 each fight. Run 2 took no spin card at all, to read whether
another kind wins (LN568, LN576). Each run's log, a checked `report.json` and a summary are in this seat's scratch
folder (`run1/`, `run2/`). Notes: `run/notes/T5-r7p1-player-model-d.md`.

The build I played is before LN669's fix round: the starter is five Ollies, four Braces, a Boneless and Hard's
Pebble (no trick card, LN661), and a landing has no per-trick or per-kind additions (LN665, LN666).

## The two runs

| | Run 1: spin | Run 2: no spin card |
|---|---|---|
| Seed | dev index 37 (1000262) | dev index 38 (1000269) |
| Result | won, 66/66 | won, 17/70 |
| Lowest health | 51 (Act 1 boss) | 11 (Act 2, Teeming, Grown) |
| Fights | 18, health lost 21 in all, 2 after Act 1 | 19, health lost 230 in all, 161 after Act 1 |
| Bosses | Pay Wagon turn 2, Suet turn 1, Lord Alabaster turn 2 | Pay Wagon turn 8, Suet turn 7, Lord Alabaster turn 8 |
| Hard fights | Walking Cathedral t3, Huntsman t1 (328 on 120), Oathless t2 (577 on 110) | Unbending t4, Huntsman t6, Teeming, Grown t4 |
| Damage a landing | 100 to 850 once a 720 was on | 12 to 37 |
| Turn ends | 33 landings, 4 rides, 10 of the landings 720s | 79 landings, 7 rides |
| Blessings | Blood In (Act 1, paid by a 720), Again (Act 3, unpaid) | none |

## What my play found

1. **Spin is a cruise from one card on (worst 3; LN296, LN558, LN572, LN601, LN575).** Bell-Metal Bearings
   plus the 540 fixed to cost 1 is five spins for one energy: three Crawlers fell on turn 1 for one energy (run 1,
   line 110). After Act 1 the whole run cost 2 health. The last boss and his Bailiff took 850 from
   one landing (line 207). The job agrees: the reference player wins 200 of 200 runs in every arm of every fork, and
   the starter with one 540 and no card after wins 199 of 200.
2. **The bosses do not scale and do not threaten a spin deck (worst 3; LN74, LN601).** Pay Wagon 120, Suet 120,
   Lord Alabaster 125. Suet and Lord Alabaster died before they acted twice. Against the no-spin deck the same
   bosses took 6 to 8 turns and nearly won. The game is tuned between the two decks and fits neither.
3. **Non-spin kinds have no way to stack damage (worst 3; LN568, LN576, LN513, LN521, LN604).** In the session
   arm only spin multiplies. Run 2's flips, Hands and grinds paid points, Block and Grip, and its
   readers paid single figures (Hold Tight +8 with two Hands and a Grip, Trench Wheels +3 a paid ride). It won on
   Hard, so it is viable, but the gap to spin is 10 to 30 times a landing. Four Under (four flips) keeps a bar that
   is worth nothing to keep without spin.
4. **Blood In's price is skipped on a winning landing (defect, worst 2).** `mechanics/line/landing.ts` `deal()`
   calls `loseHp` after the hits, and core `loseHp` returns once the encounter has an outcome. Run 1: the Licensed's
   first landing cost 1 (line 138); the landings that won at lines 110, 121, 127 and 148 cost nothing. A deck that
   wins in one landing gets a third more damage free. The fixer needs a regression test that a fight-ending landing
   with Blood In awake costs 1 health.
5. **Fork god-tricks' `oneshot` arm is words only (defect, worst 2).** `line/words.ts` gives its rules ("Dead Hang:
   land four Hands or more. Your next ride takes no closing-in hit."), but `bar.ts` `rideTrickOf` returns null for
   any arm but `lead`, and nothing else reads `godTricks`. The job's oneshot and off chunks read the same to two
   places (turn ends 7274 of 8277, covers 0, strict-grind 98). The fork cannot close on its measure until the arm is
   built.
6. **The gods' price is no price for a deck in order (worst 2; LN560, LN561, LN565, LN625).** Run 1 took Blood In at
   the Rest before Act 1's boss; the 720 that killed the boss paid it (line 104), and the blessing woke. Its cost
   came to nothing (item 4). Again, taken at Act 3's last Rest, sent a Bailiff the boss landing killed, and the
   unpaid debt took 4 most health after the run was won (line 207). In run 2, with no lead kind able to make an Act 2
   4x4, every offer was a plain refuse. So the offer is solved both ways: free for the spin deck, a trap for the
   others.
7. **The part pool runs out (worst 2; LN340, LN603, LN662).** The pool holds 14 parts. By Act 3's stash 7a run 1
   held 13, and the stash offered one part, Organ Trucks, shown at every stash and both shops before. Boss part
   offers gave a non-spin deck Bell-Metal Bearings and The Dark God's Wheels, both useless to it.
8. **The rare pool is four cards (worst 2; LN332, LN542).** Scab Over, Handplant, 900 and Triple Flip. Every boss
   card offer and the Act 2 shop's rares were three of those four.
9. **Smaller ones (worst 1).** Varial and Body Varial read the same at base (1, +5, a spin and a flip), as do
   Casper and Nosebone. An ordinary Act 3 fight deals "The Bailiffs", three of Act 1's size, saying "We're here
   about what you owe." while she owes nothing (run 1 line 176, run 2 line 321). The Levy's "(whatever your Block
   doesn't stop, you lose in coin)" takes the coin and the same health (run 2 line 39: "Sergeant loots 7 coin.
   Sergeant hits for 7 and you take 7."). "Incoming: 10, 8 after Block" counts the closing-in hit on a turn she
   lands (run 1 line 3; I took 6). Long Way Round reads its rides when played, so on a line's first turn it adds 4
   whatever the line rides after; its words read as a count at landing (run 2 line 153). Map row 9 is three or four
   Rests with one way on each.

## Mechanic actions and how often

- Land: 33 (run 1) and 79 (run 2). Ride on: 4 and 7. End turn with nothing in the line: 0.
- 720: 10 landings in run 1, every one from turn 3 of Act 1's hard fight on. None in run 2.
- Signature line: most of run 1's 720s (a fifth to three fifths more); twice in run 2 with flips leading.
- Dead Hang: once (run 2 line 334), 2 hanging, paid none on the winning landing. Four Under: offered on the Ride on
  button in run 2 whenever four flips led; I took no ride under it. Last Rail: never.
- Grip: run 2 held up to 11 at Act 3's boss; a Hands spot cut the closing-in hit to 0 with 2 Grip (Act 1 boss).
- Feats: one Ultimate let a debt go (the Carver's, by a 720). The Groove counter never showed (it shows within three
  symbols of a feat).

## Surprises, quoted

- "Land on The Carver's Bailiff: 23 × 5.33 = 122, a 720. Signature line, two fifths more: 171. Fells The Carver's
  Bailiff and The Pay Wagon. The Carver lets one go." The Act 1 boss fight ended on turn 2.
- "Land on Lord Alabaster: 51 × 8 + 6 = 414, a 720. ... × 1.1 for the blessings: 850." Nine spins at a bowl.
- "The Kick's Bailiff takes 4 of your most health for the debt you left unpaid." then "The run is won." The price
  of an Act 3 debt lands after the run ends.
- "Ride on: you take nothing." on a turn the Wright would mend a Wright at full health: riding was free and dodged
  the mend (run 1 line 55).
- The shop closed itself after a removal left 35 coin (run 1 line 73); core does this when nothing else is
  affordable, so it is by design.

## Turns with one plain choice

Run 1 from Act 2 on: almost every turn. With 540+ or an Inverted 540 in hand and any other spin card, the play was
"play them and land". Rides were free whenever Block covered the hit (lines 55, 169, 201), so a ride was no choice
there either. Run 2 had real choices every turn: which foe to land on for carry-through, when to ride round a boss's
Block, and Block against damage.

## Rules I read twice

- Whose feat pays whose god in the session arm ("the god's own kind leads it"), against Velvet's "They only let you
  off if you show them something good, like a seven-twenty", which is true only for the Carver.
- Whether Grip stops the damage or only the wipe-out (it stops the wipe-out; the damage still lands).
- Long Way Round's count (item 9).
- Whether foe Block stays: it stays through her next turn and falls at the foe's next turn, so a ride steps round it.

## The forks

The job's whole runs cannot tell any two arms apart: every arm wins 200 of 200, the 720 is in every run, and the
level's starter still dies in Act 3 in 73 of 100 runs (LN640's test fails). So I read each fork from play and from
the readings that do move.

| Fork | Arm my play favours | Why |
|---|---|---|
| bargain (open for the owner, LN636) | none chosen; session played | Session's debt is free for a 720 deck (items 4, 6) and a plain refuse for other decks. I did not play codex; model-a and model-b report 11 of its 12 blessings do nothing, so codex cannot be read yet. |
| god-tricks | lead | The only built arm that does anything. Dead Hang worked in play, and Four Under was offered on the Ride on button. `oneshot` is unbuilt (item 5), so "take oneshot if a waiter does not pay" cannot be applied. LN644's flat price held in my one Dead Hang (Grip covered the ride, the winning landing paid nothing). |
| signature | none until the acts are levelled | Splash beats strict by 13.5 ± 3.2 points and ties the mix (+0.75 ± 2.1) under `three`; `two` reads the same. By the direction, no arm leads both, so the step rises; but every family wins 86% or more, so level first. In play it multiplied a 720 that already overkilled. |
| spin-on | tricks | The lone 540 carries under both (199 and 196 of 200). Under `tricks` my plain cards stayed small beside the 720, which LN297 asks. The 540 is A3's to mend, as the direction says. |

## Routes each arm leaves, and what each needs

- Spin: needs one three-spin card (540 or Inverted 540 fixed) and Bell-Metal Bearings or a second spin card. Comes
  together by Act 1's last fights. Then it cruises.
- Flips with a little Hands and grind: needs Triple Flip, Laser Flips, Pressure Flips and Block parts. Wins on Hard
  with every boss a close fight. It never comes together into anything more; nothing multiplies.
- Hands, Dead Hang: offers in run 2 held one pure Hands card in Act 1. It needs Hang On, Hold Tight and Handplant
  together, and pays Grip and Hold Tight's points, not damage.
- The gods' road (eight blessings, secret ending): not reachable; Act 4 is not in whole runs (ask T2-fourth-act).

## Carried from the last result, and dropped

T5 r4 was a fix round for `fights.every-fight-ends`: the Pay Wagon pays 13 of its own health for each Trooper it
calls. It carries: in run 2 the wagon called a Trooper and paid for it (line 106: "The Pay Wagon pays 13 of its own health
for the one it called."), and the fight ended on turn 8. Nothing of it was dropped.

## Done, and open

Done: two whole runs on Hard, both reports checked, the job's fork chunks read against play, two code defects traced
to their lines (items 4 and 5).

Open, for the fixer and the stage:
- The cruise, the boss scale and the non-spin damage gap (items 1 to 3) are one tuning question: level the acts on a
  deck that is not spin, then give each kind a way to multiply (LN665 and LN666 are the owner's way, due in this
  stage's fix round by LN669).
- Blood In's skipped price and the unbuilt `oneshot` arm need fixes with regression tests.
- The part and rare pools (items 7, 8) are A3's to widen.
- I played no codex run and no placed endgame player.
