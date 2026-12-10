# HJ check notes (the checker and merger)

Progress log (append; continue from here if it exists).

- 2026-12-10 start. Read worker.md, poteto SKILL, HJ-A report and notes, HJ-B report. Trunk (9bd537b63, HI merged) is already
  in yard-hj; yard-hj-b's base is the same commit. To do: merge yard-hj-b; the contract member `scales`; the ledger row;
  A6 bands; typecheck and suites; then the five checks of the brief.
- 00:20 merged yard-hj-b (clean; BRIEF 5.23/5.24 identical on both sides). Contract member `scales` in core + doc; new T4
  gate `mechanic.scales` (separate from mechanic.contract because delve's own test asserts the contract passes on delve
  and the course states no scales yet: a fault there would turn the trunk red in a file I may not edit). Ledger row
  B5.24-routes (every game) held by bold.routes; bold checks filed faults under L122 (four-dollars only): fixed, tested.
  L124 bound to bold.spike-proved. A6 reads routes.count, routes.one-route. Pushed 4b5cd1bf0.
- 00:25 the slice's head 9fb60486e (T7 r7, the graphics lane's) is an ancestor of yard-hj: "T7 merged with this one" is
  yard-hj itself. Play in yard-hj with --dir in scratch.
- 01:10 play (seed 2412, Hard, text game; logs in scratch hj/runA, runB2, runB3):
  - A (Drive Home last): Wolves turn 4, Three Wolves 3, Ice Cave (elite) 4 (DH 96 on turn 3), Bear 2, Stones 2, Great
    Tor (boss, 143) dead on turn 2 (48 then 96), Act 2 plain fights in 1-4 turns (DH 120, 144). Lost at Maren turn 1:
    26 HP against Spear 14x2 that reaches past walls (a careless Watch on the Shelf had cost 44).
  - B (refuse DH): same seed. Wolves 7 turns; rows deal 8-26; with a built row DH on block 4 would hit 32 where Chisel
    hits 12. B2 (my policy script) died at Three Wolves day 2; B3 (by hand, then my script) died at the Ice Cave, forced on
    day 4. No other route comes before the Act 1 boss's rare choice (Temper, Raise the Fold, Light the Room).
- 01:25 the owner's five runs (sim:runlog --out scratch; dmg.py over turns.md): 2 won (23b58354, dec59f9b), 3 lost. Drive
  Home's share of all damage: 69, 37, 68, 74, 74%; laid last in 23 of 26, 2 of 6, 23 of 26, 28 of 31, 6 of 7 rows that
  held it; every 100+ hit but 6 was Drive Home's. Every run forged it first or second; both wins forged it to the top
  tier. Temper taken in 3, laid 6 to 14 times (it raises Drive Home, so its worth is inside Drive Home's share). Both
  wins rode Drive Home; no win rode another route.
- 01:35 measure on delve, my own run (seed 7, defaults, the stand-in; scratch hj/delve-routes): reproduces A's: DH alone
  2.69 at 2 copies added (filler 2.37), Temper 14.54, Fold 3.99, LtR 6.24, Lode 4.18 self-starting; Burst rides Lode; 0
  arranged; routes DH+Temper and Fold+LtR+Lode+Burst; whole runs 0 of 40 both players, 5 decks: no share read.
- 02:00 fights, by my count. Owner's runs (quiet.py over turns.md: a turn of the named foe that hit you, met Guard or a
  wall, called someone, or put a status on you asks; else quiet): Stowe 4 of 4 quiet (2 fights; his opener and call are
  taken off by the kit's warmth and song, and he dies by turn 3), Maren 25% (8 turns), Great Tor 45% (11), Sea Serpent
  40% (10), Ice Cave 6% (16), Cage-Tenders 25% (4). Tool: Stowe 63/67%, others 0-34%. Same verdict on Stowe; my Tor and
  Serpent read higher on 10-11 turns (intervals wide).
  First turn, 200 hands of the starter on Hard each (hands.ts: an answer is a card that laid alone on block 1 takes
  health off the first enemy turn, by the engine): Woken Bear 31% none, costs 26% of 70; Ice Cave 30%, 27%; Great Tor
  32%, 37%; Maren 100%, 40%. Only answer ever found: Drystone Wall. Tool: Ice Cave 30%, Tor 30%, Maren 100%: agrees.
- 02:20 breaking the measure (scratch hj/break: plants.ts on the first game, measure.ts at 15 fights an arm, quick 4,
  shortlist 3, partners 3, draws 3; arms.ts for direct arms):
  (a) one specific partner (Cash reads a tally only Mark gives): at 3 a stack, dead (Cash+Mark 1.03, +3 Marks 1.25:
      truly weak); at 15 a stack, arranged with Mark (2.78; alone 0.80, filler 1.44, Mark without it 0.60). Right.
  (b) turns, weak (a Habit: 1 Grit a turn): self-starting at 3 copies (2.70; one copy 2.00). Right by its rule.
  (c) strong and flat: Big Flurry (14 x3, read as a Grit scaler) "strong: its size carries it, no route" (flat 3.07);
      Sledge Blow (45) is no scaler by data, never judged. Right.
  (d) two payoffs on one partner: Cash (arranged 2.78) and Cash 1b (dead 2.23, too weak to test the merge); routesOf
      directly: same partner -> one route; own partners -> two; sharing one of two partners (Jaccard 1/3) -> two. Right.
- 02:25 page check: delve's recorded facts in the graphics lane are untrusted (client ac93ef51e00d vs 1cc81b02cbd0).
  Planted pages (page.ts): delve marked-and-paid fails pay-undrawn (its elite pays nothing a word could draw); unmarked
  fails unmarked+pay-undrawn; one way fails one-way+harder-unseen. Stub: marked-and-paid passes, the three plants fail.
  Stopped my scratch gfx build of delve (3 processes with the break run). Run it after.
  (e) ten weak routes (ten tallies, 1 a stack): all ten dead (0.81 with Mark, filler 1.69); 0 arranged: bold.routes
      fails 0 of 2; bold.spike-proved passes (no self-starting scaler, and the pool has scalers). Right.
- 02:45 delve's Topple: its hit is the health of the walls to its left, which mend at every Work: a scaler the stand-in
  does not state. Measuring it alone (break/topple.ts, the stand-in plus one line, the bin's shape).
- 03:05 Topple read (the stand-in plus its line): dead (alone 1.00, filler 2.41, no partner found). Fresh delve facts
  (scratch build 68fc81e83283, 52 frames x 5 sizes): screen.harder-way fails harder-unseen (5 pages offer ways, the elite
  on none). A6 had gone 18 words over its page with my edit: cut back, briefs 74 pass. Merged origin/yard-trunk
  (12e746944: beast T1, HK, delve-balance notes) clean; ledger ok; typecheck 31 clean.
- The balance read (trunk notes/delve-balance/solved.md) agrees with play: starter + forged DH wins 64% of Hard for a
  strong player taking no card; one Temper drops it to 11%, Light the Room 7.5%, Struck Lode 3.5%. The routes measure
  calls those three self-starting on 9-turn x10 fights: it over-reads slow turn counters.
- 03:40 my mechanic.scales test read delve: live-games.test.ts failed it in pnpm game; test reads four-dollars and the
  fixture only now (95fe81547, pushed). pnpm game --game four-dollars --workers 2: ok in 243 s, 38 of 38. core's diff
  against the trunk: one optional type member. Trace soak running, then the routes soak.
- 04:15 trace project at 2 workers: trace.soak passed; behaviour-digest.soak timed out at its own 1,200 s (load 9, both
  files at once, 4 threads). Rerunning it alone at 1 worker. Routes soak (the line's controls, planted Demon Form):
  2 passed. Reports drafted: harness-HJ-check.md, harness-HJ.md.
- 04:40 behaviour-digest.soak alone: timed out at 1,200 s again (load 7); her-mark-4a and L2 met the same under load.
  Reports final; commit and push; fetch the trunk once more.
