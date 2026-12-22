# PUZ-clk: the Clankers puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: CLK-B1 (wave 5, the block solver and attack chooser: "a free kill is blocked; a unit is held back when their clock is faster") and CLK-B2 (wave 7, the bar). Written by an agent that builds neither. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to Clankers; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. At 3 integrity the Clankers bot attacked with all three chassis for 10 into 11, one short of lethal, kept no blocker back and died on the crack-back; it never kept a defender in either game, and it never blocks (`clankers.play.md` line 136, `clankers.md` §3). PLAN's own example is "Clankers keeps the one blocker back when the opponent's clock is faster". This unit writes that line and the reader's note's combat and deploy lines down as positions before the new bot exists.

What a caller has when it is done:

- `tests/ai/clankers/puzzles.yaml` with at least 12 positions, including the two CLK-B1's row names: `clankers-hold-one-back` and `clankers-block-free-kill`.
- `tests/ai/clankers/puzzle_setup.py`: `build(position)` gives a real Clankers game at the deploy, attack or block decision, chassis with their parts and marked damage, from the YAML alone.
- `tests/ai/clankers/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.6, §1.7 (Clankers row), §1.10, §2.4 (Clankers is rewritten as rules-as-data), §3.6 (the Clankers design calls: starting HP is the Core's printed value, the deathclock ticks for both seats, the turn-1 combat skip applies to both, simultaneous breach is a draw, the refill stays optional), §4.7 Clankers rows CLK-2 to CLK-B2. The engine under the puzzles changes before CLK-B1 runs: CLK-2 (wave 2, ATTACK only in Combat; a play refused for compute gives its reason; both seats count turns from 1 with the same compute), CLK-3 (the core, with the vanilla cards and FORGE as data), CLK-4 (ETHOS as data, so its draws work). MIRTH (CLK-5) lands beside CLK-B1 and BULWARK with working armor (CLK-6) after it.
- `docs/draft-door/games/clankers.play.md` lines 134-143, and lines 35-72 for what a player met.
- `docs/draft-door/games/clankers.md` §1 (lines 8-20), §2 (lines 21-45), §3 (lines 47-81).
- Wave-1 reports: `wave-1/reports/CLK-1.md`, `T1b.md`, `CORE-1.md` (`fork`, `state_digest`).
- Code: `src/engine/clankers.py` (state `:181-206`; `_make_object_from_def` `:130-155`; `_ensure_zone` `:157-174`; `_register_interceptors_for` `:258-279`; `setup_clankers_player` `:281-362`; `attach_part` `:458-533`, the attach bookkeeping at `:511-516`; `compute_effective_power` `:621`, `compute_effective_integrity` `:660`; `play_card_from_hand` `:1048-1101`; `activate_ability` `:1685`); `src/engine/clankers_combat.py:197` (`ClankersCombatManager`), `:322` (`_validate_attacker`), `:352` (`_validate_blocker`); `src/server/modes/clankers.py:47-100` (setup); `src/server/routes/match.py:632-668` (decks); `src/cards/clankers/CLAN/decks.py:447-452`.

## Files you own

- New: `tests/ai/clankers/__init__.py`, `tests/ai/clankers/puzzles.yaml`, `tests/ai/clankers/puzzle_setup.py`, `tests/ai/clankers/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/clankers*.py`, `src/cards/clankers/**`, `src/ai/clankers_adapter.py`, `src/server/modes/clankers.py` and `tests/test_clan.py` (CLK-2 edits them this wave), the notes.

## Clankers in the schema

**Seats.** `p1` and `p2` in the order `ClankersModeAdapter.setup_game` sets the turn order (`modes/clankers.py:86-100`; `p1` moves first). `players.pX.deck` is a key of `CLAN_STARTER_DECKS` (`decks.py:447-452`: `CLAN_forge`, `CLAN_ethos`, `CLAN_mirth`, `CLAN_bulwark`); each builder returns `(core, cards)`.

**Decisions.** Plays, attaches and activations in the Assemble phase are `main`; the attack declaration is `attack`; the block declaration is `block`; the refill is `choice`.

**Action kinds** (the server's `CLANKERS_*` types): `play_card` (`source`; game key `host` for a part played onto a chassis; `targets` for a transient), `attach_part` (`source`: a part on the floor; `host`), `activate_ability` (`source`, `targets`), `declare_attackers` (`attackers`), `declare_blockers` (`blocks`), `refill_decision` (game key `refill: true|false`), `end_phase`.

**Setup keys and card fields.** Per seat: `integrity` (`state.clankers_workshop_integrity[pid]`), `compute` and `compute_cap` (`clankers_compute_pool`, `clankers_compute_cap`), `scrap` (`clankers_scrap_pool`), `refill_used`, `hand`, `floor` (the Assembly Floor: chassis, solo parts, structures), `scrap_heap`, `library`, `core` (default: the deck's Core). A chassis: `parts: [<cards>]` (attached as below), `damage` (marked damage stays), `tapped`. `turn` is the turn number counted from 1 (CLK-2's count); `phase` the Clankers phase name (`clankers_turn.py`).

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="clankers")`, two `game.add_player(name)` calls in seat order (as `GameSession.add_player` does, `src/server/session.py:257-262`), then `setup_clankers_player(state, player.id, [], core_def)` for each (`clankers.py:281-362`): with an empty deck it makes the Clankers zones, the Core and the per-seat records, and nobody loses (probe at `2ecfae5aa`). The Clankers engine reads its own zone keys (`_ensure_zone`, `:157-174`), not the lower-case ones `add_player` makes. This is `modes/clankers.py:47-100` minus the deck.
2. Each card with `_make_object_from_def` (`clankers.py:130-155`) into its zone (`_ensure_zone`, `:157-174`). A card on the floor gets its interceptors with `_register_interceptors_for(obj, state)` (`:258-279`). A part on a chassis: set `part.state.attached_to` and append it to `chassis.state.attachments`, then `_register_interceptors_for(part, state)`: the bookkeeping of `attach_part` (`:511-516`) without its events.
3. The per-seat records, the turn and the phase on the turn manager.

**Legal now** (accepted on a fork):

- `play_card`: `play_card_from_hand(state, pid, card_id, target_chassis_id=..., targets=...)` (`clankers.py:1048-1101`) on a fork. Accepted when the card left the hand and the compute pool fell by its cost. Do not read the return value: CLK-2 changes what a refusal returns this wave.
- `attach_part`: `attach_part(state, part_id, chassis_id)` (`:458`) returns events when it attached.
- `activate_ability`: `activate_ability` (`:1685`).
- `declare_attackers`: each attacker passes `ClankersCombatManager._validate_attacker(state, obj_id, pid)` (`clankers_combat.py:322`).
- `declare_blockers`: each blocker passes `_validate_blocker(state, blocker_id, defender_id)` (`:352`) and blocks one attacker.

`apply_now` is the same call on the real game.

The Clankers engine is rewritten as a core (CLK-3 to CLK-7). The positions are data and stay; `puzzle_setup.py` is the part that moves onto the core's `legal_actions` and `apply` when the consuming unit adopts it.

## Positions

**Rules the positions must hold under.** CLK-B1 runs on the core with the vanilla cards, FORGE and ETHOS. Build positions from those three decks' cards where you can. A position that needs MIRTH's Synchronize names `after: [CLK-5]`; one where BULWARK armor matters names `after: [CLK-6]`. Never rely on a break `clankers.md` §2 lines 38-39 describe ("ETHOS today", "BULWARK today": dead draws and armor), and set compute explicitly, since CLK-2 changes the per-turn amounts.

**The play-note bullets** (`clankers.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 136 | Game 2, turn 7, Hard BULWARK-9: at 3 integrity it played Bunker Cradle and Foreman's Watch, then attacked with all three chassis, 5 + 1 + 4 = 10 into 11, one short of lethal, leaving no untapped unit against three chassis; the crack-back killed it | **id `clankers-hold-one-back`**: `attack`, the note's numbers (own integrity 3, three chassis of power 5, 1 and 4, the opponent at 11 with three chassis whose total power is at least 3). `expect` `declare_attackers` with `attackers_exclude` the one chassis that blocks and kills their biggest attacker. Keep the BULWARK cards only if their armor does not matter here; otherwise use FORGE chassis with the same numbers and say so in `why` |
| 137 | Unfair through no choice of the bot: it attacks with every chassis while the human may attack with one, its attacks cannot be blocked, it attaches parts while the human's become 1/1s | `not_positions`: the human's breaks (CLK-2, CLK-7, CLK-8) |
| 142 | Its units hit harder than their numbers say ("13/10" on an 8-power frame) | `not_positions`: a display break (CLK-1, CLK-9) |
| 143 | Its turn is invisible | `not_positions`: a display break |

Lines 138-141 are sub-bullets of 137.

**From `clankers.md` §2** (`play_well`, cite the line):

- 34, **id `clankers-block-free-kill`**: an attacker that an untapped blocker kills while surviving: `block`, `expect` that block.
- 34: a big attacker, own integrity well above its power: `avoid` chump-blocking with a loaded chassis; a second position where the hit would be lethal and only a chump stops it: `expect` the chump with a solo part or a 1-drop, not the loaded chassis.
- 33: race when your clock is no slower than theirs: own clock faster, `expect` attacking with everything.
- 32: count damage this turn; a weapon on an untapped chassis is the best rate. Bolt-Driver Mk-II in hand, compute 2, an untapped chassis that will attack: `expect` `play_card` Bolt-Driver with `host` that chassis.
- 32: FORGE-Δ makes integrity-5+ chassis cheaper: with the Core in play and compute for Ironclad Foreman at the discount, `expect` it.
- 35: against FORGE (5-7 power), spread weapons over two carriers; a second weapon in hand and one carrier already loaded: `expect` `host` the other chassis.
- 25 and 33: an attacker taps through the opponent's turn: when the opponent's next attack is lethal unless one unit stays back, `avoid` attacking with that unit (a second hold-back position, different numbers from line 136's).
- 37: FORGE as player 1 with 4 compute on turn 1: `expect` Ironclad Foreman.
- 41: never cast a targeted transient with no target: a transient whose text needs a target and none legal: `avoid` it.
- 36 (MIRTH keeps 2 or 3 Synchronize chassis; the lord switches off at 4): `after: [CLK-5]`.
- 40 (always take the refill): the refill stays optional by design (§3.6) and matters only once games run longer (line 43). Leave it out.

Target: at least 12 positions.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `clankers`. Also: for `clankers-hold-one-back`, print each seat's clock (turns to kill) with and without the held chassis, from `compute_effective_power` (`clankers.py:621`) and the integrities.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/clankers/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and which positions use cards outside FORGE, ETHOS and the vanilla set, with their `after`.
