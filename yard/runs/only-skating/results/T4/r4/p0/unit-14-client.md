# T4 r4 p0 unit-14-client: the client on the new views

Unit `client` of the architect's plan (`run/results/T4/r4/p0/architect.md`). Paths: `yard/games/only-skating/client/**`.
Lane `yard-trunk-lanes/only-skating/gameplay` at `16dda6b27`, with the other units' bodies joined in the working tree.
Nothing is committed.

## Result

- The client typechecks clean in both its projects (`client/`, `client/test/`): 0 errors.
- Its suite is green on the joined lane: 22 files, 253 tests pass, 10 skipped. 8 of the skips wait for a pool card that
  takes a foe (see Decisions); 2 are the look's own, skipped before this round.
- The stage's gate run in the lane passes all 10 checks (`pnpm yard check --stage T4 --game only-skating`).

## What the client draws now

| Rule | Where |
|---|---|
| The ends of the turn: land on a foe, ride (with an empty line too: the line's `none`), skate with Velvet | `shape.tsx` `END`, `readEnd` |
| Each end priced by its own step on a copy (claims), with the line's words for it (`LandPrice`, `EndPrice`) | `turn.tsx` |
| The bar of four kinds, each kind's symbol and count, the lead ringed, missing symbols as outlines | `line.tsx` `KindCount` |
| Grip beside the bar (LN600); the closing-in hit; what Dead Hang holds; the sand | `line.tsx` `Line` |
| The counter under the bar (LN615, promise 22), from `LineView.counter` | `line.tsx` `Line` |
| What each kind is for, on its hover (LN604, LN606, LN607, LN609, LN610) | `line.tsx` `KIND_FOR` |
| A landing's words and its Ultimate word (LN509); the gods' crack when its feats let a debt go | `line.tsx` `LandMark` |
| The ride's whole price in the line's words (LN502), the god trick named, badges for a Grip spent, a wipe-out, a held hit | `line.tsx` `Sticker` |
| Skate with her (LN621, LN622; the bible's `fight/redeem`) beside Velvet's landing while it is listed | `line.tsx` `SkateMark`, `fight.tsx` |
| The line dragged rings every foe it can land on (LN503) | `fight.tsx` `draggingLine` |
| The gods on the run bar: the debts as a crack and count, eight places two an act (LN612), each blessing by its god's mark (LN624), dim while it sleeps, dark once its act is over | `bar.tsx` `Gods`; `turn.tsx` `godsOfRun` |
| The offer: each blessing its own control in the arm's order, its god and price; Walk on apart (LN597); any other act of theirs by the hub's words | `offer.tsx` |
| The gods' answer by the blessing's god (`gods/taken/<kind>`), the refusal by act | `offer.tsx` `godsAnswer`, `slice.tsx` `answerOf` |
| The gods' moments said over the stage: a debt let go (the owner's line, LN264), a feat seen (`gods/seen`), a Bailiff come in by his god, most health cut | `slice.tsx` `saidAt`, `fight.tsx` `saidLine` |
| A card's face: its kind's one symbol (LN617), tagged trick or plain card | `table.tsx` `cardGlyph`, `faceKind` |
| Her marks (Grabbed, Roped, Whistled, the Bought's mark); a Bailiff's god's mark under his plate; a Wright's seized trick | `table.tsx` |
| The beats: a landing's pose and attack on its turn end's cue; a ride's hold; Grip spent and a wipe-out on her; an Ultimate stamped; a loot's coin on the blow it comes of | `beats.tsx` |
| The keywords: the terms the pack's rules text says, at the tuning's numbers | `index.tsx` `termsOf`, `keywordsOf` |
| The glyphs: the four kinds, a plain card, Grip, closing in, held, decay, wipe-out, Ultimate, skate, the gods' four marks, the foes' statuses | `glyphs.tsx` |
| The scripted frames on the new rules (none missed) | `facts.tsx` |
| The 2D stand-ins and spans for the new foes; the new parts told apart | `standins.tsx`, `spans.ts` (re-measured by `art/spans/measure.mjs`) |

## Carried and dropped

- Carried: the step-on-a-copy pricing and its claims (B5.29-page-says), the landing marks, the sticker and its "why"
  while she cannot ride, the aim gesture for a card that takes a foe, the seams, the rest page, the said-over-the-stage
  moments, the run walked for frames, every layout and look test whose class still holds.
- Dropped, with their rules (synthesis 17): half turns and the spin dial, the bail and the line lost to it, Hold, Ridden
  as a foe status, Winded, the gifts and Walk on's "you owe nothing" gift words, the Bailiff told after a bail and paid
  with the gift, section 9's worked fight (its cards `pop_out`, `slate_grip_tape` are gone).

### Tests

Rewritten to the new rules: `engine`, `fight`, `seen`, `shape`, `offer`, `words`, `beats`, `looked`, `looked-r2`,
`facts`, `look` (glyphs and poses). Carried as they were: `ahead`, `frame-claims`, `frames`, `hand`, `pages`,
`removal-ends`, `rest-seen`, `sweep-sample`, `tips`, `unclaimed`. `vigil`: the foe list's `owing` is `bought`, and its
status test asks that some foe wears a status. New helper `client/test/pack.tsx` reads the pack's tricks by kind.

Dropped tests, each with its rule: the 540 posed as a half turn short (now three spins short of the 720); the bail and
loot rider; Ridden stamped on each foe; a Hold spent on the blow; the Bailiff told after a bail and Winded; section 9's
720 at 28 and its debt for Speed; a gift's debt words split; the line drawn lost from a bail.

## Asks

- Filed `T4-card-poses` (to graphics): `style/poses.json` plans no pose for 33 of the pool's cards; they are drawn by the
  beat's fallback until it does.
- Filed `T4-game-terms` (to words): LN496's click-to-wiki and LN606's link need the game's terms
  (`yard/games/only-skating/wiki/terms.ts`); the shell draws both for a game that hands them in.
- Answered `T2-gods-answer`: the client reads the answer by the blessing's god.

## For the integrator

- `LineView` carries no `seized`. The client reads the Wrights' seized tricks off the line's state in its engine
  (`turn.tsx` `seizedOf`). A `seized` field in the view would let it read the observation alone.
- `LineView.skate` holds the payload, not words. The client words the control by the pack's name for it.
- Between fights the client builds the gods' view from the run's `DebtRun` in `DebtView`'s shape (`turn.tsx`
  `godsOfRun`), repeating the rule that an empty place goes dark when its act ends. A `debtViewOfRun` in
  `debt/observe.ts` would let both read one rule.
- Found, not mine: a landing on Velvet that puts her to 1 says "Velvet stands at 0." (`LandPrice.words`, line-view's
  `landPrice`). The step leaves her at 1.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| The page tests of a card picked up for its foe run on a pool card that takes one, and skip while there is none | give Pressure Flip a target | the T4 r4 pool has no card that takes a foe (`mechanics/line/cards.ts`); the line's drag is now the gesture that takes one, tested | give a card a target in `line/cards.ts`; the tests run on it |
| The ride's whole price is said in the sticker's tooltip, not at rest | print it under the sticker | L74 and L108: words at rest are the sticker's two; the badges show a wipe-out, a Grip spent and a held hit at rest | draw `End.words` beside the sticker |
| The counter's words stand at rest under the line; the line's room is 60 px, was 44 | the counter in a tooltip | LN615: "the screen says how many more"; synthesis 2.6: "a line under the bar says so" | `line.tsx` `Line`, `table.tsx` `LINE_H` |
| The walked run leaves the stash's offer; a frame of its own shows the map owing | walk the run owing | a plain player who owes meets a Bailiff whose hit doubles while a Greedygut holds her, and loses in Act 2 | `facts.tsx` "the run walked" |
| Velvet and the Receiver stand at a boss's height | the Bailiffs' party height | the pack's role for both is `boss`; `seen.test` holds every boss at half again her height | `table.tsx` `kindOfFoe` |
| The look's fixtures name the pack's foes and moves now (no Ridden, Rattled or Slowed chip; the Bailiffs per god and on the rails) | leave them to T7 | `vigil.test` holds the fixtures to the pack; the old ones broke on the new pack | `client/skin/ui.ts` |
| Keywords are the terms the pack's rules text says, filtered by construction | a fixed list | the shell marks keywords in rules text alone; `words.test` holds it | `index.tsx` `keywordsOf` |

## Done

- The client brought to `LineView` and `DebtView` with the shell's own parts, every page drawn and true to the step.
- Its tests rewritten to the new rules and green; the look's fixtures and stand-ins brought to the pack's foes.
- Two asks filed, one answered. The gate run in the lane passes.

## Open

1. 33 cards have no planned pose (ask `T4-card-poses`).
2. A click on a rule word opens no wiki page, and a kind's hover links to none (ask `T4-game-terms`).
3. The landing words on Velvet say "stands at 0" (line-view's).
4. `LineView` lacks `seized` (a contract change for the integrator).

## Left

- The aim gesture's page tests are skipped while no pool card takes a foe.
- Skate with her is tested on a planted Last Park. The map does not deal Act 4 until ask `T2-fourth-act`.
- No scripted frame holds a wipe-out mid-replay. The beats test holds it.
- How the new parts look is the next screen stage's: the line's two rows, the bar, the eight places.
