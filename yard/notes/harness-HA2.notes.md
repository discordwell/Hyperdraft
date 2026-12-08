# HA2 notes (the second game's style stage: gaps in the harness)

Running notes, appended as I go. Continue from here if this file exists.

## 2026-12-08 start

- Read worker.md, owner-late-notes (the 11:40 section's six items are this unit's), HA's notes.
- Worktree yard-ha at 88fccc3a (merge of origin/yard-trunk over efde838c).

## 1. A game's references are the game's (done)

- tools/art/check/game.ts `referencesAt(id, art, root)`: art.references with a "/" is a path from the repository's root,
  read in this checkout (REPO = the checkout the code runs in); a bare name is the harness's folder (four-dollars.json);
  no art or references null -> the harness's fallback references/<id>.json (T1's, undecided). `refsLine` says which.
- check.ts referencesFor/acceptedFor take the RefsAt; the report and every art verdict's evidence print the line.
- cmd/art.ts and checks/art/run.ts read through it.
- Tests: references.test.ts (3 new: a docs path in a temp checkout, bare and fallback, missing file says where).
- Proof (scratch copy of this harness + the lane's docs/yard/delve/style, final/print and game.json, read only):
  with the lane's game.json as is ("references": "delve.json", a bare name) the gate reads the harness's T1 file:
  hue pass vs 15.7%, vibrancy and busyness undecided. With "references": "docs/yard/delve/style/references.json":
  art.hue-spread pass (red+orange 1.2% vs the references' 14.2%, 23 pictures of direction B), art.vibrancy-and-busyness
  pass (chroma 28.3 in 11.7 to 33.7; strong colour 72.2% vs floor 66.7%, style print; busiest plate 3.6% bg.salt.ground
  vs 6.6%). So the lane's game.json needs its one line changed to the docs path (graphics lane's path; for the checker).

## 5. The partial read (done)

- batch.ts: catalog kinds duty/fx/scene are placed (the first game's final/B had 3 "other"); new option `rename`.
- rules.ts batchVerdict: fails on a picture the check cannot place, and on a deciding part asked for that read nothing.
  batchWhy names every such file. check.ts: report.unnamed, report.pictures; default parts skip coverage with no game.
- checks/art/run.ts: art.unnamed fault per file; a deciding part that read nothing is a fault; fail.
- Plant: harness/plants/art/partial-read.plant.ts (generic: the game's finals, all but two cast pictures under a
  draft's name); listed by art.hue-spread and art.vibrancy-and-busyness.
- Tests: check.test.ts (controls batch; batchVerdict regression; parseName kinds; delve's plant folder when on disk;
  the registered plant under YARD_ART_RUNS). Lane's plant batch through this code: FAIL exit 1, all six named.

## 2. T6's job (done)

- harness/cmd/job.ts: a spec measures seeds (with an interval) or a fixed set (`fixed` n, `of` what); both refused.
  The bill says "a fixed set measured whole: no sample, no interval"; the result's bill carries fixed/of.
- harness/jobs/T6.job.ts: styleJob(manifest): the kept style art.run/final/art.style, counted; cmd node
  harness/bin/yard.ts art check ../<batch> --game <id> --parts hue,vibrancy,busyness --json {out} --measure; one
  worker (the machine's 8 slots were all held; two-slot min waited); combine folds the readings, no absolute path.
- `yard art check --measure`: exit 0 whatever the verdict (a job's measurement; the gate decides).
- Test: harness/test/jobs.test.ts (6). Real run in the scratch copy: job done, fixed 31, all three parts pass.

## 6. Judgment seats on the strongest model (done)

- cast.ts JUDGMENT: T2, T6, T3; roles judge, synthesis (revise is a synthesis seat), referee -> STRONGEST.
- common.js: each agent in the shape's result carries `model` ("session" when none); pasted into the 9 shapes.
- Test: harness/brief/test/shapes.test.ts (the three stages, fix rounds, A3 untouched). brief suite 61 pass.

## 3. Pose coverage and answering asks (done, the real asks wait for the checker)

- game.ts: PosePlan (painted, roles, enemies, code) read from yard/games/<id>/style/poses.json (the graphics lane's
  style folder, DESIGN 8.1); default idle, attack, hit (the first game's ENEMY_POSES; L13, LN5). wantedFromContent
  asks one picture an enemy per painted pose; coverage names enemy/<id>/<pose>. Noir catalog path unchanged.
- T6.synthesis.md: references named by path; finals named as the catalog names them; poses.json written.
- Asks were closed only by hand-editing asks.jsonl: new `yard ask` (harness/cmd/ask.ts, run/asks.ts): --assign <id>
  --stage <s>, --answer/--decline <id> --by --how, --list; each a journal row (new event "ask"); a line rewritten in
  place, its other fields kept.
- Tests: check.test.ts (poses default and plan, coverage names the pose; plan file read and refused).

## 4. Asks block only the stage named to close them (done)

- advance.ts gate: blockingAsks = open, to one of the stage's lanes, and stage === this stage. STATUS.md lists open
  asks: to the harness, named, unowned. Launch prints "<S> must close N open asks before its end: ...".
- generate.ts: "## Asks this stage must close" with the ids (no ask text: it holds numbers), and how to answer.
- Test: dryrun.test.ts (rewritten ask test).

## 7. The other asks

- T6-plant (done): checks/art/run.ts plantFolder(runs, plant, first): the game's own folder from
  `<art run>/plants.json` ({"<plant id>": "<folder in the art run>"}), else the first game's. discarded-orange,
  discarded-dull and busy-original read through it; partial-read is game-free (item 5). Test in check.test.ts. For
  delve the graphics lane writes art-runs/yard-delve/plants.json {"art.discarded-dull": "style/draft-2/raw"}:
  through this code that batch fails vibrancy (chroma 10.4 vs 11.7 to 33.7; strong colour 11.1% vs 66.7%) and names
  its two unplaced files.
- T6-outline (answered, not built): needs a measure in measure.py of the CIELAB difference across each figure's
  alpha edge on a composed screen (4 px rings, 9 px windows; draft-2's measure_all.py outline()), which needs each
  figure's mask on the screen (the composer must write masks beside each screen, as round 2 did under masks/), a
  rule (median and share under 10), and a part for kind screen. Rests on T6-screens' screen kind. Who: a harness
  unit with T6-screens (one unit, medium), before G1.
- T6-screens (answered, not built): a picture kind `screen` (a composed screen measured whole: measure.py's plate
  path gives colour and the figure band's edges on the same cover crop), a hues-held reading (exp of the entropy of
  the saturated band shares), the anchors recorded in References.accepted.screens (hues at least the least accepted,
  3.83; figure band at most the busiest, 10.55%; measured again by the art check's own path on the first game's three
  accepted screens and compared with anchors.json), a registered check `art.screens` reading
  `<art run>/style/<style>/screens/` (where the stop page reads them) for G1, G3, T7 and F1, with a plant. Over two
  hours with its plant and the anchors' re-measure; and on T6 now it would fail the Salt and Noon Hall fights (round
  2's referee F2), so it should land with the decision of which stage first holds it. Who: the same harness unit.
- T6-finals (answered, not built): tools/art/finals.ts imports ten modules of the first game (rows, HEIGHTS, scenes,
  hub, skins, debtors, packets...). M2 moved the tables to yard/games/four-dollars/art/ but finals still imports
  them by path. Needed: finals takes a game's art tables through its manifest (a `yard/games/<id>/art/finals.ts`
  export: rows with file and kind, figure heights and facing, plate scenes), the pixel work (crop, scale, canvas,
  baseline, manifest) unchanged. Medium (5 to 8 h). Who: a harness unit (M3) before G1; G1 writes delve's tables.

## 8. A dry look ahead: T3, T4, T5, T7, T8 for delve

How: a scratch copy of this harness with the graphics lane's delve style files and game.json, and a copy of the
trunk's runs/delve (read only, no jobs/notes/briefs). For each stage: its briefs written by writeBriefs, its gate
run by `yard check --stage <S> --game delve --runs <scratch>`, and stop 1's page written by `yard stop 1`. The
scripted dry run (harness/test/dryrun) walks the whole graph on the probe game with stub agents; it is run as the
suite below. Delve's manifest lacks story (the telling between cases), client, wiki and trace: expected until A4,
X5 and W1. Its pack is still the scaffold.

| Stage | What it will ask | There or missing | Fixed or left |
|---|---|---|---|
| T3 mechanic (gameplay, several) | Briefs with stage texts for every seat; judges, synthesis, referee on the strongest model; no check registered, so the session judges the gate by hand against its words (contract fits 6.1, three growth systems, the risk module writes none of the defining module's state) | Texts there (HA); seats' model fixed here; the contract check is X4 | Left: X4, built inside T3 (known) |
| T4 mechanic in text (gameplay, build) | Briefs; no check registered: judged by hand (pnpm game, tier 0, an example a promise, every deliberate break caught); stage end runs `pnpm game --game delve` | Stage text was missing (generic fallback) | Fixed: harness/stages/T4.md, one text for every seat, which also tells T4 to write bible/forks.json for T5. The checks for "an example a promise" and "every break caught" are left (by hand) |
| T5 probes (gameplay, job then play) | `yard job T5`: "no job is defined for T5"; then the play shape's briefs; no check: by hand | Job missing; play texts missing | Fixed: harness/jobs/T5.job.ts runs the game's own bible/forks.json (each fork's measure and direction refused when missing; test in harness/test/jobs.test.ts). Left: play-seat texts (acceptance run) |
| T7 the slice (graphics, build then look-fix) | Six screen checks: clipping, glyphs, pending-choice, resize-sweep, words-at-rest-fight (gates), words-at-rest (advisory). They read loops/.cache/facts (the frames runner over the client) and the resize sweep record, and read blind for any game but four-dollars (facts.ts CLIENT_GAME). On delve each fails "examined 0 of a least of 5". The lane's loop `pnpm gfx` runs the first game's frames. No stage text | No stage writes delve's frames: no client draws delve | Left: X5, the client shell for a second game (known), which must also make the frames runner and the sweep take --game. Stage texts left (acceptance run) |
| T8 page (no lane) | players.c0 (advisory; examined 0, passes). Stop 1's page: title, hook and villain read; the one page read from docs/yard/delve/story/synthesis.md; "No composed screens: art-runs/yard-delve/style/print/screens/ holds none" | The stage text (T6.synthesis) says the kept style's screens go to style/<style>/screens/; delve's are in style/packet/screens/{picked,further} and run/stops/1/look.json (the page shows the look's 15 pictures) | Left for the graphics lane: copy the picked screens into art-runs/yard-delve/style/print/screens/ (one move, its own paths) |

Also found: the lane's game.json names `"references": "delve.json"` (a bare name: the harness's folder, T1's
measures) and must name `docs/yard/delve/style/references.json` for T6's gate to read the style's file (item 1's
proof). And no yard/games/delve/style/poses.json yet: coverage asks idle, attack and hit by default until the
graphics lane writes the plan from packet section 8.

## Checks at the end

- tools/art/check: 31 pass, 12 skipped (no art run named); with YARD_ART_RUNS=<this worktree>/art-runs/yard-noir:
  42 pass, 1 skipped (delve's plant folder is not on disk here), the registered plants included.
- harness/test: 104, of which owner-runs' "counts first" timed out at 60 s under a load average of 30 to 100 (other
  runs); alone with a longer timeout it passes (141 s). Not this unit's code. asks (6) and jobs (9) new.
- harness/test/dryrun: 28 pass (1012 s under load), the rewritten ask test among them.
- harness/test/lanes-run: 7 pass. harness/brief/test: 61 pass. intake+stop: 66 pass (my import first broke N5's
  mirrored edit of generate.ts; moved). story: 40 pass, 1 skipped. machine job: 9 pass.
- tsc: harness, tools/art, tools/art/check, tsconfig.test.json. `yard ledger check`: ok. shapes check: 9 pass.

## For the checker (not mine to write: the trunk's run folder and the lane)

- After the merge, answer the asks with the command (the trunk's yard/):
  pnpm yard ask --game delve --answer T6-poses --by "harness HA2" --how "coverage asks each enemy for every pose the game's pose plan paints (tools/art/check/game.ts; yard/games/<id>/style/poses.json, default idle, attack, hit)"
  pnpm yard ask --game delve --answer T1-art-poses --by "harness HA2" --how "answered in the harness as T6-poses"
  and likewise T6-refs, T1-refs (item 1), T6-partial (item 5), T6-strongest (item 6), T6-plant (item 7). T6-outline,
  T6-screens and T6-finals stay open with the answers above (they block nothing: asks to the harness).
- The graphics lane, before T6's gate (its own paths): game.json `"references": "docs/yard/delve/style/references.json"`;
  yard/games/delve/style/poses.json from packet section 8; art-runs/yard-delve/plants.json
  {"art.discarded-dull": "style/draft-2/raw"}; the picked screens into art-runs/yard-delve/style/print/screens/.
- Open tradeoff: a game's references now live in docs/yard/<game>/style/, outside check-files (DESIGN 3.7). A later
  theme stage of the graphics lane (T7) could edit the file its own bands read. Not guarded yet.
