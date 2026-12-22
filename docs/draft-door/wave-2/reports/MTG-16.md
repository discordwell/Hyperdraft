# MTG-16 report: engine rules the Magic cards rely on

Branch `hd-w2/MTG-16`, base `8ced7db79`. `<scratch>` below is `scratchpad/hd/w2/MTG-16` in the run's scratch folder. `<plan>` is `scratchpad/hd/w2/_plan`.

## What changed for a player

- **Deathtouch kills.** Damage from a source with deathtouch to a creature on the battlefield raises that creature's marked damage to its toughness. The next state-based-action check destroys it. This holds in combat, from a spell, from an ability and in a fight. Combat damage stays simultaneous: a 1/1 deathtouch blocker and the 4/4 it blocks both die.
- **Lifelink gains life.** Damage that the damage handler applies, to a player or to a permanent on the battlefield, returns a `LIFE_CHANGE` for the source's controller of the same amount. It does this once per `DAMAGE` event. An unblocked 5/5 double-strike lifelink attacker takes its controller from 20 to 30.
- **A blocker that is gone takes no damage.** A blocked attacker divides its damage only among its blockers still on the battlefield. With none left and no trample, it deals no combat damage (CR 510.1c). The dead hook `CombatManager.get_damage_assignment` is deleted.
- **A card that dies keeps its graveyard ability.** `ZONE_CHANGE`, `OBJECT_DESTROYED` and `SACRIFICE` each run the card's `setup_in_graveyard` when it lands in a graveyard. They share one helper, `_run_graveyard_setup`. Reassembling Skeleton destroyed through `OBJECT_DESTROYED` now offers `{1}{B}: Return ...`.
- **A token is what its card says.** `CREATE_TOKEN` reads the token from `token`, else from `token_data`, else from the payload's own keys when the payload names the token (`name` or `power`). Aetherdrift's flat Thopter payload makes 1/1 flying artifact-creature Thopters, not a nameless "Token". Abilities given as strings are normalised in one place for `CREATE_TOKEN` and `OBJECT_CREATED`. A string with no colon becomes a keyword. A string with a colon becomes `{'text': ...}`. `has_ability` no longer raises on them.
- **A counter cost removes what it says.** `pay_activation_cost` still lowers the count. It now marks its `COUNTER_REMOVED` event `paid_as_cost`, and `_handle_counter_removed` changes no count for such an event. With 3 charge counters, "Remove a charge counter from this" leaves 2. Before, it left 1.
- **A cost the engine cannot read is not free.** `parse_activation_cost` skips a bracketed dedupe tag (`[loyalty:+1:<id>]`). It reads "Remove a/an/N <kind> counter(s)" with no "from" as counters taken off the ability's own permanent. Every other part that it and `parse_cost_expression` cannot read becomes an `UnreadableCostStep(kind='unreadable', text=<part>)` in the plan. The seven-value return shape is kept. `can_pay_activation` refuses an ability whose plan holds such a step, so the ability is not offered.

## Commits

1. `3363b4949` step 1: Make deathtouch damage lethal where damage is dealt
2. `7461fda4c` step 2: Gain life for lifelink damage on every damage path
3. `3832b3d77` step 3: Deal no combat damage to a blocker that has left the battlefield (`get_damage_assignment` deleted)
4. `f7a30eade` step 4: Run a card's graveyard setup on every way into the graveyard
5. `23746c2f3` step 5: Make tokens from every CREATE_TOKEN payload shape
6. `7cb594b7f` step 6: Take a counter cost's counters off once
7. `4ca425f8f` step 7: Refuse an activated ability whose cost holds a part the engine cannot read
8. `1b9b1dce8` proof 2 guard: trample past a chump blocker
9. `a94a4c93f` round 2: test the SACRIFICE handler's graveyard setup without Game's ZONE_CHANGE alias
10. this report

## Files changed

| File | Added | Removed |
|---|---|---|
| `src/engine/activated.py` | 40 | 16 |
| `src/engine/combat.py` | 16 | 12 |
| `src/engine/pipeline/handlers/counters.py` (scope change the brief allows) | 8 | 3 |
| `src/engine/pipeline/handlers/damage.py` | 40 | 3 |
| `src/engine/pipeline/handlers/zone.py` | 69 | 30 |
| `tests/test_mtg_engine_rules.py` (new, 28 tests) | 531 | 0 |
| `docs/draft-door/wave-2/reports/MTG-16.md` (new) | this file | 0 |

## Proofs

All runs use `PYTHONPATH=.` from the worktree root. Each was rerun at `a94a4c93f`.

**1. Regression tests, base beside head.** Base run, as PLAN §4.2 gives it: `git diff 8ced7db79..HEAD -- src/engine/combat.py src/engine/activated.py src/engine/pipeline/handlers | git apply -R`, then `python3 -m pytest -p no:cacheprovider -q -rA tests/test_mtg_engine_rules.py`, then `git checkout --` on those paths. `git status` was clean afterwards.

| Test | Base | Head |
|---|---|---|
| `test_deathtouch_attacker_kills_its_bigger_blocker` | FAILED | PASSED |
| `test_deathtouch_blocker_and_its_attacker_both_die` | FAILED | PASSED |
| `test_deathtouch_damage_outside_combat_is_lethal` | FAILED | PASSED |
| `test_unblocked_double_strike_lifelink_gains_each_time_it_deals_damage` | FAILED | PASSED |
| `test_lifelink_damage_to_a_blocker_gains_that_much` | FAILED | PASSED |
| `test_lifelink_damage_outside_combat_gains_that_much` | FAILED | PASSED |
| `test_double_striker_deals_nothing_once_its_blocker_is_gone` | FAILED | PASSED |
| `test_attacker_splits_damage_among_its_blockers_still_there` | FAILED | PASSED |
| `test_skeleton_that_dies_offers_its_graveyard_ability[OBJECT_DESTROYED]` | FAILED | PASSED |
| `test_skeleton_sacrificed_without_games_alias_offers_its_graveyard_ability` | FAILED | PASSED |
| `test_skeleton_killed_by_damage_offers_its_graveyard_ability` | FAILED | PASSED |
| `test_haunt_the_networks_flat_thopter_payload_makes_flying_thopters` | FAILED | PASSED |
| `test_token_data_payload_makes_the_named_token` | FAILED | PASSED |
| `test_flat_payload_with_string_abilities_makes_a_flying_spirit` | FAILED | PASSED |
| `test_string_keyword_ability_on_a_token_is_a_keyword` | FAILED | PASSED |
| `test_string_ability_text_on_a_token_is_kept_as_text` | FAILED | PASSED |
| `test_object_created_string_abilities_are_keywords` | FAILED | PASSED |
| `test_remove_a_charge_counter_cost_removes_one` | FAILED | PASSED |
| `test_remove_a_counter_with_no_from_comes_off_the_abilitys_own_permanent` | FAILED | PASSED |
| `test_cost_part_the_engine_cannot_read_is_kept_in_the_plan` | FAILED | PASSED |
| `test_ability_with_a_cost_part_the_engine_cannot_read_is_not_offered` | FAILED | PASSED |

```
base: 21 failed, 7 passed in 0.49s
head: 28 passed in 0.29s
```

The 7 that pass at the base are the guards: no deathtouch, no lifelink, Mirror Image's Taunt, Ral's two registered abilities, the trampler, and `test_skeleton_that_dies_offers_its_graveyard_ability[SACRIFICE]`. Through `Game`, a SACRIFICE becomes a ZONE_CHANGE before it resolves (`game.py:665-701`), so that case never reaches `_handle_sacrifice` and passed at the base. It stays as a guard. `test_skeleton_sacrificed_without_games_alias_...` removes that alias and is the regression test for the `_handle_sacrifice` change (round 2).

**2. Guards that pass at both** (same runs): Ral's registered `+1` takes loyalty 4 to 5 and `-3` takes it 4 to 1; a 5/5 trampler blocked by a 1/1 deals 4 to the player; Mirror Image's tokens have Taunt.

**3. The step 0 tests.** `python3 -m pytest -q -p no:cacheprovider tests/test_mtg_combat_rules.py tests/test_hs_token_keywords.py tests/test_activated_x_cost.py tests/test_granted_activated.py tests/test_w24_real_cards.py tests/test_mtg_priority_rules.py tests/server/test_client_state_snapshots.py`
```
base: 89 passed in 33.19s
head: 89 passed in 29.69s
```
No id changed. All ten `test_client_state_matches_recording[...]` cases pass at the head.

**4. The censuses.**

- `<plan>/token_shapes.py` at the head is identical to the base (`diff` prints nothing). This unit edits no card. At both: `token` 212 sites (56 with keywords), flat 114 (14 with keywords), `token_data` 2, 13 payloads that are not a dict literal, one `copy_of` and one `token_kind` payload, and 11 payloads with string abilities.
- `<plan>/unread_costs.py` at the base: 23 dropped parts in 15 phrasings. Five are the planeswalker tag. The census marks Sting-Slinger and Wanderbrine Trapper as served.
- `<scratch>/unread_costs_head.py` at the head reads each part's fate from the head's own plan: `{'refused': 17, 'tag': 5}`. The 23rd part, Fae but Mid Reaping Willow's "Remove two -1/-1 counters", is now read as `('-1/-1', 2)`. No part is dropped silently.
- `<scratch>/cost_census.py` on all 656 registered abilities: the base refuses 0 and the head refuses 17. 18 abilities parse differently: the 17 refused and Reaping Willow.

Every ability step 7 now refuses, by card:

| Pool | Card | Refused part |
|---|---|---|
| real | Agency Coroner, Ayli Eternal Pilgrim, Boneyard Desecrator, Hungry Ghoul, Immersturm Predator | Sacrifice another creature |
| real | Sawblade Skinripper | Sacrifice another creature or enchantment |
| real | Umbral Collar Zealot | Sacrifice another creature or artifact |
| real | Phantom Train | Sacrifice another artifact or creature |
| real | Slagdrill Scrapper | Sacrifice another artifact or land |
| real | Wanderbrine Trapper (Lorwyn Eclipsed) | Tap another untapped creature you control |
| real | Gristle Glutton, Sting-Slinger (Lorwyn Eclipsed) | Blight 1 |
| custom FBM | Brion Stoutarm | Sacrifice another creature |
| custom FBM | Gristle Glutton | Blight 1 |
| custom FBM | Scarblade Elite | Exile an Assassin card from your graveyard |
| custom FBM | Scarblade Scout | Exile an Elf card from your graveyard |
| custom FBM | Glen Elendra Guardian | Remove a counter from this creature |

Served: none. `<scratch>/served_refused.py` builds every card definition the Draft decks load (`load_deck`) and prints `distinct served card definitions: 360 with a refused ability: 0`. The planner's census marks Sting-Slinger and Wanderbrine Trapper as served by name. They are in `fbm_goblin_aggro` and `fbm_merfolk_tempo`, but those decks load Fae but Mid's definitions, and those register `{T}, Sacrifice Sting-Slinger` and no ability for Wanderbrine Trapper (`<scratch>/served_two_b.py`). The refused definitions are the Lorwyn Eclipsed ones.

**5. No caller is left for the deleted hook.** `git grep -n get_damage_assignment HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests` prints nothing.

**6.** `python3 -c "import src.server.main"` exits 0.

**7. The recordings.** `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.r2.json` and the same for `hearthstone`, at the head: `cmp` with the step 0 base recordings prints nothing for either. The seeded games meet none of the changed rules. All ten recording tests pass (proof 3), so none changed on purpose and none needs re-recording for this unit.

**8. suite_diff.** `run_suite.py` at `a94a4c93f` (`after.head`), then `suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt`:
```
CHANGED  tests.test_fae_but_mid_interceptors::test_card_brion_stoutarm: passed -> failure
CHANGED  tests.test_fae_but_mid_interceptors::test_card_gristle_glutton: passed -> failure
CHANGED  tests.test_fae_but_mid_interceptors::test_card_reaping_willow: passed -> failure
CHANGED  tests.test_fae_but_mid_interceptors::test_card_scarblade_elite: passed -> failure
CHANGED  tests.test_fae_but_mid_interceptors::test_card_scarblade_scout: passed -> failure
NEW      tests.test_mtg_engine_rules::... (28 ids): passed
13314 base ids, 13342 after, 33 differences
```
The pytest run: `258 failed, 12730 passed, 205 skipped, 149 xfailed`. The 17 direct-run files give the same exit codes as the base. Each changed id, rerun twice at the base checkout and twice at the head: `5 passed` and `5 passed` at the base, `5 failed` and `5 failed` at the head. None is flaky. `test_scp_balance::test_no_stalls_and_every_game_has_a_winner`, which showed `E` in round 1's cut-off log, passes in this run (it is not among the differences).

## Tests whose outcome changed

No test was deleted. Five tests in `tests/test_fae_but_mid_interceptors.py` flip from pass to fail. Each asserted that an ability was paid without part of its cost. The wave's integration should apply these expectations (PLAN §4.2):

| Test id | Cause | Expectation it should now hold |
|---|---|---|
| `test_card_gristle_glutton` | step 7 refuses `{T}, Blight 1` | the ability is not offered, and activating it emits no cost events |
| `test_card_scarblade_elite` | step 7 refuses "Exile an Assassin card from your graveyard" | the same |
| `test_card_scarblade_scout` | step 7 refuses "Exile an Elf card from your graveyard" | the same |
| `test_card_brion_stoutarm` | step 7 refuses "Sacrifice another creature" | the same. At the base it dealt 5 and the 5/5 body stayed on the battlefield. |
| `test_card_reaping_willow` | step 7 reads "Remove two -1/-1 counters" as two of the Willow's own -1/-1 counters, and the test gives it none | give the Willow two -1/-1 counters before it activates. It then reanimates (`card_type` creature, `max_mv` 3), and the Willow has 0 -1/-1 counters left. |

`<scratch>/flip_expectations.py` runs each case with that test file's own helpers.
```
head:
Gristle Glutton    offered=[] cost=[] resolve=[] tapped=False
Scarblade Elite    offered=[] cost=[] resolve=[] tapped=False
Scarblade Scout    offered=[] cost=[] resolve=[] tapped=False
Brion Stoutarm     offered=[] cost=[] resolve=[] tapped=False
Reaping Willow with 0 -1/-1 counters: offered=0 reanimate=[] counters after=0
Reaping Willow with 2 -1/-1 counters: offered=1 reanimate=[('creature', 3)] counters after=0
base:
Brion Stoutarm     offered=[...] cost=['TAP', 'CRIME_COMMITTED', 'ACTIVATE', 'TARGET_CHOSEN'] resolve=['DAMAGE'] tapped=True
Reaping Willow with 2 -1/-1 counters: offered=1 reanimate=[('creature', 3)] counters after=2
```

## Differences from the Comprehensive Rules

- **Deathtouch, CR 704.5h.** The rule destroys a creature that was dealt damage by a deathtouch source since the last check. The engine instead marks the creature's damage up to its toughness at the moment of damage. A toughness boost between the damage and the next state-based-action check therefore saves the creature. A reader of marked damage also sees the creature's toughness, not the amount dealt.
- **Dividing combat damage among several blockers, CR 510.1c.** The attacking player chooses how to divide it. The engine splits it evenly, with the remainder going to the first blocker. That is one legal choice, not a choice the player makes.
- **Lifelink to a planeswalker** gains nothing (see "Breaks"). Under CR 702.15b it gains.
- Lifelink at the same time as other combat damage matches the rules. A defender at 3 life takes 3 from an unblocked attacker while its 1/1 lifelink blocker deals 1: at the head the defender ends at 1 and has not lost. At the base it ended at 0 and had lost (`<scratch>/breaks_probe.py`, case 3).

## Not done

Everything the brief asked was done. In round 1 the suite run was cut off and the report was not written. Both are done now (Round 2).

## Breaks for others

- **Planeswalker double-decrement workaround** (`planeswalker.py:288-327`) is redundant after step 6. With it removed, Ral's registered `-3` still takes loyalty 4 to 1 (`<scratch>/pw_workaround_redundant.py`). It is for MTG-6. No unit owns `planeswalker.py`.
- **Text loyalty path counts twice** (`priority.py:4425-4447`). At the head, Ugin, Eye of the Storms' text `+2` takes loyalty 6 to 10, and Ral's text `+1` takes it 6 to 8 (`<plan>/pw_double.py`). MTG-5 owns `priority.py` in wave 3, and MTG-6 tests Ugin.
- **Lifelink damage to a planeswalker gains nothing.** The planeswalker's TRANSFORM turns the damage into `COUNTER_REMOVED` before the damage handler runs. At the head, a 2-damage lifelink hit takes loyalty 4 to 2 and leaves its controller at 20 (`<scratch>/breaks_probe.py`, case 1). It is for MTG-6.
- **Real cards' deathtouch and lifelink are in rules text.** `has_ability` does not read rules text until ENG-ZONE lands. Of 210 card definitions that name lifelink, 21 carry it as a keyword ability and now gain life (`<scratch>/lifelink_dynamic.py`: `(2, True): 21` at the head, `(0, True): 21` at the base). The served Qarsi Revenant and Deep-Cavern Bat apply neither keyword until then (round 1's verifier probe). Check both at integration.
- **Hand-rolled lifelink.** Duskmourn's Enduring Innocence (`enduring_innocence_setup`) and Fae but Mid's Eirdu, Carrier of Dawn (`eirdu_setup`) gain life through their own damage trigger, and carry lifelink only in rules text. Today each gains once. Once ENG-ZONE makes `has_ability` read text keywords, each gains twice. A card-file change: MTG-4 for Enduring Innocence, the custom-set owner for Eirdu.
- **Indestructible is not read** by either state-based-action loop. `git grep -n -i indestructible -- src/engine` finds only the keyword-counter list. An indestructible 2/2 dealt 2 damage goes to the graveyard at the base and at the head (`<scratch>/breaks_probe.py`, case 2). Deathtouch makes this case more frequent. It is for ENG-ZONE or MTG-8, which own the two loops.
- **A typed sacrifice cost is read but not paid.** A registered `{T}, Sacrifice a creature` is offered, and paying it taps the host but sacrifices nothing, at the base and at the head (`<scratch>/typed_sac.py`). Vampiric Rites (`Sacrifice a creature`) and Ripchain Razorkin (`Sacrifice a land`) register such costs. It is for MTG-5 (cost choices).
- **Refused abilities** (the table under proof 4) need cost choices (MTG-5) or card-side reading, and MTG-6 should test them. None is on a served definition.
- **Reaping Willow (Fae but Mid) is never offered in play.** Its printed cost is "Remove two counters from among permanents you control". Its registered cost is "Remove two -1/-1 counters", which step 7 reads as the Willow's own counters. Nothing gives the Willow the two -1/-1 counters it "enters with". A hand-to-battlefield `ZONE_CHANGE` leaves its counters `{}` (`<scratch>/willow_enters.py`). A card-file change for the custom-set owner.
- **Token sites step 5 leaves alone.** The `copy_of` payload at `temporal_horizons.py:1935` and the `token_kind` payload at `fae_but_mid.py:13308` name no token, so they make what they made before. The 13 payloads that are not a dict literal go through the same reader at run time. Their shape was not read: `duskmourn.py:1366, 1367, 1863, 1864, 5066, 5067`, `hearthstone/paladin.py:373`, `attack_on_titan.py:3737, 3738`, `fae_but_mid.py:8637 (2), 11645, 11646`.
- **Token ability text no engine path reads** (now kept as `{'text': ...}`): `CREATE_TOKEN` in `man_of_pider.py:429, 1157, 1407, 2045, 2050, 3639, 4192, 4900`, and `OBJECT_CREATED` in `one_piece.py:140, 1612, 1878, 3878`. At `man_of_pider.py:3365`, "This Vehicle gets +1/+1 for each Spider you control." has no colon, so it becomes a keyword that matches nothing. It should be a static ability (custom-set owner).
- **Decoy Buoy (depths)** raises `AttributeError: 'CardDefinition' object has no attribute 'get'` at the base and at the head (`<scratch>/decoy.py`). **Star Wars Coruscant Peacekeeper** raises `AttributeError` when it is created on the battlefield or deals damage (the probe does not separate the two), at the base and at the head (`<scratch>/lifelink_dynamic.py`). Both were met in passing.

## Round 2

The verifier's round-1 findings, and what was done:

1. **blocks: proof 8 was never finished. Five tests flip and are not named.** Reproduced first: `pytest tests/test_fae_but_mid_interceptors.py -k "gristle_glutton or scarblade_elite or scarblade_scout or brion_stoutarm or reaping_willow"` gave `5 failed` at the head. The flips are the intended effect of step 7. The tests assert that an ability is paid without part of its cost. So the fix is to name them, not to change the source. They are named above under "Tests whose outcome changed", each with its cause and the expectation it should now hold. That table is backed by `flip_expectations.py` at the base and at the head. The full suite then ran to the end at `a94a4c93f`. `after.head`, `after.xml` and `after_direct.txt` are written. suite_diff shows 33 differences: the 28 new ids, all passed, and these 5. The direct-run files match the base. Each of the 5 was rerun twice at the base and twice at the head, with the same result every time. The SCP `E` from the cut-off log passes in the full run.
2. **should-fix: no report committed.** This file is that report, with every Return item of the brief.
3. **note: the SACRIFICE case passes at the base.** It is kept as a guard. I added `test_skeleton_sacrificed_without_games_alias_offers_its_graveyard_ability`. It removes `Game`'s SYSTEM interceptors that transform SACRIFICE, so the event reaches `_handle_sacrifice`. It fails at the base (`assert [] == ['Activate Reassembling Skeleton: ...']`, with the Skeleton in the graveyard) and passes at the head. The `_handle_sacrifice` edit stays: the brief asks for it, and the test now proves it.
4. **note: served real cards' deathtouch and lifelink do nothing until ENG-ZONE.** No change in this unit. Listed under "Breaks for others" for integration.
5. **note: the SCP `E` in the partial log.** It passes in the full run (proof 8).
