# T3 r1 p0 judge-rows: notes

- Lane: `yard-trunk-lanes/last-train/gameplay`. Scratch: `yard-trunk-lanes/last-train/scratch/T3/r1/p0/judge-rows`.
- Late notes read at start: LN209 to LN225, LN275 to LN280 (23 rows). Mine: LN212, LN214 to LN219, LN223, LN224, LN277, LN280. LN220 is carried by the brief's lines too.
- Read the five reports. Next: each draft in full, in the lane's `docs/yard/last-train/mechanic/`.

## Drafts read (draft-1 to draft-4 in full; codex to section 17)

- draft-1: end-turn coupling, auto place nearest loco. Sim: search 11.4 vs greedy 19.0 health, bosses 96/73/69 vs 81/50/52. Dining Car reread (after first five) with no as-given test: against LN217's built-as-given. Riders move a car a turn to the cab: check L75 words. Counts: 10 fight counts; agains and drawn-by-train have one payer each. L26 measured (twice beats once, less than first). Turtle measured. Self-play 25% of runs, never a boss. Full vs half: bosses 73% to 0%.
- draft-2: mid-turn lay on any flatcar; highball 2 energy always there; Cinders. Owner's cards as worded (Dining Car flagged F5). Sim: 9.2 vs 20.4, runs 23% vs 0. Bellows (cars ahead), Armour Plate coupled (each car coupled), Flywheel played (each car coupled): laid-last scalers, unflagged. Self-play front-loaded in Act 1 (self-reported). Full vs half 1.6 to 4.3 health: herd pays little. Waiter wins Act 2 87.5%. Town builds "every other turn". L26 argued only. Hook takes a card for the run in 77.5% of fights, mostly starters.
- draft-3: Heat the only cost, no energy; upkeep; Dining Car energy -> Heat; boiler law global. Sim: greedy ~ searching (Devil 25 vs 22). Cars 5% of damage in plain fights. Steam Hammer, Coupling Rod never pay back; Double Shift 9/none. Scald shows no effect in sim. Express = cars ahead (self-reported at spike line). Waiting free at Devil. LN280 (3) on 23 and 16 turns.
- draft-4: run after draw; coupled card runs at once; back only; fitted cars start coupled; herd kicks from caboose; red line 8 highball; scald. Sim: 108 vs 68 of 200 runs. Steam pool-fed 9/24 (self-reported); Crew under. Nothing played still wins 94/86/85% of fights; after self-play state only 43% of turns differ (16 of 37). No turtle sim, no soft-lock search. Boiler's price and scald both bill held Heat. Core: one M + four S.
- codex: seam after place 2; mid-turn install any place; Whistle in cab; Bearing Wear; Brands, Spooked. Sim 84 games a player. Read the rest next.
- Late notes re-read at this append: 23 rows, unchanged (LN209 to LN225, LN275 to LN280).

## Report written

- Codex read whole (sections 18, 19, decisions, open). Its sim output holds the 960 and 918 peaks (lines 21, 176 of its `output.txt`).
- Ledger words read for L75, L76, L26, L21, L62, LN139, LN154, LN172, LN174, LN177, LN180.
- T3 asks in `run/asks.jsonl`: `T3-run-after-draw`, `T3-drawn-this-turn`, `T3-lose-for-run` (to harness), `T3-act3-marks` (to words), all open. None to gameplay. I filed none.
- Rank: draft-2, draft-1, draft-4, draft-codex, draft-3. Report: `run/results/T3/r1/p0/judge-rows.md`.
- Choices I made: draft-2 over draft-1 despite its three laid-last cards; draft-3's energy-to-Heat counted as moving the owner's example; an intent cycle ("every other turn") not read as breaking L75; fitted cars read against LN218; Bearing Wear read against LN172 and LN174.
- Late notes re-read before finishing: 23 rows, unchanged.
