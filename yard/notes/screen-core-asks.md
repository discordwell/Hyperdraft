# What the screen asks of the core

Written by the screen's builders (audit 5.3) for the run that owns `packages/core` and the content. Each entry says what the screen draws, why the observation cannot give it today, and what would. The screen is built against fixtures meanwhile and draws nothing it cannot read.

## 1. The rival's meter: who advances it, and its result as data (2026-12-04, screen C0)

**Draws.** `design-v2/ui-v2-additions.md` section 3: at the band's end, the face of the enemy who advances the meter, its boxes, and a glyph for what a full meter does (`additions/c-rival-meter-1440x900.webp`).

**Today.** `EncounterView.meter` is `{ name, result, filled, size }`. Sorkin Writes Everything Down observes `{ name: "The runner reaches the Ragman", result: "Set *ragman_warned*", filled: 0, size: 3 }`. Nothing says which enemy advances it (the content's `rival.advancedBy`), and `result` is a sentence built from a flag id, which the screen would have to parse to pick a glyph, and which is not words a player reads.

**Asked.**
- `meter.by: EnemyId[]`, the content's `advancedBy`, for the face.
- `meter.resultParts: PartView[]`, the result as parts (`flag`, `rewrite`, ...), for the glyph, as `StepView.onFillParts` does for an on-fill.
- A player's words for a flag-only result in the tooltip ("the Ragman is warned"), from the content, in place of "Set *ragman_warned*".

## 2. Intents after a staged spend (2026-12-04, screen C1)

**Draws.** An intent's chips over each head: the number that lands if you end your turn now (ui-v2 D21, audit 5.6 item 7).

**Today.** `IntentView.parts` reads the end of turn with nothing spent. A staged spend whose on-fill acts before the enemy turn changes what lands: the Ledger Cage's *Read the debts* sends every Debtor out and swaps the Ragman's move, so with it staged the Debtor's fist 3 will not land. The heart tag follows the staged spend already (the client's spend preview, the core's step on a public sample), so the tag and the chips can disagree while such a spend is staged. With nothing staged they agree (client test/encounter/truth.test.ts, at every end of turn of five played runs).

**Asked.** `spendLanding` (or a sibling) to return, for the staged spend, each actor's intent parts as they would land after it (or null for an actor that will be gone), so the chips can follow the plan as the tag does. Until then the client draws the observation's intents.

## 3. The optional step's reward as data (2026-12-04, screen C2)

**Draws.** The optional step is a dashed tile with its symbols and pips, and after it the reward as a glyph and a number (ui-v2 D9, mock `r-rain`: the coin and "+10").

**Today.** `OptionalStepView.reward` is a sentence ("gain 10 gold", "sets *cufflink*"), and its `onFillParts` is empty: the reward is not a part. The screen would have to parse the sentence to pick the coin or the clue and read the 10, so the tile draws no reward and its tooltip carries the sentence (in a player's words, the flag's meaning in place of its id).

**Asked.** `OptionalStepView.rewardParts: PartView[]` (a `reward` part with its `RewardGrant`, a `flag` part), the reward as it would be paid if the step filled now, so the tile can draw the coin and "+10" or the clue.

## 4. Not asks, noted

- The reference fixtures (`packages/client/src/shared/hooks/reference.ts`) lay encounter v2 section 6's staging over four Act 1 cases still in A4's mechanical conversion: the room (6.2), the cellar (6.1), Twelve Dollars (6.6) and the Ledger Cage (6.5). When the content batches stage those cases, each patch there goes and the fixture reads the case as it is; `test/shared/reference.test.ts` says which moment moved.
- Drinking's third design (`drunk {count, next: {miss, dead}, refuses}`, ui-v2 7.6) is not in the observation yet; the symbol table carries its words (`drunk`, `miss`, `dead`, `refused`) for when it is.
