# T4 r1 p0 unit-5-pack notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T4). Scratch: yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-5-pack.
- Late notes read at start: LN6..LN40.
- Paths: content/{index,things,statuses,relics}.ts, test/{pack,game,pair,promises}.test.ts, test/game.soak.test.ts.
- Wrote content/things.ts (sim FOES, guard cuts 2, monitor shuts), statuses.ts (shaken never-ticks dealsLess, riled hitBonus sideEnd, + classic grit/exposed/bleeding for the sim leaf), relics.ts (ten trophies, words as data), index.ts (beast-probe, map PLAN, stand-in board leads).
- Decisions so far: tier gold 0 (promise 19), prices a fifth of chassis, startGold 20, studyUpgrades 1, eliteRelicOffer 2, Hard eliteBossHp 11000, junk "Dead Air".
- Asks to file: T4-relic-words, T4-leaf-statuses, T4-map-act-leads, maybe T4-hero-health.
- Late notes re-read: LN6..LN40, unchanged.
- Siblings landed (pen, dare, words, press, map). My tests run: pack 9/9, pair 3/3, game: 3 fail.
- Finding A (conflict): sim leaf reads grit/exposed/shaken/bleeding by key (eval.ts statusValue); without them bots lose every fight in a turn (greedy 0/40, t2 0/40; with them 39/40, 40/40). penCheck (pen/data.ts) faults any overTime status in the table -> mechanic.pen.status on Bleeding; contract probe never runs. Kept Bleeding; ask T4-leaf-statuses. Without Bleeding the contract passes and the sly break is caught (scratch contract.ts).
- Finding B (defect, unit 2's pen/index.ts openingBlock): swap breaks Tier 0 fold (6/139 fight starts; soak t2 seed 2 "events do not add up after upgrade:11"). Fix: move the Block card up. Verified in scratch openfix.ts (6 -> 0). Regression test in game.test.ts.
- Finding C: core loseHp narrated "loses 5 to Bleeding" for Fright -> ask T4-fright-say.
- Run line "Nerve 70/70", "off your nerve" -> ask T4-hero-health. "+0 gold"/"gold" -> ask T4-money-words.
- t2 whole runs: 5/6 won on both difficulties, ~6.5 s each (tier0 on).
- Unit 2 changed penCheck (overTime only where a card or thing puts it on a thing) and openingBlock (move up): both conflicts gone. All 15 beast test files pass; gate passes all five; soak passes (33 s).
- Switched my tests to dev pool seeds. Asks filed: T4-leaf-statuses (amended), T4-fright-say, T4-hero-health, T4-relic-words, T4-money-words, T4-map-act-leads.
- Late notes re-read before the report: LN6..LN40, no new rows.
