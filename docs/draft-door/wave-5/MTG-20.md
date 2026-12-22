# MTG-20: Kicker and optional costs as their own casts, the end-to-end checks wave 4 never ran, and the served cards still dead

Wave 5. Needs MTG-6b (the cast path), MTG-18 (card resolution and the card helpers) and MTG-19 (engine rules outside the cast path), all wave 4, all merged. Runs beside MTG-9 (the port; `game.py`, `turn.py`, `session.py`) and MTG-10 (the combat model); no file is shared. Later units that build on it: MTG-11 (wave 6: the new bot, whose fire census shows whether it kicks), MTG-14 (wave 8: the client's faces for the choices drawn plainly). Plan: `docs/draft-door/PLAN.md` §4.7 row MTG-20; §4.11 rows "MTG, Kicker as its own cast", "MTG, Badgermole Cub and Sunspine Lynx end to end", "MTG, Hired Claw and Sapling Nursery"; §4.12 items 36, 39, 48, 49 and 54, and 98's `murders_karlov_manor.py`. Brief written 2026-12-14. Every line number below was read at `ce560a848` (wave 4 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and for normal mechanics that work as printed. Six served cards have an optional additional cost (Burst Lightning, Firebending Lesson, Consult the Star Charts: kicker; Analyze the Pollen, Deadly Cover-Up: collect evidence; Requiting Hex: blight). Wave 4 made each card ask for it after the spell is already cast (MTG-18), because the cast path offers no optional cost. Under the rules you announce it as you cast (CR 601.2b), before targets, and pay it with the rest (CR 601.2h). This unit makes each its own cast. It also runs the three end-to-end checks wave 4's integration was given and never ran, fixes the search that loses Insatiable Avarice's card, and wires the served cards wave 4 found doing nothing.

What a player sees when it is done:

- **"Cast Burst Lightning (kicker {4})" beside "Cast Burst Lightning".** A card with an optional cost offers a second cast, only when that cost can be paid. Choosing it pays the cost with the spell's; the plain cast asks nothing. Today the plain cast opens a Yes/No prompt after the spell is cast (a `shockland` choice, `interceptor_helpers.py:6296-6326`), and the medium bot cast Burst Lightning 18 times without ever having {4} spare (MTG-18). The Magic client already offers a hand card's casts by name in its inspector (MTG-7), so no client change is needed.
- **Collect evidence and blight are paid as costs.** "Cast Deadly Cover-Up (collect evidence 6)" asks which graveyard cards to exile (mana value 6 or more in all); "Cast Requiting Hex (blight 1)" asks which creature of yours gets the -1/-1 counter. A bot seat picks with no question.
- **Insatiable Avarice's search keeps its card.** "Search your library for a card, then shuffle and put that card on top" puts the card on top after the shuffle. Today it goes on top and is shuffled away (`library_search.py:425-472`).
- **Nova Hellkite** deals 1 damage to target creature an opponent controls as it enters; **Mightform Harmonizer**'s landfall doubles the power of target creature you control until end of turn; **Monument to Endurance**'s Treasure can be sacrificed for mana. Each does nothing today.
- **Deadly Cover-Up** asks which of the cards with the exiled card's name to exile ("any number"); today it takes them all. **The Unagi of Kyoshi Island**'s "Ward—Waterbend {4}" lets the targeting player tap artifacts and creatures to help pay, as waterbend does; today it is paid in mana only (MTG-18).
- **Hired Claw and Sapling Nursery** read the engine's rules MTG-19 fixed, in place of their own workarounds. Nothing changes for a player.

What a caller sees: `tests/test_mtg_deck_census.py` fails on a served card whose optional cost no cast offers, and on a served card whose wrapped setup (a warp card's inner setup) does nothing; Badgermole Cub's and Sunspine Lynx's `KNOWN_GAPS` entries are gone, each after its end-to-end check; ruff F is clean on `murders_karlov_manor.py` and on the imports of `activated.py`, `combat.py` and `pipeline/core.py`.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §2.1 (the proof rule), §3.1 (the MTG row, last two entries), §3.5 (the wiki's behavior tests, which `tests/cards/mtg/` holds), §3.6 "Best reading", §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files"), §4.3 rows `priority.py`/`mana.py`, `combat.py`/`activated.py`, `pipeline/**`, `interceptor_helpers.py`, the 15 real-set files, `tests/test_mtg_deck_census.py`, `library_search.py`, `ChoiceModal.tsx`; §4.7 rows MTG-6b, MTG-18, MTG-19, MTG-20, MTG-11, MTG-14; §4.11's MTG rows; §4.12 items 36-54; §7 "Left as they are" (the Magic gaps of cards no served deck holds).
- Wave-4 briefs `wave-4/MTG-18.md` and `wave-4/MTG-19.md`, "The contracts with MTG-6b and MTG-18" (the `TAP` with `for_mana` and the `cant_be_prevented` damage).
- Wave-4 reports:
  - `reports/MTG-18.md`, whole: "The helpers as built" (`optional_cost_on_cast`, `optional_evidence_on_cast`, `counter_unless_paid`), "The ward helper", proof 6's fire check (Burst Lightning never kicked), "What the brief asked that I did not do".
  - `reports/MTG-19.md`: "The auto-pay events as built", step 5 (unpreventable damage), "Breaks for others".
  - `reports/MTG-6b.md`: "Spree as built", "Waterbend as built", the Insatiable Avarice strict xfail.
  - `reports/MTG-7.md`: "The labels as built", the warp offer (the inspector offers each cast of a hand card), "Breaks for others" (Nova Hellkite, Mightform Harmonizer, Monument's Treasure).
  - `reports/INTEGRATION.md`: "Magic" under "Breaks for others" and the closing's "Still open for wave 5".
- `docs/draft-door/games/mtg.md` §2 (lines 23-62).
- The code at `ce560a848`:
  - `src/engine/priority.py`: `get_legal_actions` `:1346`, the hand casts `:1362-1456` (the warp sibling `:1401-1426` is the model for a second cast of one card), `_ask_activation_cost` `:1164-1210` and `_bot_cost_pick` `:1305-1325` (the chooser for costs that need a pick: Blight among them), `_waterbend_helpers` `:1212`, `_waterbend_rest_payable` `:1240`, `_ask_waterbend_help` `:1254`, `_handle_cast_spell_sync` `:3181` (warp's branch `:3317-3324`; Spree's extra mana `:3371-3413`; the cost check `:3436-3451`), `_continue_cast_spell_with_additional_costs` `:3540`.
  - `src/engine/library_search.py`: `_execute_library_search` `:397-490` (the move loop `:425-466`, the shuffle `:471-472`), `_move_card_from_library` (`library_top` at `:581-584`), `_shuffle_library` `:605-609`.
  - `src/cards/interceptor_helpers.py`: `counter_unless_paid` `:935-988`, `make_ward` `:990-1013`, `make_granted_ward` `:1016-1075` (a custom cost counters outright, `:1044-1046`), `make_targeted_etb_trigger` `:2810`, `optional_cost_on_cast` `:6296-6326`, `collect_evidence` `:11461`, `optional_evidence_on_cast` `:11509-11548`.
  - The cards: Burst Lightning `foundations.py:10881-10890` (resolve `:3637-3642`); Firebending Lesson `avatar_tla.py:7133-7145`; Consult the Star Charts `edge_of_eternities.py:4664-4672` (resolve `:4625`); Requiting Hex `lorwyn_eclipsed.py:4785-4848`; Analyze the Pollen `murders_karlov_manor.py:7935-7944` (resolve `:4059`); Deadly Cover-Up `:7242-7250` (resolve `:3994-4057`); Hired Claw `bloomburrow.py:3397-3453`; Sapling Nursery `lorwyn_eclipsed.py:2611-2645`; Nova Hellkite `edge_of_eternities.py:598-601` and `:5677-5685`; Mightform Harmonizer `:3124-3142` and `:6194-6202`; Monument to Endurance `aetherdrift.py:5420-5474` (`_treasure` `:5420-5426`; another Treasure maker `:1002-1024`); The Unagi of Kyoshi Island `avatar_tla.py:2770` (its setup's ward) and `:6315-6324` (the definition); Insatiable Avarice `outlaws_thunder_junction.py:7372` (its search `:5046`).
  - `src/engine/turn_state.py:50-54` (`life_lost_this_turn`, which counts damage to a player since MTG-19).
  - `src/engine/pipeline/handlers/zone.py:661-787` (`_handle_create_token`: a token's `setup_interceptors` key runs, `:774-780`). Read only (HS-7's file this wave).
  - `tests/test_mtg_deck_census.py`: the docstring `:1-90`, `setup_shape` `:181-193`, `card_gaps` `:295-332`, `computed_gaps` `:383-385`, `KNOWN_GAPS` `:391-395`, `GAP_KINDS` `:397-400`, the checks `:585-691`.
  - `tests/test_mtg_cast_path_w4.py:246-249` (Avarice's strict xfail).
  - `tests/cards/mtg/`: the card tests of the cards above, and `test_mtg_card_tests_match_their_text.py`.
  - `frontend/src/components/actions/ChoiceModal.tsx:87-115` (the label rule) and `ChoiceModal.test.tsx:135-174`.
- The brief writer's probe `hd/w5/_plan/mtg/e2e_probe.py` in the run's scratch folder (step 0), and MTG-7's `hd/w4/MTG-7/treasure_probe.py`.

## Files you own

- `src/engine/priority.py`.
- `src/engine/library_search.py`.
- `src/cards/interceptor_helpers.py`: `optional_cost_on_cast` and `optional_evidence_on_cast` (deleted), `counter_unless_paid` and `make_granted_ward` (the waterbend ward), a Treasure helper if you add one (step 5).
- The real-set card files `src/cards/{bloomburrow,lorwyn_eclipsed,avatar_tla,edge_of_eternities,foundations,murders_karlov_manor,aetherdrift}.py`. `tarkir_dragonstorm.py` and `duskmourn.py` are in the row but need no change (step 7).
- `tests/test_mtg_deck_census.py`; `tests/test_mtg_cast_path_w4.py` (the Avarice mark only); `tests/cards/mtg/`.
- `src/engine/{activated,combat}.py` and `src/engine/pipeline/core.py`: unused imports only. Also `core.py`'s PREVENT step and `src/engine/mana.py` only if step 1's check of them fails.
- `frontend/src/components/actions/ChoiceModal.tsx` only if step 1's Spree check fails; new `frontend/src/components/actions/ChoiceModal.spree.test.tsx`.
- `src/engine/casting_costs.py`: only a new cost step, and only if step 3's picks need one (the checker's grant).
- New `tests/test_mtg_optional_costs_w5.py` (and `tests/test_mtg_end_to_end_w5.py` if you keep the end-to-end checks apart; the name is yours).
- Your report: `docs/draft-door/wave-5/reports/MTG-20.md`.

## Scope against the plan's row

1. **Dispelling Exhale is not served.** It is in none of the 8 served decks at `ce560a848` (the brief writer listed them from `src/decks/served.py`). By PLAN §7's rule for cards no deck serves, its "behold a Dragon" joins §7's list: name it in your report and change nothing in `tarkir_dragonstorm.py`.
2. **`make_ward`'s custom cost.** No served card has a non-mana, non-life ward but one: The Unagi of Kyoshi Island (one copy in Jeskai Control), "Ward—Waterbend {4}", which MTG-18 made a plain {4}. The row says to do the custom cost "if a served card has one", so this unit does The Unagi's (step 7.2). "Ward—Discard a card" (Duskmourn, unserved) still counters outright and joins §7; `duskmourn.py` is not changed.
3. **The census also judges a wrapped setup.** Nova Hellkite's and Mightform Harmonizer's dead effects sit in the inner setup of `make_warp_setup`, which the census never opens, so it missed them (MTG-7). The check that would have found them is added (step 4.2): a fix needs a test for its class (`CLAUDE.md`).
4. **The end-to-end checks are run through the real paths**, not a bare `ManaSystem`: a spell cast through the priority system with the Elves auto-paid, the Elves' `mana:0` activated by hand, damage dealt through the pipeline. The brief writer's bare-table probe (step 0) passes at the base, so the "only if it fails" files are expected unchanged.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **The Unagi's "Ward—Waterbend {4}"** is the served custom ward cost the row means.
- **`src/engine/casting_costs.py` is yours** if step 3's picks need a new cost step (no other wave-5 unit holds it). Change only that, and say why in your report.

## Do not touch

- `src/engine/game.py`, `src/engine/turn.py`, `src/server/**`, `src/ai/mtg/*`, `tests/ai/mtg/*`: MTG-9's and MTG-10's this wave.
- `src/engine/{stack,spree,warp,bending,cast_permission,turn_state,queries}.py` and every pipeline handler: read only. If a step needs one, stop that part and report it with the fix. `casting_costs.py` is yours only for step 3 ("Files you own").
- `src/engine/pipeline/handlers/{zone,misc}.py`: HS-7's this wave.
- `src/cards/custom/**` (ask 4), every unserved card's gap (PLAN §7), `tests/test_mtg_resolution_w4.py`, `tests/test_phase5b_*.py`, `tests/test_spree.py` and the other MTG test files no row gives you: a test your change flips there is named in your report with the expectation it should now hold (PLAN §4.2).
- Every frontend file but `ChoiceModal.tsx` (only if step 1 needs it) and your new vitest.
- `src/engine/types.py`, `CLAUDE.md`.

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Record the base and reproduce

1. Run the neighbours and keep the output: `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_deck_census.py tests/test_mtg_cast_path_w4.py tests/test_mtg_resolution_w4.py tests/test_mtg_engine_rules*.py tests/test_mtg_priority_rules.py tests/test_mtg_cost_choices.py tests/test_mtg_seat_choices.py tests/test_mtg_session_w4.py tests/test_ward.py tests/test_spree.py tests/test_phase5b_*.py tests/test_library_search*.py tests/cards/mtg tests/ai/mtg tests/server/test_client_state_snapshots.py`.
2. Record Magic: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`.
3. `PYTHONPATH=. python3 <run-scratch>/hd/w5/_plan/mtg/e2e_probe.py` prints, at `ce560a848`: `hand: green in pool 2`, `auto: paid True Elves tapped True green left in pool 1`, `lynx: Anti-Venom damage 3 counters {}`. These are bare-table probes; step 1 repeats them through the real paths.
4. Reproduce each break, with a short probe of your own each:
   - Burst Lightning in hand with 5 Mountains: `get_legal_actions` offers one cast; casting it opens a `shockland` Yes/No choice.
   - Insatiable Avarice's search mode with a known library: the chosen card is not on top afterwards (the strict xfail at `tests/test_mtg_cast_path_w4.py:246-249` fails the same way).
   - Nova Hellkite entering (cast for its mana cost) with an opposing 1/1: the 1/1 is untouched. Mightform Harmonizer and a land entering: no creature's power changes.
   - MTG-7's `hd/w4/MTG-7/treasure_probe.py`: `engine: []` (the Treasure is offered no action). The cause, read by the brief writer: the token `_treasure` makes has no card definition and no rules text the engine parses, so no ability is registered (`aetherdrift.py:5420-5426`).
   - Deadly Cover-Up with evidence, the opponent holding two copies of the exiled card's name: both are exiled with no question.
   - The Unagi targeted by an opponent who has {3} and an untapped creature: the ward counters (it asks only for mana).
   - The census, with `setup_shape` also reading a warp card's inner setup (`inspect.getclosurevars(setup).nonlocals["inner_setup"]`): Nova Hellkite's inner setup is all-inert and Mightform Harmonizer's is part-inert; Quantum Riddler's is live (the brief writer's census at `ce560a848`).
   - `ruff check --select F --output-format concise` on `murders_karlov_manor.py` prints 13 findings (11 unused imports, F841 `leaving_id` at `:748`, F821 `PendingChoice` at `:2012`), and on `activated.py`, `combat.py` and `pipeline/core.py` 6 (`activated.py:39`, `combat.py:18` ×2, `:21`, `:27`, `core.py:325`). Count it on every other file you will edit, so you add none.

### Step 1. The three end-to-end checks

Each through the real path, in `tests/test_mtg_end_to_end_w5.py` (or a section of your optional-cost test file):

1. **Badgermole Cub, auto-paid.** Badgermole Cub and an established Llanowar Elves on the battlefield, one Forest, and a {1}{G} creature spell in hand, at the controller's main phase. Cast it through the priority system (`get_legal_actions`, then `_execute_action`, as the server's loop does): auto-pay taps the Elves with `TAP {object_id, for_mana: True}` (MTG-19), and one {G} is left in the pool afterwards (the Cub's).
2. **Badgermole Cub, by hand.** The same table: activate the Elves' `mana:0` as a person's action; the pool holds {G}{G}.
3. **Sunspine Lynx.** With Lynx on the battlefield, 3 damage dealt to Anti-Venom, Horrifying Healer through the pipeline marks 3 damage and puts no +1/+1 counter on it (its prevention is skipped, MTG-19's `cant_be_prevented`). A guard: with Lynx gone, the same damage becomes three counters.
4. **Spree through `ChoiceModal`** (`ChoiceModal.spree.test.tsx`): render a `spree` pending choice with MTG-6b's options (`{"id": "0", "index": 0, "label": "+ {1}{U} — Counter target spell.", "mode_cost": "{1}{U}"}` and its siblings, min 1, max 3), click two rows and Confirm: `onSubmit` receives their ids (`["0", "2"]`). Then, in Python, a person in a server session casts Three Steps Ahead and answers the mode prompt with those ids through `handle_choice`: each chosen mode's target is asked, then the spell is on the stack and resolves as printed. Run vitest through hd-bots' linked `node_modules` with your own `cacheDir` and `--minWorkers 1 --maxWorkers 2` (MTG-7's report, top, gives the scratch vite configs it used).
5. A check that fails is fixed in its file (`mana.py` for the Cub, `pipeline/core.py`'s PREVENT step for the Lynx, `ChoiceModal.tsx` for Spree), with the check as its regression test.
6. Then delete `('MTG::Badgermole Cub', 'partial')` and `('MTG::Sunspine Lynx', 'partial')` from `KNOWN_GAPS` (`:393-394`). `test_every_gap_of_a_served_card_is_named` must still pass, so neither card may compute a gap.

### Step 2. Insatiable Avarice's search keeps its card (`library_search.py`)

1. In `_execute_library_search`, for `destination == "library_top"` with `shuffle_after`, shuffle the library without the chosen cards first, then put them on top in the order chosen ("search, then shuffle and put that card on top"). Every other destination keeps today's order.
2. Read each caller of `library_top` (`git grep -n "library_top" -- src/cards/*.py`: `bloomburrow.py:5002`, `outlaws_thunder_junction.py:5046`, `foundations.py:5290` with `shuffle_after=False`, `spider_man.py:867`) against its card's printed text, and list in your report each one whose result changes. A card whose text puts the card on top after the shuffle wants the new order.
3. **Regression test**: `test_insatiable_avarice_search_mode_puts_the_card_searched_on_top` loses its strict xfail mark (`tests/test_mtg_cast_path_w4.py:246-248`) and passes; show it failing at the base. Add one direct test of `_execute_library_search` with `library_top` and `shuffle_after=True` under a fixed `rng_seed`.

### Step 3. An optional cost is its own cast (`priority.py`, the six cards)

1. **Read the costs from the printed text**, as warp's cost is read (`parse_warp_cost`, the model): `Kicker <mana>` and "As an additional cost to cast this spell, you may <cost>." with `<cost>` one of `collect evidence N` and `blight N`, the two the served cards print. One parser, in `priority.py`, returning the cost's kind and its numbers; an optional cost it cannot read is no cast (step 4 catches it).
2. **Offer it.** In `get_legal_actions`'s hand casts (`:1362-1456`), beside a card's plain cast, add one `CAST_SPELL` per optional cost that can be paid now, with an `ability_id` of its own (for example `"hand:kicker"` and `"hand:additional"`) and a description that names it ("Cast Burst Lightning (kicker {4})", "Cast Deadly Cover-Up (collect evidence 6)", "Cast Requiting Hex (blight 1)"). Payable means: the spell's cost plus the kicker can be paid (`_can_cast` with the sum, as warp checks its cost); the caster's graveyard holds cards of total mana value N or more; the caster controls a creature to blight. The target rule is the plain cast's: a spell with no legal target is offered neither way.
3. **Cast it.** In `_handle_cast_spell_sync`, the optional `ability_id` adds the kicker to the mana paid (as Spree adds its modes' costs, `:3371-3413`), or adds the pick the cost needs before the spell goes on the stack: which graveyard cards to exile, which creature takes the counter. Ask the pick through the chooser the activation path uses for chosen costs (`_ask_activation_cost`, `:1164-1210`, which knows Blight; a person gets a pending choice, a bot seat `_bot_cost_pick`, `:1305-1325`); collect evidence is a new kind of pick there, its bot pick `collect_evidence`'s greedy one. The pick comes before the spell's targets would be asked when they are not supplied, and nothing is paid until both are known (CR 601.2b-h). If this needs a new cost step in `casting_costs.py`, add it there (the checker's grant) and say why in your report.
4. **The mark.** Every cast of these cards sets the mark its resolve reads on the spell's object before the `CAST` event: `kicked` (Burst Lightning, Firebending Lesson, Consult the Star Charts read it), `evidence_collected` (Analyze the Pollen, Deadly Cover-Up), and for Requiting Hex one name you choose, its resolve changed to read it. True for the optional cast, False for the plain one, so a card recast after it left the stack carries no old mark.
5. **Delete the askers.** The six cards lose their CAST-listening askers (`optional_cost_on_cast` in Burst Lightning, Firebending Lesson and Consult the Star Charts; `optional_evidence_on_cast` in Analyze the Pollen and Deadly Cover-Up; Requiting Hex's own `requiting_hex_setup`), and the two helpers are deleted once nothing calls them (grep first, as "Rules" says).
6. **Tests** (`tests/test_mtg_optional_costs_w5.py`; each card's own test in `tests/cards/mtg/` follows the new cast), each failing at the base:
   - for each of the six cards: with the optional cost payable, `get_legal_actions` lists the plain cast and the optional one, named; without it, only the plain cast; the plain cast opens no prompt and resolves unpaid;
   - a person who chooses the optional cast pays it (mana; or the cards or creature they pick, asked before the spell is on the stack) and the spell resolves paid (Burst Lightning deals 4; Firebending Lesson 5; Consult the Star Charts keeps two; Analyze the Pollen finds a creature; Requiting Hex gains 2; Deadly Cover-Up exiles by name);
   - a bot seat (in `ai_players`) whose action handler takes the optional cast pays it with no question, its picks by `collect_evidence` and `_bot_cost_pick`;
   - the optional cast comes before targets: Burst Lightning's kicked cast with no target supplied asks its target after the kick is chosen and before anything is paid.
7. **The fire check** (reported, not gated): MTG-18's `hd/w4/MTG-18/fire_check.py` in the run's scratch folder (48 medium-bot games), rerun at your head. Report how often each optional cast was offered and taken. The legacy bot choosing to kick is MTG-11's; this unit makes the choice exist.

### Step 4. The census (`tests/test_mtg_deck_census.py`)

1. **A new gap, `optional_cost`**: a served card whose plain text holds "Kicker" or "As an additional cost to cast this spell, you may" and for which, in a position where the cost can be paid (lands enough, a graveyard of high mana values, a creature), `get_legal_actions` offers no cast that names it. Add it to `GAP_KINDS` and the docstring. **Planted-fault tests**: a card definition built in the test with "As an additional cost to cast this spell, you may forage." has the gap; one with "Kicker {1}" does not.
2. **Wrapped setups**: `card_gaps` judges a setup that wraps another (`make_warp_setup`'s `inner_setup`) by its inner setup too, so an inert or part-inert inner setup is a gap. **Planted-fault test**: a warp card built in the test whose inner setup returns `[]` has the gap. With step 5 done, no served card has it.
3. Run the census; it passes with `KNOWN_GAPS` empty of the Cub and the Lynx (step 1.6).

### Step 5. The served cards that do nothing

1. **Nova Hellkite** (`edge_of_eternities.py:598-601`): "When this creature enters, it deals 1 damage to target creature an opponent controls." A targeted enters trigger (`make_targeted_etb_trigger` with `target_filter='opponent_creature'`, `:2810`, fits), inside `make_warp_setup` as now; with no target, nothing. Cast for its warp cost the trigger fires too.
2. **Mightform Harmonizer** (`:3124-3142`): "Landfall — Whenever a land you control enters, double the power of target creature you control until end of turn." Target creature you control gets +X/+0 until end of turn, X its power as the trigger resolves.
3. **Monument to Endurance's Treasure** (`aetherdrift.py:5420-5426`): the token carries "{T}, Sacrifice this token: Add one mana of any color." as an ability the engine offers, through the token payload's `setup_interceptors` key (`zone.py:774-780` runs it; `zone.py` is not yours) or a Treasure helper in `interceptor_helpers.py` that both Treasure makers of `aetherdrift.py` use (`:1002-1024` too). The ability is a mana ability auto-pay does not take: a person sacrifices a Treasure by choosing it (MTG-7's client keeps a mana action whose source auto-pay does not tap).
4. **Tests** in `tests/cards/mtg/` (each the card's behavior test, `@covers` its sentence, `text_sha` unchanged since the text does not change), each failing at the base: the Hellkite's 1 damage kills an opposing 1/1, cast either way; the Harmonizer turns a 3/3 into 6/3 until end of turn when a land enters; Monument's Treasure is offered its ability, and using it sacrifices the Treasure and adds one mana of the colour chosen.

### Step 6. Hired Claw and Sapling Nursery on the engine's reads

1. **Hired Claw** (`bloomburrow.py:3397-3453`): "Activate only if an opponent lost life this turn" reads `life_lost_this_turn(<opponent>, state) > 0` for any opponent (`turn_state.py:50-54`; MTG-19 made damage to a player count). Delete the card's own listener (`opponent_loses` and `remember`, `:3422-3434`, and the interceptor that registers them, `:3449-3451`) and its `turn_data` key; `an_opponent_lost_life` (`:3436-3437`) reads the engine's tally instead.
2. **Sapling Nursery** (`lorwyn_eclipsed.py:2635-2640`): register the printed "{1}{G}, Exile this enchantment" (MTG-19's parser reads it) and delete the comment that explains the workaround.
3. **Tests**: each card's existing card test passes unchanged (they are the guards), and one new test each: Hired Claw's ability is offered after 1 combat damage to the opponent and after a `LIFE_CHANGE` loss, and not before either; Sapling Nursery's ability is offered and paying it exiles the enchantment.

### Step 7. Deadly Cover-Up's count and The Unagi's ward

1. **Deadly Cover-Up** (`murders_karlov_manor.py:3994-4057`): "search its owner's graveyard, hand, and library for any number of cards with that name and exile them": the caster chooses which of the cards found (min 0, max all); a bot seat takes all. "That player shuffles, then draws a card for each card exiled from their hand this way" counts only the hand cards chosen. **Test**, failing at the base: with three copies found, the caster exiles the two chosen and the opponent draws one for the one exiled from hand.
2. **The Unagi of Kyoshi Island's "Ward—Waterbend {4}"** (`avatar_tla.py:2770`): the targeting player pays {4}, and may tap their untapped artifacts and creatures to help, each paying {1}, as MTG-6b's waterbend does (`_waterbend_helpers`, `_ask_waterbend_help`). Give `counter_unless_paid` (or the ward helper) a waterbend option: the payer is asked whether to pay, then which helpers to tap; a bot seat taps what makes no mana first, as `_bot_cost_pick` orders waterbend helpers. Unpaid, the spell is countered. **Test**, failing at the base: an opponent with {3} untapped and an untapped creature pays the ward by tapping the creature, and the spell resolves.
3. "Ward—Discard a card" (unserved) and Dispelling Exhale's behold (unserved) are not changed (Scope items 1 and 2); name both for §7.

### Step 8. Lint

1. Delete the unused imports at `activated.py:39` (`field`), `combat.py:18` (`Enum`, `auto`), `:21` (`CardType`), `:27` (`Step`; the functions that use it import it locally) and `pipeline/core.py:325` (`process_pending_triggers as _process`, if `_process` is unused there). Check first that nothing imports these names from these modules (`git grep -n "from src.engine.combat import\|from .combat import" HEAD -- src tests scripts`: only `src/engine/__init__.py:96`, which takes the combat classes).
2. `murders_karlov_manor.py`'s 13: the 11 unused imports go; `leaving_id` (`:748`) goes or is used as its function means; `PendingChoice` (`:2012`) is imported. That card, Unscrupulous Agent, is unserved and also reads a hand key the engine does not have (`f"{target_opp}_hand"`, `:1993`): leave its behaviour, and name it for §7.
3. Proof: `ruff check --select F` prints nothing on `murders_karlov_manor.py` and nothing from the import rules on the three engine files; `python3 -c "import src.engine; import src.cards; import src.server.main"` exits 0.

## Open items the planner gave this unit

Reproduce each first (step 0).

| # (§4.12) | Item | Found by | Step |
|---|---|---|---|
| 36 | The three Magic end-to-end checks were never run | MTG-19, MTG-6b, MTG-18, MTG-7, the closing | 1 |
| 39 | A card searched and put on top is shuffled away (Insatiable Avarice) | MTG-6b | 2 |
| 48 | Nova Hellkite's and Mightform Harmonizer's triggers return `[]`; Monument's Treasure has no action | MTG-7 | 5 (and 4.2, the census that missed them) |
| 49 | Deadly Cover-Up asks no count; Dispelling Exhale's behold; a custom ward cost | MTG-18 | 7 |
| 54 | Unused imports in `activated.py`, `combat.py`, `pipeline/core.py` | MTG-19 | 8.1 |
| 98 | Ruff F findings in `murders_karlov_manor.py` | the wave-4 closing | 8.2 |
| §4.11 | Kicker as its own cast; the census check for a dead optional cost | the wave-4 checker | 3, 4.1 |
| §4.11 | Hired Claw and Sapling Nursery onto MTG-19's reads | MTG-19 | 6 |

## Proofs

Run each from your worktree root with `PYTHONPATH=.`; give the command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head.** PLAN §4.2's form: `git diff <base>..HEAD -- <the step's source files> | git apply -R`, run the tests, `git checkout -- <those files>`. Paste both runs for steps 2 to 8, with each base failure's assertion. Step 1's checks are guards if they pass at the base; say so in their docstrings.
2. **The census**: `tests/test_mtg_deck_census.py` passes; `KNOWN_GAPS` holds neither the Cub nor the Lynx; the two planted-fault tests of step 4 fail with their gap removed from the census (show it with the census rule reversed in a scratch copy).
3. **The card tests**: `python3 -m pytest -q -p no:cacheprovider tests/cards/mtg` passes, `test_mtg_card_tests_match_their_text.py` included.
4. **The client**: `npx vitest run src/components/actions/ChoiceModal.spree.test.tsx src/components/actions/ChoiceModal.test.tsx` with your `cacheDir`; `npx tsc --noEmit`; and, if `ChoiceModal.tsx` changed, the boards that mount it pass (`GameView`, `MCGameView`, `HSGameView`, `HSGameBoard`, `games/depths`, `MCGameBoard`) and `npx vite build` succeeds.
5. **The neighbours** of step 0.1: each passes, or its change is named with its cause and the expectation it should now hold.
6. **Nothing deleted has a caller**: `git grep -n "optional_cost_on_cast\|optional_evidence_on_cast\|requiting_hex_blighted" HEAD -- .claude .codex scripts prompts src frontend/src tests` prints nothing.
7. `scripts/ci_quick.sh --base <wave-5 base> mtg` escalates (shared engine files); show it green by suite_diff.
8. **suite_diff** (PLAN §2.1) against the base files the run's prompt names. Each difference is one of: your new ids, all passed; Avarice's id, skipped (strict xfail) to passed; the `[mtg]` recording, changed on purpose; a card test you rewrote to the new cast (named); any other id, named with its cause and the expectation it should now hold. Rerun each other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- Every card's rules text and `text_sha`; every served card not named here.
- The plain cast of every card; Spree, warp, flashback and the other alternative casts; MTG-5's cost choices and MTG-6b's waterbend for abilities.
- Every other game's play and recording.
- `counter_unless_paid`'s and `make_ward`'s signatures and behaviour for a mana or life ward.

## Recordings

The Magic recording deals UB to both seats, and UB holds Deadly Cover-Up and Requiting Hex: their optional casts are new offers, the recorder's human sends each offered action once per step, and the bot sees new legal actions. Expect the recording to change. Record Magic to scratch after steps 3 and 5 and at your head, compare with step 0's, every snapshot and path, and name each difference with its cause and step. Run all ten recording tests at your head: every mode but Magic passes. Do not commit a recording; list `test_client_state_matches_recording[mtg]` as changed on purpose (PLAN §4.2). MTG-9 changes the Magic recording this wave too.

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names: wave 4 merged on `hd-bots`, `ce560a848`, where this brief's line numbers were read. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base or planted-fault run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no compatibility alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write; run the full suite once, at the end, for suite_diff. Step 3.7's fire check is the only set of games you run, under `nice -n 19`. Vitest through a linked `node_modules` sets its own `cacheDir`, and passes `--minWorkers` with `--maxWorkers` (PLAN §4.2). Start no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`).
- **Deleting a name.** Grep the HEAD tree first: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing, `hd/base5/base.xml` and `hd/base5/base_direct.txt` in the run's scratch folder, made at `ce560a848`; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run and a Mac run only with a Mac run.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with the lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Step 0's reproductions, and the same probes at your head.
- The end-to-end checks: each one's result, and whether a fix was needed (and where).
- As built: the optional-cost parser (kinds and numbers), the `ability_id`s and descriptions, where the cost and its pick are paid, the marks each card reads; the census's two new rules; the Treasure's ability and where it is registered; the waterbend ward.
- The `library_top` callers whose result changed (step 2.2).
- Step 3.7's fire counts.
- Every test id added, deleted or changed in outcome, with the reason and the expectation it should now hold.
- Each difference in the Magic recording, with its cause and step; the other nine recordings' result.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include, for PLAN §7: Dispelling Exhale's behold, "Ward—Discard a card", Unscrupulous Agent's hand key.
