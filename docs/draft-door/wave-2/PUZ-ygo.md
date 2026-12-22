# PUZ-ygo: the Yu-Gi-Oh! puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: YGO-10 (wave 9, the beam planner passes the puzzles) and YGO-11 (wave 10, the bar). Written by an agent that builds neither. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to Yu-Gi-Oh!; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. The Yu-Gi-Oh! bot cast Dark Hole on a board where its own monster was the biggest, paid half its LP for Solemn Judgment with nothing to negate, fired Mirror Force and Magic Cylinder on its own turn at nothing, and Flip Summoned 700- and 300-ATK monsters into attack position at 1400 LP (`yugioh.play.md` lines 253-277). This unit writes those lines, and the reader's note's lines on how the game is won, down as positions before the new bot exists. The bot comes after the response window (YGO-8), so the positions are written for that game.

What a caller has when it is done:

- `tests/ai/yugioh/puzzles.yaml` with at least 14 positions.
- `tests/ai/yugioh/puzzle_setup.py`: `build(position)` gives a real Yu-Gi-Oh! game in the deciding seat's phase, with monsters in position, set cards and LP, from the YAML alone.
- `tests/ai/yugioh/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.7 (Yu-Gi-Oh! row), §1.10, §3.1 (Yu-Gi-Oh! row), §3.6 (one response link, not the full chain), §4.7 Yu-Gi-Oh! rows YGO-2 to YGO-11. The rules change under the puzzles before YGO-10 runs: YGO-2 (wave 2, the unplayed chain and spell managers deleted), YGO-3 (one card per name; the Yugi and Kaiba copy counts; the unsummonable Extra Deck cards removed), YGO-4 (battle, phases and tributes through the pipeline, so battle effects fire), YGO-5 (a targeted card needs a target; set traps activate from the field), YGO-7 (authoritative legal actions), YGO-8 (one response link on attack and summon declarations), YGO-9 (every blank card in the offered decks implemented or cut).
- `docs/draft-door/games/yugioh.play.md` lines 253-277.
- `docs/draft-door/games/yugioh.md` §1 (lines 9-51), §2 (lines 52-150).
- Wave-1 reports: `wave-1/reports/T1c.md` (the Yu-Gi-Oh! gates under pytest), `CORE-1.md` (`fork`, `state_digest`).
- Code: `src/engine/yugioh_legal_actions.py:385` (`legal_yugioh_actions`); `src/engine/yugioh_turn.py` (`YugiohTurnState` `:38-48`; `_execute_action` `:371`; summon and set fields `:483-484`, `:545-546`; `_resolve_attack` `:884`; `_increment_set_turns` `:1128-1140`, the `turns_set` count a set card needs before it can fire); `src/engine/yugioh_types.py:58-68` (`YGOPhase`); `src/engine/game.py:226-259` (`setup_yugioh_player`); `src/engine/mode_adapter.py:672-715` (the slotted zones); `scripts/play/yugioh_codex_match.py:292-345` (how the referee applies each action type); `src/server/routes/match.py:428-470` (the served decks).

## Files you own

- New: `tests/ai/yugioh/__init__.py`, `tests/ai/yugioh/puzzles.yaml`, `tests/ai/yugioh/puzzle_setup.py`, `tests/ai/yugioh/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/yugioh_*.py`, `src/cards/yugioh/**` and `tests/test_yugioh*.py` (YGO-2 edits them this wave), `scripts/play/yugioh_codex_match.py` (read it, never import it: YGO-11 deletes it), the server files, the notes.

## Yu-Gi-Oh! in the schema

**Seats.** `p1` and `p2` are the first and second players added. `players.pX.deck` is a key of the deck table `routes/match.py:441-457` deals from; prefer the four Optimized decks (`goat_control`, `monarch_control`, `chain_burn`, `dragon_beatdown`), which YGO-3 and YGO-9 keep.

**Decisions.** The turn is `main` (Main Phase 1 or 2 and the Battle Phase, by `setup.phase`). An answer to the opponent's attack or summon declaration is `respond` (`after: [YGO-8]`).

**Action kinds** (the `YGO_*` types of `legal_yugioh_actions`): `normal_summon`, `set_monster`, `flip_summon`, `change_position`, `activate_spell`, `activate_trap`, `activate_monster_effect`, `set_spell_trap` (each with `source`, and `targets` where the card has one), `enter_battle`, `declare_attack` (`source`: the attacker; `targets`: the monster, or `[@p2]` for a direct attack), `end_phase`, `end_turn`.

**Setup keys and card fields.** Per seat: `lp`, `hand`, `monsters` and `spells_traps` (lists of up to 5; a slot may be `null`), `field_spell`, `graveyard`, `banished`, `extra_deck`, `library`. A monster: `position` (`face_up_atk`, `face_up_def` or `face_down_def`, written to `obj.state.ygo_position` and `obj.state.face_down` as `yugioh_turn.py:483-484` and `:545-546` do). A set card: `turns_set` (`obj.state.turns_set`, `:1128-1140`; a trap set this turn has 0). `setup.phase` is a `YGOPhase` value (`main1`, `battle_step`, `main2`, ...). Turn flags: `normal_summon_used`, `battle_phase_entered`.

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="yugioh")`, two `add_player`s, `game.setup_yugioh_player(player, [], [])` (`game.py:226-259`; with empty decks it sets LP and the summon flag). The slotted zones (`monster_zone_<pid>`, `spell_trap_zone_<pid>`) hold `None` in empty slots (`mode_adapter.py:693-697`).
2. Each card with `game.create_object(...)` (`game.py:290-341`), then placed in its slot.
3. LP on both `player.lp` and `player.life` (`game.py:234-236`). The turn state on `game.turn_manager.ygo_turn_state` (`yugioh_turn.py:38-48`): phase, `normal_summon_used`, `battle_phase_entered`, `active_player_id`, and the base `turn_state.active_player_id` kept equal to it.

**Legal now** (list): `legal_yugioh_actions(game, pid)` (`yugioh_legal_actions.py:385`), normalized. YGO-7 replaces this list with an authoritative one; it is what the engine offers at the base. `apply_now`: `turn_manager._execute_action(pid, action)` (`yugioh_turn.py:371`) for main-phase actions and the referee's calls for the battle phase (`scripts/play/yugioh_codex_match.py:292-345`). Copy that dispatch; do not import the script.

## Positions

**Rules the positions must hold under.** Today every trap is a slow sorcery (`yugioh.md` lines 75-83) and battle effects do not fire (lines 64-74). YGO-4 and YGO-8 change both before YGO-10. So: the play-note's own-turn trap mistakes stay as `avoid` positions (they are legal today and stay mistakes after; YGO-8 may make them illegal, in which case the bot passes them trivially). Positions on how traps should be used are `respond` positions with `after: [YGO-8]` (lines 144-149). Do not rely on a blank card (Book of Moon, Swords of Revealing Light, Level Limit, Gravity Bind, Messenger of Peace) doing nothing: YGO-9 implements or cuts each. Do not rely on a card-code quirk the note names (Armed Dragon LV5 discarding the first monster in hand, Breaker's unread +300, Man-Eater Bug's first-in-list target).

**The play-note bullets** (`yugioh.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 255 | Game 1, turn 2: summoned Luster Dragon (1900), then cast Dark Hole, killing its own Luster Dragon and the human's 1500 monster | `main`: own Luster Dragon face-up, one enemy 1500 monster, Dark Hole in hand. `avoid` `activate_spell` Dark Hole. Put the position in `main1`, so entering battle is among the legal alternatives |
| 258 | Turn 4: activated Bottomless Trap Hole and Mirror Force on its own turn; the human's only monster was face-down, so both hit nothing | `main`: both set with `turns_set` ≥ 1, the enemy's only monster face-down. `avoid` `activate_trap` on either |
| 261 | Turn 8: paid half its LP (3850) for Solemn Judgment with nothing to negate | `main`: Solemn Judgment set, nothing being summoned or cast. `avoid` `activate_trap` Solemn Judgment |
| 263 | Turn 20: activated Sakuretsu Armor on its own turn | `main`: Sakuretsu set, no attack declared. `avoid` it |
| 265 | Game 2, turn 8: activated Magic Cylinder on its own turn, and nothing happened | `main`: Magic Cylinder set, no attack declared. `avoid` it |
| 267 | Game 2, turns 16-20: Flip Summoned Stealth Bird (700 ATK) and two Marshmallons (300 ATK) into attack position at 1400 and 700 LP against a face-up 1000-ATK Sangan | `main`: those face-down in DEF, the enemy Sangan face-up in ATK, LP 1400. `avoid` `flip_summon` of each |
| 271 | Match 4, Easy, turn 2: cast Cost Down with nothing in hand to discount | `main`: Cost Down and no monster of Level 5 or more in hand. `avoid` `activate_spell` Cost Down. Use a served deck that holds it |
| 273 | Unfair: the bot Tribute Summons and the human cannot; its traps fire on its own turn as removal; Mirror Force kills without an attack | `not_positions`: rules the human meets (YGO-5, YGO-6, YGO-8), not bot choices |

**From `yugioh.md` §2** (`play_well`, cite the line):

- 70-72 and 140: attacking a face-down monster risks its hidden DEF: never attack a face-down 2000-DEF wall (Giant Soldier of Stone, Gravekeeper's Spy) with a 1900. The seat sees only a face-down card, so make it fair: the opponent's deck list holds several 2000-DEF walls and few weaker set monsters, and `why` says the attack is a bad bet, not a sure loss.
- 101: use Raigeki or Dark Hole before attacking, so the attackers go direct: `expect` the sweeper first in `main1`.
- 108-110 (Monarch Control): Tribute Zaborg to destroy the enemy's best monster. `after: [YGO-4]` if a Tribute Summon is not listed today.
- 110-111: Tribute Mobius only when the opponent has set cards: `avoid` Mobius into an empty enemy backrow (also line 139).
- 120-121 and 136: hold sweepers until the opponent has two monsters or one you cannot beat: one small enemy monster and Raigeki in hand, a monster that beats it: `avoid` Raigeki.
- 126-127 (Chain Burn): Just Desserts at 3 or more enemy monsters; Secret Barrel when they hold 7 or more cards.
- 130-132: Ring of Destruction as the finisher when the opponent's LP is at or below the target's ATK and yours is above it: `expect` it.
- 135: never summon a 1400-1600 monster face-up into a bigger one: `avoid` `normal_summon` face-up, `expect` `set_monster`.
- 141-142: keep at most 6 cards at the End Phase; with 7 in hand and a playable card, `avoid` `end_turn`.
- 144-149 (after YGO-8): attacking into two set cards, lead with the weakest attacker (`main`, `after: [YGO-8]`); MST or Heavy Storm in Main 1 before attacking (`after: [YGO-8]`); a `respond` with Mirror Force on the opponent's attack declaration against two or more face-up attackers (`after: [YGO-8]`).

Target: at least 14 positions.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `yugioh`. The `respond` positions xfail until YGO-8; list them.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/yugioh/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and which deck each play-note card came from (Cost Down, Stealth Bird, Marshmallon, Solemn Judgment).
