# T3 r1 p0 draft-2 notes

- Lane: yard-trunk-lanes/only-skating/gameplay. Scratch: yard-trunk-lanes/only-skating/scratch/T3/r1/p0/draft-2.
- Late notes read at start: LN257-LN274, LN281-283, LN314, LN315 (LN315 added after launch, placed T3: five readings in the sim).

## 11:05 inputs read
- research.md (sections 1, 2, 6, 7, 8.2), engine-costs.md, what-binds.md section 4, story synthesis (1-7, 12), story.ts page/parties, X4-contract.md, MapRules, ledger rows, reference-mechanic-share.md.
- Gate (graph.ts T3): contract fits (X4); three or more growth systems (L9); risk module writes none of the defining module's state (L62).
- No open ask to gameplay that T3 must close.

## Design committed (draft-2): "the line"
- Tricks go into a line that hits only when it lands. End of turn: land it on a foe (overflow runs on) or roll on through the foes' turn.
- While rolling, a hit past Block knocks you off: a bail loses the line.
- Spin (half turns) multiplies the landing: x(1 + h/2). 720 = 4 half turns landed.
- Ridden: foes' turns the line has ridden out (read by roll payoffs).
- Risk module `owing`: gifts first (speed, air, grip, nerve, luck), debt lands at the next bail or at the act's boss as a Bailiff; a landed 720 lets the oldest debt off.
- Spot shape (story page) gives the fight's feature: a kind of trick it favours.
- Next: sim in scratch.

## 11:55 sim built and tuned (scratch: rules.mjs, players.mjs, run.mjs, routes.mjs, modes.mjs, all.sh)
- Late notes re-read: same rows, LN315 the last.
- Rule changes the sim forced: spin drops when a line rides their turn (else 720s every fight); Speed (+3 a ride, per trick) replaced a Strength-like Stoked (LN174: one job); landing = Style x (3 + spin, max 4)/3 (halves made air the only route); grab pulls a line down at half (no fall); debts: next bail, one at an act boss, all at the last boss; a landed debt bites (10/12/15) then a Bailiff stands.
- Search player shown to spend energy (<=0.06 left a turn) after a tie-break toward playing more.
- Running all.sh N=40 dev + confirm in background.

## 12:40 final rules frozen; all.sh N=40 dev (1..40) and confirm (10001..10040) done, out-*.txt in scratch
- Late notes re-read: unchanged (LN315 last).
- Final rule changes before the run: the gods' Air = a ride keeps its spin (Velvet's gift); Crater Deck = every spot a bowl; a 720 lets off only a debt whose Bailiff stands, and gives back his bite (letOff 'come').
- Readings: search 22.5/20% runs, greedy 0, random 0. Waiter loses 2x health. No rolling: 0% runs. Parties 11-12 of 15 ask differently.
- Open: flow's kinds count reads 77-80% at random; dark weak in runs; air needs the gods' Air to win; roll weak in runs (bosses stop rolling).
- Next: write docs/yard/only-skating/mechanic/draft-2.md in the lane, asks, report.

## 13:05 doc written: docs/yard/only-skating/mechanic/draft-2.md (lane); asks T3-hub-at-stop, T3-line-goal filed
Earlier rule states the doc's 14.6 cites (each a different moment of tuning, other numbers moving too):
- Spin kept through every ride (before the drop): air runs landed 144 to 232 720s in 10 runs (14 to 23 a run), most fights from Act 1.
- Landing = Style x (2 + spin)/2, capped at 720, spin dropping on a ride: smart gods, 20 runs a route: air 18, roll 4, flow 2, dark 8, plain 1 wins; never: air 10, roll 1, flow 0, dark 1, plain 0.
- Same moment with thirds: smart, 30 runs: air 13, roll 5, flow 12, dark 1, plain 4; never: air 8, roll 1, flow 6, dark 1, plain 0.
- Debts let off by any 720 (owed mode) gave air smart 62.5% / always 87.5% (24 runs); 'come' mode (only a standing Bailiff) without the bite back gave air 20.8 / 12.5.

## 13:15 report written: run/results/T3/r1/p0/draft-2.md
- Late notes re-read before finishing: LN257-LN274, LN281-LN283, LN314, LN315; no new row.
- Done. Open: F1 air and the gods' Air; roll and dark weak in runs; flow count near random; debt cards 4 of floor 5; hidden intents read by the sim's leaf; 40-run variance.
