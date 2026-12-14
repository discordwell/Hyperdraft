# T5 r1 p1: player-model-a

A model player with the engine's tools (module source read where a rule was unclear), playing to win on Hard. Three
whole runs through `pnpm play:session`, dev seeds, each logged turn by turn in its run folder's `log.jsonl` with a
checked `report.json` (scratch `T5/r1/p1/player-model-a/run1`, `run2`, `run3`; `play:session check` passes all three).
Runs 1 and 2 play the built game. Run 3 plays fork `letoff-when`'s other arm, `standing`, to test the cruise run 1 found.

## Results

| Run | Seed | Arm | Route | Act 1 | Act 2 | Act 3 | End |
|---|---|---|---|---|---|---|---|
| run1 | 1028003 | built | 540 from the first reward; Kick Turn, Wind Up, Bell-Metal Bearings, 360; gifts Speed, Luck, Grip, Air kept for good | boss turn 5, 48/70 | every fight turn 2 or 3; Cook turn 2, 68/70 | every fight turn 1 or 2; Alabaster turn 2 | **won**, 63/70 |
| run2 | 1028010 | built | no spin until Act 1's fifth fight; 540, two 180s, 360, Bearings, two Wind Ups, Ask Them | boss turn 6, 30/70 | down to 10/70; Cook turn 2 | down to 4/70; Alabaster turn 2 | **won**, 16/70 |
| run3 | 1028017 | `letoff-when:standing` | no 540 in Act 1; 540s from Act 2 | boss turn 9, 9/70 | Cook turn 6, 23/70 | Alabaster turn 3 | **won**, 28/70 |

Every win landed 720s (10, 14 and 6 a run). The job's reference player wins 0 of 200 runs on every fork arm and lands no
720 (finding 1). The census's strongest player wins 0 of 200 with the starter and one card.

## Mechanic actions used

| | run1 | run2 | run3 |
|---|---|---|---|
| Fights | 22 | 18 | 18 |
| Turns ended by a landing / a ride | 44 / 8 | 46 / 11 | 58 / 6 |
| Share of turn ends that ride | 15% | 19% | 9% |
| Bails | 1 (my typo, line 127) | 0 | 1 (my misread, line 97) |
| 720s landed / debts let go | 10 / 5 | 14 / 7 | 6 / 1 |
| Gifts shown / taken | 9 / 5 | 9 / 2 | 13 / 2 |
| Turns Winded | 11 | 7 | 13 |
| Ask Them played | 0 | 6 | 0 |

I refused 22 of 31 gifts (71%). I took a gift only once a 720 could reach it: 540 and a partner in the deck. Before that
the weighing's menu listed Walk on first, and I agreed (run1 line 13, run2 line 16, run3 line 19).

I rode in four cases only: a foe's turn that does not hit (Plate Wall, Bib Up, Offer the Pen, Take a Bow); one hitter
under a Hold or full Block; the Unbending's idle turn; and to carry spin into next turn's 720 (run1 lines 80, 177;
run2 line 187; run3 line 293).

## Findings for the fixer, worst first

1. **The job's fork readings measure a player who never builds a route.** Every fork arm's reference player won 0 of
   200 and landed no 720 (`letOff 0`, `byRoute none 200`, `seven20sPerRun 0` in every `jobs/T5/r1/p0/*.json`). The
   fork chunks ran before the census chunk wrote `lab/lift.json`, so `players/forks.ts` drafted by the run policy
   ("no census lift table found"). Ask `T4-forks-lift` names the same gap and was closed by harness HX-a after this job
   ran. So letoff-when, gift-size and offer have nothing to read (`cruise.runs 0`, `act1LetOffWon null`). The job must
   run again before any fork closes on its numbers. Measured. Worst 3.
2. **An Act 1 let-off turns the rest of the run into a cruise (LN296, LN316).** In run1, 720s let Speed (line 83) and Luck
   (line 103) go. With Grip and Air let go in Act 2 and Cracked Deck at +4 a trick, every Act 2 and 3 fight ended on
   turn 1 or 2, from 47 to 68 health. The Huntsman took 256 against 120 (line 152), the Cook 305 against 200 (line 182),
   three Bailiffs died on turn 1 (line 240), and Alabaster took 514 against 240 (line 258). Run2 kept no gift through
   Act 2 and fell to 4 health; run3, on `standing`, fell to 9. Theory: the cruise is the gifts kept for good, not the
   multiplier. Under `owes` a spin deck lets every debt go within a fight or two, so every gift is free power. A gift
   that is mostly upside is then still handed over as take-or-leave, which LN325 and LN327 rule out. Measured on 3
   runs; the theory is inferred. Worst 3.
3. **Ask Them is free with a 720 the same turn, and the census calls it a dud.** Its debt is the oldest when nothing
   else is owed, so the landing lets it go. That makes it +2 energy and 2 cards for nothing. It won the Cook (204,
   line 194), the 4-health fight with three Footsore Troopers (93, line 266) and Alabaster (192, line 279). The
   census reads Ask Them at -4.12 in the starter, which holds no spin, so its debt is never let go there. By LN79 it
   should be read in the deck it is meant for. Measured. Worst 2.
4. **The weighing ignores fork `letoff-when`.** `mechanics/debt/weigh.ts` `weighTerms` sets p (a let-off before the boss)
   from the deck's half turns alone. Under `standing` no debt is let go before the boss, so the weighing overrates a
   gift: it listed Speed first at run3 line 136 and Nerve at line 163. It also counts half turns, not whether a 720 fits
   3 energy. Run3's Act 1 deck held 5 half turns and no 3-energy 720. Inferred from the code and run3. Worst 2.
5. **The Unbending Captain does nothing every third turn.** "does nothing" at run1 line 81 and run2 line 78. With Plate
   Wall, I got two free rides in three turns (line 45 at x4.5 for 202). The boss reading agrees (idles 71%). Worst 2.
6. **Scout the Spot does not let the player choose.** "Take the best" is the engine's pick by rarity, then cost
   (`mechanics/line/cardop.ts` `bestOf`). The three cards are never shown. It gave me Owe It when my line needed spin
   (run1 line 219). Worst 2.
7. **A day's scene can be about another fight.** "Stay out of sight of the Greedyguts' kitchen" opened a fight with
   the Licensed (run3 line 165). The Attendants' "They're polishing me off" opened the Footsore Troopers' fight (run1
   line 227, run3 line 261). The scene is set by the day; the fight on an unnamed stop is drawn. Worst 2.
8. **The wrapped gift comes before the stash.** The DON'T gift (Grip) was offered on the first fight's reward screen
   (run1 line 13). The gods' "Take the wrapped one. You can pay us later." then played after the stash, when it was
   already gone (line 15). Same in run2 line 16 and run3 line 19. Worst 2.
9. **The screen never says a ride bails.** Before Ride on it showed "Rides on with 18 in the line" and "Incoming: 7, 2
   after Block". The 7 was over my Block of 5, and the line was lost (run3 line 97). Worst 2.
10. **Riding into two or more hitters is always a bail (the cause of LN350).** One Hold takes one hit, so the second hit
    bails unless Block covers it. Most plain fights have two or three foes (run1 lines 92-96, run2 line 117). A plain
    line gains nothing by waiting (`ride-pays: gifts`), and a bail loses the whole line. So riding is right only in the
    four cases above. Inferred from 3 runs. Worst 2.
11. **The parties whose want acts on a riding line never bite (LN352).** The Licensed charge coin "if your line is
    riding", the Forewarned hide their move "while your line rides", and the Attendants polish "a riding line". I never
    rode in those fights, so none of these wants changed a turn (run2 lines 140-146 and 216-223, run3 lines 137-172).
    The Bailiffs party (three of 20 health with Hook 6 in Act 3) died to one landing (run1 line 240). Worst 2.
12. **Two rares, and one shows up again and again (LN332).** The pool's rares are 540 and Everybody Falls. 540 was
    offered 9 times in run1 and 6 in run2, but only twice in run3, never in Act 1. Whether the route comes online rides
    on these draws. Measured from `picks` (`tools/picks.py`). Worst 1, for A3's pool.
13. **Some part offers are dead without a gift.** The Unbending offered Hook Bearings or Bailiff's Receipt (run2
    line 85). The Act 1 boss gave Hook Bearings at random (run2 line 133). Slate Grip Tape (a stash part, no debt) is
    Grip less its third: the gift is worth little beside it. Worst 1.
14. **Wording.** Each is worst 1:
    - Bayonet and Shakedown grow with the Troopers standing, and the intent does not say so (run1 lines 17-20).
    - "Penance: hits 1 more for each trick you played this turn and 3 damage" reads as two moves (run1 line 37).
    - "Take a Bite: 10 damage and mends 6" and "Bless the Wheels: mends Wright 5" do not say who is mended.
    - "Walk on (nothing owed)" still shows after a gift is taken (run1 line 69).
    - "Crawler 2 is hit for 42 and it takes 42" on a foe with 9 health (run1 line 158).
    - Numbering starts at 2 ("Crawler 2, Crawler 3", "Bailiff 2, Bailiff 3"). Pressure Flip's targets read
      "Greedygut 1" while the list reads "Greedygut" (run1 lines 160, 178).
    - The grabbed screen prints "Rides on with 23 in the line" (run1 line 178).
    - A trick in a riding line is listed in the line and back in the hand at once (run2 line 82).
15. **Three identical Rests at row 9** (Acts 1 and 3 of run1) make a choice with nothing in it. Worst 1.

The session driver mismatches "Land on X" commands ("Land on Lord Alabaster for 515" read 515 as a foe, run1 line 257).
That is open ask `T5-land-match`, filed by another seat.

## What felt strong, what felt flat

- Strong: 540 with any second spin card (Kick Turn, 180 and Wind Up), Bell-Metal Bearings, and Ask Them in a spin deck.
  Pressure Flip's Rattle gives half again on a 720. Cracked Deck and Owe It are strong with gifts kept. Luck's extra
  card cancels Winded, so its debt costs nothing between bosses. Air plus Speed carries a spinning line to a bigger 720.
- Flat: Hang On (2 energy, and its Holds are spent only by riding into hits; never taken). The readers Pop Out, Roll
  Away and Mixtape: a line holds 2 to 4 tricks, so their counts stay low. Everybody Falls (needs a bail). Bail Out.
  Stalefish. Wire Pads (I never bail on purpose). Hook Bearings and Bailiff's Receipt without a gift.
- Turns with one plain choice: about a third of all turns. These are the hands with no spin and two hitters, where the
  answer is all tricks, land on the weakest, and Block with what is left. They were most of Act 1 in run3 and every
  Sisters fight (their Penance punishes extra tricks, so the answer is two tricks and a Brace).

## Surprises

- "A 720. The dark gods let a debt go" for a bare debt from Sign Here (run1 line 234) and from Ask Them (run2 line 194).
- "Bailiff is hit for 24 and it takes 24. Bailiff is defeated. A 720. The dark gods let a debt go" (run2 line 279):
  overflow killed the Bailiff that the 720 let go.
- The overflow from Crawler 2 skipped Crawler 3 and hit the leftmost foe (run1 line 158).
- On `standing`, a 720 while owing Luck did nothing and said nothing (run3 line 187).
- The act seam heals about three quarters of missing health (+16, +36, +45).

## Rules I read twice

- Whether Wind Up's half turn survives a ride (it does).
- Where overflow goes: to the leftmost foe standing, not to the one beside the target.
- Which debt a 720 lets go when two are owed: the oldest, so Luck before Ask Them (run2 line 266).
- Whether a foe's Block from its turn is still there on mine. It is: Plate Wall, Bib Up and Take a Bow block my next landing.
- Whether Into the Pot's "+14 if grabbed" counts when I land (Incoming showed only 8).

## Forks: the arm my play favours

- **step-720 (`four`):** keep `four`. In my runs every win came through the 720, and LN347 says to mend that by making
  other routes win, not by weakening the 720. The cruise comes from the gifts (finding 2). The overkill (256 on 120,
  514 on 240) costs nothing beyond what the let-offs already give.
- **unwind (`half`):** keep `half`. Carrying a spinning line through one turn to finish the 720 was my best riding play
  (run1 line 80, run2 line 187, run3 line 293). `turn` removes it.
- **letoff-when (`standing`):** my play favours `standing`. Under `owes`, 5 and 7 debts were let go a run and every gift
  was free (finding 2). Under `standing` a gift's debt lasted the act and landed at its boss. I kept Luck in Act 3 by
  landing the 720 while the Bailiff stood (run3 line 290), lost it in Act 2 (line 207), and still won at 28. It also
  ends Ask Them's free energy outside bosses. It needs the weighing fixed first (finding 4).
- **gift-size:** not played. The `small` gifts were enough to cruise once kept, so round 1's larger gifts make it
  worse. A bar that rises with each let-off is the mechanism my play argues for, but it appears in the fork only beside
  round 1's gifts.
- **breath (`hard-fight` leaning):** Winded cost me a card on 7 to 13 turns a run and never changed a pick, because
  Luck offsets it (LN353). A Bailiff at hard fights would put fear between bosses. Not played; inferred.
- **ride-pays (`energy` leaning):** riding is rare because a plain line gains nothing by waiting and two hitters mean a
  bail (finding 10). An energy for the ride would make riding a choice against one hitter. Not played; inferred.
- **offer (`weighed`):** I refused 71% of gifts and took them when a 720 could reach them, close to the weighing's own
  order. `unasked` would have pushed debts into run3's spinless Act 1 and run2's first reward. `always`
  and `never` lose the decision.
- **hold-reader, quick-line, draw-grows, scout-twice:** no reading. Hang On was offered and never worth its place.
  I saw no Quick Line deck. Deck size did not show in my play. Scout was played once, and its pick is the engine's
  (finding 6).

## The late notes this stage carries

- LN346: Bell-Metal Bearings is in this build as a stash, hard-fight and shop part (it turns the second spin trick). It
  made 540 and any partner a 720 at 3 energy in runs 1 and 2, and run3 won without it.
- LN347: confirmed. All three wins came through 720s. Run3's Act 1 without a 540 left 9 health, and the boss took 9 turns.
- LN348: with spin, taking more gifts was better, not worse. Run1 took 5 and cruised (finding 2). Only `standing` made
  taking cost something.
- LN349: not played (gift-size).
- LN350: explained by finding 10.
- LN351: the weighing listed Nerve first at 6 of my rests. In play, Luck was worth more: it cancels Winded and adds a
  card. Theory: Nerve leads because its share in `debt.weigh` (0.30) is the highest, not because of its worth in play.
- LN352: explained by finding 11.
- LN353: confirmed for breath. Held has one reader, Hang On, and I never took it.
- LN373: the weighing refuses nearly every gift because the job's player never holds spin (finding 1). In my spin decks
  the weighing listed gifts first (run1 lines 68, 87, 133, 173; run2 lines 110, 254).

## Asks

- Filed `T5-strength-credit` (to harness). In `lab/strength.md`, 100% of the starter's damage goes to no card: the
  damage lands at the turn's end, and that event names no card. So `bold.far-stronger`'s starter-work part reads
  nothing in this game.

## Done and open

Done: three whole runs on Hard, all won, each with a checked `report.json`. Notes are in
`run/notes/T5-r1p1-player-model-a.md`, and one ask was filed. No code was changed.
Open: findings 1 to 15 are for the fixer. The fork job must run again with the lift table (finding 1) before any fork
closes on its numbers. Gift-size, breath, ride-pays and the last four forks were not played.
