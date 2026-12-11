# T5 r3 p0 fixer: notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T5, head 4b1fba001, clean at start). Scratch:
  yard-trunk-lanes/beast/scratch/T5/r3/p0/fixer.
- Late notes read at start: LN6..LN41 (36 rows). LN41 is this round's: chassis lines -> asks to harness; later content
  -> asks to gameplay for that stage; route readings, Tally, S13 words done here.
- Inputs: looker-rules (8 findings + band item), looker-screen (S7, S13..S20), looker-first-timer (N1..N14).
- Baseline: games/beast 316 passed, 2 expected fail.
- R1 (burst loop): traced days24 moths dev idx 2 (seed 1000017). The looker's cause (line 216) is not it: the scarecrow
  put both moths at their nerve at t4's start; t3's leaf priced the held pen as holding, with half the deck's bars to
  come, though the draw pile held 25 bars of loud cards (each loud card adds panic to a thing at its nerve). Fix
  (value.ts): `barsNext` (the next hand's bars from the draw pile, net of the panic its noise adds), and a burst at the
  next press priced (loops -> the fight). Trace now: shuts at t3, waits, wins with 0 lost. Second cause found on pot17
  (moths idx 9): `coming` missed a thing the scarecrow brings within the pot's reach; now the press's own run on the
  scarecrowed board. days24 moths bursts 8 -> 1 of 20; pot17 burst fights 5 -> 3 (old leaf 2). Probes: trace.ts,
  find-burst.ts, leafdbg.ts, value.old.ts (LEAF=old), routes-a.out.
- R2 (boss): boss-var.ts. Act 2 plain17 0/10 for every count variant (c2, alt, low); r1's moves 9/10. Act 3 beats him
  more than Act 2 (24 cards vs 17).
- Late notes re-read: LN6..LN41, none new.
- R2 decided: boss 14, 17, 8x2, 13, Counted 2 a move (vk). Theory: the count's total grows with the square of the
  fight's length; tested: r2 base with no count beats Act 2 (plain 14/20), count 1 -> 3/20, count 3 -> 0. Act 1 hard: 13
  cards 20/20 (15.7 lost), 17 cards hurt 14/20 (5 lost), starter alone 5/20; Act 2: plain 5, pot 10, hype 8, days 0 of
  20; Act 3: 8..20 of 20. Heavier openers (vl, vm) cut Act 2 to 0..2 for plain/Hype. F3 test sample 6 -> 20 seeds.
- Words done: scarecrow told and forecast (S15/N4), Indoor Voice hush event and view line (N2), found event and hidden
  note (N6), burst note and "so the door cannot be shut" (N1/N8), press-Fright source named (N3/S17), push at the run's
  moment, count-up door and chalk (S18), lock told once and the door line past 100 (S19), Stunt Mat (S20), "my next
  turn" (S13), forfeit line, Riled never ticks (N10/S13), pot/Hype shown when named (N5), Ceiling walk-out (R8).
- R4: core RelicDef.says + relicText; trophies carry their words.
- Late notes re-read: LN6..LN41, none new.
- Tests: games/beast/test/probes-r3.test.ts, 17 tests, each checked failing with HEAD's file put back (swap.sh). Pins
  updated in words, press, dare, pack, probes-r2 (S1 finder), probes-findings (F3 20 seeds).
- S7 fixed in protocol names.ts (play by name alone; aimed and untargeted refusals). Protocol tests 240 pass.
- Strongest plain decks at Act 2 (decks.ts plains17): draw 159/160 (9.69), steel 158/160 (10.13); the forks' plain
  145/160 (12.63). Running routes-c17 with them.
- Late notes re-read: LN6..LN41, none new.
- Draw list with a comma name (S13) fixed in protocol narrate (semicolons only when a name holds a comma). Test added.
- Asks filed (14): to harness T5-wayin-case, T5-clear-line, T5-status-count, T5-trophy-leave, T5-foe-names,
  T5-hit-forms, T5-close-speaker, T5-card-now, T5-offer-gloss; to gameplay stage A4 T5-nan-take, T5-walked-hard,
  T5-gus-early, T5-barricade-close, T5-room-story.
- Late notes re-read: LN6..LN41, none new.
- R5: runs-a.out: 0 trophies bought in 20 runs (hard 9/10 won, regular 8/10). Cause read in code: the run policy prices a
  relic by its passives (sim policy.ts relicFeatures); a trophy has none, so it scores 0. Ask T5-relic-value filed.
- Fast suite: 288 files, 4791 passed, 2 expected fail (fast-1.txt). tsc clean for core, protocol, sim, players, wiki, beast.
- Late notes re-read: LN6..LN41, none new.
- R7 Tally in the starter (tally-a.out, hard, 160 fights): starter 16.03 lost a fight; + a dead card 15.02; + Tally
  14.74 (its draw is all of it: draw alone 14.74, days alone 15.03); + Read Me the Rules 12.80. A card that draws is
  worth more than one that does nothing (LN32 holds); the extra card drawn adds bursts (56 and 65 in 160 against 0).
- Finding 3 theory (usage.ts, days17 at Act 2, 80 fights): Jump Cut played 365 times, 315 to no effect (no one behind
  the door or no days); A Week Goes By 396, 318 chalking nothing; Day One Hundred played 19 times, left in hand 230.
  The days count rarely rises: days rise only by a held door, and an ordinary fight shuts as soon as the pen holds.
  The synthesis rejected days on any pen (14.4: the door locked in 208 of 320, plays-everything won 97.5%).
- Late notes re-read: LN6..LN41, none new.
- routes-c17 (new boss, mended leaf; Act 2, hard, 160 fights each): plain 145 (12.63, boss 5); draw 159 (9.69, boss
  19); steel 158 (10.13, boss 19); pot 148 (14.54, boss 10) vs unscaled 139 (14.37, boss 0); days 140 (17.89, boss 0)
  vs unscaled 140 (13.29); hype 148 (13.78, boss 8) vs unscaled 140 (13.63, boss 0). Pot and Hype scalers give the boss;
  days give nothing. No route deck as the forks build it beats the strongest plain decks.
- days17 variants: D100 +4 16.10 (from 17.89); Jump Cut quiet 17.94 (no change); leaf HOLD 15 worse (19.59), DAYREAD 0.3
  17.63: valuing a held door more does not lift it. Running: Jump Cut on any pen (jc-any.out), routes with Read Me the
  Rules (routes-rr17.out).
- Late notes re-read: LN6..LN41, none new.
- Finding 3's real cause (trace days17 boss idx 0): days 0 all fight; each moth shut the turn it ran in. The leaf's
  `safe` read the Counting Man loose at 19 of 225 as the biggest thing the pen must take, so every held moth was 0.8 of
  a catch and the shut won. Fix (value.ts): only a thing within a turn of the deck's noise, aimed Fright and scarecrow
  counts (`near`). Probes (value.var.ts, BIGNEAR/NEARK/NEARSCARE): noise-only near cost starter+3 at Act 1 three boss
  fights; with aimed Fright: Act 1 starter 148/160 (15.84; was 145, 15.50), starter+3 159 (2.99; was 160, 2.58); Act 2
  days 156 (boss 16/20; was 140, 0), pot 151 (14), hype 154 (14), plain 145 (5). The days17 boss trace now holds both
  moths, chalks 97 days and Day One Hundred lands 97 on the boss. D100 +4 and Jump Cut quiet not taken (no need once the
  route plays; Jump Cut on any pen read no change). value.test mothAndEyes moved the eyes to Fright 14 (within reach).
  Test "R3 ..." in probes-r3 (fails with the old biggest).
- Killed my stale probes (plains24, rr17: old leaf). Final readings running: final17.out, final24.out.
- Late notes re-read: LN6..LN41, none new.
- final17 (final leaf and boss; Act 2, hard, 160 fights): plain 145 (12.81, boss 5); draw 159 (9.90, boss 20); steel 158
  (9.90, 19); pot 151 (14.54, 14) vs unscaled 142 (14.44, 3); days 156 (15.64, 16) vs unscaled 140 (13.34, 0); hype 154
  (13.51, 14) vs unscaled 140 (13.73, 0). Each route's scalers win the boss its unscaled deck does not; no route deck
  beats the strongest plain decks (they win the boss too, losing less).
- Fast suite again: 288 files, 4792 passed (fast-2.txt). Gate running (gate.txt).
- Late notes re-read: LN6..LN41, none new.
- Gate: bold.far-stronger untrusted at 1.3 (same cause); measure moved out of the lane to gate-lab/, tracked files put
  back from HEAD. Soak test passes. Final Act 1 boss (final leaf): starter+3 19/20 (16.5), starter 8/20, 17 cards hurt
  14/20. Act 3 (12 seeds): every deck 94..96 of 96. Tally in the days deck for a Surprise: 14.46 (15.64), boss 19.
- Report written: run/results/T5/r3/p0/fixer.md. Late notes at last read: LN6..LN41 (36 rows), none new. Done.
