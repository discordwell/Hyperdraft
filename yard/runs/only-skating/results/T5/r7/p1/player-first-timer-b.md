# T5 r7 p1: player-first-timer-b

Seat: a first-timer who has read only the front page. Game `only-skating`, Hard, lane head `aea93f0b5`. I changed no
code. My turn log, with each choice and why, is `run/notes/T5-r7p1-player-first-timer-b.md`. The two session folders
are in the seat's scratch folder (`pnpm yard stage scratch T5 --game only-skating --round r7 --part p1 --seat
player-first-timer-b`): `run1/` and `run2/`. Line numbers below are each run's log lines.

## What I played

- **Front page.** `game.json` names no wiki, so I read the opening of the manual (`pnpm wiki:manual --game
  only-skating`): "Before you start", "Line" (rules 1 to 26) and "Debt" (rules 27 to 37). I did not read Cards,
  Relics, Act 1 enemies or the Glossary. The manual describes the default arms only.
- **Run 1**: dev seed 1049864, default arms (bargain `session`, god-tricks `lead`, signature `three`, spin-on
  `tricks`), played blind. **Won**, 226 lines, 20 fights, ended at 62/62 (most health 70 down to 62).
- **Run 2**: dev seed 1049871, `--arm bargain:codex`, played after I read `bible/forks.json` and the job's chunks. I
  took blessings and built flips, grinds and Hands with no spin. **Unfinished**: I stopped at the Act 2 boss's part
  offer (line 166), at 52/52. Every fight since the Act 1 feat had fallen on turn 1 or 2, and the arm's blessings
  are words with no effect (finding 2).

| Stretch | Run 1 (session) | Run 2 (codex) |
|---|---|---|
| Act 1 plain fights | 5 fights, 12 health lost, 2 to 5 turns | 6 fights, 14 health lost, 2 to 4 turns |
| Act 1 hard fights | Provost 4 turns (59 to 49), Walking Cathedral 3 turns (49 to 43) | Unbending 2 turns, no loss |
| Pay Wagon (120) | 3 turns: a ride, then a 720 for 224 | 3 turns: a ride, then 113 |
| Act 2 | 4 fights (1 hard), 0 health lost, 1 to 2 turns each | 5 fights (2 hard), 1 to 4 turns, 6 health lost (the stall test) |
| Suet the Cook (120) | **1 turn**, 165 | 2 turns |
| Act 3 | 6 fights, 0 health lost, 4 of them on turn 1 | not played |
| Lord Alabaster (125) | 2 turns: a ride, then 360 | not played |

## Mechanic actions used

| Action | Run 1 | Run 2 |
|---|---|---|
| Landings | 40 | 27 |
| Rides | 6 (L67, L92, L118, L128, L182, L222) | 3 (L94, L143, L149) |
| Rides that cost health | 1 (L118: 9 and a wipe-out of 4) | 3 (the closing-in hit went past Block each time) |
| Wipe-outs | 1 | 1 |
| Ultimates | 15 landings of a 720 | 5 of four flips, no 720 |
| Blessings shown / taken | 14 / 1 (handed back at L165) | 8 / 3 |
| Debts let go | 0 | 2: a Hat Trick (L65), a 4x4 (L152) |
| Most health lost to the gods | 8 (the Bailiff's toll, two fights) | 18 (three prices of 6) |

Rides: every ride I took was priced on the screen before I chose it. Five of the six in run 1 cost nothing, because
Block or Grip covered the hit. The ride at the Pay Wagon (L118) cost 13 and set up the 720 that ended it.

## Findings (worst first)

1. **The session arm never says which feat pays a debt** (worst 3). Rules 30 and 35 say "land the feat the gods ask"
   / "land his feat", and the manual names no feat anywhere. The fight screen says only "You owe the gods a debt: the
   Catch's. The Catch's Bailiff is here for it. Asleep until paid: Up the Sleeve." (run 1 L146). Velvet's hint ("like
   a seven-twenty") is false in Act 2: two 720s landed with the Bailiff standing (L149, L152) and paid nothing. I
   handed the blessing back (L165) after it had cost 8 most health and never woken. The codex arm shows a counter
   ("Land 3 more to clear the debt"); the session arm, the default, has none (LN615, LN611).
2. **The codex arm's blessings are words with no effect** (worst 3). Hunger ("Your first landing in each fight deals
   60 more") added nothing to either fight's first landing (run 2 L23: 18; L36: 31), and the preview leaves it out
   too. Luck ("Draw 1 more card every turn") left the boss hand at 5 cards (L85). The codex Dark God's Wheels ("Gain 2
   more energy on each fight's first turn") left turn-1 energy at 3 (L99 onward). The arm still takes 6 health and 6
   most health for each blessing. Cause, read after play: `yard/games/only-skating/mechanics/debt/blessings.ts` holds
   the codex numbers as words only. Of the codex arm's 12 blessings, only Frenzy has a reader
   (`mechanics/debt/fight.ts`). `mechanics/line/landing.ts` reads `gods_wheels` only in the session arm. The bargain
   fork's codex readings (the job's q3 and q4: always, never and weighed all 200/200) therefore measure blessings that
   do nothing.
3. **Spin turns the rest of the run into a cruise after one card** (worst 3; `balance.no-cruise`). Inverted 540+ (a
   Rest fix: three spins and a flip, 2 energy) with Bell-Metal Bearings is a 720 from one card. From that point (run 1
   L144) every fight fell on turn 1 or 2, and I lost no health to a foe in the 12 fights of Acts 2 and 3. Suet died on turn 1
   (165 into 120, L172), and Lord Alabaster on turn 2 (360, L226). My theory: four spins from one card times 4 to 4.67
   on every trick point, plus the signature fifth, plus Brass Kicktail's Block, against Act 3 plain foes of 34 to 42
   health and a final boss of 125. The job agrees: every arm wins about every run. The starter plus one 540 wins 199 of 200
   (spin-on `tricks`), and no won run lacks a 720 (bargain q6). LN601's "much more powerful enemies at the end" is
   not met at this head.
4. **In the codex arm, stalling on a beaten fight pays** (worst 2; LN562, LN563). At The Teeming, Grown (L139 to L152),
   two 9-health Crawlers were left. I rode three turns with flips leading. Four Under kept the bar, and Grip covered
   the hits. That cost 6 health. The line's "for N in a row" bonus rose with each ride: five flips paid 130 before
   a ride and 270 after one, and nine paid 630 before the second ride and 882 after it. I
   drew the missing spin and grind, landed a 4x4 for 1858 on 14 health of Crawlers, and "The Carver lets one go".
5. **"Walk on (nothing owed)" shows while a debt is owed** (worst 2). It showed at run 1 L154 and L164 with the header
   "owes 1: the Catch", and again in run 2. Round 1's first-timer reported the same (r1 item 8). It is still there.
6. **In the codex arm the closing-in hit goes past Block** (worst 2). At L94 "You are hit for 2 (not an attack) and you
   take 2" came with 13 Block standing, and the screen before it read "Incoming: 10, 0 after Block". Rule 7 says
   "Your Block stops it", and in run 1 it went into Block (L92). The manual describes only the session arm, so a
   player on the codex arm is told the wrong rules for its price, its debt and its closing-in hit.
7. **The codex arm's debt words** (worst 1). "Land 3 more to clear the debt" gives no noun until one kind is left
   ("Land 1 more spin to clear a debt", after L147): it counts kinds and symbols, and nothing says so. At L65, "The Carver's
   blessing wakes" follows a screen that had already listed "Your blessings: Hunger" (LN653). "+ 64 for 4 in a row" is
   a bonus no rule names.
8. **The mend intent reads as a foe's name** (worst 1; ask `T5-mend-words` to harness). "Bless the Wheels: mends
   Wright 3" (run 1 L78) showed with Wrights 1 and 2 on the board. It then mended 5 (L83). Core's mend text writes the
   type name and the amount capped at read time.
9. **The pool repeats** (worst 1; LN332, LN340). In run 1, Folded Deck was offered 4 times, Slate Tape and Organ Trucks
   3 times each, and Handplant 4 times. The Act 1 and Act 2 boss rares were the same three (Handplant, Scab Over,
   900). The same foes came back to back: two Sister fights in a row, and Pressed Men's line-up twice in run 2.
10. **The gods' offers lean to one god** (worst 1). The Catch had 8 of the 14 blessings in run 1, and three stops
    offered two of the Catch's.
11. **No shop in Act 1** (worst 1). Run 2's Act 1 map had no shop, and run 1's had one shop, on row 3. I carried about
    325 unspent coin into Act 2 both times.
12. **Story** (worst 1). Act 2's home scene opens on Wheels: "I'll make you one out of a door." (run 1 L132), with
    nothing before it to say what "one" is. The rest of what I read hangs together, and Wheels trading his legs for
    speed is a good sinister beat (LN577).
13. **A won run prints no ending** (worst 1). The text game ends on "The run is won." (run 1 L226). It shows no Act 3
    closing or ending lines (LN634). I cannot tell from my seat whether the screens draw one.

## Surprises (quoted)

- "Ride on: you take nothing." (run 1, before L67): a ride with Block over the hit is free. Night Wheels then drew 6.
- "Decay takes a flip." (L118): the flip was spent and both spins stayed. Then "40 × 4.67 = 186, a 720. Signature
  line, a fifth more: 224." (L120).
- "Land on Suet the Cook: 21 × 5.33 + 6 = 118, a 720. Signature line, two fifths more: 165." (L172): a boss dead on
  turn 1 from three cards.
- "We've got you now. we won't let go." (L145) and "Good. now go and hurt something." (run 2 L17): the gods'
  second sentence is lower case.
- Taking a blessing as the last act at the final Rest moved me straight into the boss, with no word (run 2 L85).
- "36 × 8 + 12 = 300 … 360" (L226): nine spins.

## Turns with one plain choice

- Every Act 2 and Act 3 turn after L144 in run 1: play the two spin cards in hand, then land on the leftmost foe. The
  carry fells the rest.
- Whistled turns (L39, L58) and grabbed turns (L128, run 2 L162): landing is the only end, and the hand chose the
  cards.
- At the Rests before a boss: rest, because no fight is left in which a blessing would pay.

## Rules I read twice

Rule 6 (signature: "a fifth harder for each other kind"; I understood it only when the screen said "a fifth more").
Rule 11 (what "leads" means). Rule 13 (Dead Hang: what hangs and when it lands). Rule 31 ("a feat that has let a debt
go lets no other go"). The "Incoming: 5, 4 after Block" line (L105), with Block 3: the closing-in hit takes Block
first, and the second figure assumes a ride. With Block 0 the two figures matched (6, 6).

## Where a first-timer is lost

- What pays a debt (finding 1). This is the one decision the front page leaves blind.
- The "Window" line on every fight screen, which no rule names.
- In the codex arm: the up-front price, "in a row", "Land N more", and a closing-in hit that ignores Block. The front
  page says none of these.

## Forks: the arm my play favours

- **bargain** (open for the owner; I played `session` in run 1 and `codex` in run 2). My play favours `session`'s
  structure: its blessings act, a Bailiff stands in every fight as a felt cost (4 most health a fight), and a Rest
  can hand a blessing back. It needs codex's on-screen counter ("Land N more …", with its noun) so a player can learn
  the feat. As built, `codex` cannot be judged by play: 11 of its 12 blessings and its Wheels do nothing, it has no
  later cost after the price (no Bailiff line, asks T3-judge-line, T3-rest-service, T3-reward-first), and a stall
  pays (finding 4).
- **god-tricks** (I played `lead`). Four Under held ten flips through three rides with no decay, and that made
  finding 4's stall. Last Rail and Dead Hang never came up, because fights ended before a grind or Hands lead formed.
  On my play, `oneshot` would have ended that hold after one ride. I infer this and did not play it. The job reads
  all three arms the same to two places.
- **signature** (I played `three`). It never changed a kill: every signature landing was overkill. In run 2 it paid
  three fifths on a 4x4 line, so it pays for the splash, as LN510 asks. My play cannot tell `three` from `two`, and
  neither can the job (splash less strict +13.5 ±3.2 in both).
- **spin-on** (I played `tricks`). Favour `tricks`: under it a spin deck already ends Act 2 and Act 3 fights on turn
  1, and `all` would also multiply the plain points.

## Routes each arm leaves, and what each needs

- `session`, spin: comes together with any 2-energy card of three spins (Inverted 540+, 900+) and Bell-Metal or Wind
  Up. Once it does, the run is a cruise. Blessings: no route takes them, because the feat is unseen and the toll is
  sure.
- `codex`, one kind (I built flips): Triple Flip and Pop Shove-It made four-flip Ultimates for 97 to 137 from Act 2
  on. The "in a row" bonus rewards the longest kind, whatever the kind, so flips stood level with spin there (LN568).
  It needs nothing more. It cruised from the shop in Act 2.

## What felt strong, what felt flat

- Strong: the ride as a priced choice. The ride-then-720 at the Pay Wagon was the best turn of the run. Grip covering
  a whole turn reads at once. The Rest fixes are real changes, such as Ollie+ at 0 cost and Inverted 540+ with a third
  spin, not number bumps (LN529).
- Flat: everything after the first three-spin card. Blessings in the session arm, which never woke. The codex arm's
  blessings, which cost health and did nothing.

## Done and open

Done: one whole run on the default arms (won), and half a run on `bargain:codex`. Each fork was read against my play.
I filed one ask (`T5-mend-words`). Open for the fixer: findings 1 to 13. The starter's four trick cards and the
multiplier's additions (LN661, LN665, LN666) are not in the build I played. LN669 places them in this stage's first fix
round, so every number above is from before them. Act 4 and the secret ending are not in whole runs (ask
T2-fourth-act), so I did not reach them (LN659).
