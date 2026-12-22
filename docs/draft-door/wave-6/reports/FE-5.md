# FE-5 report: one question and an end screen for a concede, and the kit's three faults

Unit FE-5, branch `hd-w6/FE-5`, cut `b536b3938bb97a92b379ffd7048b9f14e968a22c` (`hd-w6-all` after HS-8, PKM-7 and YGO-6 merged). Client only: no file under `src/`, `tests/` or `scripts/` changed, so the Python suite and `suite_diff` were not run (proof 9).

## What a player sees now

- In Depths, Finance, Magic, Hearthstone, Pokémon and Yu-Gi-Oh!, a concede asks one question, the layout's "Leave the match?". In Depths and Finance "← Lab" asks it; in the other four the Concede button asks it. Leave sends the concede. Once the server answers, the kit's `EndScreen` shows "You lose", "You conceded", three numbers, Rematch (from `match_config`) and Back to Draft, and the page stays on the match until Back to Draft. Stay sends nothing. No native dialog appears.
- A concede the server refuses shows its message where the view shows errors, and no end.
- After any end in Hearthstone, Pokémon and Yu-Gi-Oh!, "← Lab" leaves at once (they passed no `live` before).
- Pokémon's Rematch replays `match_config` (the decks and the difficulty), as Hearthstone's does.
- The action log paints its own dark ground, so it reads on a light board.
- A `KeywordTip` inside a control (a face that is a button) is plain text with its tooltip on hover, never a link, also when the face becomes a control after the term was drawn (a Cats hand card once it is the person's turn, a Finance tile once it is selectable). The glossary link for such a term is in the face's inspector, where the inspector lists the term (step 7 lists the terms it does not list).
- A disabled control shows one tooltip: no kit tooltip inside it opens while its reason shows, and a board can fold the control's own hover text into that tooltip (`tip`).

## Commits

| Commit | Step |
|---|---|
| `a8bf3e51c` fix(draft-kit): a KeywordTip inside a control names its term as plain text, not a link | 1 |
| `08700b079` fix(draft-kit): a disabled control shows one tooltip | 2 |
| `2fc037a97` fix(draft-kit): the log paints its own ground, so it reads on a light board | 3 |
| `85afc7438` feat(draft-kit): useConcede, one concede per match and the words its end gives | 4 |
| `c601c6ccd` fix(depths, finance): a concede asks once and ends on "You conceded" | 5, 6 |
| `3e6ca5e35` fix(mtg): Concede asks the layout's question and ends on "You conceded" | 6 |
| `4c9ecada5` fix(hearthstone): Concede asks once, ends on "You conceded", and a finished game's ← Lab leaves at once | 6 |
| `b98440210` fix(pokemon): Concede asks once and ends on "You conceded"; Rematch replays match_config | 6 |
| `6973cf8aa` fix(yugioh): Concede asks once and ends on "You conceded", with a Rematch | 6 |
| `0d7f7180d` test(draft-kit): the log's mounted contrast case checks its ground before its colour | 3 |
| `ea9959b3e` docs(draft-door): FE-5's report | report |
| `2b0392491` fix(draft-kit): a KeywordTip checks for a control after each render, so a face that becomes one drops the link | round 2, 1 |
| `29ac4cf34` docs(draft-door): FE-5's report carries the board patch exactly as proved, so git apply takes it | round 2, report |
| (this section) | round 2, report |

## Files changed (added / removed)

| File | + | − |
|---|---|---|
| `frontend/src/components/brand/GameViewLayout.test.tsx` | 51 | 23 |
| `frontend/src/components/brand/GameViewLayout.tsx` | 18 | 12 |
| `frontend/src/components/draft/ActionLog.test.tsx` | 66 | 1 |
| `frontend/src/components/draft/ActionLog.tsx` | 28 | 4 |
| `frontend/src/components/draft/KeywordTip.test.tsx` | 61 | 0 |
| `frontend/src/components/draft/KeywordTip.tsx` | 56 | 17 |
| `frontend/src/components/draft/RefusalNote.test.tsx` | 39 | 0 |
| `frontend/src/components/draft/RefusalNote.tsx` | 31 | 6 |
| `frontend/src/components/draft/index.ts` | 3 | 1 |
| `frontend/src/components/draft/useConcede.test.tsx` (new) | 101 | 0 |
| `frontend/src/components/draft/useConcede.ts` (new) | 67 | 0 |
| `frontend/src/pages/DepthsGameView.test.tsx` | 87 | 0 |
| `frontend/src/pages/DepthsGameView.tsx` | 12 | 17 |
| `frontend/src/pages/FinanceGameView.test.tsx` | 69 | 0 |
| `frontend/src/pages/FinanceGameView.tsx` | 13 | 17 |
| `frontend/src/pages/GameView.test.tsx` | 65 | 0 |
| `frontend/src/pages/GameView.tsx` | 52 | 15 |
| `frontend/src/pages/HSGameView.test.tsx` | 72 | 0 |
| `frontend/src/pages/HSGameView.tsx` | 57 | 33 |
| `frontend/src/pages/PKMGameView.test.tsx` | 79 | 0 |
| `frontend/src/pages/PKMGameView.tsx` | 73 | 35 |
| `frontend/src/pages/YGOGameView.test.tsx` | 71 | 0 |
| `frontend/src/pages/YGOGameView.tsx` | 53 | 13 |
| `docs/draft-door/wave-6/reports/FE-5.md` (new) | this file | 0 |

## Step 0: the cut and the reproductions

`git diff 910384974..b536b3938 --stat -- frontend/src/components/draft frontend/src/components/brand frontend/src/pages`: the kit and the layout unchanged; `CatsGameView`, `HSGameView` (26 lines), `PKMGameView` (323), `ReplayView`, `YGOGameView` (14) and their tests changed. The lines I worked from at the cut:

- `DepthsGameView.tsx`: `handleConcede` `:114-123`, the end `:161-180`, the layout's props `:183-191` (`onExit` `:190`).
- `FinanceGameView.tsx`: `handleConcede` `:125-134`, `over` `:167`, the layout's props `:170-178`, the end `:249-261`.
- `GameView.tsx`: `handleConcede` `:385-396`, the layout's props `:676-685`, the Concede button `:782-787`.
- `HSGameView.tsx`: `handleConcede` `:174-185`, `handleRematch` `:189-219`, the layout's props `:242-249` (no `live`), the Concede button `:273-278`, the end `:380-388`.
- `PKMGameView.tsx` (PKM-7 moved the header, button and end into `PKMScreen`): `PKMScreen` `:34-71` (the layout's props `:40-47`, no `live`; the Concede button `:49-56`; the end box `:58-67`), `handleConcede` `:109-120`, `handleRematch` `:124-148` (no `match_config`, no state fetch).
- `YGOGameView.tsx`: `handleConcede` `:123-134`, the layout's props `:158-165` (no `live`), the Concede button `:229-234`; no rematch.

From `frontend/`, with `<scratch>/hd/w6/FE-5/vitest.config.ts` (imports the real config, sets `root` and `cacheDir`): `npx vitest run --config … --minWorkers=1 --maxWorkers=2 src/components/draft src/components/brand src/pages src/games src/components/game src/test` → `Test Files  53 passed (53)`, `Tests  648 passed (648)`. `npx tsc --noEmit` → exit 0.

Each open item reproduced at the cut in scratch tests (`<scratch>/hd/w6/FE-5/repro/`, not committed):

| Item | Output at the cut |
|---|---|
| §4.14 2, Depths and Finance | `repro depths: confirm calls [["Concede?"]], concede posts 1` and the route went to `/draft`; the same for Finance |
| §4.14 2, the four others | `repro mtg: confirm calls [["Are you sure you want to concede?"]], concede posts 1, "You conceded" shown: false`; the same for hearthstone, pokemon, yugioh |
| §4.14 2, Depths cancelled | `repro depths cancel: confirm calls 1, concede posts 0`, and the route still went to `/draft` |
| §4.14 33, the log | `repro33a nearest ground: white #ffffff line class: flex items-baseline gap-2 py-0.5 text-amber-100` |
| §4.14 33, a link in a control | Cats hand face: `<a href="/draft/cats/wiki#glossary-value" …` under `[role="button"]`; Finance Trader tile: `<a href="/draft/finance/wiki#glossary-alpha-strike" …` |
| §4.14 33, two tooltips | `SCPFace` with a disabled control, the face and the control hovered: `["No actions left","Moves when unobserved."]` |
| found here | `repro hearthstone after the end: asked=true`; the same for pokemon and yugioh |

## The kit as built

- **`KeywordTip`'s two forms.** Outside a control: today's `<a>` to the glossary in a new tab, `aria-describedby`, the tooltip on hover and on focus. Inside a control: a `<span>` with no `href`, no `tabindex` and no focus handlers; the tooltip (term and sentence) on hover. It renders the plain form first; a layout effect switches to the link when `rootRef.parentElement.closest(CONTROL)` finds nothing, so a control never holds a link. The effect runs after each of its renders and sets the state only on a change, so a face that becomes a control drops the link in that commit and gets it back when it stops being one. A board that sets a control's role around a subtree that does not render with it (a memo'd face whose props did not change) must re-render that subtree; no board at the cut does (round 2). `CONTROL` (exported from `KeywordTip.tsx`): `a[href], button, summary, label, select, textarea, [role="button"], [role="link"], [role="menuitem"], [role="option"], [role="tab"], [role="checkbox"], [role="switch"]`. The header comment says both forms and that such a term's glossary link is in the face's inspector.
- **`DisabledReason`'s `tip` and the context.** `DisabledReason` provides a context that is true while its reason's tooltip shows; `useTipCovered()` reads it, and `KeywordTip` keeps its own tooltip closed while it is true. `tip?: ReactNode` is the control's own hover text, drawn in the same `role="tooltip"` under the reason (two blocks: the reason, then the tip). With no `tip`, the tooltip is the reason alone, as FE-1 built it.
- **`LOG_COLORS`** (inline styles on the log; its section paints `ground`), contrast against the ground: `ground #111827` (the kit's gray-900), `text #e5e7eb` 14.33:1, `you #bae6fd` 13.37:1, `other #fef3c7` 15.93:1, `none #9ca3af` 6.99:1, `control #d1d5db` (Log and Skip) 12.04:1. Today's `text-gray-200` on white is 1.24:1. Nothing else in the log changed.
- **`useConcede(matchId, send, onError?) → { conceded, pending, error, concede }`.** `concede()` sends once per match: a call while one runs, or after one was taken, sends nothing; it never rejects. A failure sets `error` (cleared by the next try) and calls `onError` (a view passes its store's `setError`). A new `matchId` resets all of it, since a view stays mounted across a rematch. `CONCEDED_CAUSE = 'You conceded'`, its comment naming the coordinator's decision of 2026-12-15.
- **`index.ts`'s new exports:** `useTipCovered`; `CONCEDED_CAUSE`, `useConcede`; type `Concede`.

## The layout as built

`GameViewLayout`'s `onExit` is now `onConcede`. In a live match with `onConcede`, Leave on "← Lab" calls it and the layout stays on the match; the view shows the end, and its Back to Draft leaves. Without `onConcede`, or with `live` false, "← Lab" goes to the Draft page and calls nothing. The wordmark is unchanged. `LeaveMatchDialog` is exported from `GameViewLayout.tsx` with its words, focus, Escape, click outside and z-index 45 unchanged; a view with its own Concede button renders it from a `useState` flag (a context from the layout cannot reach the button, since each view renders its button in the component that renders the layout). The views import it from `components/brand/GameViewLayout`, since `components/brand/index.ts` is not this unit's.

## Each view

In every view `over = gameState.is_game_over || concede.conceded` and the layout gets `live={!over}`. The conceded end shows once the server answers the concede, with `outcome="loss"` and `cause={CONCEDED_CAUSE}`. The server pushes the final state just before that answer (`concede_match`, `src/server/routes/match.py:1404-1406`), so in Hearthstone, Pokémon, Magic and Yu-Gi-Oh! the game's own end may show in between (read, not run; round 2).

| View | The question | A failure shows | The conceded end's numbers | Rematch |
|---|---|---|---|---|
| Depths | "← Lab" (`onConcede={concede.concede}`) | the board's `RefusalNote` (the store's `ui.error`) | Your hull, <bot>'s hull, Turn (unchanged) | its own, from `match_config` (unchanged) |
| Finance | "← Lab" | the page's error line (`concede.error`, else the store's) | Your Capital, <bot>'s Capital, Turn (unchanged) | its own (unchanged) |
| Magic | the sidebar's Concede opens `LeaveMatchDialog` | the sidebar's error panel | Your life, <bot>'s life, Turn | new: create from `match_config`, start, get the state, one `flushSync` (`gameViewSuffix` `''`); none without `match_config` |
| Hearthstone | the sidebar's Concede | the sidebar's error panel | Your Health, <bot>'s Health, Turn | the overlay's request, split into `startRematch` (rejects, for `EndScreen`) and `handleRematch` (catches, for `HSEndOverlay`) |
| Pokémon | `PKMScreen`'s Concede | a `RefusalNote` under Concede (the view shows no store error) | Your Prizes left, <bot>'s Prizes left, Turn | the one request now replays `match_config` and reads the new state before the store and URL move; `startRematch` rejects for `EndScreen`, `handleRematch` catches for the end box |
| Yu-Gi-Oh! | the sidebar's Concede | the error toast | Your LP, <bot>'s LP (`lp`, else `life`), Turn | new, as Magic's, `/ygo` |

Depths' `endCause` writes `CONCEDED_CAUSE` for the server's `conceded` cause; Finance's `` `${loser} conceded` `` already gives "You conceded" for the person. Hearthstone and Pokémon draw the kit's `EndScreen` in place of `HSEndOverlay` and `PKMEndOverlay` for a conceded end only. Magic and Yu-Gi-Oh! draw it as a sibling at `z-[70]`, over the board's own end panel (`z-50`), which mounts underneath once the final state arrives.

## Tests

Added (each passes at the head):

- `KeywordTip.test.tsx`, "KeywordTip inside a control": `in a <button>, …`, `in a div with role="button", …`, `in a link, adds no link and no tab stop, and names itself on hover`; `drops the link when the face around it becomes a control, and links again when it stops being one` (round 2); `is a link again beside a control, not in it`.
- `RefusalNote.test.tsx`, "DisabledReason shows one tooltip": `a disabled button holding a KeywordTip shows only the reason, on a hover of the wrapper and of the term`; `draws the control's own text in the same tooltip, under the reason`; `leaves the term its own tooltip while the control has no reason, and shows no text of its own`.
- `ActionLog.test.tsx`, "ActionLog on any board": `draws every colour at 4.5:1 or more against its own ground`; `reads on a white board: …` and `reads on a black board: each line, Log and Skip on the log's own ground`.
- `useConcede.test.tsx` (new, 7): the words; conceded once the server answers and pending until then; a second call sends nothing; a failure keeps its message and a retry succeeds; a new match id starts over; a new match id clears a failure; nothing without a match.
- `GameViewLayout.test.tsx`: `without onConcede, Leave goes to the Draft page`; "LeaveMatchDialog, the question a view's own Concede asks": `says "Leave the match?" with Stay focused; Leave and Stay answer, Escape stays`.
- One block per view (`DepthsGameView concede`, `FinanceGameView concede`, `the concede` in `GameView.test.tsx`, `HSGameView concede`, `PKMGameView concede`, `YGOGameView concede`): `asks "Leave the match?" once and no native question`; `Leave concedes this match for this person, once`; `ends on "You lose", "You conceded", with Rematch and Back to Draft, and stays until Back to Draft`; `Stay sends nothing and keeps the match`; `shows a refused concede's message, no end, and stays on the match`; in Hearthstone, Pokémon and Yu-Gi-Oh! `after a game that ended without a concede, ← Lab leaves at once without the question`; in Depths `a rematch from the conceded end opens the new match's board, with no end on it`; in Pokémon `a Rematch from the end box replays the request this match was made from`.

Changed on purpose (`GameViewLayout.test.tsx`, every `onExit` renamed `onConcede`):

- `Leave calls onExit once and goes to the Draft page` → `Leave calls onConcede once and stays on the match`: the route stays `/game/m1` and the board stays.
- `with live={false}, ← Lab leaves at once` → `… leaves at once and calls nothing`: `onConcede` is not called.
- `asks on ← Lab, and Stay keeps the match without calling onExit` → `… onConcede`; the wordmark, Escape and click-outside cases keep their meaning with the new name.

Flipped in a file I do not own: none at the head (the whole client suite, proof 6). The `SCPFace` patch below flips two `SCPGameView.test.tsx` cases; their new expectations go with the patch.

## Step 2's patches, for the wave's integration

`git grep -n "DisabledReason" HEAD -- frontend/src ':!frontend/src/components/draft'` at the cut, each hit read:

- `SCPParts.tsx` `OfferButton` (`:58`): a plain button, no tooltip of its own. No patch.
- `SCPParts.tsx` `SCPFace` (`:268`): the face draws its rules tooltip on the face's `div`, an ancestor of the `DisabledReason`. Patch below.
- `PKMGameBoard.tsx` `HandCard` (`:396`): `PKMCard` draws its rules tooltip inside the wrapper, so a refused hand card showed both (`["Discard 2 cards. Search your deck for a Pokemon.","You need 2 other cards in hand to discard"]`). Patch below.
- `PKMActionBar.tsx` (`:79`, `:91`, `:103`): plain buttons. No patch.
- `HSGameBoard.tsx` (`:197`, `:655`), `HSHeroPortrait.tsx` (`:190`, `:255`): the hover opens the card detail panel (`useCardPreviewBindings`), a side panel, not a tooltip by the face; the hero power's `title` sits on a disabled button, which the wrapper makes `pointer-events: none`. The portrait's `title="Health"` and `title="Armor"` spans are native titles on numbers inside a non-disabled `div`, so their browser tooltip can show beside the reason (read, not run). No kit patch; for HS-10.
- `cats.tsx` (`:698`), `depths.tsx` (`:1198`, `:1376`), `finance/ResponseWindow.tsx` (`:95`): plain disabled buttons; their `title`s sit on the disabled button, which takes no pointer events. No patch.

The patch (`git apply` from the repository root on the merged head), proved in this worktree over the files as they stand at the cut, then reverted (`git checkout --` of the four files; `git status --short` clean):

```diff
diff --git a/frontend/src/components/game/PKMCard.tsx b/frontend/src/components/game/PKMCard.tsx
index 9ec1d066b..51f7d4e06 100644
--- a/frontend/src/components/game/PKMCard.tsx
+++ b/frontend/src/components/game/PKMCard.tsx
@@ -13,7 +13,7 @@
 
 import { memo, useState, type ReactNode } from 'react';
 import { motion } from 'framer-motion';
-import { KeywordTip, type FaceHandlers, type InspectorCard } from '../draft';
+import { KeywordTip, useTipCovered, type FaceHandlers, type InspectorCard } from '../draft';
 import type { CardData } from '../../types';
 
 export const TYPE_NAMES: Record<string, string> = {
@@ -168,6 +168,8 @@ export const PKMCard = memo(function PKMCard({
   onClick, inspect, dragProps, dropProps,
 }: PKMCardProps) {
   const [hover, setHover] = useState(false);
+  // A DisabledReason around the face shows its reason and this text in one tooltip.
+  const covered = useTipCovered();
   const text = rulesText(card);
   const kind = trainerKind(card);
   const pokemon = isPokemon(card);
@@ -251,7 +253,7 @@ export const PKMCard = memo(function PKMCard({
           {!kind && card.pokemon_type && <div className="relative mt-auto"><Pip type={card.pokemon_type} /></div>}
         </>
       )}
-      {hover && text && (
+      {hover && text && !covered && (
         <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-[70] mb-1 w-56 -translate-x-1/2 whitespace-pre-wrap rounded bg-gray-900 px-2 py-1 text-xs text-gray-100 shadow-lg ring-1 ring-gray-700">
           {text}
         </span>
diff --git a/frontend/src/components/game/PKMGameBoard.tsx b/frontend/src/components/game/PKMGameBoard.tsx
index 6e5b48a18..d37c4c9b1 100644
--- a/frontend/src/components/game/PKMGameBoard.tsx
+++ b/frontend/src/components/game/PKMGameBoard.tsx
@@ -14,7 +14,7 @@
 
 import { useCallback, useEffect, useRef, useState } from 'react';
 import { ActionLog, DisabledReason, Inspector, RefusalNote, TurnBanner, appendedCount, useInspector, useRefusal, type LogEntry, type SubmitAnswer } from '../draft';
-import { PKMCard, isEnergy, isPokemon, pkmInspectorCard, type FaceSize } from './PKMCard';
+import { PKMCard, isEnergy, isPokemon, pkmInspectorCard, rulesText, type FaceSize } from './PKMCard';
 import { PKMPrizeCards } from './PKMPrizeCards';
 import { PKMActionBar } from './PKMActionBar';
 import { PKMChoiceModal } from './PKMChoiceModal';
@@ -393,7 +393,7 @@ function HandCard({ card, offers, faceProps, onChoose }: {
   const reason = enabled.length ? null : offers[0]?.disabled_reason ?? null;
   const onClick = enabled.length ? (targets.length ? hand.onClick : () => onChoose(enabled)) : undefined;
   return (
-    <DisabledReason reason={reason}>
+    <DisabledReason reason={reason} tip={rulesText(card) || null}>
       <PKMCard
         {...faceProps(card, 'hand', { lit: enabled.length > 0, dim: !enabled.length, onClick })}
         selected={hand.isPrimed}
diff --git a/frontend/src/components/game/SCPParts.tsx b/frontend/src/components/game/SCPParts.tsx
index cc3dd8772..bb0c6846b 100644
--- a/frontend/src/components/game/SCPParts.tsx
+++ b/frontend/src/components/game/SCPParts.tsx
@@ -247,6 +247,8 @@ export function SCPFace({
   const show = () => setShown(true);
   const hide = () => setShown(false);
   const tip = !face.hidden && face.text ? face.text : null;
+  // While its control has a reason, the rules text is drawn in the reason's tooltip, the one the face shows.
+  const ownTip = control?.disabledReason ? null : tip;
   const name = face.hidden ? null : <span className="leading-tight">{face.name}</span>;
   const tone = face.rezzed
     ? 'border-amber-500/70 bg-amber-950/30'
@@ -265,12 +267,12 @@ export function SCPFace({
       } ${control?.pressed ? 'ring-2 ring-violet-400' : ''} ${className}`}
     >
       {control ? (
-        <DisabledReason reason={control.disabledReason}>
+        <DisabledReason reason={control.disabledReason} tip={tip}>
           <button
             type="button"
             aria-label={control.label}
             aria-pressed={control.pressed}
-            aria-describedby={shown && tip ? tipId : undefined}
+            aria-describedby={shown && ownTip ? tipId : undefined}
             disabled={!!control.disabledReason || control.busy}
             onClick={control.onClick}
             onFocus={show}
@@ -288,13 +290,13 @@ export function SCPFace({
         )
       )}
       <div className="flex flex-wrap items-center gap-1.5 text-slate-300">{faceGlyphs(face, targets)}</div>
-      {shown && tip && (
+      {shown && ownTip && (
         <span
           role="tooltip"
           id={tipId}
           className="pointer-events-none absolute left-0 top-full z-[80] mt-1 w-max max-w-[16rem] rounded bg-gray-900 px-2 py-1 text-xs text-gray-100 shadow-lg ring-1 ring-gray-700"
         >
-          {tip}
+          {ownTip}
         </span>
       )}
     </div>
diff --git a/frontend/src/pages/SCPGameView.test.tsx b/frontend/src/pages/SCPGameView.test.tsx
index 4ddc4730f..99e218679 100644
--- a/frontend/src/pages/SCPGameView.test.tsx
+++ b/frontend/src/pages/SCPGameView.test.tsx
@@ -249,7 +249,9 @@ describe('SCPGameView placement', () => {
     const leviathan = button('SCP-169 Containment Leviathan');
     expect(leviathan).toBeDisabled();
     fireEvent.mouseEnter(leviathan.parentElement!);
-    expect(screen.getAllByRole('tooltip').map((t) => t.textContent)).toContain('Insufficient credits');
+    // One tooltip: the reason, then the card's rules text (FE-5).
+    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
+    expect(screen.getByRole('tooltip').firstElementChild).toHaveTextContent(/^Insufficient credits$/);
   });
 });
 
@@ -268,7 +270,9 @@ describe('SCPGameView Activate', () => {
     const activate = button('Activate Site Director');
     expect(activate).toBeDisabled();
     fireEvent.mouseEnter(activate.parentElement!);
-    expect(screen.getAllByRole('tooltip').map((t) => t.textContent)).toContain('Insufficient credits');
+    // One tooltip: the reason, then the card's rules text (FE-5).
+    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
+    expect(screen.getByRole('tooltip').firstElementChild).toHaveTextContent(/^Insufficient credits$/);
   });
 });
 
```

The proof (a scratch test, `<scratch>/hd/w6/FE-5/patches/zzFE5Patch.test.tsx`: an `SCPFace` with a disabled control and a Pokémon board whose Ultra Ball is refused, the face and its wrapper hovered):

- without the patch: `patch-proof SCP disabled: ["No actions left","Moves when unobserved."]`, `patch-proof PKM disabled: ["Discard 2 cards. Search your deck for a Pokemon.","You need 2 other cards in hand to discard"]`, `Tests  2 failed | 1 passed (3)`;
- with it: `["No actions leftMoves when unobserved."]` and `["You need 2 other cards in hand to discardDiscard 2 cards. …"]` (one tooltip, the reason then the text); `src/components/game/zzFE5Patch.test.tsx (3 tests)`, `src/test/corpus/scp.test.tsx (1 test)`, `src/test/corpus/pokemon.test.tsx (101 tests)`, `src/components/game/PKMGameBoard.test.tsx (14 tests)`, `src/pages/PKMGameView.test.tsx (16 tests)` pass; `SCPGameView.test.tsx` failed two cases on the old expectation (`expected [ 'Insufficient creditsKeter 5/3.' ] to include 'Insufficient credits'`) and passes (30 tests) with the two changes above; `npx tsc --noEmit` exit 0.

With the patch, a disabled `SCPFace` shows its rules text only while its control (the name) is hovered; hovering the face's glyph row shows the glyph's own tooltip and no rules text. An enabled face is unchanged.

## Step 7: what the boards need (read from the code, not run)

**Terms in a control with no glossary link anywhere on the board** (in the face's tooltip only; the inspector does not list them):

- Cats (`CatFace` is a control on a hand face at the person's Pounce or Counter, `cats.tsx:529-535`; its inspector lists only the card's category or type, `:416`): Value, Sneaky value, the pile a Trinket attaches to (Territory, Nap, Snack, Attention), Forced claim, On win, On lose, On enter, When claimed, Round start, Round end, When full, Each claim, Game end, Draw, Gain Attention, Gain points, Peek, Pile cap, Trinket cap, Pile bonus, Printed under Sneaky, Counter rule. For CATS-10 or the next Cats board unit: list them in `inspectorCard`'s `keywords`.
- Pokémon (`PKMCard` is a control where it has `onClick`: a playable hand card, a lit Pokémon; `pkmInspectorCard` lists Weakness, the status conditions and Pokémon ex): HP, the Pokémon's type (Fire, Water, …), Pokémon Tool, Ability, and each `<Type> Energy` pip. For PKM-8 or the next Pokémon board unit.
- Finance (`TraderTile` is always `role="button"`, `PermanentTile` when selectable, `HandFace` inside `ChoicePanel`'s pressable): none missing; `inspectorCard` lists every keyword the face shows.
- SCP: no `Glyph` sits inside a control (the face's control is its name; the glyph row is its sibling), so every term stays a link.
- Hearthstone, Magic, Yu-Gi-Oh!, Depths, Clankers, Minecraft: no `KeywordTip` on their faces.

**Wrappers made needless by step 1:**

- Cats `Tip` (`cats.tsx:429-437`, a span that stops a click): inside a played face the term is no longer a link, so deleting it lets a click on an icon play the card, as a click elsewhere on the face does; outside a control a click on the link opens the glossary and reaches no handler. Deleting it means each `<Tip term>` becomes `<KeywordTip game="cats" term meaning={GLOSSARY[term]}>`.
- Cats `HoverTip` (`:730-751`, the claim button's "Claim points" tooltip): not wholly needless. A `KeywordTip` inside the button would name it on hover, but the plain form has no focus tooltip, which `HoverTip` gives.
- Finance `Apart` (`finance/faces.tsx:394-400`): in a `TraderTile`, a selectable `PermanentTile` and the `ChoicePanel`'s `HandFace` the terms are plain now, so deleting it lets a click or Enter on a keyword icon press the tile (select it, attack with it), as elsewhere on the tile; on a non-selectable `PermanentTile` the term is a link with no handler above it.
- Pokémon `Tip` (`PKMCard.tsx:114-123`, a span that stops a click): as Cats' `Tip`; deleting it lets a click on an icon of a playable face play it.
- SCP: none (no wrapper of the kind).

**Boards whose log background is covered** (the log paints `#111827` inline, which wins over a class): Cats `bg-[#3e2c1c]` (`cats.tsx:358`), Pokémon `bg-gray-900/80` (`PKMGameBoard.tsx:284`), Depths `bg-slate-950/70` (`depths.tsx:1705`), Finance `bg-[#020810]` (`finance.tsx:725`). SCP passes none.

## What happy-dom could not check (for the BROWSER units)

- The log's ground on each board: Cats' brown panel is now gray-900; whether it still sits well in Cats' cozy palette (BROWSER-cats), and on Pokémon, Depths, Finance and SCP.
- Whether the game's own end shows for a moment before the conceded `EndScreen` (Hearthstone's `HSEndOverlay`, Pokémon's end box, the Magic and Yu-Gi-Oh! board panels): the server pushes the final state before it answers the concede, and the conceded end waits on that answer. If it shows, the fix is in the six views: draw the conceded `EndScreen` while `concede.pending` and `is_game_over` are both true (BROWSER-hs, BROWSER-pkm, BROWSER-mtg, BROWSER-ygo).
- Whether Magic's (`GameBoard.tsx` end panel, `z-50`) and Yu-Gi-Oh!'s (`YGOGameBoard.tsx`, `z-50`) own end panels show through `EndScreen`'s `bg-black/70` scrim once the final state arrives under a conceded end (BROWSER-mtg, BROWSER-ygo).
- A hover tooltip on a face that is a control: that the plain `KeywordTip` opens on a real pointer hover inside Cats' and Finance's faces, and that a click on its icon now reaches the face where the board removes its wrapper.
- Where a native `title` sits beside a `DisabledReason` on a non-disabled element (Hearthstone's hero portrait), whether the browser shows both.

## Proofs

Client commands run from `frontend/` with `--config <scratch>/hd/w6/FE-5/vitest.config.ts --minWorkers=1 --maxWorkers=2` under `nice -n 10`. Each output is in `<scratch>/hd/w6/FE-5/`.

**1. Each regression test fails at the cut and passes at the head.** Method: with everything committed, `git diff b536b3938..HEAD -- <the step's source files> | git apply -R`, run the test file, `git checkout -- <the files>`; `git status --short` clean after each.

| Step | Source reversed | At the cut | At the head |
|---|---|---|---|
| 1 | `KeywordTip.tsx` | `× KeywordTip inside a control > in a <button>, adds no link and no tab stop, and names itself on hover → expected <a …(4)></a> to be null` (and the `role="button"` and link cases, and round 2's `drops the link when the face around it becomes a control, …`); `Tests  4 failed \| 12 passed (16)` | `Tests  16 passed (16)` |
| 2 | `KeywordTip.tsx`, `RefusalNote.tsx` | `× … a disabled button holding a KeywordTip shows only the reason, on a hover of the wrapper and of the term → expected [ …(2) ] to have a length of 1 but got 2`; `× … draws the control's own text in the same tooltip, under the reason → expected [] to deeply equal [ 'Not your turn', …(1) ]`; `Tests  2 failed \| 11 passed (13)` | `Tests  13 passed (13)` |
| 3 | `ActionLog.tsx` | `× … reads on a white board: … → 🂠You played Biscuit2: expected <div style="background: #ffffff;">…(1)</div> to be <section …(1)>…(2)</section>` (the same on black; `LOG_COLORS` undefined in the first case); `Tests  3 failed \| 14 passed (17)` | `Tests  17 passed (17)` |
| 6 | the six views and `GameViewLayout.tsx` | every view's first case: Depths and Finance `→ expected "get" to not be called at all, but actually been called 1 times` (the `confirm` spy), the four others `→ Unable to find an accessible element with the role "alertdialog" and name "Leave the match?"`; every third case `→ Unable to find an accessible element with the role "dialog" and name "You lose"` (or the question not found first); the sixth, in Hearthstone, Pokémon and Yu-Gi-Oh!, `→ expect(element).not.toBeInTheDocument()` (the question shows after the end); `Test Files  6 failed (6)`, `Tests  31 failed \| 55 passed (86)` | the six files: Depths 19, Finance 14, Magic 16, Hearthstone 13, Pokémon 16, Yu-Gi-Oh! 8, all passed |

**2. The kit and the views.** `npx vitest run … src/components/draft src/components/brand src/pages`: `Test Files  31 passed (31)`, `Tests  309 passed (309)`.

**3. Every board still renders as before.** `npx vitest run … src/test/corpus src/games src/components/game src/draft`: `Test Files  24 passed (24)`, `Tests  409 passed (409)`. No test in a file I do not own changed. `games/cats.test.tsx:184` (`closest('a')` on a held number) passes: the held number sits in no control, so it is still a link.

**4. No native dialog and no navigation on a concede.**

- `git grep -n -E "confirm\\('(Concede\\?|Are you sure you want to concede\\?)'\\)" <rev> -- frontend/src`: at the cut, the six lines (`DepthsGameView.tsx:116`, `FinanceGameView.tsx:127`, `GameView.tsx:388`, `HSGameView.tsx:177`, `PKMGameView.tsx:112`, `YGOGameView.tsx:126`); at the head, nothing.
- `git grep -n "onExit" <rev> -- frontend/src`: at the cut, `GameViewLayout.tsx:40`, `:65`, `:75`, `DepthsGameView.tsx:190`, `FinanceGameView.tsx:177` and 19 lines of `GameViewLayout.test.tsx`; at the head, nothing.
- `git grep -n "matchAPI.concede" <rev> -- frontend/src/pages ':!*.test.tsx'`: at the cut, six `await matchAPI.concede(matchId, playerId);` lines, each followed by `navigate(DRAFT)`; at the head, six lines, each the `send` its view passes to `useConcede` (`DepthsGameView.tsx:116`, `FinanceGameView.tsx:128`, `GameView.tsx:390`, `HSGameView.tsx:179`, `PKMGameView.tsx:148`, `YGOGameView.tsx:130`).

**5. Types and build.** `npx tsc --noEmit`: exit 0. `npm run build -- --config <scratch>/hd/w6/FE-5/vite.config.ts --outDir <scratch>/hd/w6/FE-5/dist --emptyOutDir`: exit 0 (`✓ 661 modules transformed.`, `✓ built in 1.54s`).

**6. The whole client suite.** `npx vitest run --config … --minWorkers=1 --maxWorkers=2`: `Test Files  86 passed (86)`, `Tests  979 passed (979)`, no errors. Outcomes changed against the cut: the tests added above (all pass) and the two `GameViewLayout.test.tsx` cases changed on purpose; no other test changed outcome (every file passes, and the step-0 set passed whole at the cut). Round 1's run of this proof left `src/test/corpus/finance.test.tsx` pending after two `[vitest-worker]: Timeout calling "onTaskUpdate"` errors at load 25 to 30; it passed alone twice then, and passes in this run.

**7. hd-bots' Vite cache.** `ls -laR <worktrees>/hd-bots/frontend/node_modules/.vite` before step 0, before round 2's first run and after its last: `diff` prints nothing.

**8. `ci_quick.sh`: exits 1 on the cut's two known failures, so its frontend step does not run.** `scripts/ci_quick.sh --base b536b3938 --plan depths`: `domain: depths`, the 30 depths test files, `frontend: vitest and build` (no file of mine is in the shared list, so nothing escalated). The run (from the two-worker copy, below) stops at its backend step: `FAILED tests/play/test_walk_depths.py::test_the_committed_corpus_is_a_fresh_walk[20]`, `FAILED tests/test_depths_log_lines.py::test_each_template_writes_its_line` (`Left contains one more item: ('Human lost: empty deck.', 'end', None, None)`), `2 failed, 2132 passed in 85.88s`, exit 1. Both ids are `failure` in the box's base run at the cut (`<scratch>/hd/base6b/base.xml`, `base.head` = `b536b3938…`), and no file under `src/`, `tests/` or `scripts/` differs from the cut (proof 9), so this unit cannot change either outcome. The frontend step it skips is vitest and the build, which proofs 5 and 6 ran at the head. For the wave's integration, a guess from the lines' words: the second failure is the empty-library loss line PKM-7 added to the base `handle_empty_library_draw` (§4.3), which Depths now also writes; the first is a Depths corpus that a merged unit changed and the integration re-walks (§4.2).

**9. Python untouched.** `git diff --name-only b536b3938..HEAD | grep -v -E '^(frontend/|docs/draft-door/wave-6/reports/FE-5.md$)'` prints nothing (grep exit 1). No recording, corpus file or Python test changed, so `suite_diff` was not run.

## What this brief asked that I did not do

- Proof 8 ran from a copy of `scripts/ci_quick.sh` in `<scratch>/hd/w6/FE-5/ci_quick_2w.sh` whose one difference is `--maxWorkers=2` for `--maxWorkers=4` in the frontend step (`diff` prints only line 208), with `TMPDIR` in the scratch folder: this run's rule for this Mac is at most 2 workers. Every other step of the script ran as written.
- Proof 8 does not exit 0: `ci_quick.sh depths` stops at two Depths test failures the cut already has (proof 8), before its frontend step; that step's vitest and build ran as proofs 5 and 6. The wave's integration or DEP-10 settles the two tests.
- `suite_diff` was not run: no file under `src/`, `tests/` or `scripts/` changed (proof 9).
- The board patches (step 2) are not applied: the brief gives them to the wave's integration.

## Breaks for others

- **The Magic, Hearthstone, Pokémon and Yu-Gi-Oh! modes (no wave-6 unit holds their end):** a reload after a concede shows the game's own end with no cause, since the server sends a `conceded` cause only for Depths and Finance (`depths_mode.py:196-209`, `finance.py:741-760`).
- **The wave's integration:** apply the `SCPFace` and Pokémon patch above (with its two `SCPGameView.test.tsx` expectations) on the merged head (`SCPParts.tsx` is SCP-8's this wave; `PKMGameBoard.tsx` and `PKMCard.tsx` the Pokémon track's).
- **CATS-10 or the next Cats board unit:** the terms above into the inspector's `keywords`; delete `Tip`; the log's ground covers its brown panel class.
- **PKM-8 or the next Pokémon board unit:** the terms above into `pkmInspectorCard`'s `keywords`; delete `Tip`.
- **FIN-9 or the next Finance board unit:** delete `Apart`.
- **HS-10:** the hero portrait's native `title`s beside a `DisabledReason`; the detail panel opening beside a disabled card's reason (HS-8's note) is a panel, not a tooltip, so the kit does not cover it.
- **The wave's integration (Depths):** at the cut `tests/test_depths_log_lines.py::test_each_template_writes_its_line` fails (an extra `'Human lost: empty deck.'` line) and `tests/play/test_walk_depths.py::test_the_committed_corpus_is_a_fresh_walk[20]` fails (the corpus differs from a fresh walk), both in the box's base run; so `ci_quick.sh depths` cannot exit 0 on `hd-w6-all` until they are settled (DEP-10 holds `depths_mode.py`'s lines this wave).
- **`components/brand/index.ts` (no unit this wave):** it does not re-export `LeaveMatchDialog`; the views import it from `GameViewLayout.tsx`.

## Round 2

The verifier's round-1 report (`<scratch>/hd/w6/FE-5/verify-r1.md`) had four findings. Outputs are in `<scratch>/hd/w6/FE-5/r2/`.

**1. Blocks: a face that becomes a control after its terms mounted kept the link. Fixed.**

- Reproduced at `ea9959b3e` with the verifier's scratch test (`<scratch>/hd/w6/FE-5/v/repro/zzFE5Verify.test.tsx`, copied into `src/components/draft/`, run, deleted): `verify kit after role=button: <a href="/draft/cats/wiki#glossary-value" …`, `verify cats person to move: hand controls 1 link in control <a href="/draft/cats/wiki#glossary-value" …`, `verify finance after selectable: <a href="/draft/finance/wiki#glossary-alpha-strike" …`; `Tests  3 failed (3)` (`repro-head-before.txt`).
- Cause: `KeywordTip`'s layout effect had `[]` deps, so it looked for a control around it once, on mount. Cats' `CatFace` (`cats.tsx:919-931`) and Finance's `pressable` (`finance/faces.tsx:376-391`) add `role="button"` to the same element later.
- Fix (`2b0392491`): the layout effect has no deps and sets `linked` only when the answer changes. It runs after every render of the tip, in the commit that changed the ancestor's role, before paint.
- Regression test: `KeywordTip inside a control > drops the link when the face around it becomes a control, and links again when it stops being one`. With round 1's `KeywordTip.tsx`: `→ expected <a …(4)></a> to be null`, `Tests  1 failed | 15 passed (16)` (`kt-r1.txt`). At the head: `Tests  16 passed (16)` (`kt-head.txt`). The verifier's three cases at the head: `verify kit after role=button: null`, `verify cats person to move: hand controls 1 link in control null`, `verify finance after selectable: null`, `Tests  3 passed (3)` (`repro-head-after.txt`).
- Where the fix does not reach, read from the code: a control's role set on an ancestor in a commit where the tip does not render (a memo'd subtree whose props did not change). No board at the cut does this: `grep -n "role=\|role:\|tabIndex"` over `games/cats.tsx`, `games/finance/*.tsx`, `components/game/PKMCard.tsx`, `PKMGameBoard.tsx` and `SCPParts.tsx` finds the role only on a face's own root (`CatFace`, `pressable`, `PKMCard`'s `onClick`), and each renders its tips itself. `PKMCard` is memo'd, but its role comes from its own `onClick` prop, so a role change re-renders it. The header comment says what such a board must do.
- No new `act` warning: the head's proofs 2 and 3 name no `KeywordTip` in any warning.

**2. Should-fix: the report's inline patch did not apply. Fixed.**

- Reproduced: the ```` ```diff ```` block extracted from the report, `git apply --check` → `error: corrupt patch at line 115`; the proved `<scratch>/hd/w6/FE-5/patches/boards-and-tests.patch` → exit 0. The inline copy had lost its `diff --git` and `index` lines, its hunk headers' context, and part of the `SCPGameView.test.tsx` section.
- Fix (`29ac4cf34`): the block is now that patch, byte for byte (`cmp` of the extracted block and the patch prints nothing; `git apply --check` of the extracted block exits 0).
- Proved again at round 2's head, since `KeywordTip.tsx` changed: patch applied with the scratch test `zzFE5Patch.test.tsx`, then `src/components/game/zzFE5Patch.test.tsx`, `src/test/corpus/scp.test.tsx`, `src/test/corpus/pokemon.test.tsx`, `src/components/game/PKMGameBoard.test.tsx`, `src/pages/PKMGameView.test.tsx`, `src/pages/SCPGameView.test.tsx`: `patch-proof SCP disabled: ["No actions leftMoves when unobserved."]`, `patch-proof PKM disabled: ["You need 2 other cards in hand to discardDiscard 2 cards. Search your deck for a Pokemon."]`, `Test Files  6 passed (6)`, `Tests  165 passed (165)` (`patch-proof-head.txt`); the four files restored, `git status --short` clean.

**3. Note: proof 8 cannot pass at the cut.** True. Proof 8's wording now says it exits 1 on the cut's two known failures, which `base.xml` lists, and that its skipped frontend step is proofs 5 and 6. Rerun at round 2's head: the same two failures, `2132 passed`, exit 1 (`p8-ci_quick.txt`). No change here: the wave's integration or DEP-10 settles the two Depths tests.

**4. Note: the game's own end may show for a moment before the conceded end.** Read, not run, and left for the BROWSER passes as the verifier advised. The server does push the final state before it answers (`src/server/routes/match.py:1404-1406`, `await broadcast_state(session)` then `return`), so round 1's sentence "before the pushed final state" was wrong; "Each view" now says what the order is, and "What happy-dom could not check" names the check and the fix (draw the conceded `EndScreen` while `concede.pending` and `is_game_over` are both true). Depths and Finance show the same end either way, since the server's own cause there is `conceded`.

All nine proofs were rerun at round 2's head (the table and numbers above). No file outside the brief's "Files you own" changed (proof 9), so no whole-suite run on the box was needed.
