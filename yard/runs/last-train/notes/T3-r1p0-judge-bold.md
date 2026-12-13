# T3 r1 p0 judge-bold: notes

- Lane: `yard-trunk-lanes/last-train/gameplay`. Drafts: `docs/yard/last-train/mechanic/draft-{1,2,3,4,codex}.md`.
- Late notes read at start: LN209 to LN225, LN275 to LN280 (23 rows). LN280 is past the brief's launch list; it is T3's
  (four numbers per draft's simulation, searching player).
- Read the five reports in `run/results/T3/r1/p0/`. Next: each draft in full, through the bold lens.

## Read so far (late notes re-read: still 23 rows, LN209-LN225, LN275-LN280)

- draft-1 (Consist, energy + end-turn couple, Soot): search 11.4 vs greedy 19.0 hp; spikes about 2x (Firebox 36 vs 18, Shunting 39 vs 19);
  self-play never at a boss; hook only for the fight (l.943-945 names the bold reading and declines it); Snowplow halved (l.393-395);
  one overload card (Boiler), Soot on two cards. Three breaks, Salvage weak (partners without scaler as strong).
- draft-2 (train runs first, highball 2 energy + Cinders): search 9.2 vs 20.4, runs 23% vs 0; Works 91.5 vs 33.5, Dining 70.9 vs 24.3;
  cinders measured near-free (l.830, l.837), finisher highball never bills (l.406-410); self-play front-loaded Act 1, 0 at Act 3 boss;
  full vs half 1.6-4.3. Asks-nothing: Bellows l.218, Flywheel played l.224, Armour Plate l.230, Dining Car as worded l.207/l.725.
  Cut Loose + Dead Man's Switch l.305-307 is the best unstated break. Hook for the run l.457-460 but 62-67% starters (free removal).
- draft-3 (Heat one cost, upkeep, Scald law): boldest structure; greedy = search (l.651-665); cars 5% of plain damage; Steam Hammer
  and Coupling Rod never pay back (l.712-715); SCALD=off changes nothing (l.804). Express asks nothing (l.244, l.345, l.897).
  Full train worse than half in Act 2 (l.751-756).
- draft-4 (red line 8 highball, scald 1 per 2, fitted cars, run at once): search 108 vs greedy 68 of 200 runs; herd 5.42; self-play
  rises by act 1/5/15; scald halved (l.655-656); a highball at 1 past the line bills 0; after-state 43% of 37 turns; Steam pool-fed
  9/24 (locomotive +1 Heat by itself, l.561-565); herd kick keeps no place (l.29-30).

## Written

- draft-codex read (seam, quadratic cash-ins on banked Heat and Brand, Bearing Wear, cab Whistle; installs rare, l.367, l.383).
- Spot checks: draft-4 `final-players.json` and draft-3 `out-dev/players.txt` match their reports. draft-4 searching player pays
  1.32 and 1.94 scald a fight at 0.62 and 0.74 highballs (Acts 2, 3): about 2 health a highball.
- Ranking: draft-4, draft-2, draft-1, draft-codex, draft-3. Report at `run/results/T3/r1/p0/judge-bold.md`.
- Late notes re-read before finishing: 23 rows, none new.
