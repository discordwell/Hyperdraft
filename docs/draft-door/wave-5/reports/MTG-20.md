# MTG-20 report: optional costs as their own casts, the three end-to-end checks, and the served cards that did nothing

Branch `hd-w5/MTG-20`, base `876b2401914e0e6478f44cd9dac55ba9a194e253` (hd-bots, wave 5). Brief: `docs/draft-door/wave-5/MTG-20.md`. `<scratch>` below is `hd/w5/MTG-20` in the run's scratch folder, outside the repository. Python ran from the worktree root with `PYTHONPATH=.`; the client from `frontend/` with hd-bots' `node_modules` linked (not committed) and a scratch vitest config whose `cacheDir` is in `<scratch>/vite`. Code head: `b60c9e89ec747769ef1cb32a861abf29b4b9be52`; this report is the commit after it.

## What a player or a caller sees now

- **"Cast Burst Lightning (kicker {4})" beside "Cast Burst Lightning"**, offered only when {4} more can be paid. Taking it pays the kicker with the spell; the plain cast asks nothing and is not kicked. The same for Firebending Lesson (kicker {4}) and Consult the Star Charts (kicker {1}{U}).
- **"Cast Analyze the Pollen (collect evidence 8)", "Cast Deadly Cover-Up (collect evidence 6)" and "Cast Requiting Hex (blight 1)"**, offered when the graveyard holds the mana value or the caster controls a creature. Taking one asks which graveyard cards to exile (mana value N or more in all; fewer is refused) or which creature of yours takes the -1/-1 counter, before the targets, and pays it with the mana. A bot seat picks with no question.
- **Insatiable Avarice's search keeps its card**: the card found sits out the shuffle and goes on top after it.
- **Nova Hellkite** deals 1 damage to target creature an opponent controls as it enters, cast for its cost or its warp cost. **Mightform Harmonizer**'s landfall gives target creature you control +X/+0 until end of turn, X its power. **Monument to Endurance's Treasure** is offered "{T}, Sacrifice this token: Add {W}" (one action per colour); using it sacrifices the Treasure and adds that mana. Auto-pay never takes it.
- **Deadly Cover-Up** asks which of the cards with the exiled card's name to exile (any number; a bot takes all), and the player draws one for each taken from their hand.
- **The Unagi of Kyoshi Island's "Ward—Waterbend {4}"**: after "Pay {4}", the targeting player is asked which artifacts and creatures to tap to help, each paying {1}; mana pays the rest.
- **Hired Claw** reads the engine's life-lost tally, so a loss before it entered this turn counts too. **Sapling Nursery** registers its printed "{1}{G}, Exile this enchantment". Nothing else changes for a player.
- **A caller**: `tests/test_mtg_deck_census.py` has the gap `optional_cost`, and judges a warp card by the setup it wraps. `KNOWN_GAPS` is empty: Badgermole Cub's and Sunspine Lynx's entries are gone, after their end-to-end checks. `ruff check --select F` is clean on `murders_karlov_manor.py`, `activated.py`, `combat.py` and `pipeline/core.py`.

## Commits (in order)

| commit | step | subject |
|---|---|---|
| `4099fa2893ff2659d2d6f198e394b87aa64e8c80` | 1 | test(mtg): run the three end-to-end checks wave 4 left, and clear their census entries |
| `44f246dc02b8b756b8053cc8cf7979a85ba13740` | 2 | fix(engine): a search that shuffles and puts the card on top keeps the card on top |
| `fc23779472ac10baedd0cf6583e8f47d82349adb` | 3 | feat(engine): an optional cost is a cast of its own, announced before targets |
| `70442869fa705f1803ca124b524cac76d907f175` | 3 | test(mtg): say that the no-target offer check is a guard |
| `05a45d2dd0dbf3d252f7a18268b3860763539a1a` | 5 | fix(cards): Nova Hellkite, Mightform Harmonizer and Monument's Treasure do what they print |
| `f2cec36f3ae6e21400c8ef31758041ce1b9c5bb0` | 4 | test(mtg): the census fails a dead optional cost and judges a warp card by its inner setup |
| `abaea9a04edc7c549bdaf599dc88522a02de5e4b` | 6 | refactor(cards): Hired Claw and Sapling Nursery read the engine's rules, not their own copies |
| `1ab01d16bf4df395ef19760e278bf5471027e0db` | 6 | test(mtg): Hired Claw's loss-before-it-entered case has no other Claw out |
| `a63570d0cf3aba3c92e767a218f292c695e876be` | 7 | fix(cards): Deadly Cover-Up's caster chooses the copies, and The Unagi's ward can be waterbent |
| `b60c9e89ec747769ef1cb32a861abf29b4b9be52` | 8 | chore(engine,cards): delete the unused imports and clear murders_karlov_manor's ruff F findings |

Step 5 was committed before step 4: with step 4's wrapped-setup rule and the two cards still inert, the census fails (proof 2 shows it), so each commit stays green this way.

## Files changed (base to code head, added / removed)

| file | + | − |
|---|---:|---:|
| `frontend/src/components/actions/ChoiceModal.spree.test.tsx` (new) | 53 | 0 |
| `src/cards/aetherdrift.py` | 3 | 28 |
| `src/cards/avatar_tla.py` | 5 | 7 |
| `src/cards/bloomburrow.py` | 3 | 21 |
| `src/cards/edge_of_eternities.py` | 30 | 10 |
| `src/cards/foundations.py` | 1 | 3 |
| `src/cards/interceptor_helpers.py` | 57 | 83 |
| `src/cards/lorwyn_eclipsed.py` | 4 | 46 |
| `src/cards/murders_karlov_manor.py` | 46 | 38 |
| `src/engine/activated.py` | 1 | 1 |
| `src/engine/combat.py` | 2 | 3 |
| `src/engine/library_search.py` | 11 | 1 |
| `src/engine/pipeline/core.py` | 0 | 2 |
| `src/engine/priority.py` | 229 | 35 |
| `tests/cards/mtg/mtg_card_kit.py` | 7 | 4 |
| `tests/cards/mtg/test_mtg_cards_aetherdrift.py` | 19 | 0 |
| `tests/cards/mtg/test_mtg_cards_avatar_tla.py` | 28 | 9 |
| `tests/cards/mtg/test_mtg_cards_bloomburrow.py` | 30 | 0 |
| `tests/cards/mtg/test_mtg_cards_edge_of_eternities.py` | 57 | 3 |
| `tests/cards/mtg/test_mtg_cards_foundations.py` | 10 | 14 |
| `tests/cards/mtg/test_mtg_cards_lorwyn_eclipsed.py` | 23 | 5 |
| `tests/cards/mtg/test_mtg_cards_murders_karlov_manor.py` | 52 | 13 |
| `tests/test_mtg_cast_path_w4.py` (the Avarice mark) | 0 | 3 |
| `tests/test_mtg_deck_census.py` | 101 | 7 |
| `tests/test_mtg_end_to_end_w5.py` (new) | 232 | 0 |
| `tests/test_mtg_optional_costs_w5.py` (new) | 322 | 0 |

`src/engine/casting_costs.py`, `src/engine/mana.py`, `pipeline/core.py`'s PREVENT step and `ChoiceModal.tsx` are unchanged: no step needed them (below).

## Step 0: the reproductions, and the same probes at head

`<scratch>/repro.py` (the brief's probes; at head it answers the new questions with their first option), `<scratch>/treasure_probe.py` (MTG-7's, reading `treasure_token` once `_treasure` is gone) and the brief writer's `e2e_probe.py`. Base: every source change reversed in this worktree (`git diff <base>..HEAD -- src | git apply -R`), restored after (`status after restore: []`).

| probe | base | head |
|---|---|---|
| Burst Lightning, 5 Mountains | `offers ['Cast Burst Lightning']`; the cast opens `('shockland', 'Burst Lightning: pay kicker {4} to deal 4 damage instead of 2?', [True, False])` | `offers ['Cast Burst Lightning', 'Cast Burst Lightning (kicker {4})']`; the cast opens nothing |
| Insatiable Avarice, search for the Forest | `top now Mountain` | `top now Forest` |
| Nova Hellkite, printed and warp, opposing Bear Cub | `bear ... damage 0 \| asked []` both ways | `bear ... damage 1 \| asked ["Deal 1 damage to target creature you don't control"]` both ways |
| Mightform Harmonizer, a Forest enters | `asked [] \| bear power 2 -> 2` | `asked ['Mightform Harmonizer: double the power of target creature you control until end of turn'] \| bear power 2 -> 4` |
| Deadly Cover-Up with evidence, two Shocks in the opponent's hand | asked evidence, then "exile a card ..., and every card with its name"; `hand copies exiled ['EXILE', 'EXILE']` | asked evidence (the cast), the graveyard card, then "exile any number of the cards named Shock found"; the first answer taken: `['EXILE', 'HAND']` |
| The Unagi, the caster has 3 Islands and a Bear Cub | `asked [] \| shock zone GRAVEYARD \| unagi damage 0` (countered) | `asked [('counter_unless_paid', 'Pay {4}, or Shock is countered?'), ('tap', 'The Unagi of Kyoshi Island: tap artifacts and creatures to help (each pays {1})')] \| unagi damage 2 \| helper tapped True` |
| Treasure (MTG-7's probe) | `engine: []`, `client: []` | `engine` and `client`: `mana:0:W` … `mana:0:G`, "Activate Treasure: {T}, Sacrifice this token: Add {W}." …; `taps_when_paying: [False]` |
| The census's inner setups | Nova Hellkite inner `inert`, Mightform Harmonizer inner `part`, Quantum Riddler `live` | all three `live` |
| `e2e_probe.py` | `hand: green in pool 2`, `auto: paid True Elves tapped True green left in pool 1`, `lynx: Anti-Venom damage 3 counters {}` | the same |
| Ruff F (`<scratch>/ruff.base.txt`) | `murders_karlov_manor.py` 13 (the 11 imports, F841 `leaving_id`, F821 `PendingChoice`); `activated.py:39`, `combat.py:18` ×2, `:21`, `:27`, `core.py:325`: 6 | 0 on all four |

The other files edited were counted at the base (165 findings, line numbers dropped, `<scratch>/ruff_others.base.findings`); at head `comm -13` with them prints nothing: no finding added.

## The end-to-end checks (step 1)

All four passed at the base, so none needed a fix, and `mana.py`, `pipeline/core.py`'s PREVENT step and `ChoiceModal.tsx` are unchanged. Each test says it is a guard.

1. **Badgermole Cub, auto-paid** (`tests/test_mtg_end_to_end_w5.py::test_an_auto_paid_llanowar_elves_with_badgermole_cub_adds_the_extra_green`): Cub, established Llanowar Elves and a Forest; Grizzly Bears cast with `get_legal_actions` then `_execute_action`. The Elves are tapped with `TAP {object_id, for_mana: True}` (from `state.event_log`), and one {G} is left in the pool. Passed.
2. **Badgermole Cub, by hand** (`..._a_hand_tapped_llanowar_elves_with_badgermole_cub_adds_two_green`): the Elves' offered `mana:0` taken: {G}{G}. Passed.
3. **Sunspine Lynx** (`test_damage_dealt_while_sunspine_lynx_is_out_gets_past_anti_venoms_prevention`, guard `test_without_sunspine_lynx_anti_venom_turns_the_damage_into_counters`): 3 damage through `Game.emit`: 3 damage marked, no counter; without the Lynx, 0 damage and three +1/+1 counters. Passed.
4. **Spree through ChoiceModal**: `ChoiceModal.spree.test.tsx` renders MTG-6b's three options (min 1, max 3), clicks rows 1 and 3 and Confirm: `onSubmit` gets `['0', '2']`. In Python (`test_a_person_casts_three_steps_ahead_with_the_mode_ids_the_modal_sends`) a person in a `GameSession` casts Shock, then Three Steps Ahead, and answers the mode prompt with `["0", "2"]` through `handle_choice`: the counter mode's `target` is asked next (only the Shock offered), the spell resolves: the Shock is countered (the bot stays at 20), two cards drawn and one discarded. Passed.

Then `KNOWN_GAPS` lost both entries; `test_every_gap_of_a_served_card_is_named` passes (neither card computes a gap).

## As built

**The parser** (`priority.parse_optional_cost(text) -> OptionalCost | None`, lru-cached): `^Kicker\s+((?:\{[^}]+\})+)` gives `OptionalCost("kicker", mana=<cost>)`; `^As an additional cost to cast this spell, you may (collect evidence|blight) (\d+)\.` gives `OptionalCost("collect_evidence" | "blight", amount=N)`. Anything else ("Kicker—Sacrifice ...", "you may forage") is not read, so no cast names it (the census catches a served one). `OptionalCost` carries `ability_id`, `words`, `mark` and the `CostStep` its pick uses.

**The casts.** `get_legal_actions` adds, after a hand card's plain cast:

| cost | `ability_id` | description | offered when |
|---|---|---|---|
| kicker | `hand:kicker` | `Cast Burst Lightning (kicker {4})` | `_can_cast` with the spell's cost plus the kicker, and the card's additional-cost plan payable with the kicker as extra mana |
| collect evidence N | `hand:additional` | `Cast Deadly Cover-Up (collect evidence 6)` | the plain cast is offered and `collect_evidence(caster, N)` finds a pick |
| blight N | `hand:additional` | `Cast Requiting Hex (blight 1)` | the plain cast is offered and the caster controls a creature |

`mana_cost` on the offer is the total. The target rule is the plain cast's (the same filter drops both when no target exists).

**Where it is paid.** `_handle_cast_spell_sync` refuses an optional `ability_id` the card does not have or a card not in hand. For a picked cost with no `optional_cost_pick` in `action.data`, it asks first (`_ask_optional_cost_pick`), before the target prompt; the answer re-enters the cast. The kicker's mana is added to the cast's extra mana (beside Spree's), so it is checked and paid with the spell's. In `_continue_cast_spell_with_additional_costs`, right after the mana is paid and before the spell goes on the stack, `_pay_optional_cost` emits the pick's events (an `EXILE` per graveyard card, or a `COUNTER_ADDED` of N -1/-1 counters) and sets the mark. Nothing is paid before the targets are known.

**The chooser.** The activation path's `_ask_activation_cost` is now a thin caller of `_ask_chosen_cost(player_id, source, step, candidates, needed, go_on)`, which both paths use. It learned `collect_evidence`: options are the graveyard cards labelled "Name (mana value)", min 1, max all, a validator that refuses a pick under N ("Choose cards with total mana value N or more"), and the bot's pick is `collect_evidence`'s greedy one. Blight is the activation path's own step (a bot blights its toughest creature, `_bot_cost_pick`); with one creature it is paid without asking, as for an ability. `casting_costs.py` needed no new step: the picks are `CostStep(kind=...)` values the chooser reads, not steps of the cast's cost plan.

**The marks**, set on the spell's object on every cast of a card with an optional cost (True only on the optional cast): `kicked` (Burst Lightning, Firebending Lesson, Consult the Star Charts), `evidence_collected` (Analyze the Pollen, Deadly Cover-Up), `blighted` (Requiting Hex, whose resolve now reads it). Deleted: `optional_cost_on_cast`, `optional_evidence_on_cast` (`interceptor_helpers.py`), `requiting_hex_setup` and its `requiting_hex_blighted`; the six cards have no setup now.

**The census's two new rules** (`tests/test_mtg_deck_census.py`, docstring updated):
- `optional_cost`: a served card whose plain text holds "Kicker ..." or "As an additional cost to cast this spell, you may ...", and for which no cast of it from hand names that cost (`optional_cost_offered`: precombat main, six of each basic land, three Craterhoof Behemoths in the graveyard, a Grizzly Bears on each side, a card in each library; the card's own name is ignored in the match). In `GAP_KINDS`.
- Wrapped setups: `wrapped_setup(fn)` reads `inspect.getclosurevars(fn).nonlocals["inner_setup"]`, and `setup_shape` gives a wrapper its inner setup's shape when that is not `live`, so an inert inner setup is `unwired` and a part-inert one `partial`.

**The Treasure**: `interceptor_helpers.treasure_token(controller, source_id)` builds the `CREATE_TOKEN` event; its `token_data` carries `setup_interceptors=_treasure_rules`, which `zone.py`'s token handler runs and which gives the token a `CardDefinition` with `"{T}, Sacrifice this token: Add one mana of any color."`. The engine reads its mana ability from that text (`mana_abilities`); `ManaSystem._auto_pay_abilities` skips a cost that sacrifices the source, so auto-pay never takes it and MTG-7's client keeps the action. Both of `aetherdrift.py`'s Treasure makers use it (Monument to Endurance's mode, Rocketeer Boostbuggy's attack trigger); `aetherdrift._treasure` is deleted.

**The waterbend ward**: The Unagi uses `make_ward(obj, custom_cost="Waterbend {4}")` (signature unchanged). `make_granted_ward` reads a custom cost "Waterbend {N}" and calls `counter_unless_paid(..., mana_cost="{4}", waterbend=True)`; any other custom cost counters outright as before. With `waterbend`, the cost is payable when `PrioritySystem.waterbend_payable` holds (the cost less one generic per helper that makes no mana, payable by mana). After "pay", `PrioritySystem.ask_waterbend_help` (the activation's chooser, split out of `_ask_waterbend_help`, which now calls it) asks the `tap` choice (min 0, max the generic part, the rest-payable validator); the helpers are tapped with `TAP` events and mana pays the rest. A bot taps what makes no mana first. Mana and life wards are unchanged.

**Deadly Cover-Up**: after the graveyard card is chosen and exiled, the cards with its name in the owner's graveyard, hand and library are offered (labels "Shock (hand)", min 0, max all, the bot's pick all); the chosen ones are exiled, the library shuffled, and the player draws one per card taken from the hand. With no other copy, nothing more is asked.

## Step 2.2: the callers of `library_top`

| caller | text | result |
|---|---|---|
| `outlaws_thunder_junction.py:5046` Insatiable Avarice (served) | "search your library for a card, then shuffle and put that card on top" | changed: the card stays on top (it was shuffled away) |
| `bloomburrow.py:5002` Fountainport Bell (not served) | "search your library for a basic land card, reveal it, then shuffle and put that card on top" | changed the same way, as its text says |
| `foundations.py:5290` Campus Guide, `spider_man.py:867` Spider-Bot (not served) | the same words | unchanged: `shuffle_after=False` and their own rider shuffles and puts the card back on top |

## Step 3.7: the fire check (reported, not gated)

`<scratch>/fire_check_w5.py` runs MTG-18's `hd/w4/MTG-18/fire_check.py` (48 games, medium bots, 30-turn cap) at head under `nice -n 19`, counting each optional cast in a legal list and each cast that reached the stack: `48 games in 119 s`, 41 ended (`<scratch>/fire.head.json`).

| card | games offered | offers | optional casts taken | plain casts |
|---|---:|---:|---:|---:|
| Burst Lightning | 1 | 1 | 0 | 21 |
| Firebending Lesson | 4 | 11 | 5 | 6 |
| Consult the Star Charts | 3 | 6 | 1 | 8 |
| Analyze the Pollen | 0 | 0 | 0 | 2 |
| Deadly Cover-Up | 3 | 14 | 1 | 0 |
| Requiting Hex | 3 | 8 | 2 | 5 |

The cards of steps 5 to 7 in the same games (games used / games with an event from it): Nova Hellkite 17/17, Mightform Harmonizer 1/1, Monument to Endurance 5/3, a Treasure's ability 1/1, Hired Claw 11/11, Sapling Nursery 3/3, The Unagi 2/2. Consult the Star Charts was used in 5 games and had events in 4; `<scratch>/consult_probe.py` finds the fifth (Jeskai Control against Azorius, seed 3): its CAST is followed by a `COUNTER` of it, so it was countered. Whether the bot holds mana to kick is MTG-11's.

## Proofs

1. **Each regression test fails at the base and passes at the head** (`<scratch>/proof.sh <name> "<source files>" <tests>`: `git diff <base>..HEAD -- <files> | git apply -R`, the tests, `git checkout -- <files>`, `status after restore: []` each time, then head). Steps share files, so a reversal from the base reverses the earlier steps in those files too; step 7 is also shown with its own commit reversed.
   - Step 2 (`library_search.py`): base `2 failed` — Avarice: `assert <Plains> in [<Swamp>]` (the card searched is not drawn); the direct test: `AssertionError: 1 ... assert '6bd9f9f9' == '8e056c8a'` (seed 1: another card on top). Head `2 passed`.
   - Step 3 (`priority.py`, `interceptor_helpers.py` and the five card files): base `37 failed, 1 passed` (the one is `test_a_spell_with_no_legal_target_is_offered_neither_way`, a guard, so said). First assertions: offer tests `assert [(None, 'Cast...t Lightning')] == [(None, 'Cast...kicker {4})')]` and the like for each card; plain-cast tests `assert (PendingChoice(choice_type='target', ... 'Requiting Hex: blight 1 ...` (a prompt where none is wanted); kicked and bot and order tests `Burst Lightning is not offered: ['Pass priority', 'Cast Burst Lightning', ...]` (no `hand:kicker` offer); the card tests `assert ['Cast Burst Lightning'] == ['Cast Burst ...(kicker {4})']`, `assert PendingChoice(choice_type='shockland', ... 'Firebending Lesson: pay kicker {4} ...`, `assert ['Cast Requiting Hex'] == ['Cast Requit...x (blight 1)']`, `assert ['Cast Analyze the Pollen'] == ['Cast Analyz... evidence 8)']`, `Deadly Cover-Up is not offered`. Head `38 passed` (`<scratch>/proof_step3.txt`, `step3.base.full`).
   - Step 5 (`edge_of_eternities.py`, `aetherdrift.py`, `interceptor_helpers.py`): base `3 failed` — Nova Hellkite and Mightform Harmonizer `answers left unused` (no target asked), the Treasure `assert [] == ['mana:0:W', ... 'mana:0:G']`. Head `3 passed`.
   - Step 6 (`bloomburrow.py`, `lorwyn_eclipsed.py`): base `1 failed, 3 passed`: Hired Claw's new test fails (`AssertionError: opp ... assert False is True`: a loss before it entered does not count). Its card test, Sapling Nursery's card test and Sapling Nursery's new test pass at both: guards, as the brief says (nothing changes for a player there). Head `4 passed`.
   - Step 7: from the base (all eight source files reversed) `2 failed`; with only commit `a63570d0c` reversed `2 failed`: Deadly Cover-Up `answers left unused` (no count asked) and The Unagi `answers left unused` (no "pay" offered with {3} and a creature). Head `2 passed`.
   - Step 1's checks pass at the base (guards, so said in the file docstring).
   - **Passed.**
2. **The census**: `tests/test_mtg_deck_census.py` `24 passed`; `KNOWN_GAPS` is empty. With the `optional_cost` rule removed in a scratch copy, the forage spell's test fails (`assert None == 'no cast names its optional cost: "forage"'`) and the Kicker {1} spell's still passes (it is the no-gap case). With the wrapped-setup rule removed, the warp test fails (`assert 'live' == 'inert'`). With step 5's `edge_of_eternities.py` change reversed in this worktree, the census at head fails on the served cards: `assert ['MTG::Nova Hellkite'] == []` (inert setup) and `('MTG::Mightform Harmonizer', 'partial')` among the unnamed gaps (`<scratch>/proof2_census*.txt`). **Passed.**
3. **The card tests**: `python3 -m pytest -q -p no:cacheprovider tests/cards/mtg` → `85 passed`, `test_mtg_card_tests_match_their_text.py` included; no `text_sha` changed. **Passed.**
4. **The client**: `npx vitest run --config <scratch>/vite/vitest.config.mts --minWorkers 1 --maxWorkers 2 src/components/actions/ChoiceModal.spree.test.tsx src/components/actions/ChoiceModal.test.tsx` → `Test Files 2 passed (2)`, `Tests 8 passed (8)`; `npx tsc --noEmit` exit 0. `ChoiceModal.tsx` did not change, so the boards and `vite build` were not rerun. **Passed.**
5. **The neighbours** of step 0.1 (plus the two new files): base `923 passed, 3 xfailed`; head `972 passed, 2 xfailed` (`<scratch>/neighbours.{base,head}.txt`). The 49: 48 new ids and Avarice's xfail now passing. No id failed. **Passed.**
6. **Nothing deleted has a caller**: `git grep -n "optional_cost_on_cast\|optional_evidence_on_cast\|requiting_hex_blighted" HEAD -- .claude .codex scripts prompts src frontend/src tests` prints nothing (exit 1); so does `git grep -n "requiting_hex_setup\|aetherdrift import _treasure\|opponent_lost_life:" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. The unused imports had no importer (`git grep "from src.engine.combat import\|from .combat import\|... activated import ..."`: only class names). **Passed.**
7. `scripts/ci_quick.sh --base 876b2401914e0e6478f44cd9dac55ba9a194e253 --plan mtg` → `Shared code changed since 876b240... (src/cards/interceptor_helpers.py) — escalating from 'mtg' to 'full'.` The full run is proof 8's box run.
8. **suite_diff**: the whole suite on the Linux box at the code head (`SUITE_TOOLS=<run>/hd/base5 <run>/hd/remote_suite.sh <worktree> <scratch> after`; `after.head` = `b60c9e89ec747769ef1cb32a861abf29b4b9be52`): `249 failed, 16742 passed, 216 skipped, 157 xfailed, 50 warnings in 891.49s`, against the base's `249 failed, 16693 passed, 216 skipped, 158 xfailed`. `python3 <run>/hd/base5/suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt` → `17316 base ids, 17364 after, 49 differences`, and the direct-run files are identical (`diff` silent). The 49: **48 new ids, all passed** (the list under "Tests added"), and **1 changed**, `tests.test_mtg_cast_path_w4::test_insatiable_avarice_search_mode_puts_the_card_searched_on_top: skipped -> passed` (the strict xfail lost its mark, step 2). No other id differs, and no test file was deleted (`--deleted` empty). Reruns (`<scratch>/reruns.txt`): Avarice's id twice at the hd-bots checkout, `1 xfailed` both times; twice at head with every new id, `148 passed` both times. Nothing is flaky. **Passed.**
9. Step 8.3: `python3 -c "import src.engine; import src.cards; import src.server.main"` exits 0.

## Tests added, deleted or changed in outcome

- **New, all passed** (48): `tests/test_mtg_end_to_end_w5.py` (6: the five end-to-end tests and `test_a_library_search_to_the_top_with_a_shuffle_leaves_the_card_found_on_top`); `tests/test_mtg_optional_costs_w5.py` (32); in `tests/test_mtg_deck_census.py` `test_a_spell_whose_optional_cost_no_cast_offers_has_the_optional_cost_gap`, `test_a_kicker_spell_has_no_optional_cost_gap`, `test_a_warp_card_whose_inner_setup_does_nothing_is_unwired`; card tests `test_nova_hellkite_deals_1_to_an_opposing_creature_as_it_enters_cast_either_way`, `test_mightform_harmonizer_doubles_the_power_of_your_creature_until_end_of_turn_when_a_land_enters`, `test_monument_to_endurances_treasure_is_sacrificed_for_one_mana_of_the_colour_chosen`, `test_hired_claw_grows_after_combat_damage_or_a_life_loss_this_turn_even_one_before_it_entered`, `test_sapling_nursery_is_exiled_to_pay_its_printed_cost` (a guard), `test_deadly_cover_up_exiles_the_copies_its_caster_chooses_and_they_draw_for_those_from_their_hand`, `test_the_unagis_ward_is_paid_with_three_mana_and_a_creature_tapped_to_help`; and the vitest `ChoiceModal.spree.test.tsx` (1).
- **Changed outcome**: `tests/test_mtg_cast_path_w4.py::test_insatiable_avarice_search_mode_puts_the_card_searched_on_top`, strict xfail to passed (its mark removed; step 2).
- **Rewritten to the new cast, id kept** (passed at both commits before; each fails at the base as rewritten, proof 1): `test_burst_lightning_deals_2_or_4_when_kicked`, `test_firebending_lesson_deals_2_or_5_when_kicked`, `test_consult_the_star_charts_digs_lands_deep_and_keeps_two_when_kicked`, `test_requiting_hex_destroys_a_two_drop_and_gains_2_when_blighted`, `test_analyze_the_pollen_finds_a_creature_when_evidence_was_collected`, `test_deadly_cover_up_with_evidence_exiles_every_card_of_the_name` (also answers the count question with every copy). `test_the_unagi_wards_for_4_and_draws_two_off_their_second_draw` keeps its body; its docstring now says the ward is paid in mana when nothing can help. `mtg_card_kit.Table.cast` takes an `ability_id` to pick a cast (no caller changes without it).
- **Deleted**: none.
- **Changed in a file this unit does not own**: none (see proof 8).

## The recordings

- **Magic**: recorded to `<scratch>/mtg.base.json`, `mtg.step3.json` and `mtg.head.json`; each is byte-identical to the base (`cmp`). The brief expected Deadly Cover-Up's and Requiting Hex's optional casts to appear. In the recorded game only the bot holds them, and it could never pay them (`<scratch>/recording_scan.py` on the head recording: while holding Requiting Hex the bot controlled no creature; while holding Deadly Cover-Up it had at most 3 lands and a graveyard of mana value 5, Shoot the Sheriff and Stock Up). Nothing else the unit changed occurs in that game. So `test_client_state_matches_recording[mtg]` does **not** change, and nothing was re-recorded.
- **The ten recording tests at head** on this machine: `15 passed` (`<scratch>/snapshots.head.txt`): all ten modes, Magic included, and the five renumber tests.

## What the brief asked that I did not do, or did otherwise

- **Step order**: step 5 was committed before step 4 so that every commit is green (see Commits).
- **Proof 1 for shared files** reverses from the base, as asked; for step 7, whose base reversal also removes the evidence cast its test needs, the step's own commit is reversed too.
- **Step 6** has one test that fails at the base (Hired Claw: a loss before it entered now counts, as "an opponent lost life this turn" reads). Sapling Nursery's change has no effect a player sees, so its new test is a guard.
- **The Magic recording** did not change (above), so there is no difference to name.
- `casting_costs.py`, `mana.py`, `pipeline/core.py`'s PREVENT step and `ChoiceModal.tsx` needed no change (their checks passed; the picks needed no cost step).
- Everything else the brief asked was done.

## Breaks for others

- **MTG-11 (the bot):** the legacy bot took the optional cast in 9 of 40 offers (table above) and never kicked Burst Lightning (offered once in 48 games). It does not hold mana to kick.
- **MTG-14 (the client's faces):** the kicker `shockland` True/False prompt is gone. New or newly used choices: `collect_evidence` (options `{id, label: "Name (mana value)"}`, min 1, max all, refused under N, as the cast is announced); `blight` on a cast; a `tap` choice after `counter_unless_paid` "pay" for The Unagi's ward (min 0); Deadly Cover-Up's second `target` choice (min 0, max all, labels "Shock (hand)"). A hand card's casts now include "Cast X (kicker {4})" / "(collect evidence 6)" / "(blight 1)" (the inspector already offers each cast by its description, MTG-7).
- **MTG-9 (the port):** the cast path asks `collect_evidence` and `blight` picks mid-action on a `hand:additional` cast, before the targets; the ward asks `tap` after "pay". The port's `apply` must answer them.
- **PLAN §7 (unserved, left as they are):** Dispelling Exhale's "behold a Dragon" (Tarkir: Dragonstorm) is not offered; "Ward—Discard a card" (Spectral Snatcher, Duskmourn) still counters outright; Unscrupulous Agent (Murders at Karlov Manor) reads the hand key `f"{target_opp}_hand"`, which the engine does not have (its `PendingChoice` is now imported, its behaviour unchanged). Also met: every unserved real-set card with "Kicker {mana}" now gets a kicked cast and the `kicked` mark, but some never read it (Whoosh!, `spider_man.py`; the Foundations creatures whose kicker is an "engine gap" comment), and non-mana kickers ("Kicker—Sacrifice an artifact or creature", Final Fantasy) are not read by the parser; the other sets' Treasure makers (Bloomburrow, Lost Caverns, Outlaws, Wilds, Duskmourn, Foundations, Final Fantasy, Spider-Man, Lorwyn Eclipsed) do not use `treasure_token`, so their Treasures still have no ability; Insidious Roots still triggers on any card leaving the graveyard (its unused `leaving_id` went, its behaviour stayed).
