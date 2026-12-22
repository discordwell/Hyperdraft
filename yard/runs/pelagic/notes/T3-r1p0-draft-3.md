# T3 r1 p0 draft-3 notes

- Lane: gameplay lane of pelagic (from `pnpm yard stage where`). Scratch: from `pnpm yard stage scratch`.
- Read worker.md, brief, late-notes (LN2001..LN2057) at start.
- Output: docs/yard/pelagic/mechanic/draft-3.md in the lane; report run/results/T3/r1/p0/draft-3.md.

## 2026-12-19, reading done
- Read: X4-contract, engine-costs (K1-K13), research.md (1-3, 5-8), story synthesis (whole), mana.md 7, what-binds 4, VOICE, late notes LN2001-LN2057.
- Contract check needs a risk module (contract.check.ts line 70: "the plan names no risk module").
- Design chosen (one, committed): defining module `scraps` (Eat): everything killed sinks as scraps between the sides; a follower rests to eat one (+1/+1 for the fight, Fed); the hunters eat what is left at their turn (+1 bite each). Risk module `seen`: Shine now, the dark bites next turn for Seen.
- Foe: intent foe built first (core none); deck foe designed as T5's other arm (core S-M ask for hidden hand). Blocks named on the player's turn against shown bites (K4a, core none). Armed answers: Ready tricks (K5 narrow, module M).
- Rewards by colour: core S ask (K10). Hand kept: endOfTurnKeep all (core none) or a tuning flag.
- Sim: TypeScript, single process under withSlots(1) from the lane's packages/lock; in the seat's scratch folder.

## 2026-12-19, sim settled, readings run (late notes re-read: last row LN2057, none new)
- Sim changes since the first block: drift of 1 scrap a turn from turn 2; hunters eat at their turn's start; Seen stays until Searchlight or Ink; pelican eel (sim id gulper) eats every scrap and carries Through; blockers' hits credited by card (Fed part to Fed); Tube worms hold the floor (no foe eats while they stand).
- Renames for titles.py hits: Flare -> Sudden light, Sift -> Pick through, Boil -> Hot water, Dark -> Hidden, fry -> small fry; Lure -> Beckon (a Magic card name). VOICE trade words off card names: gulper -> Pelican eel, rattail -> Grenadier, shelf fish -> Sprat. "Call" -> Signal (story: near a coming Magic keyword). Used follower "rests" (story 14's word).
- Final readings at 100 dev + 100 confirm seeds a case, saved in scratch out/: players, players with --drift=0, --no-hunter-eat, --seen-empties; routes (stress pack); routes-cases (story's cases); foes; hidden; arms.
- Open from the numbers: Hot water's partners raise its scaler weakly on dev (3.61 vs 3.27 alone); partner decks lose 5-7 more health than alone (route height not yet paid); hidden reveal costs more Seen than it saves; the lost arm costs nothing measurable; deck foe flips 17-24% of Stragglers fights on a reshuffle.
- Core asks named in the doc, not filed (LN2057 b: told to the trunk's coordinator after the pick).
- Next: write docs/yard/pelagic/mechanic/draft-3.md, the report, StructuredOutput.

## 2026-12-19, written (late notes re-read: 441 lines, last row LN2057, none new)
- Sim, last changes before the final readings: a new follower may guard (Magic's rule), not attack or eat; the leaf values the floor only as far as the gang can eat it next turn, less what the hunters will eat. All readings rerun at 100 dev + 100 confirm a case after them; new reading routes-cases (the story's cases) and arms.
- Wrote docs/yard/pelagic/mechanic/draft-3.md and run/results/T3/r1/p0/draft-3.md. No asks filed (LN2057 b).
- titles.py: every name in the mechanic passes; belongs.py hits are the copy checks' and design prose's named works only.
