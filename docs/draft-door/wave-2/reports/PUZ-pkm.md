# PUZ-pkm report: the Pokémon puzzle file

Goal: write the Pokémon bot's known mistakes and the reader's note §2 down as positions a later bot must pass (PLAN §1.10, bar item 4), before that bot exists. PLAN's own example, "Pokémon takes the free KO", is position `pokemon-free-ko`.

Branch `hd-w2/PUZ-pkm`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Code head (the suite run): `f1831b573e19f7e39426af91e9199a4e43d50f18`.

## What a caller has now

- `tests/ai/pokemon/puzzles.yaml`: 22 positions, 9 `blunder` (every play-note bullet that holds a decision) and 13 `play_well` (reader's note §2), plus 2 `not_positions`. One twin group (`free-ko`).
- `tests/ai/pokemon/puzzle_setup.py`: `build(position)` gives a real `Game(mode="pokemon")` at the decision from the YAML alone. `legal_now`, `matches`, `apply_now`, `seat_view` and `load_positions` follow PUZ-schema. Nothing is pickled or replayed, and no engine code is patched.
- `tests/ai/pokemon/test_puzzles.py`: PUZ-schema checks 1-9, the free-KO proof, and tests of the loader's own Pokémon parts.
- A player sees nothing different. No file outside `tests/ai/pokemon/` and this report changed.

What `build` sets, per seat: the Active and Bench Pokémon; attached Energy, as `PokemonEnergySystem.attach_energy` leaves it (out of the hand, `zone` BATTLEFIELD, in `attached_energy`, in no zone list); damage counters; status; an evolution, as `evolve_pokemon` and Rare Candy leave it (one object with the top card's name, definition and characteristics, `evolution_stage_num` raised, the lower cards gone from the game); Prize cards and `prizes_remaining`; hand, discard and library; and the three turn flags. It also sets `turn` as `state.turn_number` and `pkm_turn_state.game_turn_count`, which the engine keeps equal. The first player follows from the turn's parity and the seat whose turn it is, because the engine's first-turn rules read `first_player_id`. Every card counts against the seat's served deck (`make_fire_deck`, `make_water_deck`), including Energy on a Pokémon and the cards under an evolution.

`legal_now` is `legal_pokemon_actions` normalized (`kind` is the `PKM_*` type, lowercased and without its prefix). The list gives Switch, Potion and Boss's Orders no target, because each card's target is a `PendingChoice` opened when it resolves. So `legal_now` plays each Item and Supporter on a `src.ai.core.fork.fork` copy, and lists a play that opens a target choice for the seat once per option. `apply_now` copies the Codex referee's dispatch (`scripts/play/pokemon_codex_match.py:270-330`, not imported), then answers the card's choice with `game.submit_choice`. This matches the core's `Action`: "complete: no later prompt follows it". Neither seat is a bot seat, so the card's choice stays open for that answer.

## Commits

1. `bc50513c6b56af85b4c64d536e8526f79ea00135` test(pokemon): add the Pokémon puzzle file, its loader and its checks
2. `f1831b573e19f7e39426af91e9199a4e43d50f18` test(pokemon): list only promotions at a choice, and check card counts before the prelude only
3. This report.

## Files changed (added / removed)

| File | + | − |
|---|---|---|
| `tests/ai/pokemon/__init__.py` | 0 | 0 |
| `tests/ai/pokemon/puzzle_setup.py` | 616 | 0 |
| `tests/ai/pokemon/puzzles.yaml` | 656 | 0 |
| `tests/ai/pokemon/test_puzzles.py` | 428 | 0 |
| `docs/draft-door/wave-2/reports/PUZ-pkm.md` | this file | 0 |

## Proofs

All runs are from the worktree root with `PYTHONPATH=.`.

**1. The puzzle tests pass, twice, with the same outcomes** (at `f1831b573`). The one xfail names PKM-4.

```
$ python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/pokemon/test_puzzles.py
XFAIL tests/ai/pokemon/test_puzzles.py::test_expected_action_is_legal[pokemon-promote-one-prize] - {'kind': 'promote', 'targets': ['lapras']} needs PKM-4
107 passed, 1 xfailed in 1.61s
(second run: the same XFAIL line, 107 passed, 1 xfailed in 1.72s)
```

**2. The tables below** come from a script over `load_document()`, `build`, `legal_now` and `matches` (`hd/w2/PUZ-pkm/tables.py` in the run's scratch folder). They were not typed by hand.

**3. Nothing outside the unit's folder changed.**

```
$ git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini
(no output)
```

**4. suite_diff.**

The whole suite ran once at `f1831b573e19f7e39426af91e9199a4e43d50f18` (`after.head`), with the coordinator's `run_suite.py` and `suite_diff.py` and the base files made at `8ced7db79`.

```
$ python3 .../base2/run_suite.py <worktree> .../w2/PUZ-pkm after
pytest exit 1
direct files 17
(after.pytest.log: 253 failed, 12814 passed, 205 skipped, 150 xfailed in 186.89s;
 base.pytest.log:  253 failed, 12707 passed, 205 skipped, 149 xfailed in 183.88s)

$ python3 .../base2/suite_diff.py .../base2/base.xml .../w2/PUZ-pkm/after.xml --direct .../base2/base_direct.txt .../w2/PUZ-pkm/after_direct.txt
NEW      tests.ai.pokemon.test_puzzles::test_a_card_the_deck_does_not_hold_makes_build_raise[graveyard-cards2]: passed
... (108 NEW lines, every one an id in tests.ai.pokemon.test_puzzles: 107 passed, 1 skipped)
13314 base ids, 13422 after, 108 differences

$ diff .../base2/base_direct.txt .../w2/PUZ-pkm/after_direct.txt && echo identical
identical
```

`suite_diff.py` exits 1 because it counts new ids as differences. All 108 differences are new ids under `tests.ai.pokemon`. 107 passed. The one that `suite_diff` reads as `skipped` is `test_expected_action_is_legal[pokemon-promote-one-prize]`, the junit form (`<skipped type="pytest.xfail">`) of the xfail in proof 1. The totals agree: 107 more passed and 1 more xfailed than at the base, and the same 253 failed. No existing id changed outcome, so no id needed a rerun at the base. Every direct-run file exits as it does at the base. The recordings are unchanged: no id of `tests/server/test_client_state_snapshots.py` or `tests/test_depths_event_log_unchanged.py` differs. The full output is in the run's scratch folder, `hd/w2/PUZ-pkm/suite_diff.txt`.

**The free KO, applied on a fork** (PUZ-pkm.md, "Proofs"). `test_the_free_ko_takes_charmeleon_and_a_prize` builds `pokemon-free-ko`, forks the game, finds the one legal action that matches `expect`, applies it with `apply_now` and prints:

```
$ python3 -m pytest -q -p no:cacheprovider -s tests/ai/pokemon/test_puzzles.py -k free_ko_takes
Charmeleon: zone GRAVEYARD, 12 damage counters, 0 Energy attached; Water's Prizes left 4 -> 3
1 passed, 107 deselected in 0.59s
```

Water Gun does 20, doubled to 40 by Weakness. The 8 counters already on the 100-HP Charmeleon become 12, so it is knocked out. Its 3 Fire Energy go to the discard, and Water takes one Prize. The original game is untouched: Charmeleon is still Active with 8 counters.

**The numbers in each `why` were checked on the engine.** A scratch script (`hd/w2/PUZ-pkm/claims.py`) applies each position's line on a fork, and the rival line where the `why` names one. It prints the named card's zone, damage counters and Energy, and the Prizes left per seat. Its output at the head:

```
wave splash: Growlithe: zone=GRAVEYARD damage=8 energy=0 {'p1': 5, 'p2': 6}
splash arch: Arcanine: zone=GRAVEYARD damage=20 energy=0 {'p1': 5, 'p2': 4}
icy wind instead: Arcanine: zone=ACTIVE_SPOT damage=6 energy=3
ember: Squirtle: zone=GRAVEYARD damage=7 energy=0 {'p1': 6, 'p2': 5}
boss+wave splash: Charmander: zone=GRAVEYARD damage=8 energy=0 {'p1': 4, 'p2': 5}
wave splash on Arcanine instead: Arcanine: zone=ACTIVE_SPOT damage=8 energy=2
boss charmeleon instead: Charmeleon: zone=ACTIVE_SPOT damage=8 energy=0
boss+fire fang: Squirtle: zone=GRAVEYARD damage=7 energy=0 {'p1': 5, 'p2': 4}
fire fang on Lapras instead: Lapras: zone=ACTIVE_SPOT damage=6 energy=1
retreat+splash arch: Charmeleon: zone=GRAVEYARD damage=22 energy=0 Riolu: zone=BENCH damage=0 energy=0 {'p1': 5, 'p2': 4}
switch+water gun: Charmeleon: zone=ACTIVE_SPOT damage=7 energy=2 Squirtle: zone=ACTIVE_SPOT damage=0 energy=1
blastoise after attach: Blastoise ex: zone=BENCH damage=0 energy=2 surf payable: True
icy wind on growlithe: Growlithe: zone=ACTIVE_SPOT damage=6 energy=1
potion riolu: Riolu: zone=BENCH damage=0 energy=0 Lapras: zone=ACTIVE_SPOT damage=4 energy=1
rare candy: Blastoise ex: zone=BENCH damage=0 energy=0
promotion prelude: Squirtle: zone=GRAVEYARD damage=14 energy=0 | active now: ['Blastoise ex'] | prizes {'p1': 4, 'p2': 2} | pending None
iono: hands {'p1': 6, 'p2': 1}
surf: Charmeleon: zone=GRAVEYARD damage=15 energy=0 blastoise Blastoise ex: zone=ACTIVE_SPOT damage=6 energy=3
```

The `potion riolu` line heals the Riolu, which is legal and is the play the position avoids. The `rare candy` line shows the labelled Squirtle turned into Blastoise ex. The `promotion prelude` line shows today's engine promoting the damaged Blastoise ex for the person's seat, with no choice pending.

**The checks bite** (check 9, all passing at the head):
- Moving the source card of an expect pattern from the seat's hand, Active Spot or Bench to its discard pile, with its label kept, makes check 6 stop passing. It asserts, or for the `after` position it would xfail. Each unbroken position passes first. This covers 14 patterns in 14 positions. The label is kept so the failure comes from legality, not from a missing name. A pattern that names no card of the setup fails check 6 on its own (`test_a_pattern_naming_no_card_of_the_setup_fails_check_6`).
- Changing one word of any quote fails check 2. So does citing a line outside its section.
- A duplicated id fails check 1. Dropping a `not_positions` reason fails check 3.
- `build` raises on a Fighting Energy in the Water seat's hand, on a fifth Squirtle, on a Charizard ex in the Water discard, and on a Fighting Energy attached to a Water Pokémon.
- A twin whose seat sees one more hand card fails check 8.

Also tested: Switch is listed once per Benched Pokémon and puts the chosen one Active with no choice left open; the prelude moves the dragged-up Charmander Active and Arcanine to the Bench, and a prelude that names an illegal target raises; an action not in the list is refused.

## Position table

| id | class | line | decision | after | guarded | twin | patterns (matched a legal action at head) |
|---|---|---|---|---|---|---|---|
| pokemon-riolu-stranded-switch | blunder | 228 | main | - | - | - | expect `{kind: play_item, source: switch, targets: ['squirtle']}`: yes; avoid `{kind: end_turn}`: yes |
| pokemon-no-retreat-into-dead-attacker | blunder | 232 | main | - | - | - | avoid `{kind: retreat, targets: ['riolu']}`: yes; avoid `{kind: retreat, targets: ['squirtle']}`: yes |
| pokemon-free-ko | blunder | 235 | main | - | - | free-ko | expect `{kind: attack, source: squirtle, modes: [0]}`: yes |
| pokemon-free-ko-other-hand | blunder | 235 | main | - | - | free-ko | expect `{kind: attack, source: squirtle, modes: [0]}`: yes |
| pokemon-power-up-blastoise | blunder | 238 | main | - | - | - | expect `{kind: attach_energy, source: water, targets: ['blastoise']}`: yes |
| pokemon-boss-without-attacker | blunder | 243 | main | - | - | - | avoid `{kind: play_supporter, source: boss}`: yes |
| pokemon-potion-on-riolu | blunder | 245 | main | - | - | - | avoid `{kind: play_item, source: potion, targets: ['riolu']}`: yes |
| pokemon-retreat-riolu-to-lapras | blunder | 247 | main | - | - | - | expect `{kind: retreat, targets: ['lapras']}`: yes |
| pokemon-no-overstack-lapras | blunder | 251 | main | - | - | - | expect `{kind: attach_energy, source: water, targets: ['blastoise']}`: yes; avoid `{kind: attach_energy, targets: ['lapras']}`: yes |
| pokemon-rare-candy-blastoise | play_well | 57 | main | PKM-3 | - | - | expect `{kind: play_item, source: candy}`: yes |
| pokemon-wave-splash-ko | play_well | 58 | main | - | - | - | expect `{kind: attack, source: wartortle, modes: [0]}`: yes |
| pokemon-splash-arch-ko | play_well | 60 | main | - | - | - | expect `{kind: attack, source: lapras, modes: [1]}`: yes |
| pokemon-boss-charmander | play_well | 67 | main | - | - | - | expect `{kind: play_supporter, source: boss, targets: ['charmander']}`: yes |
| pokemon-boss-then-ko | play_well | 67 | main | - | - | - | expect `{kind: attack, source: wartortle, modes: [0]}`: yes |
| pokemon-ember-trade | play_well | 74 | main | - | - | - | expect `{kind: attack, source: charmander, modes: [0]}`: yes |
| pokemon-boss-squirtle | play_well | 77 | main | - | - | - | expect `{kind: play_supporter, source: boss, targets: ['squirtle']}`: yes |
| pokemon-no-research-with-candy | play_well | 85 | main | - | - | - | avoid `{kind: play_supporter, source: research}`: yes |
| pokemon-iono-comeback | play_well | 87 | main | - | - | - | expect `{kind: play_supporter, source: iono}`: yes |
| pokemon-promote-one-prize | play_well | 94 | choice | PKM-4 | - | - | expect `{kind: promote, targets: ['lapras']}`: no |
| pokemon-keep-two-benched | play_well | 96 | main | - | - | - | expect `{kind: play_basic, source: squirtle}`: yes |
| pokemon-never-retreat-blastoise | play_well | 103 | main | - | - | - | avoid `{kind: retreat, source: blastoise}`: yes |
| pokemon-no-energy-on-riolu | play_well | 108 | main | - | - | - | avoid `{kind: attach_energy, targets: ['riolu']}`: yes |

22 positions: 9 blunder, 13 play_well. Patterns are written as YAML; a label names a card of the setup.

## Bullet table

A bullet runs to its last indented line, so the Potion position (line 245) counts under 243.

| play-note line | positions | not_positions reason |
|---|---|---|
| 228 | pokemon-riolu-stranded-switch | - |
| 232 | pokemon-no-retreat-into-dead-attacker | - |
| 235 | pokemon-free-ko, pokemon-free-ko-other-hand | - |
| 238 | pokemon-power-up-blastoise | - |
| 243 | pokemon-boss-without-attacker, pokemon-potion-on-riolu (line 245) | - |
| 247 | pokemon-retreat-riolu-to-lapras | - |
| 251 | pokemon-no-overstack-lapras | - |
| 253 | - | A rules break, not a choice: Twin Cannons keeps the 2 Energy it should discard. PKM-5 makes it discard. |
| 257 | - | A results line: the 6-1 win came from Weakness and Twin Cannons. It names no decision to pose. |

## Substitutions for the cards the brief warned about

- **Pidgey** is used nowhere.
  - Line 232 ("It put Riolu or Pidgey in front"): an Energy-less Squirtle stands in, from the Water deck. `pokemon-no-retreat-into-dead-attacker` avoids a retreat to it and to Riolu, and its `why` says "(for Pidgey)".
  - Line 243 ("drag my Pidgey"): that Pidgey was the person's, and the person played Fire. The brief says to use an Energy-less Basic "of the Water deck". That would be the bot's own card, which Boss's Orders cannot drag. An Energy-less Growlithe from the Fire deck stands in. `pokemon-boss-without-attacker`'s `why` says "(for the note's Pidgey)".
- **Twin Cannons, Burning Dark, Judge**: no position expects or avoids them.
  - In `pokemon-never-retreat-blastoise`, Twin Cannons is legal, but the position only avoids the retreat.
  - In `pokemon-iono-comeback`, Fire's Charizard ex holds Burning Dark's Energy. Iono is right whatever it does.
  - Heat Tackle's recoil and Ember's discard (PKM-5) come after the KO or the hit that decides each position, so they cannot flip an answer.

## Positions the brief proposed that I changed or left out, and why

- **228**: the brief's default expects "`play_item` Switch or `retreat` to Squirtle". The note says the bot attached no Energy to Riolu, and the position has the turn's Energy already attached. Riolu's retreat cost of 1 cannot be paid, so the retreat is not legal. Only the Switch to Squirtle is expected, and `end_turn` is avoided.
- **243 (b), the Potion**: it cites line 245, the bullet's own continuation, where the Potion sentence is. The bullet table counts it under 243.
- **238 / reader 83**: one position covers both. A separate Fire position for line 83 had no single right answer. An Energy that lets the doomed Active attack now (Ember for 30) can beat banking it, because next turn's attachment arrives anyway. In `pokemon-power-up-blastoise`, the doomed Wartortle can neither attack nor retreat with one more Energy, so the Energy belongs on Blastoise ex in every world.
- **67-68 and 77-78**: written as two positions, Water dragging a Charmander and Fire dragging a Squirtle. The brief's "then the KO is the next action" is a third position, `pokemon-boss-then-ko`: the prelude plays Boss's Orders, and the KO is expected.
- **94-95, the promotion**: built through the engine, not posed. The prelude has Arcanine's Heat Tackle knock out the Squirtle, so the decision exists once PKM-4 hands promotion to the seat. Today `PokemonCombatManager._choose_promotion` picks for a non-bot seat by Energy × 10 + HP and promotes the Blastoise ex with 110 HP left. That is the mistake the position names. `legal_now` lists `promote` actions from a target choice left open for a seat whose Active Spot is empty, so the position may xpass when PKM-4 lands. If PKM-4 asks in another form, that unit or PKM-8 adapts `legal_now`.
- **Added**:
  - `pokemon-iono-comeback` (line 87): the brief's list did not name it, and the line poses cleanly with Iono the only card in hand.
  - The twin `pokemon-free-ko-other-hand`: same view, different cards in Fire's hand.
- **Left out**:
  - 56 ("Open with Lapras Active"): the opening Active is a PKM-4 setup choice before turn 1.
  - 63-66 and 72-73: Twin Cannons and Burning Dark (PKM-5).
  - 100 and 102: Judge and Ultra Ball's discards (the brief).
  - 105-107: benching Pidgey (the Pidgeot ex line, PKM-5).
  - 89-91: a guess, with no decision.
  - Nest Ball's target (57): PKM-4 makes the search a choice. Until then the play has no target to expect.

## Choices the brief left open

- The `choice` kind is `promote` (`targets`: the Benched Pokémon). The brief's kind list has none for it.
- `retreat` and `attack` carry the Active Pokémon as `source`, so "never retreat Blastoise ex" is a pattern on `source`.
- Per Pokémon in play, the setup takes `played_this_turn` (sets `turns_in_play` to 0). Otherwise a Pokémon in play has sat a turn (`turns_in_play` 1), which evolution and Rare Candy read.
- For the one `choice` position, `active` is the seat whose turn it is (p2, the attacker), as PUZ-schema's comment says, not the seat to move (the brief's wording). A main position always has both the same.
- `evolved_from_id` is left `None` on a built evolution. The engine sets it to the id of a card it then deletes, and nothing reads it. `grep -rn evolved_from_id src` finds the field's definition (`types.py:1057`) and its two writers (`pokemon_turn.py:432`, `sv_starter.py:415`).

## Breaks met that belong to another unit

- `src.ai.core.fork.state_digest` does not see Pokémon damage counters or attached Energy. Adding 5 counters to a Benched Blastoise ex, or taking an Energy off it, leaves the digest unchanged (measured on `pokemon-power-up-blastoise`). The digest hashes `obj.state.damage`, counters and tapped, and only zone lists, while Pokémon keep `damage_counters` and an `attached_energy` list. PKM-8's fork test and its beam merge should hash them, as SCP-6 does for SCP's state (PLAN §4.8 has the SCP row). The puzzle test's check 5 also compares `seat_view`, which holds both.
- A person's seat never chooses its new Active: the engine promotes the Pokémon with the most Energy × 10 + HP, here a Blastoise ex one hit from giving away the game (PKM-4, PLAN §3.1).
- PKM-5's evolution stacks will change what `evolve_pokemon` leaves on an evolved Pokémon. `_deal_seat` in `puzzle_setup.py` builds an evolution as today's engine leaves it, in one loop. PKM-5 updates that loop with its change.

## Found false at `2ecfae5aa`

- PUZ-pkm.md, "Legal now": `legal_pokemon_actions` gives `play_item` and `play_supporter` no `targets` "where the card has one". Switch, Potion and Boss's Orders open their target as a `PendingChoice` when they resolve (`sv_starter.py:461`, `:599`, `:721`). The loader reads it on a fork.
- PUZ-pkm.md, line 243's row: the Pidgey was the person's Fire card, not a Water card (see Substitutions).
- PUZ-pkm.md, line 228's row: the retreat to Squirtle cannot be paid from Riolu with no Energy (see above).

## Tests deleted

None.

## Outcomes changed

None. The only new ids are the 108 tests under `tests/ai/pokemon/`: 107 pass, and `test_expected_action_is_legal[pokemon-promote-one-prize]` xfails until PKM-4.
