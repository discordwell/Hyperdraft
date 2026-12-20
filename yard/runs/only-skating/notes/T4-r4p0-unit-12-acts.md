# T4 r4 p0 unit-12-acts (unit "acts") notes

Lane: yard-trunk-lanes/only-skating/gameplay at 16dda6b27.
Paths: yard/games/only-skating/content/{act1,act2,act3,gods,park}.ts, test/{acts,park}.test.ts, bible/story.ts,
docs/yard/only-skating/story/synthesis.md.

## Log
- Read worker.md, the brief, the architect's report.
- Read late-notes (230 rows, LN257 to LN658), the mechanic synthesis 2, 3, 6.3, 7, 11, 12, the story bible, story
  synthesis 6.3, 6.9, 7.4, 12, round 1's acts test, the contract (types.ts, keys.ts, state.ts, both tunings).

## Exports other units read (written first, 2026-12-20)
- `content/gods.ts`: `BAILIFF_OF: Record<Kind, FoeKey>` (`bailiff_spin` ...), `bailiffDefs(): EnemyDef[]` (the four, each
  `mech.debt = { god }`, `mech.line = { party: "collectors" }`, one move Hook flagged `due-<kind>`, face size =
  DEBT_TUNING.bailiff hp[0]/hit[0], the Carver's face hit half again; acts [1,2,3]). The debt sizes him at arrival
  (core addEnemy `hp`, `dues` stacks for the rest), as round 1 did. NOT in act1()'s foes: the pack adds them.
- `content/park.ts`: `park(): { foes: EnemyDef[]; fights: CaseDef[] }` (Velvet `role: "velvet"`, `rails_bailiff`
  `role: "rails"` (face hp/hit = DEBT_TUNING.park; the debt doubles his hit as a Bailiff's), the Receiver `role:
  "receiver"` (not in the room: the line brings him in, promise 31); case `a4_park`, room [velvet, rails x
  DEBT_TUNING.park.rails], `mech.line = { spot: "bowl", kinds: all four, ultimate: "always", park: true }`, case act 3
  until T2-fourth-act). `PARK_SEAM` (LN634: the seam into Act 4's heal, read from the bible). The pack adds park().
- The case builder (`content/act1.ts` `caseDefOf`, kept name) now gives every case `mech.line.kinds` (kinds[0] its
  shape's, a second on most), codex stars (`ultimate: "codex"`, two an act), and its scene's opening line (LN548).

## Built (content compiles; data probed in scratch)
- act1.ts: shared builders moved here (actPackOf from act2; one case builder `caseDefOf` for every act and the park;
  `spotOf`, `SPOT_KINDS` (33 of 44 page fights and bosses wear two), `STARS` (codex, two an act), `lineOf`/`VOICES`
  (each fight opens on its scene's first line, LN548), `actNoOf` (Act 4 as core's 3). Provost's `example` flag gone.
  Bailiff moved out to gods.ts. Act 1's leads are now actPackOf's (lead_<key>); no test named the old ids.
- act2.ts: Bought `mark` (was debt `push`), key `bought` (LN550); Huntsman `net` (was `mark` losing the line); Cook's
  pot 12 with no `squeeze` (gone from types.ts).
- act3.ts: Oathless hits flagged `oath`; lord's heave is a hit and Block 10 (no `heave`); a3-early = one Bailiff of each god.
- gods.ts, park.ts: as the exports above. The Carver's face hook is 6 (4 x 1.5): the debt sets dues = target - face.
- Not placed: optional tricks (core's optional step fills only by its spend at a turn's end; the line never spends).
- Tests: test/acts.test.ts rewritten (data: party census + break, stray words + break, LN550, marks, bosses, growth,
  gods' Bailiffs, spots LN616 + break, way in LN548 + break; engine: each party planted), test/park.test.ts new. 3 engine
  tests wait on siblings: the Levy (loot not wired into line beforeBlock), the cue and the oath (pack's status table).
- Aligned with debt-fight's bailiff.ts: rails face flat (debt doubles every Bailiff by dues); a3-early holds the Scab's,
  the Catch's and the Kick's only, since the debt sizes a placed Bailiff as Sign Here's walk-in (the Catch's, no cut),
  which would make the Carver's trait false there.
- Story synthesis 6.4 (opening choice, matching test/story.test.ts), 6.9 (built), 12 (Act 4 built not dealt; ways in
  placed; optional tricks waiting) updated. Pack tests that read my exports pass (map, story, game, pack: 140).
- Cue test moved to a3-rewrite (a3-first-play is a Hands spot: Grip takes 1 off the closing-in hit). Gate rerun: my
  content checks pass; promise-examples fails on 24, 47, 49 (debt-hub's). Report written: run/results/T4/r4/p0/unit-12-acts.md.
