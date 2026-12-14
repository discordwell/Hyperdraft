# T5 r1 p1: player-model-c (a model player with the engine's tools, playing to win)

Two whole runs on Hard through `pnpm play:session`, built arms, dev seeds. Logs, screens and checked `report.json`
files are in this seat's scratch folder (`scratch/T5/r1/p1/player-model-c/run1`, `run2`).

| Run | Seed | Plan | Result |
|---|---|---|---|
| 1 | 7 | Play to win; took what each offer gave | **Won** at 54/70. Every boss fell on turn 2 or 3 to a 720 |
| 2 | 23 | Probe of LN347: no spin card taken on purpose (one 540 came in by a mis-sent `1`, line 138; no second spin card, so no 720) | **Lost** to Lord Alabaster on turn 6, him at 127/240 |

## What the play says

1. **The 720 route, once two spin cards are in the deck, ends every boss on turn 2 or 3.** Run 1: the Pay Wagon
   (120) for 140 on turn 2 (line 78), the Cook (200) for 217 on turn 2 (line 166), the Oathless (150, Act 3 hard) for
   378 on turn 2 (line 212), Lord Alabaster (240) for 397 on turn 3 (line 242). The pattern each time: play a 540,
   ride it through a turn the Hold or Block covers, then any second spin card next turn. A ridden 540 keeps two half
   turns, so 540 + any spin = 5 or more half turns; past four, each half turn adds half again with no cap
   (1080 = x5, 1620 = x6.5), and rattle multiplies on top. LN74 calls a first-turn kill rare and welcome; here it was
   4 of 4 boss and Act 3 elite fights.
2. **Plain fights with several foes decide the run, not the bosses.** Run 1 fell to 6/70 in Act 2 to Greedyguts
   (46 health, bite 10 and mend 6, grab): the Larder took 25, the Long Trench and Field Kitchen 15 more. Run 2 lost 22
   to the same Larder and 36 of 43 to "A Long Way for a Bag" (three 30-health Footsore Troopers hitting 10 each, with
   nothing in the deck to slow them), which left it too thin for the last boss.
3. **Without a 720 a strong deck still beats two bosses and dies at the third (LN347).** Run 2's grind line
   (Boardslide x5, 50-50 x2, Pop Out from line 229, Pressure Flip x2, Scout x2) beat the Pay Wagon in 9 turns and the
   Cook in 9. Its best landing was 109 (line 399). Its damage grows by addition (Pop Out +6 a grind); the 720's grows
   by multiplication. The parties also shut it: the Attendants rope grinds (lines 241, 297, 404), the Huntsman's net
   caps a riding line at 25, heaves and polish strip a riding line's last tricks.
4. **For a 720 deck the gods' gifts are free.** Run 1 opened four debts and a 720 let each go within one fight:
   Grip (boss, line 78), a foe's bare debt (line 116), Luck (line 198), Speed (line 212). Then Cracked Deck and two
   Owe It counted three gifts held on every trick. For a deck without spin every Bailiff is certain, so a gift is a
   fight with a Bailiff plus Winded turns; run 2 took one (Speed, with Bailiff's Receipt) and it paid once: 4 energy
   on a came-through turn landed 102 (line 343); its Bailiff died on the last boss's first turn (line 386).
5. **Why the weighing refuses nearly every gift (LN373), from play:** most offers stand at the row-9 Rest just
   before the boss (seed 7's Act 2 had no other Rest), where a gift works in no fight: its Bailiff comes on the boss's
   first turn and turns it off. And the weighing's 720 chance is 0.05 without five half turns, which is right for the
   reference player, who drafts no spin (see the job, below). A gift is worth taking at a mid-act Rest by a deck that
   can land a 720; the measuring players never hold one.

## Mechanic actions used

| | Run 1 | Run 2 |
|---|---|---|
| Turn ends | 53: 45 landings, 7 rides (13%), 1 empty | 87: 74 landings, 13 rides (15%) |
| Bails | 0 | 0 |
| Hold spent | 6 | 4 |
| Landings with spin / at 720 or more | 28 / 8 (720 to 1620) | 9 (all 540) / 0 |
| Let-offs (720 while owing) | 4 | 0 |
| Rattles played | 11 | 16 |
| Winded turns | 6 | 5 |
| Gifts shown / taken | 11 / 3 (Grip, Luck, Speed) | 13 / 1 (Speed) |

I rode only when the ride was safe: the foes' turn did not hit, my Block covered every hit, or a Hold or Marble
Bearings took the one that would bail. Every ride had a reason to carry the line: a spin line to finish next turn
(run 1), a line past a Block turn (Pay Wagon, Sentry), a rattle to land bigger, or Pop Out to read next turn's grinds
(run 2). A plain line with no reader gains nothing from a ride, so I never rode one into risk (LN350).

## Surprises

- "A 720. The dark gods let a debt go: "yeah, consequences are for other people." ... Bailiff flees." then
  "Fight won on turn 2." (run 1, line 78): the boss and his Bailiff, gone together.
- "Hold keeps the line: 0 Hold left." while the screen said "Grip's Bailiff stands: Grip does not work while he
  does" and "Hold: 1 left" (run 1, lines 73-75). A defect, below.
- "Land on Crawler 2 for 21" gave "Crawler 2 is defeated. Greedygut is hit for 12": the carry went to the leftmost
  foe, not to Crawler 3 to its right (run 1, line 139); I took 4 more at 11 health.
- The gods' offer is on the first fight's card screen ("Before you choose you can also: ... Grip (a debt)"), before
  the stash's two parts appear (run 1, line 13).
- "Unbending Sentry: ... does nothing" (run 2, line 94); the Unbending Captain's first turn was Block only (run 1,
  line 49). The boss reading has the Unbending idle on 71% of turns.
- Scout the Spot took a Boardslide while I was Roped and could not play it, and never showed the other two
  (run 2, line 241).

## Turns with one plain choice

- Run 1, line 9: four Braces and the Pebble: one Brace, end turn.
- Run 2, lines 297-301 and 404-406: Roped with three Boardslides in hand; Kickflip and Ollie were the only plays.
  The second of these killed the run.
- Run 2, line 49: taking 4b's card went straight into the Provost (one way on), with no screen between.

## Rules I read twice

- Where a landing's rest goes ("the next foe standing, left to right"): I read it as "to the right of the foe I land
  on". It is "from the left".
- The ride forecast: "(counts its Ridden +2 by then)" stood on Trooper 1 alone (run 1, line 3). Right, once I played
  it out on a copy: the first hit bails the line, so the rest hit plain. The screen does not say why.
- Into the Pot (+14 if grabbed): Incoming read 8 with a line to land (the landing frees the grab) and 22 with an
  empty line (run 2, lines 163 and 273). Right, but read twice.
- Fix a card: it commits. Opening the list to look cost me the rest at 49/70 (run 1, lines 71-72; ask
  `T5-fix-back`).

## The forks, by play

| Fork | Arm my play favours | Turns that show it |
|---|---|---|
| step-720 | **four** (built). The cruise comes from riding spin past four half turns, not from the step at four; the curve arm misses routes.line (2.37 against 2.5 in the job) | run 1 lines 78 (x5), 166, 212, 242 (x6.5) |
| unwind | **turn**. Every boss kill was a 540 ridden through a turn, keeping two half turns. Losing all spin on a ride leaves the 720 to one hand of 540 + a half turn (still repeatable for a spin deck) and ends the turn-2 boss kill | run 1 lines 73-78, 160-166, 205-212, 235-242 |
| letoff-when | **standing**. With `owes` a gift taken at a Rest was let go in the next fight, before any Bailiff came, three times | run 1 lines 185-198, 207-212; 116 |
| gift-size | **small** (built). Even small gifts were free for a 720 deck; nothing in play argues for larger ones. A bar that rises each let-off would have bitten my third and fourth | run 1 lines 198, 212 |
| breath | **winded** (built). It changed my turn three times: I chose full Block over damage to keep my breath | run 2 lines 316-319, 327-329, 366-370 |
| ride-pays | **gifts** (built). Speed's extra energy on a came-through turn was already the strongest boost my rides had; an energy for every ride adds it to every deck | run 1 line 212 (378), run 2 line 343 (102) |
| hold-reader | no evidence: I never took Hang On (2 energy competes with a 540) | |
| quick-line | no evidence: neither run built a Quick Line | |
| draw-grows | no evidence | |
| scout-twice | **all** (built). Two Scouts drew four cards for nothing, but three energy capped what they did: seven cards, three played | run 2 lines 89-90, 139-140, 183-184 |
| offer | **weighed**. I refused 20 of 24 gifts and took them only where a 720 or Bailiff's Receipt paid for them; taking all would have sunk run 2 | run 1 lines 69, 185-186; run 2 line 307 |

## The job's readings, from play

- **Every fork arm's reference reading measured a player that never makes the defining play.** In all 25 arms the
  reference player won 0 of 200, let off 0 debts, and drafted no spin deck (unwind's spin population: 0 runs of
  200); each result says "drafter: the reference player's run policy (no census lift table found)". The lookahead won
  49 to 64 of 200. A model player took a 540 at the first chance and won. By LN90 no fork closes on the reference
  numbers until that play is mended; `lab/lift.json` now exists, so the fork chunks can be drafted again.
- **LN348's order holds for the lookahead and is not told apart:** weighed 64, never 58, always 55, unasked 49 of 200.
  Weighed over never is inside the noise of about eight runs.
- **LN351, Nerve:** I never took Nerve (offered five times). Theory: it is the only gift that pays with no deck behind
  it, and 2 Block a turn keeps small hits off health, so it also keeps the breath; a player with no spin and no rides
  takes it or nothing. The reference player's 85 gifts were all Nerve.
- **LN352, the parties:** in my play the Attendants changed how I ended almost every turn I met them (rope, polish,
  so no rides and no grinds), the Huntsman capped my rides under 25, Greedyguts and the Cook forbade riding, the
  Pay Wagon's Block made riding past it worth it. The job's reading (Attendants under a tenth) is the reference
  player's, who barely rides.
- **LN353, held:** Hang On is held's one reader; I never took it.

## Defects and findings

1. Fork job reference readings come from a drafter with no lift table and no spin (above). Worst 3.
2. The assembled 720 route ends every boss on turn 2 or 3 (above, 1). Worst 3.
3. Gifts are free for a 720 deck under `letoff-when: owes` (above, 4). Worst 3.
4. **Grip's Hold works for a boss fight's first line while Grip's Bailiff stands** (run 1, lines 73-75). Cause:
   `initLine` sets `hold: newLineHold(es)` as the fight starts, before the debt's turn start brings the Bailiff in
   (`mechanics/line/state.ts`), so promise 15 is broken for the first line. Regression test: owe Grip into a boss
   fight; once the Bailiff stands, the first line's Hold is 0 and a hit past Block bails. Worst 2.
5. **The carry goes to the leftmost foe standing**, while the rule reads "the next foe standing, left to right" and the
   screen never says where it goes (run 1, line 139). Worst 2.
6. Plain multi-foe fights decide runs: Greedyguts, three Footsore Troopers (above, 2). Worst 2.
7. Gifts offered at the Rest just before a boss give nothing unless a 720 lands at that boss (above, 5). Worst 2.
8. Scout the Spot chooses for the player, shows nothing else, and can take an unplayable card (run 2, line 241). Worst 1.
9. A hard fight's card reward has no skip (run 2, line 66). Worst 1.
10. Opening the Rest's fix list gives up the rest (run 1, lines 71-72; ask `T5-fix-back`). Worst 1.
11. Trooper intents do not say they hit 1 more for each trooper standing (run 1, lines 3-4). Worst 1.
12. While Grabbed, the line still shows "Rides on with ..." (run 1, line 113). Worst 1.
13. The Unbending idle (run 2, line 94). Worst 1.
14. The act seams show one title line and no scene ("ACT TWO: NO MAN'S LAND.", run 1 line 79); each act's
    `opening` is null. Worst 1. Gristle the Cook still has that name (LN282, T7's).

## Done, and open

Done: two whole runs on Hard (one won with the 720, one lost without it), both `report.json` files checked; every
fork read against play; the job's readings read beside the play; ask `T5-fix-back` filed. No code changed.

Open, worst first: findings 1 to 3 (redraft the fork chunks with the lift table before any fork closes; the 720's
turn-2 boss kill; free gifts under `owes`), 4 and 5 (line mechanic defects with their tests), then 6 to 14.
