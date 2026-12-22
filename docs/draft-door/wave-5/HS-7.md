# HS-7: Hearthstone cards take their targets, options and places from the move

Wave 5. Needs HS-6 (wave 4: one `play_card`, `use_hero_power` and `attack`, each answering `(ok, reason, events)`), merged. It builds on HS-4 (wave 3: one cost function, cost auras that act only from the board) and PUZ-hs (wave 2: the puzzle file). Later units that build on it: HS-8 (wave 6: the board takes playable cards, costs, targets, options and places from the server), HS-9 (wave 6: the port and the planner bot, whose children are this unit's legal list), HS-12 (wave 8: the full-hand half of §4.12 item 20). Runs beside SRV-3, which holds `src/engine/mode_adapter.py` this wave (the reset of a minion back from the graveyard); no file is shared. Plan: `docs/draft-door/PLAN.md` §4.7 row HS-7; §3.1 row Hearthstone; §4.9 item 20; §4.10 items 20 and 23; §4.11 row "HS-6, Freezing Trap; the Secret limit"; §4.12 items 20 and 22. Brief written 2026-12-14. Every path and line number below was read at `ce560a848` (wave 4 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, for normal mechanics (a targeted card asks for a target; PLAN §3.6), and for a good bot per game. In Hearthstone the card, not the player, decides most choices today. 54 served cards name a target ("a minion", "Deal 6 damage.") or an option (Choose One) in their text. Only seven take the target the move names and refuse a move that names none; the rest pick for the player, at random, by their own rule, or by a dialog that opens after the mana is spent, and every Choose One card picks its own option. Fireblast and Lesser Heal ignore the target they are sent. A minion always lands at the right end of the board. The legal list offers a targeted spell once, at the target the legacy bot would pick, and imports the bot to find it. HS-9's planner can only search what the legal list offers, and HS-8's board can only offer what the server lists. This unit makes the move carry every choice and the legal list list every move. It also fixes the seven breaks the planner placed here, and five found while writing this brief.

What a player or a caller sees when it is done:

- **A targeted card hits the target the move names.** Slam, Blessing of Kings, Cruel Taskmaster, Shattered Sun Cleric, Execute, Sap, Fireblast and the rest take their target from the move, for any seat. A spell or Hero Power that needs a target and is sent none is refused ("Choose a target") and spends nothing. One with no legal target at all is not offered and is refused ("No legal target"). A Battlecry with no legal target is played with none, as in Hearthstone. No card opens a target dialog after it is paid for, and no Battlecry picks at random.
- **Choose One is the player's.** Druid of the Claw, Wrath, Keeper of the Grove and the other five take the option the move names (`choice`); with none they are refused ("Choose an option").
- **A minion goes where it is put.** The move names a place on the board (`slot`); Defender of Argus played between two minions gives both Taunt.
- **The legal list lists every move:** each card at each legal target, option and place; the Hero Power at each legal target. The engine imports no bot module.
- **The breaks wave 3 and wave 4 found are gone:** a minion that cannot attack is not offered an attack, and one sent is refused ("It cannot attack"); a second copy of a Secret, or a sixth Secret, is refused; a silenced aura minion (Sorcerer's Apprentice) stops changing costs; a minion returned to the hand by `RETURN_TO_HAND` ends its cost aura (Sap on a Mana Wraith); Ignis Ascendant keeps its Spell Damage and its Spark after a return and a replay; Freezing Trap's "It costs (2) more" holds.
- **The legacy bot still plays every card,** naming its own targets and options. It stays the server's bot until HS-13.

Until HS-8 (wave 6), the board sends no target, option or place. From the board, a targeted spell is already refused since HS-6; after this unit, so are a targeted Battlecry minion while a legal target stands, a Choose One card, Fireblast and Lesser Heal. Say so in your report. It is the price of one rule: a second path that opens a dialog when the move names nothing is the kind of code this program deletes.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN: §1.3 (`apply` is the only rules path; `legal`; "Action ... Targets, modes, placements and X are fields of the action, never a later prompt the bot cannot see"); §1.7 row Hearthstone; §2.1 (the proof rule); §3.1 row Hearthstone; §3.3 item 3; §3.6 ("normal mechanics"); §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "A tool names no generated path"); §4.3 rows `src/engine/pipeline/**`, `src/engine/mode_adapter.py`, `src/cards/interceptor_helpers.py`, `src/engine/game.py`, `src/ai/core/*`; §4.7 rows HS-6 to HS-13; §4.9 item 20; §4.10 items 20 and 23; §4.11 the HS-6 rows; §4.12 items 20, 21 and 22 and the paragraph above its table; §7, the bullet on `Game.check_state_based_actions`.
- `docs/draft-door/games/hearthstone.md`: §2, "Where this engine's rules differ from the card text" (lines 32-35); §3 item 9; §4, "What the engine gives a bot today" (the legal-actions bullet); §6 breaks 7 and 8; §7 units 9 and 10. Its "19 random-target deck cards" is an undercount (see "What is true now").
- `docs/draft-door/games/hearthstone.play.md`: line 84 (Cinder Lance opens a picker), line 110 (Cruel Taskmaster on a Mirror Image).
- Reports:
  - `wave-4/reports/HS-6.md`: "As built" (the reason table, check order, `apply_hearthstone_action`'s answers, the hand limit and the reset's guard), "Choices made", "For HS-7, HS-8, HS-9", "Breaks met that belong to another unit".
  - `wave-3/reports/HS-4.md`: "The one function as built" (`cost_aura`, `make_cost_reduction_aura`, why a `permanent` interceptor stops setup from rerunning) and "Breaks met that belong to another unit" (Silence, Ignis Ascendant).
  - `wave-2/reports/PUZ-hs.md`: lines 150-164 (the targets the list cannot show; Execute resolves only for a bot seat; the loader marks both seats as bots).
  - `wave-4/reports/INTEGRATION.md`: "Breaks for others", the Hearthstone part; "After the verifier", the Cinder Lance row (the test that answers Cinder Lance's dialog, which this unit flips).
- The code, read whole: `src/engine/hearthstone_play.py` (206 lines); `src/engine/hearthstone_legal_actions.py:1-345`; `src/engine/hearthstone_combat.py:64-261`; `src/engine/pipeline/handlers/zone.py:359-552` and `:829-854`; `src/engine/pipeline/handlers/misc.py:71-110`; `src/engine/pipeline/core.py:26-148` and `:403-425` (read only: a handler's returned events are queued in the same `emit`); `src/engine/pending_choice_helpers.py:60-120` and `:221-268` (read only); `src/engine/game.py:2198-2236`, `:2460-2540`, `:2656-2760` (read only: `make_spell`, `make_hero_power`, `make_minion`; a Battlecry is called as `battlecry(obj, state)` and a Hero Power effect as `effect(obj, state)`, with no target); `src/engine/hearthstone_cost.py:93-220` (read only); `src/engine/mode_adapter.py:437-473` and `:600-660` (read only: the reset and HS-6's full-hand rewrite); `src/cards/interceptor_helpers.py:3781-3808`, `:3849-3925`, `:3948-3998` (read only: `get_adjacent_minions`, `make_cost_reduction_aura`, `make_cant_attack`, `add_one_shot_cost_reduction`); `src/ai/hearthstone_adapter.py:142-220`, `:294-444`, `:657-667`, `:1087-1260`, `:1315-1416`; `tests/ai/hearthstone/puzzle_setup.py` (450 lines) and `test_puzzles.py:1-30`, `:130-215`, `:264-300`, `:369-380`.
- Test fixtures to copy: `tests/test_hearthstone_play.py:41-80` (engine games), `tests/test_hearthstone_human_path.py` (a server session with a person; `_human_turn`).

## Files you own

- New `src/engine/hearthstone_targets.py`: the target spec, the option spec, the play record and the legal-target rule (step 4).
- `src/engine/hearthstone_play.py`, the whole module: targets, options and places in `play_refusal`, `play_card`, `hero_power_refusal` and `use_hero_power`; the Secret refusals.
- `src/engine/hearthstone_legal_actions.py`: `apply_hearthstone_action`, `_legal_play_card_actions`, `_legal_hero_power_actions`, `_target_label`, the deletion of `_chosen_spell_targets`, the module docstring.
- `src/engine/hearthstone_combat.py`: `_attacker_refusal` only.
- `src/engine/pipeline/handlers/zone.py`: `_handle_return_to_hand` (`:829-854`) and, in `_handle_zone_change`, the line that adds the object to its new zone (`:476-479`) for the `slot` (step 6).
- `src/engine/pipeline/handlers/misc.py`: `_handle_silence_target` (`:71-110`) only.
- `src/cards/hearthstone/*.py`: the target and option specs, the effects that read them, and the card fixes of steps 1-3 and 5. `decks.py` is not edited.
- `src/ai/hearthstone_adapter.py`: the bot's targets, options and Hero Power target (step 7), its two `requires_target` gates (`:340-346`, `:432-437`), and nothing in how it chooses which card to play or what to attack.
- `tests/ai/hearthstone/puzzle_setup.py`: the bot registration (`:168-169`), `_normalize` (`:332-342`), and anything a moved answer needs (PLAN §4.2).
- `tests/ai/hearthstone/puzzles.yaml`: the `after: [HS-7]` lines (`:33`, `:163`) and a `guarded:` line on `hearthstone-attack-before-execute` (`:342-377`), only as step 8 says.
- `tests/ai/hearthstone/test_puzzles.py`: the module docstring (`:7-12`) only.
- `prompts/ultra_ai/hearthstone.md`: lines 63-66 and 69-78 (step 9) only.
- New tests: `tests/hearthstone/test_hs7_breaks.py`, `tests/hearthstone/test_hs7_targets.py`, `tests/hearthstone/test_hs7_census.py` (regression tests), and `tests/hearthstone/test_hs7_spec.py`, `tests/hearthstone/test_hs7_legal.py` (guards that import the new module). `tests/conftest.py`'s `hearthstone/**` rule gives them Hearthstone's domain.
- Test files of the Hearthstone domain (the files `scripts/ci_quick.sh --base ce560a848 --plan hearthstone` lists) whose tests call a card's effect, Battlecry or Hero Power with no target or option and assert the card's own pick, or assert a behaviour step 1, 2 or 3 fixes. Edit only those tests, keep each id, and list each. Not `tests/test_hearthstone_return_from_graveyard.py`, which SRV-3 adds this wave. Known: `tests/test_hearthstone.py:635-650` (Cabal Shadow Priest's Battlecry called directly), `tests/hearthstone/unhappy/test_hs_unhappy119.py` (`test_wrath_choice_damage`, `test_wrath_choice_draw`, the SI:7 Agent tests). 89 test files name one of the cards this unit converts (844 lines); most pass their target already and stay green.
- Your report: `docs/draft-door/wave-5/reports/HS-7.md`.

## Scope against the plan's row

- **The spec lives beside each card, not in `make_spell`, `make_minion` and `make_hero_power`.** The note's unit 9 puts it on those builders. They are in `src/engine/game.py` (MTG-9's this wave), and the field would be on `CardDefinition` in `src/engine/types.py`, which no unit edits (PLAN §4.3). A card file declares its spec through the new `hearthstone_targets.py` (step 4).
- **A Battlecry and a Hero Power read their target through a play record.** `make_minion` calls `battlecry(obj, state)` and `make_hero_power` calls `effect(obj, state)`, with no target (`game.py:2711`, `:2511`), and that file is not yours. `play_card` and `use_hero_power` write what the move named before the card resolves and clear it after; the card reads it (step 4).
- **The whole of `hearthstone_play.py`,** not only the Secret refusals: targets, options and places are checked there. No other wave-5 unit edits it.
- **`zone.py`'s `_handle_zone_change`, for the place.** The row gives you `_handle_return_to_hand`. A place has to be set as the minion enters, before its Battlecry fires (Defender of Argus reads its neighbours in the same `emit`), and that is the line that appends it. No other wave-5 unit edits `zone.py` (`files.py` counts it whole for you).
- **`src/ai/hearthstone_adapter.py`, for its targets and options.** Once a card needs a target, a bot that names none is refused and its play loop stops (HS-6: a refused play ends the loop). The legacy bot is the server's bot until HS-13. No other wave-5 unit edits it.
- **More cards than the row counts.** The row names "the 19 random-target deck cards". That number came from `random_targets.py`, which greps `random.choice(` and has read nothing since HS-3 moved every draw to `_get_rng(state).choice(` (it prints 0 at `ce560a848`). By the text rule of step 4, 54 served cards choose a target or an option (50 a target, 8 an option), and so do two Hero Powers (the table under "What is true now"). The census test holds every one.
- **Three Riftclash and Frierenrift cards follow their printed text instead.** Cinder Lance, Ice Shackle and Zoltraak Bolt print "the highest-Attack enemy minion" and open a dialog (`hearthstone.play.md:84`). Like Fern, Draht and Ember Volley in the same sets, they hit the highest-Attack enemy minion with no choice (PLAN §3.6: work as printed). This is a design call; report it.
- **Small additions:** the puzzle file and the docstring of its test (PLAN §4.2, "Puzzle files move with the change"); the Ultra prompt, which the "Watch Claude play" spectator loads (ask 2) and which says targets are optional; Ignis Ascendant's text, which says "instead of 1" where Rift Spark deals 2.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **The request's `choice` and `slot`** are HS-8's (W6): the two request fields in `models.py` and `game.ts`, `hs.py`'s `handle_action` and `client_fields`, and the recorder's `_hs_move`. Build the engine side and the legal list only, as written.
- **The gap until HS-8 is accepted.** Nothing is deployed between the waves, and HS-8 runs in wave 6's first batch. Say it in your report, as the Goal asks.
- **Size.** The unit stays whole, its steps in order; the report names any step left.
- **`tests/server/test_choice_route.py::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes`**: give its new body in your report (a choice the test opens itself whose handler returns an `ADD_TO_HAND` with a card definition, so it still guards the route's serialization); the wave's integration applies it.

## Do not touch

- `src/engine/game.py` (MTG-9), `src/engine/types.py` (no unit), `src/engine/mode_adapter.py` (SRV-3), `src/cards/interceptor_helpers.py` and `src/engine/pipeline/core.py` (MTG-20), `src/engine/hearthstone_turn.py` (HS-9 in wave 6), `src/engine/pending_choice_helpers.py`.
- `src/server/**`, `frontend/**` (HS-8), `src/ai/core/**`, `src/ai/hearthstone/**` (HS-9).
- `tests/server/**` (shared), `tests/server/snapshot_recorder.py` (SRV-3), `tests/fixtures/**`, `tests/conftest.py`, `pytest.ini`, any Magic test file, `src/cards/hearthstone/decks.py`.
- `scripts/play/stormrift_play.py` and `scripts/play/hearthstone_codex_match.py`: they must still import (HS-13 deletes them).

## What is true now

Measured at `ce560a848` with the planner's probes in the planning scratch folder `hd/w5/_plan/hs7/` (the run's prompt gives the scratch root): `probe_hs7.py`, `probe_ignis.py`, `probe_vm.py`, `probe_import.py`, outputs `*.base.out` beside them. Rebuild them from this table if you cannot read them. Each row is a fresh two-seat game built as `tests/test_hearthstone_play.py:41-80` builds one, `state.rng_seed` 0, seat A active, neither seat a bot.

| Case | At `ce560a848` |
|---|---|
| Ancient Watcher ("Can't Attack") in play, not sick | the legal list offers 1 attack; `attack` at the hero answers ok; `attacks_this_turn` 1; enemy life 30 |
| Void Matrix ("Can't attack", served in Riftclash Cryomancer) given +4/+4 | the legal list offers 1 attack; the attack answers ok; enemy life 26. Its setup writes `obj.state.cant_attack` (`riftclash.py:1082`), which nothing reads |
| Mana Wraith returned by `RETURN_TO_HAND`, 5 cards in hand | cost modifiers (A, B) (1, 1) → (1, 1); the Wraith in HAND |
| Mana Wraith returned by `BOUNCE`, 5 cards in hand | (1, 1) → (0, 0) |
| Sorcerer's Apprentice silenced, then destroyed; Fireball's cost | 3, 3 after Silence, 3 after it dies (printed 4) |
| Ignis Ascendant returned by `RETURN_TO_HAND`, then replayed | in the hand it keeps `['permanent', 'while_on_battlefield', 'while_on_battlefield']` (nothing cleans them); replayed, Fireball deals 7 |
| Ignis Ascendant returned by `BOUNCE`, then replayed | in the hand and replayed: `['permanent']`; replayed, Fireball deals 6 |
| Freezing Trap on an attacking Chillwind Yeti (printed `{4}`) | the Yeti in HAND at `{4}`, costs 4 |
| Two Explosive Traps played | the second answers ok; 2 Secrets in play |
| Six Secret plays (Explosive, Freezing, Snipe, Misdirection, Explosive, Freezing) | all six ok; 6 Secrets in play |
| Execute with only an undamaged enemy Yeti, 1 mana | listed once; answers ok; 0 mana left; Execute in the graveyard; the Yeti untouched |
| Execute from the legal list, a damaged enemy Yeti | listed with targets `[]`; answers ok; the Yeti still in play; a `target` choice left pending |
| Fireblast sent at an enemy Yeti, enemy hero at 30 | the list offers one Hero Power action with no target; answers ok; Yeti damage 0; enemy life 29 |
| Slam sent at an enemy Ogre, own Yeti in play, seeds 0-5 | hits ogre, own Yeti, own Yeti, own Yeti, own Yeti, ogre |
| Cruel Taskmaster sent at own Frothing Berserker, enemy Yeti in play, seeds 0-5 | hits enemy Yeti, Berserker ×4, enemy Yeti |
| Druid of the Claw played | always Taunt and +2 Health (Bear) |
| Defender of Argus played beside Wisp and Yeti | listed once, payload keys `action_type, card_id, targets`; lands at the right end: Wisp, Yeti, Defender |
| The legal list built with Fireball in hand | `src.ai` modules loaded: 0 before, 27 after (`hearthstone_legal_actions.py:319` imports the bot) |

Also true now:

- `random_targets.py` (the reader's scan) prints `0 | in the 9 shipped decks: 0`: it looks for `random.choice(` and HS-3 replaced every such call. The planner's wider scan (`target_census.py`, `wide_census.py`, outputs beside them) reads each served card's text and code. Served cards that choose a target or an option, by how they pick today:

| How it picks today | Cards |
|---|---|
| `requires_target`, takes the target | Arcane Shot, Backstab, Fireball, Frostbolt, Kill Command, Mind Control, Polymorph |
| the state's RNG, though the text names a choice | spells: Blessing of Kings, Blessing of Might, Cold Blood, Divine Spirit, Earth Shock, Holy Fire, Holy Smite, Inner Rage, Lava Burst, Lightning Bolt, Mark of Nature, Mortal Coil, Mortal Strike, Power Overwhelming, Power Word: Shield, Silence, Slam, Soulfire, Starfire, Wrath. Battlecries: Aldor Peacekeeper, Cruel Taskmaster, Dark Iron Dwarf, Fire Elemental, Houndmaster, Keeper of the Grove, Shattered Sun Cleric, SI:7 Agent (Combo), Temple Enforcer |
| a dialog after payment (`create_choice_and_resolve`), the target honoured when one is sent | Ancestral Healing, Assassinate, Eviscerate, Execute, Hex, Sap, Shadow Word: Death, Shadow Word: Pain; Cabal Shadow Priest's Battlecry |
| the card's own rule | Lay on Hands, Earthen Ring Farseer, Stark, Vanguard Guardian ("another friendly minion"), Fearsome Battalion ("another friendly Demon or Soldier"); Choose One: Ancient of Lore, Ancient of War, Cenarius, Druid of the Claw, Nourish; Hero Powers: Fireblast, Lesser Heal |
| a dialog, though the text names the highest-Attack enemy minion | Cinder Lance, Ice Shackle, Zoltraak Bolt |

  Unserved cards that use the dialog: Hand of Protection, Blessing of Wisdom, Shadow Madness, Betrayal, Windfury, Ancestral Spirit, Corruption, Shadowflame. Unserved Hero Powers that name a target: Mind Spike, Mind Shatter (Shadowform, in no served deck).
- At the base `tests/ai/hearthstone/test_puzzles.py` gives `82 passed, 3 xfailed`; the three wait for this unit (Cruel Taskmaster's targets, twice, and Fireball's).
- No card emits a `slot` or `choice` payload key today. Magic cards send `'position': 'bottom'` on library moves (`avatar_tla.py:5040`, `outlaws_thunder_junction.py:4070`), which the handler ignores; do not use `position` for the place.
- `RETURN_TO_HAND` is emitted by four Hearthstone card files and, in Magic, by `final_fantasy.py`, `lorwyn_eclipsed.py`, `outlaws_thunder_junction.py` and six custom sets (`fae_but_mid`, `harry_potter`, `naruto`, `pokemon_horizons`, `star_wars`, `studio_ghibli`). Only HS-6's full-hand rewrite (`mode_adapter.py:620`) listens for `RETURN_TO_HAND` itself.

## Change

Reproduce first, write each regression test before its source change, then change the source. Commit each green step at once. The steps are in priority order: if time runs out, stop at a step's end and report what is left; never leave a card half converted.

### Step 0. Reproduce at the base

1. Rerun the probes (or rebuild them from the table) into your scratch folder. Every row must reproduce.
2. Keep per-test outcomes at the base (`--junitxml`): `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider <the Hearthstone domain from scripts/ci_quick.sh --base ce560a848 --plan hearthstone> tests/test_zone_gating.py tests/test_mtg_engine_rules.py tests/server tests/ai/core tests/test_mode_adapter_dead_llm.py tests/test_variant_tournament.py tests/test_hearthstone_codex_playtest.py`, under `nice -n 10`.
3. The Magic tests a `RETURN_TO_HAND` change can reach: the test files of the nine Magic card files named above (`git grep -l` each card module's name under `tests/`), `tests/cards/mtg/`, and every test that greps `RETURN_TO_HAND`. Keep their outcomes.
4. Record Hearthstone and Magic to scratch: `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder <mode> --out <scratch>/<mode>.base.json`, for `hearthstone` and `mtg`. Then the other eight once each, to show they do not move.
5. Dump the legal list of every puzzle position (`puzzle_setup.build`, then `legal_now(built)` and each raw action's type, label and payload) to `<scratch>/puzzle_legal.base.json`. Proof 5 compares it.
6. Base counts for lint: `ruff check --select F --output-format concise` on every file you will edit.

### Step 1. Attacks and Secrets (`hearthstone_combat.py`, `hearthstone_play.py`, `riftclash.py`), in their own commit

- **"Can't attack."** In `_attacker_refusal` (`hearthstone_combat.py:219-261`), after the Frozen check: a minion with `has_ability(attacker, 'cant_attack', state)` gives "It cannot attack". The legal list reads `attack_refusal`, so it stops offering the attack; `attack` refuses it and spends nothing. `make_cant_attack` (Ancient Watcher, Ragnaros) already writes that keyword; a Silence clears it, so a silenced Ancient Watcher attacks, as in Hearthstone.
- **Void Matrix.** Its setup (`riftclash.py:1076-1127`) uses `make_cant_attack(obj)` (read it from `interceptor_helpers`; do not edit that file) in place of `obj.state.cant_attack = True`, so the one refusal covers it.
- **Secrets.** In `play_refusal`, for a card with `CardType.SECRET`: "That Secret is already in play" when its player controls a Secret of the same name on the battlefield, and "You already have 5 Secrets" when they control five. Place both after the mana check. The legal list offers neither.

### Step 2. Silence ends an aura's cost change (`misc.py`), in its own commit

`_handle_silence_target` (`misc.py:71-110`) removes the minion's interceptors, so its aura's remover is gone with them and the modifier it wrote stays for the rest of the game. Silence also removes, from every player's `cost_modifiers`, each modifier whose `source` is the silenced minion. Both aura writers set `source` (`hearthstone_cost.cost_aura`, `:149`; `make_cost_reduction_aura`); a one-shot discount a Battlecry gave (`add_one_shot_cost_reduction`, Kirin Tor Mage) has no `source` and stays, as in Hearthstone.

### Step 3. A return to the hand goes through the pipeline; Ignis Ascendant; Freezing Trap, in one commit

The three move together: the first changes what the other two meet.

1. **`_handle_return_to_hand`** (`zone.py:829-854`) builds its `ZONE_CHANGE` and calls `_handle_zone_change` itself, so no `TRANSFORM`, `PREVENT` or `REACT` interceptor hears the move and `_cleanup_departed_interceptors` never runs for it (`core.py:87-148` cleans only after `ZONE_CHANGE`, `OBJECT_DESTROYED`, `SACRIFICE` and `EXILE`). It returns the `ZONE_CHANGE` instead (`{object_id, from_zone_type: obj.zone, to_zone_type: HAND, to_zone: hand_<owner>}`, the event's `source` and `controller`, as `game.py`'s `BOUNCE` rewrite builds it), and the pipeline processes it in the same `emit` (`core.py:403-425`). A cost aura's remover then hears the move (Mana Wraith, Pint-Sized Summoner, Void Anchor), and so do leave-the-battlefield triggers. HS-6's full-hand rewrite still changes a `RETURN_TO_HAND` bound for a full hand into a move to the graveyard before this handler runs; that case stays HS-12's. Magic's `RETURN_TO_HAND` cards gain the same: name each Magic test whose outcome changes, with the card and the watcher that now fires (PLAN §4.2). Do not edit a Magic file.
2. **Ignis Ascendant** (`stormrift.py:687-784`). `_register_leave_cleanup` (`:689-712`) registers a `permanent` interceptor by hand, so when Ignis enters again `zone.py:527-536` skips its setup (`not obj.interceptor_ids`) and it loses its Spell Damage and its Spark (the `BOUNCE` row). Once item 1 lands, a `RETURN_TO_HAND` does the same. Move the flag's clearing onto an interceptor its setup returns with `until_leaves` duration, as HS-4 moved Void Anchor (`stormrift.py:1651-1683`), or drop the flag and have Rift Spark (`:70-87`) look for a friendly Ignis Ascendant on the battlefield; then delete `_register_leave_cleanup` (grep it first). Its text (`:781`) says "deals 3 damage instead of 1"; Rift Spark deals 2. Make it "instead of 2".
3. **Freezing Trap** (`hunter.py:380-426`) writes `{6}` into the attacker's `mana_cost` and then returns it; the reset on the way into the hand restores the printed cost. Write the +2 after the minion is in the hand: for example, the trap's handler registers a one-use `REACT` interceptor on that minion's `ZONE_CHANGE` to the hand. The pipeline queues the minion's move behind the trap's own move to the graveyard (the trap's handler returns the return and its own move; the return's `ZONE_CHANGE` is queued after both), so that interceptor must not end when the trap leaves. A minion the full-hand rule burns gets no +2.

### Step 4. The spec and the play record (`hearthstone_targets.py`, `hearthstone_play.py`, `hearthstone_legal_actions.py`), in its own commit

The data first. A suggested shape; use better names if you have them, and report what you built:

```python
@dataclass(frozen=True)
class TargetSpec:
    side: Literal["any", "friendly", "enemy"] = "any"
    heroes: bool = False                    # "a character": a hero may be chosen
    where: Callable[[GameObject, GameState], bool] | None = None   # damaged, Attack <= 3, a Beast ...
    other: bool = False                     # "another": never the card itself
    when: Callable[[GameObject, GameState], bool] | None = None    # SI:7 Agent: only with Combo

@dataclass(frozen=True)
class Option:                               # one Choose One option, in printed order
    label: str                              # its words on the card, 8 words at most
    target: TargetSpec | None = None

@dataclass(frozen=True)
class PlaySpec:
    target: TargetSpec | None = None
    options: tuple[Option, ...] = ()

def declare(card_def, spec: PlaySpec) -> CardDefinition      # beside the card; registers by card name
def spec_of(card: GameObject) -> PlaySpec | None
def legal_targets(game, player_id, card, choice=None) -> list[str]   # board order; heroes after minions
def chosen(obj, state) -> Play                                # Play(targets, choice): what the move named for obj
```

The rules the module holds, once:

- **Legal targets.** Objects on the battlefield of the spec's kind (minions; heroes when `heroes`) and side, passing `where`, not the card itself when `other` (a Battlecry never targets its own minion). An enemy minion in Stealth is never a legal target of a spell, a Battlecry or a Hero Power; a friendly one is.
- **Who must name a target.** A spell or a Hero Power whose spec (or chosen option's spec) has a target needs one: with none legal it cannot be played ("No legal target"). A minion's Battlecry needs one only while one is legal (and `when` holds); with none legal the minion is played with no target. A Choose One card needs an option; an option with a target needs one as above, and an option whose spell target has none legal cannot be chosen.
- **The play record.** `play_card` and `use_hero_power` write the move's targets and option for the card or power being played, before it moves or its event is emitted, and remove it once it has resolved (`try`/`finally`). Keep it in `state.turn_data`, the state's per-turn scratchpad (`types.py`, `GameState.turn_data`), under one key, keyed by object id; it travels with a fork. `chosen(obj, state)` is the only reader. Give tests that call an effect directly one way to write it (a context manager in the same module).
- **The text rule**, for the census (step 5): a sentence of a served card's printed text, with any `[AF:…]` prefix and a "Battlecry:" or "Combo:" lead-in removed, names a chosen target when it says "a", "an" or "another" before (adjectives and) "minion", "character" or a tribe, or is a bare "Deal N damage" or "Restore N Health" (Hearthstone's convention: no named recipient means a chosen character). It does not when it says "random", "all", "each", "adjacent", "your hero", "the enemy hero" or "the highest-Attack". "Choose One" names options.

Then the play path:

- **`hearthstone_play.py`.** `play_refusal(game, player_id, card_id, targets=(), choice=None, slot=None)` and `play_card(...)` with the same arguments. Keep HS-6's checks and their order; after the board check, in this order: Secrets (step 1); "Choose an option" (a Choose One card with no `choice`, or one out of range; a `choice` sent for a card without options is refused the same way); "No legal target"; "Choose a target"; HS-6's "Choose a minion or hero in play", unchanged, for an id that is not a minion or a hero on the battlefield; "Not a legal target" for a minion or hero the spec does not allow, for more than one target, and for a target sent to a card or option that takes none; "Choose a place on your board" (a `slot` that is not an integer from 0 to the player's minion count, or a `slot` sent for a card that is not a minion). `slot` None puts the minion at the right end, as today. `play_card` writes the play record, emits the minion's move with `slot` in its payload (step 6 reads it), and passes `targets` to `spell_effect` as today. `card_def.requires_target` is no longer read: the spec decides. `hero_power_refusal(game, player_id, target_id=None)` gains the same target checks, and `use_hero_power` writes the record for the power. Reasons are words a player reads at the control, 8 words at most.
- **`hearthstone_legal_actions.py`.** `_legal_play_card_actions` lists each hand card once per accepted combination of option, target and place: options in printed order, targets in `legal_targets` order, places 0 to n for a minion. Each listed payload holds `card_id`, `targets`, and `choice` and `slot` when they apply. Ids extend today's (`play:<card>[:<target>][:c<choice>][:s<slot>]`); labels stay short ("Play Wrath: Deal 1 damage, draw at Yeti"). `_legal_hero_power_actions` lists the Hero Power once per legal target when it has a spec. `apply_hearthstone_action` passes `payload.get("choice")` and `payload.get("slot")` to `play_card`. Delete `_chosen_spell_targets` (`:314-323`) and with it the engine's import of the bot; grep first. The list must hold exactly the moves the refusal checks accept (proof 4).
- **Hero Powers.** Fireblast (`hero_powers.py:14-61`) and Lesser Heal (`:139-180`) get `PlaySpec(target=TargetSpec(heroes=True))`; each effect reads `chosen(obj, state)` and hits that target; the rule that picked one (killable minion or face; own hero or most damaged minion) moves to the bot (step 7). Mind Spike and Mind Shatter (`:436-475`) the same, though no served deck reaches them.
- **The bot, enough to stay green.** In the same commit, `HearthstoneAIAdapter` names a target for every card and Hero Power with a spec, by step 7's rule, so no game the suite plays has a bot refused for a missing target. Each later commit keeps that true: a card file's commit in step 5 carries the bot's rule for its options (step 7, "Options").

### Step 5. The cards, one commit per card file

For each served card in the table under "What is true now", and each unserved card in a file you are editing that calls `create_choice_and_resolve` for a target:

- Declare its spec beside it (step 4's text rule gives side, kind and filter: "a damaged enemy minion" is `side="enemy"` with `where=damaged`; "a friendly Beast" is `side="friendly"` with `where=beast, other=True`).
- The effect reads its target (`targets[0]` for a spell, `chosen(obj, state)` for a Battlecry or Hero Power) and its option (`chosen(obj, state).choice`). Called with no target or option, it does nothing; there is no fallback pick.
- Delete what picked for the player: the `_get_rng(state).choice(...)` over a target pool, the `create_choice_and_resolve` dialog with its `heuristic_pick` and handler, the Choose One condition. A draw whose text says "random" stays.
- Drop the `requires_target=` keyword from the card's definition. Nineteen definitions pass it: 13 say `True` (the seven served spells of the table, and Hunter's Mark, Bestial Wrath, Dream, Nightmare, Cone of Cold and Humility, in no served deck), and six say `False`, the default (`basic.py:43`; `classic.py:641`, `:651`, `:671`, `:700`, `:763`). Every card that said `True` gets a spec, served or not: once `play_refusal` reads the spec and not the flag, a card without one could be cast with no target.
- Choose One: each option becomes one `Option` with its printed words. Druid of the Claw's option 0 gives Charge (it may attack this turn), option 1 +2 Health and Taunt; Nourish's option 0 gains 2 Mana Crystals, option 1 draws 3; and so on, as printed.
- Cinder Lance, Ice Shackle and Zoltraak Bolt hit the highest-Attack enemy minion with each set's `_highest_attack_enemy_minion_id` (`riftclash.py:89`, `frierenrift.py:131`) and open no dialog. Zoltraak Bolt with no enemy minion hits the enemy hero, as printed.
- Combo (SI:7 Agent): `when` is "a card was played before it this turn" (`cards_played_this_turn > 0`, which `play_card` raises only after a card resolves).
- Stark, Vanguard Guardian and Fearsome Battalion: the target is asked only while one is legal; with none, the card's "If you control no others" or "If none" clause runs.

In the same commit as each file, edit the tests of the Hearthstone domain that call one of its effects with no target or option and asserted the card's own pick: each names its target or option (through `play_card`, `apply_hearthstone_action`, or the record's context manager). Keep each id; list each with the old and the new expectation.

### Step 6. The place (`zone.py`), in its own commit

In `_handle_zone_change`, where the object joins its new zone (`zone.py:476-479`): when the destination is the battlefield and the payload holds an integer `slot`, insert the minion before its controller's `slot`-th minion in `battlefield.objects` (append when `slot` equals that count). Every other move appends, as today. `get_adjacent_minions` reads that order (`interceptor_helpers.py:3781-3808`), so Defender of Argus, Flametongue Totem and Dire Wolf Alpha see the place.

### Step 7. The legacy bot names its choices (`hearthstone_adapter.py`), in its own commit

PLAN §2.4: the old adapter is deleted at the swap, not improved. Change only what it must name:

- **Targets.** `_choose_spell_targets` (`:1087-1096`) answers for every card or Hero Power with a spec, minions included, from `legal_targets` only: its existing categories (`_smart_spell_targeting` for hard, `_basic_spell_targeting` otherwise) restricted to the legal set; a heal ("restore") goes to its own hero if it is missing Health, else its most damaged friendly character; a buff ("give", "+") to its highest-value friendly minion; anything else harmful to the highest-threat legal enemy. A pick outside the legal set falls back to the first legal target in that order. Fireblast keeps the rule its card had (a killable enemy minion, else the enemy hero), now in the bot.
- **Options.** The eight Choose One cards' rules move from the cards into the bot unchanged (Druid of the Claw and Ancient of War take the Taunt option; Wrath deals 3 to a minion it kills, else 1 and draws; Nourish ramps below 8 Mana Crystals, else draws; Ancient of Lore heals below 15 Health, else draws; Cenarius buffs with 3 or more other minions, else summons; Keeper silences a minion with abilities, else deals 2; Mark of Nature, read its card). They were the bot's decisions written in the cards.
- **Places.** None: the bot keeps the right end.
- **Refused cards.** `_choose_card_to_play` (`:294-392`) and `_choose_coin_enabler` (`:394-444`) skip a card the rule refuses with the bot's chosen targets and option (`play_refusal(...)` is not None) in place of their two `requires_target` gates (`:340-346`, `:432-437`), so a duplicate Secret or a spell with no legal target does not end the bot's play loop.
- `_use_hero_power` (`:1412-1416`) passes its target.

### Step 8. The puzzle loader and file, in its own commit

- `puzzle_setup.py:168-169`: delete the loop that registers both seats as bots; no served card opens a dialog any more. `_normalize` (`:332-342`) fills `modes` from the payload's `choice` (`(choice,)` or `()`) and `placement` from its `slot`.
- `puzzles.yaml`: `hearthstone-attack-before-execute` avoids Execute, which is no longer offered while no enemy minion is damaged; it gets `guarded: tests/hearthstone/test_hs7_breaks.py::test_a_spell_with_no_legal_target_is_not_offered_and_costs_nothing` (PLAN §4.2; check 1 reads that file for `def <name>(`, `test_puzzles.py:111-114`). `test_guarded_mirror_images_keep_every_attack_off_the_hero` takes the first guarded position, which stays the Mirror Image one (`:68`): keep that order. Remove `after: [HS-7]` at `:33` and `:163` once those positions pass.
- `test_puzzles.py:7-12`: the docstring says the list shows a targeted spell once, at the bot's target; it now lists every target.

### Step 9. The Ultra prompt, in its own commit

`prompts/ultra_ai/hearthstone.md:63-66` say `targets` is optional for a play and the Hero Power; it is required for a card or Hero Power that names a target, and a refusal says "Choose a target". `:69-78` say a pending choice is used for target prompts; Hearthstone opens none now. Say only what is true. The request carries no `choice` or `slot` yet (see "Not yours"), so do not tell the agent to send them.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Source | Step; test |
|---|---|---|
| Target specs for the `requires_target`, random-target and Choose One cards, Fireblast and Lesser Heal; complete legal actions with targets, options and places; no engine-to-bot import | §4.7 row; `hearthstone.md` §7 units 9-10 | 4-7; R1, R2, R6-R8, R15, G1, G2 |
| Execute and the other dialog cards take their target from the move for any seat; the loader stops registering both seats as bots | §4.9 item 20 (PUZ-hs) | 5, 8; R3-R5, proof 5 |
| Ignis Ascendant's setup never reruns after a return; `_register_leave_cleanup` goes | §4.10 item 20 (HS-4) | 3; R13 |
| Silence leaves the aura's cost modifier | §4.10 item 23 (HS-4) | 2; R11 |
| Freezing Trap's "costs (2) more" is lost | §4.11, HS-6 row | 3; R14 |
| A second copy of a Secret, or a sixth, can be played | §4.11, HS-6 row | 1; R10 |
| A `make_cant_attack` minion is offered an attack that spends it | §4.12 item 22 (HS-6) | 1; R9 |
| `RETURN_TO_HAND` fires no leave watchers (the full-hand half is HS-12's) | §4.12 item 20 (HS-6) | 3; R12 |
| Found while writing this brief: `random_targets.py` reads nothing since HS-3, and 50 served cards choose a target, not 19 | probes | 5; R1 |
| Found while writing this brief: Void Matrix's "Can't attack" is a flag nothing reads; buffed, it attacks | `probe_vm.py` | 1; R9 |
| Found while writing this brief: a targeted spell with no legal target is offered, paid for and does nothing (Execute) | probe | 4; R4 |
| Found while writing this brief: Cinder Lance, Ice Shackle and Zoltraak Bolt print "the highest-Attack enemy minion" and open a dialog | `hearthstone.play.md:84` | 5; R16 |
| Found while writing this brief: Ignis Ascendant's text says "instead of 1"; Rift Spark deals 2 | `stormrift.py:70-87`, `:781` | 3 (a one-word fix; no test) |

Not yours, met on the way; report each in one line: a minion the full-hand rule burns keeps its cost aura (HS-12); a resurrected minion keeps its buffs (SRV-3 this wave); the board sends no target, option or place, and reads `hero_power_cost || 2` (HS-8); the request carries no `choice` or `slot` (`PlayerActionRequest` has no such field, and `models.py` is SRV-3's this wave), so neither the server nor the recorder can send them; a silenced minion keeps its blank `card_def` when it returns to the hand (Silence rewrites it, `misc.py:101-109`), if you see a player meet it.

## Tests

Regression tests reach the rule only through entry points that exist at the base, so that reversing your source shows them failing on behaviour, not on an import: `play_card(game, pid, card_id, targets)`, `apply_hearthstone_action` with `choice` and `slot` in the payload (the base ignores them), `legal_hearthstone_actions`, `attack`, `use_hero_power(game, pid, target_id)`, `pipeline.emit`, `effective_cost`, the server's `handle_action`, and `inspect` on card sources. Assert on state (zones, damage, life, cost, board order, pending choice) and the answer's `ok` and reason. The regression files do not import `hearthstone_targets`; the guards that do are listed apart.

`tests/hearthstone/test_hs7_breaks.py`:

- R3 `test_a_human_execute_names_its_target_or_is_refused`: through the server (`tests/test_hearthstone_human_path.py`'s fixture), a person's Execute at a damaged enemy minion destroys it and opens no choice; with no target it is refused "Choose a target", spends nothing and opens no choice. At the base the second half answers ok, spends 1 and leaves a choice pending.
- R4 `test_a_spell_with_no_legal_target_is_not_offered_and_costs_nothing`: Execute with only an undamaged enemy minion is not listed, and `play_card` answers "No legal target" with the mana and hand unchanged.
- R5 `test_the_legal_list_offers_execute_at_each_damaged_enemy_minion_for_any_seat`: two damaged enemy minions, neither seat a bot: two Execute actions, one per minion; applying each (on a fresh game) destroys that minion and leaves no pending choice.
- R9 `test_a_minion_that_cannot_attack_is_not_offered_and_is_refused`: Ancient Watcher, and Void Matrix given +4/+4: no attack listed; a sent attack answers "It cannot attack", `attacks_this_turn` 0, enemy life unchanged. A guard beside it: a silenced Ancient Watcher may attack.
- R10 `test_a_second_copy_of_a_secret_and_a_sixth_secret_are_refused`: the second Explosive Trap and the sixth distinct Secret are refused with their reasons, cost nothing and are not listed.
- R11 `test_a_silenced_aura_minion_changes_no_cost`: Sorcerer's Apprentice in play, Fireball costs 3; silenced, 4; destroyed, 4. A guard: Kirin Tor Mage's one-shot discount survives a Silence of Kirin Tor Mage.
- R12 `test_a_minion_returned_by_return_to_hand_ends_its_cost_aura`: Mana Wraith returned by `RETURN_TO_HAND` into a 5-card hand: both players' modifiers go. Sap on an enemy Mana Wraith does the same.
- R13 `test_ignis_ascendant_returned_and_replayed_keeps_its_spell_damage_and_spark[bounce|return_to_hand]`: replayed after the return, Fireball deals 7 and the first spell summons an Ascendant Spark. The `bounce` case fails at the base; the `return_to_hand` case passes at the base and is a guard of step 3's two fixes together.
- R14 `test_freezing_trap_returns_the_attacker_costing_2_more`: the Yeti is in the hand at cost 6; replayed, then returned by an enemy Sap, it costs 4.

`tests/hearthstone/test_hs7_targets.py`:

- R2 `test_each_card_hits_the_target_the_move_names[<card>]`, one case per served card of the table (Battlecries and spells; Choose One cards with an option), plus Fireblast and Lesser Heal: a position with at least three legal targets, the move naming one the old rule would not take; over seeds 0 to 9 the named target, and only it, takes the effect the text says (damage, destroyed, transformed, controlled, buffed, healed, silenced, returned). The cards that already honour a sent target (the seven `requires_target` spells and the eight dialog spells) pass at the base and are guards; list which cases fail at the base.
- R6 `test_fireblast_and_lesser_heal_take_their_target`: Fireblast at an enemy Yeti (5 Health, enemy hero at 30) damages the Yeti; Lesser Heal at a damaged friendly minion while its hero is hurt heals the minion.
- R7 `test_choose_one_takes_the_option_the_move_names`: through `apply_hearthstone_action`, Druid of the Claw with `choice` 0 has Charge and no Taunt (the old rule always took Taunt); Wrath with `choice` 0 at a 5-Health enemy minion deals 3 and draws nothing (the old rule dealt 1 and drew); Keeper of the Grove with `choice` 1 at an enemy Chillwind Yeti given +2 Attack silences it: 4 Attack, no damage (the Yeti has no interceptor, so the old rule dealt 2 instead).
- R8 `test_a_minion_goes_where_the_move_puts_it`: Wisp and Yeti in play, Defender of Argus with `slot` 1: board order Wisp, Defender, Yeti, and both neighbours have Taunt and +1/+1.
- R16 `test_the_highest_attack_cards_hit_the_highest_attack_enemy_minion`: Cinder Lance, Ice Shackle, Zoltraak Bolt cast by a seat that is not a bot hit the highest-Attack enemy minion and leave no pending choice.

`tests/hearthstone/test_hs7_census.py`:

- R1 `test_no_served_card_picks_a_target_its_text_names`: for each served card (the 15 decks) and served Hero Power, by `inspect`: a card whose text names a chosen target (step 4's text rule) draws no target from the RNG and calls no `create_choice_and_resolve`. And for each such card, a constructed position with two legal targets lists it at both. Fails at the base, naming the cards.
- R15 `test_the_legal_list_imports_no_bot`: a subprocess builds a game with Fireball in hand, lists the legal actions, and finds no `src.ai` module in `sys.modules`.

Guards (they import the new module, so they run at your head only):

- G1 `tests/hearthstone/test_hs7_spec.py`: each reason of step 4, asserting nothing changed; every served card the text rule flags has a spec, and every spec'd card is flagged or listed with a reason (the census, both ways); the play record is empty after every move, a refused one included.
- G2 `tests/hearthstone/test_hs7_legal.py`, the property test: over the 15 puzzle positions and the decision points of four seeded legacy games (two Vanilla, one Riftclash, one Frierenrift), (a) every listed action, applied to a fork of the game (`src.ai.core.fork.fork`), answers ok; (b) for each hand card, every combination of target (each object on the battlefield, or none), option (each, or none) and place (each, or none) is listed exactly when `play_refusal` accepts it, and likewise for the Hero Power. Under 30 s.

## Proofs

Run from your worktree root with `PYTHONPATH=.`. Give each command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head** (PLAN §4.2): `git diff ce560a848..HEAD -- src/engine/hearthstone_targets.py src/engine/hearthstone_play.py src/engine/hearthstone_legal_actions.py src/engine/hearthstone_combat.py src/engine/pipeline/handlers/zone.py src/engine/pipeline/handlers/misc.py src/cards/hearthstone src/ai/hearthstone_adapter.py | git apply -R`, run the three regression files with `-rA`, then `git checkout -- <those paths>`, and show `git status --short` clean. Every case named a regression above fails on behaviour; the cases named guards pass at both. Then the head run: all pass. Run G1 and G2 at your head.
2. **The tests.** Step 0.2's and 0.3's commands at your head: every test keeps its step-0 outcome except your new ids (passed), the Hearthstone-domain tests you edited (each listed with its reason), and the flips under "Tests your change flips".
3. **One rule, no picks left.** Each prints nothing at your head:
   - `git grep -n "src\.ai" HEAD -- 'src/engine/hearthstone_*.py'`;
   - `git grep -n -w _register_leave_cleanup HEAD -- src tests scripts`;
   - `git grep -n -w _chosen_spell_targets HEAD -- src tests scripts`;
   - `git grep -n create_choice_and_resolve HEAD -- src/cards/hearthstone` (or only unserved cards you list);
   - `git grep -n requires_target HEAD -- src/cards/hearthstone src/engine/hearthstone_play.py src/engine/hearthstone_legal_actions.py src/ai/hearthstone_adapter.py`.
   And `git grep -n "\.choice(" HEAD -- src/cards/hearthstone` shows only cards whose text says "random" (R1 checks it).
4. **The legal list is the rule.** G2 passes; give its counts (positions, actions listed, combinations checked).
5. **The puzzles.** `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone/test_puzzles.py`: `85 passed`, no xfail (base `82 passed, 3 xfailed`). Step 0.5's dump at your head: give each difference from the base, grouped (new targets, options and places; Execute no longer offered while no enemy minion is damaged). No other difference.
6. **The legacy bot still plays every card.** As HS-6's proof 6: 30 seeded games, legacy hard on both seats, 18 over the nine Vanilla decks (built as `tests/test_hearthstone_rng.py:92-137` builds one) and 12 over the six variant decks (each with its `install_<variant>_modifiers`, `puzzle_setup.py:84-99`), capped at 60 half-turns: every game ends with a winner or at the cap, no exception. Report the results; the bot's refused moves by reason (none may be "Choose a target", "Choose an option", "No legal target" or "Not a legal target"); and, per converted served card, how often a bot held it with the mana and how often it played it (the fire census, `CLAUDE.md`). A card held and never played is named with the reason. Then `pytest tests/test_hearthstone_bot_vs_bot.py tests/test_hearthstone_rng.py tests/test_variant_tournament.py tests/test_hearthstone_codex_playtest.py` passes.
7. **Imports.** `python3 -c "import src.server.main"` and `python3 -c "import src.cards.hearthstone"` exit 0; `python3 -m py_compile scripts/play/stormrift_play.py scripts/play/hearthstone_codex_match.py scripts/play/play_hearthstone.py` exits 0.
8. **No new lint.** `ruff check --select F --output-format concise` on each edited and new Python file shows no finding step 0.6 did not.
9. **The domain.** `scripts/ci_quick.sh --base ce560a848 --plan hearthstone` escalates to `full` (you edit `zone.py` and `misc.py`, shared files). A full run cannot exit 0 while the base's failures stand (PLAN §4.2), so suite_diff is the verdict.
10. **suite_diff** (PLAN §2.1). The run's prompt names the wave's base files (at this writing `hd/base5/base.xml` and `base_direct.txt` in the run's scratch folder, made at `ce560a848` on the Linux suite box by the coordinator's `hd/remote_suite.sh`; pytest's last line `249 failed, 16693 passed, 216 skipped, 158 xfailed`). Make your head's files the same way after your last commit (`SUITE_TOOLS=<scratch>/hd/base5 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`), then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The only differences: your new ids (all passed); the Hearthstone-domain tests you edited (same id, passed); the flips you name; the recordings. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## Tests your change flips

Files you do not own. Name each id in your report with its cause and the expectation it should now hold; do not edit it (PLAN §4.2):

- `tests/server/test_choice_route.py::test_answering_cinder_lance_kills_the_minion_and_the_answer_serializes`. It calls `cinder_lance_effect` and answers the dialog it opens; after step 5 Cinder Lance opens none. The route's fix it guards (an answer whose events carry a card definition) still needs a test: suggest one that opens its own `create_choice_and_resolve` choice whose handler returns an `ADD_TO_HAND` with a card definition.
- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]`, and `[mtg]` if the Magic recording moves (see "Recordings").
- Each Magic test step 3's `RETURN_TO_HAND` change flips, with the card and the watcher that now fires.

## What must not change

- Every card's name, cost, stats and deck lists; every card's text but Ignis Ascendant's one word (`tests/test_hearthstone_one_definition.py` passes unedited).
- What each card does to its target; only who chooses the target and the option changes.
- Every price on every path (`tests/test_hearthstone_cost.py` passes).
- HS-6's reasons and the order of its checks; the `async` signatures of `apply_hearthstone_action`, `Game.use_hero_power` and `HearthstoneCombatManager.declare_attack`.
- How the legacy bot chooses which card to play, which Hero Power use to make and what to attack, apart from step 7.
- Every other mode, apart from Magic's `RETURN_TO_HAND` now passing through the pipeline (named).

## Recordings

PLAN §4.2. Record `hearthstone` and `mtg` at your head (`--out <scratch>/<mode>.head.json`) and compare each whole with step 0.4's base recording, every differing path grouped. Expected, a guess to check: the Hearthstone recording changes. The recorder sends the legal list's first fresh action with its `targets` (`tests/server/snapshot_recorder.py:303-318`), so the person's targeted Battlecries and spells now hit what the list names; it cannot send `choice` or `slot` (the request has no such field), so the person's Choose One cards are refused "Choose an option" and every `slot` variant is one request; the bot names its own targets. The Magic recording changes only if its seeded game meets a `RETURN_TO_HAND` card with a leave watcher. The other eight recordings must equal their base runs. Name each difference with its cause and step; never run `--write`, never commit a fixture.

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit the coordinator names: wave 4 merged on `hd-bots`, `ce560a848`, where this brief's line numbers were read. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Proof 6's 30 games are the one batch allowed; start no tournament, no ladder and no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **Deleting a name.** First grep the HEAD tree so the sparse checkout hides nothing: `git grep -n "<name>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests ARCHITECTURE.md README.md`. A hit in a file you do not own stops that deletion unless this brief names it.
- **New test files** are named so that `tests/conftest.py` gives them Hearthstone (`tests/hearthstone/test_hs7_*.py`).
- **A tool names no generated path** (PLAN §4.2). A comment, docstring or prompt line you write names only tracked paths.
- **suite_diff on one machine.** Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- The "What is true now" table at the base and again at your head.
- As built: `hearthstone_targets.py`'s types and functions; where the play record lives and who writes it; the signatures of `play_refusal`, `play_card`, `hero_power_refusal` and `use_hero_power`; the reason table in check order, HS-6's rows included; the legal action's payload keys and id form; the `slot` rule in `zone.py`.
- The census: each converted card with its spec in one line (side, kind, filter, options), and each served card the text rule flags that you did not convert, with the reason.
- The legacy bot's rule for targets and options as built, and proof 6's fire census.
- Every test id added, deleted, edited or whose outcome changed, with the reason; the flipped tests in files you do not own, each with its new expectation.
- Each recording difference, grouped, with its cause.
- For HS-8: the payload keys the board must send (`targets`, `choice`, `slot`), the reasons it will show, and what the server would need to carry `choice` and `slot`. For HS-9: the legal list's width per decision on proof 6's games (median and largest), since its beam's children are these actions.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, the ones under "Not yours" among them.
