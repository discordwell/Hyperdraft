# HS-9 report: Hearthstone's forward model, its registry, and the planner bot at Regular and Hard

Branch `hd-w6/HS-9`. Cut: `b536b3938` on `hd-w6-all` (CORE-4, CORE-5 and HS-7b merged there, with the other
early units). Brief: `docs/draft-door/wave-6/HS-9.md`.

## What a caller sees now

- `HearthstoneTurnManager.begin_turn(player_id=None) -> list[Event]` and `finish_turn() -> list[Event]`, both
  synchronous; `run_turn` and `end_turn` call them, so the server plays the same events in the same order.
- `src/ai/hearthstone/port.py`: `PORT`, Hearthstone's `GamePort`. `apply` plays any listed action without the
  async loop, End turn included (the next seat's turn begins inside it), so a fork plays on turn after turn.
- `src/ai/hearthstone/bot.py`: `Bot(seat, difficulty, rng)` at `regular` and `hard`, on CORE-3's `PlannerBot`.
  It attacks the Ironbark Protector before it casts Execute, finds lethal on board, refuses a lethal that needs
  one world's draw, holds hard removal for a big minion, and decides every action from the list of the position
  it is in.
- `src/ai/hearthstone/registry.py`: the ladder's Hearthstone entry (`random`, `legacy`, `legacy-medium`,
  `regular`, `hard`; 39 served pairings). `scripts/ladder.py run --game hearthstone ...` works.
- First reading on the suite box (tuning seeds, at `bcf527078`): Hard against legacy 0.781 [0.708, 0.854] over 48
  pairs; against random-legal 1.000 over 20 pairs; against Regular 0.573 [0.510, 0.635] over 48 pairs; a Hard
  turn's p95 1.49 s on the reference machine (Riftclash's 2.45 s, within a third of 3 s).

## Commits, in order

- `526608683` step 1: the start and end of a turn are synchronous steps that `run_turn` and `end_turn` call.
- `48d55d280` step 2: the port and the ladder's deal and loops (`test_port.py`).
- `8ba966ded` step 3: the chance rule, measured (`chance_census.py`, `test_chance.py`).
- `7ccaf3acf` step 4: the fork, redeal and replay tests.
- `883c336b5` step 5: the evaluation, its threat, the engines and the hard-removal hints.
- `af83a858e` step 6: the bot at Regular and Hard (`test_bot.py`; the new bot in `test_replay.py`).
- `bb2350e56` step 7: the registry's caps and tests.
- `72d48dbab` step 8: the bot on every position; the attack-first position added.
- `bcf527078` step 3 again: the chance rule reads what sets a board card off (after step 9's first reading).
- `0ddcfbf8c` this report, before the suite run.
- `a925fd47b` step 1's fix: every step the cut awaited stays awaitable (found by the first suite run).
- `84e93cae9` this report, the turn steps as kept (the suite's commit).
- The last commit: this report's suite result (documentation only).

## Files changed (added / removed lines, cut to head)

| File | Added | Removed |
|---|---|---|
| `src/engine/hearthstone_turn.py` | 62 | 26 |
| `src/ai/hearthstone/__init__.py` | 1 | 0 |
| `src/ai/hearthstone/port.py` | 610 | 0 |
| `src/ai/hearthstone/features.py` | 408 | 0 |
| `src/ai/hearthstone/weights.json` | 47 | 0 |
| `src/ai/hearthstone/hints.json` | 35 | 0 |
| `src/ai/hearthstone/bot.py` | 186 | 0 |
| `src/ai/hearthstone/registry.py` | 280 | 0 |
| `tests/ai/hearthstone/chance_census.py` | 334 | 0 |
| `tests/ai/hearthstone/puzzles.yaml` | 38 | 0 |
| `tests/ai/hearthstone/test_port.py` | 258 | 0 |
| `tests/ai/hearthstone/test_chance.py` | 181 | 0 |
| `tests/ai/hearthstone/test_fork.py` | 177 | 0 |
| `tests/ai/hearthstone/test_redeal.py` | 212 | 0 |
| `tests/ai/hearthstone/test_replay.py` | 80 | 0 |
| `tests/ai/hearthstone/test_hints.py` | 113 | 0 |
| `tests/ai/hearthstone/test_bot.py` | 217 | 0 |
| `tests/ai/hearthstone/test_registry.py` | 69 | 0 |
| `tests/ai/hearthstone/test_bot_puzzles.py` | 88 | 0 |
| `docs/draft-door/wave-6/reports/HS-9.md` | this file | |

## Proofs

Each run from the worktree root with `PYTHONPATH=.`, at `nice -n 10`, on this Mac unless named.

1. **The turn steps changed nothing.** (Read again at `a925fd47b`.)
   - The seeded legacy game (Mage against Warrior, seed 7, legacy hard on both seats, `_play_case`'s build;
     `<scratch>/hd/w6/HS-9/probes/legacy_game.py`): its 30 per-half-turn digests (`state_digest`, the players'
     scalars, the id-free event log) at the cut and at the head: `half-turn digests identical: True 30`.
   - `python3 -m pytest -q -p no:cacheprovider tests/test_hearthstone_rng.py tests/test_hearthstone_human_path.py tests/test_hearthstone_bot_vs_bot.py tests/server/test_client_state_snapshots.py`:
     `5 failed, 21 passed`. The five failures are the five recordings that fail the same way at the cut (step
     0.1: mtg, hearthstone, pokemon, yugioh, minecraft; Hearthstone's is HS-8's `mode_state.legal`, which the
     wave's integration re-records). Every other test passes.
   - `PYTHONHASHSEED=0 python3 -m tests.server.snapshot_recorder hearthstone --out <scratch>/hd/w6/HS-9/hearthstone.head.json`
     then `cmp` with the cut's: `recording at head identical to the cut's`.
2. **The tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/hearthstone tests/ai/core -rA`:
   `376 passed in 251.09s` (at `bcf527078`). The new ids are under "Tests".
3. **Fork, redeal and replay.** `python3 -m pytest -q -s -p no:cacheprovider tests/ai/hearthstone/test_fork.py tests/ai/hearthstone/test_redeal.py tests/ai/hearthstone/test_replay.py`:
   `17 passed in 20.41s`; the table is under "The cost table". The fork at turn 8 of the legacy game: 1.99 ms of
   CPU on the reference machine, 0.45 of a deep copy (`assert_fork_is_cheap` passes; no game-specific fork).
4. **Chance.** `python3 -m pytest -q -s -p no:cacheprovider tests/ai/hearthstone/test_chance.py`:
   `3 passed in 101.46s`; `193 of 374 chance actions were deterministic in 8 worlds, by the rule's reason:
   {'an opposing Secret': 2, 'a CHANCE_BOARD card in play': 3, 'Mortal Coil in CHANCE_PLAYS': 1,
   'a CHANCE_ON_PLAY or CHANCE_SELF card in play': 136, 'a frozen minion in Riftclash': 6, 'an attack naming a
   CHANCE_SELF card': 13, 'Analyze Formula in CHANCE_PLAYS': 32}`. No action that drew or read the RNG was
   unmarked. The sets are under "As built".
5. **The positions.** `python3 -m pytest -q -s -p no:cacheprovider tests/ai/hearthstone/test_bot_puzzles.py -rA`:
   `97 passed in 17.59s` (16 positions at Hard seed 0, at Hard seeds 1-4 and at Regular, and the twin). Table
   under "The positions".
6. **The first reading and the time.** Under "The first reading".
7. **No legacy game moved.** `python3 scripts/ladder.py run --game hearthstone --a legacy --b legacy-medium --pairs 10 --run-seed 101`
   at the head (`a925fd47b`), then again with `git diff b536b3938..HEAD -- src/engine/hearthstone_turn.py | git apply -R`
   (restored after with `git checkout --`, status clean): `identical, timing aside: True {'share': 0.6, 'low':
   0.5, 'high': 0.75, 'pairs': 10} {'win': 12, 'loss': 8, 'draw': 0, 'error': 0} 20`.
8. **Imports.** `python3 -c "import src.server.main"` exit 0; `python3 -c "import src.ai.hearthstone.bot, src.ai.hearthstone.registry"` exit 0.
9. **No new lint.** `ruff check --select F --output-format concise` on `src/engine/hearthstone_turn.py`,
   `src/ai/hearthstone` and every new test file: the same 6 F401 findings as at the cut (step 0.5), all in
   `hearthstone_turn.py`'s imports (`new_id`, `TurnState`, `PrioritySystem`, `CombatManager`, `EventPipeline`,
   `Game` at line 576, was 540); none in a new file.
10. **suite_diff.** On the suite box at `84e93cae9`, exactly as the run's prompt gives it:
    `SUITE_TOOLS=<scratch>/hd/base6b <scratch>/hd/remote_suite.sh <worktrees>/hd-w6/HS-9 <scratch>/hd/w6/HS-9 after`
    (`after.head` = `84e93cae922d6b410b28e90bebfc2a88fd70232c`, the box's `wt/after` at the same commit), then
    `python3 <scratch>/hd/base6b/suite_diff.py <scratch>/hd/base6b/base.xml <scratch>/hd/w6/HS-9/after.xml --direct <scratch>/hd/base6b/base_direct.txt <scratch>/hd/w6/HS-9/after_direct.txt`
    (no `--deleted`: no test is deleted). The suite: `350 failed, 20276 passed, 223 skipped, 155 xfailed in
    2997.02s`. suite_diff: `20846 base ids, 21004 after, 158 differences`, every one `NEW ...: passed`: this unit's
    153 ids and `tests/ai/hearthstone/test_puzzles.py`'s 5 ids of the added position (`test_builds`,
    `test_citation`, `test_deterministic`, `test_expected_action_is_legal`, `test_avoided_actions_are_real`). No id
    changed outcome, no direct-run file changed its exit code. No differing id exists at the base, so there was
    nothing to rerun there.

## As built

### The turn steps (`src/engine/hearthstone_turn.py`)

```python
def begin_turn(self, player_id: str = None) -> list[Event]   # active player, turn number, TURN_START, the draw
                                                              # phase (mana, Overload, draw or fatigue, the
                                                              # state-based check), then PHASE_START main unless
                                                              # the game ended
def finish_turn(self) -> list[Event]                          # the end phase, the state-based check, TURN_END,
                                                              # the next player's index
async def run_turn(self, player_id=None)                      # begin_turn, then the AI or person hand-off as before
async def end_turn(self)                                      # finish_turn
```

The steps' bodies are synchronous: `_turn_start`, `_draw_phase`, `_main_phase_start`, `_end_phase`, `_turn_end`.
Every method that was a coroutine at the cut is one still, with its name, over its body (`_emit_turn_start`,
`_run_draw_phase`, `_run_main_phase_start`, `_run_end_phase`, `_emit_turn_end`), because callers await them:
`test_hearthstone_fatigue.py`, `test_hearthstone_play.py`, `test_hearthstone_cost.py` and the codex harness
(`scripts/play/hearthstone_codex_match.py`, HS-13's). The first suite run (at `0ddcfbf8c`) found the harness's 5
tests failing on `await turn_manager._emit_turn_start()`, which step 1 had made synchronous; `a925fd47b` keeps the
three awaitable (a mistake of this unit's, caught before merge; the harness's tests hold it).

### The port (`src/ai/hearthstone/port.py`)

- **Decision**: the active seat's `main`; a pending choice's seat and `choice` (none was met in any test or run:
  no served card opens one since HS-7); None once the game is over.
- **Action** of a listed move: `id` the list's stable id (`debug_id`, as HS-8's offers: `play:<card>[:<target>][:c<choice>][:s<slot>]`,
  `hero_power[:<target>]`, `attack:<attacker>:<target>`, `attune:<card>`, `end_turn`), `label` the list's,
  `kind` `play_card`/`hero_power`/`attack`/`attune_card`/`end_turn`, `source` the card, attacker or Hero Power,
  `targets`, `modes` `(choice,)`, `placement` `str(slot)`, `chance` by the rule below.
- **Disabled**: `play:<card>`, `attack:<attacker>`, `hero_power`, one per hand card, attacker (minions and the
  hero) and Hero Power with no listed move, with `play_refusal` (option 0 for Choose One), the first
  `attack_refusal` over the enemy hero then minions, or `hero_power_refusal`, as `hs.py`'s `_moves` computes them.
- **apply**: `play_card`, `use_hero_power`, `attack` with the action's fields; `attune_card` runs
  `Game.attune_card`'s coroutine with one `send(None)` (`run_sync`, which raises `PortError` if it ever suspends;
  `test_port.py` holds both); `end_turn` runs `finish_turn()` and, unless the game is over, `begin_turn()`.
  `Result(ok, reason, events)`, the events being the type names the event log gained. A disabled or refused
  action changes nothing.
- **view** (id-free, seats as indexes): `me`, `turn`, `active`; per player `hero`, `hero_power`, `life`,
  `armor`, `mana` [available, crystals], `overload`, `weapon` [attack, durability], `hero_power_used`,
  `fatigue`, `played_this_turn`, `shards`, `hand` (own names, else a count), `library` (a count), `graveyard`
  (names in order), `secrets` (own names, else a count); `board`: each minion's `card`, `controller`,
  `attack`, `health`, `damage`, `keywords`, `sick`, `attacks`, `frozen`.
- **facts** keys: `turn`, `active`, `next` (the turn manager's next index); `players`, per player [mana
  crystals, available, Overload, fatigue, weapon attack, durability, Hero Power used, cards played this turn,
  attunes this turn, variant shards, cost modifiers, has lost]; `board`, per battlefield object [printed
  attack and health, printed keywords, buffs (`pt_modifiers`), Divine Shield, Freeze, Stealth, Windfury,
  attacks this turn, summoning sickness, weapon attack, weapon durability]. The board part is beyond the
  brief's list: without it two positions that differ only by a buff merge in the beam.
- **known_lists**: each seat's served list from its hero (the 15 served heroes are 15 names, `test_port.py`).
- **outcome**: winner, cause ("concession" for a PLAYER_LOSES whose reason says so, "fatigue" when the losing
  hero's last damage was fatigue, else "hero at 0"), turn.

### The chance rule and its sets

End turn is always chance (the next turn draws). A play or Hero Power is chance when its card is in
`CHANCE_PLAYS`, or while a `CHANCE_ON_PLAY` or `CHANCE_SELF` card, or in Riftclash a frozen minion, is on the
battlefield (a spell, a heal or a Battlecry may set it off). An attack is chance when its attacker or target is a
`CHANCE_SELF` card or, in Riftclash, frozen. Every play, Hero Power and attack is chance while the opponent has a
Secret in play or a `CHANCE_BOARD` card is on the battlefield. The sets are measured by
`tests/ai/hearthstone/chance_census.py` and written into the port; `test_chance.py` remeasures them. The census
plays each served card and Hero Power in two worlds dealt for the seat (chance when the state's RNG is read, a
card is drawn, or the views after differ), and puts each served minion and weapon on either side of the board
under fixed probes (attacks by it, into it and elsewhere, a Wisp summoned, an Arcane Shot at it and at the enemy
hero, a Circle of Healing): a card answering a probe that does not name it (the summon) is `CHANCE_BOARD`, one
answering only attacks that name it and spells is `CHANCE_SELF`, one answering only the spell probes is
`CHANCE_ON_PLAY`.

- `CHANCE_PLAYS` (61): Absolute Zero, Analyze Formula, Ancient of Lore, Animal Companion, Apprentice Caster,
  Arcane Intellect, Arcane Missiles, Aureole Wayfinder, Avenging Wrath, Azure Drake, Blood Sigil, Brawl, Chain
  Lightning, Crystal Archive, Doomguard, Fan of Knives, Forked Lightning, Frost Spike, Glacial Insight, Glacial
  Tomb, Gold Curse, Golden Rain, Grimoire Archive, Heiter's Benediction, Heiter, Priest of the Goddess, Inferno
  Wave, Kraft, Roadside Monk, Lay on Hands, Life Tap, Lightning Storm, Mass Dispel, Mortal Coil, Multi-Shot,
  Nourish, Power Word: Shield, Pyroclasm, Rift Bolt, Rift Firehound, Rift Sight, Rift Walker, Searing Rift,
  Shield Block, Singe, Slam, Soulfire, Spell Echo, Sprint, Starfire, Stark, Breakthrough, Starving Buzzard,
  Stormrift Apex Dragon, Succubus, Thoughtsteal, Totemic Call, Tracking, Void Barrier, Void Drain, Void Seer,
  Voidfrost Dragon, Whiteout Protocol, Wrath.
- `CHANCE_BOARD` (1): Knife Juggler.
- `CHANCE_SELF` (5): Abyssal Lurker, Frost Wisp, Loot Hoarder, Sylvanas Windrunner, Void Sprite.
- `CHANCE_ON_PLAY` (27): Blizzard Golem, Ember Channeler, Glacial Hourglass, Glacial Sentinel, Glaciel's Avatar,
  Ignis Ascendant, Kindling Imp, Northshire Cleric, Pyroclasm Adept, Pyroclasm Drake, Rift Behemoth, Rift
  Berserker, Rift Colossus, Rift Firehound, Rift Spark Elemental, Rift Walker, Rift Watcher, Riftborn Phoenix,
  Storm Acolyte, Storm Herald, Stormrift Apex Dragon, Stormrift Phoenix, Void Anchor, Void Seer, Voidcrystal
  Golem, Voidfrost Dragon, Volatilerift Mage.
- `CHANCE_FROZEN`: riftclash (Frozen Tribute draws when a frozen minion dies).

The first rule (`8ba966ded`) made every action chance while any of the 33 watched cards stood on the board: 319 of
500 chance actions in the four legacy games were deterministic in all 8 worlds, each a re-plan, and Riftclash and
Stormrift Hard turns read 3.46 s at p95 on the suite box (4 games each; `<scratch>/hd/w6/HS-9/box1/`). The rule
by what sets a card off (`bcf527078`) leaves 374 chance actions, 193 of them quiet: 136 plays while a
`CHANCE_ON_PLAY` or `CHANCE_SELF` card stood by without being set off, 32 Analyze Formula without the three
shards, 13 attacks on a `CHANCE_SELF` card that did not die, 6 frozen-minion plays, 3 Knife Juggler, 2 opposing
Secrets, 1 Mortal Coil. Each costs a re-plan, never a wrong line.

### The redeal

1. The opponent's Secrets in play: each slot takes a Secret from its unseen Secrets (hand, library and the
   slots, sorted by name and id, shuffled, no name twice); a displaced Secret takes the dealt one's place.
   Objects move between zones; their interceptors (registered in every zone, live only on the battlefield)
   come with them, and a dealt Freezing Trap returns the attacker (`test_redeal.py`).
2. `redeal_pools(fork, seat, rng, [[library_<seat>], [hand_<opp>, library_<opp>]], pinned)`, which reseeds
   `state._rng`.
3. Pinned: a card in the opponent's hand whose last arrival there was a ZONE_CHANGE from the battlefield,
   graveyard or exile (Sap, Freezing Trap), and a card dealt into it before the game started (The Coin: no
   draw or move brought it, and it was made before GAME_START). A card an effect made in that hand mid-game is
   not pinned (pooled).
4. Cost at turn 8: 0.055 ms p50, 0.066 ms p95 of reference CPU.

### The evaluation and the threat (`features.py`, `weights.json`)

The seat's minus the opponent's, unless named; each weight's reason is in `weights.json`'s `fit`:

| Feature | Weight | |
|---|---|---|
| health | 1.0 | hp(life + armor) = 10 sqrt(x): 0.9 a point at 30, 2.5 at 4 |
| board_attack | 1.0 | current Attack, the unit |
| board_health | 0.8 | current Health after damage |
| minions | 1.0 | per body |
| taunt | 0.3 | per point of Health behind Taunt |
| divine_shield | 0.8 | per point of Attack behind a shield |
| windfury | 0.5 | per point of Attack with Windfury |
| stealth | 1.0 | per minion |
| deathrattle | 1.5 | per minion with one (none once silenced) |
| engines | 3.0 | per minion of `ENGINES` (measured by the census: changes its neighbours, what other cards do, or itself as they act) |
| hand | 2.5 | per card |
| weapon | 0.6 | attack times durability |
| race | 2.0 | the opponent's clock minus the seat's, turns, each capped at 10, the difference at 5 |
| fatigue | 1.0 | next fatigue damage, once a library is empty |
| unspent | -0.6 | mana left once the seat's turn ended |
| overload | -1.0 | mana locked next turn |
| secrets | -2.0 | opposing Secrets |
| held_removal | 9.0 | hold-hinted cards in hand while the opponent's list hides a minion of printed Attack + Health 10 or more |

`ENGINES` (48, beside `CHANCE_BOARD`'s minions): Abyssal Lurker, Armorsmith, Auchenai Soulpriest, Azure Drake,
Blizzard Golem, Dire Wolf Alpha, Eisen, Wall of the Past, Ember Channeler, Flametongue Totem, Frost Wisp,
Frothing Berserker, Glacial Hourglass, Glacial Sentinel, Glaciel's Avatar, Ignis Ascendant, Kindling Imp, Knife
Juggler, Kobold Geomancer, Loot Hoarder, Macht, Golden General, Mana Wyrm, Molten Overseer, Northshire Cleric,
Pyroclasm Adept, Pyroclasm Drake, Rift Behemoth, Rift Berserker, Rift Colossus, Rift Firehound, Rift Spark
Elemental, Rift Walker, Rift Watcher, Riftborn Phoenix, Sorcerer's Apprentice, Storm Acolyte, Storm Herald,
Stormrift Apex Dragon, Stormrift Phoenix, Stormwind Champion, Sylvanas Windrunner, Timber Wolf, Void Anchor, Void
Matrix, Void Seer, Void Sprite, Voidcrystal Golem, Voidfrost Dragon, Volatilerift Mage. The engine term is beyond
the brief's list (from `hearthstone.md` §4, "engine minions"): without it the bot went face past Knife Juggler
(`hearthstone-kill-the-knife-juggler`). End-of-turn engines (Mana Tide Totem, Imp Master) are not measured: no
probe ends a turn.

The threat: the opponent's damage next turn, its ready minions' Attack (not frozen, Windfury twice) past the
seat's Taunt Health, its weapon, and the burn of its hand in the world plus its Hero Power, as many as next
turn's mana pays, most damage per mana first; scored 300 when it reaches the seat's life + armor, else 0.5 x
(hp(ehp) - hp(ehp - damage)). A card's burn is measured once per process (`face_damage`: played at the enemy
hero in an empty position, a Charge minion then attacking): Fireball 6, Frostbolt 3, Fireblast 1, Steady Shot 2,
Doomguard 5, Soulfire 4, Lava Burst 5. The evaluation costs 0.06 ms and the threat 0.3 ms of this Mac's CPU.

### The bot (`bot.py`)

- **Prior** (higher first; it forks nothing): an attack at the enemy hero when the ready damage reaches its
  health and no Taunt stands (1000), a play whose burn kills (900), trades by what they kill less what they
  lose (300 +), plays by mana (200 + cost), attune (250), Hero Power (150), other face attacks (100 +), End
  turn last. The brief's "evaluation after one apply" is not used: it costs a fork per child, and the lethal
  pass asks the order at each node it visits (a 20-child node costs 60 ms more per visit; measured in the
  profile of one Hard plan, where forks are 0.75 of 1.03 s).
- **Places** (`Places`, a port wrapper): a minion's play is one child at the right end unless the played card's
  text or an own minion's says "adjacent". Over 4 pairs of Hard against legacy (run seed 101's first deals,
  this Mac, at `bcf527078`) it left out 4,423 of 77,552 listed actions (5.7%): a child the beam does not copy
  when the node is expanded, and a replay match it does not need. The ladder's box runs do not count it. The
  same 4 pairs: 172 plans in 81 turns, 2 a turn at the median and 5 at most, a turn p50 0.50 s, p95 1.58 s.
- **BUDGETS**: Hard `Budget(96, beam 8, worlds 4, replays 3)`, Regular `Budget(96, beam 4, worlds 2, replays 2)`.
  Set from the measured costs (`bot.py`'s docstring): a copy with its digest, list and scores 4-8 ms; 2 plans a
  turn at the median, up to 7, since every chance action ends a plan's `execute`. Beam 4 lost the two-Raptor
  kill of Sylvanas (the first Raptor dies for nothing alone); beam 8 keeps it. Against legacy (4 pairs, run seed
  101, this Mac): 96/8/4/3 a turn p50 0.53 s, p95 1.88 s; 128/8/4/4 p95 2.17 s (within a third of 3 s);
  96/4/4/3 p95 1.89 s. Both tiers keep 96 search nodes: under 96 a turn's cap binds (CORE-5) and the rest of a
  turn plays the first listed action. Hard equals PLAN's Regular preset.
- **Hints** (`hints.json`): `{"timing": "hold", "role": "hard removal", "sha256": ...}` for Assassinate, Execute,
  Hex, Mind Control, Polymorph and Shadow Word: Death. The rule (`test_hints.py`): played at a single enemy
  minion (a damaged 6/7 Ogre in the census position), it destroys it not by damage, transforms it into another
  minion, or takes it. Aldor Peacekeeper (Attack to 1, a TRANSFORM event with no new minion) and Sap (it returns
  the minion to the hand) are left out; Siphon Soul and Naturalize are in no served deck.

### The registry (`registry.py`)

- Rungs: `random`, `legacy` (`HearthstoneAIAdapter("hard")`, frozen), `legacy-medium`, `regular`, `hard`.
- Pairings (39): the 36 pairs of two different Vanilla classes (the server deals no mirror) and Riftclash,
  Stormrift and Frierenrift's two decks against each other, the variant's modifiers installed.
- Deal: `_play_case`'s, with `state.rng_seed` the seed and every opening hand kept until HS-12.
- Play: all-legacy games run the server's loop (`run_turn`); otherwise the port loop (`bench.play_port`'s,
  but a legacy seat's End turn is not applied when its turn already ended the game); a legacy seat plays its
  whole turn with `take_turn` on the true game at its `main` decision, then answers End turn.
- `CAPS = Caps(turns=63, decisions=263)`: 1.5 x the longest legacy game, 42 turns (legacy against
  legacy-medium, 39 pairs, run seed 101; HS-7's proof 6 reached 28), and 1.5 x the most calls in one game, 175
  (random against random, 78 pairs, run seed 7). The step-9 runs reached at most 37 turns and 86 calls.

## The cost table

`tests/ai/hearthstone/test_fork.py::test_the_cost_table`, ms of CPU on the reference machine (each sample
converted by a calibration taken right before it), random-legal games at seed 7, this Mac at `nice -n 10`:

| Pairing | Turn | Actions | Fork p50 | Fork p95 | Deep copy | Step p50 | Step p95 |
|---|---|---|---|---|---|---|---|
| Mage–Warrior | 4 | 2 | 1.78 | 2.52 | 4.16 | 0.31 | 0.35 |
| Mage–Warrior | 8 | 9 | 1.85 | 2.55 | 4.24 | 0.45 | 0.51 |
| Mage–Warrior | 12 | 12 | 1.96 | 2.66 | 4.76 | 0.61 | 0.71 |
| Riftclash | 4 | 5 | 2.12 | 2.86 | 4.18 | 0.49 | 0.65 |
| Riftclash | 8 | 8 | 2.17 | 3.09 | 4.53 | 0.86 | 0.99 |
| Riftclash | 12 | 18 | 2.69 | 3.02 | 4.77 | 1.24 | 1.45 |
| Frierenrift | 4 | 6 | 2.04 | 2.86 | 4.33 | 0.24 | 0.32 |
| Frierenrift | 8 | 8 | 2.06 | 2.84 | 4.34 | 0.55 | 0.64 |
| Frierenrift | 12 | 12 | 2.13 | 2.82 | 4.61 | 0.33 | 0.40 |

The legacy game's fork through `fork_cost` (fork ms here, deep copy here, fork per deep copy, reference ms):
turn 4 2.03, 5.13, 0.40, 1.78; turn 8 2.22, 4.94, 0.45, 1.99; turn 12 2.45, 5.38, 0.43, 1.97. A redeal 0.057 ms
p50, 0.062 ms p95. (Read at `bcf527078`; at `72d48dbab` the cells were within 20% of these.)

## The positions

`test_bot_puzzles.py`, bot seed `seed_for(1, <id or twin>, s)`. The legacy bot's first action is read by
`<scratch>/hd/w6/HS-9/probes/legacy_puzzles.py` (its engine calls spied, hard tier).

| Position | Class | Hard s0 | Hard s1-4 | Regular | Legacy |
|---|---|---|---|---|---|
| taskmaster-spares-mirror-images | blunder | pass | 4/4 | pass | pass |
| attack-the-mirror-image-taunt | blunder | pass | 4/4 | pass | pass |
| full-hand-plays-the-minion | blunder | pass | 4/4 | pass | pass |
| lethal-board-plus-fireball | play_well | pass | 4/4 | pass | pass |
| polymorph-the-taunt-for-lethal | play_well | pass | 4/4 | pass | pass |
| spend-the-mana-on-three-and-two | play_well | pass | 4/4 | pass | fail (Chillwind Yeti) |
| hunter-steady-shot-face | play_well | pass | 4/4 | pass | pass |
| kill-the-knife-juggler | play_well | pass | 4/4 | pass | pass |
| attack-before-execute | play_well | pass | 4/4 | pass | pass |
| hold-polymorph-threat-in-hand | play_well | pass | 4/4 | pass | pass |
| hold-polymorph-threat-in-library | play_well | pass | 4/4 | pass | pass |
| flamestrike-the-wide-board | play_well | pass | 4/4 | pass | fail (Boulderfist Ogre) |
| equality-before-consecration | play_well | pass | 4/4 | pass | pass |
| warlock-life-tap | play_well | pass | 4/4 | pass | pass |
| riftclash-kill-the-unfrozen-taunt | play_well | pass | 4/4 | pass | fail (the frozen Sentinel) |
| attack-before-execute-past-a-damaged-minion (new) | play_well | pass | 4/4 | pass | fail (Execute on the Crocolisk) |

Every position at Hard takes 0.1-0.7 s of this Mac's CPU. The twin `hold-polymorph` gets one action (Water
Elemental). Before the engine term, Hard seed 0 failed `kill-the-knife-juggler` (it attacked the Hunter's face:
4 damage at 25 scored above the trade); fixed in the bot, not the position.

**Position added** (`puzzles.yaml`, for the coordinator): the legacy bot passes
`hearthstone-attack-before-execute` (Execute has no target until the attack, so its first action is the attack
anyway), so it does not hold PLAN §4.14 item 41's finding. `hearthstone-attack-before-execute-past-a-damaged-minion`
does: the same Warrior against Druid, with a damaged River Crocolisk beside the Ironbark Protector, so Execute
has a target before the attack. Note line: `docs/draft-door/games/hearthstone.md` line 28, "Attack before
casting a spell when the attack sets it up: Cruel Taskmaster or Whirlwind damage enables Execute". Expect
Kor'kron Elite attacks the Ironbark; avoid any Execute first. Legacy plays Execute on the Crocolisk; the new bot
attacks, then Executes the Ironbark (`test_bot.py::test_it_attacks_the_ironbark_before_it_executes_it`).

## The first reading

On the suite box at its low priority (`nice -n 19 ionice -c3`), one run at a time, through
`<scratch>/hd/w6/HS-9/remote_ladder.sh` (a copy of `remote_suite.sh` whose run line is `scripts/ladder.py run
--game hearthstone ...`), at `bcf527078`. The code head `a925fd47b` changes only which names of the turn
manager's step bodies are coroutines; the port and the bots call the same bodies, so these games are its games. Times are ms of CPU on the reference machine through
`bench`'s meter (`timing.reference.matches: true`: cloudpickle 3.1.2 and Python 3.12 on the box). Results in
`<scratch>/hd/w6/HS-9/box/`; the first reading, at `72d48dbab` before the chance rule's second measurement, in
`<scratch>/hd/w6/HS-9/box1/`.

| Run | Command (`scripts/ladder.py run --game hearthstone ...`) | Share [95% interval] | Games | Box load (1 min) |
|---|---|---|---|---|
| Hard against legacy | `--a hard --b legacy --pairs 48 --run-seed 101` | 0.781 [0.708, 0.854] | 75 won, 21 lost, 0 drawn, 0 errors | 3.0-5.4 |
| Hard against random-legal | `--a hard --b random --pairs 20 --run-seed 102` | 1.000 [1.000, 1.000] | 40 won | 2.9-3.1 |
| Hard against Regular | `--a hard --b regular --pairs 48 --run-seed 103` | 0.573 [0.510, 0.635] | 55 won, 41 lost, 0 errors | 1.9-3.1 |

Causes: every game ended with a hero at 0 but 2 by fatigue (Hard against Regular); no cap was reached (the
longest game 46 turns and 169 calls, caps 63 and 263); no error.

Hard against legacy, per deck (Hard's paired share over the pairs whose pairing holds the deck; no deck flagged):
Mage 0.719 (16 pairs), Warrior 0.700 (10), Hunter 0.750 (10), Paladin 0.833 (9), Priest 0.833 (9), Rogue 1.000
(9), Shaman 0.944 (9), Warlock 0.722 (9), Druid 0.778 (9), Riftclash Pyromancer and Cryomancer 1.000 (1), Stormrift
Pyromancer and Cryomancer 0.500 (1), Frierenrift Frieren and Macht 0.000 (1: Hard lost both games of the pair).
Against Regular: Mage 0.531, Warrior 0.600, Hunter 0.450, Paladin 0.667, Priest 0.500, Rogue 0.556, Shaman 0.556,
Warlock 0.611, Druid 0.667, Riftclash 0.500, Stormrift 1.000, Frierenrift 0.500.

Time (ms of CPU on the reference machine; every Hearthstone decision is a `main`, so no "other" decision exists):

| Run | Hard calls | Call p50 | Call p95 | Hard turns | Turn p50 | Turn p95 |
|---|---|---|---|---|---|---|
| Hard against legacy | 3,159 | 22.0 | 483.0 | 884 | 413.9 | 1,492.6 |
| Hard against random-legal | 1,008 | 0.9 | 465.0 | 296 | 342.2 | 1,197.1 |
| Hard against Regular (Hard's calls) | 4,192 | 0.7 | 491.3 | 1,162 | 429.5 | 1,331.7 |
| Regular in that run | 4,203 | 0.6 | 441.7 | 1,155 | 331.8 | 1,141.5 |

Per variant (`<scratch>/hd/w6/HS-9/variant_times.py`: Hard against legacy at run seed 101, 2 pairs of each
variant's pairing and of the first three Vanilla pairings, the same deals and bot seeds as `bench.run`'s first
indexes, one meter per variant; box load 0.0-1.1):

| Variant | Games (Hard won) | Hard turns | Turn p50 | Turn p95 |
|---|---|---|---|---|
| Vanilla (Mage against Warrior, Hunter, Paladin) | 12 (8) | 109 | 419 | 1,133 |
| Riftclash | 4 (4) | 45 | 879 | 2,448 |
| Stormrift | 4 (2) | 49 | 498 | 1,795 |
| Frierenrift | 4 (1) | 45 | 289 | 709 |

Riftclash's p95 is within a third of 3 s, so it is to be read on the reference machine (PLAN §4.2), on more than
4 games. Before the chance rule's second measurement (`72d48dbab`) Riftclash and Stormrift read 3.46 s; that
reading is why the rule changed.

Against the bar's numbers (HS-11 reads the bar; these are tuning seeds): criterion 1 asks 0.60 with the lower
bound at 0.55 over 200 pairs (here 0.781 [0.708, 0.854] over 48); 3a asks 0.95 against random-legal, read on
1,000 held-out pairs (here 1.000 over 20); 3b asks 0.55 against Regular with the lower bound above 0.50 (here
0.573 [0.510, 0.635] over 48, close to the line). What HS-11 should look at first: Frierenrift (Hard lost 3 of 4
games against legacy in the per-variant run and both games of the pair in the 48-pair run: attunes and shards are
valued by no feature), then the gap to Regular (the tiers differ only by beam and worlds at 96 search nodes, and
most plans execute one action, which narrows what a wider beam buys; a guess, not measured).

## Tests

All new ids pass at the head (proof 2):

- `tests/ai/hearthstone/test_port.py` (15): `test_every_served_hero_names_one_deck`,
  `test_every_listed_action_applied_on_a_fresh_fork_answers_ok[vanilla|riftclash|frierenrift]`,
  `test_the_actions_carry_the_lists_ids_kinds_and_fields`, `test_a_refused_action_changes_nothing`,
  `test_disabled_actions_give_the_rules_reason`, `test_end_turn_gives_the_next_seats_main_with_its_mana_and_draw_done`,
  `test_frierenrift_attunes_through_apply`, `test_run_sync_raises_when_a_coroutine_suspends`,
  `test_swipe_is_listed_at_every_enemy_character` (HS-7b), `test_the_view_holds_no_hidden_card`,
  `test_outcome_names_a_hero_at_0_and_fatigue`, `test_known_lists_are_the_served_lists_of_the_heroes`,
  `test_the_pairings_are_the_served_ones`: the port's contract (step 2).
- `test_chance.py` (3): `test_the_ports_sets_are_the_measured_ones`,
  `test_every_action_that_drew_or_read_the_rng_was_marked_chance`,
  `test_a_chance_action_deterministic_in_every_world_is_one_the_board_marks` (step 3).
- `test_fork.py` (5): `test_closures_point_only_into_the_fork`, `test_stepping_a_fork_two_turns_leaves_the_original`,
  `test_the_fork_at_turn_8_is_cheap`, `test_a_fork_of_a_game_a_live_session_holds_cuts_the_session_and_plays_on`,
  `test_the_cost_table` (step 4).
- `test_redeal.py` (8): `test_no_world_keeps_a_librarys_top_five_or_the_rng[0|1]`,
  `test_a_secret_slot_is_dealt_from_the_unseen_secrets`, `test_a_secret_dealt_into_play_springs_on_its_trigger`,
  `test_two_games_the_seat_cannot_tell_apart_deal_one_world`, `test_a_returned_minion_and_the_coin_stay_in_the_opponents_hand`,
  `test_the_redeal_cost`, `test_a_decision_is_the_active_seats_main` (step 4).
- `test_replay.py` (4): `test_one_game_replays_the_same_in_two_processes[random|regular]`,
  `test_the_same_seeds_give_the_same_choices[random|regular]` (step 4; the new bot added in step 6).
- `test_hints.py` (4): `test_every_card_the_rule_finds_has_an_entry_and_no_other`, `test_no_entry_is_stale`,
  `test_a_changed_text_or_stat_makes_an_entry_stale`, `test_each_role_is_what_its_card_does_on_a_fork` (step 6).
- `test_bot.py` (10): `test_the_evaluation_prefers_a_board_that_kills_first`,
  `test_the_threat_counts_a_fireball_in_the_worlds_hand_against_a_hero_at_6` (step 5);
  `test_lethal_on_board_is_found`, `test_a_lethal_that_needs_one_worlds_draw_is_refused`,
  `test_the_same_view_gets_the_same_choice`,
  `test_it_attacks_the_ironbark_before_it_executes_it[hearthstone-attack-before-execute|...-past-a-damaged-minion]`
  (§4.14 item 41), `test_no_action_after_sylvanas_takes_a_minion_is_refused` (HS-7b's step 0),
  `test_a_hard_game_against_legacy_finishes_with_no_error`, `test_bot_against_bot_games_send_no_refused_action` (step 6).
- `test_registry.py` (7): `test_bench_loads_the_registry`, `test_one_pair_against_legacy_finishes_with_no_error[random|legacy|legacy-medium|regular|hard]`,
  `test_the_deals_of_one_seed_are_equal_under_two_hash_seeds` (step 7).
- `test_bot_puzzles.py` (97): `test_hard_plays_the_position[<16 ids>]`,
  `test_hard_plays_the_position_at_other_seeds[<16 ids>-1..4]`, `test_regular_plays_the_position[<16 ids>]`,
  `test_a_twin_group_gets_one_action[hold-polymorph]` (step 8).
- `tests/ai/hearthstone/test_puzzles.py` (not mine) gains the new position's parametrized ids, which pass.

No test is deleted. No bug in existing code was fixed, so no regression test runs at the cut: step 1 is a
refactor proved by unchanged digests, recording and legacy ladder JSON; everything else is new code.

## What the brief asked that I did not do

- **The prior** is a static order, not "the evaluation after one apply" (cost; "As built", "The bot").
- **Per-variant time** comes from a separate box run (under "The first reading"), not from the three runs: the
  bench's JSON aggregates timing over all pairings. In the 48-pair runs each variant's pairing is one pair.
- **Hard against random-legal** ran 20 pairs, which at 39 pairings reach only Vanilla pairings.
- **The place rule's saving** is counted on 4 pairs on this Mac, not on the box runs.
- **Proof 1's pytest** shows the five recording failures the cut has.
- **suite_diff** ran twice. The first run (at `0ddcfbf8c`) found 5 tests of
  `tests/test_hearthstone_codex_playtest.py` passing at the base and failing at the head: step 1 had made
  `_emit_turn_start`, `_emit_turn_end` and `_run_main_phase_start` synchronous, and the codex harness awaits them.
  `a925fd47b` fixed it; the second run (above) has no changed id. Both runs' local `ssh` sat on a connection after
  the box had finished (the box showed no process of the run); I stopped that `ssh` by its process id and copied
  the three files with `rsync`, and wrote `after.head` with the prompt's `git rev-parse HEAD`.
- **Step 9** ran twice: at `72d48dbab` (`<scratch>/hd/w6/HS-9/box1/`: Hard against legacy 0.802 [0.729, 0.875],
  against random-legal 1.000, against Regular 0.531 [0.458, 0.604], Riftclash and Stormrift turns 3.46 s at p95),
  then at `bcf527078` after the chance rule's second measurement (the tables above).

## Breaks for others

- HS-11: the chance rule still over-marks (193 of 374 chance actions quiet in 8 worlds, 136 of them plays beside
  a `CHANCE_ON_PLAY` or `CHANCE_SELF` card that was not set off), each a re-plan. Weights are hand-set.
- HS-11 / the core (PLAN §4.3): a chance action is scored in the search world's one outcome; when that outcome
  is bad the line falls out of the beam and is never replayed (a Sylvanas kill whose search world steals the
  Ogre). Replaying the top line per first action, or scoring chance children over worlds, is a core change.
- HS-13: `hs.py`'s `_moves` and the port's `_disabled` compute the same refusals; the swap can read the port's.
- `game.py` (no unit this wave): a synchronous `Game.attune_card` would replace the port's `run_sync` of a
  coroutine that awaits nothing; I would have used one.
- The coordinator: `tests/ai/hearthstone/test_chance.py` takes 101 s on this Mac at `nice -n 10` (the census
  plays every served card); its time on the box is in the suite run (155 s for `test_the_ports_sets_are_the_measured_ones` in the first box run; under five minutes, so not `slow`).
