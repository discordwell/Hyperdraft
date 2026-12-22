# FE-0 report: Draft page by registry

Branch `hd-w1/FE-0`, base `7fdc571e67599f7c97b07503807635ac48429d84`. Brief: `docs/draft-door/wave-1/FE-0.md`.

## What a player sees now

- On the Draft page, `?` opens the selected game's rules sheet. At the base it opened Magic's sheet for every game (`cats.play.md` break 9, `minecraft.play.md:20`, `scp.play.md:39`).
- A visible **Rules ?** button beside "Open match" opens the same sheet. At the base the "? · rules sheet" label could not be clicked.
- The bot level is two buttons, **Regular** and **Hard**, in the quick row. They send `medium` and `hard`. Easy, Ultra and the Ultra agent and model picker are gone.
- The Ultra-mirror, Claude-vs-Ultra and LLM-duel presets show only with Magic selected. They always started Magic games: the bot-game route defaults to `mode="mtg"` (`src/server/models.py:223`) and the presets send no mode. They send the same requests as before (a test checks each request field by field at the base and at the head).
- SCP: your list holds only the two Foundation decks, labelled "Foundation". The bot's list holds only the two Insurgency decks.
- The fake "Live now · HD-8F4A" match and the false lines listed below are gone.

## Commits

1. `1315b64da` feat(draft): Draft page renders from a per-game registry; ? and a Rules button open the selected game's sheet
2. (this report) docs(draft-door): FE-0 report

## Files changed (lines added, removed)

| File | + | − |
|---|---|---|
| `frontend/src/pages/Home.tsx` | 316 | 669 |
| `frontend/src/pages/Home.test.tsx` | 14 | 14 |
| `frontend/src/pages/FrontDoor.tsx` | 3 | 2 |
| `frontend/src/components/lab/RulesSheet.tsx` | 77 | 35 |
| `frontend/src/components/lab/engineMeta.ts` | 20 | 144 |
| `frontend/src/components/brand/modes.ts` | 4 | 4 |
| `frontend/src/draft/index.ts` (new) | 141 | 0 |
| `frontend/src/draft/{mtg,hearthstone,pokemon,yugioh,cats,clankers,depths,finance,minecraft,scp}.ts` (new) | 125, 34, 24, 40, 37, 35, 35, 24, 44, 41 | 0 |
| `frontend/src/draft/draft.test.tsx` (new) | 355 | 0 |
| `frontend/src/draft/index.test.ts` (new) | 34 | 0 |
| `docs/draft-door/wave-1/reports/FE-0.md` (new) | this file | 0 |

`Home.test.tsx` is not in the brief's file list. It is the existing test of `Home.tsx`, and three of its lines named things this unit removed (the `MINECRAFT_STARTER_DECK_OPTIONS` export, the `rules-chord-hint` label, the button name "Claudex vs Ultra", which never existed: the button is "Claude vs Ultra").

## Design

- `frontend/src/draft/index.ts` holds the types and `DRAFT_GAMES: Record<GameModeId, DraftGame>`. Each `draft/<game>.ts` sets its blurb, rack row (subtitle, stat, picker stats), rules-sheet key, difficulty list, Watch-bot flag, deck source and, where it has them, the Hearthstone variants and the Magic bot presets. The deck source is `dealt` (the server deals: Pokémon, Hearthstone, Finance), `fixed` (a list in the file) or `served` (Magic and Yu-Gi-Oh! load theirs from the server). The game files import only types from `index.ts`, so the registry never reads a half-loaded module.
- `Home.tsx` renders the selected game from the registry. It has no `gameMode === '<game>'` branch (`grep -n "gameMode ===" frontend/src/pages/Home.tsx` finds none). The three start handlers share one `launch` helper.
- `engineMeta.ts` keeps `ix`, `completeness` and `leadEngine`, and takes the rack copy from `DRAFT_GAMES[id].rack`. Each game's deck counts now live in the game's own file, which its later units own. For fixed lists the count is computed from the list.
- `RulesSheet.tsx` keeps `open` and the page's sheet in a small module store (`useSyncExternalStore`). A page calls `usePageRulesSheet(sheet)` while it is mounted, and a Rules button calls `openRulesSheet()`. App still mounts the one sheet. The order is: test override, then the page's sheet, then the route, then Magic.
- Deleted: the `hd.lastEngine` localStorage fallback (nothing wrote that key) and the unused `initialOpen` prop.
- `useQuestionMark.ts` needed no change.

## Proofs

All runs are at head `1315b64da` unless marked base. The base runs use a `git archive` copy of the base's `frontend/src` in the scratch folder, with the same `node_modules`, with only `draft/draft.test.tsx` added. That test imports only modules the base already had.

1. **The new Draft-page checks fail at the base for the right reasons.**
   `cd <scratch>/base-fe/frontend && npx vitest run src/draft/draft.test.tsx --reporter=verbose`
   ```
   ✓ the Draft page with Magic selected > opens its rules sheet on `?`
   ✓ requests the page sends > sends each seat its deck
   ✓ requests the page sends > sends no deck for a game the server deals
   ✓ requests the page sends > sends the Hearthstone variant and hero, and neither for Vanilla
   ✓ requests the page sends > starts the Magic duel presets with the requests they always sent
   Tests  37 failed | 5 passed (42)
   ```
   Sample failures: `Unable to find an accessible element with the role "dialog" and name "Cats rules sheet"` (`?` with Cats selected); `Unable to find ... role "combobox" and name "Foundation"` (SCP); `Magic: /Twelve real Standard sets/i: expected '... Live nowCurrently at turn 4 of HD-8F4A ...' not to match`. The 5 that pass at the base are the unchanged behaviour: Magic's `?` (Magic was the fallback) and the four request checks. The duel-preset request check passing at both commits shows that the presets moved without change.
2. **The same file passes at head.**
   `cd frontend && npx vitest run src/draft/draft.test.tsx --reporter=verbose` → `Test Files 1 passed (1)`, `Tests 42 passed (42)`. It holds one case per game for `?` and one per game for the Rules button (10 + 10), one per game for "Regular and Hard only", plus: Regular sends `medium` and Hard sends `hard` with no `ultra_*` field; no false string on the Draft page for any selected game or on the front door; no live pill; SCP lists Foundation only and sends the picked Foundation deck; Pokémon names Charizard ex and Blastoise ex; the Yu-Gi-Oh! rack row says 8 decks.
3. **New and touched test files.**
   `cd frontend && npx vitest run src/draft src/pages/Home.test.tsx src/pages/FrontDoor.test.tsx src/components/lab/` → `Test Files 8 passed (8)`, `Tests 103 passed (103)`. `npx vitest run src/draft/index.test.ts` → `Tests 3 passed (3)`. That file checks one config per game, Regular and Hard for every game, and that each fixed list's rack count equals the decks it offers.
4. **The whole client suite, once.** `nice npx vitest run --maxWorkers=3` → `Test Files 40 passed (40)`, `Tests 308 passed (308)`.
5. **Types and build.** `npx tsc --noEmit` → no output. `npm run build` → exit 0, `✓ built in 2.79s`.
6. **Python suite untouched.** `git diff --stat 7fdc571e6..HEAD -- src tests scripts` → empty. `git diff --name-only 7fdc571e6..HEAD | grep -v '^frontend/'` → only this report. No file under `src/`, `tests/` or `scripts/` changed, so suite_diff was not run (the brief and the run's rule agree).
7. **Deletions have no caller.** Each name was searched with `git grep -n -F <name> HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src`. At head there are no hits for `hd.lastEngine`, `LAST_ENGINE_STORAGE_KEY`, `initialOpen`, `MINECRAFT_STARTER_DECK_OPTIONS`, `rules-chord-hint` or `ultraCodexModel`. `HD-8F4A` remains only in `Timeline.tsx`'s doc comment and `Timeline.test.tsx`'s fixture, neither on a page. At the base the same search finds `hd.lastEngine` only at its reader (`RulesSheet.tsx:49,118`, with no writer anywhere), `initialOpen` only inside `RulesSheet.tsx`, and `MINECRAFT_STARTER_DECK_OPTIONS` only in `Home.tsx` and `Home.test.tsx`.

## The false strings

Each was checked against the code before it was rewritten. The probe scripts are in the run's scratch folder (`hd/w1/FE-0/probe/`).

| Where (base) | Said | Says now | Code fact |
|---|---|---|---|
| `Home.tsx:881` (Customize, Pokémon) | "Pokémon uses the SV Starter pack — Charizard ex vs Mewtwo VMAX." | "You get the Charizard ex deck or the Blastoise ex deck at random, 60 cards each." | `routes/match.py` pokemon branch shuffles `make_fire_deck` and `make_water_deck`. Probe: 60 cards each; the only ex Pokémon are Charizard ex and Blastoise ex; no Mewtwo. |
| `modes.ts:56` (Draft blurb, MTG) | "Twelve real Standard sets, full priority + stack." | Draft line: "Magic with the stack and priority. 46 decks from 15 Magic sets and 3 fan-made ones." (`modes.ts`: "Magic with the stack and priority.") | `/match/decks` serves `ALL_DECKS` = 46. Their cards come from 15 real sets (WOE LCI MKM OTJ BIG BLB DSK FDN DFT TKR EOE ECL SPM TLA FIN) and 3 fan-made (FBM, TMH, TLAC) (probe `mtg_sets2.py`). |
| `engineMeta.ts:34`, `:39`, `:42` (rack row, picker) | "12 real Standard sets · Scryfall mirror", "~3,450 cards", "12 sets", "4 tiers AI" | "15 Magic sets · 3 fan-made sets", "46 decks"; picker 46 decks / 15 Magic sets / 3 fan-made sets / 20 life | Same probe. `ALL_CARDS` holds 4,010, not ~3,450. The selector offers 2 levels. |
| `modes.ts:83`, `engineMeta.ts:73,80` (YGO) | "Chain links, set traps, normal & special summons."; "chain · spell / trap / flip"; "chain system" | "Summon monsters, set spells and traps, and take the opponent from 8000 Life Points to 0."; "monsters · spells · traps" | The chain manager has no caller in play (`yugioh.md:347`, `:359`). `STARTING_LP = 8000` (`yugioh_types.py:72`). |
| `engineMeta.ts:74,78,79` (YGO counts) | "4 decks", "51 cards", "4 decks" | "8 decks" | `list_ygo_decks` serves 4 optimized and 4 starter decks (`routes/match.py:122-146`). "51 cards" was not verified and is dropped. |
| `modes.ts:92`, `engineMeta.ts:86,94` (Minecraft) | "raid the End", "biomes · mines · raid the End", "raid finisher" | "Build on a 3×3 grid, mine your biomes, break the Beds, then the avatar."; "biomes · 3×3 grid · Beds" | Win: avatar to 0 with no Bed (`minecraft.py:571-597`). The game has no End and no raid (`minecraft.play.md:20`). |
| `Home.tsx:448` | "No metas, no tutorial — read the rules and figure it out." | "A cabinet of card games no one in the room has played. Pick one; its Rules button says how it plays." | The plan adds a two-screen introduction per game (§3.4). The Rules button now exists. |
| `FrontDoor.tsx:143` and doc comment `:8` | "No metas, no tutorial. Pull one off and figure it out." | "Pull one off; every Draft game has a Rules button." Comment: "Help is each Draft game's Rules button (PLAN §3.4)." | As above. |
| `Home.tsx:529-565` | "Live now · Currently at turn 4 of HD-8F4A · MTG · burn vs UW control →" | removed | Hard-coded; it opened "Game not found" (`mtg.play.md` break 14). |
| `Home.tsx:1113` (Library) | "Anyone can watch. Share /m/HD-8F4A." | "Bot games running now, open to watch." | Same fake id. The tile opens `/watch/live`. |
| `Home.tsx:497` | "no signup · runs locally" | removed | The games run on the server. |
| `Home.tsx:584` | "⌘E to switch engine · arrows + return on the rack also work" | removed (also "⌘E to switch engine" in the top rail) | `EngineRack.tsx` has no key handling. ⌘E's picker opens the deckbuilder and does not switch the selected game (`EnginePicker.tsx:122`). |
| `Home.tsx:1093` | "Curated decklists across all 9 engines." | "Decklists for every game on the rack." | The deckbuilder lists 10 games (`types/deckbuilder.ts:8`). |
| `Home.tsx:1098` | "3,450+ Standard cards with filters." | "Magic cards by set, with filters." | The Gatherer has a set sidebar (`Gatherer.tsx:40-46`). 4,010 MTG cards. |
| `Home.tsx:883` (Finance) | "Finance TCG uses the default 40-card asset deck." | "You play High Frequency and the bot plays Quant, 40 cards each." | With no deck sent, the server seats `FINA_high_frequency` against `FINA_quant` (`routes/match.py` finance branch). Probe: 40 each. |
| `Home.tsx:882` (Hearthstone) | "Hearthstone variants ship with curated 30-card class decks." | "Each side plays a fixed 30-card deck." | Probe: every variant hero deck and every vanilla class deck has 30 cards. Vanilla deals 2 random classes of 9. |
| `engineMeta.ts` rack stats | Pokémon "planning AI", Hearthstone "lethal AI" and "ultra tier", Finance "novel rules" and "— AI", Depths "silent threat", Cats "4 piles" | "2 decks", "4 variants", "2 decks", "4 fleets", "3 piles" | Counted from the lists the page offers. Cats scores Territory, Nap and Snack (`cats.py:1002-1039`). |
| `Home.tsx:834` (SCP label) | "Faction decks (you play the Foundation)", with Insurgency decks offered to you | "Foundation" (yours, Foundation decks only), "Insurgency (bot)" (the bot's) | Seat 0 is the Foundation and takes only a Foundation deck (`modes/scp.py:55-61`, `routes/match.py` scp branch). |

## Tests deleted or changed

- Python: none deleted, none changed.
- Vitest, `pages/Home.test.tsx`: "renders the ? rules-sheet chord hint across every eyebrow state" became "shows the Rules button across every eyebrow state". The label it checked is replaced by the button. "hides MTG-only bot presets in Minecraft mode..." now looks for the real button name "Claude vs Ultra". The Minecraft deck-list test reads `MINECRAFT_DECKS` from `draft/minecraft.ts`.
- No test outcome changed apart from these edits. The whole client suite passes (40 files, 308 tests).

## Not done

- The brief's `.ts` file names hold no JSX, so the duel presets are data (text, inputs, request builders) and `Home.tsx` draws them generically. The LLM-duel card's text lost its `<code>` styling for `claude -p` and `OPENAI_API_KEY`. The words are unchanged.
- `modes.ts` keeps a `blurb` field, now true. Its only reader is `components/brand/GameModeTile.tsx`, which nothing renders. Neither file is deleted here: `GameModeTile.tsx` is not in this unit's files.
- Library tiles not verified and left as they were: "SV starter pack + custom set browser." (Pokémon Gatherer), "Anomaly dossiers, gameplans, sparring tables." (SCP viewer), "Engine vs engine. What fires on TURN_START." (Rules diff). The footer "uvicorn src.server.main:socket_app · port 8030" is engine detail, not a false claim, and was left.
- No browser walk was run (the machine's load average was 151). The proof is the rendered tree as App mounts it (the global `RulesSheet` beside `Home`).

## Breaks met that belong to another unit

- `docs/design/brand.md:60` still lists "No metas, no tutorial — figure it out." as approved copy. It now contradicts PLAN §3.4. It is not in any wave-1 row. Coordinator: rewrite it, or name the unit that owns `docs/design/`.
- Several sheets that `?` now opens correctly are themselves false: Minecraft (MC-0), Clankers (CLK-1), Pokémon's Prize line (PKM-1), SCP (SCP-2), Depths (DEP-2).
- `EnginePicker.tsx` (⌘E) opens the deckbuilder for the picked game; on the Draft page a player may expect it to select the game. Not in any wave-1 row (`components/lab/*` is FE-0's in W1 by §4.3, but this brief names only `RulesSheet.tsx` and `engineMeta.ts`).
- `Timeline.tsx:4` doc comment still describes the removed "currently at turn 4 of HD-8F4A" lobby ticker (stale text, not on screen).
- MTG-4: `draft/mtg.ts` holds the counted literals (46 decks, 15 Magic sets, 3 fan-made sets). Recount them when the list is cut.
- `components/brand/GameModeTile.tsx` and `GameModeMeta.blurb` are dead (no renderer). A later dead-code unit can delete both.
