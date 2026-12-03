# mechanics-a working notes

Lens: evidence first. Settle CONFLICTS items touching mechanics (1-8, plus 10-13 where they touch rules/bots/difficulty; 9 and 14-16 out of scope).

## Progress
- [x] read worker.md, brief, BRIEF.md, CONFLICTS.md
- [ ] read research briefs
- [ ] draft
- [ ] check vs Fixed/Deliver
- [ ] replay playtest vs rules

## Evidence extracted (round 1)
- dual-use: 3 steps x ~2 symbols standard; 1-2 combat; elite 3-4 + elite. 2-symbol-accepting steps default; single-type steps cap 2. avg 1.5 symbols/card; ~15% wild; any 3 -> 1 substitution (F9: 72% at 3.3 cards); surplus lost (Marvel/Arnak) vs FaB keep-to-end-of-turn; pocket 1 card test; pressure 5-7 turns (J); ~1 reinforcement/turn; elite adds step or locks step; timers; both-cards ~5% rare exhaust. Home share ~40% (Arkham D).
- card-craft: 5 archetypes one per symbol (Bruiser boot, Legwork mag, Grifter lips, Fixer key, Deduction brain variety). 100 pool 30/50/20; 13/arch, 10 bridges, 25 neutral; ~half home symbol (J). Drunk: >2 costs precision (hand shuffle, known window loses card), blackout at 5. Scry window R4. Adjacency R5: draw order, new on right, edge effects. Variety R6: count categories, 3 of 5. Relics 45-60.
- spire-economy: 3E/5 draw/10 cap; symbols cost 0 energy; 10-card start, 70 HP, 99 gold; enemy budget table; 13 slots/act (6 reg+2 elite+boss+4 actions); rewards 1 of 3; gold 10-20/25-35/100; prices 50/75/150, relics 150/250/300, removal 75+25; rest 30%; 75% heal between acts; 80/57/55 survival.
- gap-run-data: 80/57/55 confirmed (F2). Turns: A1 normal 3, later 4-5, elite 5-6, boss 9-10 (first-run medians). Rewards ~24 per winning run, ~6 normal fights/act. Hazard budget table. HP bands newcomer: normal 3-8% A1, 10-15% A2-3, elite 20-30, boss 35-50. Burning Blood returns 0.4-0.45 bar/act -> noir game lacks innate heal must compensate. Elite case 8-12 symbols, boss 14-20 at 1.5-2/turn.
- leads: 4 days x 2 shifts = 8 shifts; 3 leads open + 2 each morning, cap 4; lifespans 2/4/6 shifts; vanish 70/sour/consequence; spine 3 beats/act. Act1 18/12/9 enc.

## Conflict rulings (decided)
1 room odds: code x1.6 = 12.8% (spire-economy verified code+wiki); only matters as ref for hard mode elite rate.
2 survival 80/57/55 (gap F2 measured shape).
3 act = 12 shifts: cold open + 10 free + boss; 4 action tokens -> 8 encounters/act, 24/run (gap F5 24.2 fights per winning run, ~8/act). Run ~75 min.
4 rewards ~24/run (gap F5 measured 24.1); offers per common ~1.25 on 30C pool.
5 pool: card-craft 30/50/20, 5x13 + 10 bridges + 25 neutral.
6 auto-pick: auto-balance >=90% every arch bot every act (or Prefer +5) AND 2 policies agree; never-pick <5%.
7 encounter length: gap F3 measured (A1 normal 3, later 4-5, elite 5-6, boss 9-10). Maid 3-4 turns.
8 home share 40% (Arkham measured) over 50% (J).
10 custom ops: <=5% (we design to vocab; XMage implements foreign cards).
11 RNG keyed by event (auto-balance); my rolls keyed (encounter, turn, enemy).
12 bots see player view only -> all rule-relevant info public (reinforcement counts, expiry kinds).
13 newcomer per Fixed list; auto-balance curve to hit; llm-players ladder as human check.
9,14-16 out of scope.

## Design decisions
- Filing: all unretained cards in hand filed at end of turn as one batch (spend-the-rest, gap-search rec 1-2). Resolver best assignment. 3:1 substitution. Hunch: 3 kinds +1 Wild, 5 kinds +2.
- Crack checked at filing, before enemy phase.
- Starters 1 symbol each: Jab x3 Boot, Cover x3 Key, Notebook Book, Sweet Talk Lips, Rough Up Lips, Pocket Flask Glass.
- Drunk: -1 at end of turn; Sloshed at 3-4 (draws random position, scry -1, no Hunch); Blackout at 5.
- Statuses: Block, Grit, Focus? (cut), Weak, Rattled, Marked, Stalled, Drunk.
- Playtest plan: T1 Jab Cover Jab SweetTalk RoughUp (choose fight a), T2 Notebook Cover Flask Jab Cover (file 3 kinds -> hunch), T3 trivial crack.
- [x] sections 0,1,2 written (4357 words). Rules numbered 1-70. Next: 3 numbers, 4 archetypes, 5 content, 6 playtest, 7 ops, 8 risks. Budget ~3600 words left.
- fixed relic pool row, rule 9 after-draw hook
- [x] sections 6,7,8 written; need trimming to <=8000 and replay check
- replay pass 1: fixed drunk timing claim, hint tie rule 61 (Mickey hint Key+Glass), objective-becomes-current rule 23, 2.6 min
- [x] Fixed/Deliver check done (added Beside rule 51 for owner's adjacency; renumbered 52-71)
- [x] playtest replay vs rules: fixed (d) damage 0, 1.5 steps, starter-change story corrected
- DONE. ~7981 words excluding table pipes (raw wc ~8700 because of tables).
