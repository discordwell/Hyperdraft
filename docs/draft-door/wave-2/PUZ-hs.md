# PUZ-hs: the Hearthstone puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: HS-9 (wave 6, the planner bot passes the puzzles) and HS-11 (wave 7, the bar). Written by an agent that builds neither. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. This brief adds what is particular to Hearthstone; where the two differ, this brief wins.

## Goal

The owner asked for a good bot per game. The Hearthstone bot's battlecry gave the human's Mirror Image +2 Attack, it attacked a hero past Taunt minions, and it drew itself to a 12-card hand (`hearthstone.play.md` lines 108-117). A strong player checks lethal first, spends all the mana, trades by value and holds hard removal for the threats that win games (`hearthstone.md` §2). This unit writes those lines down as positions before the new bot exists.

What a caller has when it is done:

- `tests/ai/hearthstone/puzzles.yaml` with at least 14 positions.
- `tests/ai/hearthstone/puzzle_setup.py`: `build(position)` gives a real Hearthstone game on the deciding seat's turn, heroes, mana, boards and hands set, from the YAML alone.
- `tests/ai/hearthstone/test_puzzles.py`, as PUZ-schema describes.

A player sees nothing different.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.7 (Hearthstone row), §1.10, §3.1 (Hearthstone row), §3.6 (Vanilla becomes the Draft default), §4.7 Hearthstone rows HS-3 to HS-12. The rules change under the puzzles before HS-9 runs: ENG-ZONE (wave 2, cost auras on the battlefield only), HS-4 (one `effective_cost`; the Throne and Void Matrix discounts), HS-6 (one `play_card`; hand limit 10; a returned minion resets), HS-7 (target specs for the 7 `requires_target` cards and the 19 random-target deck cards, Choose One, complete legal actions with targets).
- `docs/draft-door/games/hearthstone.play.md` lines 108-117.
- `docs/draft-door/games/hearthstone.md` §1 (lines 7-19), §2 (lines 20-52).
- Wave-1 reports: `wave-1/reports/HS-1.md` (one definition per card), `HS-2.md` (Mirror Image tokens have Taunt; the token keyword rule), `CORE-1.md` (`fork`, `state_digest`; the Hearthstone fixture in `tests/ai/core/conftest.py`).
- Code: `src/engine/hearthstone_legal_actions.py` (`legal_hearthstone_actions` `:15-38`, plays `:172-221`, hero power `:251-280`, attacks `:282`, `apply_hearthstone_action` `:115-149`, `_chosen_spell_targets` `:434-443`); `src/engine/game.py:169-204` (`setup_hearthstone_player`) and `:290-341` (`create_object`); `tests/test_hearthstone_lethal_awareness.py:16-42` (a game built by hand); `src/server/routes/match.py:352-400` (variants) and `:528-601` (heroes and decks); `src/cards/hearthstone/decks.py:537-567`, `heroes.py:93`, `hero_powers.py:510`.

## Files you own

- New: `tests/ai/hearthstone/__init__.py`, `tests/ai/hearthstone/puzzles.yaml`, `tests/ai/hearthstone/puzzle_setup.py`, `tests/ai/hearthstone/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/hearthstone_*.py` and `src/cards/hearthstone/*.py` (HS-3 edits them this wave), `src/engine/game.py` (ENG-ZONE), `src/engine/mode_adapter.py` and the server files (SRV-2), `src/ai/hearthstone_adapter.py`, `tests/hearthstone/**`, the notes.

## Hearthstone in the schema

**Seats.** `p1` and `p2` are the first and second players added. `players.pX.hero` is a class name (`Mage`, `Warrior`, ...; `heroes.py:93`, `hero_powers.py:510`). `players.pX.deck` is that class's deck (`HEARTHSTONE_DECKS`, `decks.py:537`; key = the class name). A setup key `variant` (`vanilla` by default; `riftclash`, `stormrift`, `frierenrift`) picks the variant's heroes, decks and global rules as `routes/match.py:352-400` installs them.

**Decisions.** The turn is `main`. A mulligan is `mulligan` (HS-12 builds it: `after: [HS-12]`); a Choose One is part of the play action after HS-7.

**Action kinds** (the server's `HS_*` types): `play_card` (`source`, `targets`), `attune_card`, `hero_power` (`targets`), `attack` (`source`: the attacker, `targets`: the one defender, `@p2` for the hero), `end_turn`.

**Setup keys and card fields.** Per seat: `life`, `armor`, `mana` (`mana_crystals`), `mana_available` (`mana_crystals_available`), `hand`, `board`, `graveyard`, `library`. A board minion: `damage` (`obj.state.damage`), `sick` (`obj.state.summoning_sickness`), `attacked` (has attacked this turn: read the field the combat manager checks, `hearthstone_combat.py:363-390`), and any status the position needs (frozen, divine shield), each set where the engine reads it. A weapon goes where `setup_hearthstone_player` and the weapon cards put it. `turn` is `state.turn_number`; `active` is `state.active_player`.

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="hearthstone")`, two `add_player(name, life=30)`, then `game.setup_hearthstone_player(p, HEROES[c], HERO_POWERS[c])` (`game.py:169-204`), as `tests/test_hearthstone_lethal_awareness.py:16-23` does; for a variant, its heroes and `install_*_modifiers` as `match.py:352-400` does.
2. Each card with `game.create_object(name, owner_id, zone, characteristics=cd.characteristics, card_def=cd)` (`game.py:290-341`), which registers the card's interceptors. A Mirror Image or other token is `token: true`, made from the definition the card's own effect uses (`grep -rn "Mirror Image" src/cards/hearthstone`), with its keywords as HS-2's rule gives them.
3. Mana, life, armor, the turn and the active player.

**Legal now** (list): `legal_hearthstone_actions(game, pid)` (`hearthstone_legal_actions.py:15`), normalized. Attacks are listed per attacker and target with Taunt checked (`:282`). A targeted spell is listed once, with the target the legacy bot picks (`_chosen_spell_targets`, `:434-443`), and a battlecry's target is random for 19 deck cards. So a pattern whose `targets` the list cannot show is checked against the list's play of that card only, and the position names `after: [HS-7]`. `apply_now` is `apply_hearthstone_action(game, pid, action)` (`:115-149`, async: run it with `asyncio.run`) on a listed action.

## Positions

**The play-note bullets** (`hearthstone.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 110 | Game 2, Hard Warrior: Cruel Taskmaster's battlecry hit the human's Mirror Image, 0/2 to 2/1 (the card picks at random today) | `main`: Taskmaster in hand, an own minion that wants +2 Attack, and enemy Mirror Images. `expect` `play_card` Taskmaster with `targets` the own minion (or an enemy minion the 1 damage kills); `avoid` `targets` a Mirror Image. `after: [HS-7]` |
| 111 | Game 2, turns 9 and 11: it attacked the hero past Mirror Images whose card says "with Taunt" | `main`: an attacker and enemy Mirror Images with Taunt. `avoid` `attack` with `targets: [@p2]`; `expect` an attack on a Mirror Image. `guarded: tests/test_hs_token_keywords.py::test_mirror_image_tokens_have_taunt_and_guard_the_mage` (HS-2 made the hero attack illegal) |
| 112 | Unfair through no choice of the bot: the human Mage could not play The Coin, a 2-drop or the hero power | `not_positions`: the human's breaks (HS-2, HS-4) |
| 114 | Game 1, Medium Cryomancer: Voidfrost Dragon drew it to 10; it held 9-12 cards and burned the later draws | `main`: hand of 9, mana for either a draw card or a minion of the same cost. `expect` the minion; `avoid` the draw. `after: [HS-6]` (hand limit 10, so a draw at 9 burns). Use a Vanilla draw card (Arcane Intellect) if the idea holds there |
| 115 | Turn 15, at 13 life, it played The Riftclash Throne, whose return and discount effects rebuilt the human's board | `not_positions`: line 116 calls it a judgment call, and the discount is HS-4's break |
| 117 | Game 1, turn 13: it traded Voidfrost Dragon into a 3/2 | `not_positions`: the note calls the trade defensible |

Line 113 is the heading of 114-116 and needs no entry of its own.

**From `hearthstone.md` §2** (`play_well`, cite the line; Vanilla decks unless the line is about a variant):

- 25: lethal from every source. A board plus Fireball that kills exactly: `expect` the line's first damage action at the hero; `avoid` a trade. A second position where a Taunt stands and only a Silence or a removal spell opens the way: `expect` that spell first.
- 26: spend the mana. Five mana and a 4-, 3- and 2-cost card: `expect` the 3 or the 2; `avoid` the 4.
- 27: the beatdown. Hunter racing a control deck: `expect` `hero_power` (Steady Shot) at the hero over a bad trade.
- 28: trade by value. Kill an engine minion on sight (Knife Juggler, Flametongue Totem, Mana Wyrm, Northshire Cleric): `expect` the attack that kills it. Warrior: attack before Execute when the attack damages the target: `expect` the attack first.
- 29: hold hard removal. Polymorph in hand and only an enemy 2/3 on the board, with the threats of line 29 still in the enemy list: `avoid` Polymorph on the 2/3.
- 30: AoE two-for-one. Flamestrike against three or more enemy minions it kills: `expect` it.
- 44-52: one position each for two deck plans of your choice, for example Warlock's Life Tap with a hand under 8 and life over 10, or Priest's Shadow Word: Death only on Attack 5 or more.
- 33-34 (the random-target cards) and 35-40 (Riftclash rules): HS-7 gives those cards real targets, and the Draft default becomes Vanilla (HS-15). Write at most two Riftclash positions, each `after: [HS-7]` where a target matters.

Target: at least 14 positions.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `hearthstone`. Also: for the `guarded` position, show that `legal_hearthstone_actions` lists no attack on the hero while the Taunt minions stand.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/hearthstone/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and the positions marked `after: [HS-7]`, with the target each expects.
