# T5 r1 p1 player-model-c: notes

- Started 2026-12-09. Read worker.md, brief, late-notes LN1 to LN26 (no row past LN26 at start).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay (from `pnpm yard stage where T5 --game delve`).
- Four model seats (a to d) share one brief; I am c. Plan: read forks.json and the job's 26 chunks first, then play through `pnpm play:session`.

## Job read (jobs/T5/r1/p0, 26 chunks, dev seeds 0-19)
- fell-turn: orderBeatsRandom 13.6% (as-decided), 14.7% five-blocks, 13.4% hand-one, 13.4% hand-none, 16.3% wall-leaves, 14.6% wall-open. budgetTurn 38.0 / 37.5 / 40.7 / 41.5 / 24.6 / 38.9 %. No arm holds (a) >= 44.8% nor (b) < 8%.
- fell-light: as-decided light worse than both controls (+4.2/+4.5 hp); lamp-free better than both (-1.19/-0.92), lit 64.7%; lit-takes-a-tier lower hp overall but light still worse than controls (+0.39/+0.69).
- spike-bill: Pick clears 0 of 20 Fell acts?! temper bill 13.85 cleared 0; fold/lightroom bills negative, cleared 1.0; lode bill 6.4 cleared 0.65. ring-and-a-half raises temper/lode bill; spike-two-blocks shrinks them.
- walls: guard-first wallStands 47% vs 37%, mason turns same, wallFights identical by deck.
- won-fight: 9.2% of digs on winning turn; 0.36 hp per ore.
- seam-pay: as-decided part 28 / whole 25.75 / none 46.25; pays-whole 21.6 / 26.5 / 51.9.
- course-length: as-decided salt budget 1.7% order 14.6% cards 7 beam 86.7%; hall 2.4% / 29.2% / 8 / 63.5%. 4-4-5: salt 2.0/9.7/6/95.1; hall 3.2/24.1/7/77.4.
- draw: as-decided binds 73/50/37.5% at 4/5/6; fixed-five 66/34/18%.
- dig-price: Fell best ore-as-priced 47.6% (cleared +0.14 vs none); Salt and Hall best = ore-none (cleared flat at 0.2125 Salt / 0.25 Hall in every policy: endHp identical, suspicious). forge-cheaper Fell +0.29 cleared; act-step-sixteen Fell +0.29.

## Play (run 1002103, hard; log at notes/T5-r1p1-player-model-c/play-log.md)
- Fight 1 won T3, 4 ore, 1 hp. Found: multi-card Work must be typed `endTurn:uid@block` (blocks from 0) while the Actions list shows only one-card rows with blocks from 1. Built wall counted as "Exhausted: 1". "Work stops at the kill" + face is last block => the only dig-and-win is Swing/twice on the face (dig out, then hit).
- Act 1 cleared (6 fights, boss at T9 with 8 hp). Findings so far: (1) no forge before the boss nor at the act seam (ore unspendable from the midpoint to Act 2 day 2); (2) no elite offered in Act 1 on Hard; (3) screen "#N reach it" while a Lampstone covers the face; "Noise: ... on the face" with no face; (4) "midpoint must be followed on day 11" vs "day 5"; (5) "Hints: boot" leftover; (6) reward cards arrive at bare; (7) front-foe-never-shies surprise when the back foe becomes front mid-Work.
- Act 2 fight 1 won T6, 0 hp: Raise the Fold + salt-iron wall behind Hone is an engine (wall hits 16, 20, 24, 28...).
- Act 2 cleared. Maren T10 (lowest 19 hp). Fold engine: wall health 348 and hit 64 by T10; empty Works win three fights. Only reach (Spear, Thrust) touches Wren. No elite offered in Act 2 either; forge again skipped before the boss and at the seam.
- Act 3: Household won T5 (18 lost), Kept Rooms won T4 (35 lost on T1 to unread intents). Stopped at Act 3 day 3, hp 31, for budget. Counted over the log: 66 Works (3 empty), Swing 32, Mattock 30, Pick 22, Brace 18, Prop 17, Chisel 16, Grain 13, Wall 12, Hone 11, Fold 8, Muffle 6, Lamp 3, Sledge 2, Light the Room 2. Builds 36, flat walls stood again 21, spike rings 47, loud digs 8, quiet digs 7, arrivals 9 in / 10 never came, props 12 blocks.
- Writing the report next. Late notes still LN1-LN26.
