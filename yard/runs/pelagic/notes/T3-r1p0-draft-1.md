# T3 r1 p0 draft-1 notes

- 15:00 started. Lane: the pelagic gameplay lane (branch yard/pelagic/T3). Scratch: the stage's scratch folder (pnpm yard stage scratch T3 ... --seat draft-1).
- Late notes read at start: LN2001..LN2057 (57 rows).
- Output: docs/yard/pelagic/mechanic/draft-1.md (lane), report run/results/T3/r1/p0/draft-1.md, sim in scratch.
- 15:10 inputs read: X4 contract, engine-costs, research.md (1-3, 7-10), story synthesis (sections 1-7, 11, 14), T2 and T6 syntheses, what-binds, mana research 5 and 7, reference-mechanic-share 2 and 8, ledger rows. No open ask to gameplay.
- Design committed (draft-1): the defining mechanic is EAT (the deep's law: whatever kills in a fight eats it and grows a fed mark for the fight; what dies uneaten falls to the Floor, which scavengers eat). Magic's turn: one source a turn, coloured mana from sources (module pool, no chassis energy), followers stay, dim (tapped) when they strike, fresh followers cannot strike, damage wears off; the whole combat rides the end-turn payload (strikers + guards named against shown strikes). Hand kept between turns, hand limit = Maren's arms (8, then 7 after Glim). Maren's Arm: {2} once a turn, 1 to any foe (LN154 answer).
- Risk module: MURK (ink): ink tricks give their upside now (strikers unseen, a hold, a draw); each ink adds Murk; at the next turn's start one foe intent is hidden per Murk, then Murk clears. Glow lights clear Murk (B5.23 answer). Writes nothing of the defining module (L62).
- Foe: build first = shown intents with a pack that stays (K7); deck foe (mixed: next play shown) designed as a T5 probe arm (LN2029), both in the sim.
- Routes: Glow lure-and-eat (one champion's fed marks), Heat shells (fed by guarding; jets cash toughness), Drift floor (sift + let go + scavengers read the Floor). Joiners per pair (LN2014).
- 15:20 sim written in scratch (sim.py, players.py, decks.py, probe.py, trace.py, jobs.py, analyze.py, withslots.ts, button_lines.py). Calibration rounds: teeth and jaws families softened; Broadbill's parry only on circling turns.
- 15:25 rule changes found by the sim, taken into the design: (1) a hunter bites through (what its guards' bodies do not stop reaches health), or chump guards make the hunter's growth meaningless (Broadbill took 4 health in 17 turns); (2) the hunter's gang opens on guard (no foe strikes on turn 1, when the gang has no source to answer with); (3) Mouthful (Cookiecutter eats the hunter it hits), so a lone hunter can be eaten from; (4) Yeti Crab spreads a shell's eat to every shell; (5) Grows (a route's scaler keeps one fed mark per fight it ate in, up to a cap the tuning owns).
- 15:30 sim bug found and fixed: in a clash, a non-Quick attacker killed non-Quick blockers before they struck back. Damage in a step is now simultaneous. All readings rerun after it.
- 15:30 the mana button in the sim is now the research's own answer (table.py answer, imported), not a pip split; the first run (pip split) is kept apart as results-pip-button.json.
- Late notes reread at 15:30: still LN2001..LN2057.
- 15:40 more sim fixes: Unseen now binds the gang's guards too; the hunter's kills (guard, beckon, slash, swallow, parry) drop one scrap to the Floor and never also fall. Final run: 24,240 fights, 0 stalls, dev and confirm seeds, 4 slots under the lock.
- 15:45 readings: players separate; hunger makes waiting lose (3% against 94% off); Heat route breaks once arranged, Glow and Drift do not; foe eats 1.5 to 5 times the gang's; intent foe asks more than the deck foe; kit swings Carmine 2 to 100%.
- 15:50 wrote docs/yard/pelagic/mechanic/draft-1.md (lane) and run/results/T3/r1/p0/draft-1.md. Filed asks T3-reward-weight and T3-hand-kept (to harness).
- 15:50 late notes reread before finishing: LN2001..LN2057, unchanged.
