# DEP-9 report: the Depths board on the kit, a log of both seats, an end screen that names the cause, and Depths' first walk and corpus

Base `876b2401914e0e6478f44cd9dac55ba9a194e253` (its code equals `hd-bots` at `ce560a848`). Branch `hd-w5/DEP-9`. Code head `91e70ff97`; the commit after it adds this report only.

## What a person sees now

- One banner above the board says whose turn it is in the game's words: "Your turn · Maneuver", "Your turn · Regroup", "AI Opponent's turn", or the decision owed: "Detect?", "Intercept?", "Discard 2", "Pick a target", "Pick a host", "Pick a band", "Choose X". `PRECOMBAT_MAIN` is gone from the screen; the end-turn button reads "End turn".
- The log holds both seats' lines, made from the engine's events. During the bot's turn its lines step in one at a time (the kit's 400 ms), and each lights the cards it names. The person's own seat reads "You" and "your".
- A refused move shows the engine's reason beside the hand. A Vessel with Defender is no longer offered a target (the walk found it: the engine refused every such attack).
- At most 80 words on any corpus board at rest, 24 outside the faces, 5 on a face (before: up to 277, all outside the faces). The hand and End turn sit inside the first screen at 1024×768 and 1440×900.
- Priming or dragging a hand Vessel shows each band's price; a band the person cannot pay is marked with the shortfall. A card with X asks for it.
- The game ends on the kit's end screen: "You lose · AI Opponent sank your Flagship", "You win · AI Opponent drew from an empty deck", both hulls, the turn, Rematch and Back to Draft.

## Commits, in order

| Commit | Step | What |
|---|---|---|
| `f6fdd962b` | 1 | The log from events for both seats; `depths_end`, `band_costs`, the cast dict's `"x"`; `_log_line` and `_play_line` deleted |
| `74f6e1bd7` | 3 | The board on the kit: banner, log, refusal, faces, band prices, X stepper, detection panel, end screen; the last `canIntercept` senders and the prop deleted |
| `06507e8d4` | 4, 3 | The walk; a Defender Vessel is offered no target (a break the walk found); whole names on tiles; the corpus vitest |
| `248955e8c` | 4 | Depths' first corpus; card sets sorted and graveyards serialized by the Depths serializer, so one seed gives one state in any process |
| `91e70ff97` | 1 | A test of each log template on the engine's own events; a drain reads "lost 1S to …" |
| (next) | — | this report |

## Files changed (base to code head, added / removed)

| File | + | − |
|---|---|---|
| `src/server/modes/depths_mode.py` | 448 | 62 |
| `tests/test_depths_log_lines.py` (new) | 322 | 0 |
| `tests/test_depths_client_play.py` | 121 | 7 |
| `tests/play/test_walk_depths.py` (new) | 298 | 0 |
| `tests/fixtures/corpus/depths/seed-20.json.gz`, `seed-35.json.gz`, `seed-40.json.gz` (new) | binary | |
| `frontend/src/games/depths.tsx` | 755 | 504 |
| `frontend/src/games/depths.test.tsx` | 302 | 6 |
| `frontend/src/hooks/useDepthsGame.ts` | 74 | 88 |
| `frontend/src/pages/DepthsGameView.tsx` | 102 | 53 |
| `frontend/src/pages/DepthsGameView.test.tsx` | 136 | 3 |
| `frontend/src/test/corpus/depths.test.tsx` (new) | 91 | 0 |
| `frontend/src/pages/ReplayView.tsx` | 0 | 1 |
| `frontend/src/components/spectator/SpectatorGameBody.tsx` | 0 | 1 |

## Step 0 and the open items, at the base

Step 0 at the base: `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_depths*.py tests/ai/depths tests/cards/depths tests/server/test_client_state_snapshots.py tests/play` → `1122 passed in 72.54s`; `snapshot_recorder depths --out` equals the committed fixture (`a == b: True`); vitest `depths.test.tsx` and `DepthsGameView.test.tsx` → `Tests 30 passed (30)`; `tsc --noEmit` exit 0; `ruff check --select F` on `depths_mode.py` → `All checks passed!` (0). The mtimes of `hd-bots/frontend/node_modules/.vite` were listed (47 lines).

- **The bot's turn writes no line.** A scratch script played seed 7 through the session (the person deploys what it can and ends the turn), 14 turns: `lines by seat: {'Human': 16}`, all of them "Human deployed …", "Human ended the turn.", "Human resolved detection."; the event log held `ATTACK_DECLARED: 10`, `DAMAGE: 10`, `OBJECT_DESTROYED: 7` with no line.
- **Item 64, no band price.** The same run's hand Vessel entry: `Type-VII Veteran {'play': 'deploy', 'default_band': 'PERISCOPE', 'target': None}`: no `band_costs`.
- **Item 96.** At the base no Depths walk exists (`tests/play/` holds SCP's only).
- **X.** At the base the cast dict is `{"action_type", "card_id", "targets"}` (`depths_mode.py:316-321`); the spy test below records it.
- **`canIntercept`.** `git grep -n canIntercept HEAD -- frontend/src` → `SpectatorGameBody.tsx:390`, `depths.test.tsx:158`, `:320`, `depths.tsx:680`, `ReplayView.tsx:326`.
- **Fire hint and faces.** On DEP-7's mid-game fixture the base board counts `total 152; outside 152` with no face marked (`faces ;`): "Click one of your vessels in the depth ladder to pick a firing platform.", "PRECOMBAT_MAIN", "ping +0S", "empty", each rules line, "Mine".
- **The layout at the base**, in Chromium (below).

## Proofs

Run from the worktree with `PYTHONPATH=.`; vitest with `<scratch>/vitest.dep9.config.ts` (spreads `frontend/vitest.config.ts`, sets `root` and `cacheDir`), `--minWorkers 1 --maxWorkers 2`.

### 1. Regression tests fail at the base and pass at the head

Each base run: `git diff 876b24019..HEAD -- <files> | git apply -R`, run, `git checkout -- <files>`, `git status --short` empty.

- Server (`src/server/modes/depths_mode.py` reversed), `pytest tests/test_depths_log_lines.py tests/test_depths_client_play.py`:
  ```
  FAILED tests/test_depths_log_lines.py::test_every_line_fits_carries_an_icon_and_its_number_once_and_names_no_hand_card
  FAILED tests/test_depths_log_lines.py::test_the_bots_turn_is_logged_with_its_deploys_attacks_and_damage
  FAILED tests/test_depths_log_lines.py::test_each_kind_of_event_that_happened_has_its_lines
  FAILED tests/test_depths_log_lines.py::test_each_template_writes_its_line
  FAILED tests/test_depths_client_play.py::test_a_mine_is_laid_at_the_band_sent_or_its_own
  FAILED tests/test_depths_client_play.py::test_a_targeted_action_is_cast_with_its_target
  FAILED tests/test_depths_client_play.py::test_a_hand_vessel_carries_its_price_at_each_band
  FAILED tests/test_depths_client_play.py::test_the_end_names_the_winner_the_loser_and_the_cause[flagship_sunk|fleet_wiped|empty_deck|conceded]
  FAILED tests/test_depths_client_play.py::test_a_persons_x_reaches_the_turn_manager
  12 failed, 17 passed in 6.62s
  ```
  Sample reasons: `AssertionError: ['Human deployed U-Boat Wolf-cub.', 'Human ended the turn.', 'Human dived a vessel.', 'Human declared attackers.', …] assert 23 > 30`; the bot's lines `AssertionError: []`; `assert None == {'cause': 'flagship_sunk', …}`. Head: `29 passed in 6.28s`.
- Client (`depths.tsx`, `useDepthsGame.ts`, `DepthsGameView.tsx` reversed), `vitest run src/games/depths.test.tsx src/pages/DepthsGameView.test.tsx src/test/corpus/depths.test.tsx`: `Test Files 3 failed (3)`, `Tests 25 failed | 28 passed (53)`; the 25 are every DEP-9 test (banner 3, log 1, words 3, drop target 1, detection panel 1, band header 1, pill tooltips 1, view: refusal 2, X 2, end screen 6, Defender 1, corpus 3). Head: `Test Files 3 passed (3)`, `Tests 53 passed (53)`.

### 2. The Depths tests (step 0's command) at the head

At `248955e8c`: `2 failed, 1137 passed in 136.56s` (1122 + 17 new ids). The last code commit, `91e70ff97`, adds one test and changes one word of one template; `tests/test_depths_log_lines.py tests/test_depths_client_play.py` there: `29 passed in 6.28s`, and the suite run at that commit (proof 11) has every Depths id as here. The two: `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]` (the recording, changed on purpose) and `tests/test_depths_turn_server.py::test_a_refused_move_returns_the_engine_reason_and_logs_nothing` (a flip, named below). `tests/test_depths_event_log_unchanged.py` passes: the game plays as before.

### 3. The client

- `vitest run … src/games/depths.test.tsx src/pages/DepthsGameView.test.tsx src/test/corpus/depths.test.tsx src/pages/ReplayView.test.tsx src/pages/SpectatorView.test.tsx` → `Test Files 5 passed (5)`, `Tests 64 passed (64)`.
- The whole client suite with the same config → `Test Files 71 passed (71)`, `Tests 662 passed (662)`.
- `npx tsc --noEmit` → exit 0.
- `npm run build -- --config <scratch>/vite.dep9.config.ts --outDir <scratch>/dist --emptyOutDir` → `✓ built in 2.85s`, exit 0.
- `hd-bots/frontend/node_modules/.vite`: the listing before step 0 and after every run (`diff` empty): "vite mtimes identical".

### 4. The walk and the corpus

`python3 -m pytest -q -p no:cacheprovider tests/play/test_walk_depths.py`, twice, at `248955e8c`: `8 passed in 67.40s`, `8 passed in 67.73s`. At `91e70ff97` the suite box ran the file once more: its 8 ids passed (proof 11). Corpus seeds, sizes and endings under "The walk".

### 5. Words at rest

| Render | Before (base board) | After |
|---|---|---|
| DEP-7's mid-game fixture (your Maneuver, 2 Flagships, 3 + 2 Vessels, 5 hand cards, a log) | 152 total, 152 outside, no face marked | 50 total, 18 outside, faces 2 to 4 |
| Corpus seed 20, 62 main decisions | up to 263 total, 263 outside; 62 over budget | up to 75 total, 18 outside, a face 4; 0 over |
| Corpus seed 35, 82 main decisions | up to 277 total, 277 outside; 82 over budget | up to 80 total, 24 outside, a face 5; 0 over |
| Corpus seed 40, 19 main decisions | up to 231 total, 231 outside; 19 over budget | up to 60 total, 18 outside, a face 4; 0 over |

The corpus rows come from a scratch vitest (`<scratch>/words/count.test.tsx`) that renders the board in the worktree on every main decision of the committed corpus; "before" ran with the three client files reversed. The words outside the faces at the head, on the fixture: "AI Opponent T S Your turn Maneuver End turn Human T S SURFACE PERISCOPE MID DEEP CRUSH Log".

### 6. The layout, in Chromium

A scratch Vite harness (`<scratch>/harness/`) mounts the real `DepthsGameView` (its socket hook aliased to a stub) with a corpus state in the store, on a free port with its own `cacheDir`; `<scratch>/scripts/measure.py` (Playwright's Chromium) measures. The server was started by PID and stopped by that PID (65582). States: seed 35, the person's first Maneuver (turn 1, 2 Vessels, 5 cards) and its fullest main decision (turn 17, 10 Vessels, 5 cards).

| State, size | First hand card, top–bottom | End turn (x, y, w, h) | scrollWidth / clientWidth | Hand inside the first screen |
|---|---|---|---|---|
| first, 1024×768, before | 986–1142 | 887, 115, 125, 34 | 1024 / 1024 | no |
| first, 1024×768, after | 691–756 | 577, 67, 75, 26 | 1024 / 1024 | yes |
| first, 1440×900, before | 784–940 | 1303, 115, 125, 34 | 1440 / 1440 | no (cut at 900) |
| first, 1440×900, after | 823–888 | 785, 67, 75, 26 | 1440 / 1440 | yes |
| fullest, 1024×768, before | 1422–1578 | 887, 115, 125, 34 | 1024 / 1024 | no |
| fullest, 1024×768, after | 691–756 | 582, 73, 75, 26 | 1024 / 1024 | yes |
| fullest, 1440×900, before | 851–1007 | 1303, 115, 125, 34 | 1440 / 1440 | no |
| fullest, 1440×900, after | 823–888 | 790, 67, 75, 26 | 1440 / 1440 | yes |

After, the page is exactly the viewport (`scrollHeight` 768 and 900): the board fills the height under the header and the ladder scrolls inside it when it is full. No page error at either size. Screenshots: `<scratch>/shots/`.

### 7. Deletions have no caller

```
$ git grep -n canIntercept HEAD -- frontend/src
(exit 1)
$ git grep -n canIntercept HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md
(exit 1)
$ git grep -nw "_log_line\|_play_line" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md
(exit 1)
```

The brief's grep, `git grep -n "_log_line\|_play_line" -- src/server/modes/depths_mode.py`, prints two lines, both the base module's `fits_log_line` (the 8-word rule), which the templates use: `depths_mode.py:17` (its import) and `:269`. The cut words ("Surface (End)", "Detection Log", "No contact events", "Bridge Status", "Hostile Fleet", "ping +") appear in the HEAD tree only in `depths.test.tsx`'s list of words that must not render, `test_depths_turn_server.py:5`'s docstring and an unrelated comment in `harry_potter.py`.

### 8. The server imports

`python3 -c "import src.server.main"` → exit 0.

### 9. Lint

`ruff check --select F --output-format concise src/server/modes/depths_mode.py tests/test_depths_log_lines.py tests/play/test_walk_depths.py tests/test_depths_client_play.py` → `All checks passed!` (0, as at step 0).

### 10. `ci_quick`

`TMPDIR=<scratch>/tmp scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 depths` (the domain run; `--plan` showed no escalation) → exit 1: `1 failed, 1114 passed in 90.87s`, the one being the named flip `test_a_refused_move_returns_the_engine_reason_and_logs_nothing`. The script stops before its frontend step when pytest fails, so the client was run by proof 3's commands (the whole client suite and the build, both green). The full suite is proof 11.

### 11. suite_diff

At code head `91e70ff9724f707496599a1e155a48fce2a6cfa9` (`after.head`), on the Linux suite box like the base files, with the run's commands:

```
SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <worktree> <scratch>/hd/w5/DEP-9 after
python3 <scratch>/hd/base5/suite_diff.py <base5>/base.xml <DEP-9>/after.xml --deleted --direct <base5>/base_direct.txt <DEP-9>/after_direct.txt
```

The suite: `251 failed, 16709 passed, 216 skipped, 158 xfailed, 50 warnings in 873.65s` (base: `249 failed, 16693 passed, 216 skipped, 158 xfailed`). `suite_diff`: `17316 base ids, 17334 after, 20 differences` (exit 1, for these only):

- 18 `NEW … passed`, this unit's new ids (listed under "Tests added");
- `CHANGED tests.server.test_client_state_snapshots::test_client_state_matches_recording[depths]: passed -> failure`, the recording, changed on purpose;
- `CHANGED tests.test_depths_turn_server::test_a_refused_move_returns_the_engine_reason_and_logs_nothing: passed -> failure`, the flip named below.

The direct-run files are equal (`diff` empty, 17 lines). The two changed ids, rerun here twice at the base checkout (`hd-bots`, `876b24019`) and twice at the head: `2 passed`, `2 passed`; `2 failed`, `2 failed`; not flaky. Tests deleted: none. A first run at `248955e8c`, before the template test, gave the same 19 differences without that test; it is kept in the scratch folder, not used here.

## The log as built

`DepthsModeAdapter.log_line` (the session passes every engine event through it, `session._drain_event_log`) calls `event_line`, one template per event type in a table (`_LINES`). Only an event that resolved has a line. `player` is the acting seat; a turn's start and the game's end have none, so a line of the viewer's own seat (which shows every line before it at once, FE-1) never cuts the bot's replay short. Seats are named by `session.player_names`; a Flagship as "<seat>'s Flagship"; a permanent as "<owner>'s <name>" when it fits 8 words, else its name. Each text that could pass 8 words falls back to a shorter one (`_fit`). The board says "You" and "your" for the viewer's own seat (`personalLog`).

| Event | Example (from the corpus or the template test) | Icon | `amount` |
|---|---|---|---|
| `ZONE_CHANGE` hand → battlefield of a Vessel | "AI Opponent deployed U-Boat Wolf-cub." | `play` | — |
| `DEPTHS_LAY_MINE` | "AI Opponent laid Magnetic Mine at Mid." (fallback "… laid a mine at Mid.") | `mine` (new) | — |
| `SPELL_CAST` | "Walker cast Battery Reroute."; with one target the engine took, "… cast X on Y." when it fits | `cast` | — |
| `ATTACH` | "Human attached Forward Torpedo Tube to Salvage Diver." | `play` | — |
| `DEPTHS_RESUPPLY` from a card | "Walker gained 1S from Pressure Probe.", "Human lost 1S to Sonar Jammer." (the Dive's resupply writes none) | `charge` (new) | — (number in the text) |
| `DRAW` from a card | "Walker drew a card.", "… drew 2 cards." (the Dive's draw writes none) | `draw` | — |
| `DRAW` from an empty library | "Walker drew from an empty deck." | `end` (new) | — |
| `DEPTHS_DIVE` / `DEPTHS_SURFACE_VESSEL` | "Walker's Bathyscaphe Mite dove to Deep." / "… rose to Mid." | `dive` / `surface` (new) | — |
| `ATTACK_DECLARED` | "Pressure Probe fired at AI Opponent's U-Boat Wolf-cub."; "… from Periscope." when the firing band is not its own and it fits | `attack` | — |
| `DEPTHS_DETECT` (combat's, with `defender`) | "AI Opponent detected Walker's Pressure Hull Veteran." | `detect` (new) | — |
| `DEPTHS_DETECT` (a card's or a Mine's) | "Salvage Diver detected AI Opponent's Stalker Sub." | `detect` | — |
| `DEPTHS_DETECTION_FAIL` | "Human failed to detect Stalker Sub." | `detect` | — |
| `BLOCK_DECLARED` | "Sea Wolf Scout intercepted Salvage Diver." | `block` | — |
| `DAMAGE` above 0 | "AI Opponent's U-Boat Wolf-cub took damage." | `damage` | the damage |
| `DAMAGE_REMOVE` | "Human's Salvage Diver was repaired." | `heal` | the repair |
| `DEPTHS_MINE_TRIGGER` | "Coastal Raider hit Magnetic Mine." (the damage is its own line) | `mine` | — |
| `OBJECT_DESTROYED` of a Vessel | "AI Opponent's U-Boat Wolf-cub sank." | `death` | — |
| The Surface discard (`ZONE_CHANGE`, `depths_hand_limit_discard`) | "Walker discarded 2 cards." (one line for the run of discards, a count) | `discard` | — |
| `TURN_START` | "Walker's turn." | `turn` | — |
| `PLAYER_LOSES` | "AI Opponent lost: Flagship sunk." / "…: no Vessels left." | `end` | — |

Two events are emitted more than once by the engine, and the log writes one line: a Vessel is destroyed by combat's sink check, the damage check and the turn's check (`_sunk_before` keeps the first), and a later shot of one volley at a Vessel an earlier shot sank resolves a `DAMAGE` that the log skips. No line names a card in a hand: the discard and a card's draw give counts (`test_every_line_…names_no_hand_card` checks ids and names over a whole match).

New icon keys and the glyphs the board maps them to (`DEPTHS_LOG_ICONS` in `depths.tsx`, through `ActionLog`'s `icons`): `dive` ⤓, `surface` ⤒, `mine` ◇, `detect` ◉, `charge` ⚡, `end` ⚑. The rest are the kit's.

An ability's use has no line of its own: `depths.activate_ability` emits no event (its effects do: damage, a charge, a detection). See "Breaks".

When the lines land in `session._game_log`: whenever a client state is built (`get_client_state` drains the engine's events). The server builds one at each prompt and push, and at each move's replay frame, so in a live match a line is written in the turn it happened. `log_entry` stamps the turn at that moment.

## The client fields as built

- **`mode_state.depths_end`**, once the session is finished; absent before. From the final state (`end_of_game`, `loss_cause`): a seat that lost gives the loser and its cause, `flagship_sunk` (Flagship gone or its damage at its hull), `fleet_wiped` (`count_vessels` 0), `empty_deck` (Flagship afloat, library empty); a winner with no seat lost is `conceded`; neither (three timeouts) gives all three null. Example, seed 35's last state: `{"winner": "#2", "loser": "#4", "cause": "flagship_sunk"}`.
- **`mode_state.depths_cards[<hand Vessel>].band_costs`**: `charge_cost_fields(depths.deploy_cost(obj, band))` for each band. Example, Coastal Raider (`{2T}`, SURFACE): `{"SURFACE": {"tc": 2, "sc": 0}, "PERISCOPE": {"tc": 2, "sc": 1}, "MID": {"tc": 2, "sc": 2}, "DEEP": {"tc": 2, "sc": 3}, "CRUSH": {"tc": 2, "sc": 4}}`. A Mine and a card that is not deployed get none.
- **The X dict**: `DEPTHS_CAST_SPELL` (and so `DEPTHS_PLAY_CARD`'s cast) is `{"action_type": "DEPTHS_CAST_SPELL", "card_id": …, "targets": […], "x": int(request.x_value or 0)}`. The spy test sees `{"action_type": "DEPTHS_CAST_SPELL", "card_id": <Contingency Plan>, "targets": [], "x": 2}`. At this head the turn manager drops `"x"` and `cast_spell` answers "Choose X"; DEP-8 passes it.
- **Graveyards** now go through the Depths serializer, so their cards carry their real `depths_cost` (DEP-7's "not done").
- **Card sets sorted**: the Depths serializer sorts each card's `types`, `subtypes` and `keywords`. The shared serializer lists them from Python sets, in hash order, so two processes sent one state differently (the walk under `PYTHONHASHSEED` 1 and 2 first differed at `.states[0].state.hand[1].subtypes[0]: 'Legendary' != 'Submarine'`).

## The board as built

- **Kit parts.** `TurnBanner` in the top bar's centre, between the turn number (⏱, tooltip "Turn n") and End turn; `ActionLog` in the right column under the selected Vessel and the Doctrines, open by default, `viewer` the person, `icons` `DEPTHS_LOG_ICONS`, `onStep` lighting the line's `card_ids` for 400 ms (`data-lit` and an amber ring on the tile); `RefusalNote` in the footer, beside the hand, from a new optional `refusal` prop the view fills with the hook's error (the view's top banner is gone); `DisabledReason` on End turn ("Not your turn") and on each ability button (which keeps its `title` too); `EndScreen` in the view.
- **The banner's lines**, the first that applies: "Discard n" (the person's discard choice), "Detect?", "Intercept?", "Choose X", "Pick a host" (a Crew or Weapon), "Pick a target" (a card's or an ability's target, or the selected Vessel can fire in Maneuver), "Pick a band" (a Mine), "Your turn · <phase>" (Dive, Maneuver, Engagement, Regroup, Surface), else "<opponent>'s turn". Nothing once the game is over. `GameViewLayout`'s `phase` gets the same word.
- **Cut**: the Phase box, "Hostile Fleet", "Your Fleet", "HULL", "Bridge Status" and its four labels, "Selected Vessel" and "Click one of your vessels…", "Depth Ladder", "Detection Log" and "No contact events yet.", "Hand", "Your turn — deploy / dive / engage." and "Awaiting opponent maneuver.", "No cards in hand", each band's "ping +nS" and every "empty", the "Doctrine" title, "Mine" on a hand face, "FIRED", "SILENT", "PINGED" and the band abbreviation on each tile, the fire sentence (the banner's "Pick a target" now, only when `canUseVessel` accepts the selected Vessel).
- **Icons with tooltips** in their place: each seat's hull ⛨ ("Flagship hull 21 of 25"), hand ✋, library ▤, wreckage ⚓; each pool pill's tooltip names it ("Torpedo 3 · Dive refills to 10"); a band name's tooltip gives its detection price ("Periscope: detecting a Vessel here costs 2 Sonar"); a tile's status ⦿ Fired, ◉ Detected, ≈ Undetected; each keyword an icon whose tooltip names it (Silent Running ◌, Bottom-crawler ⌇, Homing ➶, Crush-Dive ⇊, Reach ⇕, any other ✦); each cost chip ("2 Torpedo"); each number chip ("Power 3, hull 1 of 2", a Flagship's "Flagship hull 20 of 25").
- **Faces.** A hand face holds its art, name, cost chips, a type icon (Vessel, Mine, Doctrine, Action, Crew, Weapon), keyword icons and power/hull; no rules line (it is the face's `title` and in the inspector). A board tile holds its art, name (wrapping to two lines, no longer cut), a number chip, its hull bar and status icons. Every face carries `data-card`: hand cards, tiles, Mines, attachments, Doctrine names.
- **The drop target's price.** While a hand Vessel is primed or dragged (`useCardZoneStore`'s card), each band's own half shows that band's price from `band_costs` as cost chips (`data-band-price`), tooltip "Deploy here for 2T 3S"; a band the person cannot pay gets ⚠ and the shortfall as its tooltip ("Needs 2T 4S, you have 3T 3S"). A drop there is still sent and the engine's reason shows beside the hand.
- **The X stepper.** Play on a card whose cost has an X opens, beside the hand: X, −, the value (from 1), +, Play, Cancel; + stops at the most the pools pay (`maxX`, from the hook's `chargeShortfall`, which now takes an X); Escape and Cancel close it; then a target is asked if the card takes one. The hook sends `x_value`. A card with an X counts as playable when X = 1 is.
- **The detection panel.** A row whose `detectable` is `false` shows ⊘ ("Can't be detected") and no checkbox; a row without the key keeps its checkbox.
- **Layout.** The view gives the board the height under the 56 px header; the board is a column of the seats' bar, the ladder with the right column, and the hand, so the hand is always at the bottom of the first screen and a full ladder scrolls inside its own column. The hand row scrolls sideways inside itself when it holds more than fits.
- **The end screen's causes in words** (from the viewer's seat): "<Bot> sank your Flagship" / "You sank <Bot>'s Flagship"; "You have no Vessels left" / "<Bot> has no Vessels left"; "You drew from an empty deck" / "<Bot> drew from an empty deck"; "You conceded" / "<Bot> conceded". Numbers: "Your hull", "<Bot>'s hull", "Turn". Rematch posts the state's `match_config` (MCGameView's way) and opens the new match in place; without `match_config`, only Back to Draft. Escape goes back to the Draft.
- **The hook.** The board's props come from one pure function, `depthsSeatView(gameState, playerId)` in `useDepthsGame.ts`, which the hook and the corpus test both call. `isMyTurn` is now a boolean. `canUseVessel` leaves out a Vessel with Defender.
- **Not changed**: the props' meaning for `ReplayView.tsx` and `SpectatorGameBody.tsx` (`onPlayCard` gained an optional fourth argument, `refusal` is optional); DEP-5's and DEP-7's panels; the inspector (DEP-7's; the kit's `Inspector` with DEP-12's glossary is DEP-12's).

## The walk

`tests/play/test_walk_depths.py` defines `WALK = DepthsWalk()`:

- `game_mode` "depths"; `max_actions` 380: three times the longest walk measured, 125 of the person's actions (seed 13), over seeds 0 to 40, all of which end.
- `exact_reasons` false: a used ability is offered disabled as "Already used", the board's word for both limits, and the engine answers "Already used this turn" for a once-a-turn ability. Every other disabled reason is the engine's own shortfall text, computed by `shortfall` (a port of the board's `chargeShortfall` and of `DepthsChargeSystem.shortfall`).
- `create_body(seed)`: human against the medium bot, `player_name` "Walker", the person's fleet `DECKS[seed % 4]` and the bot's `DECKS[(seed + 1) % 4]`, so seeds 0 to 3 play all four fleets on both seats.
- **How the deal is seeded.** `/create` deals before `prepare` runs, and `prepare` cannot know the seed earlier: the walk's protocol passes the seed to `create_body` and `prepare` only, and nothing in the create request reaches `session_manager.create_session`. So `prepare(session, seed)` deals both seats again from `random.Random(seed)` with the engine's own re-deal, `src.ai.core.fork.redeal_pools` (each seat's hand and library pooled, sorted by name and id, shuffled, dealt back to the same sizes), which also reseeds the game's RNG for everything after. `running()` makes ids come from a seeded stream (`src.engine.types.uuid4` and `src.server.session.uuid4`), since the medium bot breaks ties by id; so the sort the re-deal starts from is the same each run.
- `offers(state, seat)`, read from the state the person is sent: at the person's discard, every set of cards the choice takes (route `"choice"`); at a defence prompt, the empty answer and each detection the context prices within the person's Sonar (none for a row with `detectable: false`), or the empty answer and each interception the context lists; on the person's own turn, each hand card by `depths_cards[id].play` (a Vessel at its default band and at each band, priced from `band_costs`; a Mine at each band; an attachment on each own non-Flagship Vessel; a cast at each legal target from `target`, each X from 1 to the pools' total), each own Vessel's dive (1S) and surface, in Maneuver one attack per Vessel the board's `canUseVessel` accepts and per enemy Vessel or Flagship (with the board's default firing band), each ability (with each Vessel as target where `targets` asks one), and End turn. Disabled: a card or a dive the pools cannot pay for, with the shortfall; a used ability.
- `weight`: attack 8, play 3, ability 2, detect 3, intercept 3, End turn 1.5, dive 1, surface 1, the empty defence answers 1, a discard 1.
- `settle`: yields until `waits_on_person(session, person)` or `session.is_finished`.
- `running()`: replaces `replay_archive.archive_match` (which `run_game_session` calls when the game ends, `match.py:977`) with a no-op, and the two `uuid4`s with the seeded stream; puts all three back afterwards, on a fault too.

Over seeds 0 to 40 every walk ends with no fault (`<scratch>/walk/seeds_0_40.v2.txt`): 19 to 125 actions, turns 16 to 50; 32 ended by a sunk Flagship (the person won 3), 9 by a deck-out (the person won 7). The seeded walker is a random walker, not a player, so this says nothing about balance. The first run, before the Defender fix, faulted on 15 seeds, each `refused_offer` "Listening Post: defender keyword" or "Bathyscaphe Mite: defender keyword".

**The corpus** (`tests/fixtures/corpus/depths/`, written once with `python3 -m tests.play.walk depths --seed 40 --seed 35 --seed 20 --write`): the shortest walk of each way the 41 seeded walks ended.

| Seed | Fleets (person / bot) | Actions | Refusals sent | States | Turn | Ended | Size (gzip) |
|---|---|---|---|---|---|---|---|
| 40 | wolfpack / silent_hunter | 19 | 19 | 35 | 16 | the bot sank the person's Flagship | 22,409 B |
| 35 | deep_strike / wolfpack | 86 | 82 | 124 | 37 | the person sank the bot's Flagship | 222,649 B |
| 20 | wolfpack / silent_hunter | 70 | 62 | 111 | 33 | the person drew from an empty deck | 195,812 B |

440,870 bytes in all. **Same seed, same bytes**: the three seeds walked in two processes, `PYTHONHASHSEED=1` and `2`, give equal JSON, equal to the committed files (`hash1 == hash2: True` for each; committed `== hash1: True`).

## The recording differences

`python3 -m tests.server.snapshot_recorder depths --out <scratch>/depths.head.json` against step 0's: 180 snapshots → 180, the other keys equal, every difference one of these (`<scratch>/recording.head.vs.base.txt`):

- `state.game_log`: both seats' lines from the events (lengths and every entry's `text`, `event_type`, `icon`, `player`, `card_ids`, `amount`, `turn`), the cause step 1;
- `state.mode_state.depths_cards.<hand Vessel>.band_costs` added (22 card ids across their snapshots), step 1;
- `state.mode_state.depths_end` added in the 4 game-over snapshots, step 1;
- `state.battlefield[].keywords[]` (308 paths) and `state.hand[].keywords[]` (94) reordered, sorted;
- `state.graveyard.<seat>[].depths_cost.tc` and `.sc` added (258 paths each), the graveyards through the Depths serializer.

With those five removed (keywords, subtypes and types sorted on both sides, graveyard costs blanked), every snapshot equals the base's (`True`). The event-log recording is unchanged (`tests/test_depths_event_log_unchanged.py`: 2 passed). `test_client_state_matches_recording[depths]` changes on purpose; no `--write`, no fixture committed.

## Tests added, deleted, changed

- **Added, Python** (18 ids, all passed at the head): `tests/test_depths_log_lines.py::test_every_line_fits_carries_an_icon_and_its_number_once_and_names_no_hand_card`, `::test_the_bots_turn_is_logged_with_its_deploys_attacks_and_damage`, `::test_each_kind_of_event_that_happened_has_its_lines`, `::test_each_template_writes_its_line`; `tests/test_depths_client_play.py::test_a_hand_vessel_carries_its_price_at_each_band`, `::test_the_end_names_the_winner_the_loser_and_the_cause[flagship_sunk]`, `[fleet_wiped]`, `[empty_deck]`, `[conceded]`, `::test_a_persons_x_reaches_the_turn_manager`; `tests/play/test_walk_depths.py::test_a_seeded_walk_meets_no_break[0]` to `[3]`, `::test_the_committed_corpus_is_a_fresh_walk[40]`, `[35]`, `[20]`, `::test_the_corpus_folder_holds_its_seeds_only`.
- **Changed on purpose, my files**: `tests/test_depths_client_play.py`: the mine's line ("Human laid Magnetic Mine at Mid."), the targeted cast's lines (the cast, then the damage and the sinking it caused), the raider entry compared without `band_costs`, and the log read through the person's state (`_log`: building a state writes the events' lines). `depths.test.tsx`: the band header test (the price is now the name's tooltip, no "ping"), the pills' tooltips (they name the pool), the two renders that passed `canIntercept`. `DepthsGameView.test.tsx`: "Surface (End)" → "End turn".
- **Added, vitest**: `depths.test.tsx` 9 (banner 3, log replay 1, words 3, drop target 1, detection panel 1); `DepthsGameView.test.tsx` 10 (refusal beside the hand, X sent, Escape on X, end screen 4 causes, no Rematch and Escape, Rematch, Defender); `src/test/corpus/depths.test.tsx` 4 (states exist, one per seed).
- **Deleted**: none.
- **Flips in files I do not own**:
  - `tests/test_depths_turn_server.py::test_a_refused_move_returns_the_engine_reason_and_logs_nothing` (commit `f6fdd962b`). It reads `session._game_log` around each move, with no socket attached, so no state is built at the prompt; at the head the refused move's slice holds "Human's turn.", the line of the turn's start, written when the move's replay frame builds a state. The move itself writes nothing, and the accepted deploy's line keeps its words, "Human deployed Coastal Raider.". The expectation it should hold: build the person's state before taking `log_before` and before slicing (`session.get_client_state(human)` twice); then the refused move adds `[]` and the accepted one `["Human deployed Coastal Raider."]`. Checked on a scratch copy of the file at the head: `1 passed`.
  - `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[depths]`: the recording (above).

## What this brief asked that I did not do

- **An ability's own line.** The engine emits no event when an ability is used (`depths.activate_ability`), so the log shows an ability only by what it does. Making it write one is an engine change (DEP-8's file this wave).
- **The kit's `Inspector`** for Depths stays DEP-12's, with its glossary; DEP-7's inspector still opens on right-click.
- No other item is left.

## Breaks met that belong to another unit

- DEP-8: `depths.activate_ability` emits no event, so an ability's use has no log line of its own; `DepthsCombatManager.assign_damage` resolves a later shot of a volley at a Vessel an earlier shot sank (the log skips it; the damage lands on a card in the graveyard); the attack refusal for a Defender reads "Listening Post: defender keyword", an engine word (its step 1.3).
- Integration, where this meets DEP-8: the board draws no detection checkbox for `detectable: false` and keeps it for a missing key (vitest with both), and the cast dict carries `"x"` (the spy test); on the merged head, check that a Contingency Plan cast with `x_value: 2` is taken and pays X, and that an Iron Discipline row draws ⊘. DEP-8's `detectable` key changes the Depths recording and may change the corpus (the integration re-walks with `--write`).
- DEP-11: the Concede asks twice: `GameViewLayout` asks "Leave the match?", then `DepthsGameView.handleConcede` asks a native `confirm('Concede?')` (unchanged here, not in this brief). The walk's offers mirror the board's rules; once DEP-8's legal list reaches the board (DEP-11), `offers` can read it and `exact_reasons` can turn true.
- DEP-12: the keyword icons name the keyword only; the one-sentence meanings and glossary links, and the kit's `Inspector`, are DEP-12's.
- SRV-3: not met in Depths (no Depths line calls `pipeline_log_line`).
- `session.py`'s owner: `_serialize_card` and `_serialize_permanent` list `types`, `subtypes` and `keywords` from sets, in hash order, for every mode; Depths sorts its own, and any other mode's corpus walked under two hash seeds may differ the same way.
