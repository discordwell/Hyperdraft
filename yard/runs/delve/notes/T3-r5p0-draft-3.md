# T3 r5 p0 draft-3 notes

- 2026-12-10: started. Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/T3/r5/p0/draft-3.
- Read worker.md, the brief, late-notes LN1..LN71 (first read).
- Scratch copy of the lane's yard/ (lane head b466a9722) with probe switches: T3R5_COURSE (driveOf, temperOf, foldOf,
  kindShape), T3R5_STARTER, T3R5_RARITY, T3R5_FELL, T3R5_BOT; drive.ts records damage by card (round 4's hunk).
- As built, strong player, Hard, dev 0-99: 30% wins; dev 0-39: 25%, Act 1 97.5%, Drive Home 60% of health off foes.
- Finding: routes.one-route's note says a route the starter carries rides every deck (rides() reads the whole deck).
  So the starter must not hold a scaler and its partner. Drive Home in the starter with Cairn/wall partners fails it by
  construction.
- First package (DH counts Cairns; Temper/Fold count Hones/walls with n(n-1)/2; starter's DH -> Hone; DH rare):
  bare 0% wins, Act 1 62%; each route started with its scaler: build 1%, edge 0% (Act 1 11%), mason 0% (Act 1 1%).
  A spike whose first partner buys nothing is a dead block that rings: the mason runs drag and drown in arrivals.
- Linear/rising shapes: build 1%, edge 0% (the pilot never lays Temper early), mason 1% (Act 1 59%).
- Lesson: removing DH's free 3M leaves every route short of the power the game is sized for.
- Re-read late-notes at this append: still LN1..LN71.
- Direction taken: the starter carries no route (three stones: Cairn, Hone, Drystone Wall in place of Drive Home);
  Keld's first-morning choice (story 6.2) deals one of the three route scalers. Each scaler counts its own kind:
  Drive Home the Cairns standing (rising, never under M), Temper the Hones carried (rising), the Fold the drystone walls
  standing. The leaf (the player) prices Temper over the edges it reaches and the Fold over every wall.
- Meadow sized 0.8 health, 0.9 hits (the bare starter then clears Act 1 in 100 of 100 dev runs).
- Routes measure, package at seed 1 (frozen copy, ~10 min): DH alone 1.13 / filler 1.20 / Cairn x3 9.92 arranged;
  Temper 1.23 / 1.40 / Hone, Hone, Sledge 12.85 arranged; Fold (rising, per 8, every foe) alone 5.78 self-starting.
  Fix: the Fold's first wall buys nothing (pairs), measured next.
- Whole runs, package, 200 dev seeds, opening choice emulated by --start: build 7.5%, edge 8.0%, mason 4.5%, bare 0%.
- Late notes re-read: LN1..LN71, nothing added.
- 200 dev, opening choice emulated: build 7.5%, edge 8.0%, mason (rising, every foe, per 8) 4.5%, bare 0%.
  Drafted without the choice: build 3.0%, edge 3.0%, mason 5.5%.
- Fold settings vs the routes measure at seed 1: rising every per 8 alone 5.78 (self-starting); rising every per 4
  alone 4.06 (self-starting); linear front per 8 alone 2.18, filler 2.32, walls x3 6.33 (arranged). Whole runs:
  linear front per 8 1.5% (wall:4), 2.5% (wall:5, brace:2); first wall buying nothing kills Act 1 (42%).
- Decided Fold: linear (its number is the drystone walls standing), mend 8 more a point, strikes the front foe.
- First minute (fork fell-turn's runner, Hard, dev 20): as built a 46.2% b 4.6%; package a 32.7% b 5.8%; package at
  the meadow's built sizes a 32.1% b 4.4%. The loss is the starter's: Drive Home was its order card. Open.
- Examples narrated: edge route at fight 8 (Sledge 6 tiers up, 130 to each eel); build route at the Great Tor
  (two Cairns and a Hone: Drive Home 3 tiers up, 72).
- Running: confirm 1500-1999 batch; routes measure at seeds 6 and 7 on the frozen copy.
- Routes at seed 6 (two filler draws hold a wall): DH 1.11/1.25/10.26 arranged; Temper 1.20/1.84/11.71 but joined to
  Light the Room's self-starting route (LtR named Temper a partner); Fold filler 2.77 self-starting. Separate arranged
  routes: 1 (seed 1: 3). The Fold's linear count jumps with one random wall.
- Confirm 1500-1999: as built bare 32.2%; package bare 0%. (rest running)
- Draft doc written: lane docs/yard/delve/mechanic/draft-3.md (placeholders for seeds 6/7, players, confirm).
- Late notes re-read: LN1..LN71.
- Confirm 1500-1999 (500 each): as built bare 32.2%; package bare 0%; cairn opening 9.2%, hone 6.2%, mason 4.2%;
  drafted 7.4%, 2.4%, 5.0%. DH 55.9% of damage in cairn wins; no hone or mason win holds DH.
- Routes seed 7: DH arranged; Fold arranged; Temper filler 3.06 self-starting (draw with two Hones). Separate: 2.
- Three players (dev 100): random 0% Act 1; greedy = beam 1 (the engine's "greedy" bot plays as t2 here, since the
  turn is one action) Act 1 1-5%, 0 wins; searching beam 60: 3-8% wins.
- Tried and dropped: first stone buys nothing for Temper/Fold with the first morning dealing scaler+stone: mason Act 1
  42-47%, hone 2%; cairn 12% (dev). Kept the measured package.
- Running: routes seed 3 (DH's worst Cairn draws).
- Routes seed 3: DH 1.13/1.71/9.68 arranged; Temper arranged; Fold filler 2.57 self-starting. Separate: 2.
- Filed ask T3-greedy-turn (harness): the sim's greedy bot plays as t2 on a one-action turn.
- Report written: run/results/T3/r5/p0/draft-3.md. Draft: lane docs/yard/delve/mechanic/draft-3.md.
- Final late-notes read: LN1..LN71. No process left running.
