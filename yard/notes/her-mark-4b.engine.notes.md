# Her Mark 4b: engine's notes

Part: engine (R2's rule, R6, the rules' text, the wiki, the text game, the deferrer, the records). Split:
`notes/her-mark-4b.split.md`. Scratch: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hm-scratch/acts-b/engine/`.

## Progress

- 2026-12-10: started. No notes before.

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

## Done for other parts

