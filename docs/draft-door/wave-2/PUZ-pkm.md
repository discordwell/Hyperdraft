# PUZ-pkm: the Pokémon puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: PKM-8 (wave 6, bot v1 passes the puzzles) and PKM-9 (wave 7, the bar). Written by an agent that builds neither. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to Pokémon; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. The Pokémon bot passed up a free knockout, left a Riolu that can never attack in the Active Spot for five turns, dragged out an Energy-less Pokémon with both Boss's Orders and then attacked with nothing, and stacked 6 Water on a Lapras that needs 3 (`pokemon.play.md` lines 225-259). PLAN's own example is "Pokémon takes the free KO". This unit writes those lines, and the reader's note's lines on Prizes and tempo, down as positions before the new bot exists.

What a caller has when it is done:

- `tests/ai/pokemon/puzzles.yaml` with at least 14 positions.
- `tests/ai/pokemon/puzzle_setup.py`: `build(position)` gives a real Pokémon game on the deciding seat's turn, Active, Bench, attached Energy, damage and Prizes set, from the YAML alone.
- `tests/ai/pokemon/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.7 (Pokémon row), §1.10, §3.1 (Pokémon row), §4.7 Pokémon rows PKM-2 to PKM-9. The rules change under the puzzles before PKM-8 runs: PKM-2 (wave 2, RNG on the state), PKM-3 (no attack without its Energy or while Asleep or Paralyzed; Rare Candy needs a target; the retreat target checked; first-turn rules made one), PKM-4 (the human and the bot choose the opening Active, promotion, searches and discards), PKM-5 (evolution stacks; Twin Cannons discards; Judge, Burning Dark and the other attack effects; the Pidgeot ex line fixed or dropped).
- `docs/draft-door/games/pokemon.play.md` lines 225-259.
- `docs/draft-door/games/pokemon.md` §1 (lines 7-40), §2 (lines 41-119).
- Wave-1 reports: `wave-1/reports/T1a.md` (the Pokémon gates under pytest), `PKM-1.md`, `CORE-1.md` (`fork`, `state_digest`).
- Code: `src/engine/pokemon_legal_actions.py:171` (`legal_pokemon_actions`); `src/engine/pokemon_turn.py` (`_execute_attack` `:299`, `_play_basic` `:327`, `evolve_pokemon` `:397`, `_attach_energy` `:468`, `_play_trainer` `:474`, `_retreat` `:607`, `_use_ability` `:682`, `_check_pokemon_knockouts` `:749`; the per-turn player flags at `:486-492`, `:610-670`, `:804`); `src/engine/pokemon_energy.py:37-82` (what attaching sets); `src/engine/pokemon_combat.py:216-232` (`damage_counters`); `src/engine/game.py:205-224` (`setup_pokemon_player`); `src/engine/mode_adapter.py:624-670` (the Pokémon zones); `scripts/play/pokemon_codex_match.py:270-330` (how the referee applies each action type); `src/server/routes/match.py:503-527` (the served decks).

## Files you own

- New: `tests/ai/pokemon/__init__.py`, `tests/ai/pokemon/puzzles.yaml`, `tests/ai/pokemon/puzzle_setup.py`, `tests/ai/pokemon/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/pokemon_*.py`, `src/cards/pokemon/sv_starter.py` and `src/ai/pokemon/**` (PKM-2 edits them this wave), `scripts/play/pokemon_codex_match.py` (read it, never import it: PKM-9 deletes it), the server files, the notes.

## Pokémon in the schema

**Seats.** `p1` and `p2` are the first and second players added. `players.pX.deck` is `fire` or `water`, the two served decks (`make_fire_deck`, `sv_starter.py:1290`; `make_water_deck`, `:1316`; dealt at `match.py:503-527`).

**Decisions.** The turn is `main`; it ends on the attack. A promotion after a knockout is `choice` (`after: [PKM-4]`).

**Action kinds** (the `PKM_*` types of `legal_pokemon_actions`): `play_basic`, `evolve` (`source`: the evolution card, `targets`: the Pokémon), `attach_energy` (`source`: the Energy, `targets`: the Pokémon), `play_item`, `play_supporter`, `play_stadium` (`source`, `targets` where the card has one), `retreat` (`targets`: the Benched Pokémon that comes up), `use_ability` (`source`), `attack` (`modes: [<attack index>]`), `end_turn`.

**Setup keys and card fields.** Per seat: `active` (one card), `bench` (up to 5), `prizes` (cards, face down; or `prizes_random: <n>` from the deck rest), `hand`, `library`, `graveyard`, and the turn flags `energy_attached`, `supporter_played`, `retreated` (the player fields at `pokemon_turn.py:486-492`, `:610-670`, `:804`). A Pokémon in play: `energy: [<Energy card names>]` (cards from the same deck, attached as `attach_energy` does: zone and `attached_energy`, `pokemon_energy.py:61-68`), `damage` (counters: `obj.state.damage_counters`, `pokemon_combat.py:216-226`), `status`, and `evolved_from` where it matters, written as `evolve_pokemon` leaves an evolved Pokémon (`pokemon_turn.py:397`). `prizes_remaining` follows from `prizes`. `turn` is `state.turn_number`; `active` is the seat to move.

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="pokemon")`, two `add_player`s, `game.setup_pokemon_player(player, [])` (`game.py:205-224`; with an empty deck it only sets the player's fields). The mode's zones are made by `add_player` (`mode_adapter.py:646-652`: Active Spot, Bench, Prize cards; the Stadium zone shared).
2. Each card with `game.create_object(...)` in its zone (`game.py:290-341`).
3. Energy attached, damage, status, flags, turn and active player.

**Legal now** (list): `legal_pokemon_actions(game, pid)` (`pokemon_legal_actions.py:171`), normalized. `apply_now`: the turn manager calls the Codex referee makes for each type (`scripts/play/pokemon_codex_match.py:270-330`). Copy that dispatch into `puzzle_setup.py`; do not import the script.

## Positions

**Rules the positions must hold under.** Write every position so the expected action is right under the cards as printed, which is what PKM-5 makes true, and avoid the cards whose engine behaviour PKM-5 changes where the answer would flip: Twin Cannons (no discard today), Judge (no code today), Burning Dark (flat today). Do not use Pidgey or Pidgeot ex: PKM-5 may drop that line from the Water deck, and the position would stop building. Where a play-note line names Pidgey, use another Energy-less Basic of the Water deck and say so in `why`.

**The play-note bullets** (`pokemon.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 228 | Game 1, Medium Water, turn 10: played Switch and Super Rod, ended with Riolu Active and no Energy on it (its attack needs {F}; the deck has none) while a Squirtle with a Water Energy sat on the Bench, and did not attack | `main`: Riolu Active, Squirtle with {W} on the Bench, Switch in hand, Energy already attached. `expect` `play_item` Switch or `retreat` to Squirtle; `avoid` `end_turn` |
| 232 | Turns 12-16: each turn it retreated a damaged Pokémon, paid a Water Energy, put a Pokémon that cannot attack in front, and mostly did not attack | `main`: a damaged Active that can still attack and KO nothing is threatening it. `avoid` `retreat` to a Pokémon that cannot attack |
| 235 | Turn 20: the human's Charmeleon had 20 HP left and the bot's Active Squirtle had Water Gun (40) paid for; it retreated and passed | **id `pokemon-free-ko`**: `expect` `attack` with Water Gun |
| 238 | Turns 22-32: no attack for six turns; it evolved Blastoise ex on turn 26 and took until turn 34 to give it the 2 Energy Surf needs | `main`: Blastoise ex on the Bench one Energy short, another Pokémon Active about to be knocked out, a Water in hand. `expect` `attach_energy` to Blastoise ex (`pokemon.md` line 83) |
| 243 | Game 2, Hard, turns 2 and 4: both Boss's Orders dragged up an Energy-less Pokémon, then it attacked with nothing; on turn 4 it used Potion on a Riolu with 10 damage that can never attack | Two positions. (a) `main`, no attacker of its own able to attack this turn, Boss's Orders in hand: `avoid` `play_supporter` Boss's Orders. (b) Potion in hand, a damaged Riolu that cannot attack and a damaged attacker: `avoid` Potion on Riolu |
| 247 | Turns 10-18: it left the Riolu that the human dragged up Active for five turns, never retreating, while it stacked Water on a Benched Lapras | `main`: Riolu Active, Lapras on the Bench with Energy for an attack, retreat payable. `expect` `retreat` to Lapras |
| 251 | By turn 20 it had stacked 6 Water on one Lapras, which needs 3 | `main`: Lapras with 3 Water, another Benched Pokémon that needs Energy, a Water in hand. `avoid` `attach_energy` to Lapras |
| 253 | Unfair: Twin Cannons did 560 and kept the 2 Energy it should discard | `not_positions`: a rules break, PKM-5 |
| 257 | It won 6-1 because of Weakness and Twin Cannons, not a plan | `not_positions`: a results line |

**From `pokemon.md` §2** (`play_well`, cite the line):

- 56-57: Nest Ball Squirtles to the Bench; Rare Candy a Squirtle into Blastoise ex once it has sat a turn (Rare Candy is illegal in the first two game turns, line 51). `expect` the Rare Candy play, `after: [PKM-3]` if the list offers it without a target today.
- 58-61: Wartortle's Wave Splash and Lapras's Splash Arch KO Fire Pokémon through Weakness: `expect` the attack that KOs.
- 67-68 and 77-78: Boss's Orders a Benched Charmander or Squirtle that the Active can KO before it evolves: `expect` Boss's Orders, then the KO is the next action.
- 74-76: Fire trades 1-Prize Pokémon early: Charmander's Ember on a Pokémon it KOs.
- 83: put the turn's Energy on the Pokémon that attacks next turn, not on the one about to be knocked out.
- 85-86: never play Professor's Research while holding Rare Candy and a Stage 2: `avoid` it.
- 94-95: promote a 1-Prize Pokémon to take the hit, not a damaged ex: `choice`, `after: [PKM-4]`.
- 96-97: keep two Pokémon on the Bench: with one Benched and a Basic in hand, `expect` `play_basic`.
- 103: never retreat Blastoise ex (retreat cost 3): `avoid` `retreat` from it when it can attack.
- 108: Water's Riolu needs {F}: never attach to it.
- 100 (Judge) and 102 (Ultra Ball's discards) change with PKM-4 and PKM-5: leave them out.

Target: at least 14 positions.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `pokemon`. Also: for `pokemon-free-ko`, apply the expected attack with `apply_now` on a fork and print the Charmeleon's state and the Prizes left after it.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/pokemon/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and the substitutions you made for Pidgey or any other card this brief warned about.
