# T5 r3 p0 looker-rules: notes

- Start 2026-12-11. Late notes read: LN6..LN41 (LN41 new since launch list; placed T5, the r3 fixer's work). Lane: yard-trunk-lanes/harness (branch yard/beast/T5, head 4b1fba001). Scratch: yard-trunk-lanes/beast/scratch/T5/r3/p0/looker-rules.
- Read my r2 report and r2 fixer report. Plan: re-check r2 fixes against rules (R1 ceiling, R2 burst loop, R3 quiet, R4 pleaser, R5 trophies, R6 I Bet I Can, R7 texts), the gate verdict, and LN41's items that are this stage's own.
- Late notes re-read: LN6..LN41, no new rows.
- R1 recheck (ceiling-real.ts): boss now acts under the Ceiling with no bars (short, walked each press; health 70->51->23->dead). Fixed.
- R4 recheck (pleaser.ts): cheered 2, panicked 1, Fright 9 of 8, panic 1. Fixed.
- R5: shop sells two trophies with EMPTY words ("Stunt Mat, 30 gold: "), reward "The Biscuit Tin: " (shop.ts, shop.out). Ask T4-relic-words still open. FINDING (worst 3).
- Synthesis 3's table still 9/10/9 and Never Seen 4 vs pack 12/13/12 and 6; 2.1's As-built box says no card aims at a thing at its nerve (r2 L1 changed). FINDING (worst 2): A3 writes the pool from section 3.
- LN74 boss (boss.ts, 20 dev seeds, hard, Act 1 size): he moves every turn he is on the board in all 7 decks, damage ramps t1->t3; starter 0/20, starter+3 20/20; no first-turn kill. Holds.
- Tally (tally-draw.ts, 20 dev seeds, hard, 160 fights): health lost a fight: starter 16.39, +no-op 16.21, +Tally 15.94, +draw-only 15.94, +days-only 16.22, +Read Me 14.43. Bursts 0/6/36/37/6/57. Draw adds bursts, health ~ a no-op. Lab's -6.5 not reproduced on the 8 fights.
- Routes (routes.ts, 20 dev seeds, hard, full health): at 17/Act 2 health lost a fight plain 13.29, pot 15.38, days 19.04, hype 14.68; unscaled 14.23/13.29/14.10. At 24/Act 3 plain24 9.61 (won 144), pot24 11.91 (150), days24 14.70 (132), hype24 10.41 (145); unscaled 11.39(138)/9.86(140)/9.86(140). No route beats plain; days' scalers cost both sizes. FINDING (LN32, LN37(3), 7.1).
- days.ts: days17 19.04 / Jump Cuts swapped back 16.86 / Day One Hundred swapped back 15.32 (plain 13.29). days24 14.70 (won 132, lost 8 Hall Moths) / Jump Cuts back 10.86 (won 140, 0 moths) / D100 back 13.14 (133, 7 moths). Jump Cut is the Act 3 cause.
- moths-trace.ts (dev seed 1000017, days24 at Act 3): t4 bars 58 holding one moth (push 29); A Week Goes By, Jump Cut (Loud 1) tips moths 1 and 3 from 31 to 32 of 32; push 79 > 58: burst; then a burst at every press (79 each) until dead. FINDING (worst 3): burst loop still decides fights for the reference player (LN90).
- boss-size.ts: Counting Man at forks' Act 2 size beaten 0-2/20 by every deck of 17 (regular and hard); Act 3: plain24 4-10/20, pot24 12-15, hype24 4-7, days24 0. boss-r1.ts: r1's moves 20/20 (plain A2), 19/20 (days A2), 18/20 (plain24 A3); r2's 0, 0, 10. FINDING (worst 3): r2's L2 boss made the grown boss unbeatable at Act 2.
- runs.ts (starter, reference run policy, 10 dev seeds, hard and regular): won 8/10 and 9/10; trophies bought 0 of 20 runs; money left 28 a run; gained 25-52. Trophies 30/50/60. FINDING (worst 2): R5's trophies are bought by no run (LN81).
- ceiling-screen.ts: forecast says short pen keeps moves and rattles twice; never says a short pen with no bars walks out. FINDING (worst 1).
- Late notes re-read: LN6..LN41, no new rows.
- Cause of finding 1 read in value.ts line 216: shortfall 21 <= a turn of the deck's bars 27 (54 in the deck), so loops(need=79) is never asked; burst priced 6 + 0.4 x 21.
- Report written: results/T5/r3/p0/looker-rules.md (findings 1-8, one band item open). Late notes re-read before finishing: LN6..LN41, no new rows. Done.
