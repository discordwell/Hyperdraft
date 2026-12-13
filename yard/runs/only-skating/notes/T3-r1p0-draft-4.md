# T3 r1 p0 draft-4 notes

- Lane: the folder `pnpm yard stage where T3 --game only-skating` prints
- Scratch: the folder `pnpm yard stage scratch T3 --game only-skating --round r1 --part p0 --seat draft-4` prints
- Output: docs/yard/only-skating/mechanic/draft-4.md (lane); report run/results/T3/r1/p0/draft-4.md
- Late notes read at start: LN257-LN274, LN281-LN283, LN314, LN315 (LN315 added after launch; still read and take).

## Read so far (step 1)
- research.md sec 1, 2, 3, 6, 7, 8.2; engine-costs.md whole; story synthesis whole.
- Key story facts: Scuff, Velvet (salesman), Wheels, Nibs; acts Holy Ground / No Man's Land / The Deep End; 15 parties; zine map rows 0-12 (6 and 10 crossed by every road, 11 all Rest); stops Fight, Hard fight, Stash, Rest, Shop, Boss; debt = crack in board; 720 lets one debt go + owner line; Bailiffs collect; spot's optional trick = count in the line.
- Engine: chain counted on cards played = Mothlight (spent); count must be arranged (trick kind, spin step, landing); open chain must be priced by value; risk module holds debt (L62 by engine); hub offer; gold via gainGold neg.
- Late notes re-read at this append: LN257-LN274, LN281-283, LN314, LN315. No new rows.

## Design chosen (step 2) - commit to one
- Defining module `line`: tricks bank Style per foe into the open line; end turn = Ride (default: line hangs through the foes' turn, lands in full at next turn start) or Land short (lands now at half). Any hit past Cover while riding = bail (line lost). Spin in half-turns from Air tricks, +2 per half-turn to every foe at a full landing; 720 = 4 half-turns.
- Kinds: Air, Flip, Grab, Grind, Manual; starter kindless (5 Ollie bank 6, 5 Tuck cover 5).
- Rails: spot ground count (by spot shape) that Grinds read; Attendants/Teeming/lord take rails.
- Manual: keeps spin across a landing (carried spin) + deck manipulation (L26).
- Risk module `gods`: gifts (dark board parts) at stash/Rest hub; each = a crack (debt), max 3. Debt lands as a Bailiff: on a bail (next turn start) or when a room clears while owing (cleared.say, one per clear). Bailiff grows with debts paid. A full-landed 720 while owing lets the oldest debt go (and sends its Bailiff off).
- Routes: Spin (half-turns), Grind (rails), Dark (cracks). Growth: deck, fixes (tiers), board parts, gods' gifts.
- Late notes re-read at this append: same 23 rows (LN257-274, 281-283, 314, 315).

## Sim (step 3)
- Scratch: sim.mjs (copy at run: sim-at-run.mjs), run.mjs (worker lock, 4 slots), experiments.sh, outputs out-*.jsonl, summaries summ.py, ln315.py.
- Rule changes found by the sim and kept in the design: the bail is a hit bigger than the Cover you ended the turn with (not any damage past Cover: multi-foe chip made every ride a bail, so the search landed short 7 of 8 times); foe Block resets at the foe's own turn (bug); boss ramp per cycle (bug).
- Debt: recurring. A crack takes 10 max health at every Rest until a full-landed 720 lets it go; a bail while owing brings a Bailiff. One-time debts made the power free (always 71% vs never 10%).
- Air gift: first Air each turn +1 half-turn (every Air +1 made 720 too cheap).
- Early probe (80 runs a policy, PRICE 10): never 11%, dark-no-spin 1%, spin-taker 36%, always 42%, free 62%.
- Late notes re-read at this append: 23 rows, unchanged.

## Sim, second pass (step 4)
- First pass (in scratch first-pass/) showed: carried spin made repeating 720s with no new trick; upgrades that add spin made 720 common; a 9-part pool gave every run Bearings. Mended in the design: a landed 720 spends its spin; a line of carried spin with no new trick does not land; upgrades add bank, not spin; Five-Forty costs 3; Wind Up is a 0-cost Manual that adds 1 half-turn to the next Air; the sim's part pool padded to 30.
- Mummers: "On cue: this turn any hit past your Cover knocks you off".
- Search then spends (plays any card that does not lower the leaf).
- Probe at 60 runs a policy: never 18%, dark (power, no spin) 2%, spin-taker 42%, always 42%, free 55%.
- Final batch running: experiments.sh -> out-*.jsonl, analyze.py -> analysis.txt.
- Late notes re-read: 23 rows, unchanged.

## Probe evidence kept here (files overwritten; 80 runs a policy unless said)
- Bail as any damage past Cover: search landed short 7 of 8 landings in a starter fight (shape probe, 14 fights).
- One-time debt, landing as a Bailiff on a clear or a bail: never 10%, spin 54%, always 71%.
- One-time debt, max health at the next Rest (8/10/12 by act): never 1%, spin 38%, always 44%, free 53% (never died to an over-hard base game then).
- Recurring debt, price 6: never 1%, dark - , spin 23%, always 35%, free 56%; price 9: dark 12% vs never 11%; price 12: dark 11% vs never 10% (max health floored at 20 then); price 10 with floor 1: dark 1% vs never 11%.
- Kept spin: a 40-run never probe counted the lines of its 720s: 748 were kept spin with no Air in the line, next most s540+Bearings 98.
- First pass (first-pass/analysis.txt): Spinner + Bearings + More Air read 29.16 times the starter before a 720 spent its spin.
- Late notes re-read: 23 rows, unchanged.

## Finished (step 5)
- Doc: lane docs/yard/only-skating/mechanic/draft-4.md. Report: run/results/T3/r1/p0/draft-4.md.
- Final batch on dev seeds 1000-5000 (experiments.sh), analysis.txt in scratch.
- Moved the gods' bill to the next fight's first turn (DESIGN 6.1: a risk module bills only at a later turn's start); core ask named T3-max-health-bill (not filed: a blind draft; T4 files it if taken).
- Late notes at the last read: 23 rows (LN257-274, LN281-283, LN314, LN315), unchanged.
