"""Set each Minecraft puzzle position up as a real Minecraft game, from puzzles.yaml alone.

The interface is PUZ-schema's ("Setting a position up from data alone",
docs/draft-door/wave-2/PUZ-schema.md); docs/draft-door/wave-2/PUZ-mc.md adds what is
particular to Minecraft. ``p1`` and ``p2`` are the first and second players added. The
Minecraft adapter keeps that order (``ModeAdapter.shuffle_turn_order`` is not overridden), so
p1 moves on odd turns. Turns 1-2 are day, 3-4 night, and so on (``maybe_flip_day_night``).

The grid is ``state.minecraft_grid[pid][row][col]``. Row 2 is the front: an attack on a column
hits the occupant with the highest row first (``column_target`` walks rows 2, 1, 0). A
placement word is ``cell:<row>,<col>``, played as ``cell={"x": col, "y": row}``.

The Minecraft turn has no phases: one avatar action, plays, Worker mines and attack
declarations come in any order until the seat ends its turn. So a ``main`` and an ``attack``
decision list the same actions; the position takes the other good moves away. A ``block``
decision is the defender's, after the prelude declared the attack.

An action is legal when the engine function that ``MinecraftTurnManager.execute_action`` calls
for it accepts it on a fork (``src.ai.core.fork.fork``) and the move took effect:

- ``play_card``: ``minecraft.play_card``. The card left the hand; a grid card sits in its
  cell, a tool in its gear slot. An Action is offered with no target and with each permanent
  and each avatar as its one target (``target_id``); a column target resolves to one of those.
- ``assign_worker``: ``mine_biome(actor_id=...)``; the Worker tapped and the biome is mined.
- ``avatar_action``: ``mine_biome(avatar=True)``, ``explore_biome`` or
  ``avatar_attack(target_column=...)``; the avatar action is spent. An attack's ``targets``
  holds what the column resolved to. A bare ``target_id`` attack is not offered: the client
  sends a column, and the engine would let a bare id hit any object (report, MC-9).
- ``declare_attackers``: ``declare_attackers(..., auto_block=False)``, as the bot declares
  against a person (``minecraft_adapter.py``); every declared mob is attacking and the
  defender's block is pending. The declaration lists the mobs in battlefield order.
- ``declare_blockers``: ``declare_blockers``, each blocker in ``legal_blockers`` for which
  ``can_block`` holds, one attacker each; the combat resolved with exactly those blocks.
- ``end_turn``: always, at a ``main`` or ``attack`` decision.

``explore_biome`` (the server's MC_EXPLORE_BIOME) is the same engine call as an avatar
explore; the loader offers it once, as ``avatar_action`` with ``avatar: explore``.

``apply_now`` makes the same call on the real game, then the state-based check and
``handle_avatar_deaths`` that ``MinecraftTurnManager._run_human_turn`` runs after every action.
"""
from __future__ import annotations

import itertools
import random
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

import yaml

from src.ai.core.fork import fork
from src.cards.minecraft import MINECRAFT_STARTER_DECKS
from src.engine import minecraft as mc
from src.engine.game import Game
from src.engine.queries import get_toughness, has_ability
from src.engine.turn import Phase, Step
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, ZoneType

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
NAMES = {"p1": "Player", "p2": "AI Opponent"}
DECKS = tuple(MINECRAFT_STARTER_DECKS)
DECISIONS = ("main", "attack", "block")
TURN_KINDS = ("play_card", "assign_worker", "avatar_action", "declare_attackers", "end_turn")
DECISION_OF = {**{kind: "main" for kind in TURN_KINDS}, "declare_blockers": "block"}
KINDS = (*TURN_KINDS, "explore_biome", "declare_blockers")
GAME_KEYS = ("avatar", "target_column", "columns")
AVATAR_ACTIONS = ("mine", "explore", "attack")

SETUP_KEYS = {"seed", "turn", "phase", "day", "active", "players", "prelude"}
SEAT_KEYS = {"deck", "life", "materials", "gear", "oil", "avatar_action_used", "first_mine_used",
             "day_discount_used", "biomes", "grid", "mobs", "hand", "hand_random", "library",
             "graveyard"}
CARD_KEYS = {"card", "label"}
GRID_KEYS = CARD_KEYS | {"damage"}
MOB_KEYS = CARD_KEYS | {"tapped", "sick", "damage", "exhausted"}
BIOME_KEYS = {"name", "mined"}
GRID_CARD = {CardType.MC_STRUCTURE, CardType.MC_BLOCK}
MAX_DECLARATIONS = 400

# Each biome slot's line, from minecraft.py's STARTING_BIOMES and BIOME_UPGRADES.
BIOME_LINES = []
for _slot in mc.STARTING_BIOMES:
    _line, _name = [], _slot["name"]
    while _name:
        _line.append(_name)
        _name = (mc.BIOME_UPGRADES.get(_name) or {}).get("name")
    BIOME_LINES.append(tuple(_line))
BIOMES = {slot["name"]: slot for slot in mc.STARTING_BIOMES} | {
    b["name"]: b for b in mc.BIOME_UPGRADES.values()}


class PuzzleError(Exception):
    """The position cannot be built or read as written."""


@dataclass
class Built:
    game: Any
    seats: dict[str, str]
    labels: dict[str, str]
    seat: str
    decision: str
    names: dict[str, list[str]] = field(default_factory=dict)  # card name -> ids the setup listed
    where: dict[str, str] = field(default_factory=dict)        # placed id -> where the setup put it
    legal: Optional[list] = field(default=None, repr=False)    # legal_now, until apply_now


def load_document(path: Path = PUZZLES) -> dict:
    return yaml.safe_load(path.read_text())


def load_positions() -> list[dict]:
    return load_document()["positions"]


def is_day(turn: int) -> bool:
    """Turns 1-2 are day, 3-4 night, and so on (maybe_flip_day_night flips on turns 3, 5, 7...)."""
    return (turn - 1) // 2 % 2 == 0


# ---------------------------------------------------------------------------
# build
# ---------------------------------------------------------------------------

def build(position: dict) -> Built:
    setup = position["setup"]
    _check_keys(setup, SETUP_KEYS, "setup")
    decision = position["decision"]
    if decision not in DECISIONS:
        raise PuzzleError(f"the Minecraft loader builds no {decision!r} decision")
    if setup["phase"] != "main":
        raise PuzzleError("a Minecraft turn has one phase, main")
    if (position["seat"] == setup["active"]) != (decision in ("main", "attack")):
        raise PuzzleError(f"the {'active' if decision != 'block' else 'other'} seat takes a {decision} decision")

    # As routes/match.py's minecraft block: two players, then setup_minecraft_player for each.
    game = Game(mode="minecraft")
    players = {seat: game.add_player(NAMES[seat]) for seat in SEATS}
    for player in players.values():
        game.setup_minecraft_player(player, [])
    built = Built(game=game, seats={s: p.id for s, p in players.items()}, labels={},
                  seat=players[position["seat"]].id, decision=decision)

    rng = random.Random(setup["seed"])
    for seat in SEATS:
        _build_seat(built, seat, setup["players"][seat], rng)
    _set_turn(built, setup)
    game.state.rng_seed = setup["seed"]
    game.state._rng = None
    _get_rng(game.state)
    _check_invariants(built, setup)

    for step in setup.get("prelude") or []:
        step = dict(step)
        seat = step.pop("seat")
        kind = step.get("kind")
        if kind not in DECISION_OF or kind == "end_turn":
            raise PuzzleError(f"prelude step {kind!r} is not an action the loader applies")
        if (seat == setup["active"]) != (DECISION_OF[kind] == "main"):
            raise PuzzleError(f"prelude step {kind!r} is not {seat}'s to take")
        found = [a for a in _legal_for(built.game, built.seats[seat], DECISION_OF[kind])
                 if matches(a, step, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        _apply(built.game, built.seats[seat], found[0])
        for oid in built.where:
            built.where[oid] = _where(game.state, oid)

    _check_zones(built)
    combat = game.state.minecraft_combat or {}
    pending = combat.get("phase") == "declare_blockers"
    if pending != (decision == "block"):
        raise PuzzleError(f"a {decision} decision with {'a' if pending else 'no'} block pending")
    if pending and combat.get("defending_player") != built.seat:
        raise PuzzleError("the deciding seat is not the defender")
    if game.is_game_over():
        raise PuzzleError("the game is over")
    return built


def _check_keys(mapping: dict, allowed: set, where: str) -> None:
    unknown = set(mapping) - allowed
    if unknown:
        raise PuzzleError(f"{where}: unknown keys {sorted(unknown)}")


def _build_seat(built: Built, seat: str, spec: dict, rng: random.Random) -> None:
    _check_keys(spec, SEAT_KEYS, f"players.{seat}")
    game, pid = built.game, built.seats[seat]
    state, player = game.state, game.state.players[pid]
    key = spec["deck"]
    if key not in DECKS:
        raise PuzzleError(f"{seat}: {key!r} is not a served Minecraft deck")
    deck = MINECRAFT_STARTER_DECKS[key]()
    by_name = {cd.name: cd for cd in deck}
    left = Counter(cd.name for cd in deck)

    def place(entry: Any, zone: ZoneType, where: str, fields: set = CARD_KEYS, listed: bool = True):
        name, given = (entry, {}) if isinstance(entry, str) else (entry.get("card"), entry)
        _check_keys(given, fields, f"card {name!r}")
        if left[name] < 1:
            raise PuzzleError(f"{seat}: {name!r} is not in {key}, or every copy is already placed")
        left[name] -= 1
        cd = by_name[name]
        # As Game.add_card_to_library makes a dealt card; create_object fires no zone-change
        # event and registers the card's setup_interceptors.
        obj = game.create_object(name=name, owner_id=pid, zone=zone,
                                 characteristics=cd.characteristics, card_def=cd)
        if "label" in given:
            if given["label"] in built.labels:
                raise PuzzleError(f"label {given['label']!r} is used twice")
            built.labels[given["label"]] = obj.id
        if listed:
            built.names.setdefault(name, []).append(obj.id)
        built.where[obj.id] = where
        return obj, given

    for entry in spec.get("hand", []):
        place(entry, ZoneType.HAND, "hand")
    for entry in spec.get("graveyard", []):
        place(entry, ZoneType.GRAVEYARD, "graveyard")

    for entry in spec.get("mobs", []):
        obj, given = place(entry, ZoneType.BATTLEFIELD, "mobs", MOB_KEYS)
        if CardType.MC_MOB not in obj.characteristics.types:
            raise PuzzleError(f"{obj.name} is not a mob")
        obj.state.tapped = bool(given.get("tapped", False))
        obj.state.mc_exhausted = bool(given.get("exhausted", obj.state.tapped))
        obj.state.summoning_sickness = bool(given.get("sick", False))
        obj.state.damage = int(given.get("damage", 0))

    grid = state.minecraft_grid[pid]
    rows = spec.get("grid") or [[None] * mc.GRID_SIZE for _ in range(mc.GRID_SIZE)]
    if len(rows) != mc.GRID_SIZE or any(len(row) != mc.GRID_SIZE for row in rows):
        raise PuzzleError(f"{seat}: the grid is {mc.GRID_SIZE} rows of {mc.GRID_SIZE} cells")
    for row, cells in enumerate(rows):
        for col, entry in enumerate(cells):
            if entry is None:
                continue
            obj, given = place(entry, ZoneType.BATTLEFIELD, f"cell:{row},{col}", GRID_KEYS)
            if not obj.characteristics.types & GRID_CARD:
                raise PuzzleError(f"{obj.name} is not a Structure or a Block")
            # As play_card places one (minecraft.py, the MC_STRUCTURE/MC_BLOCK branch).
            obj.state.mc_grid_x, obj.state.mc_grid_y = col, row
            obj.state.summoning_sickness = False
            obj.state.damage = int(given.get("damage", 0))
            grid[row][col] = obj.id

    for slot, entry in (spec.get("gear") or {}).items():
        if slot not in ("weapon", "armor", "tool"):
            raise PuzzleError(f"{seat}: no gear slot {slot!r}")
        obj, _ = place(entry, ZoneType.BATTLEFIELD, f"gear:{slot}")
        if CardType.MC_TOOL not in obj.characteristics.types or obj.card_def.mc_tool_slot != slot:
            raise PuzzleError(f"{obj.name} is not {slot} gear")
        # As play_card equips one (the MC_TOOL branch).
        obj.state.mc_gear_slot = slot
        obj.state.summoning_sickness = False
        player.mc_avatar_gear[slot] = obj.id

    # The library: the listed cards on top, then the deck rest shuffled by seed, after
    # hand_random takes its cards off the front of that rest. The top is index 0.
    top = [place(entry, ZoneType.LIBRARY, "library")[0] for entry in spec.get("library", [])]
    rest = sorted(left.elements())
    rng.shuffle(rest)
    dealt = spec.get("hand_random", 0)
    if dealt > len(rest):
        raise PuzzleError(f"{seat}: hand_random {dealt} is more than the {len(rest)} cards left")
    for name in rest[:dealt]:
        place(name, ZoneType.HAND, "hand", listed=False)
    top += [place(name, ZoneType.LIBRARY, "library", listed=False)[0] for name in rest[dealt:]]
    state.zones[f"library_{pid}"].objects = [obj.id for obj in top]

    life = int(spec.get("life", 20))
    if not 0 < life <= player.max_life:
        raise PuzzleError(f"{seat}: life {life} is not a live avatar's")
    player.life = life
    oil = int(spec.get("oil", 0))
    if not 0 <= oil < mc.OIL_COUNTERS_TO_LOSE:
        raise PuzzleError(f"{seat}: {oil} oil counters")
    player.mc_oil_counters = oil
    materials = spec.get("materials") or {}
    if set(materials) - set(mc.MATERIALS) or any(int(v) < 0 for v in materials.values()):
        raise PuzzleError(f"{seat}: materials {materials}")
    player.mc_materials = {m: int(materials.get(m, 0)) for m in mc.MATERIALS}
    player.mc_avatar_action_used = player.mc_avatar_exhausted = bool(spec.get("avatar_action_used", False))
    # The two day flags reset_for_turn clears (minecraft.py, turn_data).
    state.turn_data[f"mc_first_mine_used_{pid}"] = bool(spec.get("first_mine_used", False))
    state.turn_data[f"mc_day_craft_discount_used_{pid}"] = bool(spec.get("day_discount_used", False))

    slots = spec.get("biomes") or [slot["name"] for slot in mc.STARTING_BIOMES]
    if len(slots) != len(BIOME_LINES):
        raise PuzzleError(f"{seat}: {len(BIOME_LINES)} biomes")
    biomes = []
    for index, entry in enumerate(slots):
        given = {"name": entry} if isinstance(entry, str) else dict(entry)
        _check_keys(given, BIOME_KEYS, f"{seat} biome {index}")
        if given["name"] not in BIOME_LINES[index]:
            raise PuzzleError(f"{seat}: biome {index} cannot be {given['name']!r}")
        table = BIOMES[given["name"]]
        biomes.append(dict(table, yields=dict(table["yields"]), mined=bool(given.get("mined", False))))
    state.minecraft_biomes[pid] = biomes


def _set_turn(built: Built, setup: dict) -> None:
    """The active seat in its main phase, as MinecraftTurnManager.run_turn leaves it."""
    state, tm = built.game.state, built.game.turn_manager
    turn, active = int(setup["turn"]), built.seats[setup["active"]]
    if turn < 1:
        raise PuzzleError("the first turn is turn 1")
    if (setup["active"] == "p1") != (turn % 2 == 1):
        raise PuzzleError(f"{setup['active']} does not move on turn {turn}: p1 moves on odd turns")
    day = "day" if is_day(turn) else "night"
    if setup["day"] != day:
        raise PuzzleError(f"turn {turn} is {day}, not {setup['day']}")
    tm.set_turn_order([built.seats["p1"], built.seats["p2"]])
    tm.current_player_index = tm.turn_order.index(active)
    tm.turn_state.turn_number = state.turn_number = turn
    tm.turn_state.active_player_id = state.active_player = state.priority_player = active
    tm.turn_state.phase, tm.turn_state.step = Phase.PRECOMBAT_MAIN, Step.MAIN
    state.minecraft_round_turns = turn
    state.minecraft_day_phase = day


def _where(state: Any, oid: str) -> str:
    obj = state.objects[oid]
    if obj.zone != ZoneType.BATTLEFIELD:
        return obj.zone.name.lower()
    if obj.state.mc_grid_x is not None:
        return f"cell:{obj.state.mc_grid_y},{obj.state.mc_grid_x}"
    if obj.state.mc_gear_slot:
        return f"gear:{obj.state.mc_gear_slot}"
    return "mobs"


def _check_zones(built: Built) -> None:
    """Every object sits in exactly one zone and its zone field agrees; the grid and the gear
    slots point at the objects that say they are there; every placed card is where the setup
    (or the prelude) put it."""
    state = built.game.state
    seen: dict[str, str] = {}
    for key, zone in state.zones.items():
        for oid in zone.objects:
            if oid in seen:
                raise PuzzleError(f"{oid} is in {seen[oid]} and {key}")
            seen[oid] = key
            obj = state.objects[oid]
            if obj.zone != zone.type or (zone.owner is not None and zone.owner != obj.owner):
                raise PuzzleError(f"{obj.name} sits in {key} but says {obj.zone}")
    unplaced = set(state.objects) - set(seen)
    if unplaced:
        raise PuzzleError(f"{sorted(state.objects[o].name for o in unplaced)} are in no zone")
    for pid, grid in state.minecraft_grid.items():
        for row, cells in enumerate(grid):
            for col, oid in enumerate(cells):
                if oid is None:
                    continue
                obj = state.objects[oid]
                if (obj.controller, obj.zone, obj.state.mc_grid_y, obj.state.mc_grid_x) != (
                        pid, ZoneType.BATTLEFIELD, row, col):
                    raise PuzzleError(f"{obj.name} is in {pid}'s cell {row},{col} but says otherwise")
    for pid, player in state.players.items():
        for slot, oid in player.mc_avatar_gear.items():
            if oid is not None and state.objects[oid].state.mc_gear_slot != slot:
                raise PuzzleError(f"{state.objects[oid].name} is in the {slot} slot but says otherwise")
    for oid, where in built.where.items():
        if _where(state, oid) != where:
            raise PuzzleError(f"{state.objects[oid].name} is in {_where(state, oid)}, not {where}")


def _check_invariants(built: Built, setup: dict) -> None:
    """Before the prelude: the zones, and the counts the setup implies."""
    _check_zones(built)
    state = built.game.state
    for seat, pid in built.seats.items():
        spec = setup["players"][seat]
        hand = len(state.zones[f"hand_{pid}"].objects)
        graveyard = len(state.zones[f"graveyard_{pid}"].objects)
        want = (len(spec.get("hand", [])) + spec.get("hand_random", 0), len(spec.get("graveyard", [])))
        if (hand, graveyard) != want:
            raise PuzzleError(f"{seat}: hand and graveyard hold {(hand, graveyard)}, the setup says {want}")
        placed = sum(1 for oid in built.where if state.objects[oid].owner == pid)
        if placed != len(MINECRAFT_STARTER_DECKS[spec["deck"]]()):
            raise PuzzleError(f"{seat}: {placed} cards in the game, the deck has a different count")
        for oid in state.zones["battlefield"].objects:
            obj = state.objects[oid]
            if (obj.controller == pid and obj.characteristics.types & (GRID_CARD | {CardType.MC_MOB})
                    and obj.state.damage >= get_toughness(obj, state)):
                raise PuzzleError(f"{obj.name}: damage {obj.state.damage} would have destroyed it")


# ---------------------------------------------------------------------------
# Actions
# ---------------------------------------------------------------------------

def _action(kind: str, source: Optional[str] = None, *, targets: tuple = (), placement: Optional[str] = None,
            attackers: frozenset = frozenset(), blocks: Optional[dict] = None, avatar: Optional[str] = None,
            target_column: Optional[int] = None, columns: Optional[dict] = None) -> dict:
    return {"kind": kind, "source": source, "targets": tuple(targets), "modes": (), "placement": placement,
            "x": None, "attackers": frozenset(attackers), "blocks": dict(blocks or {}), "avatar": avatar,
            "target_column": target_column, "columns": dict(columns or {})}


def _seat_ref(state: Any, pid: str) -> str:
    return "@p1" if pid == next(iter(state.players)) else "@p2"


def _ref_id(state: Any, ref: str) -> str:
    """An action's target as the engine takes it: @p1/@p2 become player ids."""
    if ref in ("@p1", "@p2"):
        return list(state.players)[SEATS.index(ref[1:])]
    return ref


def _cell(placement: str) -> dict:
    row, col = (int(n) for n in placement.removeprefix("cell:").split(","))
    return {"x": col, "y": row}


def _biome(placement: str) -> int:
    return int(placement.removeprefix("biome:"))


def _call(game: Any, pid: str, action: dict) -> tuple[bool, str, list]:
    """The engine call MinecraftTurnManager.execute_action makes for the action."""
    kind, source = action["kind"], action["source"]
    if kind == "play_card":
        target = _ref_id(game.state, action["targets"][0]) if action["targets"] else None
        cell = _cell(action["placement"]) if action["placement"] else None
        return mc.play_card(game, pid, source, cell=cell, target_id=target)
    if kind == "assign_worker":
        return mc.mine_biome(game, pid, _biome(action["placement"]), actor_id=source)
    if kind == "avatar_action" and action["avatar"] == "mine":
        return mc.mine_biome(game, pid, _biome(action["placement"]), avatar=True)
    if kind == "avatar_action" and action["avatar"] == "explore":
        return mc.explore_biome(game, pid, _biome(action["placement"]))
    if kind == "avatar_action" and action["avatar"] == "attack":
        return mc.avatar_attack(game, pid, target_column=action["target_column"])
    if kind == "declare_attackers":
        order = [oid for oid in game.state.zones["battlefield"].objects if oid in action["attackers"]]
        attacks = [{"attacker_id": oid, "target_column": action["columns"][oid]} for oid in order]
        return mc.declare_attackers(game, pid, attacks, auto_block=False)
    if kind == "declare_blockers":
        pairs = [{"attacker_id": a, "blocker_id": b} for b, a in action["blocks"].items()]
        return mc.declare_blockers(game, pid, pairs)
    raise PuzzleError(f"the loader applies no {kind!r}")


def _took_effect(before: Any, after: Any, pid: str, action: dict, events: list) -> bool:
    """The move happened on the copy, not only an ``ok`` (the engine answers some refusals with
    success, MC-0 and MC-3)."""
    kind, source = action["kind"], action["source"]
    state, player = after.state, after.state.players[pid]
    if kind == "play_card":
        obj = state.objects[source]
        if source in state.zones[f"hand_{pid}"].objects or obj.zone == ZoneType.HAND:
            return False
        if action["placement"]:
            cell = _cell(action["placement"])
            return state.minecraft_grid[pid][cell["y"]][cell["x"]] == source
        slot = getattr(obj.card_def, "mc_tool_slot", None)
        if CardType.MC_TOOL in obj.characteristics.types:
            return player.mc_avatar_gear.get(slot) == source
        return True
    if kind in ("assign_worker", "avatar_action"):
        if kind == "assign_worker" and not state.objects[source].state.tapped:
            return False
        if kind == "avatar_action" and not player.mc_avatar_action_used:
            return False
        if action["avatar"] == "explore":
            index = _biome(action["placement"])
            return state.minecraft_biomes[pid][index]["name"] != before.state.minecraft_biomes[pid][index]["name"]
        if action["avatar"] == "attack":
            return any(e.payload.get("kind") == "attack" for e in events)
        return state.minecraft_biomes[pid][_biome(action["placement"])]["mined"]
    if kind == "declare_attackers":
        combat = state.minecraft_combat or {}
        declared = {a["attacker_id"]: a["target_column"] for a in combat.get("attackers") or []}
        return combat.get("phase") == "declare_blockers" and declared == action["columns"]
    if kind == "declare_blockers":
        combat = state.minecraft_combat or {}
        done = {pair["blocker_id"]: pair["attacker_id"] for pair in combat.get("blockers") or []}
        return combat.get("phase") == "complete" and done == action["blocks"]
    return False


def _accepted(game: Any, pid: str, action: dict) -> Optional[dict]:
    """The action as it went through on a fork, with an avatar attack's resolved target filled
    in; None when the engine refused it, raised, or did not make the move."""
    copy = fork(game)
    try:
        ok, _message, events = _call(copy, pid, action)
    except Exception:  # noqa: BLE001 - an action that raises has not been accepted
        return None
    if not ok or not _took_effect(game, copy, pid, action, events):
        return None
    if action["avatar"] == "attack":
        hit = next(e.payload["target"] for e in events if e.payload.get("kind") == "attack")
        target = _seat_ref(copy.state, hit) if hit in copy.state.players else hit
        return {**action, "targets": (target,)}
    return action


def _candidates(game: Any, pid: str) -> list[dict]:
    """Every move of the seat's turn the client can send, before the engine's verdict."""
    state = game.state
    out = []
    hand = list(state.zones[f"hand_{pid}"].objects)
    permanents = [oid for oid in state.zones["battlefield"].objects]
    for oid in hand:
        card = state.objects[oid]
        if card.characteristics.types & GRID_CARD:
            out += [_action("play_card", oid, placement=f"cell:{row},{col}")
                    for row in range(mc.GRID_SIZE) for col in range(mc.GRID_SIZE)
                    if state.minecraft_grid[pid][row][col] is None]
            continue
        # One play per target the card's rule lists now, or one with none.
        choices = mc.target_choices(state, pid, card)
        if choices is None:
            out.append(_action("play_card", oid))
        else:
            out += [_action("play_card", oid, targets=(_seat_ref(state, t) if t in state.players else t,))
                    for t in choices]
    mobs = [oid for oid in permanents if state.objects[oid].controller == pid
            and CardType.MC_MOB in state.objects[oid].characteristics.types]
    biomes = range(len(state.minecraft_biomes[pid]))
    for oid in mobs:
        if "Worker" in state.objects[oid].characteristics.subtypes:
            out += [_action("assign_worker", oid, placement=f"biome:{i}") for i in biomes]
    for avatar in ("mine", "explore"):
        out += [_action("avatar_action", avatar=avatar, placement=f"biome:{i}") for i in biomes]
    out += [_action("avatar_action", avatar="attack", target_column=c) for c in range(mc.GRID_SIZE)]
    out += _declarations(game, pid, mobs)
    return out


def _declarations(game: Any, pid: str, mobs: list[str]) -> list[dict]:
    state = game.state
    ready = [oid for oid in mobs if not state.objects[oid].state.tapped
             and not state.objects[oid].state.mc_exhausted
             and (not state.objects[oid].state.summoning_sickness
                  or has_ability(state.objects[oid], "haste", state))]
    if 4 ** len(ready) > MAX_DECLARATIONS:
        raise PuzzleError(f"{len(ready)} ready mobs give too many declarations; keep the position smaller")
    out = []
    for size in range(1, len(ready) + 1):
        for chosen in itertools.combinations(ready, size):
            for cols in itertools.product(range(mc.GRID_SIZE), repeat=size):
                out.append(_action("declare_attackers", attackers=frozenset(chosen),
                                   columns=dict(zip(chosen, cols))))
    return out


def _blocks(game: Any, pid: str) -> list[dict]:
    state = game.state
    attackers = [a["attacker_id"] for a in (state.minecraft_combat or {}).get("attackers") or []]
    blockers = [obj.id for obj in mc.legal_blockers(state, pid)]
    out = []
    for size in range(min(len(attackers), len(blockers)) + 1):
        for chosen in itertools.combinations(blockers, size):
            for held in itertools.permutations(attackers, size):
                pairs = dict(zip(chosen, held))
                if all(mc.can_block(state.objects[b], state.objects[a]) for b, a in pairs.items()):
                    out.append(_action("declare_blockers", blocks=pairs))
    if len(out) > MAX_DECLARATIONS:
        raise PuzzleError("too many block declarations; keep the position smaller")
    return out


def _legal_for(game: Any, pid: str, decision: str) -> list[dict]:
    if decision in ("main", "attack"):
        accepted = (_accepted(game, pid, a) for a in _candidates(game, pid))
        return [a for a in accepted if a is not None] + [_action("end_turn")]
    if decision == "block":
        return [a for a in (_accepted(game, pid, a) for a in _blocks(game, pid)) if a is not None]
    raise PuzzleError(f"no {decision!r} decision")


def legal_now(built: Built) -> list[dict]:
    if built.legal is None:
        built.legal = _legal_for(built.game, built.seat, built.decision)
    return built.legal


def _apply(game: Any, pid: str, action: dict) -> None:
    """The engine call, then the checks MinecraftTurnManager._run_human_turn runs after every
    action: state-based actions and handle_avatar_deaths (a burn to 0 respawns at a Bed here)."""
    if action["kind"] == "end_turn":
        raise PuzzleError("end_turn runs the turn manager; the loader applies single actions only")
    before = fork(game)
    ok, message, events = _call(game, pid, action)
    if not ok or not _took_effect(before, game, pid, action, events):
        raise PuzzleError(f"the engine refused {action['kind']}: {message}")
    game.check_state_based_actions()
    mc.handle_avatar_deaths(game)


def apply_now(built: Built, action: dict) -> None:
    if action not in legal_now(built):
        raise PuzzleError(f"{action} is not legal at this decision")
    built.legal = None
    _apply(built.game, built.seat, action)


# ---------------------------------------------------------------------------
# Patterns
# ---------------------------------------------------------------------------

def resolve(built: Built, ref: str) -> str:
    """A label, a card name the setup listed exactly once, or @p1/@p2."""
    if ref in ("@p1", "@p2"):
        return ref
    if ref in built.labels:
        return built.labels[ref]
    ids = built.names.get(ref, [])
    if len(ids) != 1:
        raise PuzzleError(f"{ref!r} names {len(ids)} cards in the setup; a reference needs exactly 1")
    return ids[0]


def matches(action: dict, pattern: dict, built: Built) -> bool:
    refs = lambda values: {resolve(built, v) for v in values}  # noqa: E731
    for key, want in pattern.items():
        have = action.get(key)
        if key == "source":
            ok = have == resolve(built, want)
        elif key in ("targets", "attackers"):
            ok = set(have) == refs(want)
        elif key == "targets_include":
            ok = refs(want) <= set(action["targets"])
        elif key == "attackers_include":
            ok = refs(want) <= set(action["attackers"])
        elif key == "attackers_exclude":
            ok = not refs(want) & set(action["attackers"])
        elif key in ("blocks", "blocks_include"):
            pairs = {resolve(built, b): resolve(built, a) for b, a in want.items()}
            blocks = action["blocks"]
            ok = blocks == pairs if key == "blocks" else pairs.items() <= blocks.items()
        elif key == "columns":
            ok = have == {resolve(built, a): int(c) for a, c in want.items()}
        elif key == "modes":
            ok = tuple(have) == tuple(want)
        elif key in ("kind", "placement", "x", "avatar", "target_column"):
            ok = have == want
        else:
            raise PuzzleError(f"unknown pattern key {key!r}")
        if not ok:
            return False
    return True


# ---------------------------------------------------------------------------
# The seat's view
# ---------------------------------------------------------------------------

def _seat_of(built: Built, pid: str) -> str:
    return next(seat for seat, p in built.seats.items() if p == pid)


def _public(built: Built, oid: Optional[str]) -> Optional[dict]:
    if oid is None:
        return None
    state = built.game.state
    obj = state.objects[oid]
    card = {"name": obj.name, "damage": obj.state.damage}
    if CardType.MC_MOB in obj.characteristics.types:
        card.update(attack=mc._mob_attack_power(obj, state), toughness=get_toughness(obj, state),
                    tapped=obj.state.tapped, exhausted=obj.state.mc_exhausted,
                    sick=obj.state.summoning_sickness, keywords=sorted(mc.mc_keywords_of(obj)))
    return card


def seat_view(built: Built) -> dict:
    """What the deciding seat sees, with no object id in it.

    Public (reader's note §4): life, oil counters, materials, gear, biomes, both grids by
    cell, mobs with their attack this turn, both graveyards, the day phase and a pending
    attack. The seat's own hand is named; the other hand and both libraries are counts.
    """
    state = built.game.state
    names = lambda ids: sorted(state.objects[oid].name for oid in ids)  # noqa: E731
    key = lambda card: sorted(card.items())  # noqa: E731
    players = {}
    for seat, pid in built.seats.items():
        player = state.players[pid]
        hand = state.zones[f"hand_{pid}"].objects
        players[seat] = {
            "life": player.life, "oil": player.mc_oil_counters, "materials": dict(player.mc_materials),
            "avatar_action_used": player.mc_avatar_action_used,
            "first_mine_used": bool(state.turn_data.get(f"mc_first_mine_used_{pid}")),
            "day_discount_used": bool(state.turn_data.get(f"mc_day_craft_discount_used_{pid}")),
            "gear": {slot: (state.objects[oid].name if oid else None) for slot, oid in player.mc_avatar_gear.items()},
            "biomes": [(b["name"], b["mined"]) for b in state.minecraft_biomes[pid]],
            "grid": [[_public(built, oid) for oid in row] for row in state.minecraft_grid[pid]],
            "mobs": sorted((_public(built, oid) for oid in state.zones["battlefield"].objects
                            if state.objects[oid].controller == pid
                            and CardType.MC_MOB in state.objects[oid].characteristics.types), key=key),
            "hand": names(hand) if pid == built.seat else len(hand),
            "library": len(state.zones[f"library_{pid}"].objects),
            "graveyard": names(state.zones[f"graveyard_{pid}"].objects),
        }
    combat = state.minecraft_combat or {}
    attack = None
    if combat.get("phase") == "declare_blockers":
        attack = sorted((state.objects[a["attacker_id"]].name, a["target_column"]) for a in combat["attackers"])
    return {"seat": _seat_of(built, built.seat), "decision": built.decision, "turn": state.turn_number,
            "day": state.minecraft_day_phase, "active": _seat_of(built, state.active_player),
            "players": players, "attack": attack}
