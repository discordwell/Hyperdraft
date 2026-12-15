# T5 r8 p0 fixer notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T5). Scratch: yard-trunk-lanes/beast/scratch/T5/r8/p0/fixer/.
- Read worker.md, brief, three looker reports, r7 fixer report.
- Late notes read at start: 114 rows LN6..LN367. Placed at T5: LN37 LN41 LN42 LN250-LN255 LN354.
- Gate T5.json at 2a9af4a81: all gates pass; bands counts-explained (big noise 19/32) and dud-census (Double Dare) fail; pool-seen advisory fail.
- Worker lock: 6 of 8 held by other labs at start; load ~11.
- Plan: (1) cardWorth for cage+dare cards; (2) Popper reshaped, Nan's three re-read forced; (3) screen/first-timer text fixes
  S1-S7,S11,F1,F3,F5-F8, intro into pack (S2); (4) F2 maps; (5) LN253 Block theory probe; (6) LN250 Show w/o Turn It Up;
  (7) forks re-read where affordable; (8) asks S8,S9,S10 to harness.
- Done (code): cage.cardWorth (value.ts cageCardWorth, op table on the pack's fight), dare.cardWorth (dare/index.ts
  dareCardWorth), moneyWorth(game). Popper now tuning popperLoud (3) / popperNth (1), state popperCount; words from
  popperRule; relic worth by popperTurns. Scratch card-scores.ts prints policy scores.
- Running: nan-arms.sh (6 arms x 200 Hard dev, strongest): popper-any/big1/big2, padlock, biscuit, natural.
- Late notes re-read: 114 rows, unchanged.
- arm popper-any (as built, cardWorth stated): 153/200 won (looker without cardWorth: 144). Picks broaden: Take Cover 68%,
  House 100%, Jump Scare 98%, Air Horn 74%, Encore 18%.
- Done: content/intro.ts (pack intro from bible a1-intro, a1-call; S2), words.exhaust "Used up" (S7/F4/rules-10).
- S6 (typed bare End turn echoed by key) -> ask to harness (protocol echo; read has no fight).
- Nan arms (cardWorth stated, strongest, 200 Hard dev): Popper any-loud 153; Popper first Loud3+ 126; Popper second
  Loud3+ 104; Padlock 123; Tin 106. Paired: big1-padlock +1.5 [-4.4,+7.4]; big1-tin +10.0 [+4.2,+15.8];
  padlock-tin +8.5 [+3.7,+13.3]. Chosen: popperLoud 3, nth 1. Queued: Tin at 5 Hype forced (tin-arms.sh).
- Done text: burst line + forecast (F1), idle Peer Pressure/Unboxing (F3), prize tip (F5), panic total (F7), statuses
  named (F8, plan scalesSaid), Hype note once (S11), Mixed Bag pay (S4), Slam idle (S5), dare 'either' end (S1),
  dare lost lands where room clears (S3). Tests updated in rules/probes-r7/words.
- HOLD map.ts edits (Stores two trophies F6; F2 Hard-free route) until arms finish (arms read the lane's code).
- Tin at 5 Hype forced: 107 vs Tin 3 106 (+0.5 [-3.5,+4.5]): Hype amount is not the Tin's cause. Tin left at 3.
- Stores relics 1 -> 2 (F6), synthesis row amended, map.test updated.
- test/probes-r8.test.ts: 15 tests, all fail on head bd7a3607b (old-run.sh), all pass on the lane.
- F2 (forced Hard maps) -> ask to harness (no content knob guarantees a Hard-free route).
- Filed asks to harness: T5-typed-end-name (S6), T5-shop-text-ends (S8), T5-twin-numbers (S9), T5-chassis-words (S10),
  T5-hard-route (F2).
- Running probes-b.sh: Show at boss-as-rooms with/without Turn It Up (LN250); Block theory arms TC/dead/JS, as built
  and full heal (LN253). No code edits until done.
- Snapshot of lane code at scratch snap/yard (for long sims). forks-run.sh: six forks x arms, 40 dev seeds, from the
  snapshot (finding 6). Synthesis amended: 2.9 big noise row, 3.1 Popper, Never Seen row, scalesSaid row, 13.1 cardWorth.
- LN250 Show at boss-as-rooms (40 dev, reference): as built 13/40; Turn It Up -> Found You! 4/40; Turn It Up with no draw
  (Hype 3, Loud 1) 2/40. Pending: loud3 (draw kept, Loud 3), hype4 (no draw, Hype 4).
- Queued: probe-boss.ts (LN251, boss alone from 50 hp, HD / Steel Bars / dead, 40 seeds); probes-c.sh (findings 3, 9:
  Big Reveal, Cool Down, Double Dare vs dead with Popper or Tin forced).
- Late notes re-read: 114 rows, unchanged.
- LN251 boss alone from 50 hp, 40 dev, reference: A Hundred Days won 33 (locked the boss 8, a called-in thing 23),
  Steel Bars 35, dead card 25. Level within noise; cause of any gap: spent on the first thing in the cage.
- content.map-made (A1's gate): 2 of 500 maps fail (route meets 3 forks < 4), with Stores at one or two trophies alike:
  pre-existing, not this round's change.
- LN250 more: Turn It Up Loud 3 with draw 9/40; Hype 4 no draw 3/40. Added card word drawByHype (no card uses it yet);
  probing Turn It Up as 'Gain 3 Hype, draw a card for every 4 (or 3) Hype' (tiu2.sh, lane code).
- Forks (reference, 40 dev): door-price careless/reference acts: two-a-bar 2/28, one-a-bar 20/40, no-held-door 0/40.
  cell-bars every: careless 2, reference 28 (same as two-a-bar). Reference at two-a-bar pays 3.9 health a fight.
- LN250: Turn It Up 'Gain 3 Hype. Draw a card for every 4 Hype.' Show 12/40 at boss-as-rooms (built 13). Pending
  every-3 arm and the Volume with/without Encore. Block theory: TC vs dead +22.0 [+16.2,+27.8] runs won as built.
- cell-bars on reference: every careless 2 / ref hpLostWon 13.36; needed careless 16 / 11.68 (r5 pattern again).
- left nothing: slow rise -2.60, ref 28/40.
- probes-c stopped (would read the lane while Turn It Up may change); relaunch after the card decision.
- LN250: every 3 Hype -> 18/40 (a free draw plus more: its own 3 always draws); every 4 -> 12/40. Chosen every 4 (the
  draw is paid by the route's count). Applied in the lane (cards.ts, tests). Volume: built 5/40, Encore -> Found You 1/40.
  Probing Encore 'draw a card for every 3 (4) points of big noise this turn' (drawByNoise, new word).
- probes-b stopped and the four arms left rerun from the snapshot (probes-b2.sh) so they read the tc/dead arms' code.
- Late notes re-read: 114 rows.
- Encore by big noise (every 3) -> Volume 2/40 (built 5): not taken, word removed. Turn It Up every 4 applied; scalers 22.
- door-price opened as variant no-held-door (variants/no-held-door.ts, forks.json), ask T5-held-door-search.
- left: nothing -2.60/28, quarter -2.16/11, half -1.42/1, bite -2.27/12 -> nothing stands. hype-rule: named
  show 13 makers 0 (0); aimed 8/3 (0.375) -> named stands. cell-bars: every stands (r5 reasons).
- Report drafted at results/T5/r8/p0/fixer.md with PENDING blocks (Block, census, forks, open, left, done).
- old-run.sh: all 16 probes-r8 tests fail on head.
- LN253: TC vs dead +22.0 runs [+16.2,+27.8]; JS vs dead +18.0; TC vs JS +4.0 [-1.2,+9.2]; health lost a fight TC -1.64,
  JS -1.02 (carried), healed TC -1.99, JS -1.19; healed runs saturate (200, 198, 200). No price moved.
- Forks: push third show 13 volume 5 best plain 2 (6.5, 2.5); half all 0 -> third stands. draw-back put-back 0, free
  0.70 -> put-back stands. Closed forks' 'reread' written in forks.json.
- Findings 3: Popper fixed: BR +6.0 [+2.0,+10.0] runs (+0.07 fights), CD +5.5 (+0.09); Tin fixed: BR +10.0 (+0.41),
  CD +19.0 (+0.71). Pending popper-ddare.
- Double Dare, Popper fixed: +8.5 [+2.9,+14.1] runs, +0.18 [+0.03,+0.33] fights: pays.
- Final: tsc clean; beast 23 files 490 tests (22 fast 484 + soak 6); card-words, count-twice, act-seams, board-ways,
  harder-pays, scales-said, scales, contract pass. Report written: results/T5/r8/p0/fixer.md.
