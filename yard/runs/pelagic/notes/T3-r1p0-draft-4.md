# T3 r1 p0 draft-4 notes

- Started. Lane: the gameplay lane of pelagic (branch yard/pelagic/T3). Late notes read: LN2001..LN2057 (57 rows).
- Output: docs/yard/pelagic/mechanic/draft-4.md (lane), report run/results/T3/r1/p0/draft-4.md.
- Read: worker.md, brief, late notes (LN2001..LN2057), X4-contract.md, story synthesis, research.md sections 1-3, 7-11.
- Gate (graph.ts T3): module contract fits (X4-contract); three or more growth systems (L9); risk module writes none of the defining module's state (L62).
- Scratch: the seat's scratch folder printed by `pnpm yard stage scratch T3 ...`.
- Design direction chosen (after weighing a food chain, Maren's arms, a get-past life total): the defining mechanic is the Light: only followers in the lit places of the pool can strike or guard; the light from above shrinks each depth (Blue 3, Sparks 2, Bottom 1); the gang makes its own (Glow). Foes lit or dark: a dark foe hides its intent (answer: a flash, or its own strike lights it). Risk module: Ink (Maren's own dark), billed in cards next turn, rising each ink in a fight (LN180).
- Archetypes: Glow school (scaler: lit followers; partners: light makers), Drift fall (scaler: falls this fight; partners: fodder and small kills), Heat vents (scaler: Shell or guards made; partners: lures and shells).
- Read mana.md section 7 and ran table.py answer (starter of 9 generic spells: 5 sources, curve 1.4). The sim's button uses the same fit (R3 share) and splits by pips.
- Next: write the throwaway sim (sim.mjs) in the seat's scratch folder: fight rules, intent foes per the story's cases, random/greedy/search players, runs, routes three ways, waiter, L26, foe fork arm.

## 2026-12-19, sim built and calibrated
- sim.mjs (scratch): the Light fight (lit places = depth's own 3/2/1 + made light), Ink risk module, intent foes for every story case, players random/greedy/search/waiter/noink, runs over the map shape, button, reward lean, keepsakes, kit at Carmine.
- Fixes on the way: foes went dark two turns after acting (lit rule now !dark || litUntil >= turn); search over-inked because the leaf did not price the next turn's bill (now priced).
- Calibration (the sim's own, not a target): foe health x0.6/0.65/0.7 and damage x0.4/0.45/0.5 by act. At full numbers every run died in Act 1 (normal fight cost 19 of 60). At these, 12 runs a arm: search focused 6/8/5 of 12 (glow/drift/heat), search any 4, greedy 2, random 0.
- The searching player's unspent cards at a turn's end are tricks with nothing to act on (Heavier, Thicker Shell, Scalding Water, a Look kept to pair). Followers are always cast.
- readings.mjs: cases (every player on the story's cases), look (L26), runs (10 arms), spike (routes three ways vs routes.line), wait (LN180 arithmetic). Dev seeds from 1000, confirm from 50000, same counts every arm. Running.

## 2026-12-19, what the readings changed in the design
- First spike reading (gang as cards): the starter's early turns were slow (summoning sickness), base 1.21 a turn, so any deck "grew"; drift cleared alone (falls of any kind counted, foes' too).
- Changes, each measured: (1) Bosun and Whisk start every fight on the floor (the story's companions, drawn as themselves; Glim's fight without Whisk). Base rose to about 2.3 a turn; the starter's own late/early 1.19, the starter plus four non-scalers 1.48: the light caps a board that stays, so the board does not grow by itself. (2) Drift's count is falls in the dark only (the gang's own doings: drifters, sacrifices, Brittle Star's arms), not falls to foes. Drift alone fell to 1.22. (3) Salp Chain makes three drifters; Brittle Star sheds a drifting arm each turn in the dark. (4) Chimney Crab strikes with twice its Shell; Gulper +2/+2 a fall; Bright Shoal +3 attack per made light past the first; Glare 3 per made light past the first.
- Dev seeds, final spike (to be confirmed): partners glow ~3.0, drift ~3.2, heat ~2.6; alone 1.2-1.65; filler 1.4-1.5; hands of three over the line 5/40, 3/40, 5/40.
- Run calibration kept at foe health x0.7/0.75/0.8, damage x0.5/0.55/0.6 (the sim's, not a target).
- Rerunning every reading on the final sim (dev from 1000, confirm from 50000).

## 2026-12-19, LN154 and the final readings
- Stalls at turn 40 (search, 4 of 350 cases): Shell foes against small strikers, the one that hasn't eaten healing at each fall, and decks with no cards left (the sim never took the spent pile back). Fixes: a foe's Shell cracks by one at each hit; Hunger (+1 a foe each time its round comes round); the spent pile comes back when the draw pile is empty. After: 0 of 350 for the searching player on both seed sets; the waiter 4 (1).
- Payoffs: Bright Shoal +3 per made place past the first; Shine In Their Eyes 3 per made place past the first (pool-fed share fell from 11/40 when Shoal Leader glowed and from 7/40 with "every made place").
- Calibration final: foe health x0.65/0.7/0.75, numbers x0.45/0.5/0.55.
- Final readings (out/ in the seat's scratch folder): cases 350 fights a player; runs 100 an arm; spike 2 seeds a long fight, 40 hands. Dev from 1000, confirm from 50000.
- Results: runs won dev (confirm): School 84 (82), Fall 32 (29), Shell 32 (30), by card 23 (30), random draft 18 (23), greedy 5 (6), random 0 (0), waiter 0 (0), no ink 11 (11), no button 1 (4).
- Spike with partners dev (confirm): School 2.65 (2.27), Fall 2.90 (2.84), Shell 2.72 (2.53); alone 1.08-1.45; filler 1.21-1.42; Shell's hand share high end 0.21 (0.24).
- L26: no measured effect of the second Look's draw. Deeds of search wins: through 20, untouched 17, three lit 60, three on the floor 92.
- Wrote docs/yard/pelagic/mechanic/draft-4.md (lane). Late notes reread: still LN2001-LN2057, nothing new.
