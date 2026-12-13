# T3 r1 p0 draft-4 notes

- lane: yard-trunk-lanes/last-train/gameplay
- scratch: yard-trunk-lanes/last-train/scratch/T3/r1/p0/draft-4
- draft goes to: lane docs/yard/last-train/mechanic/draft-4.md
- report goes to: run/results/T3/r1/p0/draft-4.md
- late notes at start: LN209-LN225, LN275-LN280 (LN280 added after launch list; it is there at first read, so taken)

## Progress
- [ ] read research, story synthesis, style packet, gate words, targets, MapRules, mechanic-share
- [ ] design
- [ ] sim
- [ ] write draft
- [ ] report

## Read (done)
- research.md, engine-costs.md, what-binds §4, story synthesis, style packet, X4-contract, gate words (graph.ts T3),
  MapRules (content.ts), ledger rows L9/L62/L75..., mechanic-share, targets ids (no numbers copied).
- contract.check requires the plan to name a risk module (fault "the plan names no risk module").
- lock: run sim under packages/lock withSlots(1).

## Design decisions (committed)
- Train runs at the turn's start, after the draw (core S hook ask for T4). LN216 works as given there.
- Couple = mid-turn action, pays the card's cost; goes to the back of the coupled line (rule-picked, no carriage target).
- Every card two texts: Play / Run. Coupled card runs from the next run (dead turn = price).
- Knocked-loose car -> discard; train closes up. Hit on a car ignores Block.
- Locomotive runs first (+1 Heat, Clinker); caboose runs last (herd kicks).
- Heat persists; red line; Heat over the line at the run -> highball (burn line's Heat, every car runs twice).
- Risk module `scald`: hears Heat over the line at turn end, bills it at next turn start (L62).
- Archetypes: Steam, Long Train (order/repeat), Crew (draw/energy), Herd.

## Sim (scratch: sim.py, fights.py, trace.py, runlock.mts) — progress
- v1 (dead turn on coupling, generic runs = half the play): routes measure read EVERY route self-starting or pool-fed;
  filler-only (starter + 3 random) cleared the growth line in 15/24 hands. The install verb was the scaler (LN212 core risk).
- Fix 1: a card runs once as it couples on (no investment dip) -> starter ratio 1.96 -> 1.54.
- Fix 2: generic runs ~1/3 of the play (Kick 6/2, Brace 5/2), strong runs gated by partners (Heat, the car ahead,
  herd), starter Shovel swapped for a Whistle (cash-in) so Hammer has no partner in the starter; Firebox reads the
  car ahead; Mail Car reads carriage draws. -> filler-only 0-2/24 over the line; steam/long/herd/overload arranged.
- Foes recalibrated (Town, Drover, Devil). Plain drafter rewritten (route pull). search 25/60, greedy 11/60, random 0.
- Slot-worth term (LN88) tried at 0.15/0.3: no gain, left off.
- Scald: 1 per Heat past the line made Runaway Boiler + highball lethal (Heat 104, scald 96). Now 1 per 2 past the line.
- Red line 10 -> 8 (highball in ~28% of steam decks' act 2-3 fights at 8; 6 made it universal).
- LN280 (2): literal "wins with no card played" is true in 95%/82%/73% of fights (any 70-HP cow outlasts); measured
  instead "plays itself" = no-card line wins, costs <= the search's own cost from there, foes still at >= half health.
  Without fitting out: ~0. Added: Water's card work fits a card out (tier up, starts every fight coupled) ->
  plays-itself fights in ~10% of runs, acts 2-3 only. Foes x1.15/x1.2 hp in acts 2/3 after that.
- Final suite running (sim-final.py): players 200, ln280 200, owner 300, routes 24.
- Next: write docs/yard/last-train/mechanic/draft-4.md in the lane, then report run/results/T3/r1/p0/draft-4.md.
- Final suite done (sim-final.py): search 108/200, greedy 68/200, random 0/200. Routes: steam pool-fed 9/24 (open),
  long/herd/overload arranged, crew does not clear. Probes: Firebox+Tender uncommon -> steam 5/24; + no loco Heat ->
  crew arranged, steam 5/24. Kept loco Heat. LN280 numbers in the draft's 12.4.
- Draft written: lane docs/yard/last-train/mechanic/draft-4.md (not committed; the stage end commits).
- Next: report run/results/T3/r1/p0/draft-4.md, then StructuredOutput.
- Report written: run/results/T3/r1/p0/draft-4.md. Late notes re-read before finishing: 23 rows, none new.
- DONE.
