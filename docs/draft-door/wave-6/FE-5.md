# FE-5: One question and an end screen for a concede, and the kit's three faults

Wave 6, a late unit (PLAN §4.2, "Late units"; §4.5's table). It is cut from the wave's branch `hd-w6-all` once HS-8, PKM-7 and YGO-6 have merged there, because it edits the concede in their three views (`HSGameView.tsx`, `PKMGameView.tsx`, `YGOGameView.tsx`). It needs nothing of CORE-4 or CORE-5 and reads no fork test. Its other needs, FE-1 (wave 2, the kit) and FE-3 (wave 2, the layout's "Leave the match?"), are merged at `910384974`. It builds beside the other late units (CATS-10, SCP-8, HS-9, PKM-8, YGO-7, MTG-11, DEP-10, FIN-9, MC-9), none of which holds a file of this unit. Later units that build on it: every board unit that mounts the kit (DEP-11, FIN-11, HS-10, MTG-14 and the rest), and the BROWSER passes. Plan: `docs/draft-door/PLAN.md` §4.6 row FE-5; §3.1 (the Concede entries of the Depths, Finance, Hearthstone, Magic, Pokémon and Yu-Gi-Oh! rows, and the bullet "Concede leaves the server waiting"); §4.14 items 2 and 33. Brief written 2026-12-15. Every line number below was read at `910384974`; the three views that HS-8, PKM-7 and YGO-6 edit will have moved at your cut, so read them again there.

## Goal

The owner asked for the breaks a player meets to be fixed and for what happens in a game to be made clear. Two kinds of fault are left in the client code every game shares.

**A concede.** In six games (Depths, Finance, Magic, Hearthstone, Pokémon, Yu-Gi-Oh!) a person who concedes never sees the game end: each view calls `matchAPI.concede` and then leaves for the Draft page at once (DEP-9's verifier; the wave-5 closing). The questions differ by game:

- Depths and Finance ask twice: the header's "← Lab" asks the layout's "Leave the match?", and then a native `confirm('Concede?')` (`DepthsGameView.tsx:116`, `FinanceGameView.tsx:127`). If the person cancels the second question, the layout still leaves for the Draft page, because it navigates after `onExit` whatever `onExit` did (`GameViewLayout.tsx:73-77`). The match stays live on the server until its prompts time out.
- Magic, Hearthstone, Pokémon and Yu-Gi-Oh! have a Concede button in the sidebar, which asks a native `confirm('Are you sure you want to concede?')` of its own (`GameView.tsx:388`, `HSGameView.tsx:185`, `PKMGameView.tsx:106`, `YGOGameView.tsx:127`).

The coordinator decided the concede on 2026-12-15 (PLAN §3.1, §4.6): it asks one question, the layout's "Leave the match?", and ends on the game's end screen, the kit's `EndScreen`, which says "You conceded" and offers Rematch (from `match_config`) and Back to Draft, as on any end.

**The kit** (`frontend/src/components/draft/`), from wave 5's boards (CATS-8, SCP-5):

- `ActionLog`'s text colours are made for a dark ground (`text-gray-200`, `text-sky-200`, `text-amber-100`, `text-gray-400`, `ActionLog.tsx:161`, `:192`), so on a light board the log cannot be read. Cats put it in a dark panel of its own to get around it (`cats.tsx:396-402`).
- `KeywordTip` always renders an `<a>` (`KeywordTip.tsx:40-50`). The Cats and Finance faces are controls (`role="button"`, `cats.tsx:962-976`; `finance/faces.tsx:376-391`), so each face holds links inside a control, and each board needs a wrapper that stops a click on an icon from pressing the face (`cats.tsx:472-478`, `finance/faces.tsx:394`).
- On a disabled face, `DisabledReason`'s tooltip and the face's rules tooltip show together (SCP-5's report, line 367).

What a player sees when it is done:

- In each of the six games, Concede (the sidebar button, or "← Lab" in Depths and Finance) asks "Leave the match?" once. Leave concedes, and the game's end shows: "You lose", "You conceded", the numbers, Rematch and Back to Draft. Stay keeps the match. No native dialog appears.
- After any end in Hearthstone, Pokémon and Yu-Gi-Oh!, "← Lab" leaves without asking "Leave the match?" (it asks today, because those views pass no `live`; found while writing this brief, read, not run).
- The log reads on any board, light or dark.
- A face that is a control holds no link. Its icons still name themselves on hover, and its terms link to the glossary from the inspector (right-click).
- A disabled control shows one tooltip.

What a caller sees: `useConcede` in the kit; `GameViewLayout`'s `onExit` becomes `onConcede`, after which the layout stays on the match; the layout's question is exported, so a view's own Concede button asks it.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`, `docs/design/brand.md` (the header strip is a lab surface; the body below it is the game's).
- PLAN:
  - §3.1: the Concede entries of the six rows, and the bullet "Concede leaves the server waiting" under the table.
  - §3.2 rules 2, 3, 6 and 7. §3.3 items 3 and 5.
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Tests a deliberate change flips", "New test files", "Late units", "Proof greps".
  - §4.3 rows: the kit (`frontend/src/components/draft/*`, yours this wave), `frontend/src/components/lab/*`, `frontend/src/components/brand/*` (`GameViewLayout.tsx`, yours), `frontend/src/pages/GameView.tsx` (yours for the concede), `frontend/src/components/actions/{ActionMenu,ChoiceModal}.tsx` (not yours).
  - §4.5: the late-unit table and FE-5's line. §4.6 row FE-5. §4.14 items 2 and 33.
- Reports:
  - `wave-2/reports/FE-1.md`: "Components" (lines 43-54), "Design calls" (lines 83-91: the kit owns Rematch's pending and error state; log lines sit outside the screen's budget), "How vitest's cache directory is set" (lines 93-103).
  - `wave-2/reports/FE-3.md`: "What a player sees now" (lines 5-10: the question, its z-index 45 under every end screen and game modal, its focus rules).
  - `wave-3/reports/FE-4.md`: the `ActionLog` rules (the first entries are history; at most 6 lines at rest).
  - `wave-5/reports/CATS-8.md`: "The board as built" (lines 162-188) and the kit item in "Breaks for others" (line 257).
  - `wave-5/reports/SCP-5.md`: "The client" (lines 215-222) and its kit note (line 367).
  - `wave-5/reports/DEP-9.md`: the end screen's causes (line 219) and the double ask (line 280).
  - `wave-5/reports/FIN-8.md`: the end screen (line 16) and the kit parts (line 216).
  - `wave-5/reports/INTEGRATION.md`: the kit bullet (line 149); in the Closing, the DEP-9 row of "The verifiers' findings" (line 312) and the DEP-11 bullet of "Still open for wave 6" (line 418).
  - At your cut: the wave-6 reports of HS-8, PKM-7 and YGO-6, for what each changed in its view and whether it mounted kit parts that this unit's kit changes reach.
- The code at `910384974`:
  - The kit, whole: `ActionLog.tsx` (208 lines), `KeywordTip.tsx` (62), `RefusalNote.tsx` (95: `DisabledReason` `:60-95`), `EndScreen.tsx` (125), `Inspector.tsx` (the keywords list with glossary links, `:246-262`), `index.ts` (19), and their tests.
  - `frontend/src/components/brand/GameViewLayout.tsx` (427: `onExit` `:39-40`, `leave` `:73-80`, `requestExit` `:81`, the question's mount `:166-174`, `LeaveMatchDialog` `:204-264`, unexported) and `GameViewLayout.test.tsx` (its `onExit` cases `:90-158`).
  - The six views:
    - `DepthsGameView.tsx`: `handleConcede` `:114-123`, `leaveToDraft` `:125`, `handleRematch` `:131-143`, the end `:161-180`, the layout's props `:183-191` (`onExit` `:190`, `live` `:191`).
    - `FinanceGameView.tsx`: `endCause` `:29-46` (`conceded` `:41-42`), `handleConcede` `:125-134`, `handleRematch` `:139-153`, `over` `:167`, the layout's props `:170-178`, the end `:249-261`.
    - `GameView.tsx` (Magic): `handleConcede` `:386-396`, the layout's props `:676-685`, the Concede button `:782-787`. Its end is drawn by the board, `components/game/GameBoard.tsx:637-651` (not yours).
    - `HSGameView.tsx`: `HSEndOverlay` `:31-106`, `handleConcede` `:183-193`, `handleRematch` `:201-227`, the layout's props `:250-257` (no `live`), the Concede button `:289-294`, the end `:396-404`.
    - `PKMGameView.tsx`: `handleConcede` `:104-114`, `handleRematch` `:135-157` (it builds its request without `match_config`; its comment says the state carries no difficulty, which is false since SRV-2), the layout's props `:179-186` (no `live`), the Concede button `:245-250`, the end `:348-357`.
    - `YGOGameView.tsx`: `handleConcede` `:125-134`, the layout's props `:159-165` (no `live`), the Concede button `:231-236`; no rematch. Its end is drawn by the board, `components/game/YGOGameBoard.tsx:1356-1392` (`fixed`, `z-50`; not yours).
  - The view tests: `pages/{DepthsGameView,FinanceGameView,GameView,HSGameView,PKMGameView}.test.tsx`. No `YGOGameView.test.tsx` exists at `910384974`; YGO-6 may create it.
  - The server's concede, read only: `src/server/routes/match.py:1373-1409` (`finish_match`, then the winner, then one push), `src/server/session.py:455-474` (`finish_match`) and `:715-716` (`is_game_over` and `winner` in every state), `src/server/modes/depths_mode.py:196-209` and `src/server/modes/finance.py:741-760` (the `conceded` cause those two games send).
  - `frontend/src/services/api.ts:83-89` (`matchAPI.concede`).
  - The boards that put the kit inside a control, read only: `games/cats.tsx` (`Tip` `:472-478`, `HoverTip` `:773`, `CatFace` `:941`, its control props `:962-976`, the log's mount `:396-402`), `games/finance/faces.tsx` (`KeywordTip` `:235-246`, `pressable` `:376-391`, `Apart` `:394`), `components/game/SCPParts.tsx` (`OfferButton` `:46-70`, `Glyph` `:78-97`, `SCPFace` `:233-300`: its own rules tooltip `:289-298` and a `DisabledReason` inside it `:268-282`), `games/depths.tsx:1190-1210`, `:1376-1386` and `games/finance/ResponseWindow.tsx:95-106` (`DisabledReason` around plain buttons).
  - `games/cats.test.tsx:351-373` (a WCAG contrast helper reading inline styles; a model for yours).

## Files you own

- The kit: `frontend/src/components/draft/ActionLog.tsx`, `KeywordTip.tsx`, `RefusalNote.tsx`, `index.ts`, with `ActionLog.test.tsx`, `KeywordTip.test.tsx`, `RefusalNote.test.tsx`; new `frontend/src/components/draft/useConcede.ts` and `useConcede.test.tsx`.
- `frontend/src/components/brand/GameViewLayout.tsx` (the lab exit and the export of its question) and `GameViewLayout.test.tsx`.
- In `frontend/src/pages/{DepthsGameView,FinanceGameView,GameView,HSGameView,PKMGameView,YGOGameView}.tsx`: `handleConcede`, the Concede control's handler, the question it asks, the `onExit`/`onConcede` and `live` props the view passes to `GameViewLayout`, the conceded end and the rematch that end offers. Nothing else in them.
- The concede tests: one new `describe` block in each of `frontend/src/pages/{DepthsGameView,FinanceGameView,GameView,HSGameView,PKMGameView}.test.tsx`, and one in `frontend/src/pages/YGOGameView.test.tsx` (you create the file if YGO-6 did not). Nothing else in them changes.
- Your report: `docs/draft-door/wave-6/reports/FE-5.md`.

## Scope against the plan's row

- **`GameViewLayout.tsx` is needed, not "only if".** The four sidebar buttons must ask the layout's question, which is private today. In Depths and Finance the layout leaves for the Draft page after `onExit`, so it must stay on the match for the end to show. Its test file comes with it, since two of its cases change on purpose.
- **The view tests are added to the files.** The row asks for a vitest per view, and the view tests are the game tracks' files. No other wave-6 unit holds the Depths, Finance or Magic view tests. HS-8, PKM-7 and YGO-6 hold theirs and merge before your cut. You add one block to each and change nothing else in them.
- **`live` in Hearthstone, Pokémon and Yu-Gi-Oh!.** These three views pass no `live`, so the header asks "Leave the match?" after the game has ended. The conceded end needs `live` false, and the same prop is right for every end. You pass `live={!over}`.
- **The conceded end's Rematch.** Magic and Yu-Gi-Oh! have no rematch, and Pokémon's ignores `match_config`. The conceded end's Rematch creates the match from `match_config` in all six views, as Depths does (`DepthsGameView.tsx:131-143`). If PKM-7 has not already done it at your cut, Pokémon's one handler reads `match_config`, so its normal end gets the same fix.
- **A tooltip a board draws itself is the board's.** The kit can hide only the tooltips it draws. The second tooltip SCP-5 saw is drawn by `SCPFace`, an ancestor of the `DisabledReason` (`SCPParts.tsx:256-300`). The kit gives `DisabledReason` a way to carry the control's own hover text in its one tooltip (step 2). `SCPParts.tsx` belongs to SCP-8 this wave, so `SCPFace`'s two-line change goes in your report as a patch for the wave's integration, as §4.3 does for the recorder. The same holds for any board at your cut that draws its own tooltip around a `DisabledReason` (PKM-7's brief told it to accept the double tooltip; check its board).
- **The log draws its own ground.** A single text colour cannot pass 4.5:1 against both a light and a dark board, so the kit fixes the ground, not each board. A board's own background class on the log (Cats' `bg-[#3e2c1c]`, `cats.tsx:401`) is then covered. Name it in your report.

## Decided by the checker (2026-12-15)

- **Board patches go to the integration.** `SCPFace`'s one-tooltip change (`SCPParts.tsx` is SCP-8's this wave), and the same change for any other board at your cut that draws its own tooltip around a `DisabledReason` (Pokémon's included, though PKM-7 has merged at your cut), go in your report as patches, each proved on a scratch copy. The wave's integration applies them on the merged head, as it applies the recorder patches (§4.3). You edit no board file.
- **"← Lab" in a live Magic, Hearthstone, Pokémon or Yu-Gi-Oh! match** keeps today's behaviour: it asks "Leave the match?" and leaves without conceding. Only Depths and Finance concede through "← Lab", as today.
- **The HYPERDRAFT wordmark** keeps today's behaviour in every game: in a live match it asks, and Leave goes to the front door without conceding.
- **Yu-Gi-Oh!'s own end panel** (`YGOGameBoard.tsx:1356-1392`) moves onto the kit's `EndScreen` in YGO-12 (wave 9, the Yu-Gi-Oh! faces and log unit, which holds the board), as MTG-14 (wave 8) does for Magic's. This unit covers both with the kit's `EndScreen` on a conceded end only.
- **A reload after a concede** in Magic, Hearthstone, Pokémon and Yu-Gi-Oh! shows the game's own end with no cause, since the server sends a `conceded` cause only for Depths and Finance: a break for others in your report (a server field; no wave-6 unit holds those modes' end).

## Do not touch

- The kit's other files: `EndScreen.tsx`, `Inspector.tsx`, `IntroScreens.tsx`, `TurnBanner.tsx`, `checkIntro.tsx`, `focus.ts`, and `frontend/src/test/wordsAtRest.ts`.
- Every board file: `games/*`, `components/game/*` (`GameBoard.tsx`, `YGOGameBoard.tsx`, `PKMEndOverlay.tsx` and `SCPParts.tsx` among them), every hook, `types/game.ts`, `services/api.ts`.
- Every other part of the six views: their boards' props, their sidebars except the Concede control, their hooks, the normal end's content (`HSEndOverlay`, `PKMEndOverlay`; Depths' and Finance's `EndScreen` apart from the conceded case).
- `src/**`, `tests/**`: no Python changes.
- `frontend/src/components/brand/` other than `GameViewLayout.tsx` and its test; `components/lab/*`.
- `CLAUDE.md`.

## Change

Paths: `<scratch>` is the run's scratch folder; yours is `<scratch>/hd/w6/FE-5/`. `<cut>` is the commit of `hd-w6-all` you are cut from. Commit each green step on its own.

### Step 0. Record the cut, and reproduce

1. `git diff 910384974..<cut> --stat -- frontend/src/components/draft frontend/src/components/brand frontend/src/pages`. The kit and the layout should be unchanged; the three views will have changed. Read each changed view's concede and end again, and note in your report the lines you work from.
2. From `frontend/`, with a scratch config that imports the real one and sets `root` and `cacheDir` (FE-1's report, lines 93-103): `npx vitest run --config <scratch>/hd/w6/FE-5/vitest.config.ts --minWorkers=1 --maxWorkers=2 src/components/draft src/components/brand src/pages src/games src/components/game src/test`. Then run `npx tsc --noEmit`. Keep both outputs, with `ls -laR <hd-bots>/frontend/node_modules/.vite` before and after.
3. Reproduce each open item in a scratch test that you do not commit (the table under "Open items"). Paste the output.

### Step 1. `KeywordTip` inside a control renders no link

1. A `KeywordTip` whose parent sits inside a control renders its term in a `<span>`. It has no `href`, no `tabindex` and no focus handlers. Its tooltip still opens on hover and shows the term and its sentence, as today. Outside a control, it is today's `<a>` (new tab, `aria-describedby`, the tooltip on hover and on focus).
2. "Inside a control" means the parent element has an ancestor matching `a[href], button, summary, label, select, textarea, [role="button"], [role="link"], [role="menuitem"], [role="option"], [role="tab"], [role="checkbox"], [role="switch"]`. Settle the list with your tests.
3. How to read it: render the `<span>` first. A layout effect checks the ancestors and switches to the `<a>` when no control holds it. So a control never holds an `<a>`, even for one frame, and happy-dom's `render` runs the effect inside `act`.
4. The header comment says both forms. It also says where a term in a control links to the glossary: the face's inspector, whose keyword list links each term (`Inspector.tsx:246-262`). §3.2 rule 6 still holds, through the inspector.
5. Tests in `KeywordTip.test.tsx`: inside a `<button>`, a `div[role="button"]` and an `a[href]`, the KeywordTip adds no `a` element and no element with a `tabindex`, and a hover shows one tooltip with the term and its sentence. Every existing case passes unchanged. Show the first case failing at the cut.

### Step 2. A disabled control shows one tooltip

1. While `DisabledReason`'s tooltip shows, no kit tooltip inside the control it wraps opens. Use a context that `DisabledReason` provides and `KeywordTip` reads.
2. `DisabledReason` takes an optional `tip?: ReactNode`: the control's own hover text, for example its rules text. It is drawn in the same `role="tooltip"`, under the reason. With no `tip`, nothing changes.
3. A tooltip that a board draws on an element outside the wrapper (`SCPFace`) is the board's. Write the patch that makes `SCPFace` pass its rules text as `tip` and draw no tooltip of its own while its control has a reason (`SCPParts.tsx:256-300`). Prove it on a scratch copy over the file as it stands at your cut, with SCP's tests and corpus vitest passing, and put the patch in your report. The same applies to any other board at your cut that draws its own face tooltip around a `DisabledReason`. Find them with `git grep -n "DisabledReason" HEAD -- frontend/src ':!frontend/src/components/draft'` and read each hit.
4. Tests in `RefusalNote.test.tsx`:
   - a disabled button holding a `KeywordTip`, inside `DisabledReason` with a reason, shows exactly one `role="tooltip"`, the reason, after a hover on the wrapper and on the term;
   - with `tip`, one tooltip holds the reason and then the tip;
   - without either, `DisabledReason` behaves as FE-1's tests say.

   Show the first case failing at the cut: two tooltips.

### Step 3. The log draws its own ground

1. `ActionLog`'s section paints its own ground, opaque, in an inline style. Every colour it draws text in is an inline style from one exported table, for example `LOG_COLORS = { ground, text, you, other, none, control }`: the section's text, each seat's line, `amount`, Log and Skip. Keep today's look on a dark board: a ground close to the kit's `gray-900` (the inspector and the tooltips use it) and colours close to today's.
2. A board's background class on the log no longer shows. That is Cats' (`cats.tsx:401`); list any other at your cut.
3. Nothing else in the log changes: the replay, the steps, Skip, the toggle, the 6 lines at rest, the icons, `data-log-line`, `data-seat` and `data-card-ids`.
4. Tests in `ActionLog.test.tsx`, with a WCAG contrast function in the test, as `cats.test.tsx:351-373` has one:
   - every colour of `LOG_COLORS` is at least 4.5:1 against its `ground`;
   - mounted inside a container painted `#ffffff` and inside one painted `#000000`, with lines of the viewer, the other seat and neither, and with Skip showing: every `[data-log-line]`, the Log button and Skip have an inline colour, the nearest ancestor with an inline background is the log's own section, and the pair is at least 4.5:1.

   Show the mounted case failing at the cut: the nearest ground is the white container's.

### Step 4. `useConcede` (new, `frontend/src/components/draft/useConcede.ts`)

1. The contract, whatever its exact shape:
   - `useConcede(matchId, send)`. `send` posts the concede (the view passes `() => matchAPI.concede(matchId, playerId)`), so the kit imports no API, as `EndScreen`'s `onRematch` does.
   - It returns:
     - `conceded`: true once `send` resolved for this `matchId`;
     - `pending`;
     - `error`: the failure's message, cleared by the next try;
     - `concede()`: sends once. A call while one runs, or after one was taken for this match, sends nothing.
   - A new `matchId` resets it. The views stay mounted across a rematch (one route element per game, `App.tsx:67-94`), so without the reset a rematch would open on the old match's end.
   - Export `CONCEDED_CAUSE = 'You conceded'`, the cause every conceded end gives. Its doc comment names the coordinator's decision of 2026-12-15.
2. Export both from `index.ts`.
3. Tests in `useConcede.test.tsx`:
   - one success sets `conceded`;
   - a second call sends nothing;
   - a rejection sets `error` and leaves `conceded` false, and a retry can succeed;
   - a new `matchId` clears `conceded` and `error`.

### Step 5. The layout

1. `onExit` becomes `onConcede`. Only Depths and Finance pass it: `git grep -n "onExit" HEAD -- frontend/src` at the cut prints `GameViewLayout.tsx:40`, `:65`, `:75`, `DepthsGameView.tsx:190`, `FinanceGameView.tsx:177` and `GameViewLayout.test.tsx`. In a live match with `onConcede`, Leave on "← Lab" calls it and stays on the match. The view shows the end, and its Back to Draft leaves. Without `onConcede`, or when the match is not live, "← Lab" goes to the Draft page as today and calls nothing. The wordmark is unchanged: in a live match it asks, and Leave goes to the front door without conceding.
2. Export `LeaveMatchDialog` from `GameViewLayout.tsx` with its words, focus, Escape and z-index unchanged. A view's Concede button then asks the same question. A context from the layout cannot serve here, because each view renders its button in the component that renders the layout. If you find a smaller way to share the one question, use it and say why.
3. Update the header comment.
4. Tests in `GameViewLayout.test.tsx`. Two cases flip on purpose: "Leave calls onExit once and goes to the Draft page" (`:106-113`) becomes "Leave calls onConcede once and stays on the match", and "with live={false}, ← Lab leaves at once" (`:151-158`) calls nothing. Every other case keeps its meaning with the new name. Add: without `onConcede`, Leave goes to the Draft page; the exported question renders "Leave the match?" with Stay focused, and Escape stays.

### Step 6. The six views

In each view, `over` is `gameState.is_game_over || concede.conceded`:

1. **The question.**
   - Depths and Finance: `handleConcede` and its `confirm` go, and the view passes `onConcede={concede.concede}` to the layout.
   - Magic, Hearthstone, Pokémon, Yu-Gi-Oh!: the sidebar's Concede opens `LeaveMatchDialog`. Leave calls `concede.concede()` and Stay closes it. `handleConcede` and its `confirm` go.
   - In all six, the view no longer navigates on a concede. A failed concede shows its message where the view shows errors today (its `setError`) and no end.
2. **`live={!over}`** in all six (step 5's rule; Hearthstone, Pokémon and Yu-Gi-Oh! pass none today).
3. **The conceded end**, while `concede.conceded` is true, as soon as the server's answer arrives and before the pushed final state: the kit's `EndScreen` with `outcome="loss"`, `cause={CONCEDED_CAUSE}`, at most three numbers read from the last state the view holds, `onRematch` and `onBack`.
   - Numbers: Depths and Finance keep theirs (`DepthsGameView.tsx:166-170`, `FinanceGameView.tsx:253-257`). The others take each seat's life as the state sends it (`players[id].life`; Yu-Gi-Oh!'s `lp` where it is sent), Pokémon each seat's `prizes_remaining`, and each the turn.
   - Depths and Finance: their `EndScreen` takes the conceded case. Where `endCause` writes "You conceded" for the server's `conceded` cause (`DepthsGameView.tsx:49-50`), it reads `CONCEDED_CAUSE`. Finance's `` `${loser} conceded` `` gives the same words for the person.
   - Hearthstone and Pokémon draw the kit's `EndScreen` in place of `HSEndOverlay` and `PKMEndOverlay`, which stay for every other end.
   - Magic and Yu-Gi-Oh! draw the kit's `EndScreen` over the board's own end panel, which mounts underneath once the pushed state arrives (`GameBoard.tsx:637-651` at `z-50`; `YGOGameBoard.tsx:1356-1392` at `z-50`; `EndScreen` is `z-[70]`). Say in your report what happy-dom cannot show here: whether the panel's words show through the scrim, for BROWSER-mtg and BROWSER-ygo.
4. **Rematch** from `match_config`, in Depths' form (`DepthsGameView.tsx:131-143`: create, start, get the state, then one `flushSync` for the store and the URL with the game's `gameViewSuffix`). `EndScreen` owns pending and error (FE-1's design call), so the function it gets rejects on failure. Hearthstone's handler catches its own errors for `HSEndOverlay`; give `EndScreen` one that rejects. Magic and Yu-Gi-Oh! gain one each. Pokémon's reads `match_config` (scope).
5. **Tests**, one block per view file (step 0's harness; each file's own mocks):
   - Concede asks "Leave the match?" once. `window.confirm` is a spy and is never called.
   - Leave calls `matchAPI.concede` once with the match and the person.
   - After the answer, the dialog "You lose" reads "You conceded", with Rematch (the state has `match_config`) and Back to Draft. The route is unchanged until Back to Draft, which goes to `/draft`.
   - Stay calls nothing.
   - A rejected concede shows its message, no end, and the route is unchanged.
   - In Hearthstone, Pokémon and Yu-Gi-Oh!, after a game that ended without a concede, "← Lab" leaves at once without the question.
   - In one view, a rematch opened from the conceded end (a new match id) shows the new match's board and no end screen.

   Show the first, third and sixth failing at the cut (the reverse-the-source method, §4.2).

### Step 7. What happy-dom does not show, and what the boards need

These are report items only. Read them from the code, and label each as read or run.

- For each board at your cut, the `KeywordTip` terms that now sit inside a control and are missing from that face's inspector `keywords`. That term then has a tooltip and no glossary link anywhere on the board (Cats' inspector lists only the card's type, `cats.tsx:459`). List them for each board's next unit.
- The board wrappers made needless by step 1 (Cats' `Tip`, `HoverTip`; Finance's `Apart`; SCP's), each with what deleting it would change. For example, a click on a Cats icon would then play the card.
- Step 2's patches.

## Open items the planner gave this unit

Reproduce each at your cut first, and keep the output.

| # | Item | Found by | Step | Reproduce |
|---|---|---|---|---|
| §4.14 2 | A concede never shows "You conceded"; Depths and Finance ask twice; the four others ask a native `confirm` | DEP-9's verifier, the wave-5 closing | 4-6 | In each view test: a `confirm` spy returning true, then Concede (or "← Lab", then Leave). The spy is called, and `navigate` goes to `/draft` once `concede` resolves. In Depths with the spy returning false, the route still goes to `/draft` (the layout) |
| §4.14 33 | `ActionLog`'s colours assume a dark ground | CATS-8 | 3 | Mounted in a white container, a line's nearest painted ground is the container. `text-gray-200` (`#e5e7eb`) on white is about 1.2:1 |
| §4.14 33 | `KeywordTip`'s `<a>` inside a face that is a button | CATS-8 | 1 | Render one Cats hand face at the person's turn (`cats.test.tsx`'s builders): `[role="button"] a[href]` is not null. Do the same for a Finance tile |
| §4.14 33 | Two tooltips on a disabled face | SCP-5 | 2 | Render `SCPFace` with a `control` whose `disabledReason` is set, then hover the face and the control: two `role="tooltip"` |
| (found here) | Hearthstone, Pokémon and Yu-Gi-Oh! ask "Leave the match?" after the game ended | the brief writer, read, not run | 6.2 | Render each view with `is_game_over` true and click "← Lab": the question shows |

## Proofs

Run the client ones from `frontend/` with your scratch config and `--minWorkers=1 --maxWorkers=2`. For each proof, give the command and the last lines of its output.

1. **Each regression test fails at the cut and passes at your head**, for steps 1, 2, 3 and 6 (step 6's first, third and sixth cases, in each view). Use §4.2's method: `git diff <cut>..HEAD -- <that step's source files> | git apply -R`, run the test file, then `git checkout --` the files. Paste both runs.
2. **The kit and the views.** `npx vitest run src/components/draft src/components/brand src/pages` passes.
3. **Every board still renders as before.** `npx vitest run src/test/corpus src/games src/components/game src/draft` passes: the corpus word gates and every board's own tests. A test that the kit change flips in a file you do not own is not edited; name it in your report with its new expectation (§4.2). `games/cats.test.tsx:184` reaches a held number through `closest('a')`. That number sits in no control, so it should pass; say whether it does.
4. **No native dialog and no navigation on a concede.**
   - `git grep -n -E "confirm\\('(Concede\\?|Are you sure you want to concede\\?)'\\)" HEAD -- frontend/src` prints nothing. At the cut it prints the six lines named in the Goal.
   - `git grep -n "onExit" HEAD -- frontend/src` prints nothing.
   - `git grep -n "matchAPI.concede" HEAD -- frontend/src/pages ':!*.test.tsx'` prints six lines, each the `send` its view passes to `useConcede`.

   Run each at the cut too.
5. **Types and build.** `npx tsc --noEmit` exits 0. `npm run build -- --config <scratch>/hd/w6/FE-5/vite.config.ts --outDir <scratch>/hd/w6/FE-5/dist --emptyOutDir` exits 0.
6. **The whole client suite, once at the end**: every file passes. Name each test whose outcome changed and why.
7. **`hd-bots`' Vite cache is untouched.** `ls -laR <hd-bots>/frontend/node_modules/.vite` is identical before your first run and after your last.
8. **`ci_quick.sh`.** `scripts/ci_quick.sh --base <cut> depths` exits 0 and runs its frontend step. No file of yours is in its shared list.
9. **Python untouched.** `git diff --name-only <cut>..HEAD | grep -v -E '^(frontend/|docs/draft-door/wave-6/reports/FE-5.md$)'` prints nothing. With no Python change, suite_diff has nothing to compare. If a Python file shows, stop and report it.

## What must not change

- The server, the engines and what the server sends. So no recording, corpus file or Python test changes (§4.2, "Recordings": nothing to re-record).
- The words on any board at rest. The corpus word gates pass unchanged, and log lines keep their words.
- `KeywordTip` outside a control: the same `<a>`, the same link, the same tooltip on hover and focus.
- `ActionLog`'s behaviour, its props and its data attributes. `DisabledReason` with no `tip` and no kit tooltip inside it.
- The layout's question: its words "Leave the match?", Leave and Stay, its focus, Escape, a click outside, and z-index 45. The wordmark's exit. "← Lab" in a view that passes no `onConcede`.
- Every end that is not a concede, apart from `live` and Pokémon's rematch request.
- `EndScreen`, `Inspector`, `IntroScreens`, `TurnBanner`.

## Rules every wave-6 unit follows

- **Base.** A late unit: `hd-w6-all` at the commit the coordinator cuts you from, once HS-8, PKM-7 and YGO-6 have merged there. Your report names it. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`. Link `frontend/node_modules` to the coordinator's packages and never commit the link.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it, and you start no server.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded (load 26 to 38 when this brief was written). While building, run only the tests this brief names and the ones you write. Run the whole client suite once, at the end. Vite and vitest run with your own `cacheDir`, and `--maxWorkers` needs `--minWorkers` (§4.2). Start no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the cut and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests`. A hit in a file you do not own stops that deletion; report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch configs, builds and probes go in `<scratch>/hd/w6/FE-5/`, never `/tmp` and never the repository.

## Return

- The cut's commit, then your commit hashes in order, one line each, with the step each is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the cut's run beside the head's for proofs 1 and 4.
- The kit as built:
  - `KeywordTip`'s two forms and the control list;
  - `DisabledReason`'s `tip` and the context;
  - `LOG_COLORS`, with each pair's contrast;
  - `useConcede`'s signature;
  - `index.ts`'s new exports.
- The layout as built: `onConcede`, and how a view asks the question.
- Each view: the question, the conceded end's numbers, the rematch, `live`, and the lines you worked from at the cut.
- Every test id added. Every id whose outcome or body changed, with the reason (the two `GameViewLayout.test.tsx` cases among them). Any test in a file you do not own that the kit change flips, with its new expectation.
- Step 2's patches (`SCPFace`, and any other board's), each proved on a scratch copy, for the wave's integration.
- Step 7's lists: the terms with no link on their board, the wrappers now needless, and the boards whose log background is covered.
- What happy-dom could not check, one line each, for the BROWSER units: the log's ground on each board; whether the Magic and Yu-Gi-Oh! end panels show through `EndScreen`'s scrim; a hover tooltip on a face that is a control.
- What this brief asked that you did not do, and why.
- Breaks for others, one line each with its owner. Include: a reload after a concede shows Magic's, Hearthstone's, Pokémon's and Yu-Gi-Oh!'s own end with no cause, since the server sends a `conceded` cause only for Depths and Finance (`depths_mode.py:196-209`, `finance.py:741-760`).
