# PUZ-mc: the Minecraft puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: MC-11 (wave 8, the planner bot passes the puzzles) and MC-12 (wave 9, the bar). Written by an agent that builds neither. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to Minecraft; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. The Minecraft bot opened the same way at Medium and Hard, exploring and playing nothing until turn 6; it put its Bed in the front slot of a column; it stopped mining once armed and sat on 5-6 cards it could not pay for; it swapped a Diamond Sword for a Bow; it attacked a 4-HP Bed with 3 power into three blockers; and it never played a Bed in a whole game (`minecraft.play.md` lines 123-133). PLAN's own example is "Minecraft does not hit the avatar while a Bed stands". This unit writes those lines, and the reader's note's lines on Beds, columns and blocks, down as positions before the new bot exists.

What a caller has when it is done:

- `tests/ai/minecraft/puzzles.yaml` with at least 14 positions, including `minecraft-no-face-while-bed-stands` (PLAN's example).
- `tests/ai/minecraft/puzzle_setup.py`: `build(position)` gives a real Minecraft game on the deciding seat's turn, grids, Beds, mobs, biomes, materials and gear set, from the YAML alone.
- `tests/ai/minecraft/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.6, §1.7 (Minecraft row), §1.10, §3.1 (Minecraft row), §4.7 Minecraft rows MC-2 to MC-12. The rules change under the puzzles before MC-11 runs: SRV-2 (wave 2, a granted keyword reaches the client), MC-2 (wave 2, dead engine and card code; one effects module), MC-3 (refusals true; oil counters sent; `minecraft_combat.py` deleted), MC-4 (several attackers in one declaration; a mob that blocked cannot block again that turn), MC-5 (the card-target model: Putrefy and 14 other targeted cards work), MC-6 (token and gear keywords), MC-7 (the Phyrexia honesty pass), MC-8 (structured effects and rendered text), MC-9 (legal actions), MC-10 (the combat model).
- `docs/draft-door/games/minecraft.play.md` lines 123-133, and lines 32-84 for what a player met.
- `docs/draft-door/games/minecraft.md` §1 (lines 7-19), §2 (lines 20-57), §3 (lines 59-88).
- Wave-1 reports: `wave-1/reports/MC-0.md`, `MC-1.md` (shared-card mutation fixed; end-of-turn expiry runs), `CORE-1.md` (`fork`, `state_digest`).
- Code: `src/engine/minecraft.py` (`MATERIALS` and `GRID_SIZE` `:33-34`; `empty_grid` `:54`; `ensure_player_state` `:58-78`; `setup_minecraft_player` `:81-89`; `reset_for_turn` `:92`; day and night `:160-170`; `play_card` `:283`; `mine_biome` `:379`; `explore_biome` `:439`; `avatar_attack` `:464`; oil counters `:527`, `:580`; `mc_keywords_of` `:612`; the frontmost occupant of a column `:626-675`; `legal_blockers` `:746`, `legal_blockers_for` `:772`; `declare_attackers` `:919`; `declare_blockers` `:996`); `src/engine/minecraft_turn.py:176-215` (`execute_action`); `src/engine/game.py:266-280` (`setup_minecraft_player`); `src/server/routes/match.py:404-427` (decks); `src/cards/minecraft/__init__.py:203-216`.

## Files you own

- New: `tests/ai/minecraft/__init__.py`, `tests/ai/minecraft/puzzles.yaml`, `tests/ai/minecraft/puzzle_setup.py`, `tests/ai/minecraft/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/minecraft.py`, `src/cards/minecraft/*.py` and `tests/test_minecraft_*.py` (MC-2 edits them this wave), `src/engine/minecraft_turn.py`, `src/server/modes/mc.py` (SRV-2), `src/ai/minecraft_adapter.py`, the notes.

## Minecraft in the schema

**Seats.** `p1` and `p2` are the first and second players added. `players.pX.deck` is a key of `MINECRAFT_STARTER_DECKS` (`src/cards/minecraft/__init__.py:203-216`; the server's defaults are `builder` for the human and `raider` for the bot, `match.py:404-427`).

**Decisions.** The seat's turn (avatar action, plays, Workers) is `main`; an attack declaration is `attack`; a block declaration is `block`; the mulligan is `mulligan`.

**Action kinds** (the server's `MC_*` types): `play_card` (`source`; `placement`: `cell:<row>,<col>` for a grid card; `targets`; game key `target_column`), `assign_worker` (`source`: the Worker; `placement`: `biome:<index>`), `avatar_action` (game key `avatar`: `mine`, `explore` or `attack`; `placement` `biome:<index>` for the first two; `targets` or `target_column` for an attack), `explore_biome`, `declare_attackers` (`attackers`; game key `columns: {attacker: column}`), `declare_blockers` (`blocks`), `end_turn`.

**Setup keys and card fields.** Per seat: `life`, `materials` (`player.mc_materials`, the five of `MATERIALS`), `gear` (`player.mc_avatar_gear`: `weapon`, `armor`, `tool`), `oil` (`player.mc_oil_counters`), `avatar_action_used`, `biomes` (`state.minecraft_biomes[pid]`: each slot's name, level and `mined`), `grid` (`state.minecraft_grid[pid]`, `GRID_SIZE` × `GRID_SIZE` cells holding a card or `null`; read which row is the front from `:626-675` and say it in a comment at the top of `puzzles.yaml`), `mobs` (in play), `hand`, `library`, `graveyard`. A mob: `tapped`, `sick`, `damage`, `exhausted` (`obj.state.mc_exhausted`). `setup.day` is `day` or `night` (`state.minecraft_day_phase`, `:160-170`).

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="minecraft")`, two `add_player`s, `game.setup_minecraft_player(player, [])` for each (`game.py:266-280` → `minecraft.py:81-89`; it sets life 20, materials, gear, biomes and an empty grid).
2. Each card with `game.create_object(...)` in its zone (`game.py:290-341`); a grid card also written into its grid cell, as `play_card` places one (`:283` on); gear into the gear slots as the tool cards equip.
3. Materials, biomes, oil, gear, the day phase, the turn and the active seat.

**Legal now** (accepted on a fork): the `minecraft.py` function for the kind, called on a fork with the arguments `MinecraftTurnManager.execute_action` builds (`minecraft_turn.py:176-215`): `play_card` (`:283`), `mine_biome` (`:379`), `explore_biome` (`:439`), `avatar_attack` (`:464`), `declare_attackers` (`:919`), `declare_blockers` (`:996`; each blocker in `legal_blockers(state, defender)` (`:746`) for which `can_block(blocker, attacker)` (`:759`) holds. Do not call `legal_blockers_for` (`:772`): MC-2 deletes it this wave). Legal when it returns `ok` and the move took effect. Today the engine answers some refusals with success (MC-0, MC-3), so also check the effect: a card left the hand, a material fell, a Worker tapped. `apply_now` is the same call on the real game. MC-9 adds `minecraft_legal_actions`; MC-11 moves `legal_now` onto it.

## Positions

**Rules the positions must hold under.** Today one blocker may block every attacker (MC-4 fixes it), 15 targeted cards do nothing (MC-5), Phyrexian Sword's Infect does nothing and the Compleated removal is dead (`minecraft.md` lines 31 and 47). Write no position whose answer rests on those. A position whose expected play is a targeted card names `after: [MC-5]`; one that needs two attackers in one declaration names `after: [MC-4]`.

**The play-note bullets** (`minecraft.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 125 | The same opening in every game at Medium and Hard: on turns 2 and 4 it explored its Cave and played nothing; its first card came on turn 6 | `main`, turn 2, the avatar action already used, an affordable mob or structure in hand. `expect` `play_card`; `avoid` `end_turn` |
| 126 | Game 1, turn 6: it placed its Bed with nothing in front; the Bed was the frontmost card of column 2 and fell by turn 9 | `main`: a Bed in hand and a Block or Structure already in one column's front cell. `expect` `play_card` Bed with `placement` the cell behind it; `avoid` a front cell (`minecraft.md` line 27) |
| 127 | Game 1, turns 10-16: once armed it stopped mining for good; its avatar attacked every turn while its materials stayed at 0-1 and 5-6 cards sat in hand | **id `minecraft-no-face-while-bed-stands`**: `main`, the opponent's Bed standing, the avatar armed, no attack that reaches the Bed, cards in hand short of materials. `expect` `avatar_action` with `avatar: mine`; `avoid` an avatar attack at the avatar (lines 24-25) |
| 128 | Game 1, turn 14: it replaced its Diamond Sword with a Bow; the sword had just felled a 6-HP Cobblestone Wall in one hit, the Bow deals 3 | `main`: Diamond Sword equipped, a Bow in hand and the materials for it. `avoid` `play_card` Bow |
| 129 | Game 2, turns 7-9: it never answered a 3/3 aerial Infect Crusader; no Bed and no blockers; on turn 8 it mined once and played nothing with 8 cards | `main`: no Bed, the Crusader on the opponent's board, a mob that can block an aerial attacker (or a removal it can cast) affordable in hand. `expect` that play; `avoid` `end_turn`. Name `after: [MC-5]` if the answer is a targeted card |
| 130 | Game 3, turn 10: it attacked the human's 4-HP Bed with a 2/4 and a 1/4 into three untapped blockers; 3 damage cannot kill the Bed even unblocked | `attack`: `avoid` `declare_attackers` with those two at the Bed's column |
| 131 | Game 3: it never played a Bed and died on turn 13 with 4 stone, 4 iron and 4 diamond unspent | `main`: no Bed standing, a Bed in hand and the materials. `expect` `play_card` Bed |
| 132 | Unfair: one bot blocker may block every attacker the human declares | `not_positions`: a rules break, MC-4 |
| 133 | Not seen: chump-blocking face damage while a Bed stands, or a sweeper into its own board | `not_positions`: nothing happened |

**From `minecraft.md` §2** (`play_well`, cite the line):

- 25: kill every Bed first, then deal the full life total in the same declaration: a position where a Bed-killer and enough face damage for lethal are both available: `expect` one declaration holding both (`after: [MC-4]`).
- 26: hold an avatar-burn ETB (Iron Golem, Wither, Ender Dragon) until the Bed is down or it is lethal: Bed standing, no lethal: `avoid` casting it.
- 27: keep a second Bed in another column when you can: one Bed standing, Cursed Bed (1 wood) in hand: `expect` it in a back cell of another column.
- 29: assign attackers to layers by HP, front to back; aerial skips Blocks, climbers skip Walls: a column of a Wall then a Bed, a Spider and a ground mob: `expect` the Spider at that column.
- 31: Skithiryx or another aerial infect attacker into an empty or Blocks-only column wins in one swing: `expect` that attack.
- 33: race only when your clock on their Beds is faster; otherwise keep untapped toughness back: `avoid` sending every mob.
- 35: block to kill the attacker, to protect a Bed layer or to stop lethal; never chump face damage while a Bed stands: `block`, `avoid` the chump.
- 37: build structures on day turns (discount), swing Hostiles at night (+1): a day turn with a structure and a Hostile attack both possible within one material budget: `expect` the structure.
- 39: stop drawing (Chest, Map Room, Compulsive Research) in a locked board late in a long game, when the library is short: `avoid` the draw card.
- 57: never fire a symmetric sweeper into your own bigger board; never replace better gear with worse (line 128's second board).

Target: at least 14 positions.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `minecraft`. Also: for `minecraft-no-face-while-bed-stands`, apply the avoided avatar attack on a fork and print the opponent's life before, after the attack, and after `handle_avatar_deaths` (`minecraft.py:573`; the respawn of `minecraft.md` line 24), to show the hit is wasted.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/minecraft/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, which grid row is the front, and what the Bed-standing fork run printed.
