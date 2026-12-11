# T3 r6 p0 revise: notes

- Start. Read worker.md, the brief, late notes LN1 to LN72 (72 rows), the gate in `verdicts/T3.json` (failed by the
  session's hand), round 5's referee report and synthesis report.
- Lane: `yard-trunk-lanes/gameplay` (clean at a5716021c; round 5's document and `synthesis/r5/` are committed).
  Scratch: `yard-trunk-lanes/delve/scratch/T3/r6/p0/revise`.
- This round's scope is LN72: keep round 5's three counts and proofs; settle in whole runs on Hard, paired by seed
  beside each road's seed alone, that a road is built during the run (seed alone wins markedly less; each further card
  of the road's kind up to the third gains more seeds than it loses; a player that plans the road); Light the Room
  and Struck Lode either win with partners or stop being offered as rewards that lower a run; no road fells a boss on
  its first Work in more than a few runs of a hundred; finding 7's sentences corrected.
- Plan: build a scratch copy (lane's yard under trunk's packages, round 5's probe.patch), add switches for round 6,
  measure arms on dev seeds, confirm on confirm seeds, then rewrite the document's round 6 parts and write the report.
- Late notes read again before this append: 72 rows, LN1 to LN72, none new.
- Scratch copy built: the lane's `yard/` (it holds the trunk since a5716021c), round 5's `probe.patch` applied clean.
  Smoke: the smith's arm on 40 confirm seeds runs in 13 s.
- Probe additions (mine, round 6): `drive.ts` records per fight what stood and what was laid (`st`), `--worked-cap`
  (the forge raises no further edge to bluesilver past K worked edges; the bot is shown no raise then, since on the
  board screen it took the module's first offer), `--grant kind@tier:N` (a card joins the deck once N fights are
  won); the course's `firstHandBy` (by place), `firstHandSpike` (a spike first), `temperWaits` (no lift in the Work
  it is set); `T3R6_DRIVETERM` for the leaf's term; the trace goes to a file (a worker's console is cut).
- Found (dev seeds 0 to 99, rule X = round 5's):
  - Cairns from the start: seed (2 Cairns) 61%, 3 Cairns 51%, 4 Cairns 40% (8 stalled). With 3 in the deck, 3 stand
    in 18% of fights below the meadow. Leaf terms at full weight: 45%, the same 18%. So it is not the leaf's weight.
  - Trace (seed 1000010, His Folk): the pilot holds two Cairns in hand on Works 2 and 3 and lays hits: the fight is
    3 to 4 Works and every card is at roots-metal by then. A third Cairn laid on Work 2 never pays in a fight that
    short. Not a pilot fault: the built thing must come out on Work 1 to matter.
  - First hand at 4 everywhere: seed 96% (!), 3 Cairns 70%, 4 Cairns 54%. The wall and the light in the opening hand
    are what wins; a further Cairn pushes the wall out of the first hand.
  - Mason, walls from the start: Fold and the starter's wall 55%, seed 68%, a third wall 54%, a fourth 55%. Walls do
    get laid (3 stand in 54% and 72% of fights). 33 of 46 lost runs die at Lamp-eaters (reach passes walls). The Fold
    stands on Work 1 in half the fights: a wall drawn before the Fold is a dead card that Work.
  - The referee's "no edge forged" arm was not that: unlisted kinds are raised after the list, and the bot raises on
    the board screen. With a real cap at 0 worked edges Temper wins 0 of 20.
- Reading: the count is not climbed because (a) fights are 2 to 4 Works, so only what is out on Work 1 counts, (b)
  the first hand deals two built things in the shuffle's order, so more of a kind pushes out the scaler or the wall.
  Trying: a spike first in the first hand; the first hand growing with the course (2, 3, 4).
- Late notes read again before this append: 72 rows, none new.
- More found (dev seeds 0 to 99):
  - The smith with a real cap at the forge, rule X: no worked edge 0%, one (the seed's) 0%, two 10%, three 54%, no
    cap 61%. So the smith's road is built at the forge during the run; the referee's "seed alone" for the smith was
    every edge forged. First Work: the bosses fall in 37/28/14% of runs with no cap.
  - Stalls are the pilot: at fight 8 (a third eel comes when the room is cleared) the searching player, safe behind a
    wall three Cairns raise, leaves the last eel standing and lays empty rows for 60 Works: a fresh foe costs more at
    the leaf than the old one. 9 of 100 cairn runs with a third Cairn stalled. A leaf term that prices a written wave
    still to come as foes in the room ends every stall (probe switch T3R6_WAVETERM; the player, not a rule).
  - A spike first in the first hand (rule R1): the Fold stands on Work 1 in 92% of fights below the meadow (54%
    before). Mason: Fold and the starter's wall 76% (55%), the seed 84% (68%). Further walls still read down: 79, 77,
    74%. 13 to 23 of each arm's losses are at Lamp-eaters, and there the pilot never lays the Fold or a wall (trace,
    seed 1000017: Cairn, Chisel and a dig on Work 1 with the Fold and two walls in hand; dead on Work 3).
  - A player that plans its road (leaf bonus of 15 for each Cairn or drystone wall standing, 30 for a Fold or a
    Temper, outside the mend's cap; T3R6_ROADBONUS): mason seed 99%, with a third wall 97%; cairn seed 64%, with a
    third Cairn 67% (three stand in 61% of fights, 19% before). So the pilot was the mason's ceiling, and with it
    planned the seed alone wins nearly every run on the pack's sizes: nothing is left for the road to add.
- Decided direction: (1) a spike first in the first hand; (2) Temper lifts nothing in the Work it is set; (3) each
  seed is one card (a Cairn; the Fold; Temper); (4) the two spikes leave the rewards until each has a count; (5) read
  every arm with both players, on the pack's sizes and on foes below the meadow sized up (LN52: Hard is tuned again
  after a first-hand change), since on the pack's sizes the planned mason is at the ceiling.
- Late notes read again before this append: 72 rows, none new.
- More found (dev seeds 0 to 99, the planning player, the pack's sizes unless marked):
  - Smith, Temper alone as the seed, Temper lifting nothing in the Work it is set (`temperWaits`): worked edges capped
    at 1: 0%; 2: 23%; 3: 46%; no cap 50%. No boss falls on its first Work (0/0/0).
  - Mason under a spike first: the Fold alone 94%, seed 99%, more walls 97 to 100%: at the ceiling. With the count
    read from the second wall (0, 1, 3, 6): 75, 89, 94, 99%. With no first strike: 62, 48, 61, 70. The base-mend
    strike: 75, 86, 88, 84.
  - Cairn: bare 15%, two Cairns 64%, three 67%, four 64%. Runs die at the Menders' Yard after the Lamp-eaters took 30
    health: a further Cairn takes the wall's place among the first hand's two built things (dead on Work 1 with four
    Cairns and no wall in hand). Drive Home's blow carried on past a foe it fells (`driveThrough`): 19, 76, 75, 78.
  - Foes below the meadow at 1.5 times their health: Fold alone 13%, Fold and three walls 87% (original count);
    cairn 23% and 27%; smith 33%.
  - Every built thing in the first hand below the meadow (LN52's option; `firstHandBy` [2, 9, 9]): cairn seed 97% on
    the pack's sizes. On 1.5 health with the carry: bare 0%, two Cairns 88%, three 91%, four 98%.
- Reading: on the pack's sizes any seed takes the planned player from about 15% to 65% or more, because Hard was sized
  for a starter that held a free scaler. The second Cairn is the cairn road's whole step, so the first morning should
  not hand it over. Trying: each seed is the road's scaler alone (a second Drive Home; the Fold; Temper), every built
  thing in the first hand below the meadow, the carry, read on two sizings with two players.
- Late notes read again before this append: 72 rows, none new.
- The grid (dev seeds 0 to 59; each seed the road's scaler alone; `k.sh`): with every built thing in the first hand
  below the meadow and the carry, on the pack's sizes every road is at 85 to 100% from its seed or one card on; on
  1.5 health cairn 0, 90, 92, 90; mason 10, 73, 93, 97; smith 0 to 3 (it dies there). Not taken: the first hand
  below the meadow stays A2's (LN66), and the carry is an option for A3 (+12 points to the cairn road, no third step).
- Decided rule Y (`out/Y.json`): round 5's rule X, and (1) a spike first in the first hand, (2) Temper lifts nothing
  in the Work it is set, (3) the Fold's count pays from the second wall (0, 1, 3, 6), (4) each seed is its road's
  scaler alone (a second Drive Home; the Fold; Temper), (5) Light the Room and Struck Lode leave the rewards.
- Y on confirm seeds 0 to 199, the planning player (wave term, road bonus 15), the pack's sizes:
  bare 15.0%. Cairn: seed 22.5, +1 Cairn 63.0 (+85/-4), +2 74.0 (+34/-12), +3 76.0 (+13/-10). Mason: 69.0, 89.0
  (+53/-13), 95.0 (+17/-5), 98.0 (+6/-0). Smith by worked edges 0, 1, 2, 3, all: 0, 0, 25.0 (+50/-0), 41.0
  (+39/-7), 44.5 (+9/-2). First Work: smith and mason no boss; cairn the Tor 14%, the Mason 3%, the King 2 to 4%.
  Controls: mason's deck with no Fold 0%; smith's with no Temper 10.5%; Drive Home never laid: mason 94.0, smith
  41.5. Shares in wins: cairn Drive Home 89%; mason walls and Fold 92%, Drive Home 5%; smith edges 91%, Drive Home 9%.
- The Tor on Work 1: all 28 kills hold both Cairns in hand with a forged Drive Home and a raiser, a doubler or the
  second Drive Home. The meadow's sizes stand (the send-back's row), so it is the mechanic's to hold. Trying: Drive
  Home counts only the Cairns that stood as the Work began (`driveStood`).
- Late notes read again before this append: 72 rows, none new.
- Round 5's player on Y (confirm 0 to 199): bare 11.0; cairn 18.0, 60.0 (+85/-1), 65.5 (+30/-19), 67.0 (+17/-14);
  mason 43.5, 62.0 (+61/-24), 41.0 (+24/-66), 47.5 (+20/-7); smith 0, 0, 6.5, 16.0, 21.5. It sets Temper on Work 1
  in 58% of fights below the meadow (the planning player 95%).
- `driveStood` (Drive Home counts only Cairns that stood as the Work began), the planning player: bare 8.5; cairn
  11.0, 37.5, 35.0, 31.0; no boss on a first Work. It halves the road and turns the steps down. Not taken.
- Kinds taken as the pack offers them (the planning player): cairn seed with Cairns to four 61.0% (Tor 9.0%, Mason
  3.0%, King 0.5%); with Braces and Swing Throughs 73.0%; mason seed with walls to four 84.0%.
- Routes measure under Y, seed 1: one arranged road (the Fold: 1.58 alone, 3.70 with three walls, 1 hand of 24);
  Drive Home 1.81, 15.05, pool-fed 16 of 96; Temper dead; the two spikes self-starting (the pack still offers them).
- Written: `synthesis/r6/` in the lane (patch, rules, arms, scripts, routes, README); the document's round 6 parts
  (head, On one page, What round 6 changed, 2.4, 2.12, 3, 4.3, 6.1, 7, 8, 9.0, 11, 12.1, 13.15, 16.0, 16.2, 16.4, 17,
  18, 19). Ask filed: `T3-wave-leaf` (harness). No file of the game changed.
- Open, as decided: the Tor on a first Work (14% forced, 9% as offered); the mason's lead; the fourth Cairn; three
  ways and not four; the planning player's terms are a probe's.
- Late notes read again before finishing: 72 rows, LN1 to LN72, none new.
- Report written: `run/results/T3/r6/p0/revise.md`. Six open items (worst: the Tor on a first Work to the cairn road;
  the mason's lead for a planning player). No job of mine is left running. My scratch holds the copy, `out/arms.jsonl`
  (every arm), `out/runs`, the routes cache and the batch scripts.
