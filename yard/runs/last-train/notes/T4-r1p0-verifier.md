# T4 r1 p0 verifier notes

- Lane: yard-trunk-lanes/last-train/gameplay at 08f31748a (clean). Scratch: yard-trunk-lanes/last-train/scratch/T4/r1/p0/verifier.
- Late notes at start: LN209-225, LN275-280, LN284-290, LN304, LN305, LN307-313 (39 rows).
- Read architect.md, integrator.md.
- Gate at 08f31748a: all 10 pass (map-made examined 0: no map). Fast tests 365 pass in a scratch copy (wc/).
- Read synthesis whole, harness-X4 T4 steps, code: plan, cards, run, whistle, acts, payload, index, foes, aim, ash, runstate, content/foes.
- Mutation run started: scratch mutants.json (≈70 real-code mutants), mutate.py → mutants/results.json.
- Early finding: promise 24's test checks price only; "the card is gone for the run" has no example (title rewritten "by its rarity").
- Survivors so far: M32 (afterDraw's thirdDraw hearing deleted: 365 pass, gate pass; Dining Car example plants turn.drawn=2, a state the opening draw never leaves). M21 equivalent (settleFoes drops the hook when no hook car stands).
- Text game: the action list never offers a lay; only typed "End turn: lay X on flatcar N" (works) reaches the defining mechanic; nothing on the screen says so.
- Text game: Company Town screen says "Beat the 3 standing to win the fight" though felling the Town ends it (promise 20).
- Town with no car: car hits land on Daisy (Town 8+8, model 7 on rear): Incoming shows 30, consistent.
- Mutation batches done: 92 mutants (mutants.json, mutants2.json; results in scratch mutants/). Survivors (non-equivalent): M32 Dining Car afterDraw hearing; M77 Flywheel coupled "this run" read as this turn; M98 Bellows reads the car behind (test arrangement makes both true); M102 Pressure Gauge at 2 paints; M103 Asbestos Gloves burn 2. Equivalent: M21, M100. Gate catches M18 (Cinder leaves), M48 (one-order), M94 (scalesSaid), M95 (oneWay), M68 (L62, via board-ways throw; mechanic.contract's probe itself passed it: heat-guarded write never fires on starter decks).
- Coupling Rod mid-train: the car behind loses its own turn (its activation replaces it): "Activate both" gives one extra fire, not two. Tested on purpose (acts.test coupling_rod).
- Soak test started at head.
- Probes (scratch probes/): Town falls with 2 models -> reward screen (promise 20 holds through the engine). JSON actions offer no lay. Two Heelers' "Nip the Heels (on your rear car)": named ["2"], both cars knocked loose, Daisy 70 -> 70. Hook and Reach not counted as named. Promise 24 "gone for the run": no code, no example.
- Drafting the report.
- Soak at head: 11 pass (178 s, load 42). 99 breaks total: 92 caught, 2 equivalent, 5 survived.
- Report written: run/results/T4/r1/p0/verifier.md. Late notes at last read: 39 rows (unchanged).
