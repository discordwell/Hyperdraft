# HS-7b: Three served cards take the target their text names, an untargetable minion stays untargetable, and a silenced minion comes back as printed

Wave 6, cut from `hd-bots` at the wave's base `910384974`. Needs HS-7 (wave 5: target specs, the play record, the legal list with every target), merged there. Runs beside HS-8 (the board) and the other early units; no file is shared. Later units that build on it: HS-9 (wave 6, a late unit: its port lists the targets this unit gives Swipe and Shield Slam), HS-8's board on the merged head (a person's Swipe asks for its 4-damage target; the wave's integration checks it, PLAN §4.5), HS-12 and HS-14 (wave 8). Plan: `docs/draft-door/PLAN.md` §4.7 row HS-7b; §3.1 row Hearthstone; §4.14 items 3, 13, 14 and 41; §7 (the 45 unserved cards). Brief written 2026-12-15. Every path and line number below was read at `910384974`.

## Goal

The owner asked for the breaks a player meets to be fixed, and for normal mechanics: a card a player casts does what its text says, and a targeted card asks for its target (PLAN §3.6). HS-7 made 54 served cards and two Hero Powers take their target from the move. Three served cards it did not reach still choose for the player, and two rules a player can meet are wrong:

- **Swipe** ("Deal 4 damage to an enemy and 1 damage to all other enemies", the Druid decks) puts its 4 damage on a random enemy minion, never on the hero while a minion stands, and refuses a target the move names.
- **Shield Slam** (two Warrior decks) prints "Deal 1 damage for each Armor you have." with no recipient, and hits a random enemy minion.
- **Void Sprite** (the Riftclash and Stormrift Cryomancer decks) freezes a random damaged enemy minion, while its text says "Freeze one".
- **"Can't be targeted by spells or Hero Powers"** (Faerie Dragon, Laughing Sister; in no served deck today) is not part of the legal-target rule: a Fireball kills a Faerie Dragon.
- **A silenced minion that comes back is still blank.** Silence replaces the minion's `card_def` with a copy that has no text, no Battlecry, no Deathrattle and no setup (`pipeline/handlers/misc.py:119-128`). When the minion leaves the battlefield and returns (resurrected by Heiter, Priest of the Goddess in Frierenrift, or returned to the hand and replayed), it keeps that copy: its text reads "", it registers no interceptor, and its Deathrattle and Battlecry never fire again.

What a player or a caller sees when it is done:

- A Swipe names its 4-damage enemy, a minion or the hero; the other enemies take 1. A Swipe sent with no target is refused "Choose a target" and spends nothing. The legal list offers Swipe once per enemy character.
- Shield Slam reads "Deal 1 damage to a minion for each Armor you have." (the printed card), names its minion, and deals the Armor count to it. The legal list offers it once per minion.
- Void Sprite's Deathrattle does what its text says, and its text says what it does (the design call is step 3's).
- Faerie Dragon and Laughing Sister are not legal targets of a spell or a Hero Power; a Battlecry may still target them; a silenced Faerie Dragon may be targeted.
- A silenced Loot Hoarder resurrected draws on its next death; one returned to the hand and replayed has its printed text and draws on its death.
- A stolen minion's attack refused "Not your turn" (HS-7's proof 6) is explained and held by a test; it was not an engine fault (step 0).

## Read first

- `CLAUDE.md`, `ARCHITECTURE.md`.
- PLAN: §1.3 (`legal`: targets are fields of the action); §2.1 (the proof rule); §3.1 row Hearthstone; §3.6; §4.2 ("Machine", "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "Puzzle files move with the change", "New test files", "Proof greps"); §4.3 rows `src/engine/pipeline/**` (HS-7b holds `handlers/misc.py`'s Silence; MC-6 holds `handlers/zone.py` this wave) and `src/engine/mode_adapter.py` (PKM-7's this wave); §4.5 (the two contracts that meet on the merged head); §4.7 rows HS-7, HS-7b, HS-8, HS-9; §4.14 items 3, 13, 14, 41; §7, the bullet on the 45 unserved cards.
- `docs/draft-door/wave-5/HS-7.md` (the brief, for the form of the target work) and `docs/draft-door/wave-5/reports/HS-7.md` whole: "As built" (`hearthstone_targets.py`, the play record, the reason table, the legal list), "The census", "The legacy bot as built", "Breaks met that belong to another unit".
- `docs/draft-door/wave-5/reports/SRV-3.md`: the reset of a minion back from the graveyard (`HearthstoneModeAdapter.on_leave_battlefield_to_hidden`).
- `docs/draft-door/wave-5/reports/INTEGRATION.md`: "Breaks for others", the Hearthstone part (lines 183-189).
- The code at `910384974`:
  - `src/engine/hearthstone_targets.py` whole (193 lines): `TargetSpec` `:42-47`, `declare` `:72-75`, `spec_of` `:78-80`, `legal_targets` `:95-126` (the minion bucket and its Stealth rule `:111-115`).
  - `src/engine/hearthstone_play.py`: `_target_refusal` `:69-87`, `play_refusal` `:90`, `play_card` `:138`, `attack` `:239-252` (a seat that sends another seat's attacker gets "That attacker is not yours", `:245-246`).
  - `src/engine/pipeline/handlers/misc.py`: `_handle_silence_target` `:83-128`; `_handle_transform` `:131` (its `clear_interceptors` and `clear_card_def` branches, read only).
  - `src/engine/pipeline/handlers/zone.py:540-556` (read only): the mode adapter's reset runs inside the zone change (`:544`), then setup re-runs for a card entering the battlefield only while `obj.interceptor_ids` is empty (`:546-556`).
  - `src/engine/pipeline/core.py:87-148` (read only): `_cleanup_departed_interceptors` removes `while_on_battlefield` and `until_leaves` interceptors after REACT on a `ZONE_CHANGE`, `OBJECT_DESTROYED`, `SACRIFICE` or `EXILE`.
  - `src/engine/mode_adapter.py:437-476` (read only, PKM-7's this wave): `HearthstoneModeAdapter.on_leave_battlefield_to_hidden` restores `characteristics` from `card_def` for a minion bound for the hand or library and for one resurrected.
  - `src/cards/hearthstone/druid.py`: `swipe_effect` `:201-220`, `SWIPE` `:222-228`. `src/cards/hearthstone/warrior.py`: `shield_slam_effect` `:430-445`, `SHIELD_SLAM` `:447-452`. `src/cards/hearthstone/stormrift.py`: `frost_wisp_deathrattle` and `FROST_WISP` `:1175-1200` (the same set's precedent, "Freeze a random enemy minion"), `void_sprite_deathrattle` `:1203-1221`, `VOID_SPRITE` `:1224-1233`. Deck lists: Swipe `decks.py:178`, `:512`; Shield Slam `decks.py:77`, `:235`; Void Sprite `riftclash.py:1265-1266`, `stormrift.py:2575`.
  - `src/cards/hearthstone/classic.py`: `faerie_dragon_setup` `:1062-1087` (grants the ability `elusive` through `QUERY_ABILITIES`), `FAERIE_DRAGON` `:1089-1098`, `LAUGHING_SISTER` `:2811-2818`; `sylvanas_windrunner_deathrattle` `:2327-2350`.
  - `src/ai/hearthstone_adapter.py` (read only unless step 6 needs it): `_choose_spell_targets` `:1136`, `_execute_attacks` `:1521-1566`, `_execute_attack` `:1962-1967`.
  - Tests to copy: `tests/test_hearthstone_play.py:41-80` (`_game`, `_make`, `_set_mana`, `_zone`), `tests/test_hearthstone_return_from_graveyard.py` (a resurrection by `RETURN_FROM_GRAVEYARD`), `tests/hearthstone/test_hs7_breaks.py`, `test_hs7_targets.py`, `test_hs7_census.py`, `test_hs7_spec.py`.

## Files you own

- `src/cards/hearthstone/druid.py`: `swipe_effect` and `SWIPE` only.
- `src/cards/hearthstone/warrior.py`: `shield_slam_effect` and `SHIELD_SLAM` only.
- `src/cards/hearthstone/stormrift.py`: `void_sprite_deathrattle` and `VOID_SPRITE` only.
- `src/engine/hearthstone_targets.py`: `legal_targets`, a filter if you need one, the module docstring.
- `src/engine/pipeline/handlers/misc.py`: `_handle_silence_target` only (and a helper beside it that only it calls).
- New `tests/test_hearthstone_w6_rules.py` (regression tests and guards; `tests/conftest.py` gives `tests/test_hearthstone*` the Hearthstone domain).
- `tests/hearthstone/test_hs7_census.py`, `tests/hearthstone/test_hs7_spec.py`, `tests/hearthstone/test_hs7_targets.py`: only the counts, lists and cases the three cards change (step 4).
- Test files of the Hearthstone domain (the files `scripts/ci_quick.sh --base 910384974 --plan hearthstone` lists) whose tests cast Swipe, Shield Slam or Void Sprite with no target and assert the card's own pick, or assert the blank `card_def` Silence leaves. Edit only those tests, keep each id, list each. Known: `tests/hearthstone/unhappy/test_hs_unhappy12.py:499-523`, `test_hs_unhappy48.py:207-235`, `test_hs_unhappy63.py:212-240` and `test_hs_unhappy108.py:804-818` (Shield Slam with no target); `tests/test_hearthstone_depth.py` names the cards (check it). `git grep -l SILENCE_TARGET -- tests` lists 44 files; most assert the minion's state on the battlefield, which this unit keeps, and stay unedited.
- `src/ai/hearthstone_adapter.py`: `_choose_spell_targets` only, and only if proof 6 shows the legacy bot naming a friendly minion for Swipe or Shield Slam or holding either card. No other wave-6 unit edits this file.
- Your report: `docs/draft-door/wave-6/reports/HS-7b.md`.

## Scope against the plan's row

- **`src/engine/hearthstone_combat.py` is dropped.** The row gives it to this unit "only if the stolen minion's refusal is there". The brief writer reproduced the refusal and it is not (step 0, item 6): the legacy bot attacks from a stale list after Sylvanas Windrunner's Deathrattle takes its Mana Wyrm. The engine is right. This unit adds a guard test of the engine's answer and changes no combat code.
- **Shield Slam's text changes**, to the printed card's "Deal 1 damage to a minion for each Armor you have." The base text names no recipient, so the census's text rule cannot see the target, and a player reading it cannot know who is hit. This is the one card text this unit changes besides Void Sprite's (step 3).
- **Three HS-7 test files**, for their counts and lists only. Today `test_hs7_census.py::test_the_text_rule_flags_the_known_cards` asserts exactly 54 flagged served cards, and `test_hs7_spec.py::test_every_specd_card_is_flagged_or_listed_with_a_reason` fails for any spec'd card the rule does not flag. Swipe's "all other enemies" keeps the rule from flagging it (the rule skips a sentence with "all"), and Shield Slam's new text is flagged. No other wave-6 unit holds `tests/hearthstone/` (HS-14 holds it in W8).
- **The legacy bot, conditionally.** It is the server's bot until HS-13. `_choose_spell_targets` already names a target for any card with a spec from `legal_targets` (HS-7's report, "The legacy bot as built"); if it names a friendly minion for Swipe or Shield Slam, or never plays them, its target rule is fixed for these two cards and nothing else.
- **Not this unit's:** Cabal Shadow Priest's control (step 0, item 7) and the 45 unserved cards that draw their target from the RNG (§7: a unit that serves one gives it a target first).

## Do not touch

- `src/engine/pipeline/handlers/zone.py` (MC-6 this wave), `src/engine/pipeline/core.py`, `src/engine/mode_adapter.py` (PKM-7), `src/engine/game.py`, `src/engine/types.py` (no unit), `src/engine/hearthstone_play.py`, `src/engine/hearthstone_legal_actions.py`, `src/engine/hearthstone_combat.py`, `src/engine/hearthstone_turn.py` (HS-9).
- `src/server/**`, `frontend/**`, `tests/server/**` (HS-8), `src/ai/hearthstone/**`, `tests/ai/hearthstone/**` (HS-9), `src/ai/core/**`.
- Every other card's function or text; `src/cards/hearthstone/decks.py`; the deck lists in the card files.
- `tests/fixtures/**`, `tests/conftest.py`, `pytest.ini`. Never commit a recording.

## What is true now

Measured by the brief writer at `910384974` on this Mac. Scripts in the run's scratch folder `hd/w6/_plan/hs/` (`probe_hs7b.py`, `probe_swipe.py`, `probe_notyourturn.py`, `probe_nyt_trace.py`, outputs `*.out` beside them); rebuild them from this table if they are gone. Each engine row is a fresh game built with `tests/test_hearthstone_play.py`'s `_game` and `_make`, seat A active, neither seat a bot.

| Case | At `910384974` |
|---|---|
| Swipe in hand, a Chillwind Yeti and a Boulderfist Ogre on the enemy board, seeds 0-9 | listed once, with `targets: []`; sent at the Ogre: refused "Not a legal target"; sent with none: the 4 lands on the Yeti in 6 seeds and the Ogre in 4, never the hero; the other minion and the hero take 1 |
| Shield Slam, 5 Armor, the same board, seeds 0-9 | listed once with no target; sent at the Ogre: refused "Not a legal target"; sent with none: 5 to the Yeti in 6 seeds, the Ogre in 4 |
| Void Sprite dies, two damaged enemy minions, seeds 0-9 | freezes the Yeti in 6 seeds and the Ogre in 4 |
| Faerie Dragon on the enemy board | in Fireball's and in Fireblast's `legal_targets`; Fireball at it: ok, the Dragon in the graveyard |
| Loot Hoarder silenced, destroyed, then `RETURN_FROM_GRAVEYARD` to the battlefield, then destroyed | back on the battlefield with `card_def.text` "" and 0 interceptors; its second death draws 0 |
| Loot Hoarder silenced, `RETURN_TO_HAND`, replayed with `play_card` (slot 0), then destroyed | in the hand `card_def.text` ""; replayed ok with 0 interceptors; its death draws 0 |
| The legacy bot, hard on both seats, the nine Vanilla class decks paired as `tests/test_hearthstone_rng.py:92-137` pairs them, seeds 100-129, `state.rng_seed` and the global `random` set to the seed, cap 60 half-turns | one attack refused "Not your turn" in 30 games: seed 109, Mage against Priest, turn 13 |
| That attack, traced (`probe_nyt_trace.out`) | in the Mage's attack round, the Mage's attack kills Sylvanas Windrunner, whose Deathrattle (`CONTROL_CHANGE`, permanent) gives the Mage's Mana Wyrm to the Priest; the bot goes on through the attacker list it built before the round (`hearthstone_adapter.py:1538-1552`) and attacks with the Mana Wyrm, passing the attacker's new controller as the acting seat (`:1967`), so the combat manager answers "Not your turn". A seat that sends another seat's minion gets "That attacker is not yours" (`hearthstone_play.py:245-246`) |

## Change

Reproduce first (step 0), write each regression test before its source change, commit each green step at once. The steps are in priority order: if time runs out, stop at a step's end and report what is left.

### Step 0. Reproduce at the base

1. Rerun the probes (or rebuild them from the table) into your scratch folder; every row must reproduce.
2. Keep per-test outcomes at the base (`--junitxml`) for the Hearthstone domain (`scripts/ci_quick.sh --base 910384974 --plan hearthstone` lists its files) plus `tests/ai/hearthstone tests/test_hearthstone_return_from_graveyard.py tests/server/test_client_state_snapshots.py`, under `nice -n 10`.
3. Record Hearthstone to scratch: `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hearthstone.base.json`.
4. Count `ruff check --select F --output-format concise` findings on every file you will edit.
5. Run the census tests as they are: `python3 -m pytest -q -p no:cacheprovider tests/hearthstone/test_hs7_census.py tests/hearthstone/test_hs7_spec.py tests/hearthstone/test_hs7_targets.py`, and keep the output.
6. The stolen minion (§4.14 item 41): rerun `probe_notyourturn.py` and `probe_nyt_trace.py`. Expected as in the table. Nothing to fix in the engine; step 5 adds the guard.
7. Cabal Shadow Priest's steal sends a `GAIN_CONTROL` with no `duration` (`priest.py:461-466`), which the handler reads as `end_of_turn` and marks the minion for return (`pipeline/handlers/control.py:12-23`); the Hearthstone turn manager never reads that mark (only `turn.py:506` and `finance_turn.py:1546` do), so the steal is permanent, as printed, by accident, and Shadow Madness's "until end of turn" (unserved) never ends. Check it with a one-turn probe and report it as a break for the Hearthstone track; do not fix it (none of its files is yours).

### Step 1. Swipe and Shield Slam take their target (`druid.py`, `warrior.py`), one commit

- **Swipe.** `declare(SWIPE, PlaySpec(target=TargetSpec(side="enemy", heroes=True)))`. `swipe_effect` reads `target_in_play(targets, state)`: 4 damage to it, 1 to every other enemy character (`get_enemy_targets`). With no target it does nothing (the rule refuses the move first). Delete the `_get_rng(state).choice(...)` line.
- **Shield Slam.** Text "Deal 1 damage to a minion for each Armor you have." `declare(SHIELD_SLAM, PlaySpec(target=TargetSpec()))` (any minion, friendly or enemy, as printed). `shield_slam_effect` deals the player's Armor to `target_in_play(targets, state)`; with 0 Armor it deals nothing and the spell is still cast (a 0-damage cast is legal in Hearthstone; keep today's "0 Armor does nothing" behaviour). Delete the RNG pick.
- In the same commit, edit the Hearthstone-domain tests that cast either card with no target and asserted the random pick (Files you own): each names its target through `play_card` or the record's `playing` context manager, as HS-7 did. Keep each id; list each with its old and new expectation.

### Step 2. Untargetable minions (`hearthstone_targets.py`), one commit

In `legal_targets`, a minion with `has_ability(obj, "elusive", state)` is not a legal target of a card whose types hold `CardType.SPELL` or `CardType.HERO_POWER`; a minion card's Battlecry may still name it. The ability is granted by `faerie_dragon_setup`'s `QUERY_ABILITIES` interceptor, which Silence removes, so a silenced Faerie Dragon is targetable again. Say it in the docstring. `play_refusal` reads `legal_targets`, so a Fireball sent at the Dragon is refused "Not a legal target" with no change to `hearthstone_play.py`.

### Step 3. Void Sprite (`stormrift.py`), one commit: the design call

A Deathrattle resolves on either player's turn, often in the middle of the other player's attack, where no person is asked anything, and no Hearthstone Deathrattle asks its controller to choose. Frost Wisp in the same set prints "Freeze a random enemy minion." The suggested call: Void Sprite's text becomes "Taunt. Deathrattle: Gain 1 Armor. Freeze a random damaged enemy minion." and the code stays as it is (it already freezes one damaged enemy minion at random from the state's RNG). The other choice, asking the controller, needs a pending choice for a seat that is not acting, which HS-7 removed from every card. Decide on the printed card and the rules, and write the reason in your report. Either way the text and the behaviour say the same thing.

### Step 4. The census follows (`test_hs7_census.py`, `test_hs7_spec.py`, `test_hs7_targets.py`), in the commits of steps 1 and 3

- Shield Slam's new text is flagged by the text rule: `test_the_text_rule_flags_the_known_cards` counts 55 served cards (say the number you get and why).
- Swipe has a spec and is not flagged (the rule skips a sentence with "all"): add it to `UNFLAGGED` in `test_hs7_spec.py` with its reason ("its 'all other enemies' is the splash; the enemy that takes 4 is chosen").
- `test_no_served_card_picks_a_target_its_text_names` now covers Shield Slam; Swipe's RNG pick is gone too (step 5's census test holds it).
- `test_a_flagged_card_is_listed_at_two_targets[Shield Slam]` is a new id and must pass on the existing position.
- If `test_hs7_targets.py`'s parametrized list is read from the flagged set, Shield Slam joins it; give it a case where the named minion is not the one the old pick took.

### Step 5. A silenced minion comes back as printed (`misc.py`), one commit

Silence ends with the minion's leaving the battlefield. While it is on the battlefield, nothing changes from today: its interceptors are gone, its keywords and buffs are cleared, its text reads "" and no Deathrattle or Battlecry of it can fire. When it moves off the battlefield (to the graveyard, the hand or the library), its `card_def` is the printed card again, so a later return runs its setup from the printed card (`zone.py:546-556` runs setup only while `obj.interceptor_ids` is empty) and the mode adapter restores its printed characteristics (`mode_adapter.py:458-476`).

The only file of the path that is yours is `misc.py`, so the restore must start from Silence. A suggested shape, to be checked: `_handle_silence_target` keeps the printed `card_def` in the closure of one interceptor it registers on the silenced minion, a `REACT` on that minion's `ZONE_CHANGE` from the battlefield (and `OBJECT_DESTROYED`, if the death path emits no `ZONE_CHANGE` the interceptor hears), with `duration='while_on_battlefield'`, which sets `obj.card_def` back to the printed card. The pipeline removes it after REACT (`core.py:87-148`), so `interceptor_ids` is empty when the minion enters again. Traps to check, each with a test:

- **A second Silence** of a silenced minion deletes every interceptor in `interceptor_ids`, the restore one included, and must not record the blank copy as the printed card: the printed card is the one the first Silence kept.
- **A transform** (Polymorph, Hex) with `clear_interceptors` removes the restore interceptor; the minion stays what it was turned into.
- **A copy** of a silenced minion (Faceless Manipulator, if a test reaches it) copies what it sees; say what you find.
- **A fork** (`src.ai.core.fork.fork`) of a game holding a silenced minion still restores on the fork and not on the original (HS-9's planner forks every game).
- **The full-hand burn** (HS-12's case) is not this unit's; report what a silenced minion bounced into a full hand does.

If a cleaner shape exists inside `misc.py` (for example, Silence keeping the printed card and marking the object, if every reader of `card_def.text`, `battlecry` and `deathrattle` on a battlefield object then still reads a silenced minion as blank), use it and say why. Do not edit `zone.py`, `core.py` or `mode_adapter.py`; a fix that needs one goes in your report.

### Step 6. The stolen minion's guard, and the legacy bot's targets (`tests/test_hearthstone_w6_rules.py`; `hearthstone_adapter.py` only if needed)

- A guard (it passes at the base, and holds the engine's answer): seat A's minion taken by seat B mid-turn (emit `CONTROL_CHANGE` as Sylvanas's Deathrattle does): seat A's `attack` with it answers "That attacker is not yours", seat B's (not active) "Not your turn", and nothing changes. The legacy bot's stale list (`hearthstone_adapter.py:1538-1552`) goes with the adapter in HS-13; HS-9's bot reads the legal list at each decision. Report it; do not change the bot's attack loop.
- Run proof 6. If the bot names a friendly minion for Swipe or Shield Slam, or holds either with the mana in every game, fix `_choose_spell_targets` for those two cards only, with a test.

## Open items the planner gave this unit

Reproduce each in step 0 before you change it.

| Item | Source | Step; test |
|---|---|---|
| Swipe, Shield Slam and Void Sprite pick at random where their text names no randomness | §4.14 item 3 (HS-7) | 1, 3; R1-R3 |
| Lightning Storm's "Deal 2-3 damage" | §4.14 item 3 | none: a printed range, rolled per minion as in Hearthstone; it stays (read at `910384974`) |
| "Can't be targeted by spells or Hero Powers" is not in `legal_targets` | §4.14 item 14 (HS-7) | 2; R4 |
| Silence's blank `card_def` survives a resurrection and a return to the hand | §4.14 item 13 (SRV-3, HS-7) | 5; R5, R6 |
| A stolen minion's attack refused "Not your turn" (HS-7's proof 6, seed 109) | §4.14 item 41 (HS-7) | 0, 6; G-steal. Cause traced to the legacy bot, not `hearthstone_combat.py` |
| The 45 unserved cards that draw their target from the RNG | §7 | none: a unit that serves one gives it a target first |
| Found while writing this brief: Cabal Shadow Priest's steal is permanent only because the Hearthstone turn manager never reads the end-of-turn mark; Shadow Madness never ends | step 0.7 | report only |

## Tests

In `tests/test_hearthstone_w6_rules.py`. Regression tests reach the rule only through entry points that exist at the base (`play_card`, `legal_hearthstone_actions`, `legal_targets`, `pipeline.emit`/`game.emit`, `attack`), so that reversing your source shows them failing on behaviour, not on an import. Assert on state and on each answer's `ok` and reason.

- R1 `test_swipe_puts_its_4_damage_on_the_enemy_the_move_names[minion|hero]`: Yeti and Ogre on the enemy board; Swipe at the Ogre: the Ogre takes 4, the Yeti and the enemy hero 1; at the enemy hero: the hero takes 4, each minion 1; over seeds 0-9. Swipe with no target is refused "Choose a target" with mana and hand unchanged. The legal list holds Swipe once per enemy character (three).
- R2 `test_shield_slam_hits_the_minion_the_move_names`: 5 Armor; at the Ogre: the Ogre takes 5, the Yeti 0, over seeds 0-9; at a friendly minion: it takes 5. The text is the printed card's.
- R3 `test_void_sprite_does_what_its_text_says`: per step 3's call. For "a random damaged enemy minion": with one damaged and one undamaged enemy minion, the damaged one is frozen in every seed 0-9; with none damaged, none is frozen and Armor rises by 1; and the text says "random". (At the base the text test fails; the behaviour cases are guards.)
- R4 `test_a_minion_that_cannot_be_targeted_is_not_a_spell_or_hero_power_target`: Faerie Dragon on the enemy board: not in Fireball's or Fireblast's `legal_targets`; Fireball sent at it refused "Not a legal target", the Dragon still in play; the legal list offers neither at it. Guards: a Battlecry (Fire Elemental) may target it; after a Silence of it, Fireball may.
- R5 `test_a_silenced_minion_resurrected_has_its_printed_card`: Loot Hoarder silenced, destroyed, returned by `RETURN_FROM_GRAVEYARD`: its text is printed, it holds its interceptors, and its next death draws 1.
- R6 `test_a_silenced_minion_returned_to_the_hand_and_replayed_has_its_printed_card`: silenced, `RETURN_TO_HAND`, replayed through `play_card`: printed text in the hand, Deathrattle on the battlefield, its death draws 1. A Battlecry minion (Fire Elemental) silenced, returned and replayed at a target deals its 3.
- Guards for step 5's traps: a silenced minion on the battlefield reads "" and its death draws nothing (as at the base); silenced twice, then resurrected: printed; silenced then Polymorphed: a Sheep that dies and is returned stays a Sheep; a fork of a game with a silenced Loot Hoarder, the Hoarder destroyed and resurrected on the fork: the fork's Hoarder is printed, the original's is still silenced on the battlefield.
- G-steal `test_a_minion_taken_mid_turn_cannot_attack_for_its_old_controller` (step 6).
- If you fix the legacy bot: `test_the_legacy_bot_swipes_an_enemy` (its named target is an enemy character).

## Proofs

Run from your worktree root with `PYTHONPATH=.`. Give each command and the last lines of its output.

1. **Each regression test fails at the base and passes at your head** (PLAN §4.2): `git diff 910384974..HEAD -- src/cards/hearthstone/druid.py src/cards/hearthstone/warrior.py src/cards/hearthstone/stormrift.py src/engine/hearthstone_targets.py src/engine/pipeline/handlers/misc.py src/ai/hearthstone_adapter.py | git apply -R`, run `tests/test_hearthstone_w6_rules.py` with `-rA`, then `git checkout -- <those paths>` and show `git status --short` clean. Every R case fails on behaviour; every guard passes at both. Then the head run: all pass.
2. **The tests.** Step 0.2's command at your head: every test keeps its step-0 outcome except your new ids (passed), the tests you edited (listed, with reasons) and the flips you name.
3. **No pick left in the three cards.** At your head, `git grep -n -E "_get_rng\(state\)\.choice" HEAD -- src/cards/hearthstone/druid.py src/cards/hearthstone/warrior.py` prints no line inside `swipe_effect` or `shield_slam_effect` (the grep at the base prints exactly those two lines among the files' others: list the base and head output), and `void_sprite_deathrattle`'s pick stays only if step 3 chose "a random".
4. **The census.** `python3 -m pytest -q -p no:cacheprovider tests/hearthstone/test_hs7_census.py tests/hearthstone/test_hs7_spec.py tests/hearthstone/test_hs7_targets.py tests/hearthstone/test_hs7_legal.py tests/hearthstone/test_hs7_breaks.py`: all pass; give the new flagged count and the new ids.
5. **The puzzles.** `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone/test_puzzles.py` gives the base's result (85 passed at `910384974`; give your base run). No puzzle position holds Swipe, Shield Slam, Void Sprite or a Faerie Dragon; if one does, say what moved.
6. **The legacy bot still plays these cards.** HS-7's proof-6 shape: 30 seeded games, legacy hard on both seats, the 18 Vanilla games over the nine class decks and 12 over the variant decks (Riftclash and Stormrift Cryomancer among them, each with its `install_<variant>_modifiers`), capped at 60 half-turns; every game ends with a winner or at the cap, with no exception. Report the refused moves by reason (none "Choose a target" or "Not a legal target"), and for Swipe, Shield Slam and Void Sprite how often a bot held each with the mana, how often it played it, and at what (an enemy or a friendly character). Then `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_bot_vs_bot.py tests/test_hearthstone_rng.py tests/test_variant_tournament.py tests/test_hearthstone_codex_playtest.py` passes.
7. **Imports.** `python3 -c "import src.server.main"` and `python3 -c "import src.cards.hearthstone"` exit 0.
8. **No new lint.** `ruff check --select F --output-format concise` on each edited and new Python file shows no finding step 0.4 did not.
9. **suite_diff** (PLAN §2.1). `misc.py` is a shared file, so `scripts/ci_quick.sh --base 910384974 --plan hearthstone` escalates to `full`. The wave's base files are `hd/base6/base.xml` and `hd/base6/base_direct.txt` in the run's scratch folder (made at `910384974` on the suite box; pytest's last line `249 failed, 19894 passed, 223 skipped, 156 xfailed`). After your last commit: `SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The only differences: your new ids (passed), the tests you edited (same id, passed), the flips you name, and the recordings. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, listed, and does not count.

## Tests your change flips

Files you do not own: name each id with its cause and the expectation it should now hold; do not edit it (PLAN §4.2).

- `tests/server/test_client_state_snapshots.py::test_client_state_matches_recording[hearthstone]`, if the recorded game holds Shield Slam, Void Sprite or Swipe (their text or their pick) or a silenced minion that leaves the battlefield.
- Any test under `tests/ai/hearthstone/` that a changed target list moves (HS-9 holds that folder this wave; it is cut after you merge).

## What must not change

- Every other card's name, cost, stats, text and behaviour; the deck lists (`tests/test_hearthstone_one_definition.py` passes unedited).
- What a silenced minion is while it is on the battlefield.
- HS-7's reasons and their order; the legal list's shape (payload keys, id form).
- Every other mode: Silence acts only on a minion (`misc.py:90-91`), and no other game emits `SILENCE_TARGET` for one.

## Recordings

PLAN §4.2. Record `hearthstone` at your head (`--out <scratch>/hearthstone.head.json`) and compare it whole with step 0.3's. Expected, a guess to check: unchanged unless the recorded game draws Shield Slam, Void Sprite or Swipe (their texts are in the hand and board state) or silences a minion that then leaves. Name each difference with its cause; never run `--write`, never commit a fixture.

## Rules every wave-6 unit follows

- **Base.** `910384974` (wave 5 merged with its closing and landing, on `hd-bots`), as the run's prompt names it. Work in your own git worktree; in a sparse checkout include `src tests frontend/src scripts docs data prompts .claude`. Never work in the coordinator's checkout: two servers run from it.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, reports and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". If you need another, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` only to restore files after a base run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Keep no alias for a deleted name.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, on the suite box, for suite_diff. Proof 6's 30 games are the one batch allowed. Start no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **suite_diff on one machine.** Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token, no host name and no absolute path from this machine. Scratch files, XML and recordings go in your scratch folder, never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed, with lines added and removed.
- Each proof: the command and the last lines of its output; for each regression test, its base run and its head run.
- The "What is true now" table at the base and again at your head.
- Step 3's decision on Void Sprite, with its reason.
- Step 5 as built: where the printed card is kept, what restores it and when, and what each trap test found.
- The census: the new flagged count, the `UNFLAGGED` entry, and each new or changed id.
- Proof 6's refusals and the three cards' fire census; whether the legacy bot needed a change.
- Every test id added, edited or whose outcome changed, with the reason; the flipped tests in files you do not own, each with its new expectation.
- Each recording difference, with its cause.
- For HS-8 and HS-9: Swipe's and Shield Slam's legal targets (the board draws them; the port lists them).
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each: Cabal Shadow Priest's control and Shadow Madness (step 0.7); the legacy bot's stale attacker list (HS-13); a silenced minion burned by a full hand (HS-12).
