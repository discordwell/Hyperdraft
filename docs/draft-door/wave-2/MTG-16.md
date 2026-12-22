# MTG-16: Engine rules the Magic cards rely on

Wave 2, in the same wave as MTG-4 and MTG-8 (disjoint files). Depends on MTG-2 (merged in wave 1). Later units that need it: MTG-5 (wave 3, owns `activated.py` next and adds cost choices), MTG-6 (wave 3, wires served cards against these rules), MTG-10 (wave 5, whose combat model is checked against the engine's combat on 200 positions). Plan: `docs/draft-door/PLAN.md` §4.7, row MTG-16. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked for normal mechanics that work as printed. Wave 1 found that several rules every Magic card leans on do not work in the engine at all. This unit makes them work, each where the engine applies it, so every card that uses them is fixed at once.

What a player or a caller sees when it is done:

- **Deathtouch kills.** Today no engine code reads deathtouch outside trample's damage split (`git grep -n -i deathtouch -- src/engine` finds `combat.py:759-772` and the keyword-counter list in `pipeline/_shared.py:34`). A 3/3 that takes 1 damage from a deathtouch creature lives. After: any damage a deathtouch source deals to a creature is lethal, by every path (combat, a spell, an ability, a fight).
- **Lifelink gains life.** Today no engine code reads lifelink: a 5/5 double-strike lifelink attacker that connects leaves its controller at 20 (MTG-2). After: its controller gains life equal to the damage dealt, each time damage is dealt.
- **A blocker that is already gone takes no damage.** Today a blocked attacker without trample whose only blocker died in the first-strike step still emits `DAMAGE` at the dead blocker (MTG-2). After: an attacker whose blockers have all left the battlefield deals no combat damage (CR 510.1c), unless it has trample (MTG-2 already handles that).
- **A card that dies keeps its graveyard ability.** Today a card destroyed through `OBJECT_DESTROYED` or sacrificed through `SACRIFICE` reaches the graveyard without running its `setup_in_graveyard`, so Reassembling Skeleton, Bonebind Orator and the other cards with graveyard abilities (21 card definitions set `setup_in_graveyard`) lose them whenever they die rather than being discarded or milled (MTG-3, round 2). After: every way into the graveyard runs the graveyard setup, as `ZONE_CHANGE` does.
- **A token is what its card says.** Today a `CREATE_TOKEN` event without a `token` key makes a nameless "Token" with no power or toughness (HS-2); about 114 card sites use that shape, 14 of them with keywords, for example aetherdrift's two 1/1 flying Thopters. A token whose `abilities` are strings (`man_of_pider`, `one_piece`, one OTJ card) makes `has_ability` raise `AttributeError` the first time anything asks. After: both shapes make the named token with its power, toughness and keywords, and `has_ability` answers.
- **A counter cost removes what it says.** Today a registered "Remove a charge counter from this" cost removes two: `pay_activation_cost` lowers the count and also emits `COUNTER_REMOVED`, whose handler lowers it again (MTG-3: charge counters 3 before, 1 after). After: one.
- **A cost the engine cannot read is not free.** Today `parse_activation_cost` drops a cost part it cannot read, so the ability is offered and paid without it: 23 registered costs across the real and custom sets, two of them on served cards (Sting-Slinger's "Blight 1", Wanderbrine Trapper's "Tap another untapped creature you control"). After: the part is read, or the ability is not offered.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §4.7 row MTG-16; §3.1, the MTG row; §4.2 ("Machine", "A test that fails at the base", "Recordings"); §4.3 (this unit owns `combat.py`, `activated.py` and `pipeline/handlers/{damage,zone}.py` in wave 2); §4.8, the six rows that name MTG-16.
- `docs/draft-door/games/mtg.md` §1 item 9, §4 "Fit" (the rules the combat model will hold the engine to), §7 unit 17.
- Wave-1 reports: `wave-1/reports/MTG-2.md` ("Breaks met that belong to others", all five), `MTG-3.md` (round 2 "Breaks for others": `OBJECT_DESTROYED`; round 3 "Not done" and "Breaks for others": `parse_activation_cost`, the double counter), `HS-2.md` ("Which token paths change meaning", "Breaks for others": the flat payload and string abilities), `INTEGRATION.md` (the MTG section of "Breaks for others").
- The code:
  - `src/engine/combat.py:88-101` (the hooks), `:295-341` (`_combat_damage_step`), `:348-442` (`_deal_combat_damage`), `:723-778` (`_get_attacker_damage_assignment`, `_trample_assignment`).
  - `src/engine/pipeline/handlers/damage.py:8-53` (`_handle_damage`).
  - `src/engine/pipeline/handlers/zone.py:19-42` (`_keyword_abilities`, `_apply_keyword_states`), `:45-316` (`_handle_object_created`), `:498-510` (the graveyard setup in `_handle_zone_change`), `:539-577` (`_handle_object_destroyed`), `:580-623` (`_handle_sacrifice`), `:626-748` (`_handle_create_token`).
  - `src/engine/pipeline/handlers/counters.py:31-46` (`_handle_counter_removed`).
  - `src/engine/activated.py:142-148` (`_COUNTER_REMOVE_RE`), `:169-245` (`parse_activation_cost`), `:293-394` (`register_activated_ability`), `:397-522` (`can_pay_activation`), `:523-718` (`pay_activation_cost`; the counter at `:625-639`).
  - `src/engine/casting_costs.py:98-121` (`CostStep`) and `:282-330` (`parse_cost_expression`). Read only.
  - `src/engine/planeswalker.py:170-190` (loyalty abilities register cost texts `Remove N loyalty counters from this`, `[loyalty:+N:<id>]` and `[loyalty:0:<id>]`; the bracketed tag "is parsed as an additional phrase and discarded"), `:288-327` (the "double-decrement workaround", a TRANSFORM that zeroes a planeswalker's own loyalty `COUNTER_REMOVED`). Read only.
  - `src/engine/priority.py:169-205` (`_read_text_mana_cost`, which calls `parse_activation_cost` per part) and `:1155-1170` (the registered ability is gated by `can_pay_activation`). Read only: MTG-8 owns `priority.py`.
  - `src/engine/game.py:398-470` and `src/engine/priority.py:4753-4820` (the two state-based-action loops: a creature dies when `obj.state.damage >= toughness`). Read only.
  - The cards: Reassembling Skeleton (`src/cards/foundations.py:10667-10677`), the Thopter payload (`src/cards/aetherdrift.py:2735-2760`), the Treasure `token_data` payload (`aetherdrift.py:1001-1016`), a flat payload with string abilities (`src/cards/outlaws_thunder_junction.py:4736-4752`), a `token` payload with string abilities (`src/cards/custom/man_of_pider.py:425-434`, `src/cards/custom/one_piece.py:5224-5236`). Read only.

## Files you own

- `src/engine/combat.py`
- `src/engine/activated.py`
- `src/engine/pipeline/handlers/damage.py`, `src/engine/pipeline/handlers/zone.py`
- `src/engine/pipeline/handlers/counters.py`: the one check in `_handle_counter_removed` that step 6 needs. The plan's row does not name this file, and no other wave-2 unit edits it. In the pipeline package, ENG-ZONE edits only `_get_interceptors` in the core module this wave. The report names it as a scope change.
- New: `tests/test_mtg_engine_rules.py`

## Do not touch

- `src/engine/priority.py`, `src/engine/mana.py`, `src/engine/turn.py`: MTG-8 owns them in wave 2. MTG-8 also clears the summoning-sickness flag at turn start in this wave; your tests build creatures with `create_object`, whose flag starts false, and need nothing from it.
- `src/engine/game.py`, `src/engine/queries.py`, `src/engine/cost_query.py`, `src/engine/pipeline/core.py`, `src/cards/interceptor_helpers.py`: ENG-ZONE owns them in wave 2. The departed-interceptor cleanup in `core.py` (step 4) is read only. Neither state-based-action loop is yours. ENG-ZONE makes `has_ability` read keywords printed in rules text: build every test creature with keyword abilities (`abilities=[{'keyword': 'deathtouch'}]`, as `tests/test_mtg_combat_rules.py:11-24` does), never with rules text.
- `src/engine/planeswalker.py`: its workaround stays. After step 6 it is redundant; report it.
- `src/engine/casting_costs.py`: do not teach it new cost phrases ("sacrifice another creature", "blight N"). A part it cannot read is refused (step 7), and the census lists it.
- `src/engine/mode_adapter.py`, `src/server/**`: SRV-2.
- Every card file: MTG-4 owns the real sets this wave, and the custom sets wait for the owner (PLAN §6 ask 4). A card that needs a card-file change is listed in the report.
- `tests/test_hs_token_keywords.py`, `tests/test_mtg_combat_rules.py`: they must pass unchanged.
- Every other existing test file. A test whose outcome your change flips is named in the report with its cause and the expectation it should now hold; the wave's integration applies it on the merged head (PLAN §4.2, "Tests a deliberate change flips").

## Change

Do the steps in this order and commit each green step on its own.

### Step 0. Record the base

At your base, before any edit: run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_mtg_combat_rules.py tests/test_hs_token_keywords.py tests/test_activated_x_cost.py tests/test_granted_activated.py tests/test_w24_real_cards.py tests/test_mtg_priority_rules.py tests/server/test_client_state_snapshots.py` and keep the output. Record the Magic and Hearthstone client states with `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.base.json` and the same for `hearthstone`. Run the two censuses this brief cites and keep their output. They are in the run's scratch folder, `<run-scratch>`, whose path the coordinator gives; `<scratch>` is your own.

- `<run-scratch>/hd/w2/_plan/token_shapes.py`: every `Event(type=EventType.CREATE_TOKEN, ...)` in `src/` by payload shape. At `2ecfae5aa`: `token` 212 sites (56 with keywords or abilities), flat 114 (14 with keywords), `token_data` 2, 13 whose payload is not a dict literal, and two other shapes (`copy_of` in Temporal Horizons, `token_kind` in Fae but Mid); 11 payloads hold string abilities.
- `<run-scratch>/hd/w2/_plan/unread_costs.py`: every registered activated-ability cost part `parse_activation_cost` drops. At `2ecfae5aa`: 23 parts in 15 phrasings, five of them the planeswalker tag `[loyalty:...]`; "sacrifice another creature" (5 real cards), "blight N" (Gristle Glutton, Sting-Slinger), "tap another untapped creature you control" (Wanderbrine Trapper), "remove a counter from this creature" and others in Fae but Mid. Served: Sting-Slinger and Wanderbrine Trapper.

Reproduce each break under "Open items" at your base before you fix it.

### Step 1. Deathtouch, marked where damage is dealt

In `_handle_damage` (`damage.py:42-53`), when the damage goes to a creature on the battlefield and its source has deathtouch, the damage is lethal (CR 702.2b): raise the creature's marked damage to at least its toughness at that moment, so the existing state-based actions destroy it. Do not destroy it inside the handler: combat damage is simultaneous, and `_deal_combat_damage` skips a blocker that is no longer on the battlefield (`combat.py:418-420`), so a blocker destroyed by its attacker's damage would never strike back. Read deathtouch with `has_ability(source, 'deathtouch', state)` on the source object (`event.source`, else `payload['source']`), which may already be in a graveyard by then. A source that is not an object (a player) never has deathtouch. Name in the report the one way this differs from CR 704.5h: a toughness boost between the damage and the next state-based-action check saves the creature.

### Step 2. Lifelink, on every damage path

In `_handle_damage`, after damage is applied to a player (`:20-23`) or to an object on the battlefield (`:42-53`), if the source has lifelink, return a `LIFE_CHANGE` follow-up for the source's controller of the amount dealt (CR 702.15b), one per damage event. Damage the handler does not apply (an amount of 0 or less, an object off the battlefield, a hero branch the mode handles) gains nothing. Before you commit: search the card code for a hand-made lifelink (a damage trigger whose effect is a `LIFE_CHANGE` equal to the damage, on a card that also has the lifelink keyword), which would now gain twice. List every hit; at `2ecfae5aa` a grep of `src/cards/*.py` found none, and the custom sets were not searched. A planeswalker's own TRANSFORM turns damage to it into `COUNTER_REMOVED` before this handler runs (`planeswalker.py:331-370`), so lifelink damage to a planeswalker gains nothing; report it, do not fix it here.

### Step 3. A blocker that is gone takes no damage

In `_deal_combat_damage` (`combat.py:371-397`), a blocked attacker assigns its damage only among its blockers still on the battlefield. With none left and no trample it deals no combat damage (CR 510.1c); with trample, `_trample_assignment` already gives everything to the player. Delete the dead hook `get_damage_assignment` (`:100`, `:734-735`): no caller sets it (`git grep -n get_damage_assignment HEAD -- src tests scripts .claude .codex` at `2ecfae5aa` finds only `combat.py`). `_get_attacker_damage_assignment` keeps its even split for several blockers; under the current rules the attacking player divides the damage as they choose (CR 510.1c), and the split is one legal choice.

### Step 4. Every way into the graveyard runs the graveyard setup

Move the graveyard-setup block of `_handle_zone_change` (`zone.py:498-510`) into one helper and call it from `_handle_zone_change`, `_handle_object_destroyed` (`:539-577`) and `_handle_sacrifice` (`:580-623`), each when the card's destination is the graveyard, not exile. The plan's row names `OBJECT_DESTROYED`; `SACRIFICE` has the same fault and the same fix. The departed-interceptor cleanup (`pipeline/core.py:86-136`) runs after these events and removes interceptors with a `while_on_battlefield` duration; check that the graveyard setup's abilities survive it, as they do after a `ZONE_CHANGE` today (MTG-3's probe `<run-scratch>/hd/w1/MTG-3/r2/skeleton_gy.py`).

### Step 5. Tokens from every payload shape

1. In `_handle_create_token` (`zone.py:626-748`), read the token's characteristics from `payload['token']`; when it is absent, from `payload['token_data']`; when that is absent too, from the payload's own keys (`name`, `power`, `toughness`, `types`, `subtypes`, `supertypes`, `colors`, `keywords`, `abilities`). `controller`, `count` and `tapped` stay payload-level in every shape. A flat payload with neither `name` nor `power` (the `copy_of` and `token_kind` shapes) is left as it is today; list those sites.
2. One normalisation of abilities, shared by `_handle_create_token` and `_handle_object_created` (HS-2 made them share `_keyword_abilities` and `_apply_keyword_states`): a dict stays as it is; a string with no colon is a keyword, `{'keyword': <lowercased, spaces kept as written>}`; a string with a colon is ability text (`'{2}, Sacrifice: Draw a card.'`), kept as `{'text': <string>}` so it never reaches `has_ability` as a string. Nothing reads such text on a token today; report which sites carry one (the Clue at `man_of_pider.py:430`, and the rest).
3. Hearthstone's tokens come through the `token` shape and must not change (`tests/test_hs_token_keywords.py`, the Hearthstone recording).

### Step 6. A counter cost removes its counters once

Today `pay_activation_cost` lowers the count at payment (`activated.py:639`) and emits `COUNTER_REMOVED` (`:627-637`), and `_handle_counter_removed` (`counters.py:43-44`) lowers it again. The planeswalker workaround (`planeswalker.py:288-327`) hides this for loyalty costs by zeroing the event's amount. Keep the payment where it is, and mark the event the payer emits as paid (`payload['paid_as_cost'] = True`); `_handle_counter_removed` changes no count for a paid event, and REACT interceptors still see the event and its amount. The other `COUNTER_REMOVED` emitters (`priority.py:2638-2641`, the text mana cost; `:3986-3991`, a spell's additional cost; `planeswalker.py:359`, damage to a planeswalker) do not write the count themselves and stay as they are. The text loyalty path (`priority.py:4425-4447`) writes the count and emits an unmarked event: it is MTG-8's file and a known double count (see "Breaks to report"); do not mark it.

After this step a registered loyalty ability pays exactly as today: the payer lowers the count once, and the planeswalker's TRANSFORM zeroes an event the handler now skips anyway.

### Step 7. A cost part the engine cannot read is refused

In `parse_activation_cost` (`activated.py:169-245`):

1. A bracketed tag (`[loyalty:+1:<id>]`, `[loyalty:0:<id>]`, `planeswalker.py:187-189`) is a dedupe tag, not a cost; skip it as today.
2. "Remove a/an/N <kind> counter(s)" with no "from" is a counter taken off the ability's own permanent, as `priority.py`'s text mana path reads it (`_REMOVE_OWN_COUNTER_RE`, `priority.py:150`). So `parse_activation_cost('{T}, Remove a water counter')` reads `{T}` and `('water', 1)`.
3. Any other part that neither the self-cost rules nor `parse_cost_expression` reads becomes a cost step of its own kind, `CostStep(kind='unreadable', ...)`, in the returned plan, with the text kept where a reader can see it. Keep the seven-value return shape: `priority.py`'s `_read_text_mana_cost` (`:169-205`, MTG-8's file) unpacks it and already refuses a plan step outside the kinds the mana path pays, so text mana abilities behave as today.
4. `can_pay_activation` (`:397-522`) returns False for an ability whose plan holds an `unreadable` step. Rerun `unread_costs.py`: after this step every part it listed is either read or refused, and the planeswalker tag is neither.

## Open items the planner gave this unit

Each was found in wave 1. Reproduce it first, then fix it.

- The engine never applies deathtouch or lifelink (MTG-2): steps 1 and 2.
- A blocked attacker damages a blocker already in the graveyard (MTG-2): step 3.
- `CombatManager.get_damage_assignment` is a dead hook (MTG-2): step 3.
- A card destroyed through `OBJECT_DESTROYED` skips `setup_in_graveyard` (MTG-3): step 4, with `SACRIFICE` added.
- A flat `CREATE_TOKEN` payload makes a nameless token with no P/T; string `abilities` make `has_ability` raise (HS-2): step 5.
- A counter cost removes two counters; `parse_activation_cost` drops parts it cannot read (MTG-3): steps 6 and 7.

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **Regression tests fail at the base and pass at your head**, in `tests/test_mtg_engine_rules.py`, each through the engine's own path (`run_combat`, `emit`, `register_activated_ability` and `get_legal_actions`), with creatures built from keyword abilities:
   - A 1/1 deathtouch attacker blocked by a 3/3: the 3/3 is in its owner's graveyard after the state-based actions run, and the attacker took 3.
   - A 1/1 deathtouch blocker and a 4/4 attacker: both die (damage is simultaneous).
   - A `DAMAGE` event of 1 from a deathtouch creature to a 5/5 outside combat: the 5/5 dies.
   - An unblocked 5/5 double-strike lifelink attacker: its controller goes from 20 to 30, the defender from 20 to 10.
   - A lifelink creature's damage to a blocker and to a creature outside combat each gains that much life.
   - A 3/3 double striker without trample blocked by a 2/2 that dies in the first-strike step: the regular step emits no `DAMAGE` from the double striker, and the defender's life does not change.
   - Reassembling Skeleton destroyed through `OBJECT_DESTROYED` offers its graveyard ability (`get_legal_actions` with `{1}{B}` available); so does one sacrificed through `SACRIFICE`.
   - Aetherdrift's flat Thopter payload makes a token named "Thopter", 1/1, an artifact creature with flying; the `token_data` Treasure payload makes a token named "Treasure".
   - A token made with `abilities: ['first_strike']` has first strike; one made with `abilities: ['{2}, Sacrifice: Draw a card.']` answers `has_ability(token, 'flying', state)` with False, without raising.
   - A registered "Remove a charge counter from this" cost, paid with 3 charge counters on the permanent, leaves 2.
   - `parse_activation_cost('{T}, Remove a water counter')` returns `requires_tap` and the counter `('water', 1)`; an ability registered with the cost `{T}, Sacrifice another creature` is not offered (at the base it is offered and paid with no sacrifice).

   Use PLAN §4.2's form for the base run: `git diff <base>..HEAD -- src/engine/combat.py src/engine/activated.py src/engine/pipeline/handlers | git apply -R`, run the file, then `git checkout -- src/engine/combat.py src/engine/activated.py src/engine/pipeline/handlers`. A plain `PYTHONPATH=<hd-bots>` run from your worktree is not a base run.
2. **Guards that pass at both**, in the same file: Ral, Crackling Wit's registered `+1` and `−3` (its `activated:` actions) move loyalty by exactly 1 and 3; a 5/5 trampler blocked by a 1/1 still deals 4 to the player; Mirror Image's tokens still have Taunt.
3. **The step 0 tests** pass at your head, each changed id named with its cause.
4. **Both censuses at your head**: `token_shapes.py` unchanged (you edit no card); `unread_costs.py` shows no part dropped silently. List, per card, every ability step 7 now refuses, and mark the served ones.
5. **No caller is left for the deleted hook**: the grep in step 3 at your head prints nothing.
6. **`python3 -c "import src.server.main"`** exits 0.
7. **The recordings**, as under "Recordings" below.
8. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --deleted --direct <base_direct.txt> <after_direct.txt>`. The coordinator gives you `base.xml` and `base_direct.txt`, made at the wave-2 base; the run's prompt names their paths. Each difference is one of: your new ids, all passed; a recording test changed on purpose; any other id whose outcome changed, named with its cause (a test that counted two counters, a token test that expected the nameless token, an ability that was offered free). Rerun each differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

## What must not change

- Trample and menace as MTG-2 made them (`tests/test_mtg_combat_rules.py`), first strike, and combat without deathtouch or lifelink.
- Loyalty costs, through the registered path, and the planeswalker damage redirect.
- Hearthstone's damage, heroes, Divine Shield and tokens; the other engines' damage and tokens. Only Magic cards carry deathtouch and lifelink (`git grep -n -i "deathtouch\|lifelink" -- src/cards/hearthstone src/cards/pokemon src/cards/yugioh src/cards/minecraft src/cards/finance src/cards/depths src/cards/clankers src/cards/cats src/cards/scp` finds one Beyond Ravnica text line).
- `parse_activation_cost`'s seven-value return shape.

## Recordings

`tests/server/test_client_state_snapshots.py` compares each mode's client state, at every decision point of one seeded game, with `tests/fixtures/client_state/<mode>.json.gz`. This unit changes how Magic plays wherever the recorded game meets deathtouch, lifelink, a dead blocker, a dying card with a graveyard ability, a flat-payload token or a counter cost. So:

1. Record Magic at your head with `python3 -m tests.server.snapshot_recorder mtg --out <scratch>/mtg.after.json` and compare it with step 0's base recording, every snapshot and every path. Name each difference and its cause; check a cause by putting back only the step that made it and recording again.
2. Run all ten recordings at your head (`pytest tests/server/test_client_state_snapshots.py`): every mode but Magic passes unchanged. If Hearthstone or another mode differs, find why before you go on: this unit edits handlers every mode shares.
3. Do not commit a recording. List each recording test that changed as changed on purpose. The wave's integration re-records once on the merged head (PLAN §4.2); MTG-4 and MTG-8 change the Magic recording in this wave too.

## Breaks to report, not fix

- The planeswalker "double-decrement workaround" (`planeswalker.py:288-327`) is redundant after step 6. No unit owns `planeswalker.py`; name it for MTG-6.
- The text loyalty path (`priority.py:4425-4447`) writes the loyalty count and emits an unmarked `COUNTER_ADDED` or `COUNTER_REMOVED`, so each text loyalty activation counts twice: at `2ecfae5aa` Ugin, Eye of the Storms' `+2` takes loyalty 6 to 10 (probe `<run-scratch>/hd/w2/_plan/pw_double.py`). MTG-5 owns `priority.py` in wave 3; MTG-6 tests Ugin.
- Lifelink damage to a planeswalker gains nothing (step 2).
- Every ability step 7 now refuses, per card, and the served ones by name, for MTG-5 (cost choices) and MTG-6.
- Token sites whose shape step 5 leaves alone, and those whose string ability is text no engine path reads.
- Any card that hand-rolls lifelink (step 2).

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **A test that fails at the base** (PLAN §4.2). `PYTHONPATH=<hd-bots>` does not run the base: pytest imports your worktree's `src`. Reverse only your source change in your worktree (`git diff <base>..HEAD -- <source files> | git apply -R`), run the test, then `git checkout -- <those files>`.
- **Deleting a path or a name.** First grep for it in the HEAD tree so the sparse checkout hides nothing: `git grep -n "<pattern>" HEAD -- .claude .codex scripts prompts Makefile deploy.sh Dockerfile src frontend/src tests`. A hit in a file you do not own stops that deletion unless this brief names the hit as allowed. Report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files, XML and recordings in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output, with the base run beside the head run for every regression test.
- Both censuses at the base and at your head.
- Every test id deleted, and every test id whose outcome changed, with the reason.
- Each difference in the Magic recording, with its cause and the check that proved it; and the other nine recordings' result.
- The one way step 1 differs from CR 704.5h, and anything else that differs from the Comprehensive Rules as you built it.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each, including the ones listed under "Breaks to report".
