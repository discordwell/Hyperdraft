# MTG-5 report: the human seat chooses; refused moves say why

Branch `hd-w3/MTG-5`, base `7851c1f6f` (wave 3). `<scratch>` below is `scratchpad/hd/w3/MTG-5` in the run's scratch folder; `<run-scratch>` is the run's scratch folder. Every command ran from the worktree root with `PYTHONPATH=.`.

## What a player or caller sees now

- **A refused move says why and keeps priority.** The priority loop refuses an action that is not on the list it offered ("Shock can't be cast now", "Tapper's ability can't be activated now", "You can't play a land now") and an offered one that changes nothing ("Shock: nothing happened"). The same player keeps priority. `/action` returns the loop's answer. An action type the server does not route answers "Unknown action". `DECLARE_ATTACKERS`/`DECLARE_BLOCKERS` on `/action` answer "Choose attackers and blockers when the game asks for them". An action sent while a choice is open answers "Choose first: <the choice's prompt>".
- **Answering a choice keeps priority** (CR 117.3c). After a person picks Shock's target, the loop asks that person again with Shock on the stack. Before, the bot got priority first.
- **A person chooses attackers and blockers** through a `declare_attackers` / `declare_blockers` pending choice, answered on `/choice`. A refused declaration (a ground creature named to block a flyer) answers with the reason, and the choice stays open. Bot seats declare through `AIEngine`; the medium bot keeps a 2/2 home against an untapped 4/4.
- **Costs that need a choice ask for it.** The engine now asks which permanent to sacrifice or tap, which creature takes Blight's counters, which graveyard cards to exile, and which kind of counter to remove. It asks after the targets and before any cost is paid (CR 602.2b). A step with exactly as many candidates as it needs is paid without asking. All 17 abilities MTG-16 refused are now read.
- **Loyalty is counted once and offered once.** Ugin's text `+2` takes loyalty 6 to 8. A text `-3` takes 6 to 3, with or without the planeswalker workaround. Ral, Crackling Wit is offered only its two registered abilities.
- **Indestructible works in the priority loop's state-based check.** An indestructible 2/2 dealt 2 damage stays. One dealt 1 by deathtouch stays. One given -2/-2 dies.
- **The board shows printed keywords.** In a Magic game a real-set flyer is sent with `keywords: ["flying"]`, lowercase, with spaces ("first strike"), sorted.
- **Deleted:** `session._serialize_cats_state`, `"CATS_KNOCK_OVER"` in `_CATS_ACTION_TYPES`, `session.handle_hs_action`, `_get_attacks`, `_get_blocks`, the `SPECIAL_ACTION` choice placeholder, and the FBM helper `_xfail_until_cost_choice`.

## Commits

1. `bf785c5ce` step 1: delete session names nothing calls
2. `5b1e83470` step 2: a refused move says why and keeps priority
3. `277778151` step 2: split the open-choice refusal from the keeps-priority test
4. `9ed62f08b` step 3: await an async attack or block handler; one turn-start rule in combat (3.2 and 3.3; 3.1 not done, see "Not done")
5. `0ddcf4410` step 4: the human seat chooses its attackers and blockers
6. `215878f68` step 5: an activated ability's cost asks what pays it
7. `20dab87d5` step 6: a text loyalty ability counts once and is offered only without registered ones
8. `9e23664e6` step 7: lethal damage does not destroy an indestructible creature
9. `6a57e59a4` step 8: send the keywords the engine applies, printed ones too
10. `00d5dffe5` cleanup: pay an X=0 chosen cost without asking; simpler combat option helpers
11. this report

## Files changed

| File | Added | Removed |
|---|---|---|
| `src/engine/activated.py` | 151 | 55 |
| `src/engine/combat.py` (`_can_attack`'s turn-start rule, `_get_player_attacks`, `_get_player_blocks` only) | 12 | 18 |
| `src/engine/priority.py` | 165 | 27 |
| `src/server/session.py` | 191 | 58 |
| `tests/test_fae_but_mid_interceptors.py` (the four tests and the deleted helper only) | 26 | 15 |
| `tests/test_mtg_cost_choices.py` (new, 17 tests) | 387 | 0 |
| `tests/test_mtg_seat_choices.py` (new, 16 tests) | 426 | 0 |
| `tests/test_server_hearthstone_match_create.py` (the call and its comment) | 2 | 2 |
| `docs/draft-door/wave-3/reports/MTG-5.md` (new) | this file | 0 |

`src/server/modes/mtg.py` needed no change.

## Proofs

**1. Regression tests, base beside head.** For each step: `git diff 7851c1f6f..HEAD -- <the step's source files> | git apply -R`, then `python3 -m pytest -q -p no:cacheprovider -rA <the step's tests>`, then `git checkout -- <those files>`. `git status --short` was empty after each run. Head: `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_seat_choices.py tests/test_mtg_cost_choices.py` gives `33 passed in 2.01s`.

| Step (source reversed) | Base | Head | Base failures |
|---|---|---|---|
| 2 (`priority.py`, `session.py`) | 9 failed | 9 passed | crafted `activated:0` from the hand: `assert (True, 'Action accepted') == (False, "Tapper's ability can't be activated now")`; Shock with no mana: `(True, 'Action accepted') == (False, "Shock can't be cast now")`; offered no-op: `(True, 'Action accepted') == (False, 'Shock: nothing happened')`; unknown type `NOT_A_TYPE`: `(True, 'Action accepted')`; `CATS_KNOCK_OVER`: `(False, '...CATS_KNOCK_OVER')`; a land played: `(True, 'Action accepted') == (True, '')`; target answered: `the bot got priority before the caster: assert [1] == []`; open choice: `(False, 'Waiting for pending choice; use /choice')`; `/action` combat: `(False, 'Manual combat declarations are not supported via /action yet')` |
| 3 (`combat.py`) | 1 failed, 1 passed | 2 passed | async handlers: `TypeError: 'coroutine' object is not iterable`. The turn-start attack test passes at both (a guard: 3.2 keeps the rule) |
| 4 (`session.py`, `combat.py`, `priority.py`) | 5 failed | 5 passed | two of three attackers: `IndexError` (no choice was asked); the person's block: `assert [] == ['declare_blockers']`; flyer block: `'NoneType' object has no attribute 'choice_type'`; the bot's 2/2: `assert [AttackDeclaration(...)] == []` (it attacked); never answering: `assert 'action' == 'choice'` |
| 5 (`activated.py`, `priority.py`) | 12 failed | 12 passed | Vampiric Rites: activation returned `[ACTIVATE]`, nothing sacrificed; Trapper, Blight, "Sacrifice another" and the four FBM tests: `assert [] == ['activated:0']` (refused); exile and remove-counter: `'NoneType' object has no attribute 'id'` (no choice); one candidate and bot: `BATTLEFIELD == GRAVEYARD` |
| 6 (`priority.py`) | 3 failed | 3 passed | Ugin: `assert 10 == 8`; -3 without the workaround: `assert 0 == 3`; Ral: `['activated:0', 'activated:1', 'loyalty:0:1', 'loyalty:1:-3'] == ['activated:0', 'activated:1']` |
| 7 (`priority.py`) | 2 failed, 2 passed | 4 passed | `GRAVEYARD == BATTLEFIELD` for the indestructible 2/2 dealt 2 and the one dealt 1 by deathtouch. The -2/-2 and plain 2/2 tests are guards and pass at both |
| 8 (`session.py`) | 2 failed | 2 passed | Quantum Riddler: `assert [] == ['flying']`; `['first_strike', 'vigilance'] != ['first strike', 'vigilance']` |

**2. The four FBM tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_fae_but_mid_interceptors.py -k "brion_stoutarm or gristle_glutton or scarblade"`: `4 passed, 381 deselected`, no xfail. Whole file: `385 passed in 0.75s`. `python3 tests/test_fae_but_mid_interceptors.py` exits 0. At the base the four are `2 passed, 2 xfailed`.

**3. The probes at the head** (`<scratch>/probes.head.txt`):
- `<run-scratch>/hd/w2/_plan/pw_double.py`: Ral is offered `activated:0` and `activated:1` and no `loyalty:` action. Ugin's `loyalty:0:2` takes 6 to 8. At the base: Ral also offered `loyalty:0:1` and `loyalty:1:-3`, and Ugin went 6 to 10.
- `<run-scratch>/hd/w2/MTG-16/typed_sac.py`: `after paying: host BATTLEFIELD tapped False | fodder BATTLEFIELD`. The board has two candidates (Host and Fodder), so the activation now waits on a `sacrifice` choice, which this probe does not answer. `<scratch>/typed_sac_answer.py` is the same set-up answering with the Fodder: `pending choice: ('sacrifice', ['Host', 'Fodder'])`, then `host BATTLEFIELD tapped True | fodder GRAVEYARD`. At the base: `tapped True | fodder BATTLEFIELD`.
- `<run-scratch>/hd/w2/_plan/tap_ability_sick.py`: still `offered: []`. Step 3.1 is not done (see "Not done").
- `<run-scratch>/hd/w2/MTG-16/breaks_probe.py` case 2: still `GRAVEYARD`. That probe calls `Game.check_state_based_actions` in `game.py`, which ENG-RNG owns this wave and Minecraft alone calls in play. The same set-up through the priority loop's check, the one Magic runs (`<scratch>/breaks_probe_priority_sba.py`): `zone BATTLEFIELD`.
- `<run-scratch>/hd/w2/MTG-16/cost_census.py <scratch>/cost_census.head.json`: `abilities: 656 refused as unreadable: 0`. At the base: `refused as unreadable: 17`. Only the 17 refused abilities differ between the two files.
- `<scratch>/step0_probe.py` (step 0.4's reproductions). Base, then head:
  1. human attacks: `asked the human: action | Bear attacking: True` → `asked the human: choice | pending choice: declare_attackers | Bear attacking: False`
  2. unknown type: `(True, 'Action accepted') | priority now: bot | human passed: True` → `(False, 'Unknown action') | priority now: human`
  3. crafted `activated:0` from the hand: `(True, 'Action accepted') | card tapped: True | stack: 1` → `(False, "Tapper's ability can't be activated now") | card tapped: False | stack: 0`
  4. Shock's target: `bot asked with stack sizes: [1]`, Shock already resolved → `Shock zone: STACK | priority: human | bot asked with stack sizes: []`
  5. printed Flying: `sent keywords: []` → `['flying']`

**4. No AI seat is refused.** `PYTHONHASHSEED=0 python3 <scratch>/bot_games.py` plays bot against bot through a `GameSession`. The pairings are golgari against sc64 mono-red and azorius against mono_red, seeds 1-4, the medium bot, with a 40-turn cap. It counts every call of `PrioritySystem._refuse`:
```
golgari_midrange_netdeck vs sc64_2026_02_02_3rd_mono_red_aggro_netdeck seed 1: win P1 turns=13 time=0.9s refusals P1=0 P2=0 attackers_declared={'P1': 8}
... seed 2: win P1 turns=11 refusals P1=0 P2=0   seed 3: win P1 turns=13 refusals P1=0 P2=0   seed 4: win P2 turns=16 refusals P1=0 P2=0
azorius_simulacrum_netdeck vs mono_red_netdeck seed 1: win P2 turns=14 refusals P1=0 P2=0 attackers_declared={'P2': 5}
... seed 2: win P2 turns=12   seed 3: win P2 turns=30   seed 4: win P2 turns=12 (each refusals P1=0 P2=0)
refusals in all games: 0
```

**5. Nothing deleted has a caller.** `git grep -n "_serialize_cats_state\|handle_hs_action\|_get_attacks\b\|_get_blocks\b" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing (exit 1). Before the step-1 deletion, `CATS_KNOCK_OVER` was found also in `models.py:111` and `game.ts:71` (left for SRV-3), in `types.py:657` (an engine event type, not the action type) and in `tests/test_cats_server_smoke.py:293`. That test still passes: the request no longer reaches the Cats mode and is refused as "Unknown action" (step 2's check, which comes before the priority check).

**6. The neighbours.** The step-0 command at the head: `5 failed, 765 passed, 2 xfailed`. At the base it was `768 passed, 4 xfailed`. The five failures are the recording, two `test_mtg_engine_rules.py` tests and two `test_server_pending_choice_flow.py` tests, each named under "Tests whose outcome changed". The 2 xfails that pass now are Brion Stoutarm and Gristle Glutton.

**7.** `python3 -c "import src.server.main"` exits 0.

**8.** `scripts/ci_quick.sh --base 7851c1f6f986837a3fc74d52d7ca87354c597205 mtg` prints `Shared code changed since 7851c1f6f... (src/engine/combat.py) — escalating from 'mtg' to 'full'`, then `255 failed, 14486 passed, 205 skipped, 161 xfailed in 257.55s` and exits 1. The base suite has 249 failures (`base.pytest.log`); the 6 more are the six ids under "Tests whose outcome changed".

**9. suite_diff.** `run_suite.py` at `00d5dffe5` (`after.head`): `255 failed, 14486 passed, 205 skipped, 161 xfailed`. Then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`: `15074 base ids, 15107 after, 41 differences`. The direct-run files are identical to the base.
- 33 NEW, every one passed: the 16 ids of `test_mtg_seat_choices.py` and the 17 of `test_mtg_cost_choices.py`.
- 2 xfail → passed: `test_card_brion_stoutarm`, `test_card_gristle_glutton`.
- 6 passed → failed, each named below: the `[mtg]` recording, `test_engine_niche::test_exile_from_gy_cost_pays_and_exiles`, two in `test_mtg_engine_rules`, two in `test_server_pending_choice_flow`.

Each of the 8 changed ids ran twice at the base checkout (`hd-bots` at `7851c1f6f`), with `6 passed, 2 xfailed` both times. They ran twice at the head, with `6 failed, 2 passed` both times. None is flaky. The scarblade tests were rewritten and pass at both commits.

## The answer contract as built

- **Field.** `PrioritySystem.human_action_result: tuple[bool, str] | None`, `None` in `__init__`.
- **Cleared.** `GameSession._handle_action_body` clears it just before it resolves `_pending_action_future` with the person's action.
- **Set.** `PrioritySystem._answer` sets it only for a seat outside `ai_players`. A bot's answer would otherwise overwrite the person's before the session reads it: after a person passes, the bot acts with no `await` in between.
  - `(True, "")` after a PASS, and after an action that executed and changed something.
  - `(False, reason)` from `_refuse`, for an action that matches no offered `LegalAction` by type, `card_id`, `source_id` and `ability_id`, and for an action whose handler returned no event and left no choice, or a cast whose card stayed in its zone.
  - `_refuse` also calls `_notify_action_processed`, so the waiting request wakes. The same player keeps priority, and passes already made stay.
- **Read.** After the 5 s wait for the processed event and the 0.05 s yield, `_handle_action_body` returns the stored answer, or `(False, "The game did not take the move")` if none is stored.
- **The repeated-action guard stays.** Eight identical actions in a row become a PASS.
- **Reasons a player can get from `/action`:** "Game is already over.", "Action X is not valid for <mode> mode.", "Choose attackers and blockers when the game asks for them", "Unknown action", "Not your turn to act", "Choose first: <prompt>", "No pending action expected", "The game did not take the move", "<card> can't be cast now", "<card>'s ability can't be activated now", "You can't play a land now", "<card> can't be crewed now", "You can't do that now", "<card>: nothing happened".
- **A choice answered.** `_get_human_action` returns `None` once the person's pending choice is answered, by `/choice` or by the 300 s timeout fallback. The loop takes `None` from a seat outside `ai_players` as "ask again" and recomputes the legal actions. A `None` from a bot seat still fails as before.
- **`ActionValidator` is left in place.** It still exists in `priority.py` (end of the file). Nothing in `src` calls it, and `src/engine/__init__.py` (`:93`, `:213`) exports it.

## The combat requests as built (for MTG-7)

Both are engine `PendingChoice`s created with `game.create_choice` by the session's `_declare_attackers` / `_declare_blockers`. The session waits on them through the shared fields `_pending_choice_future`, `_pending_choice_player_id` and `_pending_choice_id`, for 300 s; on timeout it submits `[]`, so nothing is declared. `handle_choice` resolves them, and `finish_match` cancels the wait, which ends the loop. The recorder's choice branch answers each with `[]` (min 0).

| | `declare_attackers` | `declare_blockers` |
|---|---|---|
| player | the attacking person | the defending person |
| prompt | "Choose your attackers" | "Choose your blockers" |
| options | one per legal attacker × defender: `{"id": "<attacker_id>><defender_id>", "attacker_id", "defender_id", "label": "Hired Claw → Bot"}`. A defender is each opponent and each opponent's planeswalker (`"Hired Claw → Ugin"`) | one per legal blocker × attacker at this person: `{"id": "<blocker_id>><attacker_id>", "blocker_id", "attacker_id", "label": "Wall blocks Brute"}` |
| min / max | 0 / number of legal attackers | 0 / number of legal blockers |
| `source_id` | the person's player id | the person's player id |
| selection | option ids | option ids |
| validator refuses | one attacker named twice ("X can attack only once"); an attacker `_can_attack` refuses ("X can't attack now") | one blocker named twice ("X can block only one attacker"); the first refusal of `CombatManager.check_blocks`, for example "Storm Bird has flying: only a creature with flying or reach can block it", or the menace, shadow, tapped and can't-be-blocked lines |

A refused selection comes back on `/choice` as `(False, reason)`, and the choice stays open.

Today's `ChoiceModal` shows them, by reading of `frontend/src/components/actions/ChoiceModal.tsx`; this was not run in a browser. A choice type it does not know gets the header "Make a Choice" with the prompt under it. The options appear as a list of buttons showing `label`, selectable from `min_choices` to `max_choices`. There is no board highlighting and no attacker-to-defender pairing UI.

## The cost choices as built

**Phrases read.** `parse_activation_cost` reads each of the following into a cost step. Its seven-value return is unchanged. `ChosenCostStep` is a frozen `CostStep` subclass in `activated.py` that adds `another` and `card_subtype`.

| Phrase | Step kind | Cards |
|---|---|---|
| Sacrifice another creature / creature or enchantment / creature or artifact / artifact or creature / artifact or land | `sacrifice` (`another=True`, allowed types) | Agency Coroner, Ayli, Boneyard Desecrator, Hungry Ghoul, Immersturm Predator, Sawblade Skinripper, Umbral Collar Zealot, Phantom Train, Slagdrill Scrapper; FBM Brion Stoutarm |
| Tap another untapped creature you control | `tap` (`another=True`) | Wanderbrine Trapper (Lorwyn Eclipsed) |
| Blight N | `blight` (one creature you control takes N -1/-1 counters) | Gristle Glutton, Sting-Slinger (Lorwyn Eclipsed); FBM Gristle Glutton |
| Exile a(n)/N <creature type> card(s) from your graveyard | `exile_from_graveyard` (`card_subtype`) | FBM Scarblade Elite (Assassin), Scarblade Scout (Elf) |
| Remove a counter from this <permanent> | `remove_counter` (a choice of kind when there are several) | FBM Glen Elendra Guardian |
| Sacrifice a creature / a land (already read by `parse_cost_expression`, paid as nothing before) | `sacrifice` | Vampiric Rites, Ripchain Razorkin |
| Exile N / X [<card type>] cards from your graveyard (greedy before) | `exile_from_graveyard` | Winter, Cursed Rider, and any such cost |
| Tap N untapped <types> you control (already read) | `tap` | no registered ability uses it |

**How the cost is paid.** `cost_candidates` lists what can pay a step and how many picks it takes. `can_pay_activation` offers the ability only when enough candidates exist. `_handle_activate_registered_ability_sync` asks for each step after the target choice and before any cost is paid; each answer re-enters the activation with the picks in `action.data["cost_picks"]`. `pay_activation_cost(..., chosen=picks)` then pays with them. A step that needs no pick (X=0), or has exactly as many candidates as it needs, is paid without asking. The choice types are `sacrifice`, `tap`, `blight`, `exile_from_graveyard` and `remove_counter`. Their options are `{"id", "label"}`: a card's name, or "<kind> counter".

**Which seat answers.** A person, or an Ultra seat (detached from the engine's AI set), gets the pending choice and answers on `/choice`. A bot seat is answered inline: `pending_choice_helpers.create_choice_and_resolve` runs `heuristic_pick` from `_bot_cost_pick`, because Magic's turn manager registers no `make_choice` handler. That pick is the least valuable permanents for a sacrifice or a tap (tokens, then lowest mana value, then power, the ability's own permanent last), the toughest creature for Blight, a -1/-1 counter first, and else the first cards. Neither the loop's `_auto_choice_fallback` nor the session's `_handle_ai_choice` sees these choices. `test_a_bot_pays_its_choice_at_once_with_its_least_valuable_creature` shows it: no choice is left pending, the token is sacrificed and the 4/4 stays. The 8 bot games of proof 4 ran with no refusal.

**`cost_census.py`.** At the base, 656 abilities, 17 refused. At the head, 656 abilities, 0 refused. A changeling card does not count as "an Elf card": the engine has no reader of changeling. "Remove N counters" with N > 1 of any kind is not read and stays refused.

## Tests deleted

None. The helper `_xfail_until_cost_choice` is deleted; nothing uses it.

## Tests whose outcome changed

| Test id | Commit | Cause | Expectation it should now hold |
|---|---|---|---|
| `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[mtg]` | `5b1e83470`, `6a57e59a4` | changed on purpose (steps 2 and 8; see "The Magic recording") | the integration re-records |
| `tests/test_engine_niche.py::test_exile_from_gy_cost_pays_and_exiles` | `215878f68` | it asserts the greedy first-two exile; with three cards for a two-card cost a person is now asked | the activation returns `[]` and leaves an `exile_from_graveyard` choice (min = max = 2, the three cards as options); submitting two exiles exactly those and pushes the ability. Or make `p1` a bot seat, and two are exiled at once |
| `tests/test_mtg_engine_rules.py::test_cost_part_the_engine_cannot_read_is_kept_in_the_plan` | `215878f68` | it uses "Sacrifice another creature" as the example of an unread part, and step 5 reads that phrase | use a part still unread: `parse_activation_cost('{1}, Collect evidence 4')` gives `[('unreadable', 'Collect evidence 4')]` |
| `tests/test_mtg_engine_rules.py::test_ability_with_a_cost_part_the_engine_cannot_read_is_not_offered` | `215878f68` | same phrase; with a Fodder on the board the ability is now offered | register `"{T}, Collect evidence 4"` (or another unread part) and assert it is not offered |
| `tests/test_server_pending_choice_flow.py::test_session_human_pending_choice_unblocks_human_action_handler` | `5b1e83470` | it asserts the `SPECIAL_ACTION` placeholder | `_get_human_action` returns `None` after the choice is answered |
| `tests/test_server_pending_choice_flow.py::test_session_rejects_action_requests_while_waiting_for_choice` | `5b1e83470` | it asserts "pending choice" in the message | the message is `"Choose first: Scry 2"` |
| `tests/test_fae_but_mid_interceptors.py::test_card_brion_stoutarm`, `::test_card_gristle_glutton` | `215878f68` | strict xfail removed (this unit's scope) | pass as written |

`test_card_scarblade_elite` and `test_card_scarblade_scout` keep their ids. Each now checks both cases: with no Assassin (Elf) card in the graveyard the ability is refused, and with one it is offered, exiles that card and destroys the target. Both pass.

## The Magic recording

Recorded after each step (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.<step>.json`) and compared snapshot by snapshot and path by path (`<scratch>/rec_diff.py`):

- **Step 1:** none. All ten recording tests pass at `bf785c5ce`.
- **Step 2:** 148 of 160 snapshots differ, from decision point 6 on. At point 5 the scripted human answers the choice its Duress opened. At the base the `SPECIAL_ACTION` placeholder then counted as a pass, and point 6 was the beginning of combat. Now the human keeps priority in the main phase at point 6, and every later decision point moves by one. The scripted human's cast of Insatiable Avarice (offered, changes nothing) is refused with "Insatiable Avarice: nothing happened" where the base passed priority. Check: the step-2 head with the base `run_priority_loop` and the base placeholder put back (`<scratch>/rec_with_base_loop.py`) records byte for byte the base recording.
- **Steps 3, 4, 5:** none. Each recording equals the one before it, byte for byte. The seeded game puts no creature on the battlefield in its 80 decision points (9 turns), so neither declare step asks anyone and no chosen cost comes up.
- **Steps 6 and 7:** none. The step-8 recording differs from step 5's only in keywords.
- **Step 8:** 62 snapshots differ from step 5's (58 on hand cards and 4 on battlefield cards). Every difference is `keywords: []` → `["flying"]`.
- The final head's recording equals step 8's. Against the base: 148 of 160 snapshots differ, from the step-2 and step-8 causes above.
- The other nine recordings pass at the head.

No recording is committed.

## Not done

- **Step 3.1 and its regression test** (`can_pay_activation` reading `mana.summoning_sick` instead of the flag; MTG-8's hand-stamped probe offered its ability). Not done, because `summoning_sick` gets CR 302.6 wrong for {T} abilities where the flag gets it right. The rule is: under its controller's control continuously since **their** most recent turn began. `summoning_sick` asks whether the creature entered since the **current** turn began, and it does not see a change of control. The flag is set on a battlefield entry (`zone.py`) and on a change of control (`control.py:28`), and cleared at the controller's turn start (`turn.py`). `<scratch>/sick_rules_probe.py` runs the engine's turn-start lines, entry and `GAIN_CONTROL`:
  ```
  with summoning_sick:  A: entered on A's turn, now B's turn | offered to A: ['activated:0']   B: A gained control this turn | offered to A: ['activated:0']
  with the flag:        A: ... offered to A: []                                                  B: ... offered to A: []           (CR 302.6: none)
  ```
  The hand-stamped probe's state (flag True, entered before the stamp, controller active) is case B's state, where CR says not offered. So its expectation cannot hold without offering a stolen creature's {T}. The change would also flip 13 harness tests, which set the flag False and activate with no turn begun: 4 FBM tests, 2 in `test_activated_abilities.py`, 3 in `test_activated_x_cost.py`, 1 each in `test_engine_niche.py`, `test_activate_exhaust_trigger.py`, `test_phase5b_activated_targets.py` and `test_ward.py`. Steps 3.2 (`_can_attack` calls `summoning_sick`, the same rule it copied) and 3.3 are done.
- **Proof 3, `tap_ability_sick.py`:** still `offered: []`, for the reason above.
- **Proof 3, `breaks_probe.py` case 2:** still `GRAVEYARD`, because it runs `game.py`'s state-based check (ENG-RNG's file). The priority loop's check is fixed, as the variant probe shows.
- **Proof 3, `typed_sac.py`:** it never answers the new choice. The answered variant shows the Fodder sacrificed.
- **"`tests/test_mtg_engine_rules.py` must pass unchanged"** conflicts with step 5: two of its tests use "Sacrifice another creature" as the example of an unread cost (named above).
- **Proof 8** exits 1, as the base suite does (249 failures at the base).

## Breaks for others

- **The human mulligan (MTG-9).** `game._resolve_mulligans` calls the mulligan handler without awaiting it. Not touched here, per the brief.
- **`mana.summoning_sick` (MTG-17).** It reads printed types where `_can_attack` admits anything `is_creature` admits. It is also wrong under CR 302.6 on the opponent's turn and after a change of control, which it does not see. `<scratch>/breaks_probe2.py`: Llanowar Elves that entered on A's turn are offered `mana:0` to A on B's turn, and a Bear whose control A gained this turn can attack. Making it read "since its controller's most recent turn began" (the flag the engine keeps, or per-player turn stamps plus a control stamp) fixes mana, combat and a later 3.1 together.
- **A destroy effect on an indestructible creature (no owner).** `DESTROY` and `OBJECT_DESTROYED` both put an indestructible 2/2 in the graveyard (`<scratch>/destroy_indestructible.py`).
- **`ActionValidator`** in `priority.py` is unused but exported by `src/engine/__init__.py` (`:93`, `:213`); the first swap unit owns that file.
- **No block against an attack on a planeswalker.** `combat._declare_blockers_step` gives each defending player only the attackers whose `defending_player_id` is that player, and an attack on a planeswalker carries the planeswalker's id. `<scratch>/breaks_probe2.py` case 2 shows the defender is not asked to block (`asked: []`), and Ral goes from 4 to 2 loyalty. This unit owns only three functions of `combat.py`; no wave-3 owner.
- **Two more state-based checks ignore indestructible:** `Game.check_state_based_actions` (`game.py:454`, ENG-RNG; Minecraft and `breaks_probe.py` call it) and `mode_adapter.py:424` (MC-3).
- **Insatiable Avarice (Spree, MTG-6b).** Its cast is offered and changes nothing; it is now refused with "Insatiable Avarice: nothing happened" in the recorded game.
- **Changeling cards** do not count for a creature-type graveyard cost ("an Elf card"): no engine path reads changeling.
- **Coordinator, scope.** As the brief says, `combat.py`'s three functions moved from MTG-17 to this unit, and the human mulligan moved to MTG-9.
