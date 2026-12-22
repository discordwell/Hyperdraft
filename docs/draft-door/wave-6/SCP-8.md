# SCP-8: A person plays either faction, the bar read per faction, and the swap to the new SCP bot

Wave 6, a **late unit** (PLAN §4.2, §4.5): cut from the wave's branch `hd-w6-all` once CORE-4 and CORE-5 have merged there, not from `hd-bots`. It reads, as they are at the cut and with no waiver of its own: CORE-4's fork (`src/ai/core/fork.py`), CORE-4's meter in `src/ai/core/bench.py` and its calibration module under `src/ai/core/` (CORE-4's report names it), CORE-4's `tests/time_bounds.py` (`Meter`, `fork_cost`, `FORK_LIMIT_MS`), and CORE-5's planner (`src/ai/core/planner.py`: the merge that keeps the line whose chance action comes latest, and the re-plan floor). The report names the cut's commit. Needs SCP-5 (wave 5: the board on the kit, a person's rez, sentry choice and discards) and SCP-7 (wave 5: the Insurgency bot, the deck belief, SCP's budgets, the per-faction rungs), both merged at `910384974`. Builds in the late batch; its files are disjoint from every other wave-6 unit's but CORE-4's, which held `tests/ai/core/test_bench.py` and merges first (below, "Scope against the plan's row"). Later units that build on it: SCP-9 (wave 7: the wiki and the introduction, screen 1 the Foundation, screen 2 the Insurgency), SCP-10 (wave 8: the pool rebalanced with the new bots on both seats), BROWSER-scp (wave 9). Plan: `docs/draft-door/PLAN.md` §4.7 row SCP-8; §1.10 (the bar, "A margin under 0.05 is read on a pooled run", "A seat the legacy bot already wins is read on its discordant deals"); §2.6 (the `/new-set` row); §3.1 row SCP; §4.3 rows `routes/match.py`, `routes/bot_game.py`, `.claude/commands/*.md`, `tool_paths_baseline.txt`, `ARCHITECTURE.md`, `WatchLive.tsx`, `snapshot_recorder.py`; §4.5 (late units); §4.13 rows SCP-7 and SCP-5; §4.14 items 10, 19, 20, 21, 44; §5 rows 3 and the cost row. Brief written 2026-12-15. Every line number below was read at `5da127173` (the plan's commit; its code is `hd-bots` `910384974`). CORE-4 and CORE-5 touch only `src/ai/core/*` and tests, so the SCP lines below hold at the cut; check each before you edit it.

## Goal

The owner asked for a good non-LLM bot per game, the old code torn out, the breaks a player meets fixed, and less text with flavor only on a right-click. For SCP, wave 5 built both new bots (SCP-7) and the board (SCP-5), but a person still meets the legacy bot, can play only the Foundation, and meets four small breaks. This unit seats the new bots, lets a person play either faction, measures the bar the swap is gated on, and deletes the legacy bot.

What a player sees when it is done:

- **Either faction.** The Draft page lists all ten SCP decks for the person, grouped Foundation and Insurgency, and all ten for the bot. The person sits in the faction of the deck they pick. A pick of two decks of one faction is refused at the Draft page with a reason; no pick is silently replaced (`scp.play.md` break 4).
- **The Insurgency's own run.** A person who plays the Insurgency runs cells and centrals from the board, and at each rezzed layer they can break, the banner asks "Break <layer>?" with two buttons from the server ("Break <layer>: N Cells", "Let <layer> fire"). Today the server breaks for a person whenever it can (`src/server/modes/scp.py:206-209`).
- **The new bot.** Regular and Hard are SCP-7's bot on both factions, on CORE-5's planner, under the server's wall ceiling. The bot's turn still shows one action at a time. Other matches on the server do not stall while it thinks.
- **Refusals in the board's words.** "Not enough Funding" or "Not enough Cells", not "Insufficient credits" (`src/engine/scp_actions.py:151`, `:169`, `:181`).
- **Flavor off the hover.** Honeypot Cell's "Dressed as a fat Euclid" and the Black Lodge Cell's "(deny the Foundation its containment supply)" leave the rules text and show only in the Inspector (right-click).
- **Watch shows SCP.** "Watch Bot vs Bot" is offered for SCP on the Draft page; the match plays through the SCP mode's own turns (each seat answers its own rez, sentry choice and discard), is paced for a watcher, and is listed in the Watch lobby.
- **No peeking.** A state asked for with no viewer (a spectator, `GET /api/match/<id>/state` without `player_id`, the replay frames of a live match) names no card hidden from either seat. Today it is the Foundation's own view, hand included (`modes/scp.py:653`, `:726-727`), which a person playing the Insurgency could read.

What a caller sees: `src/ai/scp_adapter.py` and `scripts/play/scp_tournament.py` are gone with their tests; SCP's ladder registry keeps `random`, `regular` and `hard`; `/new-set`'s SCP balance step names `scripts/ladder.py`; the tool-path baseline loses its SCP line; `scp.infiltrate` asks for the breaker a sentry trashes, as it asks for rezzes and breaks.

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md` (the SCP section, lines 97-103).
- PLAN: §1.3 (the fork cuts at the `Game`; "the server binds session methods as the game's handlers"); §1.4 (the budgets, the time targets, "The wall ceiling applies only in the server"); §1.10 whole, with its two readings of 2026-12-15; §2.1 (the proof rule; callers outside `src`); §2.6 (`/new-set`); §3.2 rules 2-4; §3.5 last bullet (a false rules sheet is rewritten until the wiki ships); §4.2 ("Machine", "Time bounds and slow tests", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Proof greps", "Late units", "New test files"); §4.3 rows named above; §4.5 (the late-unit table); §4.6 rows CORE-4, CORE-5; §4.7 rows SCP-5 to SCP-10; §4.11 row "SCP-6 | The legacy Insurgency's sentry target"; §4.13 rows SCP-7 and SCP-5; §4.14 items 10, 19, 20, 21, 44; §5.
- `docs/draft-door/games/scp.md`: §2 (lines 21-80, how it is played well), §6 (lines 175-199, what a player meets), §7 units 11 and 12 (lines 223-224). `docs/draft-door/games/scp.play.md`: "Breaks, worst first" items 4 and 7 (lines 52, 59).
- Reports:
  - `wave-5/reports/SCP-7.md` whole: "As built" (the belief, the redeals, the Insurgency bot, `TrapGuard`, `BUDGETS`, the rungs), "The bar" (criterion 1 for the Foundation, 0.745 [0.713, 0.777] at `fe7ccf779`), "What this brief asked that I did not do", "Breaks met that belong to another unit".
  - `wave-5/reports/SCP-5.md`: "The decision rule", "How the bot's turn waits on the person", "The client", "Recordings" (the recorder patch, applied at the closing), "Breaks met that belong to another unit".
  - `wave-5/reports/INTEGRATION.md`: "Breaks for others" (lines 133-257, the SCP lines), the Closing's "Still open for wave 6" and "Waits on the coordinator".
  - `wave-5/LANDING.md`: "Time bounds" §2 (the helper) and the table "How close a reading is to the reference machine" (SCP's forks read 21-34% lower on the suite box than on the Mac).
  - CORE-4's and CORE-5's wave-6 reports (`wave-6/reports/CORE-4.md`, `CORE-5.md`): the meter's name and output, the calibration module, the fork's new cost, the planner's new merge and re-plan cap.
- The code at the cut:
  - `src/server/modes/scp.py` whole (780 lines): the docstring `:1-21`; `seat_bots` `:66-68`; `_person_decides` `:76-78`; `_difficulty` `:87-92`; `_legal` `:168-176` (the break excluded at `:173`); `_answer` `:193-210`; `_bot_breaks` `:213-222`; `_answer_until_a_person_decides` `:225-232`; the dated SCP-5 stopgap `:236-246`; `_pause` `:275-279`; `_play_bot_turn` `:282-297`; `_bot_actions` `:300-323`; `setup_game` `:518-560`; `run_game_loop` `:563-581`; `handle_action` `:584-615`; `client_fields` `:635-780` (`eff_viewer` `:653`, the board `:654`, the hand `:726-727`, `foundation_reachable` `:776-777`).
  - `src/server/routes/match.py`: `create_match` `:321-410` (the seats, `:363-399`); the SCP branch `:661-678`. `src/server/routes/bot_game.py`: the SCP branch `:333-347`; `run_bot_game` `:542-601` (the modes that run their own loop, `:552`; the generic `run_turn` loop `:562-591`, with `"scp"` in the tuple at `:569`); `_format_deck_blurb` `:76-98`.
  - `src/engine/scp_actions.py`: `_main_actions` `:137-191` (`money` `:142`); `_run_actions` `:207-221`; `_why_not` `:292-312`. `src/engine/scp.py`: `play_card` `:519-560` (`:541`), `activate_ability` `:630-660` (`:650`), `advance` `:663-683` (`:677`), `infiltrate` `:985-1013` (the sentry's oldest breaker `:1010`), `card_hidden_from` `:1177-1182`, `public_board` `:1185-1250` (a viewer of `None` sees every face-down card as `[FACE-DOWN]`). `src/engine/scp_turn.py` (107 lines): the AI handler path `:20-40`.
  - `src/cards/scp/foundation.py:232-234` (Honeypot Cell), `src/cards/scp/insurgency.py:189-193` (Black Lodge Cell), `src/cards/scp/decks.py:286-311` (the ten decks).
  - `src/ai/scp/` whole: `bot.py` (252 lines; `BUDGETS` `:59-64`, `Bot` `:220-252`), `registry.py` (333 lines; the docstring `:1-44`, `_legacy`/`_new`/`BOTS` `:74-92`, `build_match` `:118-180`, `_Driver` `:182` on), `plans.py` (`TrapGuard` `:90`), `port.py`, `features.py`, `insurgency.py`, `belief.py`. `src/ai/scp_adapter.py` (557 lines), `scripts/play/scp_tournament.py` (149 lines): read only, to delete.
  - `src/ai/core/planner.py`: `PlannerBot` `:324-390` (its `clock` and `_deadline`, `:332-333`, `:386-390`). `src/ai/core/bench.py`: `run` `:194-232`, `_play_one` `:235-258` (a record's `seed`, `bots`, `winner`, `outcome`), `bootstrap` `:261`, `bar` `:402`. `scripts/ladder.py` (146 lines).
  - Client: `frontend/src/draft/scp.ts` (41 lines), `frontend/src/draft/index.ts:33-58` (`DeckOption.group`), `frontend/src/pages/Home.tsx:146-174` (the two start handlers) and `:880-905` (a deck list with groups renders `<optgroup>`s), `frontend/src/services/api.ts:38-41` (a refusal's `detail` is the thrown message the Draft page shows); `frontend/src/pages/SCPGameView.tsx` (`promptOf` `:32-43`, the prompt offers `:161`), `frontend/src/components/game/SCPParts.tsx` (`cardFace` `:133`, `inspectorCard` `:201-222`), `SCPBoard.tsx`, `SCPTerms.ts`, `frontend/src/hooks/useSCPGame.ts`; `frontend/src/pages/WatchLive.tsx` (`rowFromStatus` `:94-114`; the spectator demo's mode list `:233`, which is the Ultra spectator's and stays); `frontend/src/data/rulesSheets/scp.md` (lines 3 and 17).
  - Tests: `tests/test_scp*.py`, `tests/ai/scp/*`, `tests/play/test_walk_scp.py`, `tests/ai/core/test_bench.py`, `tests/server/snapshot_recorder.py` (read only: `_new_session` `:213-242`, `_scp_candidates` `:502-522`, `_scp_bot_turn` `:654-661`), `frontend/src/draft/draft.test.tsx:208-230` (read only), `frontend/src/test/corpus/scp.test.tsx`.

## Files you own

- `src/server/modes/scp.py`.
- `src/server/routes/match.py`: the SCP branch (`:661-678`) only.
- `src/server/routes/bot_game.py`: the SCP branch (`:333-347`) and the two mode tuples of `run_bot_game` (`:552`, `:569`) only.
- `src/engine/scp_actions.py`: the three reasons only. `src/engine/scp.py`: `infiltrate`'s sentry answer (`:985-1013`) and the three "Insufficient credits" reasons (`:541`, `:650`, `:677`) only. `src/engine/scp_turn.py`: the AI handler path (`:20-40`) only.
- `src/cards/scp/foundation.py` and `src/cards/scp/insurgency.py`: Honeypot Cell's and the Black Lodge Cell's text and flavor only.
- `src/ai/scp/*`; `src/ai/scp_adapter.py` (deleted); `scripts/play/scp_tournament.py` (deleted).
- SCP frontend files: `frontend/src/pages/SCPGameView.tsx` and its test, `frontend/src/hooks/useSCPGame.ts`, `frontend/src/components/game/{SCPBoard,SCPParts}.tsx`, `frontend/src/components/game/SCPTerms.ts`, `frontend/src/test/corpus/scp.test.tsx`; `frontend/src/draft/scp.ts`; new `frontend/src/draft/scp.test.tsx`; `frontend/src/data/rulesSheets/scp.md` (lines 3 and 17).
- `frontend/src/pages/WatchLive.tsx` and `WatchLive.test.tsx`, only if step 6's check shows an SCP game listed wrong.
- `.claude/commands/new-set.md`: its SCP lines (`:302`, `:325`) only. `tests/fixtures/tool_paths_baseline.txt`: line 5 only (deleted).
- `ARCHITECTURE.md`: lines 101 and 103 only.
- Tests: `tests/test_scp*.py`, `tests/ai/scp/*`, `tests/play/test_walk_scp.py`, new SCP test files named so `tests/conftest.py` gives them to SCP (`tests/test_scp_*.py`, `tests/ai/scp/`); `tests/ai/core/test_bench.py`: the lines that use SCP's legacy bots only.
- Your report: `docs/draft-door/wave-6/reports/SCP-8.md`.

## Scope against the plan's row

- **`scripts/new_set/_adapters/scp_tournament_adapter.py` does not exist** (it is the missing path on line 5 of the tool-path baseline). There is nothing to move: `/new-set`'s SCP row (`new-set.md:325`) names `scripts/ladder.py` instead, and the baseline line goes.
- **`tests/ai/core/test_bench.py`** (added). It builds the ladder's own tests on SCP's legacy rungs (`:26`, `:29`, `:46`, `:76`, `:85-92`, `:97`, `:109-118`, `:185`, `:208-218`). Deleting the legacy bot breaks them, so they move to rungs that remain. CORE-4 holds the file this wave; a late unit cut after CORE-4 may hold a file that a unit it waits for held earlier in the wave (§4.2, "Late units"). Only the SCP-legacy lines are yours.
- **`src/engine/scp_turn.py`'s AI handler path** (added). Once the server, `/bot-game` and the ladder play SCP through `scp_actions`, nothing sets `scp_ai_handler`, and `run_turn`'s call of `take_turn` (`:35-38`) is dead. It goes with the legacy bot. `src/engine/pending_choice_helpers.py:39` keeps the attribute's name in its probe list (a shared file no wave-6 unit holds; `getattr` finds `None`); report it.
- **`src/engine/scp.py`'s three other "Insufficient credits"** (added). The row names the three in `scp_actions.py`. `play_card`, `activate_ability` and `advance` say the same at `:541`, `:650`, `:677`; a person never reaches them (`scp_actions` refuses first), but §4.14 item 10 asks that no second wording exist.
- **`ARCHITECTURE.md:103`** (added). The row gives line 101. Line 103 says `SCPAIAdapter` is the SCP AI, that "SCP-8 seats" the new bot, and that "spectator/replay fall back to the Foundation's perspective"; all three are false after this unit.
- **The rules sheet** (added). `rulesSheets/scp.md:3` says "You play the **Foundation**", false after step 1; `:17` says a layer goes "on your newest cell" and that "the game chooses your rezzes", false since SCP-5. §3.5 rewrites a false sheet until the wiki ships (SCP-9, wave 7). Change those two lines only.
- **The no-viewer payload is the public view** (wider than the row). The row says the spectator's payload stops carrying the Foundation's hand. The same payload also names every face-down Foundation card (`public_board(state, fid)`, `:653-654`) and sends `foundation_reachable` (`:776-777`, whose own comment says it would leak fog to the Insurgency), and it is what `GET /api/match/<id>/state` without `player_id` (`match.py:1154-1169`) and every replay frame of a live match (`session._record_frame`) return. Once a person can play the Insurgency, each is a way to read the Foundation's hidden cards. So a no-viewer payload carries what both seats may see: no hand, every face-down card as `[FACE-DOWN]`, no `foundation_reachable`. A Watch spectator of a bot game then sees face-down cards face down.
- **How a bot is seated in the server** (the row says "Swap"). The bots live on the session, never on the game or its turn manager, so a fork of the game copies none (§1.3; SCP's registry keeps them off the game for the same reason, `registry.py` `Match`). Each decision runs off the event loop under the planner's wall ceiling, so a Hard turn does not stall every other match (step 13).
- **The order.** The swap is gated on the bar, and the bar's criterion 1 needs the legacy bot. So the unit runs in three parts: A, what a person meets, which holds with either bot seated; B, the bot's last tuning and the bar; C, the swap and the deletions, only once B meets the bar as §4.13 decided (3b may stay open). If B does not meet it, A merges on its own, C is not done, and the report gives the measurement.
- **The recorder.** `tests/server/snapshot_recorder.py` is HS-8's this wave. Its SCP person is the Foundation by default (`_new_session` sends no deck, `:230-236`). The plan asks for the Insurgency person here (§4.3): write a patch in your report so the recorded SCP person plays the Insurgency, runs and answers its break stops (step 16). The Foundation person stays covered by the corpus.
- **FE-5's patch.** FE-5 (a late unit beside you) writes a patch to `SCPFace` (`SCPParts.tsx`) so a disabled face shows one tooltip; the wave's integration applies it over your file. Keep `SCPFace`'s rules tooltip and its `DisabledReason` where they are, or name a move in your report (the checker, 2026-12-15).
- **Size.** Large: two server parts, a client prompt, the last tuning, about 20 CPU-hours of bar runs on the suite box (a guess from SCP-7's costs, step 12), and the deletions. Do the steps in order and commit each green one. If the bar runs cannot finish, report each run's state; never shorten a run.

## Do not touch

- `src/ai/core/*` (CORE-4, CORE-5), `scripts/ladder.py`, and `tests/ai/core/*` beyond `test_bench.py`'s SCP lines. A planner, bench or meter change goes in your report.
- `src/engine/**` beyond the lines named above; `src/engine/mode_adapter.py` (PKM-7); `src/engine/pending_choice_helpers.py`.
- `src/cards/scp/**` beyond the two cards, `src/cards/scp/decks.py` included (SCP-10).
- `src/server/session.py`, `src/server/models.py`, `frontend/src/types/game.ts` (HS-8 this wave), `src/server/modes/base.py`, every other route branch, `src/server/spectator.py` (no unit edits it, §4.3; SCP has no Ultra seat, so the spectator demo's four modes stay).
- `frontend/src/pages/Home.tsx`, `frontend/src/draft/index.ts`, `frontend/src/draft/draft.test.tsx`, the kit (`frontend/src/components/draft/*`, FE-5), `frontend/src/components/spectator/*`, `frontend/src/games/scp.tsx` (SCP-10).
- `tests/server/snapshot_recorder.py` (HS-8), `tests/server/test_client_state_snapshots.py`, `tests/fixtures/**` but the baseline's line 5, `tests/play/walk.py`: never commit a recording or a corpus.
- `tests/ai/scp/puzzles.yaml`'s positions, `expect`s and `avoid`s, and `tests/ai/scp/test_puzzles.py`.
- `docs/design/scp_rules.md` (`:293`, `:392` name the deleted tournament script; a dated design record outside §2.1's caller list): report it for SCP-9.
- `CLAUDE.md`.

## Change

Paths: `<scratch>` is the run's scratch folder; yours is `<scratch>/hd/w6/SCP-8/`, with `notes.md` there for your progress. Commit each green step on its own.

### Step 0. Reproduce at the cut

1. `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/ai/scp tests/ai/core tests/play/test_walk_scp.py tests/server/test_client_state_snapshots.py` and keep the output.
2. Record and walk to scratch: `python3 -m tests.server.snapshot_recorder scp --out <scratch>/hd/w6/SCP-8/scp.cut.json`; `python3 -m tests.play.walk scp --seed 61 --seed 4 --seed 45 --seed 5 --out <scratch>/hd/w6/SCP-8/corpus.cut`.
3. Client, from `frontend/` with a scratch `cacheDir` config (FE-1's report, "How vitest's cache directory is set"): `npx vitest run --config <your config> --minWorkers=1 --maxWorkers=2 src/pages/SCPGameView.test.tsx src/test/corpus/scp.test.tsx src/draft src/pages/WatchLive.test.tsx`; `npx tsc --noEmit`.
4. `ruff check --select F --output-format concise` on each Python file you will edit; keep the counts.
5. Reproduce each open item with a probe of your own. Expected at `910384974`:

   | Probe | Expected |
   |---|---|
   | `create_match` with `player_deck_id="SCP_black_lodge_cell"`, `ai_deck_id="SCP_site19_containment"` | the person is `player_ids[0]`, the Foundation, with `SCP_site19_containment`; the bot holds the first Insurgency deck (`match.py:670-678`) |
   | a Foundation person with 0 Funding at its main decision: `scp.legal`'s Advance; an Insurgency with 0 Cells: a cost-1 play | each `disabled_reason` reads "Insufficient credits" |
   | `session.get_client_state(None)` of a seeded match | `scp.me` is the Foundation; `me.hand` names its cards; its face-down anomalies and layers carry their names; `foundation_reachable` is a number |
   | `HONEYPOT_CELL.text`, `BLACK_LODGE_CELL.text` | the flavor clauses are in the text; no card has a `flavor` |
   | a person in the Insurgency seat (built as `tests/test_scp_server_client.py` builds sessions, with `human_players` set) at its own run's break stop | `scp.legal` is empty (`:173`); `_answer` breaks for the person (`:208`) |
   | `POST /api/bot-game/start` with `mode: "scp"`, a spy on `SCPTurnManager.run_turn` and on each seat adapter's `rez_policy` | the generic loop calls `run_turn` (`bot_game.py:564`); the run's rezzes are the Insurgency adapter's `foundation_rez_policy`, never the Foundation seat's adapter (SCP-4's open item, §4.10 item 16) |
   | `frontend/src/draft/scp.ts` | `watchBot: false`; two decks each side |
   | `scp.infiltrate` on a run whose sentry fires against a 2-breaker rig | the oldest breaker is trashed; `infiltrate` takes no choice for it |

### Part A: what a person meets (with the legacy bot still seated)

### Step 1. Either faction, all ten decks

1. **Server** (`match.py:661-678`). The person's faction is the faction of `player_deck_id` (the Foundation when it names no SCP deck, as today). The bot's deck is `ai_deck_id` when it is a deck of the other faction, else, when no `ai_deck_id` is sent, the other faction's first deck. When both ids name decks of one faction, `/create` answers 400 with a `detail` in the person's words, for example "Pick the bot a Foundation deck: you play the Insurgency" (at most 12 words). No pick is replaced without a word. Bot against bot keeps its own draw.
2. **The seats** (`modes/scp.py`, `setup_game`, `:518-560`). The Foundation seat is the player whose recorded deck is a Foundation deck, not `pids[0]`; the docstring's "Faction by seat" (`:18-20`) follows. `setup_scp_game` sets the turn order, so the Foundation still moves first, and a bot Foundation plays its first turn before the person's first state (`:557-560` already does).
3. **The Draft page** (`draft/scp.ts`). The person's list holds the ten decks with `group: 'Foundation'` or `'Insurgency'` (Home renders them as `<optgroup>`s), labelled for the person's deck; the bot's list the same. Labels are the decks' names (`decks.py:286-311`). The initial picks stay Site-19 Containment and Black Queen Cell. The blurb loses "You play the Foundation." and the stale comment (`:3-6`) goes. `difficulties` stays `['medium', 'hard']` (shown as Regular and Hard).
4. **The rules sheet** (`rulesSheets/scp.md:3`, `:17`): what is true, in the sheet's own short sentences: either faction, the bot the other; a layer goes where you play it; you choose your rezzes.
5. **Tests.** Server (`tests/test_scp_server_seats.py`, new): **regression test** (`scp.play.md` break 4): a person who picks an Insurgency deck sits in seat 1 as the Insurgency with that deck, the bot as the Foundation with its pick, and the bot's first turn is played before the person's first state; a pick of two Foundation decks is refused 400 with the reason and no session is left; Rematch's `match_config` replays the same faction. Client (`frontend/src/draft/scp.test.tsx`, new): both lists hold ten options in two groups; picking an Insurgency deck for the person and a Foundation deck for the bot sends both ids; a refused create shows the server's `detail` on the Draft page. `draft.test.tsx`'s "SCP decks" test (`:208-230`) flips: it is not your file (§4.2, "Tests a deliberate change flips"); name its id and its new expectation in the report.

### Step 2. A person's break

1. `modes/scp.py`: `_person_decides` (`:76-78`) counts a break as the person's; `_legal` (`:173`) offers it; `_answer` (`:206-209`) answers only a bot's; the docstring's "one exception" sentence (`:10-12`) goes.
2. Client: `promptOf` (`SCPGameView.tsx:32-43`) gives "Break <layer>?" at a break (the layer is the opponent's: look in `opponent`'s cells and centrals for `run.layer`), and the prompt offers (`:161`) include `break`. The run's layer is lit as for a rez. The labels are the server's (`scp_actions.py:217-218`).
3. Check the Insurgency person's board end to end with vitest frames built from a server state (a step-1 session's `get_client_state(<person>)`): the main decision shows Run controls on the Foundation's cells and centrals from the `infiltrate:*` offers and plays breakers from hand; the banner reads the person's turn; at the break stop the prompt and its two buttons show and send their offers. A frame that fails is fixed in the SCP frontend files.
4. **Tests.** Server: **regression test**: a person Insurgency whose run meets a rezzed layer it can afford is asked `break`/`decline`; "Let it fire" lets the subroutine fire; the stand-in no longer answers. It fails at the cut. Client: the break frame above.

### Step 3. Refusals in the board's words

`scp_actions.py:151`, `:169`, `:181` say "Not enough Funding" for the Foundation and "Not enough Cells" for the Insurgency (`money`, `:142`, already names the resource). `scp.py:541`, `:650`, `:677` say the same through the record's faction. `tests/test_scp_server_client.py:313` and the tooltip cases of `frontend/src/pages/SCPGameView.test.tsx` (`:246-271`) assert the old words: update them and name each. **Regression test** (`tests/test_scp_refusals.py` or a new SCP file): at 0 Funding a Foundation's disabled Advance and a refused `SCP_ADVANCE` request both read "Not enough Funding"; at 0 Cells an Insurgency's cost-1 play reads "Not enough Cells". No reason anywhere in `src/engine/scp*.py` says "credits" to a player (proof 7's grep).

### Step 4. The no-viewer payload

`client_fields` (`:635-780`) with `viewer_id` `None`: the seats keep their order (the Foundation as `me`, so `SCPBoard`'s read-only drawing is unchanged in shape), the board is `public_board(game_state, None)` (every face-down card `[FACE-DOWN]`), both `hand` are `None` with their counts kept, assets are redacted by `card_hidden_from(..., None)`, and `foundation_reachable` is `None`. A real viewer's payload does not change. **Regression test** (`tests/test_scp_server_client.py`): a no-viewer state of a seeded match, as `model_dump_json()`, names no card in either hand and no face-down card of either seat, and has no `foundation_reachable`; `GET /api/match/<id>/state` without `player_id` and the last replay frame give the same. It fails at the cut.

### Step 5. Flavor off the two cards' rules text

1. Honeypot Cell's text becomes its rules: "TRAP. On access, deal 3 damage." (the trap's mechanics are SCP-10's). Black Lodge Cell's: "Identity. Begin with 1 extra Cell; your mill effects trash +1 card each." Each removed clause moves to the card's `flavor` (an attribute set on the definition in the card file, as Cats' `with_effects` sets it, `cats_core.py:235-238`; `make_anomaly` and `make_identity` are not changed).
2. `_card_dto` (`:659-686`) and the anomaly and identity details send `flavor` where the card is visible; `cardFace` and `inspectorCard` (`SCPParts.tsx:133`, `:201-222`) carry it to the Inspector. Flavor is never in the DOM at rest (§3.2 rule 4).
3. **Tests.** Server: **regression test**: Honeypot Cell's and Black Lodge Cell's rules text hold no flavor, and the payload sends each card's `flavor` apart (it fails at the cut). Client: right-clicking Honeypot Cell's face opens the Inspector with its flavor; the corpus word gate (`checkAtRest`) still passes with `flavors` holding both strings.

### Step 6. `/bot-game` through the SCP mode, and Watch

1. `run_bot_game` (`bot_game.py:552`) runs SCP through `session.mode_adapter.run_game_loop` with Clankers and Cats, and `"scp"` leaves the generic tuple (`:569`). The SCP branch (`:333-347`) records each seat's deck by faction: seat 0 the Foundation deck of the two picks, seat 1 the Insurgency's; two picks of one faction are refused as in step 1.
2. `run_game_loop` (`modes/scp.py:563-581`) in bot-against-bot waits `session.spectator_delay_ms` before each bot action (`modes/cats.py:457-458` and `modes/clankers.py:214-215` do), so a watcher can follow; a person's match keeps `BOT_ACTION_PAUSE_S`.
3. `draft/scp.ts`: `watchBot: true`.
4. The lobby: a running SCP bot game is a row of `/api/bot-game/list?status=running`, drawn by `rowFromStatus` (`WatchLive.tsx:94-114`) with SCP's code and name and a `/spectate/<id>` link. Check it with a vitest of `WatchLive` given an SCP row; edit `WatchLive.tsx` only if it draws the row wrong (the deck blurb from `_format_deck_blurb` included).
5. **Tests.** Server (`tests/test_scp_bot_game.py`, new): **regression test** (§4.10 item 16, the row's proof): a seeded `/bot-game` SCP match plays to its end or its turn cap through `run_game_loop`, never through `SCPTurnManager.run_turn` (a spy), each rez is asked of the Foundation seat's own bot, each end-of-turn discard of the discarding seat's bot, and replay frames are recorded. It fails at the cut. Client: Draft's SCP shows "Watch Bot vs Bot" and its click starts `mode: 'scp'`.

### Step 7. `scp.infiltrate` asks for the trashed breaker

`infiltrate` (`scp.py:985-1013`) takes `neutralize_policy(foundation_rec, breaker_ids) -> id` beside its rez and break policies and asks it at a sentry's stop (`:1010`); with none it keeps the oldest, and the docstring says so and that served play answers every stop through `scp_actions`. Its callers after this unit are `tests/ai/scp/puzzle_setup.py:377` and tests (PLAN §4.14 row: "it goes with the legacy bot, or asks the seat if another caller is left"). Test: a policy that picks the newest breaker gets it trashed.

### Part B: the bot and the bar

### Step 8. Re-measure at the cut

CORE-4 changed the fork's cost and CORE-5 the planner's merge and re-plan cap, so SCP-7's costs and `BUDGETS` (`bot.py:59-64`, its docstring `:19-40`) are out of date.

1. On this Mac at `nice -n 19`: the fork, `fork_world`, `PORT.apply`, `PORT.legal`, `state_digest` with facts, each faction's evaluation and threat, each seat's redeal, per call (median of 7, turns 4, 8 and 12 of three seeded games of different pairings), and one Hard plan per faction under `cProfile`, as SCP-7's "SCP's costs" table has them.
2. A whole Hard turn and every other Hard decision, per faction, read on the reference machine through CORE-4's meter (its calibration module; §4.2): a scratch wrapper around `bench._play_one` that sums one seat's calls within a turn, `hard` against `random` and `hard-foundation`/`hard-insurgency` against `legacy`, on tuning seeds (run seeds 101-110), at least 300 Hard turns per faction, about 20 CPU-minutes on this Mac, one process.
3. Set `BUDGETS` so each faction's whole Hard turn reads at most 2.5 s at p95 on the reference machine (a margin under §1.4's 3 s: the suite box reads SCP's forks up to a third lower than the Mac, `LANDING.md` §2), any other Hard decision under 1 s, and Regular is the same bot with a smaller budget. With CORE-5's cap a turn's re-plans share twice a plan's copies, so the budget may rise from SCP-7's. Write in `bot.py`'s docstring how each number was set.

### Step 9. `TrapGuard`, on CORE-5's planner

SCP-7 added `src/ai/scp/plans.TrapGuard` for the merge CORE-5 fixed (SCP-7's report, "`plans.py`, one rule"). Remove it from `Bot.decide` (`bot.py:247-251`) on a scratch branch and measure: the 18 positions at Hard over bot seeds 0 to 4 (`tests/ai/scp/test_bot_puzzles.py`; the trap twins `scp-trap-bare-cell-one-card` and `-real` must pass), and `hard-insurgency` against `legacy` with and without it over the same 48 pairs of run seeds 101-110. Delete `plans.py` and `tests/ai/scp/test_plans.py` if the positions pass without it and the paired difference's 95% interval is not wholly below 0; keep it otherwise. Report both runs either way (subtract before you add: the guard stays only on evidence).

### Step 10. The Foundation's caution

SCP-7's step 7, not done (`wave-5/reports/SCP-7.md`, "Step 7"): 58 of 200 bar games at the 66-turn cap, all the new Foundation's; against random-legal on tuning seeds the new Foundation won 14 of 20 (4 caps, 2 collapse losses), which fails criterion 3a. SCP-7's trace: a Site-19 Command Foundation took four Gains a turn from turn 21 to 65, held six anomalies and 275 Funding, and never staged, since its threat frees any stage a rig with Cells to spare can break. SCP-7 tried one candidate (the threat scaled by 0.35) and kept nothing.

1. Reproduce on run seed 101 with your step-8 budgets, then trace two capped games and one random-legal game the Foundation does not win.
2. Change the evaluation or the threat on that evidence, in `src/ai/scp/*` only (the pool is SCP-10's). Candidates SCP-7 named: a threat that does not let the Insurgency's reply see the face-down cards; a reply bounded by the Insurgency's actions per turn, so several stages are not all freed at once; a plan for a rig the Foundation cannot out-wall. A feature that reads the ladder's turn cap is not a fix: the cap is the harness's, not the game's.
3. Decide on run seeds 101-110 only, at least 48 pairs per candidate, the same pairs for each, against `legacy` and against `random`. Report each candidate's caps, causes and shares.
4. The 9 Foundation positions still pass at Hard over bot seeds 0 to 4.

### Step 11. Freeze

Commit `src/ai/scp/*` as it will be measured and name the commit. Every bar run below plays that commit; a later change to `src/ai/scp/*` replays every run. Write in the report, before the first run, the run seeds each criterion will read (below).

### Step 12. The bar, per faction

Read per faction (§4.9 item 16), on the suite box through a copy of `<scratch>/hd/remote_suite.sh` with its run line changed, at most two shard processes at once at the box's low priority (§4.13). Seeds: tuning 101-110 only; the bar reads run seed 1 and then 111, 112, … in order, never a tuning seed.

| Criterion | Run | Passes when |
|---|---|---|
| 1, Foundation | `python3 scripts/ladder.py run --game scp --a hard-foundation --b legacy --pairs 200 --run-seed 1 --out <run>/f_legacy.json` | `ladder.py bar --vs-legacy f_legacy.json`: share ≥ 0.60, lower bound ≥ 0.55 (extension to 400 pairs only as §1.10 says, declared first) |
| 1, Insurgency, on its discordant deals (§1.10) | `--a hard-insurgency --b legacy --pairs 200`, run seed 1, then 111, 112, … until at least 100 discordant deals | of the discordant deals, the new Insurgency wins ≥ 0.60; the 95% bootstrap interval of the per-deal paired difference (new Insurgency's score − legacy's, over every deal played) is not wholly below 0 |
| 2 | the deck tables of both criterion-1 runs (every Insurgency run seed) | no deck flagged by Holm at 5% |
| 3a, pooled (§1.10) | `--a hard --b random --pairs 200` on run seeds 1, 111, 112, 113, 114 (1,000 pairs) | each faction's own games: win share ≥ 0.95 over its 1,000 games, with its interval reported |
| 3b | `--a hard --b regular --pairs 200 --run-seed 1` | share ≥ 0.55, lower bound > 0.50; each faction's games reported apart; may stay open (§4.13 row SCP-7) |
| 4 | `tests/ai/scp/test_bot_puzzles.py`, Hard over bot seeds 0 to 4, Regular at seed 0 | every blunder position, at least 12 of the 13 play-well positions, the twin rule, `scp-drlight-hq-lock` |
| 5 | every run; step 8's reader at the frozen commit | zero errors; each faction's whole Hard turn under 3 s and any other Hard decision under 1 s at p95, on the reference machine through the meter; the box's readings reported beside them |

- **The discordant reading.** In a `hard-insurgency` against `legacy` pair, both games play one deal (`bench._play_one`: one `seed` per pair) against legacy hard's Foundation in seat 0: game 0 seats legacy hard's Insurgency, game 1 the new one (`_new`, `registry.py:78-85`, gives legacy hard to the Foundation deck). A deal is discordant when exactly one of the two Insurgencies wins (a record's `winner` is the seat; a draw is not a win). Write the reader as a scratch script that reads the run JSONs and uses `bench.bootstrap`; prove it on two planted files (every discordant deal won by the new seat reads 1.0; swapped, 0.0) and check from each record's `bots` which game is the new seat's. How many discordant deals 200 pairs give is a guess (about 40, from legacy's 0.860 and SCP-7's 20 of 20 against random); count after run seed 1 and plan the rest.
- **Shards.** SCP-7's shard tools were lost with the scratch folder. A scratch wrapper plays pairs `[lo, hi)` with `bench._play_one`; a scratch merger rebuilds `run`'s JSON with bench's own `bootstrap`, `deck_table`, `_fire`, `_balance` and `POINTS`. Prove the merger once: on 4 pairs its JSON without `timing` equals `bench.run`'s.
- **Cost, a guess.** At `fe7ccf779` on the box a game with one new Hard seat took about 14-19 CPU-s and `hard` against `random` about 8 (SCP-7's report): about 2 CPU-hours for criterion 1's Foundation run, 6-10 for the Insurgency's seeds, 4.5 for 3a, about 4 for 3b, 2 for the floor. Time the first 4 pairs of the first run, then plan the rest.
- **Also reported, not gated:** the self-play floor, `--a regular --b regular --pairs 200 --run-seed 1`, its interval's width against the binomial 4.9 points; the Hard-against-Hard deal of §4.8 (seed 1014, SCP-7's step 10) at the frozen commit.
- **When the bar is not met:** report each run's share and interval, the per-deck tables, causes by faction, caps and timings. Never a lowered bar, a cut run, a changed position or a reused tuning seed. Then stop after Part A's steps and step 17's report: Part C is not done (§4.13: the swap goes ahead on criteria 1, 2, 3a, 4 and 5; 3b may stay open).

### Part C: the swap (only once Part B meets the bar)

### Step 13. The server seats the new bot (`modes/scp.py`)

1. **The bots.** One `src.ai.scp.bot.Bot(seat, tier, rng, clock=...)` per bot seat, kept on the session (for example `session._scp_bots`), never on the game or its turn manager. `tier`: `hard` for `hard`, `regular` for `medium` and `easy` (`_difficulty`, `:87-92`; an Ultra SCP request is refused at `/create` since SRV-2). `rng`: one draw from the game's RNG after the deal, per seat in seat order (`modes/cats.py:417` draws the Cats core's seed the same way), so a seeded match replays. `clock`: `Bot` gains an optional `clock` it passes to `PlannerBot` (`planner.py:332-333`), so the server's plans stop at `Budget.wall_ceiling_s`; the ladder never passes one.
2. **Each decision of a bot seat** goes through the port: `PORT.decision`, `bot.decide(game, decision, PORT)`, `PORT.apply` (a refusal raises, as `_answer_until_a_person_decides` does at `:231-232`). That covers the bot's main actions, its rez, break, sentry choice and discards: `_answer` and `_bot_actions` call it, and `seat_bots`, `_bot_breaks`, `MAX_BOT_ACTIONS` and the legacy `act`/`rez_policy`/`discard`/`neutralize` calls go.
3. **Off the event loop.** `decide` runs in a worker thread (`asyncio.to_thread`) on a copy of the game made on the loop (`src.ai.core.fork.fork`, one copy per decision), so nothing the loop does while it thinks (a `/state` read, a concede) races with it; the chosen action is applied to the live game on the loop, after checking the decision is still that bot's and the match goes on. Action ids survive the copy (SCP's ids are the objects' ids). `_answer_until_a_person_decides` becomes a coroutine and every caller awaits it.
4. **The stopgap goes.** The dated SCP-5 block `:236-246` (`_PersonDecides`, `_persons_rez`) and its `except` at `:314-319`: a port bot's run goes one decision at a time, so a person's rez inside it is a decision of the person's, which the turn task waits on (`_wait_for_person`, `:259-272`, stays).
5. **The pause.** `_pause` waits what is left of `BOT_ACTION_PAUSE_S` after the decision's own time, and in bot-against-bot `spectator_delay_ms` (step 6).
6. **Tests.** **Regression test**: while a planted bot that sleeps 0.5 s in `decide` thinks, a `get_client_state` of the same match and a request of another session answer in under 0.1 s (at the cut the legacy `act` runs on the loop, so the same plant blocks both). A served Hard seat answers from its own view: a change to a card hidden from it (the person's hand) does not change its action (CATS-10's test, on SCP). A seeded person's match at Regular and at Hard, for each faction the person plays, ends through the server with no refused offer and no error (proof 6). `tests/test_scp_server_turns.py` and `tests/test_scp_server_client.py` follow the new seats; each changed body is named.

### Step 14. Delete the legacy bot and move its callers

1. Delete `src/ai/scp_adapter.py` and `scripts/play/scp_tournament.py`.
2. `src/ai/scp/registry.py`: `BOTS` keeps `random`, `regular`, `hard`; `_legacy`, `LEGACY_ACTS_PER_TURN`, the mixed rungs, the legacy half of `build_match` and `_Driver`'s legacy seams go; the docstring (`:1-44`) says what is true, `CAPS` (`turns` 66, `decisions` 572) with how they were measured.
3. `src/engine/scp_turn.py`: `ai_players`, `scp_ai_handler`, `set_ai_handler`, `set_ai_player`, `_is_ai_player` and `run_turn`'s handler call go (`:20-40`); `run_turn` begins and finishes a turn, or goes if nothing calls it (grep first).
4. Tests. Each test that tests the legacy bot itself goes with it, by id (the whole of `tests/test_scp_bot_seams.py` and `tests/test_scp_balance.py`, whose band SCP-10 measures again with the new bots; `tests/test_scp.py`'s smart-rez, smart-break and easy/medium/hard Insurgency tests, `:255-343`, `:474-537`; `tests/test_scp_cards.py:483`'s bluff test; `tests/ai/scp/test_bot.py:65`'s parity assertion). Each test that only drives a game with it keeps its id and its claim on a bot that remains (`random` or the new bot): `tests/test_scp_selfplay.py`, `tests/test_scp_actions.py:23`, `:638-643` (and its docstrings `:3`, `:40`), `tests/test_scp.py:584-602`, `tests/test_scp_server_turns.py`, `tests/play/test_walk_scp.py:17`, `:242-253` (the planted fault moves to `Bot.decide`), `tests/ai/scp/test_registry.py`. List every deleted and changed id with its reason; keep the SCP files' time near the cut's (measure it).
5. `tests/ai/core/test_bench.py`: each test keeps its id and its claim (replay under two hash seeds, the same run twice, the clock that jumps, criterion 1 failing a planted weak "new-hard", the ladder's inversion, Holm on a mirror and on a planted idle deck, the balance shape) on rungs that remain: SCP's `random`, the Duel fixture's rungs (`tests/ai/core/duel.py:338-342`), or `(label, factory)` pairs the test builds (`bench._bot` takes them, `bench.py:186-191`). Name each changed body; `test_bench.py`'s time at most the cut's.
6. `.claude/commands/new-set.md`: `:302` says `/card-fire-debug` supports Pokémon, and that for SCP the ladder's fire census (`scripts/ladder.py run` prints the cards never played) is the gate; `:325`'s SCP row names `python3 scripts/ladder.py run --game scp --a hard --b hard --pairs <n> --out <file>` (the balance mode) and says which fields of the extended contract it writes (`set_summary`, `matchup`, `card_scores`, and the fire census; not `ai_action_counts` or `mechanic_triggers`). Delete line 5 of `tests/fixtures/tool_paths_baseline.txt`; `tests/test_tool_paths.py` passes.

### Step 15. The docs lines

`ARCHITECTURE.md:101`: the rez/break sentence says what is true: the engine's `infiltrate` keeps greedy defaults and asks policies; served play answers each rez, break and sentry choice through `scp_actions`, a bot seat through its bot, a person's seat by request. `:103`: the AI is `src/ai/scp/bot.py` (the planner, the deck belief, both factions), and a spectator or replay frame gets the public view. `src/ai/scp/registry.py`'s and `modes/scp.py`'s docstrings say the same.

### Step 16. The walk, the corpus, the recordings

1. `tests/play/test_walk_scp.py`: seeds 0-5 keep a Foundation person; new seeds play an Insurgency person with each Insurgency deck. `settle` waits on the new turn task as it does today. Choose `CORPUS_SEEDS` so the corpus holds each faction's win, a Foundation person's rez prompt, an Insurgency person's break prompt and a discard; name which seed holds which frame. Walk to scratch (`--out`), never `--write`. If the file passes five minutes on the box, mark the slow walks `slow` (§4.2).
2. `frontend/src/test/corpus/scp.test.tsx` passes on your scratch walk (`SCP_CORPUS=<scratch>/hd/w6/SCP-8/corpus.head`, as SCP-5 ran it), word gate included, with the break frame added.
3. The recorder patch, against `tests/server/snapshot_recorder.py` at the cut (HS-8 holds the file; the integration applies yours over HS-8's): for `scp`, `_new_session` sends an Insurgency deck as the person's and a Foundation deck as the bot's; `_scp_candidates` at the person's main decision sends each hand card's first offered play, the first offered run, then End Turn, and at any other decision its first enabled offer (a break among them). Prove it on a scratch copy: the recording ends, and every difference against `scp.cut.json` is named with its cause.

## Open items the planner gave this unit

Reproduce each first (step 0).

| Item | Found by | Step |
|---|---|---|
| §4.14 item 10: refusals say "Insufficient credits"; a spectator's payload carries the Foundation's hand | SCP-5 | 3, 4 |
| §4.14 item 19: criterion 1 for the Insurgency, read on its discordant deals | SCP-7, the coordinator | 12 |
| §4.14 item 20: criteria 3a, 3b and the Regular floor not run | SCP-7 | 12 |
| §4.14 item 21: criterion 5 read in wall time on the box (3.24 s); the Foundation's caution | SCP-7, the closing | 8, 10, 12 |
| §4.14 item 44: Honeypot Cell's and the Black Lodge Cell's flavor in rules text | SCP-5 | 5 |
| §4.10 item 16: `/bot-game` plays SCP through the generic `run_turn` | SCP-4 | 6 |
| §4.11: a sentry inside a legacy run trashes the oldest breaker (`scp.py:1010`) | SCP-6, SCP-5, SCP-7 | 7, 14 |
| the row: `TrapGuard` stays only if it still wins on CORE-5's planner | SCP-7 | 9 |
| the row: `new-set.md:302`'s `/card-fire-debug` claim; the baseline line | INTEGRATION (wave 1), T2 | 14 |
| the row: `ARCHITECTURE.md:101` (SCP-5 gave its words) | SCP-5 | 15 |

## Proofs

Run the Python ones from your worktree root with `PYTHONPATH=.`, the client ones from `frontend/` with your scratch `cacheDir` config and `--minWorkers=1 --maxWorkers=2`. Give each command and the last lines of its output.

1. **Each regression test fails at the cut and passes at your head.** Reverse only that step's source change (`git diff <cut>..HEAD -- <files> | git apply -R`), run the test, restore with `git checkout -- <files>`. Both runs for: the Insurgency seat (step 1), the person's break (2), the refusal words (3), the no-viewer payload (4), the two cards' flavor (5), `/bot-game` through the mode (6), the event loop while a bot thinks (13).
2. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_scp*.py tests/ai/scp tests/ai/core tests/play tests/server tests/test_tool_paths.py tests/test_doc_paths.py` passes, but for the ids changed on purpose (Recordings).
3. **The client.** `npx vitest run src/pages/SCPGameView.test.tsx src/test/corpus/scp.test.tsx src/draft src/pages/WatchLive.test.tsx src/components/draft` passes but for `draft.test.tsx`'s named SCP test; the whole client suite once at the end; `npx tsc --noEmit` exits 0; `npm run build -- --config <scratch vite config> --outDir <scratch>/dist --emptyOutDir` exits 0; `hd-bots/frontend/node_modules/.vite` keeps its mtimes.
4. **The bar.** Step 12's table filled in, with each command, share and interval, the discordant count and reading, per-deck tables, causes by faction, caps, timings on the reference machine and on the box with their loads, and `ladder.py bar` for the Foundation's run.
5. **Positions.** `python3 -m pytest -q -p no:cacheprovider tests/ai/scp/test_bot_puzzles.py -rA` at the frozen commit; Hard over bot seeds 0 to 4 in the report.
6. **End to end through the server, each tier.** A seeded person's match per faction at Regular and at Hard, through `create_match`, `/start`, every offered request and the bot's turn task, to its end, with no refused offer, no error and no thread left running (a scratch script or a test; name which).
7. **No caller is left** (after Part C). Each prints nothing; at the cut each prints exactly the lines this unit removes or rewords (§4.2, "Proof greps"):
   - `git grep -n -e scp_adapter -e SCPAIAdapter -e scp_tournament -e foundation_rez_policy -e insurgency_break_policy -- src scripts tests .claude .codex frontend/src prompts ARCHITECTURE.md README.md` (at the cut: 90 lines in 18 files, every one yours);
   - `git grep -n -e _PersonDecides -e _persons_rez -e _bot_breaks -e seat_bots -- src tests`;
   - `git grep -n -e scp_ai_handler -e set_ai_player -- src/engine/scp_turn.py src/server/modes/scp.py src/ai/scp src/ai/scp_adapter.py scripts/play/scp_tournament.py 'tests/test_scp*.py' tests/ai/scp` (at the cut: `scp_turn.py:21`, `:24`, `:26`, `:35`, `:36`; `modes/scp.py:68`, `:552`; `src/ai/scp/registry.py:140`, `:141`, `:165`; `scripts/play/scp_tournament.py:52-53`; `tests/test_scp.py:597-598`, `tests/test_scp_actions.py:639-640`, `tests/test_scp_selfplay.py:39-40`; the checker ran it at `910384974`). Every other game's turn manager has its own `set_ai_player`, so the grep names SCP's files only; it leaves out `src/engine/pending_choice_helpers.py:39` and `tests/test_modal_modespec.py:296`, not yours;
   - `git grep -n "Insufficient credits" -- src tests frontend/src`;
   - `git grep -n "supports Pokemon and SCP" -- .claude`;
   - if step 9 deleted it: `git grep -n TrapGuard -- src tests`.
8. **The server imports.** `python3 -c "import src.server.main"` exits 0.
9. **Lint.** `ruff check --select F --output-format concise` on each edited and new Python file shows no finding step 0's counts did not.
10. **suite_diff** (§2.1), against the base files for your cut (rules below). The allowed differences: your new ids, all passed; the ids you deleted and changed, each named; the ids changed on purpose (Recordings); `draft.test.tsx`'s SCP test is a client test and outside it. A differing id that changes between runs of one commit is flaky: rerun it twice at the cut and twice at your head.

## What must not change, and the recording rule

- The rules and the engine but the lines named; `scp_actions`'s API; the cards but the two texts.
- A Foundation person's game as SCP-5 built it: placement, Activate, rez, sentry choice, discard prompts, the log, the end screen.
- What a seat's own viewer is sent, but the new `flavor` and the break offers.
- `src/ai/core/*`; every other mode's recording; `CORE-4`'s and `CORE-5`'s tests.
- `state_digest(g) == state_digest(g, {})` and every SCP fork and redeal test (`tests/ai/scp/test_fork.py`, `test_redeal.py`, `tests/test_scp_actions.py::test_fork_is_independent_and_cheap`), read through `tests/time_bounds.py` with no waiver.
- **Recordings** (§4.2). This unit changes how SCP plays (the new bot seated, the person's faction, the break offers) and what it sends (no-viewer redaction, `flavor`), so SCP's client-state recording and its corpus change on purpose. Record and walk to scratch, check that every difference is an intended one, name each with its cause, and list `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[scp]` and each `tests/play/test_walk_scp.py::test_the_committed_corpus_is_a_fresh_walk[<seed>]` (and the folder test, if `CORPUS_SEEDS` changes) as changed on purpose. Commit no recording and no corpus; the wave's integration applies your recorder patch, re-records SCP and walks the corpus with `--write`. No other mode's recording may move.

## Rules every wave-6 unit follows

- **Base.** A late unit: `hd-w6-all` at the commit the coordinator cuts you from, once CORE-4 and CORE-5 have merged there; the report names it. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <files>` only to restore files after a base run. Never work in the coordinator's checkout (`hd-bots`): two servers run from it.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. Profiles and runs under 10 CPU-minutes run here at `nice -n 19`, one at a time (step 8's timing reader is the one longer run here, since a bound SCP comes near is read on the reference machine, §4.2); the bar runs go to the suite box (step 12). Vite and vitest run with your own `cacheDir`. A live session in a test is closed in the test. Start no server and no long-lived process. Never stop a process by pattern. A time bound is read through `tests/time_bounds.py` or CORE-4's meter.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code.
- **Deleting a name.** First grep for it in the HEAD tree: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion; report it.
- **suite_diff on one machine.** The run's prompt names the base files for your cut (the wave's base run is `<scratch>/hd/base6/base.xml` and `base_direct.txt`, at `910384974` on the Linux suite box, pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`; for a late unit the coordinator names the run of `hd-w6-all` at the cut, or tells you to diff against base6 and name the merged early units' differences from their reports). Make your head's files after your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <scratch>/hd/w6/SCP-8 after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run. A full `ci_quick.sh` run is not a proof while the base fails (§4.2). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine (`tests/test_doc_paths.py` fails on one under `docs/draft-door`; write `<scratch>/...`). Scratch files, XML, JSON runs, profiles and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- The cut's commit, and your commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output; the cut's run beside your head's for every regression test.
- Step 0's probe table, filled in again at your head.
- As built:
  - the faction pick: the server's rule, the refusal's words, the Draft lists;
  - the person's break: the offers, the prompt, the frames checked;
  - the no-viewer payload: what it sends, per field;
  - the two cards' rules text and flavor;
  - `/bot-game`'s path, the pacing, and the lobby check;
  - `infiltrate`'s new policy;
  - step 8's cost table and turn timings (both machines, both factions), and `BUDGETS` with how each number was set;
  - `TrapGuard`: kept or deleted, with step 9's runs;
  - step 10's candidates with their tuning-seed numbers, and what was kept;
  - the server's seats: where the bots live, the tier map, the bot seed, the clock, how a decision runs off the loop, the pause;
  - the registry's rungs and `CAPS`.
- The bar: step 12's table filled in, each faction's verdict per criterion, the seeds declared before the runs, the discordant reader and its planted check, the floor run, the §4.8 deal; or, if the bar is not met, the measurement and the Part C steps not done.
- The walk seeds and corpus frames, the recorder patch as a unified diff with its scratch run, and every recording and corpus difference with its cause.
- Every test id added, deleted, changed in body or replaced, with the reason; `draft.test.tsx`'s SCP test id with its new expectation, for the integration (§4.2).
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include: `pending_choice_helpers.py:39`'s `scp_ai_handler` name; `docs/design/scp_rules.md:293`, `:392` naming the deleted tournament script (SCP-9); any planner, bench or meter change the bots needed (CORE, PLAN §4.3); the pool's part of the Foundation's caution (SCP-10).
