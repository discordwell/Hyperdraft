# Harness unit HJ-B: notes

Three checks from the owner's play (BRIEF 5.24): a boss that does nothing, the first turn, a harder fight pays.

## Progress

- 2026-12-09: started. Read BRIEF 5.3, 5.10-5.12, 5.16, 5.23, 5.24.
- Plan: sim `packages/sim/src/fight-asks.ts` (foe turns + first turn, booked from step events, on case-bench boards
  replayed on shuffles; answer probe = a card alone in the deck vs the deck empty against the first enemy turn);
  `fight-pay.ts` (pay as data by tier); checks in `harness/checks/fights/` (boss-acts gate, first-turn advisory,
  harder-pays gate) and `harness/checks/screen/harder-way.check.ts` (facts v1/v2); lines in LIMITS (measured);
  rows B5.24-*; stage texts A4 (acts) and G2 (run layer, screens) within 500 words.
- Found: the sim's whole-run players take no card in delve (no fitted run policy: expert, prior, careless all 0%
  picked; p4 takes cards but reaches Stowe 1 run in 100). So delve's decks at a point of a run are the starter as
  forged, and Stowe (fight 20) is reached by no sim run on Hard or Regular. Recorded runs (the owner's five, two
  reached Stowe) are the only source of a built deck at Stowe.
- Found: in delve every search player plays the same fight (a turn is one end payload; T2 keeps one plan, so the
  careless skill's fallible dial and greedy change nothing). The careless player is random play there.
- Quiet-turn rule as built: a foe turn asks something when it takes health, meets Block, brings someone in, gives a
  status or a card, puts a card out of play, or the module reports a change naming no card (rime). A module's share
  of a hit (`taken`: a wall) is standing defence and asks nothing. Delve sim boards (40 runs, 2 shuffles): Tor 0.32
  quiet (strong) / 0.27 (random); Thaw 0.01 / 0.00; Serpent 0.30 / 0.35.
- 21:35 checks, plants, rows, LIMITS rows, tests (harness/test/fights.test.ts, 8 pass, 11 s) committed. Stage texts A4,
  G2 at 500 words; briefs suite 74 pass. BRIEF 5.23/5.24 taken from main (314837423) so the rows' quotes check.
- delve read in a scratch worktree at my head with T7's games/delve checked out (client), people's runs from the
  owner's runlogs (YARD_HUMAN_RUNS): 277 sim boards + 67 recorded. boss-acts (search player): Ice Cave 20%, Tor 42%,
  Serpent 57%, Maren 25%, Two Cage-Tenders 62%, Stowe 83% (random 67%, flat). first-turn: listed Ice Cave, Tor, Maren
  (100% no answer: reach past walls, no Brace in hand), Heat-Hungry (85%).
- four-dollars measures running in background (24 runs, 2 workers): scratchpad four-dollars.out.
- 21:40 merged origin/yard-trunk (rows.json conflict: took trunk's, appended the four B5.24 rows). Ledger ok, briefs
  74 pass, screen suite 178 pass.
- The harder way is read on the way's card: its control plus what stands in its column (the first game draws a lead's
  pay and its ring as labels beside FOLLOW); marked = the game's word for an elite (`eliteLead`) or elite/hard/harder.
  First game: 35 pages offer ways, the harder way on 20, all marked and paid (pass). delve T7 facts: no page offers
  the elite (fail, screen.harder-unseen); its cells would fail anyway (glyph only, tip title = name).
- Fixed: `asks` now counts `moved` (a module event naming no card: rime). Delve's first readings (Ice Cave 20%) were
  without it; rerun after four-dollars.
- 21:45-23:35 four-dollars read (24 runs, 2 workers, load 15-20): boss-acts 77 min, first-turn 38 min (the first
  boss-acts run crashed at first-turn after the refactor moved firstTurns mid-run; read again alone). Boss-acts now
  fails on random play's quiet share (the strongest player's quiet is often its own answer: the first game's act 3
  elites read 49-58% there, 1-9% under random). Lines set: quiet 0.45; first turn a tenth of health, a quarter of
  hands, 12 hands at least. Plants caught on the fixture, delve and four-dollars (idle-boss on four-dollars not run:
  its bill).
- pnpm game four-dollars --workers 2: 37/38 green; art check tests red on LFS pointers (environment, untouched).
  Live-games lint: the harness test no longer reads delve. Report written: yard/notes/harness-HJ-b.md.
