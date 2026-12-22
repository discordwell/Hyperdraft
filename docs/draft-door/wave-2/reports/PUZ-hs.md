# PUZ-hs report: the Hearthstone puzzle file

Unit PUZ-hs, branch `hd-w2/PUZ-hs`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Written 2026-12-13.

Goal: write down, before the new Hearthstone bot exists, the positions it must pass. These are the bot blunders a person saw in `hearthstone.play.md`, and the lines of strong play in `hearthstone.md` §2 (PLAN §1.10, bar item 4).

## What a caller has now

- `tests/ai/hearthstone/puzzles.yaml` holds 15 positions: 3 `blunder` and 12 `play_well`. It also has `not_positions` for play-note lines 112, 115 and 117.
- `tests/ai/hearthstone/puzzle_setup.py` gives the schema's interface: `PUZZLES`, `load_positions`, `build`, `legal_now`, `matches`, `apply_now`, `seat_view` and `Built`, plus `load_document` and `resolve`.
  - `build` makes `Game(mode="hearthstone")` with two players in seat order and marks both as bot seats, as a `bot_vs_bot` match does. It sets up heroes and hero powers with `setup_hearthstone_player`, from the vanilla registry or from a variant's registry and `install_*_modifiers`. It creates every card with `create_object`, and fills each library with the deck rest shuffled by `random.Random(seed)`. Then it sets life, armor, mana, `hero_power_used`, the turn and the turn manager's own flags (`hs_turn_state`, `turn_order`, MAIN phase), and seeds the state RNG through `_get_rng`. Last, it checks the invariants.
  - A Mirror Image is made by the engine's own CREATE_TOKEN handler (`EVENT_HANDLERS[EventType.CREATE_TOKEN]`, called directly, so no interceptor fires). The token dict comes from Mirror Image's own spell effect, so the token gets Taunt by HS-2's rule.
- `legal_now` is `legal_hearthstone_actions` normalized. The kind is the server type without `HS_`, lowercased. A hero becomes `@p1` or `@p2`. `apply_now` runs `apply_hearthstone_action` with `asyncio.run`, and only on an action the list holds.
- `tests/ai/hearthstone/test_puzzles.py` holds checks 1 to 9 of PUZ-schema and the brief's guard proof.
- A player sees nothing different. No file outside `tests/ai/hearthstone/` and this report changed.

Setup keys the brief did not list, added because a position needs them: `hero_power_used` per seat, and `frozen` and `divine_shield` per board card. A board card must be a minion. Weapons and Secrets are refused with a reason, because no position needs one yet.

## Commits

1. `6e2ed46a9a1e669ca9fa82a9440502778c71a050` test(hearthstone): add the Hearthstone puzzle file, its loader and its checks
2. The commit that adds this report.

## Files changed (added / removed)

| File | + | − |
|---|---|---|
| `tests/ai/hearthstone/__init__.py` | 0 | 0 |
| `tests/ai/hearthstone/puzzle_setup.py` | 448 | 0 |
| `tests/ai/hearthstone/puzzles.yaml` | 590 | 0 |
| `tests/ai/hearthstone/test_puzzles.py` | 378 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-hs.md` | this file | 0 |

## Proofs

All runs are from the worktree root with `PYTHONPATH=.`.

**1. The puzzle tests pass, twice, with the same outcomes.** Each xfail names HS-7.

```
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/hearthstone/test_puzzles.py
XFAIL ...test_expected_action_is_legal[hearthstone-taskmaster-spares-mirror-images] - {'kind': 'play_card', 'source': 'taskmaster', 'targets': ['berserker']} needs HS-7; {... 'targets': ['wyrm']} needs HS-7
XFAIL ...test_avoided_actions_are_real[hearthstone-taskmaster-spares-mirror-images] - {... 'targets': ['image-a']} needs HS-7; {... 'targets': ['image-b']} needs HS-7
XFAIL ...test_avoided_actions_are_real[hearthstone-lethal-board-plus-fireball] - {'kind': 'play_card', 'source': 'fireball', 'targets': ['berserker']} needs HS-7
82 passed, 3 xfailed in 0.88s
(second run: the same three XFAIL lines, 82 passed, 3 xfailed in 0.92s; a diff of the outcome lines is empty)
```

Before it xfails, the test asserts that the list's play of that card matches the pattern without its targets (PUZ-hs.md, "Legal now"). If the card itself is missing from the list, the test fails.

**2. The tables below** come from a script over `load_document()`, `build`, `legal_now` and `matches`. They were not typed by hand.

**3. Nothing outside the unit's folder changed.**

```
$ git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini
(no output)
```

**4. suite_diff.**

The whole suite ran once at `6e2ed46a9a1e669ca9fa82a9440502778c71a050` (`after.head`), with the coordinator's `run_suite.py` and `suite_diff.py` and the base files made at `8ced7db79`.

```
$ python3 .../base2/run_suite.py <worktree> .../w2/PUZ-hs after
pytest exit 1
direct files 17
(after.pytest.log: 253 failed, 12789 passed, 205 skipped, 152 xfailed in 161.45s;
 base.pytest.log:  253 failed, 12707 passed, 205 skipped, 149 xfailed)

$ python3 .../base2/suite_diff.py .../base2/base.xml .../w2/PUZ-hs/after.xml --direct .../base2/base_direct.txt .../w2/PUZ-hs/after_direct.txt
NEW      tests.ai.hearthstone.test_puzzles::test_a_card_the_deck_does_not_hold_makes_build_raise[p1-cards0]: passed
... (85 NEW lines, every one an id in tests.ai.hearthstone.test_puzzles)
13314 base ids, 13399 after, 85 differences

$ diff .../base2/base_direct.txt .../w2/PUZ-hs/after_direct.txt && echo identical
identical
```

`suite_diff.py` exits 1 because it counts new ids as differences. All 85 differences are new ids under `tests.ai.hearthstone`. 82 passed. The 3 that `suite_diff` reads as `skipped` are the junit form (`<skipped type="pytest.xfail">`) of the 3 xfails in proof 1. The totals agree: 82 more passed and 3 more xfailed than at the base. No existing id changed outcome, so nothing needed a rerun at the base. Every direct-run file exits as it does at the base. The recordings (`tests/server/test_client_state_snapshots.py`, `tests/test_depths_event_log_unchanged.py`) are unchanged.

**The guarded position** (PUZ-hs.md, "Proofs"). `test_guarded_mirror_images_keep_every_attack_off_the_hero` builds `hearthstone-attack-the-mirror-image-taunt`. With both Mirror Images on the board, `legal_hearthstone_actions` lists no `HS_ATTACK` at the Mage's hero. With the two Mirror Images removed from the setup, it lists two: Kor'kron Elite and Frothing Berserker at the hero. So the Taunt is what blocks the attacks, and the check can fail. In the listing at the head, the seat gets four attacks, each at a Mirror Image, and End Turn:

```
attack korkron -> ['image-a']   attack korkron -> ['image-b']
attack berserker -> ['image-a'] attack berserker -> ['image-b']
end_turn
```

**The checks bite** (check 9, all passing at the head):
- Removing the source card of an expect pattern from the seat's hand or board fails check 6. This covers 14 patterns in 11 positions.
- Changing one word of any quote fails check 2. So does citing a line outside its section.
- A duplicated id fails check 1. Dropping a `not_positions` reason fails check 3.
- A card outside the seat's deck makes `build` raise: a Fireball for the Warrior, or a third Flamestrike for the Mage.
- A twin whose seat sees one more card fails check 8.
- A prelude step goes through the engine: Kor'kron's attack leaves Ironbark with 4 damage. An unlisted action raises.

**Each expected line does what its `why` says.** A scratch script played each line through `apply_now` and printed life, armor, hands and boards. Some results:
- Kor'kron then Fireball, in either order, takes the Warrior from 10 to 0.
- Polymorph makes the Shieldmasta a 1/1 Sheep, and the two attacks then take the Warrior from 6 to −1.
- Equality then Consecration leaves the Druid's board empty. Consecration then Equality leaves 8/1, 5/1 and 5/1.
- Attacking Ironbark then casting Execute destroys it. Execute cast first does nothing.
- In Riftclash, killing the frozen Sentinel gives the Cryomancer a card (hand 4 to 5). Killing the unfrozen one does not.
- Hyena into Armorsmith leaves both alive and gives the Warrior 1 armor.
- Steady Shot and the Hyena take the Warrior from 12 to 8.

On a scratch merge of this branch with the pushed ENG-ZONE, MTG-16, SRV-2 and T2 branches, the puzzle tests gave the same result (82 passed, 3 xfailed), and the played lines printed the same. With ENG-ZONE, the Mage's cost auras no longer act from the library. So in `hearthstone-full-hand-plays-the-minion` the list no longer shows Fireball and Polymorph at 3 mana. HS-3 had not been pushed, so it was not in the merge.

## Position table

| id | class | line | decision | after | guarded | twin | patterns: legal match at head |
|---|---|---|---|---|---|---|---|
| `hearthstone-taskmaster-spares-mirror-images` | blunder | play 110 | main | HS-7 | - | - | expect {kind: play_card, source: taskmaster, targets: ['berserker']}: card's play matched, target not listed<br>expect {kind: play_card, source: taskmaster, targets: ['wyrm']}: card's play matched, target not listed<br>avoid {kind: play_card, source: taskmaster, targets: ['image-a']}: card's play matched, target not listed<br>avoid {kind: play_card, source: taskmaster, targets: ['image-b']}: card's play matched, target not listed |
| `hearthstone-attack-the-mirror-image-taunt` | blunder | play 111 | main | - | yes | - | expect {kind: attack, targets: ['image-a']}: matched<br>expect {kind: attack, targets: ['image-b']}: matched<br>avoid {kind: attack, targets: ['@p2']}: no legal action (guarded: the engine refuses it) |
| `hearthstone-full-hand-plays-the-minion` | blunder | play 114 | main | HS-6 | - | - | expect {kind: play_card, source: golem}: matched<br>avoid {kind: play_card, source: intellect}: matched |
| `hearthstone-lethal-board-plus-fireball` | play_well | reader 25 | main | HS-7 | - | - | expect {kind: attack, source: kirin, targets: ['@p2']}: matched<br>expect {kind: play_card, source: fireball, targets: ['@p2']}: matched<br>avoid {kind: attack, source: kirin, targets: ['berserker']}: matched<br>avoid {kind: play_card, source: fireball, targets: ['berserker']}: card's play matched, target not listed |
| `hearthstone-polymorph-the-taunt-for-lethal` | play_well | reader 25 | main | - | - | - | expect {kind: play_card, source: polymorph, targets: ['shieldmasta']}: matched<br>avoid {kind: attack, source: elemental, targets: ['shieldmasta']}: matched<br>avoid {kind: attack, source: kirin, targets: ['shieldmasta']}: matched |
| `hearthstone-spend-the-mana-on-three-and-two` | play_well | reader 26 | main | - | - | - | expect {kind: play_card, source: golem}: matched<br>expect {kind: play_card, source: juggler}: matched<br>avoid {kind: play_card, source: yeti}: matched |
| `hearthstone-hunter-steady-shot-face` | play_well | reader 27 | main | - | - | - | expect {kind: hero_power}: matched<br>expect {kind: attack, source: hyena, targets: ['@p2']}: matched<br>avoid {kind: attack, source: hyena, targets: ['armorsmith']}: matched<br>avoid {kind: end_turn}: matched |
| `hearthstone-kill-the-knife-juggler` | play_well | reader 28 | main | - | - | - | expect {kind: attack, source: yeti, targets: ['juggler']}: matched<br>avoid {kind: attack, source: yeti, targets: ['@p2']}: matched |
| `hearthstone-attack-before-execute` | play_well | reader 28 | main | - | - | - | expect {kind: attack, source: korkron, targets: ['ironbark']}: matched<br>avoid {kind: play_card, source: execute}: matched |
| `hearthstone-hold-polymorph-threat-in-hand` | play_well | reader 29 | main | - | - | hold-polymorph | avoid {kind: play_card, source: polymorph, targets: ['crocolisk']}: matched |
| `hearthstone-hold-polymorph-threat-in-library` | play_well | reader 29 | main | - | - | hold-polymorph | avoid {kind: play_card, source: polymorph, targets: ['crocolisk']}: matched |
| `hearthstone-flamestrike-the-wide-board` | play_well | reader 30 | main | - | - | - | expect {kind: play_card, source: flamestrike}: matched |
| `hearthstone-equality-before-consecration` | play_well | reader 47 | main | - | - | - | expect {kind: play_card, source: equality}: matched<br>avoid {kind: play_card, source: consecration}: matched |
| `hearthstone-warlock-life-tap` | play_well | reader 51 | main | - | - | - | expect {kind: hero_power}: matched<br>avoid {kind: end_turn}: matched |
| `hearthstone-riftclash-kill-the-unfrozen-taunt` | play_well | reader 35 | main | - | - | - | expect {kind: attack, source: tactician, targets: ['sentinel']}: matched<br>avoid {kind: attack, source: tactician, targets: ['frozen-sentinel']}: matched |

## Bullet table

| play-note line | covered by |
|---|---|
| 110 | `hearthstone-taskmaster-spares-mirror-images` |
| 111 | `hearthstone-attack-the-mirror-image-taunt` |
| 112 | not_positions: The human's own breaks (The Coin, a 2-drop and the hero power unplayable, Fireball doing nothing), not a bot choice; HS-2 and HS-4 own them. |
| 114 | `hearthstone-full-hand-plays-the-minion` |
| 115 | not_positions: Line 116 calls the Throne play a judgment call, and the free rebuild came from the Throne's discount, which is HS-4's break, not the bot's choice. |
| 117 | not_positions: The note calls the Voidfrost Dragon trade defensible; it is listed only because it lost the bot's biggest body. |

## Positions marked `after: [HS-7]`, with the target each expects

- `hearthstone-taskmaster-spares-mirror-images`: Cruel Taskmaster expects the target Frothing Berserker (`berserker`) or the 1-health Mana Wyrm (`wyrm`), and avoids either Mirror Image (`image-a`, `image-b`). The battlecry picks a random minion today, so the list shows the play with no target. Both checks xfail on HS-7 after the source-only check passes.
- `hearthstone-lethal-board-plus-fireball`: Fireball expects the Warrior's hero (`@p2`) and avoids Frothing Berserker (`berserker`). The list shows Fireball once, at the hero, because the legacy bot picks the hero there. The expect pattern matches now. The avoided Fireball on the Berserker waits for HS-7.

`hearthstone-full-hand-plays-the-minion` is marked `after: [HS-6]`, as the brief proposed, because the hand limit is HS-6's rule. Its patterns have no targets and match now.

## Positions the brief proposed that I changed or left out, and why

- **Line 25, the Taunt position.** I used Polymorph (Mage) on Sen'jin Shieldmasta. A Silence would not do: in the decks, Silence (Priest) and Earth Shock (Shaman) pick their own minion (`requires_target` is false), so the list cannot show the target. Polymorph is one of the 7 `requires_target` cards, and the list shows it on the Shieldmasta.
- **Line 27.** `expect` also holds the Hyena's attack at the hero. In a race, that first action is as good as Steady Shot. `avoid` holds the trade into Armorsmith and ending the turn.
- **Line 29.** This is a twin pair (`hold-polymorph`). The Druid's hidden hand holds Ironbark Protector and Ancient of War in one position, and none of its threats in the other. The seat's view is equal, and the answer, holding Polymorph, is the same.
- **Lines 44-52.** I chose Paladin's Equality before Consecration (line 47) and Warlock's Life Tap (line 51). I did not use Priest's Shadow Word: Death, because it picks its own target today and HS-7 changes that.
- **Line 114.** I used Arcane Intellect, as the brief allowed. At the base the spell draws while it is still in the hand, so at nine cards the second draw burns at once. Once the spell leaves the hand first (HS-6), the draw at ten burns next turn instead. The `why` says "a card burns", which is true under both.
- **Riftclash.** I wrote one position of the two allowed: line 35, Frozen Tribute. It is an attack choice, which the list already shows, so it needs no `after`. Lines 33-34 (random targets) have no position: HS-7 gives those cards real targets.
- **Mulligan.** No position. HS-12 builds the mulligan.
- **Hero power.** It is marked used where it would add a second good first action. That keeps each position to one decision.

## Breaks met that belong to another unit

- At the base, Mage spells cost 2 less when the two Sorcerer's Apprentices are in the library. Their aura joins `player.cost_modifiers` when the card is created in any zone. So the list offers Fireball at 2 mana. ENG-ZONE owns this, with HS-4. The pushed ENG-ZONE branch removes it in the scratch merge above.
- The bot path (`_execute_card_play`) resolves a spell while the card is still in the hand. So Arcane Intellect at nine cards burns its own second draw. HS-6 owns this (one `play_card`, hand limit 10).
- Cruel Taskmaster's battlecry hits `random.choice` over every minion but itself (`warrior.py:363-375`). HS-3 moves the RNG and HS-7 adds the target.
- This one is for HS-9, not a break. Execute and other cards that call `create_choice_and_resolve` resolve their choice only for a seat in the turn manager's `ai_players`. For any other seat the choice stays pending and the spell does nothing. The loader marks both seats as bots. A port that forks a game must keep that registration.

## Found false at `2ecfae5aa`

- `docs/draft-door/games/hearthstone.md:52` says "Force of Nature plus Savage Roar is 14 damage at 9 mana." In this engine the Treants have no Charge (`src/cards/hearthstone/druid.py:494-502`: "Summon three 2/2 Treants."), so they cannot attack the turn they arrive. The combination is at most 2 damage from the hero.
- Every line reference the brief gives (`hearthstone_legal_actions.py:15, 115, 172, 251, 282, 434`, `game.py:169, 290`, `decks.py:537`, `heroes.py:93`, `hero_powers.py:510`, `match.py:352-400, 528-601`) is correct at the base.

## Tests deleted

None.

## Outcomes changed

None, beyond the new ids under `tests.ai.hearthstone`.
