# HP check notes

## 2026-12-10 start
- Checker started in yard-hp-a at efe57c540, tree clean.
- Merged origin/yard-hp-b (ccfd10df9; ledger conflict: both sides appended rows; kept A's two and B's L61-dress) and origin/yard-hp-c (8510778e2; clean; C's four bindings L26 L42 L52 B5.23-balance-read taken, every other row as HEAD). origin/yard-trunk = d1fa4c423, already in.
- Only file touched by two builders: harness/ledger/rows.json.
- At the merged head (before my lines): harness 379, brief 84, story 50+1 skipped, intake 116, screen 215, all pass; ledger ok; typecheck fails only games/delve/client (trunk's own table.tsx `follow`).
- bbe32f7fa: the lines left for the merge (SKILL.md balance row; T6 scenes line, 391 words; views.tsx LEAVE; LN21 rebound via yard note on scratch runs). Brief 84 again, ledger ok. Pushed.
- Open asks to harness on the live trunk now: beast T2-plan-settled, T6-scene-line, T6-video-bar (HP's), and T3-caged, T3-zero-say, T3-card-mech, T3-routes-shape (filed 19:07Z mid-unit, committed d1fa4c423); delve T5-chassis-words-r6, LN70-holder, T5-moves-first-turn (uncommitted in the trunk checkout, filed during HP).
- Item 1 (map): scratch game check/map/beast-plan.ts (my reading of synthesis 6 + 7.1 rows), walker walk.ts.
  - As read (hard from story row 4, hard pieces' rows 6-7 from 7.1): 26-29 of 500 maps faulty after 40 tries; the engine throws "4b is a fight with no case" mid-run. content.map-made fails it (right). With hard from story row 7: 500 maps pass, 110,487 routes walked, no fault.
  - Hard rooms a floor: median 1, max 4, 454/500 floors under 3 (count not declarable: "three an act").
  - 500 runs played (expert, random route): 337 won 163 lost; scenes at their rows every run; Stores in 418 runs; Third Chair dealt 10 times, always after Two Chairs closed. Flags = hard rooms passed. One false alarm of my own (a rest taken automatically on a one-way stop before a Stores).
  - Saves on scenes: 120 of 120 resumed to the same screen and end. Players: expert, mid, newcomer, careless, greedy, random all finish.
  - Defect a5b6e6b6d: content.map-made passed a scene on a row no run reaches / in an act the game has not / a follow-up whose first piece no stop deals / a piece row past the map (red test then fix).
  - Defect 8406f9784: text "Ahead:" listed "Fight, 15 gold and a card" three times (spine kinds share a word); one-relic prize said "Take a relic, or leave them" / "leave them". Fixed with map-words.test.ts.
- Item 1 end: every route of 10 maps, 2,030 routes played to the end, 0 missed a scene; 500 random-route runs, scenes at their rows.
- Item 2 (routes): own model lab check/routes/model.ts (some: k1 or k2 starts it; one: k3; needs: k4+k5; self). 20 seeds: some pool-fed 20, one pool-fed 20, needs arranged 20, self self-starting 20; bold.spike-proved fails 20/20 (self-starting + pool-fed). With needs alone it passes (see below). Pre-existing: partner search names a third partner that adds nothing at 10 of 20 seeds (k4 twice, k2, k9, k3): a multiple-comparison at 95% per candidate.
  delve routes at seeds 7, 9, 12 running (out in check/routes/delve).
- Item 7 (plants): check/plants/plants.ts runs each HP plant through the registry. map-kind-never-met passed on stub-map (a rest of weight 0 stood before the last fight on 58% of runs via the generator's fallback): fixed bc1298d8f (study kind), test red then green.
- Item 5 (scenes): own painted scenes check/scenes/paint*. Screens folder reads scenes beside it; busy scene fails (50.2%/41.7% over 22.2%/26.7%); grey scene fails on hues (1.00 < 1.76); calm passes; references with no scene reading fail ("a scene read against no line").
- Item 2 delve: seeds 7, 9, 12 on the trunk's delve (= 507ba8764 for games/delve): Drive Home pool-fed at each; alone 2.07/2.01/2.02; pooled 3.25/2.44/2.28; hands 15 of 24 (63% [46,77]) / 15 of 48 (31%) / 23 of 96 (24%). Same verdict as A's seeds 1-6. The share's spread over seeds is wider than its own interval (63% [46,77] vs 24%): the interval counts the hands' draw, not the quick fights' draw.
- Item 3 (route band, own runner check/routegain/gain.ts, 100 Hard seeds, t2): fixed plan (hard rooms passed climb to the boss): planned 48% won vs random 72%, gain -24 [-33,-15] -> FAIL (the planner routes round hard rooms and meets them at the boss; routeFeatures does not count a stop walked past). hurt (x2 hits): 0% vs 0%, HP 56.9 vs 47.7, +9.3 [6.2,12.3] -> pass. flat: 100/100, HP 60/60 -> fail. flat hurt: 2/2, HP 59.0/59.0 -> fail.
- Item 9: the trunk's ledger + my late note filed twice wrote LN32 and LN33: fixed a3160e985 (a late note with no row written again to the same stage in the same words is the one there), test red then green.
- LN24 bind (B's optional) tested on copies: the second run changes nothing.
