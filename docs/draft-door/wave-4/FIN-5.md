# FIN-5: Finance: the board shows what is in play, with one set of numbers, and every choice with card faces

Wave 4. Needs FIN-4 (merged on `hd-bots` at `aeefe21f6`). Runs beside FIN-6 (∥, disjoint files: FIN-6 owns the engine, the cards and the Finance Python tests). Later units that build on it: FIN-8 (wave 5: feed lines, faces to the word budget, phase-aware buttons, on this board), FIN-11 (wave 7: the wiki replaces the rules sheet this unit corrects), BROWSER-fin. Plan: `docs/draft-door/PLAN.md` §4.7 Finance row FIN-5; §4.9 item 96; §4.10 item 94; §3.1 Finance row. Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and for what happens in a game to be made clear. On the Finance board today a person cannot read the cards in play: every board tile shows only art, a played Derivative disappears, the same Trader shows four different sets of numbers, a card that cannot be played does nothing when clicked, and a choice the engine asks (a Dark Pool target, a Quote Stuffing Burst target, the Market Close discard) lists names with printed numbers instead of the cards. This unit makes the board show what is in play, in one set of numbers, and shows every card choice as cards.

**What a player sees when it is done:**

- **Board tiles show name and numbers.** Today the art box covers every Trader, Asset and Structure tile and pushes the name and numbers below the tile's clipped edge (`finance.play.md` break 4, lines 86-94). Cause: `CardArt`'s root has the class `relative` (`frontend/src/games/finance.tsx:222`) and the tiles pass `absolute inset-0` (`:387`, `:455`); Tailwind emits `.relative` after `.absolute`, so `relative` wins. It does not depend on art loading.
- **A played Derivative is on the board.** A Derivative attached to a Trader shows as an icon badge on that Trader's tile, with its name on hover; right-clicking the badge opens the Derivative's card box. Today it is drawn nowhere: the floor draws only Traders, Assets and Structures (`finance.tsx:1356-1395`, via `useFinanceGame.ts:76-96`), and the Derivatives Desk panel lists only unattached ones (break 8, lines 111-114).
- **One set of numbers everywhere.** A Trader in play reads the same current numbers, in the same form, on its tile, in its card box, in the block panel, in the attack list and in a choice. Today the same Trader reads "1 / 2" in the hand, "1 AGG / 2 DEF" in the inspector, "3/2" on the board and "P/T 1/2" in a target picker (`finance.play.md` lines 150-154). Because damage stays on a Trader across turns (`finance.md` §1 item 4, line 16), the number shown is its remaining Defense, marked when it is damaged.
- **A card you cannot play says why.** Clicking it opens the inspector with a disabled Play and the reason ("Need 2 Liquidity, you have 1"), and hovering the card shows the same reason. Today the hand card is a disabled button (`finance.tsx:634`), so nothing opens and the inspector's reason (`:1035-1038`) never shows (break 10, lines 116-118). A refused play's reason already shows since FIN-4.
- **The attack controls are on the first screen at 1024×768.** Your Trading Floor (where you mark attackers since FIN-3) and CLOSE MARKET are visible without scrolling. Today, below 1280 px wide, the board stacks the left rail's four panels (`:1212-1316`) above the floor (break 11, line 119; "The first minute", line 31).
- **Escape closes the right-click card box** (break 12, line 120). Clicking outside still closes it.
- **The type line names the type once.** A FINM card reads "ASSET — Activist", not "ASSET — Activist Asset". FINA cards lost their repeated subtype in FIN-2; FINM cards still carry their type as a subtype (`src/cards/finance/finm/cards.py:512`: `{spec.kind.title(), spec.archetype}`), and the card box prints every subtype (`finance.tsx:536`) (break 13, line 121; FIN-2's report, "Breaks for other units").
- **A choice the engine asks shows the cards.** A Dark Pool target or a Quote Stuffing Burst target shows the board's Traders as cards with their current numbers; the discard at Market Close shows your hand's cards. Today `FinanceGameView.tsx:205-214` gives `ChoiceModal` an empty `battlefield` and `hand`, so it lists each option's label and the description the card code wrote: "P/T 1/4" from printed stats (break 9, line 115; §4.9 item 96), or "3 Liquidity · Trader" for a discard (§4.10 item 94; FIN-4's report, line 268).
- **The `?` rules sheet says what is true.** It no longer says Pre-Market will "pay interest", and it says Leverage bills 1 Capital per counter, not per Trader (`finance.md` §5 item 8, line 245; `finance.play.md` line 48). Until FIN-11 ships the wiki, the plan's rule is that a game's false sheet is rewritten in its client unit (PLAN §3.5, last bullet).

**What a caller sees:** while any Derivative is attached, the client state carries `mode_state.finance_attachments`, a map of Derivative id to host Trader id. Nothing else the server sends changes.

**Nothing else changes.** The request shapes, `FinanceGameBoardProps` (the spectator and the replay view mount the board: `SpectatorGameBody.tsx:296`, `ReplayView.tsx:248`), the engine, the attack selection, the block panel's behavior and the response window. No word is added at rest: the board's word count on a fixture does not rise (FIN-8 brings it to the budget).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §3.1, the Finance row;
  - §3.2 rules 1-3 and 6 (faces, hover, right-click, tooltips);
  - §3.3 items 4 and 6 (current numbers; it fits);
  - §3.5, last bullet (the false rules sheet);
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files";
  - §4.3, the rows for `models.py`/`game.ts` (new fields go in `mode_state`), `ChoiceModal.tsx` (MTG-7's this wave), the kit and `session.py`;
  - §4.7, Finance rows FIN-4 to FIN-8, FIN-11;
  - §4.9 item 96; §4.10 items 94 and 95.
- `docs/draft-door/games/finance.play.md`: "The first minute" (lines 24-50); breaks 4 and 8 to 13 (lines 86-121); "What is not clear", "The numbers do not agree" (lines 150-154); "Text", "Right-click today" (lines 183-186).
- `docs/draft-door/games/finance.md`: §1 item 4 (line 16); §5 item 8 (lines 238-246); §6 "At rest" (lines 267-276); §7 unit 16 (line 334), which is FIN-8's: read it so you leave it alone.
- Reports:
  - `wave-3/reports/FIN-4.md` whole: the block prompt in `mode_state`, the discard choice's options, proof 9's client set-up, "Breaks met" (lines 261-270);
  - `wave-2/reports/FIN-3.md`: the attack selection (lines 5-15) and `finance.test.tsx`;
  - `wave-2/reports/FIN-2.md`: "Breaks for other units" (lines 245-257);
  - `wave-3/reports/FE-4.md` lines 15-16 and 102 (every client test gets a working `localStorage` from `src/test/setup.ts`; the vitest config with its own `cacheDir`, and `--minWorkers` with `--maxWorkers`);
  - `wave-3/reports/INTEGRATION.md`: "FIN-5 and FIN-8" (lines 245-248) and the finance row of the recordings table (line 563).
- The code:
  - `frontend/src/games/finance.tsx` whole (1,602 lines);
  - `frontend/src/pages/FinanceGameView.tsx` whole;
  - `frontend/src/hooks/useFinanceGame.ts` whole;
  - `frontend/src/games/finance.test.tsx` (the fixture builders at `:47-140`);
  - `frontend/src/components/actions/ChoiceModal.tsx:217-254` (how it looks a card up by option id; you do not edit it);
  - `frontend/src/components/cards/Card.tsx:120-330` (the MTG card face `ChoiceModal` would draw: it prints `FIN_TRADER` as a type and shows no P/T for a Trader, so it is not the face to use);
  - `frontend/src/hooks/usePendingChoice.ts` (`handleChoiceSubmit`);
  - `frontend/src/test/wordsAtRest.ts` (`countWords`);
  - `src/server/modes/finance.py:264-309` (`client_fields`) and `src/server/session.py:2235-2299` (`_serialize_permanent`: a Trader's `power` and `toughness` are current, from `get_power` and `get_toughness`; a hand card's are printed, `:2301-2330`);
  - `src/engine/finance_turn.py:1411-1501` (how a Derivative attaches: `state.attached_to` on the Derivative) and `src/engine/finance.py:340-492` (the Desk and host-death cleanup);
  - `tests/test_finance_human_prompts.py:97-130` (`_new_match`, `_put`: the model for a session test).

## Files you own

- `frontend/src/games/finance.tsx`
- `frontend/src/games/finance.test.tsx` (FIN-3's and FIN-4's cases stay; add yours)
- New: `frontend/src/games/finance/ChoicePanel.tsx` and `frontend/src/games/finance/ChoicePanel.test.tsx`
- `frontend/src/pages/FinanceGameView.tsx`, and a new `frontend/src/pages/FinanceGameView.test.tsx` (step 7's regression tests)
- `frontend/src/hooks/useFinanceGame.ts` (the play reason, step 4) and `frontend/src/hooks/useFinanceGame.test.ts` (FIN-4's; add cases)
- `frontend/src/data/rulesSheets/finance.md` (step 8)
- `src/server/modes/finance.py`: `client_fields` and one helper it calls, for `finance_attachments` (step 6), and nothing else in the file
- New: `tests/test_finance_board_fields.py` (step 6). FIN-6 owns every other `tests/test_finance_*.py` this wave and is told not to create this name.
- Your report: `docs/draft-door/wave-4/reports/FIN-5.md`

`frontend/src/games/finance/SettingsPopover.tsx`, `ResponseWindow.tsx` and `frontend/src/hooks/useFinanceSounds.ts` are Finance frontend files too; no change is expected in them.

## Scope against the plan's row

- **`src/server/modes/finance.py` (`client_fields` only) and `tests/test_finance_board_fields.py` are not in the row.** The client cannot show where a Derivative is without its host, and the server does not send it: `CardData` has no attachment field (`models.py:253-322`), `models.py` and `game.ts` take no per-game field (PLAN §4.3: new fields go in `mode_state`), and only the Finance mode's `client_fields` can put one there. No other wave-4 unit names `modes/finance.py` (FIN-6 needs nothing in it; SRV-3 and FIN-8 take it in wave 5).
- **`frontend/src/data/rulesSheets/finance.md` is not in the row.** It is the Finance track's file (PLAN §4.2), its two false lines are a break a player reads, and the plan's rule is to correct a false sheet in the game's client unit until its wiki ships. No other wave-4 unit names it.
- **The choices are drawn by a new Finance panel, not by `ChoiceModal`.** The row says the discard choice shows card faces and the Dark Pool options show current numbers. `ChoiceModal` is MTG-7's this wave (§4.3) and draws the MTG card face, which shows no numbers for a Trader. The Finance panel draws the board's own faces from the cards the client already holds, so it shows the current numbers whatever description the card code wrote. FIN-6 does not need to change the 18 option descriptions that print `P/T {printed}` (for example `high_frequency.py:804`, Dark Pool Flash Order's, and `:1202`, Quote Stuffing Burst's).
- **"The attack control reachable at 1024 wide"** is read as: your Trading Floor row and CLOSE MARKET on the first screen at 1024×768. FIN-3 removed the ATTACK DIRECT button the play note found off-screen; marking your Traders on the floor is the attack control now, and CLOSE MARKET runs combat. Fitting the hand on the first screen as well (PLAN §3.3 item 6) needs the footer moved and faces made smaller; that is FIN-8's with the faces, and goes in your report.

## Do not touch

- `frontend/src/components/actions/ChoiceModal.tsx` (MTG-7), `frontend/src/hooks/usePendingChoice.ts` (FE-3's last; no owner this wave: use it as it is), `frontend/src/components/cards/*`, `frontend/src/components/draft/*` (the kit; CATS-8 next), `frontend/src/types/game.ts` and `src/server/models.py` (SRV-3, wave 5), `frontend/src/stores/gameStore.ts` and `frontend/src/pages/GameView.tsx` (MTG-7).
- `frontend/src/components/spectator/SpectatorGameBody.tsx` and `frontend/src/pages/ReplayView.tsx`: they mount `FinanceGameBoard`. Add a board prop only as optional, so neither needs a change.
- `frontend/src/draft/finance.ts` (FIN-11), and the feed lines, the ticker, the scanlines and the button labels (FIN-8).
- `src/engine/**`, `src/cards/**`, every `tests/test_finance_*.py` but your new one, `tests/ai/finance/*`: FIN-6. `src/server/session.py`: MTG-7.
- `tests/server/**`, `tests/server/snapshot_recorder.py` (T4), `tests/fixtures/**`: never commit a recording.

## Open items (reproduce each at the base before any edit)

| Item | Found by | How to reproduce | Step |
|---|---|---|---|
| Board tiles show art only | `finance.play.md` break 4 | Vitest: render `FinanceGameBoard` with one Trader of yours. The element `CardArt` renders inside its tile carries both `relative` and `absolute`. (happy-dom computes no CSS; the test checks the class conflict that is the cause.) | 1 |
| Four sets of numbers | `finance.play.md` lines 150-154 | Vitest: a Trader with `power: 3`, `toughness: 4`, `damage: 2`. The tile reads "3/4" and the block panel "3 AGG / 4 DEF" (`finance.tsx:758`); a hand Trader's inspector line reads "AGG / DEF" (`:1041`) | 2 |
| Escape leaves the card box open | break 12 | Vitest: right-click a tile, press Escape: the box stays | 3 |
| The type line repeats the type (FINM) | break 13; FIN-2 | Vitest: right-click a card with `types: ['FIN_ASSET']`, `subtypes: ['Activist', 'Asset']`: the box reads "ASSET — Activist Asset" | 3 |
| An unplayable card gives no reason | break 10 | Vitest: a hand card costing `{2}` with 1 Liquidity on your turn. The card's button is `disabled`; a click opens no inspector | 4 |
| The attack controls are below the rails at 1024 | break 11 | Vitest: in document order, the LIQUIDITY POOL panel comes before YOUR TRADING FLOOR. At 1024 wide the grid is one column (`finance.tsx:1209`, `xl:` starts at 1280) | 5 |
| A played Derivative is drawn nowhere | break 8 | Python: a session where your Trader has a Derivative attached (`state.attached_to` set, as `_attach_derivative_to_trader` does): `get_client_state(human)` carries no host for it. Vitest: a `FIN_DERIVATIVE` on the battlefield, attached and not on the Desk: no element names it | 6 |
| §4.9 item 96: Dark Pool options show printed numbers | FIN-2 (and break 9) | Vitest on `FinanceGameView`: a pending `target` choice whose option is a board Trader with `power: 3` and the description "P/T 1/2" (the shape `high_frequency.py:800-806` writes). The modal shows "P/T 1/2", not 3 | 7 |
| §4.10 item 94: the discard shows no faces | FIN-4 | Vitest on `FinanceGameView`: a pending `discard` choice whose options are hand card ids with the description "3 Liquidity · Trader": the modal draws buttons with label and description, no card face | 7 |
| The rules sheet is false | `finance.md` §5 item 8 | `grep -n "interest\|bills 1" frontend/src/data/rulesSheets/finance.md` finds both lines | 8 |

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Record the base

1. From `frontend/`, with `node_modules` linked to hd-bots' packages (not committed) and a vitest config in your scratch folder that spreads `frontend/vitest.config.ts` and sets `root` and `cacheDir` (FE-4's report, line 102): `npx vitest run --config <scratch config> --minWorkers=1 --maxWorkers=4 src/games/finance.test.tsx src/hooks/useFinanceGame.test.ts src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx`. Keep the output. Then `npx tsc --noEmit` and `npm run build`.
2. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_finance_human_prompts.py tests/test_finance_human_block.py tests/server/test_client_state_snapshots.py -k "finance or Finance or human"`. Keep the output.
3. Record Finance: `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.base.json`.
4. Write one vitest fixture of the board at rest on your turn, mid-game (four Traders a side, one damaged, one Derivative attached, seven hand cards), and record `countWords(container)` from `src/test/wordsAtRest.ts` at the base: `total`, `outside.length`, and the words of each tile. Keep the fixture; proof 4 reruns it.
5. Reproduce every open item above and keep the output.

### Step 1. Tiles show their name and numbers

`CardArt` (`finance.tsx:180-280`) takes its position from its caller: its root keeps `overflow-hidden` and no position class of its own unless the caller passes none (then `relative`, as the hand card's header strip needs). The tiles keep `absolute inset-0` (`:387`, `:455`). Check the hand card's art strip (`:650`) and the card box's art panel (`:515-518`) still lay out.

Regression test (vitest, `finance.test.tsx`): inside a TraderTile and a PermanentTile, the art root has `absolute` and not `relative`; inside a hand card it has `relative`. It fails at the base.

### Step 2. One set of numbers

1. One helper in `finance.tsx`, for example `traderNumbers(card)`, returns the power, the remaining Defense (`toughness − damage`, never below 0), the Defense and whether the Trader is damaged. One component draws them as `3/2`, the second number marked when damaged, with a `title` naming them ("Aggression 3 · Defense 2 of 4"; the cards' own words are Aggression and Defense Rating). A `title` is not counted as a word at rest.
2. Use it everywhere a Trader's numbers show: the tile (`:400-402`), the card box (`:540-544`; it also shows "2 DMG" today at `:568-572`; keep one of the two), the hand card (`:671-676`, printed numbers, since a hand card's are printed), the inspector's stats line (`:1040-1042`), the block panel's attacker line and its options (`:757-759`, `:771-773`), the attack list (`:1461`) and the choice panel (step 7). The words AGG, DEF and P/T leave the board.

Regression test: the Trader of the open item reads `3/2` with the second number marked, in the tile, the card box, the block panel and the attack list, and no "AGG" or "DEF" is in the document. It fails at the base.

### Step 3. The card box: Escape, and one type

1. `CardDetailModal` (`:475-581`) closes on Escape, with a `keydown` listener added while it is open and removed when it closes, as the left-click inspector does (`frontend/src/components/cards/CardInspector.tsx:100`).
2. The type line (`:534-537`) drops every subtype equal to the type's own word, compared case-free ("Asset" under ASSET, "Trader" under TRADER). One helper; the hand card and inspector use the same type word.

Regression tests: Escape closes the box; the FINM card of the open item reads "ASSET — Activist"; a card whose subtypes are only its type reads "ASSET". Both fail at the base.

### Step 4. A card you cannot play says why

1. `HandCard` (`:584-684`): drop `disabled={!playable}` (`:634`), so a click always opens the inspector. Keep the dim look and keep dragging allowed only for a playable card (`useHandCard`'s `validZones`, `:611-619`).
2. One function gives the reason a hand card cannot be played now, or none, in the engine's words (FIN-4's `_play_cost`, `finance_turn.py:805-806`): "Not your turn", "Need 2 Liquidity, you have 1". `canPlayCard` (`useFinanceGame.ts:136-139`) and the inspector's `disabledReason` (`finance.tsx:1035-1038`) both read it, and the hand card's `title` shows it.
3. **The reason is a guess from the printed cost.** The client is not sent a card's cost after reductions (Dark Flow Engine, Shadow Protocol Module, the Derivatives cost query at `derivatives.py:499-504`), so a reduced card shows as unaffordable when it is not. No Draft-door person meets this today (the person always plays High Frequency, which holds no cost reducer). Name it in your report for FIN-8, which can send each hand card's real cost from FIN-7's legal actions.

Regression test (vitest): the open item's card opens the inspector on click, its Play is disabled, and the reason "Need 2 Liquidity, you have 1" is in the inspector and in the card's `title`. It fails at the base. And: an affordable card on your turn still plays from the inspector (`onPlayCard` called).

### Step 5. The attack controls on the first screen at 1024

The main grid (`:1209`) is one column below `xl` (1280 px), in document order: left rail, floor, right rail. Put the floor first in the document and place the rails into their side columns at `xl` (grid placement classes, for example `xl:col-start-1 xl:row-start-1` on the left rail), so at `xl` and above the layout is as today and below it the floor comes straight after the header, where CLOSE MARKET is (`:1191-1203`).

Regression test (vitest): in document order, CLOSE MARKET comes before YOUR TRADING FLOOR, and YOUR TRADING FLOOR comes before LIQUIDITY POOL; at the base the last pair is the other way. happy-dom has no layout, so the first screen itself is not measured here (BROWSER-fin's, wave 10). If a headless browser is available to you on this machine, take a screenshot of a built board at 1024×768 and at 1440×900 and give their paths in your scratch folder; do not leave a server running, and stop anything you start by its PID.

### Step 6. Derivatives on the board

1. **Server.** In `FinanceModeAdapter.client_fields` (`modes/finance.py:264-309`), add `mode_state["finance_attachments"]`: for each Derivative on the battlefield whose `state.attached_to` names an object on the battlefield, its id mapped to that host's id. Send the key only when the map is not empty. `client_fields` puts `mode_state` only for the block prompt today (`:306-308`); merge the two, so a state with both carries both keys.
2. **Client.** A Trader tile shows one icon badge per attached Derivative (an icon and, for more than one, a count; no word), the Derivative's name in the badge's `title`, and right-clicking the badge opens that Derivative's card box (the click must not reach the tile). The Derivatives Desk panel (`:1225-1256`) stays as it is: it lists the unattached ones by id from the Desk turn data and resolves them from the battlefield. The opponent's attached Derivatives show the same way; attachment is public.

Regression tests:
- Python, `tests/test_finance_board_fields.py`: a session made by `create_match` (model `_new_match` and `_put` on `tests/test_finance_human_prompts.py:97-118`) with a Trader of the person's and a Derivative attached to it: `get_client_state(human).mode_state["finance_attachments"] == {derivative_id: trader_id}`, and the bot viewer's state has the same map. With nothing attached the key is absent. With the block prompt open and a Derivative attached, both keys are present. The first case fails at the base.
- Vitest: a state whose `mode_state.finance_attachments` attaches a Derivative to your Trader shows the badge on that tile with the name in its `title`; right-clicking the badge opens a card box with the Derivative's name. It fails at the base.

### Step 7. Choices drawn as cards

1. `frontend/src/games/finance/ChoicePanel.tsx`: a panel for a pending choice whose `choice_type` is `target` or `discard` and whose every option id names a card the client holds (a battlefield card, or a card in your hand). It shows the choice's prompt, each option as the board's own face (a battlefield Trader with step 2's numbers; a hand card as its hand face), a selection held between `min_choices` and `max_choices`, and a Confirm button that is enabled only when the selection is in range and calls `handleChoiceSubmit(selectedIds)`. It offers no Cancel and Escape does not close it: the engine waits on the answer.
2. `FinanceGameView.tsx:205-214` shows `ChoicePanel` for such a choice and `ChoiceModal`, unchanged, for any other (a modal choice, or an option the client does not hold).
3. Options are matched by `id`. The discard choice's options carry `{id, label, description}` (FIN-4's report, line 250); a card's target options carry the same shape (`high_frequency.py:800-806`).

Regression tests, in `FinanceGameView.test.tsx` (the view exists at the base, so these fail there for the real reason; mock `useFinanceGame` and `usePendingChoice` and render inside a `MemoryRouter`):
- the open item's target choice shows the Trader as a face reading `3/…`, and "P/T 1/2" is not in the document; choosing it and pressing Confirm submits `[id]`;
- **the plan's proof:** a `discard` choice of 2 among 9 hand cards shows 9 faces with names and costs; Confirm is disabled until exactly 2 are chosen and then submits those 2 ids;
- a `modal` choice still opens `ChoiceModal`.
The first two fail at the base. `ChoicePanel.test.tsx` covers the panel on its own as you see fit.

### Step 8. The rules sheet

Correct `frontend/src/data/rulesSheets/finance.md` to what the engine does, and keep it about as short:
- Pre-Market: your Liquidity maximum rises by 1 (to 10) and refills; your Traders untap. No interest (`finance_turn.py:279-374`, `finance.py:73-85`).
- Leverage: each Leverage counter costs 1 Capital Reserve at your Market Close (`finance.py:203-263`).
- Market Close: discard to 7; you choose which (FIN-4).
Name, in your report, the code line behind every sentence the sheet keeps. Write no rule FIN-6 changes this wave (the Order timing, Liquidity gains); the wiki (FIN-11) states those.

### Step 9. Check the recording, then the suite

See "What must not change, and the recording rule", then run the proofs.

## Proofs

Run the Python from your worktree root with `PYTHONPATH=.`, the client from `frontend/` with step 0's config. For each, give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** Reverse only your source change (PLAN §4.2): `git diff <base>..HEAD -- frontend/src/games/finance.tsx frontend/src/pages/FinanceGameView.tsx frontend/src/hooks/useFinanceGame.ts src/server/modes/finance.py | git apply -R`, run the regression tests (not `ChoicePanel.test.tsx`, whose subject is new), then `git checkout -- <those files>`. Paste both runs per step. A run with `PYTHONPATH=<hd-bots>` is not a base run.
2. **The client:** `npx vitest run --config <scratch config> --minWorkers=1 --maxWorkers=4 src/games/finance.test.tsx src/games/finance/ChoicePanel.test.tsx src/hooks/useFinanceGame.test.ts src/pages/FinanceGameView.test.tsx src/pages/SpectatorView.test.tsx src/pages/ReplayView.test.tsx` passes; `npx tsc --noEmit` exits 0; `npm run build` exits 0. `hd-bots/frontend/node_modules/.vite` keeps its modification times.
3. **The Python:** `python3 -m pytest -q -p no:cacheprovider tests/test_finance_board_fields.py tests/test_finance_human_prompts.py tests/test_finance_human_block.py` passes, twice.
4. **No word added at rest:** step 0's fixture at your head gives a `total` and an `outside` count no higher than at the base, and no tile has more words than at the base. Give both counts. (Most should fall: AGG, DEF and P/T go.)
5. **`ci_quick`:** `scripts/ci_quick.sh --base <wave base> finance` passes apart from the ids this brief names. Its frontend step keeps its own cache since FE-4.
6. **The server imports:** `python3 -c "import src.server.main"` exits 0.
7. **The recording,** as below.
8. **suite_diff** (PLAN §2.1), with the `base.xml` and `base_direct.txt` the run's prompt names: every difference is a new id of yours (all passed) or `tests.server.test_client_state_snapshots::test_client_state_matches_recording[finance]`. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count. A full `ci_quick.sh` run is not a proof while the base fails (§4.2).

## Tests your change flips

You do not own these; do not edit them. Name each in your report with the commit, the cause and what it should now hold (PLAN §4.2).

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[finance]`: changed on purpose (step 6).
- Any other you find. None is expected: the board's props and requests are unchanged.

## What must not change, and the recording rule

- The requests the board sends, their shapes, and `FinanceGameBoardProps` (a new prop is optional).
- FIN-3's attack selection, FIN-4's block panel and refusal display, the response window, and the storage fallbacks.
- What the server sends, apart from `mode_state.finance_attachments`.
- Every file under "Do not touch".

**Recordings** (PLAN §4.2). Step 6 changes what the server sends. Record with `python3 -m tests.server.snapshot_recorder finance --out <scratch>/finance.head.json` and compare the whole recording with step 0's, every differing path grouped. The only expected difference is `mode_state.finance_attachments` at the snapshots where a Derivative is attached, for both viewers (the recorded person plays High Frequency, which holds Ticker Tape Derivative and Speed Amplifier). Name the count of snapshots and the Derivatives. Any other difference means a step changed what the server sends; find it. Do not commit a recording. List `test_client_state_matches_recording[finance]` as changed on purpose; the wave's integration re-records it once on the merged head, after FIN-6 and T4 also change the Finance game.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; stop anything you start by its PID, never by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion. Report it.
- **A tool names no generated path** (§4.2): a script, skill or prompt you write names no build output or `node_modules` path.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch files, recordings and logs go in the scratch folder the run's prompt names, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Each open item's reproduction at the base.
- As built: the numbers component and where it is used; the play-reason function and its reasons; the `finance_attachments` shape with an example; `ChoicePanel`'s props and which choices it takes; the layout change at `xl` and below.
- The word counts of proof 4, base and head.
- The rules sheet's sentences, each with the code line behind it.
- Every recording difference, with its cause.
- Every test id added, and every id whose outcome changed, with the reason.
- Design calls you made, with the reason: the number form; the badge; anything else.
- What this brief asked that you did not do, and why.
- Breaks for other units, one line each. Include: the play reason is a guess from the printed cost (FIN-8, once FIN-7's legal actions give the real cost); the hand is still below the first screen at 1024×768 and 1440×900 (FIN-8, with the faces, PLAN §3.3 item 6); the board's `activateAbility` sends `ability_id` while the server reads `ability_index` (`useFinanceGame.ts:171-173`, `modes/finance.py:143-149`; FIN-8's ability button, on FIN-6's engine path); the end screen still reads "MARKET DOMINANCE" or "BANKRUPTCY" with no winner, cause or Rematch (`FinanceGameView.tsx:114-133`; PLAN §3.3 item 5, no Finance unit names it yet).
