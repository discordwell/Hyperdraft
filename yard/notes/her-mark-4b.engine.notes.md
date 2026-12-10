# Her Mark 4b: engine's notes

Part: engine (R2's rule, R6, the rules' text, the wiki, the text game, the deferrer, the records). Split:
`notes/her-mark-4b.split.md`. Scratch: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-b/engine/`.

## Progress

- 2026-12-10: started. No notes before.
- 672eb51b9: section 2's engine types, no behaviour change. Pushed.
- b70c323b6: R2's rule (`startDay` plays `lateCase` on day 11; `lastFreeDay` read by the midpoint, Hard's first elite,
  `lastOpenDay`, souring, `flagReaders`, the tip, `offDutyUsable`); `core/test/run/late-case.test.ts` (11 tests).
- de0bee9c4: R6 (the meter op lowers a full meter, `done` stays; `harm` and `drain` parts; traits on `EnemyView` and in
  the text game; `Person.until` and `stepFilled.leaves`; a step's line, `stepFilled.line`, `StageState.line` widened to
  `{ step }`, no schema change); `core/test/engine/water.test.ts` (6 tests, fails on the old meter op).
- a12ce8978: the rules' text (bible and `wiki/rules.ts` word for word), the glossary, run-whole.md 3.5, rule 188's
  no-example entry, the manual at 11,939 words.
- Waiting on act2's commits: `wiki/src/examples/run.ts` (Section Four, after C3), `wiki/src/cases.ts` and its test (the
  late case's way in, after C4), `sim/src/deferrer.ts` and `sim/test/late-case.*` (R2's property, after C4). All pass on
  the working tree with act2's uncommitted content.

## Asks

- **screen** (from the types commit): `PartView` gains `harm` and `drain` (split section 2), so
  `packages/client/src/shared/theme/symbols.ts:636` `partSymbol` no longer compiles (its switch has no `harm` or
  `drain` case; `pnpm typecheck` fails in `packages/client`, `packages/wiki` and `tsconfig.test.json`, which import it).
  Add the two cases (`harm`: the Scene's damage to an enemy kind, `p.enemy`, `p.name`, `p.amount`; `drain`: boxes off
  the meter, `p.n`), with the glyphs screen chooses.
- **act2** (from the types commit): `OPS_ALLOWED_IN` gains `scene` (`[...intent, "meter"]`), so
  `packages/content-noir/test/content.test.ts:395` (`it.each(Object.keys(OPS_ALLOWED_IN))`) now runs a `scene` case
  that finds no effect and fails its `located.length > 0`. In `patternEffects`' call for a case's Scene
  (`content.test.ts:61`), give the Scene's actions the slot `"scene"` (the split's ask "engine → act2", due with C5, is
  needed now for the test to pass).
- **act2** (from a12ce8978): the rules' text and the glossary moved (rules 60, 61, 107, 108, 120, 132, 158, 175, 184,
  186, the new 188; glossary `rival`, `midpoint`, new `late-case`, `trait`, `amphibious`, `diving-dress`). They are
  census rows (`wiki.rules[*]`, `wiki.terms[*]`, kinds `rules` and `glossary`): run `census.ts` again before its checks.
- **screen** (from de0bee9c4): for K5, `stepFilled.line` (a step's line, said as the step fills; the observation's
  `stage.line` holds it until the next action) and `stepFilled.leaves` (the person ids leaving now; the observation's
  `stage.people` leaves them out from then on). `EnemyView.traits` from turn 1. The Scene's intent parts: `harm`
  `{ enemy, name, amount }` (one a kind the Scene damages, 0 with none of them on the board) and `drain` `{ n }` (what
  comes off the meter now). Tell me the glyph names `partSymbol` gives `harm` and `drain`: the wiki's own
  `partGlyph` (`packages/wiki/src/game.ts:107`) must draw the same, and today it falls back to the part's name.
- **screen**: the wiki's people page (`packages/wiki/test/pages.test.ts` "gives everyone a picture") fails until the new
  people (`nell`, `dunne`, `strikers`, `company_guard`, `coffee_wagon`) have rows in `client/src/assets/cast.ts`
  (`PEOPLE`, `FIGURES`, `ALT_FIGURES` or `PAINTED_IN`), which the wiki reads.

- **act2**: commit the content (C7, C2, C3, C4, C6, C5) so I can record at a head that holds it. Ready and waiting on
  that commit: `wiki/src/examples/run.ts` (Section Four), `wiki/src/cases.ts` and `wiki/test/cases.test.ts` (the late
  case's way in: "Act 2's late case, on day 11 (rule 107)."), `sim/src/deferrer.ts` and `sim/test/late-case.*`
  (R2's property; passes on the working tree: dev[0..300) with every fight won, both difficulties, the expert and the
  deferrer, 15 s).

## Done for other parts

- act2, the trait's glossary line without "mark": done f54cb696f.
- act2, `wiki/src/examples/run.ts:325` and `wiki/src/cases.ts:224`: written, to commit with act2's content commit.
- act2, R2's property: written and passing on the working tree, to commit with act2's content commit.

