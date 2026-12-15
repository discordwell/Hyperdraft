# T7 r1 p0 architect: notes

- Started 2026-12-14. Lane: graphics, branch yard/only-skating/T7, lane HEAD 93fc65fc8.
- Late notes read at start: 53 rows (LN257 to LN373). T7's: LN282, LN314, LN329, LN331, LN343, LN358, LN369, LN372.
- Recipe: yard/notes/harness-X5.md "A game's T7"; model: runs/beast/results/T7/r1/p0/architect.md.
- Steps 1 to 4 done: template copied to yard/games/only-skating/client; game.json names the client; tsc clean (299 files).
  `pnpm client:build` builds the bundle but exits 1: "the pack has no intro (content `intro`)" (client/intro.ts throws).
  The pack's content has no `intro`; the story's a1-intro has three pictures. Needs content/intro.ts + one field in content/index.ts.
- Art handoff written: run/results/T7/r1/p0/art-handoff.{json,md}: 206 keys, 33 finals, 173 nothing.
- Probes (scratch probe1-4.ts): run opens on a cold-open fight (seed 7: three Troopers, stairs). Fight legal: plays,
  `endTurn:` (empty line), then `endTurn:land:<uid>` per foe and `endTurn:ride`; endTurnNames "Land on Trooper 1 for 12", "Ride on".
  The template's `legal` drops every endTurn with a payload: the engine unit must keep them.
  The gods' offer (`screen.hub`, keys mech:debt:walk / mech:debt:take:<gift>) is legal on the reward, the opening stash
  (prizeRelic, opening: true) and the board until walked: the template draws no hub, so the client must.
  Map: 9 rows, kinds first/shop/fight/stash/again/rest/hard/last, stops carry name, marks [party, spot], says, pays.
- T5 (gameplay lane, not merged) changes LineView: adds `raw`, `ends`; drops `held`. Client must not read `held`, and
  prices the ends from core endTurnPlan itself.
- Contract written: yard/games/only-skating/client/shape.tsx (typechecks; client/test/shape.test.tsx 4 tests pass).
  State, actions, events and view are the pack's, unwrapped; SkateObs = Observation & { turn, owed }.
- The pack's intro: content/intro.ts (new; the bible's a1-intro as three pictured screens) and `intro: INTRO` in
  content/index.ts. `pnpm client:build --game only-skating` now exits 0. Regression test in shape.test.tsx fails
  without the field (checked). The game's pack, story, data and map tests pass (81).
- T5's gameplay lane adds an inline `intro` of lines to content/index.ts: the merge keeps one (ours, pictured).
- Manifest: lanes.graphics widened (bible/story.ts, bible/screens.json, content/intro.ts, content/index.ts,
  test/story.test.ts, test/map.test.ts) for LN282's story unit.
- My mistake: a stray `cp` overwrote a file in the machine's temp folder left by an earlier session; nothing of the run.
- Ask filed: T7-story-ids (to gameplay; LN282 finding 8's identifiers that reach mechanics and content).
- Art handoff re-run after the intro: 208 keys; added panel.intro_zine, panel.intro_road.
- Report written: run/results/T7/r1/p0/architect.md (nine units, the gesture table, twelve decisions).
- Late notes re-read before finishing: 53 rows, unchanged.
