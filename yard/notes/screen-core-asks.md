# What the screen asks of the core

Written by the screen's builders (audit 5.3) for the run that owns `packages/core` and the content. Each entry says what the screen draws, why the observation cannot give it today, and what would. The screen is built against fixtures meanwhile and draws nothing it cannot read.

## 1. The rival's meter: who advances it, and its result as data (2026-12-04, screen C0)

**Draws.** `design-v2/ui-v2-additions.md` section 3: at the band's end, the face of the enemy who advances the meter, its boxes, and a glyph for what a full meter does (`additions/c-rival-meter-1440x900.webp`).

**Today.** `EncounterView.meter` is `{ name, result, filled, size }`. Sorkin Writes Everything Down observes `{ name: "The runner reaches the Ragman", result: "Set *ragman_warned*", filled: 0, size: 3 }`. Nothing says which enemy advances it (the content's `rival.advancedBy`), and `result` is a sentence built from a flag id, which the screen would have to parse to pick a glyph, and which is not words a player reads.

**Asked.**
- `meter.by: EnemyId[]`, the content's `advancedBy`, for the face.
- `meter.resultParts: PartView[]`, the result as parts (`flag`, `rewrite`, ...), for the glyph, as `StepView.onFillParts` does for an on-fill.
- A player's words for a flag-only result in the tooltip ("the Ragman is warned"), from the content, in place of "Set *ragman_warned*".

## 2. Not asks, noted

- The reference fixtures (`packages/client/src/shared/hooks/reference.ts`) lay encounter v2 section 6's staging over four Act 1 cases still in A4's mechanical conversion: the room (6.2), the cellar (6.1), Twelve Dollars (6.6) and the Ledger Cage (6.5). When the content batches stage those cases, each patch there goes and the fixture reads the case as it is; `test/shared/reference.test.ts` says which moment moved.
- Drinking's third design (`drunk {count, next: {miss, dead}, refuses}`, ui-v2 7.6) is not in the observation yet; the symbol table carries its words (`drunk`, `miss`, `dead`, `refused`) for when it is.
