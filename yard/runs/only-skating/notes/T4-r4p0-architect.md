# T4 r4 p0 architect: notes

- Lane: yard-trunk-lanes/only-skating/gameplay at 16dda6b27 (`pnpm yard stage where T4 --game only-skating`).
- Base: the lane holds T4 r1's build plus T5's rounds; T3 r5's synthesis (`docs/yard/only-skating/mechanic/synthesis.md`, 1328 lines) is the new spec.
- Results/T4 holds only r1; the brief's `r3` does not exist. Read r1 as the last result.
- Late notes read at start: 230 rows, LN257 to LN658. Placed at T4: LN344, LN345, LN495, LN547-550, LN634, LN649-653.
  LN640-648 (T5) and LN654-658 (A3) are the T3 r5 referee's tuning notes for later stages.
- Read: synthesis (whole), T3 r5 synthesis report, referee report (T4 section, readings), last T4 r1 architect report,
  core mechanic.ts Mechanic/CountDef, Plan type, promise-examples check (LN262, LN263 bound: promises must name them).
- Core is the gameplay lane's path (lanes.ts). ActNo 4 breaks content-anchor's Record<ActNo, ...> (not our path): Act 4
  stays on ask T2-fourth-act. Most health and coin range / shop-only are additive: a core unit builds them (precedent:
  T4-incoming-payload built in the gameplay lane).
- Decisions so far: readers read the bar as played (points and Block); search.reorder on. Payloads land:<uid>, ride,
  skate:<uid>; `none` is ride. Line emits `landed` with the bar packed; debt runs feats.settle itself. Flags due-<kind>.
- Wrote the contract in the lane: mechanics/types.ts (rewritten), mechanics/feats.ts (shape), mechanics/state.ts,
  line/tuning.ts, debt/tuning.ts, line/index.ts, debt/index.ts, content/keys.ts (58 cards, 14 parts, owing->bought,
  Bailiff per god, park foes, a4-park), bible/plan.ts (53 promises; LN262 in 24, LN263 in 19; 7, 32 reworded),
  bible/forks.json (4 forks, 10 arms, job skeleton), test/helpers/fight.ts default debt run.
- Stubs with fixed signatures for every unit file (21 + cards.ts + parts.ts). `tsc` clean on mechanics/** and bible/**;
  content/, players/ and old tests break until their units land (expected: the old rules are gone).
- Late notes re-read: 230 rows, LN658 last, unchanged.
- Report written: run/results/T4/r4/p0/architect.md. Fifteen units, no shared path. Late notes re-read before
  finishing: 230 rows, LN658 last, unchanged; 91 taken, the rest not mine (placed at other stages).
