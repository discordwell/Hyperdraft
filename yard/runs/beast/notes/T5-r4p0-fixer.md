# T5 r4 p0 fixer: notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T5, head ba1375752, clean at start). Scratch:
  yard-trunk-lanes/beast/scratch/T5/r4/p0/fixer.
- Late notes read at start: LN6..LN42 (37 rows). LN42 is this round's: one thing in the game (route decks a strong
  player builds vs the strongest plain decks of their size, retune until each route gives something they do not, cause
  of each change written and tested, no cap on a plain card) and one ask (pot bursts from the turn search, with seeds).
  LN42 outranks the brief's "fix every finding": the screen and first-timer findings stay open for the next round.
- Ask T5-search-order filed (LN42's one ask): the search's order fault behind the pot deck's bursts, with the looker's seeds.
- Leaf mend (finding 2) in lane value.ts: HOLD_PRICE and HELD_CARD gone, dayAdd counts only days adders. Act 1 set11 (r11-m0.out): Head Count 150/12/15.84, Jump Cut 151/11/14.23, Everybody Back In 146/6/15.64 vs dead 150/10/15.60. JOINT term (finding 4) tried (r11-m0j.out): Found You! up (156/16) but Head Count and Tally worse; not taken. Test probes-r4 R2 (2 tests).
- Usage at Act 2, old leaf, 10 seeds (use2-base.out): Hype deck: Unboxing played at Hype 3.9, Crowd Barrier at 6.2, Megaphone at 2.7, highest Hype a fight 9.4 (theory: adders too small). Pot: pot at Heard 10.4, at Raise 13.6, highest 39.8, lured 164 took 2618. Days: highest days 56, 20 locks in 80, D100 at 38 days with 748 panic.
- Act 2, 20 seeds, mended leaf: draw 159/20/9.90 (boss 50.8); pot 14.54; pot-a 15.42; days 15.41; days-b 157/18/11.23 (boss 45.8); hype 154/14/13.51.
- Retunes screened (Act 2, 20 seeds): prize 8 -> forks' pot 159/20/10.04 (boss 40.2); pot-d (raise, heard, prize x2, steel x2, TC) 160/20/8.78 (boss 39.6); pot-d unscaled 145/6/13.75. Wait For It 4 Hype -> forks' hype 160/20/10.32 (boss 42.2); hype-c (no TC) 15.37; hype unscaled 140/0/13.73. Week 10 days -> forks' days 14.95 (small).
- Days traces (tr-days-*.out): drain t4 at 52 days keeps Day One Hundred (hands 1 short: it would push 21+51 past its nerve); boss: D100 at 32 and 84 days, lock at t7-8 with health 2 and 10. Theory: D100's count lands as panic on any thing near its nerve, so it is kept in hand exactly when the count is high. Trying D100 to-nerve (no thing past its nerve).
- Strongest plain at Act 2 is plain-c (Found You! x2, Steel Bars x3, Take Cover x2): 159/19/8.91; steel 158/19/9.90 (boss 46.1); plain-e/f/g read.
- Hype: Wait For It 4 + Crowd Barrier 3x Hype: forks' hype 160/20/8.49 (boss 32.6); unscaled 140/0/13.73. Wait 4 + Unboxing 4: 10.57 (no better than Wait 4 alone, 10.32): bars are what the route lacks, not Fright.
- Pot: prize 10 pot-d 159/19/8.00 (boss 37.1); prize 8 pot-d 8.78; pot-f (no Take Cover) 14.56.
- Days: D100 to-nerve on the forks' days 15.51 (no change; unscaled 13.34, boss 0). Running Week 10 + to-nerve, days any-pen, Week 10 block 6 on days-c and days-b.
- Pot prize 8: pot-g (raise, heard, prize x2, steel, TC x2) 159/19/6.26 (boss 30.8); pot-g unscaled (FY + Steel for raise + heard) 159/19/7.97 (boss 43.1).
- Hype Wait 4 + Barrier 3: hype-h (barrier, unboxing, wait x2, steel, TC x2; no Megaphone) 160/20/5.87 (boss 27.9); its unscaled (Steel + FY for barrier + unboxing) 159/19/7.79; hype-g (with Megaphone, no Steel) 7.98; forks' hype unscaled with FY x2 + Steel 12.77.
- Quiet Block decks read strong: plain-h/i/j (Take Cover x3) running to find the strongest plain deck honestly.
- Days: any-pen days-c 10.54; Week 10 + block 6 12.29; Week 10 + to-nerve 14.71. Running D100 x2 to-nerve and Jump Cut x3 (probe tuning keys dayHundredTimes, jumpCutTimes in the lane, to be removed or made the cards' own numbers).
- Tests written first (probes-r4): pot (prize, prize, raise lure a fresh Act 2 moth) and Hype (Crowd Barrier after two Wait For It beats Steel Bars) fail on the lane before the retune.
- Pot at Act 3 (prize 8): 24 cards pot24-g 1.42 (boss 6.8) vs plain24-c 1.91 (9.8) vs unscaled 1.74 (10.2); 17 cards pot-g boss 5/12, 17.14 vs plain-c 0/12, 17.00, unscaled 0/12, 16.22. Pot decided: prize 8. Lane cards.ts: prize 8/11, Wait For It 4/6 Hype, Crowd Barrier 3/4 a Hype (Hype decided at Act 2; Act 3 running). Biscuit Tin pin 10,15 -> 16,24.
- Days, Act 2: days-c base 14.90; D100 x2 to-nerve 14.80; Jump Cut x3 on forks' days 14.26 (boss 46.1); Week 14 + to-nerve 13.90. Guards 10.4 in every variant: the days cards do nothing in a short fight. Running a combined variant, Act 3 days with Jump Cut x3, and a guards trace.
- Strongest plain at Act 2 is now plain-h (Found You!, Steel Bars x2, Take Cover x3, Hold the Door): 160/20/5.79 (boss 34.8); plain-i 6.90. Quiet Block decks lead. Route builds with Take Cover x3 running (pot-h/i, hype-i/j, days-d/e).
- Plays-everything at Act 2 (pe-2.out, retuned): plain-c 19/160, pot-g 11, hype-h 43 (27%), forks' pot 23, forks' hype 2: all under 7.2's 40.3%.
- Hype at Act 3: 17 cards hype-h 94/96, boss 10/12, 13.56 vs plain-c 84, 0/12, 17.00, unscaled 0/12, 16.41; 24 cards hype24-h 1.14 (boss 4.0) vs plain24-c 1.91 (9.8).
- Days: combined (Week 10 days block 6, Jump Cut x3, D100 x2 to-nerve) days-c 14.90 -> 11.24; D100 parts add nothing (Week block and Jump Cut carry it). Act 3 17 cards with Jump Cut x3: 27.31, boss 0/12. Guards trace: days chalked 9 by the fight's end; the scalers are dead slots in a short fight.
- The strongest plain deck is a quiet Block deck: plain-m (Found You!, Steel Bars, Take Cover x4, Hold the Door) 159/19/4.34 at Act 2 (boss 28.5); at Act 3 with 17 cards 88/96, boss 4/12, 11.28; with 24 (its finds twice) 0.11, boss 12/12.
- Hype (Wait 4, Barrier 3) with Take Cover x3 (hype-i: barrier, unboxing, wait x2, TC x3): Act 2 160/20/4.09 (boss 24.0); unscaled 145/5/9.07. Act 3 17: 93/96, boss 9/12, 9.57 (unscaled 0/12, 13.44). Act 3 24: 0.45 vs turtle 0.11.
- Pot (prize 8): best Act 2 pot-g 6.26 (pot-i 6.78, pot-l 12.81, pot-m 9.95, quiet Raise 7.42); Act 3 17 pot-i boss 7/12 (14.80), pot-g 5/12 (17.14); Act 3 24 pot24-g-m 0.57. Trying prize 10 and Heard 4 on pot-g, pot-i.
- Days: left as a cause found and not mended (dead slots until a thing is held; the one lever that moved it, days on any pen, reverses promise 9). Probe switches removed from the lane.
- Beast tests (no soak): 335 passed, 2 expected fail. Swap check: probes-r4's 4 tests each fail with HEAD's value.ts or cards.ts.
- Pot: prize 10 pot-g 6.66, pot-i 6.47; prize 10 + Heard 4: 5.72, 6.14. Kept prize 8 (no lever reaches the quiet Block deck's 4.34; prize 10 buys nothing over 8 on pot-g).
- Plays-everything at Act 2 (pe-2b.out): plain-m 2/160, hype-i 12, pot-i 11. LN32 holds.
- Act 1, one card added to the starter (r11-final.out): prize 156/16/8.53, Wait For It 154/14/12.33, Crowd Barrier 151/11/14.23, Take Cover 155/15/8.78, Steel Bars 160/20/7.03, dead 150/10/15.60. No retuned card passes Steel Bars alone.
- Synthesis: section 3 As built (eight numbers), 7.1 As built (T5 r4) note with the three routes against the quiet Block deck, one-page line. tsc clean for the game. Gate running (gate.txt).
- Report drafted (results/T5/r4/p0/fixer.md); waiting on the gate. days-e (JC, D100, Week x2, Steel, TC x2) 156/16/10.16 is the best days deck; plain-j 6.31.
- Confirm seeds (c2.out, c3.out): Act 2 plain-m 158/18/6.16, hype-i 160/20/3.61; Act 3 17 plain-m 86/2/12.73, hype-i 95/11/10.82, hype-i unscaled 84/0/13.98, pot-i 89/6/13.55. Hype holds on confirm; the pot's Act 3 boss holds.
- Comment-only edit to value.ts while the gate's strength measure ran (the measure had already loaded the files).
- Gate 1: bold.far-stronger failed stale (I edited comments in value.ts and cards.ts while it measured: engine hash moved). Its measure (pre-comment engine): no card carries a deck; starter Steel Bars 1.3x next (bound 0.6), random drafts 1.2x (bound 1.1); prize +5.8 worth in the starter. Gate 2 running (gate2.txt); no lane edits until it ends.
- Gate 2: bold.far-stronger untrusted at 1.3 (T5-credit-fright); no card carries a deck. Measure copied to gate-lab/, lane's tracked lab files put back from HEAD. Soak test 4 passed.
- Done. Report written. Late notes re-read before finishing: LN6..LN42, none new.
