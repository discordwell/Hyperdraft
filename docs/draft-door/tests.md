# Draft door: what the tests prove

The coming work rebuilds the bot, the screens and the rules text of the ten Draft-door games. This note says what the
tests prove about each game now, what no test can see, and which checks that work needs before it starts.

Method: I read the test files, `scripts/ci_quick.sh`, `pytest.ini`, the frontend tests and the gate skills, and ran a
static census of `tests/` (scratch: `scan_tests.py`, `domains.py`, `named_cards.py`). I ran no test suite. The
probes: one `pytest --collect-only` of the whole suite, and a few headless bot games for five engines. Each number
below says what it is a share of. "Measured" means a probe produced it. "Guess" means I did not measure it.

## 1. What runs, and what pytest cannot see

- `pytest.ini` sets `testpaths = tests` and two markers. It sets no `addopts`, so the `slow` marker deselects nothing:
  the 127 `tests/hearthstone/unhappy` files marked `slow` run in every full run. `pytest.mark.smoke`
  (`test_clankers_smoke.py:29`, `test_clankers_activated_abilities.py:32`) is unregistered and warns at collection.
- There are 487 `test_*.py` files (360 at the top of `tests/` and 127 under `tests/hearthstone/unhappy`) and one `.sh`.
  Measured: `pytest --collect-only` collects **12,408 tests from 465 files** in 51 s wall and 38 s CPU on this loaded
  machine. Every run that collects the whole suite pays that before its first test.
- **22 files are invisible to pytest.** 10 skip themselves unless run as `__main__`
  (`if __name__ != "__main__": pytest.skip(..., allow_module_level=True)`). 12 define no test function and work only
  from `__main__`. Measured: of 12 files collected by name, these 8 gave 0 tests:
  `test_clan_interceptors`, `test_clan_text_drift`, `test_mha_interceptors`, `test_otj_interceptors`,
  `test_one_piece_interceptors`, `test_pokemon`, `test_card_fire_debug` and `test_beyond_kamigawa`. The other 4 in that
  probe (`test_blb_interceptors`, `test_dsk_interceptors`, `test_star_wars_interceptors`,
  `test_temporal_horizons_interceptors`) give 680 tests through `globals()` and are visible. Nothing runs the 22 files.
  No script, `Makefile` target or `ci_quick.sh` case names them. Only `.claude/commands/card-fire-debug.md:150`
  mentions one.

| Invisible file | Game | What it would prove | Real gate? |
|---|---|---|---|
| `test_pokemon.py` (161 `check(...)` calls) | Pokemon | energy, damage and weakness, the 5 status conditions, KO, retreat | yes: the only core-rules test of the game |
| `test_pokemon_ai.py` | Pokemon | bot decisions | yes |
| `test_pokemon_ui.py` | Pokemon | server state the board reads | yes |
| `test_card_fire_debug.py` | Pokemon, SCP | the `/card-fire-debug` step tree | Pokemon half yes. SCP half is dead (below) |
| `test_beyond_ravnica.py`, `_full.py` | Pokemon (BRV set) | set plays out | yes |
| `test_beyond_kamigawa.py` (42 functions), `_full.py` | Yu-Gi-Oh (BK set) | set mechanics, plays out | yes |
| `test_ygo_lord_atk_swings.py`, `test_ygo_recovery_fixes.py` | Yu-Gi-Oh | regression fixes | yes |
| `test_clan_interceptors.py` (1,670 lines) | Clankers | the per-card effect gate | yes: the game's only one |
| `test_clan_text_drift.py` | Clankers | card text numbers match code | yes |
| `test_mha_interceptors.py`, `test_otj_interceptors.py`, `test_one_piece_interceptors.py` | MTG | per-card effect gates | yes |
| `test_ai_game.py`, `test_ai_games.py`, `test_decks_direct.py`, `test_stress_netdecks_random.py`, `test_stress_standard_random.py` | MTG | demo and stress scripts | no |
| `test_ai_pain_points.py` | MTG | prints a report at import and asserts nothing | no |
| `test_netdecks.py` | MTG | drives a live server over HTTP | no |

- The SCP half of the fire gate is dead. `scripts/play/diagnose_card_fire.py:560-561` imports
  `src.engine.scp_abilities` and `SCP_STARTER_DECKS` and `_DispatchSCPAIAdapter` from `scp_tournament`. None of the
  three exists since the old SCP engine was removed. `test_card_fire_debug.py:301-306` asks for deck
  `site_zero_masquerade`, which is gone. I read this and did not run it.
- The dead-field census has no code. `scripts/audit_scp_orphan_triggers.py:17-18` says its gate lives in
  `tests/test_scp_orphan_triggers.py`. That file was deleted in `d24ff335e`. The script scans `scp_on_*` slots, and no
  current SCP card declares one (0 hits in `src/cards/scp/`). The census in `.claude/commands/test-interceptors.md`
  section 0.5 is a procedure with no script for any engine.
- The frontend has 38 vitest files (`frontend/vitest.config.ts`: `src/**/*.test.{ts,tsx}`, happy-dom). Nothing runs
  them. `ci_quick.sh:130-132` runs `npm run build` (tsc and vite), and only when `frontend/` has uncommitted changes.
  `.github/workflows/ci.yml:59` also only builds, and it no longer runs.

## 2. `ci_quick.sh` by domain: what it selects and what that costs

The test counts are measured from the collection above. The times are guesses from the structure, except where a
line says measured. `pytest` runs in one process: `requirements-server.txt` has no xdist.

| Argument | Selects (`ci_quick.sh` line) | Tests collected | What costs time | Guess |
|---|---|---|---|---|
| `finance` | `test_finance*.py` (89) | 365 | 2 smoke AI games and 2 bot-vs-bot server games; the rest are unit tests. One Finance AI game: 0.02 s CPU (measured) | seconds |
| `minecraft` | `test_minecraft*.py` (92) | 165 | server setup waits (`test_minecraft_tcg.py:1981-2011`) | seconds |
| `depths` | `test_depths*.py`, `test_subs.py` (95) | 42 | AI games capped at 60 turns, 2 server bot games | seconds |
| `pokemon` | `test_pokemon*.py` (98) | 294 | 244 of the 294 are the MTG custom set Pokemon Horizons, 20 test the card browser, 30 test the Pokemon game. The 3 core files skip themselves | seconds |
| `yugioh` | `test_yugioh*.py` (101) | 144 | `test_yugioh_ai.py:204` plays 10 AI games | seconds |
| `hearthstone` | `tests/hearthstone`, `test_hearthstone*.py` (104) | 5,275 | 4,689 unit tests in 127 files, each building a `Game` | about a minute |
| `deckbuilder` | `test_deckbuilder*.py` (107) | 54 | none | seconds |
| `mtg` | everything except 6 games' globs (110-118) | 6,123 | about half the suite. It also runs Cats, Clankers, SCP, BRV, BK and the Hearthstone files outside that game's glob, because the ignore list names only 6 games | minutes |
| `cats`, `clankers`, `scp`, anything else | no case: falls to `pytest -q` with a WARN (121-125) | 12,408 | the whole suite, after a 51 s collection (measured) | several minutes |

What the script gets wrong:

- Three Draft games have no domain: `ci_quick.sh cats`, `clankers` and `scp` run the whole suite.
  `.claude/commands/ng-plus.md:765` tells agents a domain run takes about 5 to 10 s.
- The globs miss game files. Pokemon misses 9 (the 5 BRV files, the 3 `test_brv_*` files and `test_card_fire_debug`).
  Yu-Gi-Oh misses 7 (the 4 BK files and the 3 `test_ygo_*` files). Finance misses `test_fina.py`. Hearthstone misses
  `test_all_hero_powers`, `test_hero_power_effects`, `test_hs_secret_fix`, `test_weapon_mechanics`,
  `test_server_hearthstone_match_create` and the rift-set tests.
- Escalation reads only uncommitted work (`git diff --name-only HEAD`, line 75). After a commit, a change to shared
  code no longer escalates to `full`. The frontend step works the same way (line 130).
- The escalation list (lines 62-71) names paths that do not exist: `src/engine/state.py`, `events.py`,
  `interceptors.py`, `interceptor_helpers.py` and `requirements.txt`. It misses files every game imports:
  `src/engine/types.py`, `src/cards/interceptor_helpers.py`, `src/engine/mode_adapter.py` and
  `src/server/session.py` (3,120 lines).

## 3. Game by game

"Named" is the share of a game's card pool whose name or constant appears in that game's test files (measured,
`named_cards.py`). It is an upper bound on per-card coverage, not proof of it. "Collected" counts the tests pytest
collects for that game's files.

| Game | Rules (pytest sees) | Effect gate per card | Fire gate in self-play | Bot quality | Server session | Client (vitest) |
|---|---|---|---|---|---|---|
| MTG | broad: about 5,750 collected across 230 files (shared engine tests included); rulings files per set | generated `*_interceptors` files for BLB, DSK, WOE, LCI, ECL, FIN and SPM. OTJ's is invisible. MKM, FDN, EOE and TLA have none | `scripts/new_set/coverage.py` (a one-off run, no test) | about 12 files of decision tests (`test_ai*.py`, `test_ai_strategy_refinement.py`) | priority window, pending choice, target coercion | 3 files, 14 cases (`GameBoard.overlay`, `PriorityPrompt`, `TriggerQueuePanel`) |
| Hearthstone | the strongest: 5,390 collected, 4,689 of them in `unhappy/` | `test_hearthstone_core_interceptors.py`, core and class sets. 365 of 380 cards named (96%) | none | `test_hearthstone_strategy_iteration.py` (12), `_lethal_awareness`, `_ultra_ai` (3) | match create, bot-vs-bot create, dead-LLM | **none** |
| Pokemon | **effectively none**: the core rules live in invisible `test_pokemon.py`; pytest sees only mode-health shape tests and the BRV set | none under pytest. `test_pokemon_horizons_*` tests an MTG set. 15 of 41 starter cards named in visible files (37%) | the `/card-fire-debug` Pokemon probe; its test is invisible | `test_pokemon_strategy_iteration.py` (10 decisions); `test_pokemon_ai.py` invisible | `test_pokemon_ui.py` invisible | **none** (`pokemon-gatherer/Lab.test.tsx` tests the card browser) |
| Yu-Gi-Oh | `test_yugioh.py` (37), chain (18), summons (15), LP (10); BK tests invisible | `test_yugioh_interceptors.py`: 18 wired cards. 25 of 65 named (38%) | none | `test_yugioh_ai.py` (9, with a no-infinite-loop game run), strategy iteration (18) | dead-LLM only | **none** |
| Cats | 56 collected: scoring, engine patches, trick setup | **none**. `test_cats_first_set.py:252` counts "at least 40 of 60 cards have `setup_interceptors`", which proves a hook exists, not an effect. 3 of 60 named (5%) | none | `test_cats_smoke.py:214` checks the bot returns a string; the LLM adapter is tested against a mock | 10 tests | `CatsBoard.test.tsx`: 3 renders of a hand-written payload |
| Clankers | 33 collected: activated abilities, LLM harness translation, one 40-turn smoke game | exists but invisible (`test_clan_interceptors.py`). Without it, 9 of 150 named (6%) | `clankers_tournament.py` counts casts (no test) | 3 activation-choice tests | **none** | `useClankersGame.test.ts`: 10 cases of payload projection, no board render |
| Depths | 42 collected: smoke, 4 ABYS, 14 SUBS, undetected and damage | **none**. `test_subs.py:9-14` defers per-card proof to the one-off new-set balance loop. 18 of 330 named (5%) | none | 3 "medium AI detects X" tests and 1 no-oscillation test | bot game plays out (2), random decks | `depths.test.tsx`: 4 art-slot cases |
| Finance | 370 collected: card bugs (127), interceptors (105), pending choice (32), block window (21) | FINA's non-trivial interceptors and "a representative sample of FINM" (`test_finance_interceptors.py:3-4`). 170 of 353 named (48%) | none | about 8 decision tests (`test_finance_card_bugs.py:4268-4321`) | constructed decks, image URL, bot game | **none** |
| Minecraft | 165 collected: `test_minecraft_tcg.py` (66), tricky trials (10) | `test_minecraft_interceptors.py`: 85 tests. Its `SKIPPED_CARDS` drops every card that does nothing on an empty board. 145 of 414 named (35%) | `mc_deck_tournament.py` card stats (no test) | almost none | inside `test_minecraft_tcg.py` | `MCGameBoard.test.tsx`: 3 art cases |
| SCP | 106 collected; every win axis has a test | **near full**: `test_scp_cards.py` parametrizes over every anomaly (9 real, 3 traps), layer (9) and operative (6), plus loops over events, operations, tools and assets, and identities | `test_scp_selfplay.py`: core verbs fire across 72 games (24 pairings × 3 seeds). It checks verbs, not cards | easy, medium and hard behaviour tests; smart rez and break | 6, with fog of war | `SCPGameView.test.tsx`: 1 case (back link) |

Notes behind the table:

- **SCP is the model.** Effect gate, verb census and balance band are all real pytest tests. Two flaws:
  `test_scp_balance.py:15` says "4 pairings → 48 games", but `run_tournament` plays 6 × 4 pairings × 12 = **288
  games**. Measured: 2.77 s CPU, Foundation 50.7% (146 of 288), inside its 35 to 65 band. Determinism, measured: the
  same 96 games under `PYTHONHASHSEED=1` and `=2` gave identical results.
- **Seeds that are not fixed.** `test_cats_decks.py:81` seeds with `hash(deck_name)`, which changes in every process.
  `clankers_tournament.py:347` seeds each pairing with `hash((a, b))`. Measured: with the same `seed_base`, 12 games
  under two hash seeds changed the turn totals of all 6 pairings and the win counts of 2. `finance_tournament.py` and
  `mc_deck_tournament.py` take no seed. `cats_tournament.py:273-276` alternates seats on different seeds, so its
  seat-swapped games are not paired.
- **Wall-clock caps change outcomes.** `custom_set_tournament.py:685-686` defaults to a 1.5 s turn cap and a 7 s game
  cap. `minecraft_capability_test.py:242-244` caps a game at 25 turns, 3 s a turn and 30 s a game. Under load, a cap
  cuts games short, so the same seed gives a different result. Measured: Minecraft builder against miner, 2 of 2
  games ended undecided at the 25-turn cap.
- **Refused actions report success.** The Minecraft, Finance and Depths server modes return `True, "Action accepted"`
  once the engine has taken the action, whatever the engine then decided (`mc.py:202`, `finance.py:237`,
  `depths_mode.py:273`). The engines drop the refusal message (`minecraft_turn.py:117`, `depths_turn.py:743`), or
  refuse with no message at all (`finance_turn.py:696`). `mc.py:170` writes "<player> crafted <card>." to the log
  before the engine decides. The client shows an error only when `success` is false (`useMinecraftGame.ts:51`), so
  in these three games a refused play does nothing and says nothing. Clankers gives reasons that do not name the
  cause (`clankers.py:330` "slot full, wrong controller, etc.", `:350` "cost / target / ownership"). SCP returns
  "Rejected" when the engine gives no message (`scp.py:250`).
- **Only some engines can list their legal moves.** MTG, Hearthstone, Pokemon and Yu-Gi-Oh each have one engine
  function (`legal_<game>_actions`). The six engine-native games have none. Each one's bot, server mode and client
  decide legality on their own, for example `clankers_adapter.py:1883`, `depths_adapter.py:1982`,
  `finance_adapter.py:2425` and `modes/cats.py:473`. The only `legal_actions` the server serializes come from the MTG
  priority system (`session.py:559-563`). The Cats, Clankers and SCP serializers carry no list of offered actions
  (Cats marks `is_activatable` on pile cards). I did not trace what that field holds in the other modes.
- **Rules text and flavor share one field.** `CardDefinition` (`src/engine/types.py:1291`) has `text` and no flavor
  field. Cats mixes the two: "When Duchess Velvet wins a trick, draw a card. Velveteen is a lifestyle."
  (`sleek_cats.py:162`). Pokemon and Yu-Gi-Oh keep rules text in `attacks[].text` and `ability.text`. A word count
  cannot tell rules words from flavor words until each game separates them.
- **No game has a wiki or an introduction.** Only the YARD roguelikes link a wiki (`frontend/src/pages/Shelf.tsx:39`).
  `docs/rulebooks/` has HTML and PDF rulebooks for Clankers, Finance and Minecraft, and `docs/` has one for Cats. The
  server does not serve them, and no test checks them against the engine.
- `tests/test_finance_*` is Finance. `test_final_fantasy*` and `test_finc_spice.py` are MTG sets. All four
  `test_pokemon_horizons*` files are an MTG custom set.

**Games with no real coverage:**

- **Rules:** Pokemon, because pytest sees none of its core rules.
- **Per-card effects:** Cats, Depths and the Pokemon starter set have no per-card gate. Clankers has one that never
  runs. Finance (FINM), Minecraft and Yu-Gi-Oh are partial.
- **Bot:** no game has a strength check. No test anywhere shows a stronger bot beating a weaker one on fixed seeds.
  Cats, Depths and Minecraft have almost no decision tests either.
- **Client:** Hearthstone, Pokemon, Yu-Gi-Oh and Finance have no client test. The other six render hand-written
  payloads. No game has a test that plays through its client. `scripts/wet/wet_test.py` drives the live API for four
  games (default URL: production) and renders nothing.

## 4. The checks the coming work needs and does not have

### 4.1 A fixed-seed, paired bot ladder for each game, with a stated noise floor

The owner: "We can make a better bot." His standing rule: balance against the strongest player. Today no ladder
exists, the seeds in three runners are not fixed (section 3), and wall-clock caps change outcomes.

- **Shape.** One shared runner under `scripts/ladder/` with one small adapter per game:
  `play(seed, bot_a, bot_b, deck_a, deck_b) -> {winner, reason, turns, capped}`. Each seed is played twice with the
  seats swapped, so seat and draw luck cancel within the pair. The runner seeds the global `random`, `state.rng_seed`
  and any `random.Random`. It caps games by turns and actions, never by wall clock.
- **Rungs.** Random-legal, the current easy, medium and hard bots, the new bot, and the new bot with Haiku. The
  random-legal rung needs the legal-move function of 4.2.
- **Reading.** Per step between rungs: the paired win-rate difference with a 95% interval. The gate fails a rung whose
  interval upper bound falls below 0 against the rung under it. This ports the YARD check
  `yard/harness/checks/players/ladder.check.ts`.
- **Noise floor, stated two ways.** (1) Replay: 20 seeds run in two processes with different `PYTHONHASHSEED` must
  give identical event digests. A difference fails the run. (2) Self-play: the same bot under two labels on the
  ladder's seeds measures the floor. At 500 seeds (1,000 games) the binomial standard error of one win rate is at
  most 1.6 points, so about ±3.1 points at 95%. Pairing should narrow the interval. The self-play run says by how
  much.
- **Cost, measured** on this loaded machine (CPU per game): SCP 0.0096 s (288 games in 2.77 s), Cats 0.003 s,
  Clankers 0.005 s, Finance 0.02 s, Minecraft 0.02 s. So 1,000 games take about 3 to 20 s for these five. MTG,
  Hearthstone, Pokemon and Yu-Gi-Oh are not measured.
- **Haiku rung.** A cache of decisions keyed by game, seed, decision index and state digest. Replays then cost no
  call, CI never calls the API, and the rung may run fewer seeds with its wider interval stated.

### 4.2 A headless play-through of each game's client

The play-through fails on a state the client cannot draw, and on a refused action with no reason. The owner: "It's
just not clear what's happening." His standing rule: gameplay tested headless, graphics apart, the whole-game browser
run last.

- **Precondition:** one legal-move function for each engine-native game, and for every disabled action the reason
  it is off. The bot, the serialized state and the client's enabled controls all read that one function.
- **Layer 1, server (Python, `TestClient`, no browser).** Per game and seed: a human seat against the bot. A seeded
  walk picks among the offered actions through the real REST path. The run fails when:
  - the server refuses an action it offered;
  - a refusal has no reason or a generic one;
  - a success changes neither the state digest nor the log;
  - a log line says something happened that did not;
  - an exception is raised;
  - the game has not ended within N actions.

  Every serialized state is saved to a corpus.
- **Layer 2, client (vitest, happy-dom).** Render each game's board for every state in the corpus. It fails on a
  render throw, on `console.error`, on an unknown phase or card-kind fallback, and on art with no fallback.
  Hearthstone, Pokemon, Yu-Gi-Oh and Finance get their first client tests here.
- **Prior art:** the YARD checks `screen/pending-choice.check.ts` and `screen/wired.check.ts`, and the Playwright
  specs in `yard/packages/client/e2e/`.

### 4.3 A word count for card faces and screens at rest

The owner: "There's too much text. Flavor text is fine but it should only show up if you right-click the card."

- **Precondition:** each game's flavor moved out of `text` into its own field, sent apart, and shown only in the
  right-click panel.
- **Check.** Over the corpus renders of 4.2, count the visible words per card face and per screen. Tooltips, `title`
  attributes and the right-click panel do not count. Each game gets a budget in one table, and the two introduction
  screens are counted too. A second check fails when any card's flavor string appears in the at-rest DOM. Start as a
  census, then make it a gate once the budgets are set.
- **Prior art:** `yard/harness/checks/screen/words-at-rest.check.ts` and the page counter
  `yard/packages/client/e2e/words.ts`.

### 4.4 A check that every card shown in a wiki does what the wiki says

Owner's standing words: every game ships a wiki, and the mechanics work as it says.

- **Precondition:** each game's wiki is built from the same `CardDefinition` data the engine plays. It is never
  hand-copied.
- **Check, a join.**
  - Every card the built wiki shows has a passing per-card effect test.
  - That test's expectation is derived from the text exactly as the built wiki prints it, read from the build
    output, so a wiki edit cannot drift from the test.
  - For the engine-native games, the test asserts the change in a state field the engine reads, not a logged event
    (`test-interceptors.md` section 0.5).
  - Every card also shows its fire count from the ladder's seeds. A card in a served deck that the hard rung never
    plays is listed, because it is unproven in play.
  - Each manual rule sentence carries a claim that a scripted scenario checks.
- **Prior art:** `yard/packages/wiki/src/checks.ts` ("Card text and effects match one to one") and
  `yard/packages/wiki/src/behaviour.ts` (claims checked over seeded fights).

## 5. Units of work

Each unit ends in a check that can be run. The order puts subtraction and truthful measurement first, so every later
unit is measured on a base that tells the truth. "Then" names a unit's dependencies.

- **T1. Make pytest see every gate.**
  - Turn the 15 real gates of section 1 into pytest tests: lift the module-level skips, give the generated files a
    `parametrize` over cards, and give `test_pokemon.py` test functions in place of `check()` calls.
  - Delete or move out of `tests/` the 7 demo and stress scripts.
  - Port the SCP half of `diagnose_card_fire.py` to the current engine, or delete it.
  - Done when a census test fails on any `tests/test_*.py` that collects 0 tests or skips itself at module level.
    The checks this surfaces as failing are listed in the unit's report, each fixed or marked `xfail` with its reason.
- **T2. Make `ci_quick.sh` scope honestly.**
  - Map each game's tests with a game marker set from a conftest table, and select a domain with `-m <game>`.
  - Add `cats`, `clankers` and `scp`.
  - Escalate on changes against the merge base with `origin/main`, not on uncommitted work only.
  - Fix the escalation paths.
  - Run `vitest` when `frontend/` changed.
  - Done when a test asserts that each domain selects exactly its game's files, and a scratch-repo test (as in
    `test_build_yard.py`) shows a committed change to shared code escalates.
- **T3. Fix the seeds.**
  - Add one helper that seeds every RNG for a game.
  - Remove `hash()` from seeds (`test_cats_decks.py:81`, `clankers_tournament.py:347`).
  - Add a seed to the Finance and Minecraft runners.
  - Remove wall-clock caps from bot-vs-bot paths.
  - Done when a test for each game replays 20 seeds under two `PYTHONHASHSEED` values and gets identical event
    digests.
- **T4. One legal-move function for each engine-native game.**
  - Covers Cats, Clankers, Depths, Finance, Minecraft and SCP. It returns the offered actions, plus the reason for
    each disabled one.
  - The bot, the server and the client switch to it, and the private copies of section 3 are deleted.
  - Done when, on 50 seeded mid-game states per game, the engine accepts every offered action and every refusal
    returns a reason.
- **T5. Make refusals true.** A bug fix, so it keeps regression tests.
  - The Minecraft, Finance and Depths modes return the engine's `(ok, reason)`.
  - The turn managers stop dropping the reason.
  - The log line is written after the engine accepts.
  - Done when a refused craft, play or deploy in each of the three games returns `success: false` with the engine's
    reason.
- **T6. The ladder runner, on SCP.**
  - Builds the runner of 4.1: paired seats, intervals, the self-play floor and the replay check. SCP goes first
    because it is deterministic and costs 0.01 s a game.
  - Done when a planted inversion (easy labelled hard) fails the gate and self-play sits inside the stated floor.
  - Then: T3 and T4.
- **T7 to T15. A baseline ladder per game, one unit each.**
  - Cheapest first: Cats, Clankers, Finance, Minecraft, Depths, Yu-Gi-Oh, Pokemon, Hearthstone, MTG.
  - Each measures its cost per game, picks the seed count for a ±3-point floor, and records the current bots' rungs.
    That record is the bar the new bot must clear.
  - Then: T6.
- **T16. Layer 1 of the play-through.**
  - The server-level seeded walk of 4.2 for all ten games. It saves the state corpus.
  - Done when it runs green against the fixed modes and fails on a planted refusal with no reason.
  - Then: T4 and T5.
- **T17. Layer 2 of the play-through.**
  - The vitest render sweep over the corpus for all ten boards.
  - Done when it fails on a planted unknown card kind. Then: T16.
- **T18. Split flavor from rules text.**
  - Add a flavor field, migrate each game (Cats first), serialize it apart, and show it on right-click only.
  - Done when the at-rest DOM of the corpus renders holds no flavor string. Then: T17.
- **T19. Word count at rest.**
  - The census of 4.3, one budget table per game, the introduction screens included.
  - It starts advisory and becomes a gate when the budgets are set. Then: T17 and T18.
- **T20. A per-card effect gate where none exists.**
  - Cats (60 cards), Depths (330), the Pokemon starter set (41), the rest of Yu-Gi-Oh, and Finance's FINM.
  - In Minecraft, build the board each skipped card needs, in place of skipping it.
  - Done when a census test fails for any card in a served deck that has neither a passing text-derived test nor a
    reviewed entry with its reason. Then: T1.
- **T21. The dead-field and dead-caller census as code.**
  - One script and one test per engine. Each lists card-side writes to fields the engine never reads, and every
    `apply_*` or `_fire_*` with no production caller.
  - It replaces the stale `audit_scp_orphan_triggers.py`. Done when a planted dead write fails it.
- **T22. A fire census per card from the ladder runs.**
  - Done when it lists every served-deck card the hard rung never plays, and a planted unplayable card shows up in
    the list.
  - Then: the game's ladder unit (T7 to T15).
- **T23. The wiki check.**
  - The join of 4.4, per game, as each wiki lands.
  - Done when a planted wiki text edit and a planted dead card each fail it. Then: T20 and T22.
- **T24. The introduction screens.**
  - Two screens. Every term on them links to the wiki glossary. The word budget of T19 applies.
  - Done when it fails on a third screen or an unlinked term. Then: T19.
- **T25. The Haiku rung.**
  - The decision cache, replay with no API call, a mocked-provider test (as in `test_cats_llm.py`), and the rung
    added to the ladder of each game that uses Haiku.
  - Then: T6.
