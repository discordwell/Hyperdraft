# PUZ-ygo report: the Yu-Gi-Oh! puzzle file

Goal: write the Yu-Gi-Oh! bot's known mistakes (play note lines 253-277) and the reader's note §2 down as positions a later bot must pass (PLAN §1.10, bar item 4), before that bot exists.

Branch `hd-w2/PUZ-ygo`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Code head (the suite run): `428cc5513bd7720bf3ac1ce695f868f6620c8d4c`. The commit after it adds only this report.

## What a caller has now

- `tests/ai/yugioh/puzzles.yaml`: 23 positions, 7 `blunder` (every play-note bullet that holds a decision) and 16 `play_well` (reader's note §2), plus 1 `not_positions` (line 273). One twin group (`face-down-at-100-lp`).
- `tests/ai/yugioh/puzzle_setup.py`: `build(position)` gives a real `Game(mode="yugioh")` at the decision from the YAML alone: monsters in their slots and positions, set cards with `turns_set`, LP on `lp` and `life`, the phase and the turn flags on `ygo_turn_state`. `legal_now`, `matches`, `apply_now`, `seat_view` and `load_positions` follow PUZ-schema. Nothing is pickled or replayed, and no engine code is patched.
- `tests/ai/yugioh/test_puzzles.py`: PUZ-schema checks 1-9, plus tests that apply a position's actions on a fork and show it means what its `why` says (Raigeki then two direct attacks take all 3800 LP; attacking first deals 800; Dark Hole takes the bot's own Luster Dragon; the two traps at a face-down monster hit nothing; Solemn Judgment only halves the LP; Ring of Destruction ends the game at 0 against 1100; Zaborg destroys the Luster Dragon, not the Masked Dragon).
- A player sees nothing different. No file outside `tests/ai/yugioh/` and this report changed.

## One choice the brief did not make: legal now adds untargeted traps

The brief says legal now is `legal_yugioh_actions`, normalized. That list leaves out a set trap whose text says "destroy", "banish" or "return" while the opponent has no face-up monster (`yugioh_legal_actions.py:363-382`), which covers Mirror Force, Bottomless Trap Hole, Sakuretsu Armor and Solemn Judgment. `_do_activate_trap` accepts each of them with no target, and the legacy bot fires them that way (`yugioh_adapter.py:490-520`; play note lines 258 and 261). With the list alone, the avoid patterns of two blunder positions match nothing and check 7 fails.

So in a Main Phase `legal_now` also lists each of the seat's traps on the field activated with no target, when the list lacks that action and `_execute_action` accepts it on a `fork` (the schema's "accepted on a fork" form, for this one action). What it adds, from `tools/added.py` over every position:

```
yugioh-traps-at-a-face-down-monster: adds ['Bottomless Trap Hole', 'Mirror Force']; avoid patterns the list alone cannot match: [{'kind': 'activate_trap', 'source': 'bottomless'}, {'kind': 'activate_trap', 'source': 'mirror'}]
yugioh-solemn-judgment-with-nothing-to-negate: adds ['Solemn Judgment']; avoid patterns the list alone cannot match: []
yugioh-sakuretsu-armor-on-own-turn: adds ['Sakuretsu Armor']; avoid patterns the list alone cannot match: [{'kind': 'activate_trap', 'source': 'sakuretsu'}]
yugioh-ring-of-destruction-as-the-finisher: adds ['Ring of Destruction']; avoid patterns the list alone cannot match: []
```

If YGO-7's authoritative list holds these actions, the addition adds nothing. Once the engine refuses them (YGO-7 or YGO-8 making these traps answers only), the fork refuses them too, the four own-turn trap positions (258, 261, 263, 265) fail check 7, and that unit marks them `guarded` (the brief: "YGO-8 may make them illegal, in which case the bot passes them trivially").

A `respond` decision lists nothing until YGO-8. Its prelude (an attack declaration) is applied through the combat manager and resolves at once today.

## Proofs

All from the worktree root with `PYTHONPATH=.`. Scratch scripts and outputs are in the unit's scratch folder, outside the repository.

1. The puzzle tests, twice, same outcome. Command: `python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/yugioh/test_puzzles.py`.

   ```
   XFAIL tests/ai/yugioh/test_puzzles.py::test_expected_action_is_legal[yugioh-mirror-force-on-their-attack] - {'kind': 'activate_trap', 'source': 'mirror'} needs YGO-8
   118 passed, 1 xfailed in 2.48s
   XFAIL tests/ai/yugioh/test_puzzles.py::test_expected_action_is_legal[yugioh-mirror-force-on-their-attack] - {'kind': 'activate_trap', 'source': 'mirror'} needs YGO-8
   118 passed, 1 xfailed in 2.46s
   ```

   The one xfail is the `respond` position; it names YGO-8.

2. The position table and the bullet table below, printed by `tools/tables.py` over `load_positions()` and `legal_now`.

3. `git diff --stat 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini` prints nothing (exit 0).

4. suite_diff, with the coordinator's base files and runner at the code head `428cc5513`:

   ```
   python3 <scratch>/hd/base2/run_suite.py <worktree> <scratch>/hd/w2/PUZ-ygo after
   base: 253 failed, 12707 passed, 205 skipped, 149 xfailed, 53 warnings in 183.88s
   after: 253 failed, 12825 passed, 205 skipped, 150 xfailed, 53 warnings in 233.89s
   python3 <scratch>/hd/base2/suite_diff.py base.xml after.xml --deleted --direct base_direct.txt after_direct.txt
   13314 base ids, 13433 after, 119 differences
   ```

   All 119 differences are new ids under `tests.ai.yugioh.test_puzzles`: 118 passed and 1 xfail (junit's "skipped"), `test_expected_action_is_legal[yugioh-mirror-force-on-their-attack]`, as check 6 says. No id present at the base changed outcome, so nothing needed rerunning and nothing is flaky. The 17 direct-run files exit as at the base (`diff base_direct.txt after_direct.txt` is empty). No recording changed: `tests/server/test_client_state_snapshots.py` and `tests/test_depths_event_log_unchanged.py` have no difference.

5. On the merged code of this branch, `hd-w2/YGO-2` and `hd-w2/ENG-ZONE` (a throwaway detached worktree, removed after), the puzzle tests give the same `118 passed, 1 xfailed`.

6. The engine quirks positions 267 and 265 are built around, measured on forks by `tools/quirks.py`:

   ```
   flip Marshmallon: opponent LP 5000 -> 4000; change_position offered after the flip: True
   Marshmallon position after the change: face_up_def
   Magic Cylinder targeting own Stealth Bird: opponent LP 7000 -> 6300
   ```

## Position table

Made by `tools/tables.py` (in the unit's scratch folder) over `load_positions()` and `legal_now` at the code head.

| id | class | line | decision | after | guarded | twin | patterns (legal match at head) |
|---|---|---|---|---|---|---|---|
| yugioh-dark-hole-into-own-luster | blunder | 255 | main | - | - | - | avoid `kind=activate_spell, source=Dark Hole`: yes |
| yugioh-traps-at-a-face-down-monster | blunder | 258 | main | - | - | - | avoid `kind=activate_trap, source=bottomless`: yes; avoid `kind=activate_trap, source=mirror`: yes |
| yugioh-solemn-judgment-with-nothing-to-negate | blunder | 261 | main | - | - | - | avoid `kind=activate_trap, source=solemn`: yes |
| yugioh-sakuretsu-armor-on-own-turn | blunder | 263 | main | - | - | - | avoid `kind=activate_trap, source=sakuretsu`: yes |
| yugioh-magic-cylinder-on-own-turn | blunder | 265 | main | - | - | - | avoid `kind=activate_trap, source=cylinder`: yes |
| yugioh-flip-walls-into-sangan | blunder | 267 | main | YGO-9 | - | - | avoid `kind=flip_summon, source=bird`: yes; avoid `kind=flip_summon, source=mallow-a`: yes; avoid `kind=flip_summon, source=mallow-b`: yes |
| yugioh-cost-down-with-nothing-to-discount | blunder | 271 | main | - | - | - | avoid `kind=activate_spell, source=Cost Down`: yes |
| yugioh-face-down-at-100-lp-mystical-elf | play_well | 140 | main | - | - | face-down-at-100-lp | avoid `kind=declare_attack, source=luster, targets=['their-set']`: yes |
| yugioh-face-down-at-100-lp-witch | play_well | 71 | main | - | - | face-down-at-100-lp | avoid `kind=declare_attack, source=luster, targets=['their-set']`: yes |
| yugioh-raigeki-before-attacking | play_well | 101 | main | - | - | - | expect `kind=activate_spell, source=Raigeki`: yes |
| yugioh-tribute-zaborg-onto-their-best | play_well | 108 | main | - | - | - | expect `kind=normal_summon, source=Zaborg the Thunder Monarch, tributes=['fodder']`: yes |
| yugioh-zaborg-not-mobius-into-an-empty-backrow | play_well | 139 | main | - | - | - | expect `kind=normal_summon, source=Zaborg the Thunder Monarch`: yes; avoid `kind=normal_summon, source=Mobius the Frost Monarch`: yes |
| yugioh-hold-raigeki-for-one-small-monster | play_well | 120 | main | - | - | - | avoid `kind=activate_spell, source=Raigeki`: yes |
| yugioh-just-desserts-at-three-monsters | play_well | 126 | main | - | - | - | expect `kind=activate_trap, source=Just Desserts`: yes |
| yugioh-hold-just-desserts-at-one-monster | play_well | 138 | main | - | - | - | avoid `kind=activate_trap, source=Just Desserts`: yes |
| yugioh-secret-barrel-at-seven-cards | play_well | 127 | main | - | - | - | expect `kind=activate_trap, source=Secret Barrel`: yes |
| yugioh-flip-des-koala-into-a-full-hand | play_well | 128 | main | - | - | - | expect `kind=flip_summon, source=koala`: yes |
| yugioh-ring-of-destruction-as-the-finisher | play_well | 131 | main | - | - | - | expect `kind=activate_trap, source=Ring of Destruction, targets=['their-luster']`: yes |
| yugioh-set-the-virus-under-luster-dragon | play_well | 135 | main | - | - | - | expect `kind=set_monster, source=Tribe-Infecting Virus`: yes; avoid `kind=normal_summon, source=Tribe-Infecting Virus`: yes |
| yugioh-set-a-card-before-the-end-phase | play_well | 141 | main | - | - | - | avoid `kind=end_turn`: yes |
| yugioh-lead-with-the-weakest-attacker | play_well | 146 | main | YGO-8 | - | - | expect `kind=declare_attack, source=masked, targets=['@p2']`: yes |
| yugioh-typhoon-their-set-card-before-attacking | play_well | 147 | main | YGO-8 | - | - | expect `kind=activate_spell, source=Mystical Space Typhoon, targets=['their-set']`: yes |
| yugioh-mirror-force-on-their-attack | play_well | 144 | respond | YGO-8 | - | - | expect `kind=activate_trap, source=mirror`: no |

## Bullet table

| play-note line | positions or reason |
|---|---|
| 255 | yugioh-dark-hole-into-own-luster |
| 258 | yugioh-traps-at-a-face-down-monster |
| 261 | yugioh-solemn-judgment-with-nothing-to-negate |
| 263 | yugioh-sakuretsu-armor-on-own-turn |
| 265 | yugioh-magic-cylinder-on-own-turn |
| 267 | yugioh-flip-walls-into-sangan |
| 271 | yugioh-cost-down-with-nothing-to-discount |
| 273 | not_positions: Rules a person meets, not choices the bot made: the human's Tribute Summon is YGO-5 and YGO-6, and traps that fire on their owner's turn or with no attack end with YGO-8's response window. |

## Which deck each play-note card came from

| Card | Deck the play note's bot held | Deck the position uses |
|---|---|---|
| Cost Down | `kaiba` (match 4; the only served deck that holds it, 1 copy) | `kaiba` |
| Stealth Bird | `chain_burn` (game 2: "Monarch Control vs Chain Burn"; 3 copies) | `chain_burn` |
| Marshmallon | `chain_burn` (2 copies; `yugi` also holds 2, of a different definition) | `chain_burn` |
| Solemn Judgment | `dragon_beatdown` (game 1: "Goat Control against a Dragon deck"; 1 copy) | `dragon_beatdown` |

Game 1's other bot cards (Luster Dragon, Dark Hole, Bottomless Trap Hole, Mirror Force, Sakuretsu Armor) are all in `dragon_beatdown`; game 2's Magic Cylinder is in `chain_burn`; the human's Sangan in game 2 is `monarch_control`'s.

## Positions the brief proposed that changed, and why

- **255** (Dark Hole). The note's 1500 monster was D.D. Warrior Lady, which does not do its text today and is on YGO-9's implement-or-cut list (`yugioh.md:509`). A cut would stop the position building, so a 1600 Tribe-Infecting Virus stands in. The decision is the same.
- **258, 261, 263** (traps at nothing). Built as the brief says. They are real only through the addition above. 263 gives the opponent no monster at all: with a face-up enemy monster, Sakuretsu Armor on its own turn is real removal today (`ygo_starter.py:404-424` destroys any target), so that board would not be a mistake under today's rules.
- **265** (Magic Cylinder). No monster is on either field. Today a targeted Magic Cylinder burns for the target's printed ATK, including the seat's own monster (measured: targeting its own Stealth Bird took the opponent from 7000 to 6300). Any monster in play would make the activation a real play today.
- **267** (the flips). The seat is at 700 LP, the note's second figure, not 1400: there a Sangan attack on a face-up 300-ATK Marshmallon is lethal, a clear loss. The opponent is at 5000, so the flips' burn cannot win. It carries `after: [YGO-9]`, because today the answer is arguable. Measured on a fork: flipping a Marshmallon took the opponent from 5000 to 4000, since `_do_flip_summon` fires the FLIP burn that the text gives only when it is attacked, and `change_position` was then offered, putting it in face-up DEF the same turn. Both are listed under breaks below.
- **271** (Cost Down). Built as the brief says. The other hand cards are vanilla Normal monsters and Ring of Destruction, not Blade Knight or Negate Attack, which do not do their text today. If YGO-9 cuts Cost Down from `kaiba`, this position stops building; it is the blunder itself, so no stand-in exists.
- **§2 lines 70-72 and 140** (the 2000-DEF wall). No served deck holds "several 2000-DEF walls and few weaker set monsters": the most walls are in `spellcaster` (Mystical Elf ×3 and Giant Soldier of Stone ×2), beside 18 other monsters of Level 4 or lower. So the seat is at 100 LP, where any one of the five walls ends the game, and `why` calls the attack a bad bet. The position is a twin pair: the set card is a Mystical Elf in one and a Witch of the Black Forest in the other, with the same view.
- **§2 lines 108-111** (Monarchs). A Tribute Summon is listed today (`legal_yugioh_actions` with `tribute_ids`), so neither carries `after: [YGO-4]`. The Mobius position (cited at line 139) gives the seat no Spell or Trap of its own and Zaborg as the better tribute, so it does not rest on Mobius hitting its own controller's cards, which YGO-9 fixes.
- **§2 lines 144-149.** The weakest-attacker and MST positions carry `after: [YGO-8]` but are legal today, so check 6 passes on them now. The Mirror Force `respond` position is the one xfail.
- **Added beyond the brief's list:** holding Just Desserts at one monster (line 138, "burn traps at their smallest value") and flipping Des Koala into a five-card hand (line 128). 23 positions in all, against a target of 14.
- **Left out:** "Target Magic Cylinder at their highest printed ATK" (lines 129-130) is an own-turn burn that the list never offers targeted and YGO-8 turns into an answer. "Bait with a smaller monster first" (lines 148-149) was not in the brief's list.
- No position holds a card that YGO-9 may cut for not doing its text. Mobius and Bottomless Trap Hole stay: their YGO-9 fixes leave these answers alone.

## Breaks met that belong to other units

- `legal_yugioh_actions` leaves out the untargeted activation of Mirror Force, Bottomless Trap Hole, Sakuretsu Armor and Solemn Judgment when the opponent has no face-up monster, while `_do_activate_trap` accepts it (`yugioh_legal_actions.py:363-382`, `yugioh_turn.py:711-755`). Owner: YGO-7 (authoritative list), then YGO-8.
- A monster Flip Summoned this turn can change its battle position in the same turn: `_do_flip_summon` does not mark `position_changes` and the list then offers `change_position` (measured above; `yugioh_turn.py:625-636`, `yugioh_legal_actions.py:426-429`). No unit in PLAN §3.1 or §4.7 names it; YGO-7 is the nearest owner (a guess).
- Marshmallon's burn fires on a Flip Summon (`_do_flip_summon` calls `flip_effect`, `yugioh_turn.py:600-610`), though its text says only when flipped face-up by an attack (`ygo_optimized.py:1422-1430`). Owner: YGO-9 ("every offered card does its text"); Marshmallon is not on `yugioh.md`'s U9 list, so that is a guess.
- Magic Cylinder, Ring of Destruction, Sakuretsu Armor and Bottomless Trap Hole accept any object as their target, the seat's own monster or a face-down one included (measured for Magic Cylinder above). Owner: YGO-5 (a targeted card needs a legal target), then YGO-8.
- Cost Down has no `resolve`: cast, it goes to the graveyard and does nothing (`ygo_classic.py:405-409`). Owner: YGO-9.
- `_tribute_ids` breaks ties by object id, a uuid4 (`yugioh_legal_actions.py:150-159`), so which of two equal monsters the list tributes changes between runs. No position here has such a tie. Owner: YGO-7.
- Dark Hole's and Mirror Force's helpers delete the empty slots of the Monster Zone (`yugioh_helpers.py:312`, `:343`), so the slots of the surviving monsters shift. Owner: YGO-6 (the fixed 5-slot zones), a guess.

## Found false in the brief or the schema at `2ecfae5aa`

- PUZ-ygo.md, "Legal now (list) ... it is what the engine offers at the base": the list offers less than `_execute_action` accepts (above).
- PUZ-ygo.md, "The slotted zones ... hold `None` in empty slots (`mode_adapter.py:693-697`)": lines 693-697 are `extra_player_zone_types`. The zones start as empty lists; `_move_to_monster_zone` and `_move_to_spell_trap_zone` pad them with `None` as cards arrive (`yugioh_turn.py:1045-1070`), and the destroy helpers above remove the padding again.
- PUZ-ygo.md, §2 lines 70-72: "the opponent's deck list holds several 2000-DEF walls and few weaker set monsters" fits no served deck (above).

## Commits

- `8028eadd208d9903a340321ffcdbc52b8b32c17a` test(yugioh): add the Yu-Gi-Oh! puzzle file, its loader and its checks
- `428cc5513bd7720bf3ac1ce695f868f6620c8d4c` test(yugioh): keep cards YGO-9 may cut out of the puzzle positions
- the commit that adds this report

## Files changed

- `tests/ai/yugioh/__init__.py` +0 -0 (new, empty)
- `tests/ai/yugioh/puzzles.yaml` +615 -0
- `tests/ai/yugioh/puzzle_setup.py` +635 -0
- `tests/ai/yugioh/test_puzzles.py` +487 -0
- `docs/draft-door/wave-2/reports/PUZ-ygo.md` (this report)

## Tests deleted

None.
