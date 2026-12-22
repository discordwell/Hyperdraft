# HS-7b report: three served cards take the target their text names, an untargetable minion stays untargetable, and a silenced minion comes back as printed

Branch `hd-w6/HS-7b`, cut from `8ea9e5a81` (the run's base; the brief's `910384974` differs from it by two commits under `docs/` only). Code head `e1e0e924b`; the commit after it adds only this report.

## What a player and a caller see now

- Swipe names its 4-damage enemy, a minion or the hero; every other enemy character takes 1. Sent with no target it is refused "Choose a target" and spends nothing. The legal list offers it once per enemy character.
- Shield Slam reads "Deal 1 damage to a minion for each Armor you have." (the printed card), names any minion on either side, and deals the Armor count to it. With no Armor it is still cast and deals nothing. The legal list offers it once per minion.
- Void Sprite reads "Taunt. Deathrattle: Gain 1 Armor. Freeze a random damaged enemy minion.", which is what its Deathrattle already did.
- Faerie Dragon and Laughing Sister are no target of a spell or a Hero Power: not listed, and a Fireball sent at one is refused "Not a legal target". A Battlecry may still name them, and a silenced one is a target again.
- A silenced minion that leaves the battlefield is its printed card again: a silenced Loot Hoarder resurrected, or returned to the hand and replayed, reads its text, holds its Deathrattle and draws on its death; a silenced Fire Elemental returned and replayed deals its 3.
- A minion taken mid-turn and sent to attack answers "That attacker is not yours" (its old controller) or "Not your turn" (its new one), and nothing changes; a test holds it. The legacy bot's one "Not your turn" in 30 games is its stale attacker list, not the engine.

## Commits, in order

| Commit | Step |
|---|---|
| `a65c9f628` Swipe and Shield Slam take the target the move names | 1 and 4 (with `tests/test_hearthstone_w6_rules.py`) |
| `c4e584bc4` A minion that can't be targeted by spells or Hero Powers is no target of one | 2 |
| `354c4acee` Void Sprite's text says it freezes a random damaged enemy minion | 3 |
| `07edc527a` A silenced minion that leaves the battlefield is its printed card again | 5 |
| `e1e0e924b` Read a minion's elusive ability last in legal_targets | 2, its cost |
| (next) this report | |

Step 6 adds no commit of its own: its guard is in the first commit's test file, and the legacy bot needed no change.

## Files changed (added / removed lines, base to code head)

```
13  20  src/cards/hearthstone/druid.py
 6   2  src/cards/hearthstone/stormrift.py
11  16  src/cards/hearthstone/warrior.py
 8   1  src/engine/hearthstone_targets.py
57  12  src/engine/pipeline/handlers/misc.py
 6   5  tests/hearthstone/test_hs7_census.py
 1   0  tests/hearthstone/test_hs7_spec.py
 7  13  tests/hearthstone/unhappy/test_hs_unhappy125.py
 3   3  tests/hearthstone/unhappy/test_hs_unhappy63.py
 6  11  tests/hearthstone/unhappy/test_hs_unhappy67.py
306  0  tests/test_hearthstone_w6_rules.py
```

Plus this report. Outside the owned functions: `druid.py`'s import of `get_enemy_hero_id`, which only Swipe used (left, it was a new unused import, proof 8), and `misc.py`'s import line, for the names the Silence helper needs.

## "What is true now", at the base and at the head

Rebuilt from the brief's scratch probes (`probe_hs7b.py`, `probe_swipe.py`, `probe_notyourturn.py`, `probe_nyt_trace.py`, outputs `*.base.out` and `*.head.out` in `<scratch>/hd/w6/HS-7b/`). Each engine row is a fresh game built with `tests/test_hearthstone_play.py`'s `_game` and `_make`, seat A active.

| Case | At `8ea9e5a81` | At `e1e0e924b` |
|---|---|---|
| Swipe in hand, a Yeti and an Ogre on the enemy board, seeds 0-9 | listed once, with `targets: []`; sent at the Ogre: refused "Not a legal target"; sent with none: the 4 on the Yeti in 6 seeds and the Ogre in 4, never the hero | listed three times (Yeti, Ogre, enemy hero); sent at the Ogre: Ogre 4, Yeti 1, hero 1, in all 10 seeds; at the hero: hero 4, each minion 1; with none: "Choose a target", mana and hand unchanged |
| Shield Slam, 5 Armor, the same board, seeds 0-9 | listed once with no target; sent at the Ogre: "Not a legal target"; with none: 5 to the Yeti in 6 seeds, the Ogre in 4 | listed once per minion; sent at the Ogre: Ogre 5, Yeti 0, in all 10 seeds; at a friendly Ogre: it takes 5 |
| Void Sprite dies, two damaged enemy minions, seeds 0-9 | freezes the Yeti in 6 seeds, the Ogre in 4; text "If an enemy minion is damaged, Freeze one." | the same picks; text "Freeze a random damaged enemy minion." |
| Faerie Dragon on the enemy board | in Fireball's and Fireblast's `legal_targets`; Fireball at it: ok, the Dragon in the graveyard | in neither; Fireball at it: "Not a legal target", the Dragon on the battlefield |
| Loot Hoarder silenced, destroyed, `RETURN_FROM_GRAVEYARD`, destroyed | text "", 0 interceptors; second death draws 0 | text "Deathrattle: Draw a card.", 1 interceptor; second death draws 1 |
| Loot Hoarder silenced, `RETURN_TO_HAND`, replayed (slot 0), destroyed | text "" in the hand; replayed with 0 interceptors; death draws 0 | printed text in the hand; replayed with 1 interceptor; death draws 1 |
| Legacy bot, hard on both seats, the nine class decks paired as in `test_hearthstone_rng.py`, seeds 100-129, cap 60 | one attack refused "Not your turn": seed 109, Mage v Priest, turn 13 | the same, unchanged (the legacy bot's, see step 6) |
| That attack, traced | Sylvanas Windrunner's Deathrattle (`CONTROL_CHANGE`, permanent) gives the Mage's Mana Wyrm to the Priest mid attack round; the bot attacks from the list it built before the round (`hearthstone_adapter.py:1538-1552`) and passes the Wyrm's new controller (`:1967`) | the same |

## Step 3: Void Sprite, the decision

The text now says "a random damaged enemy minion" and the code stays (it draws one damaged enemy minion from the state's RNG). Reasons: a Deathrattle resolves on either player's turn, often in the middle of the other player's attack, where no person is asked anything; no Hearthstone Deathrattle asks its controller to choose; Frost Wisp in the same set prints "Freeze a random enemy minion."; and asking would need a pending choice for a seat that is not acting, which HS-7 removed from every card.

## Step 5 as built

- **Where the printed card is kept.** In the closure of one REACT interceptor that Silence registers (`_end_silence_when_it_leaves`, the one helper beside `_handle_silence_target`, which only it calls), with the id `silence-ends:<minion id>`, source the minion, duration `until_leaves` (live in every zone).
- **What restores it, and when.** Its filter is true on the first event whose REACT finds the minion off the battlefield (or gone). Its handler removes the interceptor and, while the minion still reads the blank card this Silence wrote (`card_def is blank`), sets `card_def` back to the printed card. On a death that is the `OBJECT_DESTROYED` itself; on a bounce, the `ZONE_CHANGE` that `RETURN_TO_HAND` produces. So a later `ZONE_CHANGE` onto the battlefield finds `interceptor_ids` empty and runs the printed setup (`zone.py:546-556`), and the mode adapter restores the printed characteristics (`mode_adapter.py:458-476`).
- **Not in `interceptor_ids`.** The interceptor is in `state.interceptors` only. A first build put it in the minion's `interceptor_ids` too, and six unedited tests that assert a silenced minion holds no interceptor failed (`test_hs_unhappy20`, `35` (two), `36`, `76`, `88`). Kept out, a silenced minion on the battlefield is exactly what it was at the base, and the 50 test files that mention Silence pass unedited (2173 passed).
- **While on the battlefield** nothing changed: interceptors, keywords, flags and buffs go, the card reads "", no Deathrattle or Battlecry fires. One line went: `obj.state.damage = obj.state.damage`, a no-op.

The traps:

| Trap | Found | Test |
|---|---|---|
| A second Silence | it finds `silence-ends:<id>` in the state, leaves the card blank and keeps the first Silence's interceptor, so the printed card is the first one's; resurrected, the Hoarder is `classic.LOOT_HOARDER` and draws 1 | `test_a_minion_silenced_twice_comes_back_as_printed` (fails at the base: the base never restores) |
| A transform (Polymorph) | Polymorph sets `card_def` to None, so the identity check fails and nothing is restored; the Sheep dies drawing 0 and comes back a 1/1 Sheep drawing 0 | `test_a_silenced_then_polymorphed_minion_stays_a_sheep` (a guard, passes at both) |
| A copy (Faceless Manipulator, unserved) | probe (`probe_traps.py`): the copy takes the silenced minion's blank card itself (`is` the same object) and its own Battlecry interceptor; it draws 0 on its death and comes back blank when resurrected. It holds no restore, so it stays blank after it leaves, as at the base. In Hearthstone it would come back as the copied card. Not fixed (Faceless's file is not this unit's; listed below) | none |
| A fork (`src.ai.core.fork.fork`) | the closure reads the minion from the state it is handed and the cloudpickle round trip carries the blank card and the printed one into the copy, so the fork's Hoarder, destroyed and resurrected, is printed while the original's stays silenced on the battlefield and draws 0 | `test_a_fork_restores_its_own_silenced_minion_only` (fails at the base on the fork's Hoarder) |
| A silenced minion bounced into a full hand (HS-12's case) | probe: it goes to the graveyard, the hand stays at 10, and its card reads printed there (the restore fired); no interceptor is left pending | none |

## Step 2's cost

`has_ability` scans every live query interceptor and builds a probe event with a fresh uuid per call, and the legal list calls `legal_targets` once per candidate move (through `play_refusal`). Measured (`probe_legal_count_games.py`: six seeded legacy-bot Vanilla games, the legal list counted once at each of 118 bot turn starts): live-query scans 5427 at the base, 7609 with the check first, 7429 with it last (`e1e0e924b`). Wall time on this loaded Mac was within noise (two alternating pairs: head 214 and 138 ms in total, base 155 and 163 ms). On a synthetic wide position (seven minions a side, ten targeted spells in hand) one legal list costs 68 ms against 21 ms at the base (`probe_legal_cost.py`). A guess: the uuid per probe event is most of it (`new_id` was a third of the profile there). Listed for HS-9 below.

## The census

- New flagged count: 55 served cards (and the same two Hero Powers). The brief expected Shield Slam's new text to be flagged; the rule as it stood would not flag it, because it skips any sentence with "each", and "for each Armor you have" has one. The rule now skips "each" but not "for each" (`(?<!for )each`), since "for each" counts an amount and does not choose the object. Over every served card and Hero Power that changes only Shield Slam (checked by recomputing the flags with both rules).
- `UNFLAGGED` gains `"Swipe": "its \"all other enemies\" is the splash; the enemy that takes 4 is chosen"`.
- New id: `tests/hearthstone/test_hs7_census.py::test_a_flagged_card_is_listed_at_two_targets[Shield Slam]` (passes on the existing position).
- Changed: `test_the_text_rule_flags_the_known_cards` counts 55 and lists Shield Slam among the flagged and Swipe among the unflagged names. `test_no_served_card_picks_a_target_its_text_names` now reads Shield Slam's code (no `.choice(`).
- `test_hs7_targets.py` is unchanged: its `NAMED` table is written out, not read from the flagged set, and its position gives seat A no Armor. R2 holds Shield Slam.

## Proofs

Run from the worktree root with `PYTHONPATH=.`, under `nice -n 10`.

**1. Each regression test fails at the base and passes at the head.** `git diff 8ea9e5a8192226df999ba28d4fe82279396f83cb..HEAD -- src/cards/hearthstone/druid.py src/cards/hearthstone/warrior.py src/cards/hearthstone/stormrift.py src/engine/hearthstone_targets.py src/engine/pipeline/handlers/misc.py src/ai/hearthstone_adapter.py | git apply -R`, then `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_w6_rules.py -rA`, then `git checkout -- <the five files>`; `git status --short` printed nothing. Base run (at `07edc527a`'s tree):
```
PASSED test_a_battlecry_may_target_a_faerie_dragon
PASSED test_a_silenced_faerie_dragon_may_be_targeted
PASSED test_a_silenced_minion_on_the_battlefield_stays_blank
PASSED test_a_silenced_then_polymorphed_minion_stays_a_sheep
PASSED test_a_minion_taken_mid_turn_cannot_attack_for_its_old_controller
FAILED test_swipe_puts_its_4_damage_on_the_enemy_the_move_names[minion]      listed [()] , not the three enemies
FAILED test_swipe_puts_its_4_damage_on_the_enemy_the_move_names[hero]
FAILED test_shield_slam_hits_the_minion_the_move_names                        the text
FAILED test_void_sprite_does_what_its_text_says                               the text
FAILED test_a_minion_that_cannot_be_targeted_is_not_a_spell_or_hero_power_target[Faerie Dragon]   the Dragon in Fireball's targets
FAILED test_a_minion_that_cannot_be_targeted_is_not_a_spell_or_hero_power_target[Laughing Sister]
FAILED test_a_silenced_minion_resurrected_has_its_printed_card                card_def is the blank copy
FAILED test_a_silenced_minion_returned_to_the_hand_and_replayed_has_its_printed_card   text '' in the hand
FAILED test_a_minion_silenced_twice_comes_back_as_printed                     card_def is the blank copy
FAILED test_a_fork_restores_its_own_silenced_minion_only                      the fork's Hoarder reads ''
10 failed, 5 passed in 19.17s
```
Every failure is an assertion on behaviour (none an import). The five passes are the guards. Head run: `15 passed in 7.04s`; after `e1e0e924b`, with the Faerie Dragon files and two census files: `305 passed`.

**2. The tests.** The brief's step-0.2 run of the Hearthstone domain was not made on this Mac (the run's rule: whole suites go to the suite box); the suite box's base and after files hold every test of the domain, and proof 9 compares them. Run here, file by file: the four Shield Slam files (`test_hs_unhappy12`, `48`, `63`, `108`): 2 failed after step 1 (`63`'s two direct `spell_effect(..., [])` calls), all pass after the edits; the six Swipe files (`100`, `125`, `49`, `67`, `81`, `9`): 4 failed after step 1 (`125`, `67`), all pass after the edits; the five Faerie Dragon files: `214 passed`; every test file that mentions Silence (50 files): `2173 passed`; `tests/test_hearthstone_core_interceptors.py tests/test_hearthstone_depth.py tests/test_hearthstone_one_definition.py`: `422 passed`; `test_hearthstone_depth`, `test_stormrift`, `test_stormrift_balance`, `test_hearthstone_one_definition` after step 3: `47 passed`; `tests/server/test_client_state_snapshots.py`: `15 passed`.

**3. No pick left in the two cards.** `git grep -n -E "_get_rng\(state\)\.choice" <rev> -- src/cards/hearthstone/druid.py src/cards/hearthstone/warrior.py`. At the base it prints ten lines, Swipe's `druid.py:209` and Shield Slam's `warrior.py:438` among them; at the head eight: `druid.py:81, 260, 313, 470, 674` and `warrior.py:166, 410, 542`, none inside `swipe_effect` (`druid.py:200-213`) or `shield_slam_effect` (`warrior.py:430-440`). `void_sprite_deathrattle`'s pick stays (`stormrift.py:1222`), as step 3 chose "a random".

**4. The census.** `python3 -m pytest -q -p no:cacheprovider tests/hearthstone/test_hs7_census.py tests/hearthstone/test_hs7_spec.py tests/hearthstone/test_hs7_targets.py tests/hearthstone/test_hs7_legal.py tests/hearthstone/test_hs7_breaks.py`: base `148 passed in 232.53s`; head `149 passed in 399.83s` (the new id is Shield Slam's listing case).

**5. The puzzles.** `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone/test_puzzles.py`: base `85 passed in 5.62s`, head `85 passed in 15.68s`. No position holds Swipe, Shield Slam, Void Sprite, Faerie Dragon or Laughing Sister (the one "Silence" in `puzzles.yaml` is a quoted reader line).

**6. The legacy bot still plays these cards.** `thirty_games.py` (`<scratch>/hd/w6/HS-7b/`): HS-7's proof-6 shape, 30 seeded games, hard on both seats, cap 60 half-turns, 18 Vanilla (seeds 100-117) and 12 variant (Riftclash, Stormrift and Frierenrift, seeds 200-211, each with its `install_<variant>_modifiers`). Every game ends with a winner, the same winners in the same half-turns at the base and at the head.
```
30 games, 0 exceptions
refused by reason: {('attack', 'Not your turn'): 1, ('attack', 'It is Frozen'): 2}
Swipe: held with the mana at a bot turn start 13, played 3, named {'enemy': 3}
Shield Slam: held with the mana at a bot turn start 1, played 2, named {'enemy': 2}
Void Sprite: held with the mana at a bot turn start 33, played 11, named {'none': 11}
Void Sprite deaths 9 freezes by its Deathrattle 8
```
At the base the refusals and counts are the same, with Swipe and Shield Slam played with no target named (the card picked). No refusal is "Choose a target" or "Not a legal target". The legacy bot names an enemy for both cards and plays them, so it needed no change and `hearthstone_adapter.py` is untouched. (Shield Slam is played more often than held at a turn start: it is drawn or affordable mid-turn.) Then `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_bot_vs_bot.py tests/test_hearthstone_rng.py tests/test_variant_tournament.py tests/test_hearthstone_codex_playtest.py`: `17 passed in 142.37s`.

**7. Imports.** `python3 -c "import src.server.main"` exit 0; `python3 -c "import src.cards.hearthstone"` exit 0.

**8. No new lint.** `ruff check --select F --output-format concise` on each edited and new Python file, base against head, normalized to file and message: `comm -13 base head` prints nothing for every file. Counts base/head: `druid.py` 4/4, `warrior.py` 4/4, `stormrift.py` 3/3, `hearthstone_targets.py` 0/0, `misc.py` 0/0, the three census files 0/0, `test_hs_unhappy63.py` 23/20, `test_hs_unhappy125.py` 23/23, `test_hs_unhappy67.py` 27/26, `test_hearthstone_w6_rules.py` 0.

**9. suite_diff.** At the code head `e1e0e924b`, on the suite box, with the copy of the script described under "What the brief asked that I did not do" (the run's own command found no `tests/` on the box); its files copied to the names the run's `suite_diff.py` command reads:
```
SUITE_TOOLS=<scratch>/hd/base6 <scratch>/hd/w6/HS-7b/remote_suite_hs7b.sh <worktrees>/hd-w6/HS-7b <scratch>/hd/w6/HS-7b after-HS-7b
after:  250 failed, 19909 passed, 223 skipped, 156 xfailed, 50 warnings in 2579.24s (0:42:59)
base:   249 failed, 19894 passed, 223 skipped, 156 xfailed
python3 <scratch>/hd/base6/suite_diff.py base.xml after.xml --direct base_direct.txt after_direct.txt
CHANGED  tests.test_auto_repair::test_verify_fix_runs_pytest_when_test_exists: passed -> failure
20522 base ids, 20538 after, 17 differences
```
The other 16 differences are NEW ids, all passed: the 15 of `tests/test_hearthstone_w6_rules.py` and `test_hs7_census.py::test_a_flagged_card_is_listed_at_two_targets[Shield Slam]`. No id is missing (no `--deleted`); the direct-run files are the same at the base and the head. The edited tests keep their ids and pass; the recordings match on the box.

`test_auto_repair::test_verify_fix_runs_pytest_when_test_exists` is the box's, not this change's: it runs `python3 -m pytest` in a subprocess, which fails at once on the box now, and CORE-4's and CORE-5's after runs this wave show the same change. Here, `python3 -m pytest -q -p no:cacheprovider tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists`: at the head `1 passed` twice, at the base (the unit's source reversed in this worktree) `1 passed` twice. The unit's diff touches nothing it reads.

## Tests

### Added (all pass at the head)

`tests/test_hearthstone_w6_rules.py` (the Hearthstone domain by `tests/conftest.py`'s rule):
- R1 `test_swipe_puts_its_4_damage_on_the_enemy_the_move_names[minion]`, `[hero]`
- R2 `test_shield_slam_hits_the_minion_the_move_names`
- R3 `test_void_sprite_does_what_its_text_says`
- R4 `test_a_minion_that_cannot_be_targeted_is_not_a_spell_or_hero_power_target[Faerie Dragon]`, `[Laughing Sister]`; guards `test_a_battlecry_may_target_a_faerie_dragon`, `test_a_silenced_faerie_dragon_may_be_targeted`
- R5 `test_a_silenced_minion_resurrected_has_its_printed_card`; R6 `test_a_silenced_minion_returned_to_the_hand_and_replayed_has_its_printed_card` (Loot Hoarder, and Fire Elemental's Battlecry)
- Traps: `test_a_silenced_minion_on_the_battlefield_stays_blank` (guard), `test_a_minion_silenced_twice_comes_back_as_printed`, `test_a_silenced_then_polymorphed_minion_stays_a_sheep` (guard), `test_a_fork_restores_its_own_silenced_minion_only`
- G-steal `test_a_minion_taken_mid_turn_cannot_attack_for_its_old_controller` (guard)

And `tests/hearthstone/test_hs7_census.py::test_a_flagged_card_is_listed_at_two_targets[Shield Slam]`.

No `test_the_legacy_bot_swipes_an_enemy`: the bot was not changed.

### Edited (ids kept; all pass at the head)

| Id | Old expectation | New |
|---|---|---|
| `tests/hearthstone/unhappy/test_hs_unhappy63.py::TestShieldSlam::test_shield_slam_deals_armor_damage` | `spell_effect(obj, state, [])` gives one 5-damage event (the card's own pick) | the enemy Ogre named; one 5-damage event |
| `...::test_shield_slam_zero_armor_no_damage` | no target, 0 Armor, no events | the enemy named, 0 Armor, no events (it passed either way; named so it tests the Armor) |
| `...::test_shield_slam_high_armor` | no target, 10 Armor, one 10-damage event | the enemy named |
| `tests/hearthstone/unhappy/test_hs_unhappy125.py::test_swipe_primary_and_splash` | no target; either minion may take the 4 | the Raptor named: Raptor 4, Yeti 1 |
| `...::test_swipe_damages_hero` | no target; Raptor and hero total 5 | the Raptor named: (4, 1) |
| `tests/hearthstone/unhappy/test_hs_unhappy67.py::TestSwipePrimaryAndSplash::test_swipe_deals_4_to_primary_target` | no target, the only minion takes 4 | the Yeti named, takes 4 |
| `...::test_swipe_deals_1_splash_to_other_enemies` | no target; one minion 4, the other 1, hero 1 | the Ogre named: [Yeti, Ogre] = [1, 4], hero 1 |
| `...::test_swipe_does_not_damage_friendlies` | no target; friendlies untouched | the enemy Yeti named (with no target it passed doing nothing) |
| `tests/hearthstone/test_hs7_census.py::test_the_text_rule_flags_the_known_cards` | 54 served cards | 55; Shield Slam flagged, Swipe not |
| `tests/hearthstone/test_hs7_spec.py::test_every_specd_card_is_flagged_or_listed_with_a_reason` | (function unchanged) | `UNFLAGGED` gains Swipe |

Checked and left unedited: the brief's `test_hs_unhappy12.py:499-523`, `test_hs_unhappy48.py:207-235` and `test_hs_unhappy108.py:804-818` pass as they are, because their helpers name the hard legacy bot's targets when the test names none (`_named` reads `_play_choices`), and the bot now names an enemy minion. `tests/test_hearthstone_depth.py` names Void Sprite in a set of upgraded cards and passes.

### Deleted

None.

### Tests the change flips, in files not owned

None. The recordings and `tests/ai/hearthstone/` keep their results, and proof 9 shows no other outcome this change moves (its one CHANGED id is the box's).

## The recordings

`PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hd/w6/HS-7b/hearthstone.{base,head}.json`: `cmp` finds the two files identical. The recorded game holds none of the changed cards and no Silence. `tests/server/test_client_state_snapshots.py`: `15 passed` here. No `--write`, no fixture committed.

## For HS-8 and HS-9

- **Swipe** (spell, spec `TargetSpec(side="enemy", heroes=True)`): every enemy minion on the battlefield except one in Stealth or one that can't be targeted by spells (Faerie Dragon, Laughing Sister), then the enemy hero. Listed once per such target (`play:<card>:<target>`, payload `targets: [id]`). The named one takes 4, every other enemy character 1 (an untargetable or stealthed minion included). The hero is always legal, so Swipe is never "No legal target".
- **Shield Slam** (spell, spec `TargetSpec()`): every minion on the battlefield, either side, except an enemy one in Stealth and one that can't be targeted by spells; no hero. With no such minion it is refused "No legal target" and not listed. The named minion takes the caster's Armor; with 0 Armor it is cast for nothing.
- **Untargetable minions**: `legal_targets` leaves them out for any card whose types hold `SPELL` or `HERO_POWER` (Fireblast, Lesser Heal and the other targeted powers included).
- **The legal list's cost** (step 2's cost above): about 37% more live-query scans per legal list over real positions. HS-9's planner reads the legal list at each decision.

## What the brief asked that I did not do, and why

- Step 0.2 and proof 2's per-test outcomes for the Hearthstone domain on this Mac: not run as one batch, by the run's rule (one heavy command at a time; whole suites on the suite box). The suite box's base and after files hold those tests, and proof 9 compares them; the files the unit touched ran here, a few at a time.
- The suite did not run on the box as the run's command makes it. A first run with the label `after-HS-7b` (to keep units' runs apart) and a second with the label `after`, exactly as given, both stopped at collection in 3 s with 10 errors and "No files were found in testpaths": the box's worktrees (the new `hd/wt/after-HS-7b` and the existing `hd/wt/after`) held a YARD-only sparse checkout with no `tests/`, and all 17 direct-run files were missing. CORE-5 met the same in this wave and traced it to another session's YARD job on the box, which sets that sparse list from the box's repository. The run that counts used CORE-5's copy of the script (`remote_suite_hs7b.sh` in the scratch folder): the same commands, plus `sparse-checkout init --cone` and `sparse-checkout set` to the run's own list (the list this worktree uses) in the label's worktree, label `after-HS-7b`; its three files are copied to `after.xml`, `after.pytest.log` and `after_direct.txt` for the run's `suite_diff.py` command. Left on the box: the worktree `hd/wt/after-HS-7b`, the output folder `hd/out/after-HS-7b` and the branch `hd-suite/after-HS-7b`.
- `test_hs7_targets.py` gets no Shield Slam case (see the census).

## Breaks met that belong to another unit

- **Cabal Shadow Priest's control, and Shadow Madness** (Hearthstone track; the plan names no unit): Cabal Shadow Priest's `GAIN_CONTROL` has no `duration`, so the handler marks the minion for return at end of turn (`_restore_controller_eot`), and the Hearthstone turn manager never reads that mark (only `turn.py:506` and `finance_turn.py:1546` do). `probe_cabal.py`: the Wisp is A's after Cabal, after A's `end_turn` and after B's turn, with the mark still set. The steal is permanent, as printed, by accident; Shadow Madness's "until end of turn" (unserved) never ends.
- **The legacy bot's stale attacker list** (HS-13): it attacks from the list it built before its attack round, so a minion taken mid-round (seed 109's Mana Wyrm) is sent and refused "Not your turn". Harmless (a refused attack changes nothing); HS-9's bot reads the legal list at each decision.
- **A silenced minion bounced into a full hand** (HS-12): it is burned to the graveyard, the hand stays at 10, and its card is printed again there.
- **A copy of a silenced minion** (Faceless Manipulator, unserved; the unit that serves it): it takes the blank card and stays blank after it leaves the battlefield; in Hearthstone it would come back as the copied card. Faceless also still picks its target from the RNG (one of the 45 unserved cards of §7).
- **Redemption** (unserved): it resummons a dead friendly minion with that minion's `card_def`, read in REACT; a silenced minion's card is printed there only if the Silence's interceptor ran first (it does when the Silence came after the Secret, by timestamp).
- **`has_ability`'s cost** (`src/engine/queries.py`, no unit this wave): each call builds a probe event with a uuid and scans every interceptor; the legal list calls `legal_targets` once per candidate move. A cheaper probe would serve every reader.
