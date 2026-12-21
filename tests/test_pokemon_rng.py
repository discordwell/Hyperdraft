"""Pokemon shuffles and coin flips draw from the game state's RNG.

Every shuffle and flip of the Pokemon rules comes from ``_get_rng(state)``,
which is built once from ``state.rng_seed`` (seeded from one draw of the global
``random`` when that is ``None``).
So one seed deals one game, whatever else draws from Python's global ``random``
and whatever ``PYTHONHASHSEED`` is. The ladder's paired seeds and
``fork_for_seat``'s reseed of ``state._rng`` rely on that.

The import guard leaves out ``src/cards/pokemon/_helpers.py`` and
``src/cards/pokemon/beyond/**`` (the Beyond Ravnica pool stays as it is, the
owner's ask 6), and ``src/ai/pokemon/**`` (the legacy bot's own noise, deleted
with the bot).
"""

import ast
import asyncio
import copy
import functools
import json
import os
import random
import subprocess
import sys
from enum import Enum
from pathlib import Path

from src.ai.core.fork import game_ids, renumber
from src.ai.pokemon.adapter import PokemonAIAdapter
from src.cards.pokemon.sv_starter import make_fire_deck, make_water_deck
from src.engine.game import Game, make_pokemon
from src.engine.pokemon_combat import PokemonCombatManager
from src.engine.pokemon_status import apply_status, run_checkup
from src.engine.types import EventType, PokemonType, ZoneType

ROOT = Path(__file__).resolve().parents[1]
MAX_TURNS = 120
RULES_FILES = (
    "src/engine/pokemon_turn.py",
    "src/engine/pokemon_combat.py",
    "src/engine/pokemon_status.py",
    "src/engine/pokemon_energy.py",
    "src/engine/pokemon_legal_actions.py",
    "src/cards/pokemon/sv_starter.py",
    "src/cards/pokemon/_tool_helpers.py",
)


# =============================================================================
# A whole seeded game as an id-free transcript
# =============================================================================

def _plain(value):
    """``value`` as JSON plus sets: enums by name, other objects by type name."""
    if isinstance(value, Enum):
        return value.name
    if value is None or isinstance(value, (str, bool, int, float)):
        return value
    if isinstance(value, dict):
        return {str(_plain(k)): _plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, (set, frozenset)):
        # renumber sorts a set after it renumbers the ids inside, so the
        # order never depends on raw id values.
        return {json.dumps(_plain(v), sort_keys=True) for v in value}
    return type(value).__name__


def _events(events):
    return [[e.type.name, _plain(e.payload), e.source] for e in events]


def _board(game):
    state = game.state

    def name(obj_id):
        obj = state.objects.get(obj_id)
        return obj.name if obj else obj_id

    in_play = []
    for zone in state.zones.values():
        if zone.type in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH):
            for obj_id in zone.objects:
                obj = state.objects[obj_id]
                in_play.append([obj_id, obj.state.damage_counters,
                                set(obj.state.status_conditions)])
    return {
        "zones": {key: [name(i) for i in zone.objects] for key, zone in state.zones.items()},
        "in_play": in_play,
        "prizes": {pid: p.prizes_remaining for pid, p in state.players.items()},
    }


async def _play(game):
    ids = set(game_ids(game))
    rows = [["setup", _events(await game.turn_manager.setup_game()), _board(game)]]
    ids |= game_ids(game)
    for turn in range(MAX_TURNS):
        if game.is_game_over():
            break
        rows.append([turn, _events(await game.turn_manager.run_turn()), _board(game)])
        # Objects leave state.objects mid-game (an evolution card, a Rare
        # Candy Stage 2), so ids are gathered after every turn.
        ids |= game_ids(game)
    return renumber(rows, ids)


def play_transcript(seed, global_seed):
    """One Fire against Water game, "ultra" bot on both seats, renumbered.

    "ultra" is the only profile with no random factor and no mistakes, so the
    bot's draws from the global ``random`` cannot move the game.
    """
    game = Game(mode="pokemon")
    game.state.rng_seed = seed
    fire = game.add_player("Fire")
    water = game.add_player("Water")
    game.setup_pokemon_player(fire, make_fire_deck())
    game.setup_pokemon_player(water, make_water_deck())
    game.turn_manager.set_ai_handler(PokemonAIAdapter(difficulty="ultra"))
    game.turn_manager.set_ai_player(fire.id)
    game.turn_manager.set_ai_player(water.id)
    random.seed(global_seed)
    return asyncio.run(_play(game))


_RUNNER = (
    "import json, sys\n"
    "from tests.test_pokemon_rng import play_transcript\n"
    "print(json.dumps(play_transcript(int(sys.argv[1]), int(sys.argv[2]))))\n"
)


@functools.lru_cache(maxsize=None)
def _transcript(seed, hash_seed, global_seed):
    """``play_transcript`` in a fresh process with ``PYTHONHASHSEED=hash_seed``."""
    env = {**os.environ, "PYTHONPATH": str(ROOT), "PYTHONHASHSEED": str(hash_seed)}
    out = subprocess.run(
        [sys.executable, "-c", _RUNNER, str(seed), str(global_seed)],
        cwd=ROOT, env=env, capture_output=True, text=True, check=True, timeout=300,
    ).stdout
    # Importing src prints set-loading lines; the transcript is the last line.
    return json.loads(out.strip().splitlines()[-1])


def _first_difference(a, b):
    for i, (row_a, row_b) in enumerate(zip(a, b)):
        if row_a != row_b:
            return f"row {i} differs: {json.dumps(row_a)[:300]} != {json.dumps(row_b)[:300]}"
    if len(a) != len(b):
        return f"lengths differ: {len(a)} != {len(b)}"
    return None


def test_a_seeded_game_does_not_follow_the_global_random():
    for seed in (1, 2, 3):
        first = _transcript(seed, hash_seed=1, global_seed=1)
        second = _transcript(seed, hash_seed=2, global_seed=2)
        difference = _first_difference(first, second)
        assert difference is None, f"seed {seed}: {difference}"


def test_another_seed_deals_another_game():
    one = _transcript(1, hash_seed=1, global_seed=1)
    two = _transcript(2, hash_seed=1, global_seed=1)
    assert _first_difference(one, two) is not None, "seeds 1 and 2 dealt one game"


# =============================================================================
# The status flips, which whole games do not reach
# =============================================================================

TARGET = make_pokemon(
    name="Target", hp=300, pokemon_type=PokemonType.COLORLESS.value,
    attacks=[{"name": "Tackle", "cost": [{"type": "C", "count": 1}],
              "damage": 10, "text": ""}],
    retreat_cost=1,
)


def _position(rng_seed, conditions):
    """Two 300 HP Actives; the first player's carries ``conditions``."""
    game = Game(mode="pokemon")
    game.state.rng_seed = rng_seed
    objects = []
    for name in ("P1", "P2"):
        player = game.add_player(name)
        objects.append(game.create_object(
            TARGET.name, player.id, ZoneType.ACTIVE_SPOT,
            copy.deepcopy(TARGET.characteristics), TARGET,
        ))
    for condition in conditions:
        apply_status(objects[0].id, condition, game.state)
    return game, objects[0]


def _flips(rng_seed, global_seed):
    """The burn, sleep and confusion flips of one rng seed."""
    game, active = _position(rng_seed, ("burned", "asleep"))
    random.seed(global_seed)
    checkup = run_checkup(game.state)
    burn = [e.payload["result"] for e in checkup
            if e.type == EventType.PKM_COIN_FLIP and e.payload["reason"] == "burn_cure"]
    sleep = [e.payload["flip_result"] for e in checkup
             if e.type == EventType.PKM_CHECKUP_SLEEP]

    game, active = _position(rng_seed, ("confused",))
    random.seed(global_seed)
    attack = PokemonCombatManager(game.state).declare_attack(active.id, 0)
    confusion = [e.payload["result"] for e in attack
                 if e.type == EventType.PKM_COIN_FLIP and e.payload["reason"] == "confusion"]

    assert len(burn) == len(sleep) == len(confusion) == 1
    return {"burn": burn[0], "sleep": sleep[0], "confusion": confusion[0]}


def test_status_flips_follow_the_state_seed():
    by_global = {g: [_flips(seed, g) for seed in range(16)] for g in (1, 2)}
    assert by_global[1] == by_global[2]
    for site in ("burn", "sleep", "confusion"):
        assert {f[site] for f in by_global[1]} == {"heads", "tails"}, site


# =============================================================================
# The guard on the bug class
# =============================================================================

def test_pokemon_rules_never_import_random():
    found = []
    for rel in RULES_FILES:
        tree = ast.parse((ROOT / rel).read_text(), rel)
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                if any(alias.name.split(".")[0] == "random" for alias in node.names):
                    found.append(f"{rel}:{node.lineno}")
            elif isinstance(node, ast.ImportFrom):
                if node.level == 0 and node.module == "random":
                    found.append(f"{rel}:{node.lineno}")
    assert found == [], "draw from _get_rng(state), not the global random: " + ", ".join(found)
