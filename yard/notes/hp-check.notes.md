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
