"""Set each SCP puzzle position up as a real SCP game, from puzzles.yaml alone.

The interface is PUZ-schema's ("Setting a position up from data alone",
docs/draft-door/wave-2/PUZ-schema.md); docs/draft-door/wave-2/PUZ-scp.md adds what
is particular to SCP. ``p1`` is the Foundation and ``p2`` the Insurgency, the order
``setup_scp_game`` uses. Every SCP decision is a ``main`` action: rez and break are
policies inside one ``infiltrate`` call, so no position stops mid-run.

An action is legal when the scp verb that ``SCPTurnManager.execute_action``
dispatches it to accepts it on a fork of the game: it returns ok, raises nothing,
spends AP, and a played card lands where its placement says.
"""
from __future__ import annotations

import random
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

import yaml

from src.ai.core.fork import fork
from src.cards.scp.decks import SCP_FOUNDATION_DECKS, SCP_INSURGENCY_DECKS
from src.engine import scp
from src.engine.game import Game
from src.engine.turn import Phase, Step
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, ZoneType

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
FACTIONS = {"p1": scp.FOUNDATION, "p2": scp.INSURGENCY}
DECKS = {"p1": SCP_FOUNDATION_DECKS, "p2": SCP_INSURGENCY_DECKS}
DECISIONS = ("main",)
KINDS = ("gain", "draw", "play", "advance", "contain", "infiltrate", "activate", "end_turn")
CENTRALS = tuple(f"central:{name}" for name in scp.CENTRALS)

SETUP_KEYS = {"seed", "turn", "phase", "active", "players", "prelude"}
_SEAT_KEYS = {"deck", "identity", "hand", "hand_random", "library", "graveyard",
              "credits", "ap", "containment_points", "liberation_points", "exposed"}
SEAT_KEYS = {"p1": _SEAT_KEYS | {"total_breach", "cells", "centrals", "assets"},
             "p2": _SEAT_KEYS | {"rig"}}
SCALARS = ("credits", "containment_points", "liberation_points", "exposed", "total_breach")
CELL_KEYS = {"label", "anomaly", "layers"}
ANOMALY_FIELDS = {"advancement", "facedown", "status"}
LAYER_FIELDS = {"rezzed"}
RIG_KINDS = {CardType.SCP_OPERATIVE: "operative", CardType.SCP_TOOL: "tool"}


class PuzzleError(Exception):
    """The position cannot be built or read as written."""


@dataclass
class Built:
    game: Any
    seats: dict[str, str]
    labels: dict[str, str]
    seat: str
    decision: str
    cells: dict[str, int] = field(default_factory=dict)        # cell label -> engine cell id
    names: dict[str, list[str]] = field(default_factory=dict)  # card name -> ids the setup placed
    where: dict[str, str] = field(default_factory=dict)        # placed id -> where the setup put it


def load_document(path: Path = PUZZLES) -> dict:
    return yaml.safe_load(path.read_text())


def load_positions() -> list[dict]:
    return load_document()["positions"]


# ---------------------------------------------------------------------------
# build
# ---------------------------------------------------------------------------

def build(position: dict) -> Built:
    setup = position["setup"]
    _check_keys(setup, SETUP_KEYS, "setup")
    if position["decision"] not in DECISIONS:
        raise PuzzleError(f"SCP has no {position['decision']!r} decision")
    if setup.get("phase", "main") != "main":
        raise PuzzleError("every SCP decision is in the main phase")
    if setup["active"] != position["seat"]:
        raise PuzzleError("only the active seat acts in an SCP main phase")
    if setup["turn"] % 2 != (1 if setup["active"] == "p1" else 0):
        raise PuzzleError("the Foundation moves on odd turns and the Insurgency on even ones")

    game = Game(mode="scp")
    players = {"p1": game.add_player("Foundation"), "p2": game.add_player("Insurgency")}
    for seat, player in players.items():
        scp.setup_scp_player(game, player, FACTIONS[seat])
    game.turn_manager.set_turn_order([players["p1"].id, players["p2"].id])
    built = Built(game=game, seats={s: p.id for s, p in players.items()}, labels={},
                  seat=players[position["seat"]].id, decision=position["decision"])

    rng = random.Random(setup["seed"])
    for seat in SEATS:
        _build_seat(built, seat, setup["players"][seat], rng)
    _set_turn(built, setup)
    game.state.rng_seed = setup["seed"]
    game.state._rng = None
    _get_rng(game.state)

    for step in setup.get("prelude") or []:
        step = dict(step)
        if step.pop("seat") != setup["active"]:
            raise PuzzleError("only the active seat acts in an SCP main phase")
        found = [a for a in legal_now(built) if matches(a, step, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        apply_now(built, found[0])

    _check_invariants(built, setup)
    return built


def _check_keys(mapping: dict, allowed: set, where: str) -> None:
    unknown = set(mapping) - allowed
    if unknown:
        raise PuzzleError(f"{where}: unknown keys {sorted(unknown)}")


def _entry(entry: Any, fields: set) -> tuple[str, dict]:
    if isinstance(entry, str):
        return entry, {}
    _check_keys(entry, {"card", "label"} | fields, f"card {entry.get('card')!r}")
    return entry["card"], entry


def _build_seat(built: Built, seat: str, spec: dict, rng: random.Random) -> None:
    _check_keys(spec, SEAT_KEYS[seat], f"players.{seat}")
    game, pid = built.game, built.seats[seat]
    key = spec["deck"]
    if key not in DECKS[seat]:
        raise PuzzleError(f"{seat}: {key!r} is not a served {FACTIONS[seat]} deck")
    identity, deck_builder = DECKS[seat][key]
    deck = deck_builder()
    by_name = {cd.name: cd for cd in deck}
    left = Counter(cd.name for cd in deck)
    rec = scp.ensure_scp_state(game.state, pid)

    if spec.get("identity", True):
        # As setup_scp_game installs it (scp.py:1098-1108), before the scalars a passive changes.
        ident = game.create_object(name=identity.name, owner_id=pid, zone=ZoneType.BATTLEFIELD,
                                   characteristics=identity.characteristics, card_def=identity)
        ident.state.scp_role = "identity"
        rec["identity"] = ident.id
        if callable(identity.scp_passive):
            identity.scp_passive(game, pid, ident)

    def place(entry: Any, zone: ZoneType, where: str, kinds: Optional[set] = None,
              fields: set = frozenset(), listed: bool = True):
        name, given = _entry(entry, fields)
        if left[name] < 1:
            raise PuzzleError(f"{seat}: {name!r} is not in {key}, or every copy is already placed")
        left[name] -= 1
        cd = by_name[name]
        if kinds is not None and cd.scp_kind not in kinds:
            raise PuzzleError(f"{seat}: {name} cannot go in {where}")
        obj = game.create_object(name=name, owner_id=pid, zone=zone,
                                 characteristics=cd.characteristics, card_def=cd)
        if "label" in given:
            if given["label"] in built.labels or given["label"] in built.cells:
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

    # Installed cards carry the fields their install verb sets (scp.py:527-570); no install
    # event fires and no on_install runs, as if they had been there.
    for number, cell_spec in enumerate(spec.get("cells", []), 1):
        _check_keys(cell_spec, CELL_KEYS, "cell")
        label = cell_spec["label"]
        if label in built.cells or label in built.labels:
            raise PuzzleError(f"label {label!r} is used twice")
        built.cells[label] = number
        cell = {"id": number, "anomaly": None, "layers": []}
        if cell_spec.get("anomaly") is not None:
            obj, given = place(cell_spec["anomaly"], ZoneType.BATTLEFIELD, f"cell:{number}:anomaly",
                               {CardType.SCP_ANOMALY}, ANOMALY_FIELDS)
            if given.get("status", "advancing") != "advancing":
                raise PuzzleError("an anomaly in a cell is advancing; contain takes it out of the cell")
            obj.state.scp_role = "anomaly"
            obj.state.scp_facedown = bool(given.get("facedown", True))
            obj.state.scp_advancement = int(given.get("advancement", 0))
            obj.state.scp_cell = number
            obj.state.scp_status = "advancing"
            cell["anomaly"] = obj.id
        for layer in cell_spec.get("layers", []):
            obj = _place_layer(place, layer, ("cell", number))
            cell["layers"].append(obj.id)
        rec["cells"].append(cell)
    rec["next_cell_id"] = len(rec["cells"]) + 1
    for central, layers in (spec.get("centrals") or {}).items():
        if central not in scp.CENTRALS:
            raise PuzzleError(f"no central named {central!r}")
        for layer in layers:
            rec["centrals"][central].append(_place_layer(place, layer, ("central", central)).id)
    for entry in spec.get("assets", []):
        obj, _ = place(entry, ZoneType.BATTLEFIELD, "assets", {CardType.SCP_ASSET})
        obj.state.scp_role = "asset"
        obj.state.scp_facedown = True
        rec["assets"].append(obj.id)
    for entry in spec.get("rig", []):
        obj, _ = place(entry, ZoneType.BATTLEFIELD, "rig", set(RIG_KINDS))
        obj.state.scp_role = RIG_KINDS[obj.card_def.scp_kind]
        obj.state.scp_facedown = False
        rec["rig"].append(obj.id)

    # The library: the listed cards on top, then the deck rest shuffled by seed, after
    # hand_random takes its cards off the front of that rest. The top is the zone's last id.
    top = [place(entry, ZoneType.LIBRARY, "library")[0] for entry in spec.get("library", [])]
    rest = sorted(left.elements())
    rng.shuffle(rest)
    dealt = spec.get("hand_random", 0)
    if dealt > len(rest):
        raise PuzzleError(f"{seat}: hand_random {dealt} is more than the {len(rest)} cards left")
    for name in rest[:dealt]:
        place(name, ZoneType.HAND, "hand", listed=False)
    top += [place(name, ZoneType.LIBRARY, "library", listed=False)[0] for name in rest[dealt:]]
    game.state.zones[f"library_{pid}"].objects = [obj.id for obj in reversed(top)]

    for scalar in SCALARS:
        if scalar in spec:
            rec[scalar] = int(spec[scalar])


def _place_layer(place, entry: Any, guard: tuple) -> Any:
    obj, given = place(entry, ZoneType.BATTLEFIELD, f"{guard[0]}:{guard[1]}:layer",
                       {CardType.SCP_LAYER}, LAYER_FIELDS)
    rezzed = bool(given.get("rezzed", False))
    obj.state.scp_role = "layer"
    obj.state.scp_facedown = not rezzed
    obj.state.scp_rezzed = rezzed
    obj.state.scp_guard = guard
    return obj


def _set_turn(built: Built, setup: dict) -> None:
    """The active seat at its main phase, as SCPTurnManager.run_turn leaves it (scp_turn.py:36-75)."""
    state, tm = built.game.state, built.game.turn_manager
    active = built.seats[setup["active"]]
    tm.turn_state.turn_number = state.turn_number = int(setup["turn"])
    tm.turn_state.active_player_id = state.active_player = state.priority_player = active
    tm.current_player_index = tm.turn_order.index(active)
    tm.turn_state.phase = Phase.PRECOMBAT_MAIN
    tm.turn_state.step = Step.MAIN
    scp.reset_turn_resources(state, active)
    for seat, pid in built.seats.items():
        rec = scp.ensure_scp_state(state, pid)
        rec["ap"] = int(setup["players"][seat].get("ap", rec["ap"]))


def _where_now(state: Any, oid: str) -> str:
    """Where an object is, read back from the zones and the scp records."""
    obj = state.objects[oid]
    if obj.zone != ZoneType.BATTLEFIELD:
        return obj.zone.name.lower()
    rec = scp.ensure_scp_state(state, obj.owner)
    for cell in rec["cells"]:
        if cell["anomaly"] == oid:
            return f"cell:{cell['id']}:anomaly"
        if oid in cell["layers"]:
            return f"cell:{cell['id']}:layer"
    for central, stack in rec["centrals"].items():
        if oid in stack:
            return f"central:{central}:layer"
    for part in ("assets", "rig"):
        if oid in rec[part]:
            return part
    return "identity" if rec.get("identity") == oid else "loose"


def _check_invariants(built: Built, setup: dict) -> None:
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
    if set(seen) != set(state.objects):
        raise PuzzleError("an object is in no zone")
    for oid, where in built.where.items():
        if _where_now(state, oid) != where:
            raise PuzzleError(f"{state.objects[oid].name} is at {_where_now(state, oid)}, not {where}")
    for seat, pid in built.seats.items():
        spec = setup["players"][seat]
        counts = {"hand": len(scp.hand_ids(state, pid)), "graveyard": len(scp.discard_ids(state, pid))}
        want = {"hand": len(spec.get("hand", [])) + spec.get("hand_random", 0),
                "graveyard": len(spec.get("graveyard", []))}
        if counts != want:
            raise PuzzleError(f"{seat}: zone counts {counts}, setup says {want}")
        placed = sum(1 for oid in built.where if state.objects[oid].owner == pid)
        deck = DECKS[seat][spec["deck"]][1]()
        if placed != len(deck):
            raise PuzzleError(f"{seat}: {placed} cards in the game, the deck has {len(deck)}")


# ---------------------------------------------------------------------------
# Actions: candidates from the state, accepted on a fork
# ---------------------------------------------------------------------------

def _action(kind: str, source: Optional[str] = None, placement: Optional[str] = None) -> dict:
    return {"kind": kind, "source": source, "targets": (), "modes": (), "placement": placement,
            "x": None, "attackers": frozenset(), "blocks": {}}


def _candidates(game: Any, pid: str) -> list[dict]:
    state = game.state
    rec = scp.ensure_scp_state(state, pid)
    foundation = scp.ensure_scp_state(state, scp.foundation_id(state))
    cells = [f"cell:{cell['id']}" for cell in foundation["cells"]]
    out = [_action("gain"), _action("draw")]
    for oid in scp.hand_ids(state, pid):
        kind = state.objects[oid].card_def.scp_kind
        if kind == CardType.SCP_ANOMALY:
            placements = ["new_cell", *cells]
        elif kind == CardType.SCP_LAYER:
            placements = ["new_cell", *cells, *CENTRALS]
        else:
            placements = [None]
        out += [_action("play", oid, p) for p in placements]
    # Only the Foundation advances and contains, and only the Insurgency infiltrates (scp.md:12).
    if rec["faction"] == scp.FOUNDATION:
        for cell in rec["cells"]:
            if cell["anomaly"]:
                out += [_action("advance", cell["anomaly"]), _action("contain", cell["anomaly"])]
    else:
        out += [_action("infiltrate", placement=p) for p in (*cells, *CENTRALS)]
    for oid in rec["assets"] + rec["rig"]:
        if callable(getattr(state.objects[oid].card_def, "scp_ability", None)):
            out.append(_action("activate", oid))
    out.append(_action("end_turn"))
    return out


def _target(placement: str) -> tuple:
    where, _, name = placement.partition(":")
    return ("cell", int(name)) if where == "cell" else ("central", name)


def _call(game: Any, pid: str, action: dict) -> tuple[bool, str, list]:
    """The scp verb SCPTurnManager.execute_action dispatches this kind to (scp_turn.py:117-146)."""
    kind, source, placement = action["kind"], action["source"], action["placement"]
    if kind == "gain":
        return scp.gain_credits(game, pid)
    if kind == "draw":
        return scp.draw_action(game, pid)
    if kind == "play":
        if placement is None or placement == "new_cell":
            return scp.play_card(game, pid, source)
        if placement.startswith("cell:"):
            return scp.play_card(game, pid, source, cell_id=_target(placement)[1])
        return scp.play_card(game, pid, source, target=_target(placement))
    if kind == "advance":
        return scp.advance(game, pid, source)
    if kind == "contain":
        return scp.contain(game, pid, source)
    if kind == "infiltrate":
        return scp.infiltrate(game, pid, _target(placement))
    if kind == "activate":
        return scp.activate_ability(game, pid, source)
    raise PuzzleError(f"no scp verb for {kind!r}")


def _landed(game: Any, pid: str, action: dict, new_cell: int) -> bool:
    """A played card left the hand and went where its placement says."""
    obj = game.state.objects[action["source"]]
    if obj.zone == ZoneType.HAND:
        return False
    placement = action["placement"]
    if placement is None:
        return True
    where = ("cell", new_cell) if placement == "new_cell" else _target(placement)
    if obj.card_def.scp_kind == CardType.SCP_ANOMALY:
        return where == ("cell", obj.state.scp_cell)
    return where == tuple(obj.state.scp_guard)


def _accepted(game: Any, pid: str, action: dict) -> bool:
    if action["kind"] == "end_turn":
        return game.state.active_player == pid
    copy = fork(game)
    rec = scp.ensure_scp_state(copy.state, pid)
    ap, new_cell = rec["ap"], rec["next_cell_id"]
    try:
        ok, _reason, _events = _call(copy, pid, action)
    except Exception:  # noqa: BLE001 - a verb that raises has not accepted the action
        return False
    if not ok or rec["ap"] >= ap:
        return False
    return action["kind"] != "play" or _landed(copy, pid, action, new_cell)


def legal_now(built: Built) -> list[dict]:
    game = built.game
    return [a for a in _candidates(game, built.seat) if _accepted(game, built.seat, a)]


def apply_now(built: Built, action: dict) -> None:
    if action["kind"] == "end_turn":
        raise PuzzleError("end_turn runs the turn manager; the loader applies main-phase verbs only")
    if not _accepted(built.game, built.seat, action):
        raise PuzzleError(f"the engine refuses {action}")
    ok, reason, _events = _call(built.game, built.seat, action)
    if not ok:
        raise PuzzleError(reason)


# ---------------------------------------------------------------------------
# Patterns
# ---------------------------------------------------------------------------

def resolve(built: Built, ref: str) -> str:
    """A label, a card name the setup placed exactly once, or @p1/@p2."""
    if ref in ("@p1", "@p2"):
        return ref
    if ref in built.labels:
        return built.labels[ref]
    ids = built.names.get(ref, [])
    if len(ids) != 1:
        raise PuzzleError(f"{ref!r} names {len(ids)} cards in the setup; a reference needs exactly 1")
    return ids[0]


def resolve_placement(built: Built, word: str) -> str:
    if word == "new_cell" or word in CENTRALS:
        return word
    label = word.removeprefix("cell:")
    if word.startswith("cell:") and label in built.cells:
        return f"cell:{built.cells[label]}"
    raise PuzzleError(f"unknown placement {word!r}")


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
        elif key == "placement":
            ok = have == resolve_placement(built, want)
        elif key == "modes":
            ok = tuple(have) == tuple(want)
        elif key in ("kind", "x"):
            ok = have == want
        else:
            raise PuzzleError(f"unknown pattern key {key!r}")
        if not ok:
            return False
    return True


# ---------------------------------------------------------------------------
# The seat's view
# ---------------------------------------------------------------------------

def _no_ids(card: Optional[dict]) -> Optional[dict]:
    return None if card is None else {k: v for k, v in card.items() if k != "id"}


def seat_view(built: Built) -> dict:
    """What the deciding seat sees, with no object id in it.

    The board is scp.public_board for the seat (face-down cards it does not own are
    "[FACE-DOWN]"; heat is public). Its own hand is named; the other hand and both
    libraries are counts. Both discards are named: a card reaches a discard by being
    played, freed, sprung or trashed in front of both seats.
    """
    state = built.game.state
    board = scp.public_board(state, built.seat)
    seat_of = {pid: seat for seat, pid in built.seats.items()}
    names = lambda ids: sorted(state.objects[oid].name for oid in ids)  # noqa: E731
    players = {}
    for seat, pid in built.seats.items():
        rec, public = scp.ensure_scp_state(state, pid), board["players"][pid]
        hand = scp.hand_ids(state, pid)
        players[seat] = {
            **{k: public[k] for k in ("faction", "credits", "ap", "containment_points",
                                      "liberation_points", "total_breach", "exposed")},
            "identity": state.objects[rec["identity"]].name if rec.get("identity") else None,
            "hand": names(hand) if pid == built.seat else len(hand),
            "library": len(scp.deck_ids(state, pid)),
            "discard": names(scp.discard_ids(state, pid)),
            "cells": [{"id": c["id"], "anomaly": _no_ids(c["anomaly"]),
                       "layers": [_no_ids(layer) for layer in c["layers"]]} for c in public["cells"]],
            "centrals": {k: [_no_ids(layer) for layer in v] for k, v in public["centrals"].items()},
            "assets": ["[FACE-DOWN]" if scp.card_hidden_from(state, state.objects[oid], built.seat)
                       else state.objects[oid].name for oid in rec["assets"]],
            "rig": [state.objects[oid].name for oid in rec["rig"]],
        }
    return {"seat": seat_of[built.seat], "decision": built.decision, "turn": state.turn_number,
            "active": seat_of[state.active_player], "players": players}
