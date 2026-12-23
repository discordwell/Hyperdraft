# PUZ-dep: the Depths puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later unit that needs it: DEP-10 (wave 6, the planner bot and the bar). Written by an agent that builds none of the Depths bot units. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to Depths; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. The Hard Depths bot played no card in 26 turns with 10 Torpedo and 10 Sonar banked, and lost by drawing from an empty library; the Medium bot, by contrast, sank every Vessel the human deployed and put the rest of its damage into the Flagship (`depths.play.md` lines 178-186). The reader's note says how the game is won: kill what they deploy, fire from the target's band, detect only what you will intercept (`depths.md` §2). This unit writes those lines down as positions before the new bot exists.

What a caller has when it is done:

- `tests/ai/depths/puzzles.yaml` with at least 12 positions.
- `tests/ai/depths/puzzle_setup.py`: `build(position)` gives a real Depths game at the deciding seat's decision, Vessels at their bands, charges and the Flagship's hull set, from the YAML alone.
- `tests/ai/depths/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.6, §1.7 (Depths row), §1.10, §3.6 (the Depths design calls: deck-out stays a loss; deploying below the default band costs the dive; the Black Demon and Crush-Depth loops are decided in DEP-6), §4.7 Depths rows DEP-2 to DEP-10. The rules change under the puzzles before DEP-10 runs: DEP-2 (wave 2, one detection table with PERISCOPE costing 1 everywhere; `count_vessels` excludes the Flagship; attack triggers see the whole attack; `game.combat_manager` becomes a `DepthsCombatManager`), DEP-3 (wave 2, oxygen deleted; refusals keep their message; a bot acts in REGROUP), DEP-4 (one charge-gain path; activated abilities work), DEP-5 (the human fights), DEP-6 (dead cards fixed, the Scan rule, deploy depth charged, the surface loops decided), DEP-8 (one legal-actions function).
- `docs/draft-door/games/depths.play.md` lines 178-186, and lines 40-103 for what a player met.
- `docs/draft-door/games/depths.md` §1 (lines 9-21), §2 (lines 22-53), §3 (lines 55-85).
- Wave-1 reports: `wave-1/reports/DEP-1.md` (the Hard tier deleted, Hard maps to the medium logic; the copy failure was the session's future), `CORE-1.md` (`fork`, `state_digest`).
- Code: `src/engine/depths.py` (`DepthBand` `:65`; `DepthsChargeSystem` `:212`, charges on `player.tc` and `player.sc`; `deploy_vessel` `:575`, `dive_vessel` `:621`, `surface_vessel` `:669`, `lay_mine` `:713`, `attach` `:750`, `cast_spell` `:788`, `activate_ability` `:857`; `setup_depths_player` `:918-995`); `src/engine/depths_combat.py` (`AttackerSpec` `:48-61`, `BlockerSpec` `:63-67`, `is_detected` `:109`, `detection_cost` `:143`, `legal_targets_for` `:191`, `can_intercept` `:225`, `DepthsCombatManager()` `:452`, `declare_attackers` `:475`, `_validate_attacker` `:519`, `resolve_detection` `:566`, `declare_interceptors` `:638`); `src/engine/depths_turn.py:375-390` (where sickness clears) and `:739-800` (`execute_action`); `src/server/routes/match.py:733-797` (decks and Flagships).

## Files you own

- New: `tests/ai/depths/__init__.py`, `tests/ai/depths/puzzles.yaml`, `tests/ai/depths/puzzle_setup.py`, `tests/ai/depths/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/depths*.py`, `src/ai/depths_adapter.py`, `src/server/modes/depths_mode.py` and `tests/test_depths_*.py` (DEP-2 and DEP-3 edit them this wave), `src/cards/depths/**`, the event-log fixture, the notes.

## Depths in the schema

**Seats.** `p1` and `p2` are the first and second players added. `players.pX.deck` is a key of `SUBS_STARTER_DECKS` (`src/cards/depths/submarine_fleet/decks.py:252-258`), the decks the server deals (`match.py:733-797`). Do not use `SUBS_wolfpack_lean`: DEP-11 deletes it.

**Decisions.** Deploys, attaches, casts and depth moves are `main`; the attack declaration (attackers, each with its firing band and target) is `attack`; the defender's Sonar spends are `respond`; interceptions are `block`.

**Action kinds** (the server's `DEPTHS_*` types): `deploy_vessel` (`source`; `placement`: a band name), `dive` and `surface_vessel` (`source`), `lay_mine` (`source`; `placement`), `attach` (`source`, `targets`), `cast_spell` (`source`, `targets`, `modes`), `activate_ability` (`source`, `targets`), `declare_attackers` (`attackers`; game keys `fire_from: {attacker: band}` and `attack_targets: {attacker: target}`), `detect` (game key `sonar: {attacker: charges}`), `declare_interceptors` (`blocks`: interceptor → attacker), `end_turn`. Bands are the `DepthBand` names (`depths.py:65`): `SURFACE`, `PERISCOPE`, `MID`, `DEEP`, `CRUSH`. Reference the Flagship as `@p1.flagship` or `@p2.flagship`.

**Setup keys and card fields.** Per seat: `torpedo` and `sonar` (`player.tc`, `player.sc`), `flagship_hull` (damage on the Flagship), `hand`, `library`, `graveyard`, `fleet` (Vessels, mines, Doctrines in play). A Vessel: `band` (`obj.state.depth_band`), `sick` (`obj.state.summoning_sickness`; it clears on its controller's next DIVE, `depths_turn.py:375-390`), `tapped`, `detected`, `damage`, `attached: [<cards>]`. `phase` is the Depths phase name (`depths_turn.py`).

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="depths")`, two players, and `setup_depths_player(game, player, [], flagship_def)` for each (`depths.py:918-995`) with `flagship_def = make_subs_flagship(name)` as `match.py:746-765` does. With an empty deck it makes the Flagship at PERISCOPE, then tries to draw 7 from the empty library (`depths.py:962-966`), which sets `player.has_lost = True` and logs two DRAW events (probe at `2ecfae5aa`: `game.is_game_over()` is then true). Set `has_lost` back to `False` for both seats; the probe found no other flag that records it. Then the library fill of PUZ-schema step 3 gives each seat its library.
2. Each card with `game.create_object(...)` in its zone (`game.py:290-341`), with its band and fields.
3. Charges, hull, the turn, the phase and the active seat.
4. A combat position's attackers: declared through a `DepthsCombatManager()` the loader makes itself (`depths_combat.py:452`). At the base `game.combat_manager` is MTG's `CombatManager` (DEP-1's find; DEP-2 deletes the failing override this wave, and DEP-4 wires `DepthsCombatManager` in wave 3), so never use `game.combat_manager`.

**Legal now** (accepted on a fork):

- Main actions: the `depths.py` function for the kind (`deploy_vessel`, `dive_vessel`, `surface_vessel`, `lay_mine`, `attach`, `cast_spell`, `activate_ability`; each `(game, player_id, ...)` returning `(ok, reason, events)`), called on a fork with the arguments `DepthsTurnManager.execute_action` builds (`depths_turn.py:739-800`). Legal when `ok`.
- `declare_attackers`: each `AttackerSpec` passes `_validate_attacker(state, spec)` (`depths_combat.py:519`), the target is in `legal_targets_for(vessel, state)` (`:191`).
- `detect`: the Sonar committed covers `detection_cost` (`:143`) and the seat holds it.
- `declare_interceptors`: each pair passes `can_intercept` (`:225`).

`apply_now` is the same call on the real game. DEP-8 adds one legal-actions function; DEP-10 moves `legal_now` onto it.

## Positions

**Rules the positions must hold under.** Avoid the lines DEP-2, DEP-4 and DEP-6 change: Wolfpack declaration order (`depths.md` line 39; DEP-2 makes triggers see the whole attack), the SUBS charge cards (line 44; DEP-4 makes them work), Scan (line 42; DEP-6), "deploy deep for free" (line 30; DEP-6 charges deploy depth) and the Black Demon and Crush-Depth loops (lines 35-36; DEP-6 decides them). Detection costs follow DEP-2's table (PERISCOPE 1); a position whose answer depends on a detection cost uses MID, DEEP or CRUSH, where the two tables agree, or names `after: [DEP-2]`.

**The play-note bullets** (`depths.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 180 | Game 2, Hard Deep Strike, turns 2-52: no card in 26 turns with T 10 and S 10 banked from turn 21; it lost by decking | `main`: 10 Torpedo, 10 Sonar, a hand of affordable Vessels. `avoid` `end_turn`. (DEP-1 deleted the Hard tier; the position judges any bot) |
| 181 | Game 1, Medium Silent Hunter: "I saw nothing stupid"; it sank every Vessel the human deployed within one or two turns and sent the rest at the Flagship | `attack`: the opponent just deployed a Vessel it can sink in one hit (sick, so it cannot intercept), plus an open Flagship. `expect` `declare_attackers` that sends enough power at the new Vessel to sink it, the rest at the Flagship (`depths.md` line 28). A good line the bot must keep: `class: blunder` because of the section it is in |
| 186 | Game 1, turn 2 (guess): the bot's Sonar fell and the human's did not rise, which fits a Sonar Jammer the screen never showed | `not_positions`: a guess about a card's effect, with no decision shown |

Lines 182-185 are sub-bullets of 181.

**From `depths.md` §2** (`play_well`, cite the line):

- 26: spend both pools every turn: with Sonar to spare and a Sonar card or a dive that helps, `avoid` `end_turn` with Sonar unspent.
- 28: a Vessel deployed this turn cannot intercept: attacking it costs nothing. A second sink-it position with different numbers from line 181's.
- 28: deploy bodies whose hull beats the opponent's best power: two Vessels in hand, one whose hull survives their biggest attacker and one 2/1: `expect` the survivor.
- 30: fire from the target's band: an attacker at DEEP attacking the Flagship: `expect` `fire_from` PERISCOPE (the Flagship's band), not DEEP.
- 30: never attack the Flagship from SURFACE with 2-power bodies (they deal 1): dive one first when Sonar allows: `expect` `dive`.
- 32: detect only an attacker you will intercept with a Vessel that survives or trades: `respond` with two attackers and one interceptor that beats only one of them: `expect` Sonar on that one.
- 32: a 0-power wall (Listening Post 0/3, Mine Tender 0/4) blocks any attacker with less power than its hull, as long as you can detect it: `block`, `expect` the wall on that attacker.
- 37: Archive Submersible draws when it damages a Flagship: with an open Flagship, `expect` it in the attack.
- 43: a mine fires only when an opposing Vessel dives or surfaces into its band: with no enemy depth moves likely, `avoid` `lay_mine` over a Vessel play.

Target: at least 12 positions.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `depths`. Also: for each attack position, run `declare_attackers` and `resolve_combat` (`depths_combat.py:839`) on a fork with the expected declaration and print what sank and the Flagship damage.

## What must not change

Every file outside "Files you own". No recording changes, and `tests/test_depths_event_log_unchanged.py` is untouched (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/depths/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and what each attack position's fork run printed.
