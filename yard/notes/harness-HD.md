# Harness HD: what changed for a stage's author

2026-12-09. Branch `yard-hd`. HD closes the list the HC check left (`harness-HC-check.md`). This file has a section a
builder. Running notes: `harness-HD-rest.notes.md` (the checks and the walk), `harness-HD-readers.notes.md` (the
readers).

## The checks and the walk

### The acts a stage holds built

`graph.ts` `heldActs(stage, acts, plan.built)` says how many acts a stage holds built. A stage before the finish
holds the first act. A finishing stage holds every act. A reading with no stage holds every act. A game's plan can
mark more acts built by a phase's end: `built` in `bible/plan.ts` (`Plan.built`). A check learns its stage from
`yard check --stage` (`Ctx.stage`) and the runs folder from `--runs` (`Ctx.runs`).

### The whole-game record (J1, F6)

- `pnpm full --game <id> --stage <stage>` holds each run to the acts that stage holds built. The J1 and F6 jobs pass
  the stage.
- A run must finish the held acts. A run that dies inside them fails. A run that dies in a later act passes, and
  the report says it only played that act through.
- The record keeps its bound (`held`). `screen.recording-replays` fails a record held to fewer acts than its stage
  holds. A record with no bound is held to every act.
- Held to every act, a run must now win. A death in the last act stops inside a held act. Before HD, a run that
  reached the last act passed even if it lost there.
- The seed of each run is the first that wins, else the first that finishes the held acts.
- Plant: `screen.whole-held-short`.

### The wiring check, `screen.wired` (G4, J1, F1, F6)

Over the acts the stage holds built, two things are checked:

- **Frames.** Every encounter (a case of the content) has at least one recorded frame tagged `case:<id>`. The shell
  names the tag (`encounterTag`, `packages/shell/src/page.ts`). The check reads the frame facts' index, so a record of
  another build is not trusted.
- **Finals.** Every picture the art run keeps in `final/<style>/` for those acts is asked of the client's art table,
  and must load its own file. The call for each name is `art/names.ts` `callOf`: `char.<id>.<pose>` is
  `figure("enemy/<id>", pose)`, or `figure("hero", pose)` for the table's `hero`. Any other name is `picture` of the
  name with its dots made slashes. A stand-in, another picture, or one file drawn for several finals fails.
- A final's act comes from its enemy, its case, or the game's art tables. A final that nothing places is held at
  every stage.
- The client template follows both rules. Its frames carry `case:<id>`, with one frame for each encounter of its
  pack. Its art table draws from `FINALS` (finals by file name) and `HERO_ART`. `G4.wire.md` says what the wiring
  seat fills in.
- The art run is named but not on disk: undecided. The game names no art run: frames alone. The client has a build
  of its own: blind.
- Plants: `screen.wired-no-finals` (the HC check's template client), `screen.wired-no-frame`.

### The players' stages

- `players.ladder` (A5, F2) reads the latest result of the stage's job in `<runs>/<game>/results/<stage>/`. It fails
  when:
  - the result is missing, halted or unfinished;
  - the job refused a part (the reference's rungs, while the game has no fitted run policy);
  - the ladder has no reference rung;
  - a rung did not play every seed of the bill, or the bill is not the confirm seeds;
  - a rung is below the one under it beyond its interval (its paired difference's upper end is under zero).
- `players.pilot` (A2) reads the pilot's runs as far as they go. It fails when:
  - the result is missing, halted or unfinished;
  - the pilot played fewer runs than the bill names;
  - a run never ended (capped);
  - a card that is not junk was drawn at least once a run on average and never played.
- The pilot job's refusal of the count by mechanic action is listed for the seat, not failed. A2 now has a
  registered gate, so its brief names it instead of "judged by hand". The seat's report still carries the table and
  the "used the wrong way" list.
- Plants: `players.ladder-inverted`, `players.ladder-refused`, `players.pilot-stalled`.

### One tuning on screen

- A game shows one tuning. Regular and Hard are the only choice.
- The shell's new-run page offers the named tunings only when the game's manifest says `"inTuning": true`. A variant
  still loads by the page's `?variant=` and by a blind name.
- `screen.one-tuning` (G2, G4, J1, F1, F6) fails a shell page's new-run page that offers a tuning when the game is
  not in tuning. Plant: `screen.tuning-selector`. Ledger row: `B5.19-one-tuning`.
- `F4.md` and the F4 job say this.

### The scorecard

- `pnpm yard status --for final --game <id> [--runs <dir>] [--json <file>]` prints the grade first.
- Then it prints every band of the tuning stage's last reading (`verdicts/F3.json`), with its value, interval,
  seeds, player and difficulty.
- A value within its own interval's half-width of an edge is marked "near the edge". The core bands that decide the
  grade are marked.
- It draws no seed. It exits 1 when there is no reading, or when the reading was not on `seeds.frozen`.
- The F6 job runs it as a step and no longer refuses it.

### The dry run

- The harness's dry run makes its lanes the way `yard new` does: `ensureLanes`, sparse, with the art run in the
  graphics lane alone. An art batch's stub paints a picture into the art run.
- The plant: undo `primaryOf` so a stage of several lanes works in the gameplay lane. The dry run then fails in
  102 s, with the HC check's git error, at J1.
- Its scratch repository names a `renew` command for the art store's token: a push that carries pictures runs it
  first. Without one, every push from the first art batch on stays pending (`push.no-renew`), and the run goes on.

### Left

- **A push pending for good.** A run whose lanes name no `renew` command never pushes once a picture is in the trunk.
  Each stage end says the push is pending, and nothing halts. The dry run found this when its art batches began to
  paint. Whether a long-pending push should halt (DESIGN 2.8) is open.

- **A variant flag on `pnpm gfx`.** It is not a few lines in the loop. A shell game's frames are states its client
  scripts from the base pack, and `FrameSource.scripted` takes no variant. A page opened under `?variant=` would
  still draw the base. The F4 job refuses it and says so.
- **Each stage's own check wiring on a live game.** `screen.wired` was run on the stub's real frames (see the notes).
  No game has a kept final and a client yet, so the finals half has run only on plants.
