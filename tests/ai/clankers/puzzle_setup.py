"""Set each Clankers puzzle position up as a real Clankers game, from puzzles.yaml alone.

The interface is PUZ-schema's ("Setting a position up from data alone",
docs/draft-door/wave-2/PUZ-schema.md); docs/draft-door/wave-2/PUZ-clk.md adds what is
particular to Clankers. ``p1`` and ``p2`` are the first and second players added, the turn
order ``ClankersModeAdapter.setup_game`` sets (src/server/modes/clankers.py), so p1 moves
on odd turns. ``turn`` counts every player's turn from 1, as ``ClankersTurnManager`` does.

Decisions: ``main`` (plays, attaches and activations in Assemble or Reassemble), ``attack``
(the attack declaration in Combat) and ``block`` (the defender's blocks, once the prelude
has declared the attack). ``choice`` (the refill) is not built: no position needs it.

An action is legal when the engine accepts it on a fork (``src.ai.core.fork.fork``):

- ``play_card``: ``play_card_from_hand`` takes the card out of the hand and the compute
  pool falls by at most the printed cost (a Core may discount it). The return value is not
  read. A part is offered solo and with each own chassis as ``host``; with a host it must
  end attached to that host, since the engine plays a part it cannot attach as a solo part.
  A transient is offered with no target and with each single target: a unit on either
  floor or either Core. Pairs of targets are not offered (no position needs one; CLK-3
  brings target specs);
- ``attach_part``: ``attach_part`` returns events;
- ``activate_ability``: ``activate_ability`` returns events, with no targets;
- ``end_phase``: always, at a main decision;
- ``declare_attackers``: any subset of the seat's units that pass
  ``ClankersCombatManager._validate_attacker``, the empty one included;
- ``declare_blockers``: any one-to-one map of units that pass ``_validate_blocker`` onto
  the declared attackers, no blocks included.

``apply_now`` makes the same call on the real game. A declaration is applied as
``ClankersCombatManager.resolve_combat_phase`` applies its first two steps (the flags, the
tap and the declare event); no damage is dealt, so the game stays at the next decision.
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
from src.cards.clankers.CLAN.decks import CLAN_STARTER_DECKS
from src.engine import clankers
from src.engine.game import Game
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, Event, EventType, ZoneType

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
NAMES = {"p1": "Player", "p2": "AI Opponent"}
# Every key the server deals a Clankers deck under (CLAN_STARTER_DECKS, src/cards/clankers/CLAN/decks.py).
DECKS = tuple(CLAN_STARTER_DECKS)
DECISIONS = ("main", "attack", "block")
DECISION_OF = {"play_card": "main", "attach_part": "main", "activate_ability": "main", "end_phase": "main",
               "declare_attackers": "attack", "declare_blockers": "block"}
# The server's other CLANKERS_* kind: no position needs it, and the loader offers none.
KINDS = (*DECISION_OF, "refill_decision")
# The Clankers phases (ClankersTurnManager.PHASES) in which each decision is taken.
PHASES_OF = {"main": ("assemble", "reassemble"), "attack": ("combat",), "block": ("combat",)}
# Both seats skip combat on their first turn (PLAN §3.6), so combat starts on turn 3.
FIRST_COMBAT_TURN = 3

SETUP_KEYS = {"seed", "turn", "phase", "active", "players", "prelude"}
SEAT_KEYS = {"deck", "core", "integrity", "compute", "compute_cap", "scrap", "refill_used",
             "hand", "hand_random", "floor", "scrap_heap", "library"}
CARD_KEYS = {"card", "label"}
CHASSIS_KEYS = CARD_KEYS | {"parts", "damage", "tapped"}
SOLO_KEYS = CARD_KEYS | {"damage", "tapped"}
ATTACHED_KEYS = CARD_KEYS | {"tapped"}
MAX_DECLARATIONS = 5_000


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


def load_document(path: Path = PUZZLES) -> dict:
    return yaml.safe_load(path.read_text())


def load_positions() -> list[dict]:
    return load_document()["positions"]


# ---------------------------------------------------------------------------
# Card kinds
# ---------------------------------------------------------------------------

def _types(obj: Any) -> set:
    return set(obj.card_def.characteristics.types)


def _is_chassis(obj: Any) -> bool:
    return CardType.CLANKERS_CHASSIS in _types(obj)


def _is_part(obj: Any) -> bool:
    return bool(_types(obj) & {CardType.CLANKERS_WEAPON, CardType.CLANKERS_ADD_ON})


def _is_unit(obj: Any) -> bool:
    """A chassis, or a part standing on the floor by itself: what attacks and blocks."""
    return _is_chassis(obj) or (_is_part(obj) and obj.state.attached_to is None)


def _floor(state: Any, pid: str) -> list[str]:
    return list(state.zones[f"clankers_assembly_floor_{pid}"].objects)


# ---------------------------------------------------------------------------
# build
# ---------------------------------------------------------------------------

def build(position: dict) -> Built:
    setup = position["setup"]
    _check_keys(setup, SETUP_KEYS, "setup")
    decision, phase = position["decision"], setup["phase"]
    if decision not in DECISIONS:
        raise PuzzleError(f"the Clankers loader builds no {decision!r} decision")
    if phase not in PHASES_OF[decision]:
        raise PuzzleError(f"a {decision} decision is taken in {' or '.join(PHASES_OF[decision])}, not {phase!r}")
    if (position["seat"] == setup["active"]) != (decision in ("main", "attack")):
        raise PuzzleError(f"the {'active' if decision != 'block' else 'other'} seat takes a {decision} decision")
    turn = int(setup["turn"])
    if decision != "main" and turn < FIRST_COMBAT_TURN:
        raise PuzzleError(f"no seat has a combat before turn {FIRST_COMBAT_TURN}")

    # As GameSession.add_player and ClankersModeAdapter.setup_game: two players in seat
    # order, then setup_clankers_player with no deck, which makes the Clankers zones, the
    # Core and the per-seat records.
    game = Game(mode="clankers")
    players = {seat: game.add_player(NAMES[seat]) for seat in SEATS}
    built = Built(game=game, seats={s: p.id for s, p in players.items()}, labels={},
                  seat=players[position["seat"]].id, decision=decision)
    for seat in SEATS:
        # A fresh random.Random(seed) per seat: one seat's deal never moves the other's.
        _build_seat(built, seat, setup["players"][seat], random.Random(setup["seed"]), setup["active"] == seat)
    _set_turn(built, setup)
    game.state.rng_seed = setup["seed"]
    game.state._rng = None
    _get_rng(game.state)
    _check_invariants(built, setup)

    for step in setup.get("prelude") or []:
        step = dict(step)
        seat = step.pop("seat")
        kind = step.get("kind")
        if kind not in DECISION_OF or kind == "end_phase":
            raise PuzzleError(f"prelude step {kind!r} is not an action the loader applies")
        if (seat == setup["active"]) != (DECISION_OF[kind] in ("main", "attack")):
            raise PuzzleError(f"prelude step {kind!r} is not {seat}'s to take")
        found = [a for a in _legal_for(built, built.seats[seat], DECISION_OF[kind]) if matches(a, step, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        _apply(built, built.seats[seat], found[0])
        for oid in (found[0]["source"], found[0]["host"]):
            if oid in built.where:
                built.where[oid] = _zone_word(game.state, oid)

    _check_zones(built)
    declared = bool(_declared_attackers(game.state))
    if declared != (decision == "block"):
        raise PuzzleError(f"a {decision} decision with {'an' if declared else 'no'} attack declared")
    if clankers.check_workshop_breached(game.state) is not None:
        raise PuzzleError("a workshop is breached: the game is over")
    return built


def _check_keys(mapping: dict, allowed: set, where: str) -> None:
    unknown = set(mapping) - allowed
    if unknown:
        raise PuzzleError(f"{where}: unknown keys {sorted(unknown)}")


def _build_seat(built: Built, seat: str, spec: dict, rng: random.Random, active: bool) -> None:
    _check_keys(spec, SEAT_KEYS, f"players.{seat}")
    game, pid = built.game, built.seats[seat]
    state = game.state
    key = spec["deck"]
    if key not in DECKS:
        raise PuzzleError(f"{seat}: {key!r} is not a served Clankers deck")
    core_def, deck = CLAN_STARTER_DECKS[key]()
    if spec.get("core", core_def.name) != core_def.name:
        raise PuzzleError(f"{seat}: {spec['core']!r} is not {key}'s Core")
    clankers.setup_clankers_player(state, pid, [], core_def)
    by_name = {cd.name: cd for cd in deck}
    left = Counter(cd.name for cd in deck)

    def place(entry: Any, zone: ZoneType, where: str, fields: set = CARD_KEYS, listed: bool = True):
        name, given = (entry, {}) if isinstance(entry, str) else (entry.get("card"), entry)
        _check_keys(given, fields, f"card {name!r}")
        if left[name] < 1:
            raise PuzzleError(f"{seat}: {name!r} is not in {key}, or every copy is already placed")
        left[name] -= 1
        # The engine's own factory, as setup_clankers_player deals a deck; no event fires.
        obj = clankers._make_object_from_def(state, by_name[name], pid, zone)
        clankers._ensure_zone(state, zone, pid).objects.append(obj.id)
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
    for entry in spec.get("scrap_heap", []):
        place(entry, ZoneType.CLANKERS_SCRAP_HEAP, "scrap_heap")
    for entry in spec.get("floor", []):
        _place_on_floor(built, pid, place, entry)

    # The library: the listed cards on top, then the deck rest shuffled by seed, after
    # hand_random takes its cards off the front of that rest. The top is index 0.
    top = [place(entry, ZoneType.LIBRARY, "library")[0] for entry in spec.get("library", [])]
    rest = sorted(left.elements())
    rng.shuffle(rest)
    dealt = int(spec.get("hand_random", 0))
    if dealt > len(rest):
        raise PuzzleError(f"{seat}: hand_random {dealt} is more than the {len(rest)} cards left")
    for name in rest[:dealt]:
        place(name, ZoneType.HAND, "hand", listed=False)
    top += [place(name, ZoneType.LIBRARY, "library", listed=False)[0] for name in rest[dealt:]]
    state.zones[f"library_{pid}"].objects = [obj.id for obj in top]

    # The per-seat records (clankers.py, _init_clankers_state).
    printed = int(core_def.workshop_integrity)
    integrity = int(spec.get("integrity", printed))
    if not 0 < integrity <= printed:
        raise PuzzleError(f"{seat}: integrity {integrity} is not a live workshop's (1 to {printed})")
    cap = int(spec.get("compute_cap", clankers.CLANKERS_COMPUTE_CAP))
    if active and "compute" not in spec:
        raise PuzzleError(f"{seat}: the active seat's compute must be set (CLK-2 changes the per-turn amount)")
    compute = int(spec.get("compute", 0))
    if not 0 <= compute <= cap <= clankers.CLANKERS_COMPUTE_CAP:
        raise PuzzleError(f"{seat}: compute {compute}/{cap} is outside 0 to {clankers.CLANKERS_COMPUTE_CAP}")
    scrap = int(spec.get("scrap", 0))
    if not 0 <= scrap <= clankers.CLANKERS_SCRAP_CAP:
        raise PuzzleError(f"{seat}: scrap {scrap} is outside 0 to {clankers.CLANKERS_SCRAP_CAP}")
    state.clankers_workshop_integrity[pid] = integrity
    state.clankers_compute_cap[pid] = cap
    state.clankers_compute_pool[pid] = compute
    state.clankers_scrap_pool[pid] = scrap
    # The active seat took its Allocate before Assemble; the other seat's flag was cleared
    # at its Cleanup.
    state.clankers_refill_used[pid] = bool(spec.get("refill_used", active))


def _place_on_floor(built: Built, pid: str, place, entry: Any) -> None:
    state = built.game.state
    name = entry if isinstance(entry, str) else entry.get("card")
    obj, given = place(entry, ZoneType.CLANKERS_ASSEMBLY_FLOOR, "floor", CHASSIS_KEYS)
    types = _types(obj)
    if CardType.CLANKERS_CHASSIS in types:
        state.clankers_assemblies[pid].append(obj.id)
        clankers._register_interceptors_for(obj, state)
        for item in given.get("parts", []):
            part, part_given = place(item, ZoneType.CLANKERS_ASSEMBLY_FLOOR, "floor", ATTACHED_KEYS)
            if not _is_part(part):
                raise PuzzleError(f"{part.name} is not a weapon or an add-on")
            # The bookkeeping of attach_part (clankers.py), without its events.
            part.state.attached_to = obj.id
            obj.state.attachments.append(part.id)
            clankers._register_interceptors_for(part, state)
            part.state.tapped = bool(part_given.get("tapped", False))
        _check_slots(obj)
    elif types & {CardType.CLANKERS_WEAPON, CardType.CLANKERS_ADD_ON}:
        clankers._register_interceptors_for(obj, state)
        if "parts" in given:
            raise PuzzleError(f"{name} is a part and holds no parts")
    elif CardType.CLANKERS_STRUCTURE in types:
        if set(given) - CARD_KEYS:
            raise PuzzleError(f"{name} is a structure: {sorted(set(given) - CARD_KEYS)}")
        state.clankers_structures[pid].append(obj.id)
        if len(state.clankers_structures[pid]) > clankers.CLANKERS_MAX_STRUCTURES:
            raise PuzzleError(f"more than {clankers.CLANKERS_MAX_STRUCTURES} structures")
        clankers._register_interceptors_for(obj, state)
    else:
        raise PuzzleError(f"{name} cannot stand on the Assembly Floor")
    obj.state.tapped = bool(given.get("tapped", False))
    obj.state.damage_marked = int(given.get("damage", 0))


def _check_slots(chassis: Any) -> None:
    """The slot caps the engine's attach checks (clankers.py, _open_slots), read from the cards."""
    state, cd = chassis._state_ref, chassis.card_def
    parts = [state.objects[p] for p in chassis.state.attachments]
    weapons = sum(int(getattr(p.card_def, "weapon_slot_cost", 1)) for p in parts
                  if CardType.CLANKERS_WEAPON in _types(p))
    add_ons = sum(1 for p in parts if CardType.CLANKERS_ADD_ON in _types(p))
    if weapons > int(cd.weapon_slots) or add_ons > int(cd.add_on_slots):
        raise PuzzleError(f"{chassis.name} holds {weapons} weapon and {add_ons} add-on slots of "
                          f"{cd.weapon_slots} and {cd.add_on_slots}")


def _set_turn(built: Built, setup: dict) -> None:
    """The active seat in its phase, as the server and ClankersTurnManager leave it."""
    game, state = built.game, built.game.state
    tm = game.turn_manager
    turn, active = int(setup["turn"]), built.seats[setup["active"]]
    if turn < 1:
        raise PuzzleError("the first turn is turn 1")
    if (setup["active"] == "p1") != (turn % 2 == 1):
        raise PuzzleError(f"{setup['active']} does not move on turn {turn}: p1 moves on odd turns")
    tm.set_turn_order([built.seats["p1"], built.seats["p2"]])
    tm.current_player_index = tm.turn_order.index(active)
    tm.turn_state.turn_number = state.turn_number = turn
    tm.turn_state.active_player_id = state.active_player = active
    state.game_mode = "clankers"
    # ClankersModeAdapter.setup_game sets these; Cleanup clears the first-turn flag after
    # p1's first turn (clankers_turn.py, _phase_cleanup).
    state.clankers_first_player = built.seats["p1"]
    state.clankers_first_turn = turn == 1
    # The server's phase tracker (src/server/modes/clankers.py, _set_phase).
    state.clankers_current_phase = setup["phase"]


def _zone_word(state: Any, oid: str) -> str:
    return {ZoneType.HAND: "hand", ZoneType.CLANKERS_ASSEMBLY_FLOOR: "floor",
            ZoneType.CLANKERS_SCRAP_HEAP: "scrap_heap", ZoneType.LIBRARY: "library",
            ZoneType.COMMAND: "core"}.get(state.objects[oid].zone, state.objects[oid].zone.name.lower())


def _check_zones(built: Built) -> None:
    """Every object sits in exactly one zone, and its zone field and owner agree. Every
    placed card is where the setup (or the prelude) put it; every part points at a chassis
    on its floor that holds it, within the chassis's slots."""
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
    for oid, where in built.where.items():
        if _zone_word(state, oid) != where:
            raise PuzzleError(f"{state.objects[oid].name} is in {_zone_word(state, oid)}, not {where}")
    for pid in built.seats.values():
        floor = _floor(state, pid)
        for oid in floor:
            obj = state.objects[oid]
            host = obj.state.attached_to
            if host is not None and (host not in floor or oid not in state.objects[host].state.attachments):
                raise PuzzleError(f"{obj.name} points at a host that does not hold it")
            if _is_chassis(obj):
                _check_slots(obj)
        chassis = [oid for oid in floor if _is_chassis(state.objects[oid])]
        if sorted(state.clankers_assemblies[pid]) != sorted(chassis):
            raise PuzzleError("the assembly list and the chassis on the floor differ")


def _check_invariants(built: Built, setup: dict) -> None:
    """Before the prelude: the zones, the counts the setup implies, and no unit already dead."""
    _check_zones(built)
    state = built.game.state
    for seat, pid in built.seats.items():
        spec = setup["players"][seat]
        hand = len(state.zones[f"hand_{pid}"].objects)
        heap = len(state.zones[f"clankers_scrap_heap_{pid}"].objects)
        want = (len(spec.get("hand", [])) + int(spec.get("hand_random", 0)), len(spec.get("scrap_heap", [])))
        if (hand, heap) != want:
            raise PuzzleError(f"{seat}: hand and scrap heap hold {(hand, heap)}, the setup says {want}")
        placed = sum(1 for oid in built.where if state.objects[oid].owner == pid)
        if placed != len(CLAN_STARTER_DECKS[spec["deck"]]()[1]):
            raise PuzzleError(f"{seat}: {placed} cards in the game, the deck has a different count")
        if [state.objects[o].name for o in state.zones[f"command_{pid}"].objects] != [
                CLAN_STARTER_DECKS[spec["deck"]]()[0].name]:
            raise PuzzleError(f"{seat}: the command zone does not hold the deck's Core alone")
        for oid in _floor(state, pid):
            obj = state.objects[oid]
            if _is_unit(obj) and obj.state.damage_marked >= clankers.compute_effective_integrity(state, oid):
                raise PuzzleError(f"{obj.name}: damage {obj.state.damage_marked} would have destroyed it")


# ---------------------------------------------------------------------------
# Actions
# ---------------------------------------------------------------------------

def _action(kind: str, source: Optional[str] = None, *, targets: tuple = (), host: Optional[str] = None,
            ability: Optional[int] = None, attackers: frozenset = frozenset(),
            blocks: Optional[dict] = None) -> dict:
    return {"kind": kind, "source": source, "targets": tuple(targets), "modes": (), "placement": None,
            "x": None, "attackers": frozenset(attackers), "blocks": dict(blocks or {}),
            "host": host, "ability": ability, "refill": None}


def _seat_of(built: Built, pid: str) -> str:
    return next(seat for seat, p in built.seats.items() if p == pid)


def _play(state: Any, pid: str, action: dict) -> bool:
    """play_card_from_hand, then whether the engine took the play: the card left the hand,
    the pool fell by no more than the printed cost, and a part with a host is on it."""
    oid = action["source"]
    obj = state.objects[oid]
    printed = int(getattr(obj.card_def, "compute_cost", 0) or 0)
    before = int(state.clankers_compute_pool.get(pid, 0))
    kwargs: dict[str, Any] = {}
    if _is_part(obj):
        kwargs["target_chassis_id"] = action["host"]
    elif CardType.CLANKERS_TRANSIENT in _types(obj):
        kwargs["targets"] = list(action["targets"])
    clankers.play_card_from_hand(state, pid, oid, **kwargs)
    paid = before - int(state.clankers_compute_pool.get(pid, 0))
    if oid in state.zones[f"hand_{pid}"].objects or obj.zone == ZoneType.HAND or not 0 <= paid <= printed:
        return False
    return action["host"] is None or obj.state.attached_to == action["host"]


def _on_fork(game: Any, pid: str, action: dict) -> bool:
    copy = fork(game)
    try:
        return _call(copy, pid, action)
    except Exception:  # noqa: BLE001 - a call that raises has not been accepted
        return False


def _call(game: Any, pid: str, action: dict) -> bool:
    state, kind = game.state, action["kind"]
    if kind == "play_card":
        return _play(state, pid, action)
    if kind == "attach_part":
        return bool(clankers.attach_part(state, action["source"], action["host"]))
    if kind == "activate_ability":
        return bool(clankers.activate_ability(state, pid, action["source"], ability_index=action["ability"],
                                              targets=list(action["targets"])))
    raise PuzzleError(f"no engine call for {kind!r}")


def _target_candidates(state: Any, built_seats: dict) -> list[str]:
    """Each unit on either floor, then each Core: what a single-target transient may name."""
    pids = list(built_seats.values())
    units = [oid for pid in pids for oid in _floor(state, pid) if _is_unit(state.objects[oid])]
    return units + [state.clankers_cores[pid] for pid in pids]


def _main_candidates(built: Built, pid: str) -> list[dict]:
    state = built.game.state
    out: list[dict] = []
    floor = _floor(state, pid)
    own_chassis = [oid for oid in floor if _is_chassis(state.objects[oid])]
    for oid in state.zones[f"hand_{pid}"].objects:
        obj = state.objects[oid]
        if _is_part(obj):
            out += [_action("play_card", oid, host=host) for host in (None, *own_chassis)]
        elif CardType.CLANKERS_TRANSIENT in _types(obj):
            out += [_action("play_card", oid)]
            out += [_action("play_card", oid, targets=(t,)) for t in _target_candidates(state, built.seats)]
        else:
            out.append(_action("play_card", oid))
    for oid in floor:
        obj = state.objects[oid]
        if _is_part(obj) and obj.state.attached_to is None:
            out += [_action("attach_part", oid, host=host) for host in own_chassis]
        out += [_action("activate_ability", oid, ability=i) for i in range(len(obj.state.activated_abilities))]
    return out


def _declared_attackers(state: Any) -> list[str]:
    active = state.active_player
    return [oid for oid in _floor(state, active) if state.objects[oid].state.attacking]


def _declarations(built: Built, pid: str) -> list[dict]:
    state, combat = built.game.state, built.game.combat_manager
    ready = [oid for oid in _floor(state, pid) if combat._validate_attacker(state, oid, pid)]
    if 2 ** len(ready) > MAX_DECLARATIONS:
        raise PuzzleError(f"{2 ** len(ready)} attack declarations; keep the position smaller")
    return [_action("declare_attackers", attackers=frozenset(chosen))
            for size in range(len(ready) + 1) for chosen in itertools.combinations(ready, size)]


def _blocks(built: Built, pid: str) -> list[dict]:
    state, combat = built.game.state, built.game.combat_manager
    attackers = _declared_attackers(state)
    blockers = [oid for oid in _floor(state, pid) if combat._validate_blocker(state, oid, pid)]
    out = []
    for size in range(min(len(attackers), len(blockers)) + 1):
        for chosen in itertools.combinations(blockers, size):
            for held in itertools.permutations(attackers, size):
                out.append(_action("declare_blockers", blocks=dict(zip(chosen, held))))
                if len(out) > MAX_DECLARATIONS:
                    raise PuzzleError("too many block declarations; keep the position smaller")
    return out


def _legal_for(built: Built, pid: str, decision: str) -> list[dict]:
    if decision == "main":
        return [a for a in _main_candidates(built, pid) if _on_fork(built.game, pid, a)] + [_action("end_phase")]
    if decision == "attack":
        return _declarations(built, pid)
    if decision == "block":
        return _blocks(built, pid)
    raise PuzzleError(f"no {decision!r} decision")


def legal_now(built: Built) -> list[dict]:
    return _legal_for(built, built.seat, built.decision)


def _apply(built: Built, pid: str, action: dict) -> None:
    game, kind = built.game, action["kind"]
    state, combat = game.state, game.combat_manager
    if kind == "end_phase":
        raise PuzzleError("end_phase moves the turn on; the loader applies single actions only")
    if kind in ("play_card", "attach_part", "activate_ability"):
        if not _call(game, pid, action):
            raise PuzzleError(f"the engine refuses {kind} of {state.objects[action['source']].name}")
        return
    if kind == "declare_attackers":
        # resolve_combat_phase's step 1 (clankers_combat.py): flag, tap, declare.
        for oid in [o for o in _floor(state, pid) if o in action["attackers"]]:
            if not combat._validate_attacker(state, oid, pid):
                raise PuzzleError(f"{state.objects[oid].name} cannot attack")
            obj = state.objects[oid]
            obj.state.attacking = True
            obj.state.tapped = True
            combat._emit(Event(type=EventType.CLANKERS_ATTACK_DECLARE,
                               payload={"attacker_id": oid, "attacker_controller": pid},
                               source=oid, controller=pid))
        return
    if kind == "declare_blockers":
        # resolve_combat_phase's step 2: one blocker per attacker, each blocker once.
        attackers = set(_declared_attackers(state))
        if len(set(action["blocks"].values())) != len(action["blocks"]):
            raise PuzzleError("two blockers on one attacker")
        for blocker, attacker in action["blocks"].items():
            if attacker not in attackers or not combat._validate_blocker(state, blocker, pid):
                raise PuzzleError(f"{state.objects[blocker].name} cannot block {state.objects[attacker].name}")
            state.objects[blocker].state.blocking = True
            combat._emit(Event(type=EventType.CLANKERS_BLOCK_DECLARE,
                               payload={"attacker_id": attacker, "blocker_id": blocker, "blocker_controller": pid},
                               source=blocker, controller=pid))
        return
    raise PuzzleError(f"the loader applies no {kind!r}")


def apply_now(built: Built, action: dict) -> None:
    if action not in legal_now(built):
        raise PuzzleError(f"{action} is not legal at this decision")
    _apply(built, built.seat, action)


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
        if key in ("source", "host"):
            ok = have == (None if want is None else resolve(built, want))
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
        elif key == "modes":
            ok = tuple(have) == tuple(want)
        elif key in ("kind", "placement", "x", "ability", "refill"):
            ok = have == want
        else:
            raise PuzzleError(f"unknown pattern key {key!r}")
        if not ok:
            return False
    return True


# ---------------------------------------------------------------------------
# The seat's view
# ---------------------------------------------------------------------------

def _public(state: Any, oid: str) -> dict:
    obj = state.objects[oid]
    card: dict = {"name": obj.name, "tapped": bool(obj.state.tapped)}
    if _is_unit(obj):
        card.update(power=clankers.compute_effective_power(state, oid),
                    integrity=clankers.compute_effective_integrity(state, oid),
                    damage=int(obj.state.damage_marked), attacking=bool(obj.state.attacking),
                    blocking=bool(obj.state.blocking),
                    parts=sorted([state.objects[p].name, bool(state.objects[p].state.tapped)]
                                 for p in obj.state.attachments))
    return card


def seat_view(built: Built) -> dict:
    """What the deciding seat sees, with no object id in it.

    Public (reader's note §4): both floors with effective power and integrity, marked
    damage, tapped, attacking and blocking, and the parts on each chassis; integrity,
    compute, scrap and the refill flag; both Cores; both scrap heaps. The seat's own hand is
    named; the other hand and both libraries are counts.
    """
    state = built.game.state
    names = lambda ids: sorted(state.objects[oid].name for oid in ids)  # noqa: E731
    key = lambda card: sorted(card.items())  # noqa: E731
    players = {}
    for seat, pid in built.seats.items():
        hand = state.zones[f"hand_{pid}"].objects
        players[seat] = {
            "core": state.objects[state.clankers_cores[pid]].name,
            "integrity": state.clankers_workshop_integrity[pid],
            "compute": state.clankers_compute_pool[pid], "compute_cap": state.clankers_compute_cap[pid],
            "scrap": state.clankers_scrap_pool[pid], "refill_used": state.clankers_refill_used[pid],
            "hand": names(hand) if pid == built.seat else len(hand),
            "library": len(state.zones[f"library_{pid}"].objects),
            "scrap_heap": names(state.zones[f"clankers_scrap_heap_{pid}"].objects),
            "floor": sorted((_public(state, oid) for oid in _floor(state, pid)
                             if state.objects[oid].state.attached_to is None), key=key),
        }
    return {"seat": _seat_of(built, built.seat), "decision": built.decision, "turn": state.turn_number,
            "phase": state.clankers_current_phase, "active": _seat_of(built, state.active_player),
            "players": players}
