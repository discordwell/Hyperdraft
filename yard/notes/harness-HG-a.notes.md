# Harness HG-A notes: the loops and the gate

Branch `yard-hg-a`, cut from `origin/yard-hf` (a31eba243). Report: `harness-HG-a.md`.

## Progress

- 2026-12-09: started. Read worker.md, harness-HF.md, the open asks to harness in delve's asks.jsonl, and T7 r1's
  verifier, integrator and fixer reports.

- Item 1 (`5ce19b036`): loops/facts.ts names each shell plant's page kind (play turn, choice). A kind with no frame of
  the game is proved on the fixture's (stub, `REFERENCE` of harness/readers/pictures.ts) frame, built from this tree and
  served on a free port; the step prints per game which plants its own frames proved and which the fixture carried and
  why. The fixture itself carries nothing (`plantPlaces`, loops/facts-plants.test.ts).
- Items 2 and 3 (`16e1ba738`): play.spec plays a plan from loops/play-plan.ts (seeds 1..20 on the engine alone by the
  sim's expert, Regular; listed: those that win their first fight and end within 600 actions, fewest actions first, at
  most 3). On stub every seed wins (50 to 89 actions); listed 20, 12, 19. `setting()` waits for still. policy.ts and its
  test deleted (nothing else used them; packages/shell/test/bench/index.tsx line 6 still names policy.ts: B's file).
  gfxPlan typechecks every tsconfig.json in a shell game's client folder and runs its vitest.config.ts. `pnpm typecheck`
  is loops/typecheck.ts: the named projects plus every tsconfig.json under games/ (27 projects clean on this branch).
- Scratch: `scratchpad/hga/t7` is a detached worktree of yard/delve/T7 (7737df31d) with yard-hg-a merged, node_modules
  linked from this worktree. Runs there on YARD_GFX_PORT 4871.
- Measured on the slice (scratch, 2026-12-09): `pnpm gfx --game delve` green in 109 s: delve client typecheck and its
  tests' project, delve client tests, the shell's tests; facts 49 frames, 14 of 14 plants on delve's own frames, 10 of
  10 carried by the fixture stub (the five choice plants at two sizes). First gfx:input run: the plan listed seeds 15,
  14, 2 (every seed 1..20 wins its first fight on delve with the expert; one, 8, runs past 600 actions); motion at rest
  and LIGHT passed; OFF failed (moved 179.5 px): the played turn felled a foe and the line closed up. OFF now holds that
  no figure glides (two frames running), `glides` in play.spec.
- Port 4871 was taken by another team; this unit's runs use 4923 (gfx) and 4927 (contract facts), 4931 (yard play).
- Item 4 (`458d7125b`): screen.truth + loops/held.ts + six plants; contract page holds figures/legal; base-v2 retaken
  (text-cover test now strips the base fight's cover, which the HF facts step reads on play turns). The contract's own
  facts pass shows 20 of 24 plants (label cut: END has 3 letters; bar: the contract's small cards) - these are the
  contract page's, unchanged by this unit.
- Fixture floor for screen.truth (scratch, with the contract lines B/integrator must add: page.ts FigureFacts,
  GamePageFacts.figures, game.ts FactsTable.figures, hooks.ts facts() passes it on a fight, the template's facts.tsx
  figures): 155 pages, 285 figures and 645 controls with an action held to the state, no fault.
- Item 5 (`ebe94075d`): steps.ts rerunTimeouts/timedOutOnly; game.ts, soak.ts; client.ts runLoopStep reruns a quiet
  vitest step's timed-out files alone once.
- Item 6 (`1a...` see git log): harness/cmd/play.ts; stop 1's slice `pnpm yard play --game <id>`; straightIn opens the
  default variant of a game not in tuning. On the slice: / -> 302 index.html?variant=as-decided; ?variant=ring-and-a-half 200.
- Item 7 (`6dc89e704`): state.ts afterGate reads open items' asks; advance passes `filed`.
- First game frames: recording in this worktree (loops/frames.ts, 2 workers) for the screen.truth floor on its build.
- Slice, scratch: with the shell ActionButton, the verifier's M04 (no lift legal) passes screen.truth (345 action
  controls, no fault): the button disables itself and drops its key, and legality is the client engine's own. The
  committed slice's 80 client tests pass M04 too; the fixer's 109 (uncommitted, in the lane) hold it.
- First game floor: the frames record needs up to 10 rounds of ~20 min here; stopped after 2. One expert run (seed 3,
  every 6th state, 103 frames) at 1440x900: 86 fights, 245 figures, 185 action controls, 0 faults; live checks 0
  mismatches. The client build rewrote CREDITS.md and manifest.gen.ts; both put back.
- Suites at 81150eda1: unit 228, stage 49 (first run's afterAll tripped when another team removed the yard-hf worktree
  mid-run; rerun clean), lanes-run 14, machine 42, briefs 68, screen 146, intake/stop 67+, shell 230, dry run 28;
  pnpm typecheck 27 projects clean.
- The contract patch for B/integrator: notes/harness-HG-a.contract.patch.
