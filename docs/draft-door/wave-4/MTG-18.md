# MTG-18: Spells resolve as printed, and the card helpers live once

Wave 4. Runs beside MTG-7, MTG-6b and MTG-19 (disjoint files). Depends on MTG-6 and MTG-17 (wave 3), both merged on `hd-bots`. Later units that need it: MTG-9 (W5, the port, which forks games these cards play in), MTG-11 (W6, the main-phase bot and the hints of served cards), MTG-15 (W9, the wiki, which reuses this unit's card tests). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-18, and §4.10 items 43, 49-53, 55, 60 and 67 (Tersa's random card), with the changes under "Scope against the plan's row". Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed and the badly written code torn out. Wave 3 wired the served decks' cards one by one (MTG-6) and, to do it, wrote the same helpers in several set files and worked around engine faults card by card. This unit fixes those faults where they live (the stack and the shared helpers), deletes the copies and the workarounds, and makes the served cards wave 3 left wrong do what they print.

What a player or a caller sees when it is done:

- **A permanent spell resolves by entering, and does nothing else.** Today a permanent with no `resolve` is given the stack's text resolver (`stack.py:775-777`), which runs a guess at its text as the spell resolves. Quantum Riddler (Azorius ×2, UB ×4, Simic ×4) draws a card from `draw_resolve` as it resolves; Doomsday Excruciator, Nova Hellkite, Sentinel of the Nameless City, Unholy Annex and Vivien Reid get `draw_resolve`, `damage_resolve`, `token_artifact_resolve`, `token_creature_resolve` and `destroy_resolve` (MTG-6's report). After: only an instant or a sorcery gets the text resolver, and the nine copies of `_permanent_spell_resolves_by_entering` MTG-6 wrote to dodge it are gone.
- **A spell's resolve is handed its X.** Today the stack item holds `x_value` (`stack.py:93`) and `resolve_top` never passes it (`:477-511`); Nature's Rhythm (Simic ×4) copies X onto the card as it is cast (`tarkir_dragonstorm.py:3466-3480`).
- **One helper per job.** Nine helpers MTG-6 wrote in two to nine set files each live once, in `interceptor_helpers.py`.
- **A modal spell keeps every target a mode picks.** `make_modal_resolve`'s `_target_handler` keeps the first pick of a requirement that takes two (`interceptor_helpers.py:11630`).
- **An extra land play works the turn it arrives.** `make_additional_land_play` grants it from the next `TURN_START` (`interceptor_helpers.py:1977-2027`); Icetill Explorer (Mono-Green ×3) adds it by hand (`edge_of_eternities.py:3008-3014`, `:3021-3022`).
- **Ward lets the spell's controller pay.** `make_ward` emits `COUNTER_SPELL_UNLESS_PAY` (`interceptor_helpers.py:982-1002`), which `game.py`'s counter glue counters with no chance to pay (`game.py:743-781`). Hexing Squelcher (Mono-Red ×4) and The Unagi of Kyoshi Island (Jeskai ×1) ask for their payment in their own code (MTG-6); every card that calls `make_ward` (26 calls in the real-set files) counters outright. After: one helper asks the controller, and counters only an unpaid spell.
- **Served cards draw from the game's RNG.** Tersa Lightshatter's random card (`tarkir_dragonstorm.py:3177`, `:3211`) and Consult the Star Charts' random order (`edge_of_eternities.py:4749`, `:4767`) use the global `random`, so a seeded game does not repeat.
- **Three Steps Ahead does what its card says.** Its stored modes are not the printed card's (MTG-6's reading, from memory: "+{1} — Counter target spell. +{3} — Create a token that's a copy of target artifact or creature you control. +{2} — Draw two cards, then discard a card."; stored: a pump, draw three, copy this spell, `outlaws_thunder_junction.py:4985-5136`, `:7200-7214`). Azorius ×4 and Izzet ×1.
- **Burst Lightning can be kicked.** It reads `kicked` (`foundations.py:3647-3652`) and nothing ever sets it, so it never deals 4 (Mono-Red ×4). Analyze the Pollen and Deadly Cover-Up (served) print an optional "collect evidence" cost that nothing asks for (`murders_karlov_manor.py:4011-4028`, `:7196-7201`).
- **Badgermole Cub adds its {G} and Sunspine Lynx's damage can't be prevented,** each with MTG-19's engine half (the contracts below).

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §2.1, §3.1 (the MTG row), §3.5 (the card behavior tests: `@card_test`, `@covers`, `text_sha`, the verb floor), §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files"), §4.3 (rows `interceptor_helpers.py`, the real-set files, `stack.py`, `tests/test_mtg_deck_census.py`, `src/engine/game.py`), §4.7 (rows MTG-6, MTG-6b, MTG-18, MTG-19, MTG-11), §4.9's "Global `random` in card code" rule, §4.10 (items 43, 47, 49-53, 55, 56, 58, 60, 67), §7 ("Left as they are": the unserved global-random draws, `becomes_copy_of`).
- `wave-3/MTG-6.md` step 2 (how a card test is written: `card_test`, `covers`, `play`, the real play path) and `wave-3/reports/MTG-6.md` whole (the cards, the workarounds, "Breaks for others", the helper table), `wave-3/reports/MTG-17.md` ("Breaks for others"), `wave-3/reports/ENG-RNG.md` (`_get_rng`), `wave-3/reports/INTEGRATION.md` ("Next owner of `src/engine/stack.py`", "Next owner of `src/cards/interceptor_helpers.py`", "MTG engine, no unit named").
- The code at `aeefe21f6`:
  - `src/engine/stack.py`: `StackItem` `:72-155` (`x_value` at `:93`), `resolve_top` `:425-530` (the resolve call `:477-511`), `SpellBuilder.cast_spell` `:734-778`, `_create_resolve_from_text` `:780` on.
  - `src/engine/priority.py:3305-3312` (the cast path builds its stack item with `SpellBuilder.cast_spell`). Read only.
  - `src/cards/interceptor_helpers.py`: the ward notes `:915-937`, `make_ward` `:938-1030`, the granted ward `_make_attached_ward_interceptor` `:8136-8197` (emits `COUNTER_SPELL_UNLESS_PAY` at `:8176`), `make_additional_land_play` `:1977-2027`, the turn-state re-exports `:6056-6060`, `collect_evidence` `:11210` on, `ModeSpec` `:11392`, `_coerce_modes` `:11418`, `make_modal_resolve` `:11434` on (`_target_handler` `:11615-11637`).
  - The set-file helpers to move (MTG-6's table): `_permanent_spell_resolves_by_entering` (`aetherdrift.py:5495`, `avatar_tla.py:5705`, `bloomburrow.py:2492`, `edge_of_eternities.py:4529`, `foundations.py:13790`, `lorwyn_eclipsed.py:5868`, `outlaws_thunder_junction.py:8598`, `tarkir_dragonstorm.py:1695`, `the_big_score.py:343`), `_resolving` (`edge_of_eternities.py:4702`, `lorwyn_eclipsed.py:79`, `spider_man.py:4625`, `tarkir_dragonstorm.py:3976`), `_mana_value` (`aetherdrift.py:3616` takes a cost string; `avatar_tla.py:1865`, `edge_of_eternities.py:4457`, `tarkir_dragonstorm.py:3461` take an object), `_target_ids` (`lorwyn_eclipsed.py:70` returns a flat list; `tarkir_dragonstorm.py:3986` a list of lists), `_optional_cost_on_cast` (`avatar_tla.py:5384`, `edge_of_eternities.py:4712`), `_may_discard_then` (`bloomburrow.py:3126`, `avatar_tla.py:5324`), `_left_battlefield` (`avatar_tla.py:1809`, `edge_of_eternities.py:4447`), `_exile_until_this_leaves` (`avatar_tla.py:1819` takes a predicate; `edge_of_eternities.py:4465` a `TargetRequirement`), `_discard_a_card` (`avatar_tla.py:5359`, `tarkir_dragonstorm.py:2290`).
  - The cards: Three Steps Ahead (`outlaws_thunder_junction.py:4985-5136`, `:7200-7214`); Insatiable Avarice (`:5141-5185`, `:7476-7483`, unchanged here); Burst Lightning (`foundations.py:3647-3652`, `:10804-10811`); Firebending Lesson (`avatar_tla.py:7318-7329`); Consult the Star Charts (`edge_of_eternities.py:4745-4793`); Analyze the Pollen (`murders_karlov_manor.py:4011-4028`, `:7886-7892`); Deadly Cover-Up (`:3992`, `:7196-7201`); Nature's Rhythm (`tarkir_dragonstorm.py:3466-3507`); Tersa Lightshatter (`:3173-3230`); Icetill Explorer (`edge_of_eternities.py:2995-3040`); Hexing Squelcher (`lorwyn_eclipsed.py:2299` on); The Unagi of Kyoshi Island (`avatar_tla.py:2836` on); It'll Quench Ya! (`avatar_tla.py`, grep its name); Badgermole Cub (`avatar_tla.py:1461-1465`, `:7638-7646`); Sunspine Lynx (`bloomburrow.py:3672-3704`); the other `COUNTER_SPELL_UNLESS_PAY` emitters (`lost_caverns_ixalan.py:5540`, `outlaws_thunder_junction.py:4772`, `tarkir_dragonstorm.py:1251`).
  - Read only: `src/engine/game.py:743-781` (the counter glue), `src/engine/turn_state.py:125-138` (`_get_rng`), `src/engine/pending_choice_helpers.py:221-272` (`create_choice_and_resolve`), `src/engine/spree.py:100-170` (`SpreeMode`) and `:287-330` (`make_spree_setup`), `src/engine/mana.py:1512-1532` (`ManaSystem.produce_mana`), `tarkir_dragonstorm.py:1749` (a card adding spendable mana through `st._game.mana_system`), `src/engine/pipeline/handlers/mana.py:8-17` (`MANA_PRODUCED` adds only to `player.mana_pool`, which nothing reads), `tests/cards/mtg/mtg_card_kit.py`, `tests/cards/mtg/test_mtg_card_tests_match_their_text.py`, `tests/test_mtg_deck_census.py:180-198`, `:294-352`, `:382-389`, `:620-652` (how the census computes gaps), `tests/test_ward.py`, `tests/test_phase5b_spell_copy.py:174-325`.

## Files you own

- `src/engine/stack.py`
- `src/cards/interceptor_helpers.py`
- The 15 real-set files: `src/cards/{aetherdrift,avatar_tla,bloomburrow,duskmourn,edge_of_eternities,final_fantasy,foundations,lorwyn_eclipsed,lost_caverns_ixalan,murders_karlov_manor,outlaws_thunder_junction,spider_man,tarkir_dragonstorm,the_big_score,wilds_of_eldraine}.py`.
- `tests/cards/mtg/` (the card tests and `mtg_card_kit.py`).
- New: `tests/test_mtg_resolution_w4.py`.
- Added by this brief (no wave-4 unit owns either, and this unit's change makes them false): `tests/test_ward.py` (its expectations become the rule: countered only when unpaid); `tests/test_phase5b_spell_copy.py`, only its five Three Steps Ahead tests (`:174-325`).
- Your report: `docs/draft-door/wave-4/reports/MTG-18.md`.

## Scope against the plan's row

Each change was made by the writer of the four wave-4 Magic briefs, who checked the code for it. The coordinator is told in the return.

1. **Kicker and optional additional costs come here, card-side, from MTG-6b.** The plan gives "kicker and optional additional costs are offered" to MTG-6b's cast path. Firebending Lesson and Consult the Star Charts ask for their kicker on their own `CAST` (`_optional_cost_on_cast`), and the helper first sets `kicked = False` (`avatar_tla.py:5403`). A cast-path kicker in MTG-6b's head would set `kicked` and then have the card's own prompt overwrite it and ask (and charge) again, and the card files are this unit's. So this wave fixes the served breaks card-side with the one moved helper: Burst Lightning's kicker, Analyze the Pollen's and Deadly Cover-Up's optional collect evidence. The cast-path offer (a kicked cast as its own legal action, chosen before targets, as CR 601.2b has it) waits for a unit that holds `priority.py` and the card files together: the wave-4 checker placed it on a new unit, MTG-20 (wave 5), with the census check for a served card's dead optional cost (Analyze the Pollen's and Deadly Cover-Up's went unseen); this unit adds no such check.
2. **The card halves of Badgermole Cub and Sunspine Lynx come here from MTG-19.** Their card code is in your files. MTG-19 builds the engine halves on the contracts below.
3. **`tests/test_ward.py` and the Three Steps Ahead tests of `tests/test_phase5b_spell_copy.py` are added** (above).
4. **Hired Claw keeps its own life-loss count and Sapling Nursery its "Exile this card".** MTG-19 makes the engine count damage as life lost and read "Exile this enchantment", but not at your base; switching the two cards would break them at your head. Leave both.

## The contracts with MTG-6b and MTG-19

Each contract is worded the same in every wave-4 Magic brief it concerns (MTG-6b, MTG-18, MTG-19). Build your half to its words; a change you need to one is reported, not made.

- **A creature tapped for mana.** A permanent tapped to pay its own mana ability's {T}, by hand or by auto-pay, is tapped by a `TAP` event whose payload holds `object_id` and `for_mana: True`, processed by the game's pipeline. A permanent tapped to pay another part of a cost (Gene Pollinator's "Tap an untapped permanent you control") gets a `TAP` event without `for_mana`. MTG-19 emits them from auto-pay; MTG-6b adds `for_mana` to the hand path. **Yours:** Badgermole Cub hears a `TAP` with `for_mana` whose object is a creature (current types, `queries.is_creature`) its controller controls, and adds {G} to that player's pool through the game's mana system (`state._game.mana_system.produce_mana(...)`, as `tarkir_dragonstorm.py:1749` does; a `MANA_PRODUCED` event alone adds to `player.mana_pool`, which nothing spends).
- **Damage that can't be prevented.** A `DAMAGE` event whose payload holds `cant_be_prevented: True` runs no PREVENT interceptor, so nothing prevents it. MTG-19 implements it in `pipeline/core.py`. **Yours:** Sunspine Lynx's setup adds a TRANSFORM interceptor, live while Lynx is on the battlefield, that sets `cant_be_prevented: True` on every `DAMAGE` event ("Damage can't be prevented." is global: every source, not Lynx's alone).
- **Spree's shape.** `SpreeMode`'s fields stay as at `aeefe21f6` (`name, extra_cost, effect_fn, description, targets_required, target_kind, legal_targets_filter`, `spree.py:107-147`), and `make_spree_setup` and `make_spree_resolve` keep their signatures. MTG-6b takes each chosen mode's targets at cast from `targets_required`, `target_kind` and `legal_targets_filter`. **Yours:** Three Steps Ahead's corrected modes use exactly those fields, and each `effect_fn(spell, state, targets)` reads its mode's targets as a list of ids, as today.
- **`make_modal_resolve`'s modes.** MTG-6b reads a modal spell's modes from its resolve's closure, the names `mode_specs` and `min_modes`, as the census does (`tests/test_mtg_deck_census.py:333-352`). **Yours:** keep both names in `make_modal_resolve`.

## Do not touch

- `src/engine/priority.py`, `spree.py`, `warp.py`, `cast_permission.py`, `casting_costs.py`, `bending.py`, `src/engine/__init__.py`, `tests/test_mtg_deck_census.py`, `tests/ai/mtg/*`, `tests/test_spree.py`, `tests/test_phase5b_otj_spree_final.py`: MTG-6b this wave.
- `src/engine/mana.py`, `activated.py`, `combat.py`, `turn_state.py`, `pipeline/core.py`, `pipeline/handlers/{zone,draw,control}.py`: MTG-19 this wave.
- `src/engine/game.py` (HS-6 this wave): the counter glue (`:743-781`) stays; `EventType.COUNTER_SPELL_UNLESS_PAY` stays (`types.py` is not edited).
- `src/server/**` and every frontend file: MTG-7 this wave.
- `src/cards/custom/**` (the owner's ask 4) and `src/decks/*.py` (no deck changes this wave; a card you cannot make work is reported, not cut).
- Every other existing test file. A test your change flips is named in the report with its cause and the expectation it should now hold (PLAN §4.2).

## Change

Do the steps in this order: the deletions first, then the fixes on the simpler base. Commit each green step on its own; for the cards, one card per commit.

### Step 0. Record the base and reproduce

At your base, before any edit:

1. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/cards/mtg tests/test_mtg_deck_census.py tests/ai/mtg tests/test_ward.py tests/test_phase5b_spell_copy.py tests/test_phase5b_otj_spree_final.py tests/test_spree.py tests/test_activated_x_cost.py tests/test_otj_interceptors.py tests/test_blb_interceptors.py tests/test_mtg_engine_rules.py tests/test_mtg_engine_rules_w3.py tests/server/test_client_state_snapshots.py` and keep the output (the neighbours list). `tests/test_blb_interceptors.py` has 33 failures at the base (MTG-6's report); keep their ids.
2. Record Magic: `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json`.
3. Write `<scratch>/text_resolver_census.py`: every served permanent (the census's `served_cards()`) with no `resolve`, the resolver `_create_resolve_from_text` gives it, and the events that resolver emits when the card resolves in a small game. Run it into `text_resolver.base.txt`.
4. Reproduce, with a short probe each (`PYTHONPATH=.:tests/cards/mtg`, so `mtg_card_kit` imports), and keep the output:
   - Quantum Riddler cast and resolved: its controller's hand grows by one beyond the Riddler's own enters trigger (the text resolver's draw).
   - A spell with X cast for X=3: `resolve_top` calls its resolve with no X.
   - A modal spell whose mode targets two creatures: after both are picked, the mode's effect gets one.
   - A permanent with `make_additional_land_play` entering in its controller's main phase with one land played: no second land play that turn.
   - An opponent's spell targeting Hexing Squelcher's ward-protected creature and an ordinary `make_ward` creature: the second is countered with no choice, even with mana open.
   - Tersa's and Consult's draws: two runs under one `rng_seed` with the global `random` reseeded differently between them pick different cards.
   - Burst Lightning cast with five lands: 2 damage, no kicker asked. Analyze the Pollen with eight mana value in the graveyard: no collect-evidence asked.
   - Badgermole Cub on the battlefield, Llanowar Elves tapped for mana by hand: no extra {G}.
5. **Three Steps Ahead's printed text.** The wave-4 checker read it from Scryfall's public API on 2026-12-13 (`cards/named?exact=Three Steps Ahead`: Outlaws of Thunder Junction, collector number 75): mana cost `{U}`, Instant, oracle text:

   > Spree (Choose one or more additional costs.)
   > + {1}{U} — Counter target spell.
   > + {3} — Create a token that's a copy of target artifact or creature you control.
   > + {2} — Draw two cards, then discard a card.

   At `aeefe21f6` the card's modes are other than these (`outlaws_thunder_junction.py:5116-5136`: "Pump your creature" `{1}`, "Draw three" `{2}`, "Copy this spell" `{3}`). Build from the text above; no network call is needed. Put the text in the report.

### Step 1. The helpers live once (no behaviour change)

For each helper of MTG-6's table except `_permanent_spell_resolves_by_entering` (step 2 deletes it): write it once in `interceptor_helpers.py` without the leading underscore (`resolving`, `optional_cost_on_cast`, and so on; check that no name is already taken there), make each set file import it, and delete the set-file copies. Where the copies differ (`_mana_value` of a string or an object; `_target_ids` flat or nested; `_exile_until_this_leaves` with a predicate or a `TargetRequirement`), keep one shape and change the callers, or keep two clearly named functions; say which in the report. `make_ward`'s area and the turn-state re-exports (`:6056`) are a pattern for where shared helpers sit.

Proof for this step: the neighbours list passes as at the base; `grep -n "^def _resolving\|^def _mana_value\|^def _target_ids\|^def _optional_cost_on_cast\|^def _may_discard_then\|^def _left_battlefield\|^def _exile_until_this_leaves\|^def _discard_a_card" src/cards/*.py` prints nothing; the Magic recording equals step 0's.

### Step 2. A permanent spell resolves by entering

1. In `SpellBuilder.cast_spell` (`stack.py:775-777`), give the text resolver only to an instant or a sorcery (its card's current types; a `CardType.INSTANT` or `CardType.SORCERY`). A permanent spell with no `resolve` has none; `_handle_spell_resolution` puts it onto the battlefield as for any permanent spell (check it does with `resolve_fn` None).
2. Delete the nine `_permanent_spell_resolves_by_entering` and each `resolve=_permanent_spell_resolves_by_entering` (grep first; 24 hits at the base, definitions included).
3. Rerun `text_resolver_census.py` into `text_resolver.head.txt`: no served permanent gets a resolver. For each served permanent the base gave one, name in the report what its resolver did (the draw, the damage, the token, the destroy) that it no longer does.

Regression tests (`tests/test_mtg_resolution_w4.py`), each failing at the base: Quantum Riddler cast and resolved enters once and draws only what its own text gives; Vivien Reid cast and resolved enters with its loyalty and destroys nothing; an instant with no `resolve` still resolves by its text (a guard). Then run the neighbours list: a test that relied on a permanent's text being run as a spell may flip; name each with its cause.

### Step 3. A spell's resolve is handed its X

In `resolve_top` (`stack.py:477-511`): when the resolve's signature has a parameter named `x_value`, pass the stack item's `x_value` by keyword; an event-style resolve gets `payload['x_value']` too. Nothing else changes for a resolve without the parameter. Then make Nature's Rhythm read its X that way and delete its cast-time copy (`tarkir_dragonstorm.py:3466-3480`). Census by grep the other served X spells and how each reads X today; move each served one that reads it by a workaround, one per commit, and list the rest.

Regression tests, each failing at the base: a test-built X spell whose resolve takes `x_value` gets 3 when cast for X=3; Nature's Rhythm cast for X=2 offers only creatures of mana value 2 or less, through the play path, with its copy deleted.

### Step 4. A modal spell keeps every pick

In `_target_handler` (`interceptor_helpers.py:11615-11637`), append every pick of the requirement to the mode's bucket, in order (`bucket.append(picks[0])` at `:11630` keeps one). Keep `mode_specs` and `min_modes` as they are (contract). Read each served `make_modal_resolve` card's `effect_fn` (Iroh's Demonstration is the one served modal spell; Abrade, Archenemy's Charm and Get Out are cut but keep their tests) and check it reads its bucket as a list; Archenemy's Charm and Get Out ask twice today to work around this, so make each take its two picks from one requirement if its printed text says so, and keep its test green.

Regression test, failing at the base: a test-built modal spell whose mode targets two creatures gets both in its effect.

### Step 5. An extra land play the turn it arrives

`make_additional_land_play` (`:1977-2027`) grants its extra land play the turn its permanent enters, when that is its controller's turn, and takes it back if the permanent leaves during that turn (never below the base allowance), as well as at each of the controller's turns as today. Delete Icetill Explorer's own count (`edge_of_eternities.py:3008-3014`, `:3021-3022`) and keep its graveyard permission. Read the other six `make_additional_land_play` users (grep) and check none counts twice.

Regression tests, each failing at the base for a test-built card with the helper: it enters in its controller's main phase after one land and a second land is offered that turn; it leaves and the second land is not offered. Icetill Explorer's card test (`tests/cards/mtg/test_mtg_cards_edge_of_eternities.py`) still passes with the workaround gone.

### Step 6. Ward lets the spell's controller pay

1. Write one helper in `interceptor_helpers.py`, for example `counter_unless_paid(state, *, spell_id, payer, mana_cost=None, life_cost=None, source_id, reason)`, that returns events: when the payer can pay (`mana_system.can_cast` for mana; life for life), it asks the payer with `create_choice_and_resolve` (pay or decline; a bot seat answers through `heuristic_pick`, paying when it can) and, paid, pays (mana through the mana system, life by a `LIFE_CHANGE`); unpaid or unpayable, it counters the spell with a `COUNTER_SPELL` event (`game.py`'s glue counters it, `:743-781`).
2. `make_ward` (`:982-1002`) and the granted ward (`:8169-8185`) use it in place of `COUNTER_SPELL_UNLESS_PAY`. So do the set-file emitters (`lost_caverns_ixalan.py:5540`, `outlaws_thunder_junction.py:4772`, `tarkir_dragonstorm.py:1251`, and any other `git grep` finds) and the cards that ask by their own code (Hexing Squelcher, The Unagi of Kyoshi Island, It'll Quench Ya!), each in its own commit. The Unagi's "Ward—Waterbend {4}" is paid in mana only (waterbend's help is MTG-6b's, on activated abilities); say so in its test's docstring.
3. After: `git grep -n "COUNTER_SPELL_UNLESS_PAY" HEAD -- src/cards` prints nothing (the event type and `game.py`'s glue stay).
4. `tests/test_ward.py`: its tests assert a ward counters with no chance to pay (its docstring, `:11-13`). Rewrite each to the rule: with no mana open the spell is countered; with the mana and a pay answer it is not and the mana is spent; with a decline it is countered. Keep each test's id where its subject stays.

Regression tests, each failing at the base: an opponent's Shock at a creature with `make_ward(mana_cost="{2}")`, with two lands open, asks the opponent; paid, Shock resolves; declined, Shock is countered. A bot caster pays when it can. Hexing Squelcher's 2-life ward (served) works through the helper.

### Step 7. Served cards draw from the game's RNG

Tersa Lightshatter's random card and Consult the Star Charts' random order draw from `_get_rng(st)` (`src/engine/turn_state.py:125-138`), not the global `random`. The unserved draws stay (PLAN §7). Regression test, failing at the base: two runs of each card's effect under one `rng_seed`, with the global `random` reseeded differently between them, pick the same card and the same order.

### Step 8. Three Steps Ahead as printed

With step 0.5's oracle text: correct the definition's `text` and its `_THREE_STEPS_AHEAD_MODES` (`outlaws_thunder_junction.py:5116-5136`) to the printed modes, costs and order, in Spree's fields (contract). Each targeted mode declares `targets_required` and a `legal_targets_filter` (a spell on the stack other than this one; an artifact or creature you control). Use the engine's counter (the `COUNTER_SPELL` event), its token-copy path (find how a real-set card makes a token copy of a permanent; name it), and a draw then a discard choice (the moved `discard_a_card`). Delete the old mode functions.

Then rewrite the five Three Steps Ahead tests of `tests/test_phase5b_spell_copy.py` (`:174-325`) to the printed modes, keeping their ids where the subject stays, and write its card test in `tests/cards/mtg/test_mtg_cards_outlaws_thunder_junction.py`. At your base the cast path takes a Spree mode's targets at resolve and may refuse the cast (MTG-6b fixes the offer this wave): cast it through the play path with the mana floated, as the play note found it castable (`mtg.play.md` break 6), and choose each mode; where the cast path at your base cannot carry a mode out, test that mode through `make_spree_resolve` with `record_spree_choice`, and say so.

### Step 9. Optional additional costs, card-side

With the moved `optional_cost_on_cast` (step 1):

1. **Burst Lightning** asks for its kicker {4} as it is cast, like Firebending Lesson, and its resolve reads `kicked` as today.
2. **Analyze the Pollen** and **Deadly Cover-Up** ask for their optional collect evidence (8 and 6) as they are cast: the caster picks graveyard cards whose mana values total at least N (a choice; `collect_evidence` at `:11210` is greedy and picks for the player, so use it only for a bot seat's pick), the cards are exiled, and the resolve reads the mark and does the "If evidence was collected" part (Analyze the Pollen: a creature or land card instead of a basic land; Deadly Cover-Up: its exile and search). Extend the helper for a non-mana optional cost in one place, or write a sibling; say which.
3. The helper asks only when the cost can be paid, and sets the mark False first, as today. Keep Firebending Lesson and Consult the Star Charts working on the moved helper.

Card tests, each failing at the base: Burst Lightning kicked deals 4 and unkicked 2 (a person answers the prompt; a bot with five lands kicks); Analyze the Pollen with evidence collected can find a creature card; Deadly Cover-Up with evidence collected exiles the named cards. Each with `@covers` of the sentences it proves.

### Step 10. The card halves of Badgermole Cub and Sunspine Lynx

1. **Badgermole Cub** (`avatar_tla.py:1461-1465`): keep its earthbend, and add the rider on the contract. Its card test emits the contract's `TAP` event (`for_mana: True`) for a creature its controller controls through the game's pipeline and checks one {G} in the controller's pool (`mana_system.get_pool`), and none for a land, a creature of the opponent, or a `TAP` without `for_mana`. The end-to-end check (an auto-paid or hand-tapped Llanowar Elves) passes only once MTG-19 and MTG-6b are merged; name it for the wave's integration.
2. **Sunspine Lynx** (`bloomburrow.py:3672-3704`): add the TRANSFORM interceptor of the contract and delete the comment at `:3698-3700`. Its card test checks that a `DAMAGE` event from any source, while Lynx is on the battlefield, is processed with `cant_be_prevented: True`, and is not after Lynx leaves. The end-to-end check (damage passes a prevention effect) passes once MTG-19 is merged; name it for the integration.
3. Keep each card's setup free of an inner function that is only `return []`: the census computes `partial` from that shape (`tests/test_mtg_deck_census.py:180-191`, `:320-326`), and a new computed gap fails it. Both cards' hand-listed `partial` entries stay valid until the integration deletes them (`:637-652`).

## Open items the planner gave this unit

Each was found in wave 3 (PLAN §4.10). Reproduce it first (step 0), then fix it.

| # (§4.10) | Item | Step |
|---|---|---|
| 43 | Three Steps Ahead's stored text differs from the card | 8 |
| 47 | Kicker and optional additional costs are never offered (moved here from MTG-6b, card-side) | 9 |
| 49 | Every permanent spell gets the stack's text resolver | 2 |
| 50 | A spell's resolve is not handed its X | 3 |
| 51 | Helpers written in several set files | 1 |
| 52 | `make_modal_resolve` keeps one of two picks | 4 |
| 53 | `make_additional_land_play` waits a turn | 5 |
| 55 | Global `random` in served card code (Tersa, Consult the Star Charts) | 7 |
| 56 | Badgermole Cub hears no creature tapped for mana (the card half; MTG-19 the engine half) | 10 |
| 58 | Sunspine Lynx's "damage can't be prevented" (the card half) | 10 |
| 60 | Ward counters with no chance to pay | 6 |
| 67 | Tersa's random card (MTG-6's kept entry) | 7 |

## Proofs

Run from your worktree root with `PYTHONPATH=.` (add `:tests/cards/mtg` where a probe imports the kit). For each, give the command and the last lines of its output.

1. **Each regression test and card test fails at the base and passes at your head.** For each step, PLAN §4.2's form: `git diff <base>..HEAD -- <that step's source files> | git apply -R`, run its tests, then `git checkout -- <those files>`. Paste both runs, with the failing assertion of each base failure. A guard test that passes at both says so in its docstring.
2. **The card tests match their text.** `python3 -m pytest -q -p no:cacheprovider tests/cards/mtg` passes, `test_mtg_card_tests_match_their_text.py` included (each changed card's `text_sha` updated with its text).
3. **The census still passes** at your head (`tests/test_mtg_deck_census.py`, MTG-6b's file this wave, run unchanged). A gap it newly computes is fixed in the card, or reported with why.
4. **The text resolver census**: `text_resolver.head.txt` lists no served permanent; the report names what each base resolver did.
5. **Nothing deleted has a caller**: `git grep -n "_permanent_spell_resolves_by_entering\|COUNTER_SPELL_UNLESS_PAY" HEAD -- .claude .codex scripts prompts src/cards frontend/src tests` prints only the test lines you rewrote, if any, and the step-1 grep prints nothing.
6. **The fire check.** MTG-6's fire check (`<run-scratch>/hd/w3/MTG-6/fire/fire_check.py`, 48 games, about 80 s; MTG-6's report, "The fire check"), at your head: each card you changed that a game draws is cast and its events occur; Burst Lightning is kicked at least once. These 48 games are the only games you run.
7. `python3 -c "import src.cards; import src.server.main"` exits 0 and prints no real-set line.
8. **Ruff**: `ruff check --isolated --select F401,F811,F821,F841 --output-format concise` over the 15 set files, `interceptor_helpers.py` and `stack.py`: no finding the base did not have (compare with line numbers dropped, as MTG-6 did).
9. `scripts/ci_quick.sh --base <wave base> mtg` (PLAN §4.2). It escalates (`interceptor_helpers.py`, `stack.py`), and it cannot exit 0 while the base's failures stand; show it green by suite_diff.
10. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>` with the base files the run's prompt names. Each difference is one of: your new ids, all passed; the rewritten `tests/test_ward.py` and Three Steps Ahead ids; the `[mtg]` recording, changed on purpose; any other id, named with its cause and the expectation it should now hold. Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- Every card MTG-6 wired does what its card test says (`tests/cards/mtg` passes, rewritten only where this brief says).
- `make_spree_setup`, `make_spree_resolve`, `SpreeMode` and `make_modal_resolve` keep their signatures and the closure names of the contracts; `make_ward`, `make_additional_land_play` keep theirs.
- Instants and sorceries with no `resolve` still resolve by their text (the custom sets rely on it).
- No served deck changes. Every other game: the other nine recordings pass unchanged.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. This unit changes how Magic plays (the text resolver gone, ward, RNG, cards), so:

1. Record Magic after each step that can change it (`python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.<step>.json`) and compare it with step 0's, every snapshot and every path. Name each difference with its cause and its step (the recorded game deals UB to both seats: Quantum Riddler and Doomsday Excruciator are in it, so expect step 2 to change it). Where a difference's cause is not clear, put that step's source back in a scratch copy and record again.
2. Run all ten recording tests at your head: every mode but Magic passes.
3. Do not commit a recording. List `test_client_state_matches_recording[mtg]` as changed on purpose; the wave's integration re-records once on the merged head (PLAN §4.2). MTG-7, MTG-6b and MTG-19 change it too.

If a change moves a position in `tests/ai/mtg/puzzles.yaml` (run `tests/ai/mtg` at your head; Burst Lightning, Hexing Squelcher and Three Steps Ahead are placed in it), do not edit the file (MTG-6b owns it this wave): report the position, the cause and the fix.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names (`hd-bots` at `aeefe21f6` when this brief was written). Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process; proof 6's 48 games are the only games you run. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it as allowed. Report it.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository. Scryfall's public API needs no key; send no header that names the owner or the project.

## Return

- The commit hashes in order, one line each, with the step (and card) each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- The helpers as built: each name, its signature, the set files that import it, and how differing copies were reconciled.
- The text resolver census, base and head, with what each served permanent's base resolver did.
- The X census: each served X spell and how it reads X now.
- The ward helper as built: its signature, who answers for a bot seat, and each card moved to it.
- Three Steps Ahead: the oracle text read and where from, the modes as built, and what at your base the cast path could not carry out.
- Every test id added, deleted or changed in outcome, with the reason and the expectation it should now hold.
- Each difference in the Magic recording, with its cause and its step; the other nine recordings' result.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each. Include, for the wave's integration: the end-to-end checks of Badgermole Cub (with MTG-19's auto-pay and MTG-6b's hand path) and Sunspine Lynx (with MTG-19's PREVENT rule), and Three Steps Ahead cast with MTG-6b's cast-time targets; the census entries of Badgermole Cub and Sunspine Lynx, to delete once those checks pass; for the coordinator, the cast-path kicker (scope item 1); Hired Claw and Sapling Nursery (scope item 4).
