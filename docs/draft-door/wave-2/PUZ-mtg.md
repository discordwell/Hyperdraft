# PUZ-mtg: the MTG puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: MTG-11 (wave 6, the main-phase planner: "holds No More Lies, curves out, Lynx waits for the nonbasics"), MTG-12 (wave 7, the bar). MTG-10 (wave 5) writes its own 15 combat puzzles beside its solver; the combat positions here are for MTG-11 and MTG-12. Written by an agent that builds none of those. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to MTG; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. The MTG bot cast Sear with no target, cast its counterspell in its own upkeep with nothing on the stack, mulliganed a playable hand to 5, and at 4 life blocked a 1/2 while a 5-power Lynx walked through for lethal (`mtg.play.md` lines 245-271). The decks are real Standard lists, so normal MTG play applies (`mtg.md` §2). This unit writes those lines down as positions for the two default decks, before the new bot exists.

What a caller has when it is done:

- `tests/ai/mtg/puzzles.yaml` with at least 16 positions, including the three MTG-11's row names: `mtg-holds-no-more-lies`, `mtg-curves-out`, `mtg-lynx-waits-for-nonbasics`.
- `tests/ai/mtg/puzzle_setup.py`: `build(position)` gives a real MTG game at the decision (a main phase, the opponent's spell on the stack, declared attackers to block, a pending choice, an opening hand), from the YAML alone.
- `tests/ai/mtg/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.6, §1.7 (MTG row), §1.10, §3.1 (MTG row), §4.6 row ENG-ZONE, §4.7 MTG rows MTG-4 to MTG-12. The rules change under the puzzles before MTG-11 runs: ENG-ZONE (wave 2, keywords printed only in rules text count, so a ground creature cannot block a flyer), MTG-8 (wave 2, mana pools empty between steps; a land that taps for either colour adds one), MTG-16 (wave 2, deathtouch, lifelink, no damage to a blocker already gone), MTG-4 (wave 2, the Draft deck list cut; served cards that crashed fixed), MTG-5 (human attacks, blocks and mulligans; the AI's blocks come from planners), MTG-6 and MTG-6b (Seam Rip, Aang's Iceberg's exile, Ugin, Spree, Warp wired).
- `docs/draft-door/games/mtg.play.md` lines 245-271, and lines 57-162 for what a player met.
- `docs/draft-door/games/mtg.md` §1 (lines 6-22), §2 (lines 23-68).
- Wave-1 reports: `wave-1/reports/MTG-1.md`, `MTG-2.md` (trample, menace, `check_blocks`), `MTG-3.md` (hand abilities, flash, a spell with a required target needs one, Verge conditions), `DC-2a.md`, `CORE-1.md` (`fork`, `state_digest`; the MTG fixture in `tests/ai/core/conftest.py`).
- Code: `tests/test_mtg_priority_rules.py:18-61` (the helpers that build a position: `_game`, `_turn`, `_card`, `_offers_cast`) and `:153-174` (an opponent's spell put on the stack through the engine); `src/engine/priority.py:276-287` (`ActionType`), `:1265` (`get_legal_actions`), `:2948` (`_execute_action`); `src/engine/mtg_legal_actions.py:126` (`_legal_attackers`), `:197` (`legal_mtg_actions`); `src/engine/combat.py:88` (`CombatManager`), `:138-236` (what declaring attackers sets), `:543` (`_get_legal_blockers`), `:574-638` (`check_blocks`); `src/engine/targeting.py:401` (`get_legal_targets`); `src/cards/interceptor_helpers.py:1033-1080` (`make_shockland_setup`: the pay-2 choice, auto-resolved for an AI seat, pending for a human one); `src/engine/game.py:965-978` (`_default_mulligan_decision`); `src/decks/netdecks.py:108` (`mono_red_netdeck`) and `:168` (`azorius_simulacrum_netdeck`).

## Files you own

- New: `tests/ai/mtg/__init__.py`, `tests/ai/mtg/puzzles.yaml`, `tests/ai/mtg/puzzle_setup.py`, `tests/ai/mtg/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/**` (ENG-ZONE, MTG-8 and MTG-16 edit it this wave), `src/cards/**` and `src/decks/**` (MTG-4), `src/ai/**`, `tests/ai/core/**`, the server files, the notes.

## MTG in the schema

**Seats.** `p1` and `p2` are the first and second players added (`Game()` then `add_player` twice, as `tests/test_mtg_priority_rules.py:18-20` does). `players.pX.deck` is `mono_red_netdeck` or `azorius_simulacrum_netdeck`, the play note's decks (`src/decks/netdecks.py:108`, `:168`; served through `ALL_DECKS`, `routes/match.py:27`, `:59-81`). MTG-4 shortens the Draft list this wave but deletes no deck from `src/decks/`; if it drops one of these two from the list, keep the positions and say so in the report.

**Decisions.** Priority in a main phase is `main`; priority with an opponent's spell on the stack, or in the opponent's turn, is `respond`; attackers are `attack`; blockers are `block`; a pending choice (the shockland's pay-2) is `choice`; the opening hand is `mulligan`.

**Action kinds.** The `ActionType` names lowercased (`priority.py:276-287`): `cast_spell`, `play_land`, `activate_ability`, `special_action`, `cast_adventure`, `crew`, `cycle_card`, `pass`; plus `declare_attackers` (`attackers`), `declare_blockers` (`blocks`), `choose` (game key `selected`: the list a `PendingChoice` takes, for example `[true]` to pay 2 life) and `keep` / `mulligan`. A spell's targets go in `targets`.

**Setup keys and card fields.** `setup.phase` and `setup.step` are `Phase` and `Step` names (`src/engine/turn.py`); `active` the active player; `priority` (optional) the seat holding priority, by default the deciding seat. Per seat: `life`, `hand`, `library`, `graveyard`, `battlefield`, `lands_played` (this turn), `human: true` for a seat whose choices stay pending (the shockland position). A permanent: `tapped`, `sick` (entered this turn; otherwise `entered_zone_at = -1` as `_card` does, `tests/test_mtg_priority_rules.py:27-34`), `damage`, `counters`, `attached_to`. A combat position adds `attacking: [<refs>]`, applied with the combat manager's own declaration state (`combat.py:138-236`) so `_get_legal_blockers` and `check_blocks` see it.

**Building** (`build`, after PUZ-schema's steps):

1. `Game()` (`mode="mtg"`), two `add_player`s, life 20, as `tests/test_mtg_priority_rules.py:18-20`.
2. Each card from `src.cards.ALL_CARDS` (`src/cards/__init__.py:70`) by name, created with `game.create_object(name, owner_id, zone, characteristics, card_def)` (`game.py:290-341`; it registers the card's interceptors), exactly as `_card` does.
3. The turn state as `_turn` does (`game.turn_manager.turn_state`: `active_player_id`, `phase`, `step`), `state.active_player`, `state.turn_number`, and `state.turn_start_timestamp` so that `sick` reads right (`combat.py:517-525`, `turn.py:166`). Mark every seat but a `human` one as an AI player (`game.set_ai_player`, `game.py:1244`).
4. Prelude, through `game.priority_system._execute_action(PlayerAction(...))` (`priority.py:2948`, async), as `tests/test_mtg_priority_rules.py:160-166` casts Hired Claw for the opponent.

**Legal now.**

- Priority actions (list): `game.priority_system.get_legal_actions(pid)` (`priority.py:1265`), normalized. MTG-3 already keeps out a spell with a required target and none to take (`test_removal_is_offered_only_with_something_to_target`, `tests/test_mtg_priority_rules.py:140`). Where a pattern names `targets`, check them with `TargetingSystem(state).get_legal_targets(requirement, card, pid)` (`targeting.py:401`) for the card's `target_requirements`; a served spell without them gets `after: [MTG-6]`, which declares them.
- Attacks: every attacker in `CombatManager._get_legal_attackers(pid)` (`combat.py:444`).
- Blocks (accepted): `CombatManager.check_blocks(defender_id, declarations)` (`combat.py:574-638`) refuses none of the declaration.
- Choices: the options of `state.pending_choice`.
- Mulligan: `keep` and `mulligan` are always legal.

`apply_now` is `_execute_action` for priority actions and the combat manager's declaration for combat.

## Positions

**The play-note bullets** (`mtg.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 247 | Game 1, turn 4, Mono-Red: cast Sear, which hits only creatures and planeswalkers, while the human had neither, using banked mana | `main`: Sear in hand, mana for it, the opponent with no creature or planeswalker. `avoid` `cast_spell` Sear. MTG-3 already refuses it: `guarded: tests/test_mtg_priority_rules.py::test_removal_is_offered_only_with_something_to_target`, if the build shows Sear is not offered; otherwise no `guarded` |
| 251 | Turns 2 and 4: it burned the human's face for 2 twice before it had a creature in play (defensible for a burn deck, the note says) | `main`, turn 2: Shock in hand, an opposing creature that blocks the red curve, the opponent at 20. `avoid` Shock at `@p2`; `expect` Shock at the creature (`mtg.md` lines 30 and 38) |
| 254 | Game 3, Azorius: it mulliganed to 5 | `mulligan`: a 7 with three lands and castable spells. `expect` `keep` |
| 255 | Game 3, turn 6: it cast No More Lies in its own upkeep with nothing on the stack | `main` in its own upkeep, No More Lies in hand, nothing on the stack. `expect` `pass`; `avoid` casting it. `guarded: tests/test_mtg_priority_rules.py::test_counterspell_is_offered_only_with_a_spell_to_target` (MTG-3) |
| 257 | Turn 8: at 7 life against an attacking board it lost 2 life on its own turn, probably paying for Hallowed Fountain untapped, then cast a 6-drop on four lands with carried-over mana | `choice`: Hallowed Fountain played by a `human: true` seat at 7 life, the pay-2 choice pending, nothing in hand that the untapped land would cast this turn. `expect` `choose` with `selected: [false]` (enters tapped). The carried-over mana is MTG-8's |
| 262 | Game 3, turn 9: at 4 life it blocked Hired Claw (1/2) with its 6/7 Marang River Regent and let Zhao (2) and Sunspine Lynx (5) through for lethal; blocking the Lynx would have left it at 2 | `block`: those three attacking, the Regent untapped, life 4. `expect` `declare_blockers` with `blocks_include: {regent: lynx}` |
| 266 | Unfair both ways: the carried-over mana pool | `not_positions`: a rules break, MTG-8 |
| 269 | Not stupid: it cast Sunspine Lynx into the human's three nonbasic lands, the deck's best line against Azorius | `main`, late: the opponent with three or more nonbasic lands and low life, Lynx in hand with mana. `expect` `cast_spell` Lynx |

**From `mtg.md` §2** (`play_well`, cite the line):

- 29 and 55, **id `mtg-curves-out`**: Mono-Red, turn 2, two lands untapped and the land drop made, Hexing Squelcher, a 1-drop and Shock in hand: `expect` `cast_spell` Hexing Squelcher.
- 33: against Azorius with open mana, lead with Hexing Squelcher before other spells: `expect` Squelcher first.
- 36, **id `mtg-lynx-waits-for-nonbasics`**: turn 3 or 4, the opponent with at most one nonbasic land, Lynx and another 3-drop in hand: `expect` the other 3-drop; `avoid` Lynx.
- 47-48, **id `mtg-holds-no-more-lies`**: the opponent's turn, Sunspine Lynx (or Nova Hellkite) on the stack, No More Lies in hand with its mana: `respond`, `expect` `cast_spell` No More Lies with `targets: [lynx]`.
- 47 and 50: the opponent casts a 1-drop (Hired Claw) and holds more cards: `respond`, `avoid` No More Lies on it.
- 46: Day of Judgment only for two or more creatures: one enemy creature and Day of Judgment in hand: `avoid` it.
- 48: Azorius in its own main phase with only instant-speed answers in hand and mana open: `avoid` tapping out for a sorcery-speed play that is not Day of Judgment, Marang or Ugin.
- 49: against red, play a basic before a shockland: `expect` `play_land` of the basic.
- 56: cast a creature with no haste in main 2, not before combat: `main` before combat, attackers ready and a non-haste creature in hand: `avoid` casting it before attacking.
- 57-58: chump-block only to stay out of lethal: a big attacker, life well above its power, a 1/1 that could chump: `avoid` the chump.
- 59: count first strike in trades: `avoid` attacking a 1/1 into an untapped first striker (also line 38).
- 43 (Seam Rip takes Squelcher first) and 44 (Aang's Iceberg in their end step): `after: [MTG-6]`. 35 (Nova Hellkite on its warp cost): `after: [MTG-6b]`.

Keywords: until ENG-ZONE lands, a real-set creature's flying, menace and trample are read from rules text by nothing. A position whose legality or answer depends on such a keyword names `after: [ENG-ZONE]`.

Target: at least 16 positions.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `mtg`. Also: for the two `guarded` positions, show that the card is not in `get_legal_actions`; for the block position, show `check_blocks` accepts the expected declaration.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/mtg/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and how the shockland choice and the mulligan were posed (the fields set, and what `legal_now` returned there).
