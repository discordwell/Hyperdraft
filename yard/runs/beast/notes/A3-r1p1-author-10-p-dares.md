# A3 r1 p1 author-10-p-dares: notes

Part P-dares. Lane: the gameplay lane of beast (branch `yard/beast/A3`). Paths: `mechanics/cage/pool/dares.ts`,
`mechanics/dare/**`, `test/dare.test.ts`, `test/helpers/dare-fixture.ts`, `test/pool/dares.test.ts` (under
`yard/games/beast/`).

- Start. Late notes read: 131 rows (LN6 to LN416, S1-Q1, S1-Q2). A3-placed: LN30, LN176, LN183, LN247, LN256, LN364.
- Builds: synthesis 5.10 (7 dares, each opening with its bet), Stunt Mat (no first, halves every forfeit), Double or
  Nothing, Poker Chip, Prize Budget (the dare's side: its price, every forfeit 2 more).
- Lane is the folder `stage where` prints (`yard-trunk-lanes/harness`, branch `yard/beast/A3`). Baseline: dare.test.ts
  passes; pool/dares.test.ts fails by design (cards at probe shape; poker_chip, prize_budget no family).
- Decisions so far: the Stunt Mat halves a dare's forfeit as it is taken (rounded down), Prize Budget's price adds 2
  after; both stored on the dare, so every shown number is the one that lands. Bet clause cut to 15 words so Triple
  Dog Dare fits `cards.words` (the step stays in `dare.step` and the live chip). Poker Chip's 5 bars and Prize Budget's
  draw are cage-side constants (a point has no game); Prize Budget's price is `budgetPrice` in DARE_TUNING.
- Outside my paths, for the integrator: words.test.ts's bet regex, probes-r9 F5 (Stunt Mat spent), DareState.mat
  (types.ts) dead; client's Stunt Mat lines (graphics ask).
- Built: pool/dares.ts (7 dares at the skeleton's shape), dare/index.ts (forfeitFor: step, Stunt Mat half, Prize
  Budget price; mat cap gone; relicText for Stunt Mat and Double; relicWorth for Prize Budget's price; 14-word bet
  clause "Dare: next door catches N or more. Won: P prize money. Lost: 7 health."; view `next` stakes), dare/tuning.ts
  (budgetPrice), dare/cage-side.ts (Poker Chip 5 bars at `dared`, Prize Budget's draw at `prized`, their words and
  worth). Tests: test/dare.test.ts (48), test/pool/dares.test.ts (23), fixture gains Prize Budget. All pass.
- Checks in the lane: mechanic.contract, engine.text-from-data, engine.player-text-words, engine.promise-examples,
  content.owner-numbers, mechanic.scales pass; content.card-words fails on Bury the Tape alone (not mine);
  scales-said fails on six Show/Volume/Dread cards (not mine); page.look-alike throws in port.ts useUpHand (not mine).
- Probe (scratch probe-plays.ts, T2 on Hard, moths/chairs/guards, 12 seeds): every dare is played in turn 1 at least
  3 times of 14 (Last to Leave held while no door can shut on two, the sensible line).
- Others' tests my numbers break (report to the integrator): cards.test (I Bet I Can, four new), end-said (LtL 14 bars),
  examples/dare.ts (six examples on LtL 10, IBIC 8), probes-r9 F5, words.test (two regexes).
- Late notes re-read: 131 rows, none new.
- Asks filed to graphics: A3-card-dont-flinch, A3-card-bet-cant, A3-card-winner-takes, A3-card-triple-dog,
  A3-card-bet-i-can, A3-dare-trophies, A3-mat-halves, A3-dare-stakes. View gains `next` (live stakes).
- Art handoff written again in the lane; mine added vs trunk: card.beast_dont_flinch, card.beast_bet_cant,
  card.beast_winner_takes, card.beast_triple_dog, relic.beast_poker_chip, relic.beast_prize_budget.
- Report: run/results/A3/r1/p1/author-10-p-dares.md. Late notes at finish: 131 rows, none new. Done.
