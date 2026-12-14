# T5 r1 p1: player-first-timer-b

Seat: a first-timer who has read only the front page. Game `only-skating`, Hard, dev seeds 1029480 and 1037334.

## What I played

- **Front page.** The game names no wiki and its pack has no `content.intro`, so `play:session new` opens straight on the first fight. As last-train's first-timer did, I read the manual's first part (`pnpm wiki:manual --game only-skating --out <scratch>`): "Before you start", "Line" (rules 1 to 17) and "Debt" (rules 18 to 24). I did not read Cards, Relics, Act 1 enemies or the Glossary.
- **Run 1 (seed 1029480), blind.** Won. 269 log lines, 18 fights, ended at 57/70.
- **Run 2 (seed 1037334), after reading `bible/forks.json` and the job's chunks.** Won. 283 lines, 20 fights, ended at 54/70.
- **Probes.** I replayed both runs' keys under every arm of every fork (`replay --keys` with the arm's `arm.json`). Then I played on from where two arms parted: `letoff-when:standing` from run 2 line 265, and `step-720:curve` from run 1 line 87.
- **Logs.** The turn log with each choice and why is in `run/notes/T5-r1p1-player-first-timer-b.md`. The session folders are in my scratch folder: `run1/`, `run2/`, `run2-standing/`, `run1-curve/`, `run1-unasked/`, and `probe/` (its `summary.txt` holds every arm's replay).

| Fight | Run 1 turns, health | Run 2 turns, health |
|---|---|---|
| Act 1 plain fights | 6 fights, 70 to 11 | 4 fights, 70 to 45 |
| Act 1 hard fights | none taken | Walking Cathedral 3, 64 to 59; The Unbending 4, 54 to 49 |
| The Pay Wagon (boss, 120) | 6 turns, 32 to 11 | 6 turns, 66 to 38 |
| Act 2 plain fights | 4 fights, 55 to 10 | 6 fights, 62 to 21; the last two won on turn 1 |
| Gristle the Cook (boss, 200) | 7 turns, 52 to 27 | 5 turns, 42 to 16 |
| Act 3 plain fights | 5 fights, 59 to 40, Rests between; two won on turn 1 | 5 fights, 56 to 40, Rests between; one won on turn 1 |
| Lord Alabaster (boss, 240) | 4 turns, 61 to 57; one landing of 295 | 3 turns, 61 to 54; one landing of 470 |

## Mechanic actions used

| Action | Run 1 | Run 2 |
|---|---|---|
| Turns played | 60 | 56 |
| Landings | 58 | 54 |
| Rides | 2 (L72, L265) | 6 (L71, L96, L101, L148, L203, L278) |
| Landings of 720 or more | 11 | 10 |
| Bails | 0 | 0 (Hold saved one, Marble Bearings two) |
| Gifts shown / taken | 11 / 2 | 12 / 6 |
| Debts let go by a 720 | 2 of 2 | 4 of 6 |
| Bailiffs met | 0 | 2, both at a boss, both beaten (gift lost) |

- **The 720.** Any 1-cost spin (Frontside 180, Kick Turn) and a 2-cost one (360, 540), with Bell-Metal Bearings or Wind Up, is a 720 for 3 energy. Run 1 landed one on the Act 1 boss's first turn (L88-90: line 10, 40 damage). From Act 2 on, most hands held a pair.
- **Riding.** I rode only when it could not bail: Incoming was 0, Block or a Hold covered the hit, or Marble Bearings would stop the bail. I also rode when the line would meet a spin pair next turn. Every ride that carried a spin line won its fight (run 1 L265 to L269; run 2 L203 to L206 and L278 to L283).
- **Gifts.** I refused every gift until the deck landed 720s, and every gift offered with no fight left before the boss. I took gifts with fights still ahead at three Rests (run 1 L226-227; run 2 L222-223, L250-251), and the next 720s let all six go within two fights.

## Where the game surprised me

1. A gift came before the stash: "Before you choose you can also: Walk on (nothing owed) / Speed (a debt)" on the first card reward (run 1 L14). Rule 18 says gifts come at Act 1's stash and at Rests. The same offer stayed on the stash and the map screens.
2. The carry went left. "Crawler 2 is defeated. Greedygut is hit for 12" (run 1 L154), with Crawler 3 to the right still standing. Rule 5's "the next foe standing, left to right" reads as moving right from the target.
3. Grabbed Incoming was wrong. "Into the Pot: 8 damage and hits 14 more if it has you grabbed" showed Incoming 22 on the empty-line screen. Then "Gristle the Cook hits for 8: 8 into Block" (run 1 L178). In run 2 the Incoming went from 31 to 17 as soon as one trick was in the line (L188-196). The front page never says a landing frees you.
4. Elites idle. "Unbending Sentry ... does nothing" (run 1 L72), and the Captain did the same (run 2 L71). Lord Alabaster's "Call an Attendant" turn hit for 0 in both runs, so a ride through it was free, and both final-boss kills came from that free ride.
5. "A 720. The dark gods let a debt go: 'yeah, consequences are for other people.'" in a plain fight (run 1 L232). This works in any fight, not only at a boss.
6. "Part, drawn at random: Cracked Deck" (run 1 L109). The board says a boss pays "60 coin and a card"; it also paid a random part, and I had no say. Cracked Deck is dead until you hold gifts.
7. "Spun 1800": 43 × 7 = 295 (run 1 L269); 68 × 7 = 470 (run 2 L283). The front page lists spin only to five half turns ("×4.5 at five ... Nothing caps spin"). The step past five, a half more for each half turn, I learned from the screen.
8. Taking a gift prints nothing (run 1 L226, L227 and run 2 L185 log no line). Off the fight screen, the header says only "debts: 2". No screen, `show --all` included, names the gifts you hold or owe. "Walk on (nothing owed)" stays in the list after you owe (run 1 L227, run 2 L269).
9. Dues: "Dues +3" with one debt owed (run 2 L187), "Dues +4" with two owed (run 1 L229), "Dues +6" with one owed (run 2 L271), and "Dues +24" with four owed (standing probe L271). The front page never names Dues, and I could not tell what sizes it.
10. "Lands for 70 (line 32 ×1.75, spin 540)" (run 2 L152): 32 × 1.75 is 56. The breakdown leaves out Patchwork Deck's quarter.
11. Once a trick is in the line, intents count the ride ("counts its Ridden +2 by then"; Incoming "15, 6 after Block", run 1 L21), but landing was the default. Also "Trooper has Ridden +2 ... (counts its Ridden +0 by then)" (curve probe L103).
12. Some lines have no speaker: "And I'm keeping it." (L62), "I went under it." (L74), "Not in this one." (L203) and "I'd have ridden it too." (L237); in run 2, "That was very loud.", "Not tonight.", "Tell him I said no." and "Eat something else.". Act 2's scene opens on "Nibs: 'Sorry.'" with nothing before it (run 1 L118).
13. Each act seam is one line ("ACT TWO: NO MAN'S LAND.", "ACT THREE: THE DEEP END.") and goes straight into a fight with no scene.
14. Foe numbers skip: "Crawler 2" and "Crawler 3" with no 1 (Field Kitchen), and Bailiffs "2, 3, 4, 6" (standing probe).
15. "Take a Bite: 10 damage and mends 0" (run 2, Long Trench).
16. Rares repeat. Every screen that showed a rare showed 540 or Everybody Falls: 9 screens in run 1 and 8 in run 2. The manual lists exactly these two rares (pool: 12 common, 12 uncommon, 2 rare).

## Turns with one plain choice

- **Any hand with a spin pair** (run 1 L88-90, L104-106, L230-237; run 2 L173-182, L225-229, L254-264): play the pair and land. From Act 2 on, these were most turns.
- **A Rest on row 9** (every route passes one; run 1 L85, L167, L252; run 2 L89, L184, L268): rest, and refuse the gifts unless the deck lands 720s. With no fight before the boss, a gift there only brings a Bailiff.
- **A turn where Incoming is 0** (run 1 L72; run 2 L71, L278): ride. Nothing can bail the line.
- **Act 3's plain fights** once the pair was in hand: a turn-1 win (run 1 L232, L237; run 2 L229).

## Rules I read twice, and where the first-timer was lost

- **Rule 5:** where the rest of a landing goes (surprise 2).
- **Rule 6 with rule 10:** what a ridden spin keeps. The front page never says a ridden 900 still lands at ×4, which is what made the ride worth taking.
- **Rule 13:** whether the grab lasts through the landing (surprise 3).
- **Rule 18:** where gifts come (surprise 1).
- **Rules 21 to 23:** when a 720 lets a debt go. "While you owe" means any fight. I learned that in play.
- **Rule 22:** Bailiff size versus Dues (surprise 9).
- **Words the front page never defines:** "Rattle a foe" (Pressure Flip) and "Slow a foe" (Carve). I never took either.
- **Where I was lost:** the map's pacing. In run 1's Act 1 I passed both early Rests (2a, 3d) and found no Rest again until row 9. I reached the row-9 Rest at 11 health.

## The forks

| Fork | Arm my play favours | Turns that show it |
|---|---|---|
| step-720 | **four** (built) | Curve makes Frontside+360 land 30, not 40. Run 1's keys die at the Act 1 boss (L106, health 0). Played on adaptively, I survived only by riding a 13 line into the pair (L103-106: 23 × 3 = 69; four would give 92), and ended at 13 health. Curve is weaker at four and five half turns but stronger past them (9.75 at ten half turns against 7), so it does not touch the ridden finishers that ended both final bosses. |
| unwind | **half** (built) | Under turn, run 2 parts at Gristle (L207: the ridden 900 loses all its spin, the 214 is not reached, health 11 at turn 6). Half keeps "ride the spin line one more turn" a live, costly choice, and it gave both runs their biggest landings. Run 1 replays to the same win under turn. |
| letoff-when | **standing** | Under owes, all six gifts I took with fights still ahead were let go free (run 1 L232, L237; run 2 L229, L243, L256, L264). With Cracked Deck each then added +1 to every trick, so taking every gift was the best play for a 720 deck, against LN324. Under standing, the same run-2 keys reach the final boss owing 4 (L265). Bailiffs came in at 50 and 40 health hitting 30 and 24, and I lost on turn 4 (run2-standing L287). Run 1 parts at L255 owing 2. |
| gift-size | no change seen | round1-flat and round1-rise replay to the same wins with health moved by 3 to 5 (run 1 L245, run 2 L197). round1-rise parts run 2 at L266 owing 3. |
| breath | no evidence | I never owed during a hard fight. Winded cost me a card on 3 turns between bosses in run 2 (L235, L240, L256) and on 4 at bosses (L187, L192, L196, L270). It nudged me toward Block (L230). |
| ride-pays | **gifts** (built) | My rides replay the same under energy (the keys never spend the extra energy). The energy arm is the Speed gift's own effect ("1 more energy on a turn your line came through"; run 2 L278 gave me 4 energy), so it would make Speed a second count of one job (LN174). |
| hold-reader | no evidence | I never took Hang On; Hold mattered only as a bail guard (2 saves). |
| quick-line | no evidence | I never took a flip-counting card. |
| draw-grows | **flat** (built) | per-four parts both runs early (run 1 L54, run 2 L69). My decks reached 23 to 27 cards: per-four would draw 4 or 5 more a turn and find the spin pair every turn. |
| scout-twice | no evidence | I bought one Scout the Spot (run 2) and never drew it. |
| offer | **weighed**, with LN373's theory below | always and never change nothing a person meets: under never my gift takes stayed legal, so `--arm offer:never` is not playable from a seat. Under unasked, the first map's only action is "1. Speed (a debt)" (run 1 L16): a chooser with one choice, not a gift given. |

## The job's numbers, read against play

- **Every fork arm's whole-run reading is of a player that never built a deck.** In all 26 arm chunks the reference player won 0 of 200 runs. Its route was "none" in every run, it landed 0 720s a run, and its drafter was "the reference player's run policy (no census lift table found)". The chunks ran from 2026-12-13 23:59 to 2026-12-14 00:47 local time; `lab/lift.json` was written by the census chunk at 03:16. Ask T4-forks-lift (closed by harness HX-a) fixed this order for the next job, so the fork chunks need running again before any fork closes on runs won. The offer chunks' lookahead pass did draft (offer-weighed: 64 of 200 won; took power 104 of 200, won 50 of those against 14 of 96). Two Hard runs from a first-time person won 2 of 2.
- **Wind Up as a dud** (census: −0.28 strongest, +0.04 expert): the census adds one card to the starter, and the starter holds no spin trick, so Wind Up has nothing to wind. In play, Wind Up made four of my 720-or-more landings, including both 1800s. The reading is of the starter, not of the card.
- **LN373, why the weighing refuses gifts.** A gift is worth taking only when the deck lands 720s and a fight remains before the boss. Every route passes a Rest on row 9, right before the boss: 7 of my 13 offer points left no fight between the gift and its Bailiff. Before the deck has a pair, Winded (a card on every turn you are hit) costs more than any gift gives. Once the deck has a pair, under owes, the gift is free.

## What felt strong, what felt flat

- **Strong:** the spin pair with Bell-Metal Bearings or Wind Up; riding a spin line into a second pair (×6.5 and ×7); Marble Bearings as a free ride a fight; and Cracked Deck once gifts are kept, at +4 to +5 a trick.
- **Flat:** Brace beside Lockdown or a grind with Organ-Pipe Trucks; Pebble, as designed. Everybody Falls's bail half never fired, because I bailed 0 times in two runs. Bailiff's Receipt and Hook Bearings pay nothing without a debt, yet they were the whole part choice of the Walking Cathedral, a hard fight (run 2 L48).

## Done and open

Done: two whole Hard runs (both won), every fork arm replayed on both runs, two arms played on, and the job's chunks read against play. Open: the findings in the result. The fork chunks must run again on the lift table before the forks close. Most important are the 720 cruise (LN296, LN347), the debt let-off under owes (LN324, LN373), and the screen faults in surprises 2, 3 and 8.
