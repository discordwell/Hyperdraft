"""Set each Depths puzzle position up as a real Depths game, from puzzles.yaml alone.

The interface is PUZ-schema's ("Setting a position up from data alone",
docs/draft-door/wave-2/PUZ-schema.md); docs/draft-door/wave-2/PUZ-dep.md adds what
is particular to Depths. ``p1`` and ``p2`` are the first and second players added.

Decisions: ``main`` (deploy, attach, cast, depth moves, in MANEUVER or REGROUP),
``attack`` (the attack declaration, each attacker with a target and a firing band),
``respond`` (the defender's Sonar spends) and ``block`` (interceptions). A combat
position's attackers are declared by a ``DepthsCombatManager`` the loader makes
itself, never ``game.combat_manager`` (at the base that is MTG's manager).

An action is legal when the engine accepts it:

- main kinds: the ``depths`` function ``DepthsTurnManager.execute_action`` dispatches
  the kind to accepts it on a fork of the game (it returns ok, raises nothing and
  makes the change it should);
- ``declare_attackers``: each attacker passes ``_validate_attacker`` and its target is
  in ``legal_targets_for``;
- ``detect``: the Sonar on each attacker is its ``detection_cost`` and the seat holds
  the total;
- ``declare_interceptors``: each pair passes ``can_intercept``, one interceptor per
  attacker and one attacker per interceptor.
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
from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS, make_subs_flagship
from src.engine import depths
from src.engine.depths import DepthBand, DepthsChargeSystem
from src.engine.depths_combat import (
    AttackerSpec,
    BlockerSpec,
    DepthsCombatManager,
    can_intercept,
    detection_cost,
    is_detected,
    legal_targets_for,
)
from src.engine.game import Game
from src.engine.turn import Phase, Step
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, ZoneType

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
NAMES = {"p1": "Player", "p2": "AI Opponent"}
# SUBS_wolfpack_lean is in the registry but no seat is dealt it, and DEP-11 deletes it.
DECKS = ("SUBS_wolfpack", "SUBS_silent_hunter", "SUBS_carrier", "SUBS_deep_strike")
DECISIONS = ("main", "attack", "respond", "block")
MAIN_KINDS = ("deploy_vessel", "dive", "surface_vessel", "lay_mine", "attach",
              "cast_spell", "activate_ability", "end_turn")
DECISION_OF = {**{kind: "main" for kind in MAIN_KINDS}, "declare_attackers": "attack",
               "detect": "respond", "declare_interceptors": "block"}
KINDS = tuple(DECISION_OF)
BANDS = tuple(band.name for band in DepthBand)
# The turn manager's phase for each Depths phase a decision can be in (depths_turn.py run_turn).
PHASES = {"maneuver": (Phase.PRECOMBAT_MAIN, Step.MAIN),
          "engagement": (Phase.COMBAT, Step.BEGINNING_OF_COMBAT),
          "regroup": (Phase.POSTCOMBAT_MAIN, Step.MAIN)}
GAME_KEYS = ("fire_from", "attack_targets", "sonar")

SETUP_KEYS = {"seed", "turn", "phase", "active", "players", "prelude"}
SEAT_KEYS = {"deck", "torpedo", "sonar", "flagship_hull", "hand", "hand_random",
             "library", "graveyard", "fleet"}
CARD_KEYS = {"card", "label"}
FLEET_KEYS = CARD_KEYS | {"band", "sick", "tapped", "detected", "damage", "attached"}
# Cards in play other than Vessels, and where they sit: mines at a band, Doctrines with none.
FLEET_TYPES = {CardType.DEPTHS_VESSEL, CardType.DEPTHS_MINE, CardType.ENCHANTMENT}
ATTACHMENT_TYPES = {CardType.DEPTHS_CREW, CardType.DEPTHS_WEAPON}
CASTABLE_TYPES = {CardType.INSTANT, CardType.SORCERY, CardType.ENCHANTMENT}
MAX_DECLARATIONS = 50_000


class PuzzleError(Exception):
    """The position cannot be built or read as written."""


@dataclass
class Built:
    game: Any
    seats: dict[str, str]
    labels: dict[str, str]
    seat: str
    decision: str
    combat: DepthsCombatManager = field(default_factory=DepthsCombatManager)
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
    decision, phase = position["decision"], setup["phase"]
    if decision not in DECISIONS:
        raise PuzzleError(f"Depths has no {decision!r} decision")
    if phase not in PHASES:
        raise PuzzleError(f"no decision is taken in phase {phase!r}")
    if (decision == "main") != (phase in ("maneuver", "regroup")):
        raise PuzzleError(f"a {decision} decision is not taken in {phase}")
    if (position["seat"] == setup["active"]) != (decision in ("main", "attack")):
        raise PuzzleError(f"the {'active' if decision in ('main', 'attack') else 'other'} seat takes a {decision} decision")

    # As match.py's depths block: each seat gets setup_depths_player with a SUBS Flagship.
    # With no deck it draws its opening hand from an empty library and loses; undo that.
    game = Game(mode="depths")
    players = {seat: game.add_player(NAMES[seat]) for seat in SEATS}
    for player in players.values():
        depths.setup_depths_player(game, player, [], make_subs_flagship(f"{player.name} Flagship"))
        player.has_lost = False
    built = Built(game=game, seats={s: p.id for s, p in players.items()}, labels={},
                  seat=players[position["seat"]].id, decision=decision)

    rng = random.Random(setup["seed"])
    for seat in SEATS:
        _build_seat(built, seat, setup["players"][seat], rng, int(setup["turn"]))
    _set_turn(built, setup)
    game.state.rng_seed = setup["seed"]
    game.state._rng = None
    _get_rng(game.state)

    for step in setup.get("prelude") or []:
        step = dict(step)
        seat = step.pop("seat")
        kind = step.get("kind")
        if kind not in DECISION_OF or kind == "end_turn":
            raise PuzzleError(f"prelude step {kind!r} is not an action the loader applies")
        if (seat == setup["active"]) != (DECISION_OF[kind] in ("main", "attack")):
            raise PuzzleError(f"prelude step {kind!r} is not {seat}'s to take")
        found = [a for a in _legal_for(built, built.seats[seat], DECISION_OF[kind])
                 if matches(a, step, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        _apply(built, built.seats[seat], found[0])

    _check_invariants(built, setup)
    return built


def _check_keys(mapping: dict, allowed: set, where: str) -> None:
    unknown = set(mapping) - allowed
    if unknown:
        raise PuzzleError(f"{where}: unknown keys {sorted(unknown)}")


def _band(word: str) -> DepthBand:
    if word not in BANDS:
        raise PuzzleError(f"no band named {word!r}")
    return DepthBand[word]


def _build_seat(built: Built, seat: str, spec: dict, rng: random.Random, turn: int) -> None:
    _check_keys(spec, SEAT_KEYS, f"players.{seat}")
    game, pid = built.game, built.seats[seat]
    state, player = game.state, game.state.players[pid]
    key = spec["deck"]
    if key not in DECKS:
        raise PuzzleError(f"{seat}: {key!r} is not a served Depths deck")
    deck = SUBS_STARTER_DECKS[key]()
    by_name = {cd.name: cd for cd in deck}
    left = Counter(cd.name for cd in deck)

    def place(entry: Any, zone: ZoneType, where: str, fields: set = CARD_KEYS, listed: bool = True):
        name, given = (entry, {}) if isinstance(entry, str) else (entry.get("card"), entry)
        _check_keys(given, fields, f"card {name!r}")
        if left[name] < 1:
            raise PuzzleError(f"{seat}: {name!r} is not in {key}, or every copy is already placed")
        left[name] -= 1
        cd = by_name[name]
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

    # Cards in play are made on the battlefield with no zone-change event, so no
    # enter trigger fires; create_object registers their standing effects.
    for entry in spec.get("fleet", []):
        obj, given = place(entry, ZoneType.BATTLEFIELD, "fleet", FLEET_KEYS)
        types = obj.characteristics.types
        if not types & FLEET_TYPES:
            raise PuzzleError(f"{obj.name} is not a Vessel, a mine or a Doctrine")
        if depths.is_vessel(obj):
            default = getattr(obj.card_def, "depths_default_depth", None) or DepthBand.SURFACE
            obj.state.depth_band = _band(given["band"]) if "band" in given else default
            obj.state.summoning_sickness = bool(given.get("sick", False))
            obj.state.tapped = bool(given.get("tapped", False))
            if given.get("detected", False):
                obj.state.detected = True
                obj.state.detected_until = "end_of_turn"
            obj.state.damage = int(given.get("damage", 0))
            if not 0 <= obj.state.damage < int(obj.characteristics.toughness):
                raise PuzzleError(f"{obj.name}: damage {obj.state.damage} would have sunk it")
            for item in given.get("attached", []):
                att, _ = place(item, ZoneType.BATTLEFIELD, "fleet")
                if not att.characteristics.types & ATTACHMENT_TYPES:
                    raise PuzzleError(f"{att.name} is not a Crew or a Weapon")
                # As attach.py's ATTACH handler binds them.
                att.state.attached_to = obj.id
                obj.state.attachments.append(att.id)
        else:
            vessel_only = set(given) & {"sick", "tapped", "detected", "damage", "attached"}
            if vessel_only:
                raise PuzzleError(f"{obj.name} is not a Vessel: {sorted(vessel_only)}")
            if depths.is_mine(obj):
                obj.state.depth_band = _band(given.get("band", "PERISCOPE"))
            elif "band" in given:
                raise PuzzleError(f"{obj.name} sits at no band")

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

    cap = DepthsChargeSystem.cap_for_turn(turn)
    player.tc, player.sc = int(spec.get("torpedo", 0)), int(spec.get("sonar", 0))
    if not (0 <= player.tc <= cap and 0 <= player.sc <= cap):
        raise PuzzleError(f"{seat}: charges {player.tc}T {player.sc}S are over turn {turn}'s cap of {cap}")
    flagship = depths.get_flagship(pid, state)
    hull = int(spec.get("flagship_hull", flagship.characteristics.toughness))
    if not 0 < hull <= flagship.characteristics.toughness:
        raise PuzzleError(f"{seat}: flagship_hull {hull} is not a floating Flagship")
    # As DepthsModeAdapter.apply_player_damage keeps them: damage on the Flagship, life mirrors hull.
    flagship.state.damage = flagship.characteristics.toughness - hull
    player.life = hull


def _set_turn(built: Built, setup: dict) -> None:
    """The active seat in its phase, as DepthsTurnManager.run_turn leaves it (depths_turn.py)."""
    state, tm = built.game.state, built.game.turn_manager
    active = built.seats[setup["active"]]
    other = next(pid for pid in built.seats.values() if pid != active)
    turn = int(setup["turn"])
    if turn < 1:
        raise PuzzleError("the first turn is turn 1")
    # The turn counter counts both players' turns, so the first player moves on odd turns.
    tm.set_turn_order([active, other] if turn % 2 else [other, active])
    tm.turn_state.turn_number = state.turn_number = turn
    tm.turn_state.active_player_id = state.active_player = state.priority_player = active
    tm.current_player_index = tm.turn_order.index(active)
    tm.turn_state.phase, tm.turn_state.step = PHASES[setup["phase"]]


def _zone_word(state: Any, oid: str) -> str:
    zone = state.objects[oid].zone
    return "fleet" if zone == ZoneType.BATTLEFIELD else zone.name.lower()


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
        if _zone_word(state, oid) != where:
            raise PuzzleError(f"{state.objects[oid].name} is in {_zone_word(state, oid)}, not {where}")
    for seat, pid in built.seats.items():
        spec = setup["players"][seat]
        hand = len(state.zones[f"hand_{pid}"].objects)
        graveyard = len(state.zones[f"graveyard_{pid}"].objects)
        want = (len(spec.get("hand", [])) + spec.get("hand_random", 0), len(spec.get("graveyard", [])))
        if (hand, graveyard) != want:
            raise PuzzleError(f"{seat}: hand and graveyard hold {(hand, graveyard)}, the setup says {want}")
        placed = sum(1 for oid in built.where if state.objects[oid].owner == pid)
        if placed != len(SUBS_STARTER_DECKS[spec["deck"]]()):
            raise PuzzleError(f"{seat}: {placed} cards in the game, the deck has a different count")
        if depths.get_flagship(pid, state) is None:
            raise PuzzleError(f"{seat} has no Flagship")
    if built.game.is_game_over():
        raise PuzzleError("the game is over")
    declared = bool(built.combat.combat.attackers)
    if declared != (built.decision in ("respond", "block")):
        raise PuzzleError(f"a {built.decision} decision with {'an' if declared else 'no'} attack declared")


# ---------------------------------------------------------------------------
# Actions
# ---------------------------------------------------------------------------

def _action(kind: str, source: Optional[str] = None, *, targets: tuple = (),
            placement: Optional[str] = None, x: Optional[int] = None, **game: Any) -> dict:
    action = {"kind": kind, "source": source, "targets": targets, "modes": (), "placement": placement,
              "x": x, "attackers": frozenset(), "blocks": {}}
    action.update({key: dict(game.get(key, {})) for key in GAME_KEYS})
    return action


def _seat_of(built: Built, pid: str) -> str:
    return next(seat for seat, p in built.seats.items() if p == pid)


def _own(state: Any, pid: str, zone: str) -> list[Any]:
    return [state.objects[oid] for oid in state.zones[zone].objects
            if state.objects[oid].controller == pid]


def _main_candidates(game: Any, pid: str) -> list[dict]:
    state = game.state
    fleet = _own(state, pid, "battlefield")
    vessels = [obj for obj in fleet if depths.is_vessel(obj)]
    out = []
    for card in [state.objects[oid] for oid in state.zones[f"hand_{pid}"].objects]:
        types = card.characteristics.types
        if depths.is_vessel(card):
            out += [_action("deploy_vessel", card.id, placement=band) for band in BANDS]
        elif depths.is_mine(card):
            out += [_action("lay_mine", card.id, placement=band) for band in BANDS]
        elif types & ATTACHMENT_TYPES:
            out += [_action("attach", card.id, targets=(host.id,)) for host in vessels]
        elif types & CASTABLE_TYPES:
            # One cast per card, with no target: a targeted card makes its own pick. A cast per
            # legal target (cast_spell takes them since DEP-6) is DEP-10's, with the abilities' targets.
            out.append(_action("cast_spell", card.id))
    for vessel in vessels:
        out += [_action("dive", vessel.id), _action("surface_vessel", vessel.id)]
    for obj in fleet:
        for index, _ability in enumerate(getattr(obj.state, "activated_abilities", None) or []):
            out.append(_action("activate_ability", obj.id, x=index))
    out.append(_action("end_turn"))
    return out


def _call(game: Any, pid: str, action: dict) -> tuple[bool, str, list]:
    """The depths function DepthsTurnManager.execute_action dispatches this kind to."""
    kind, source = action["kind"], action["source"]
    if kind == "deploy_vessel":
        return depths.deploy_vessel(game, pid, card_id=source, depth_band=action["placement"])
    if kind == "dive":
        return depths.dive_vessel(game, pid, vessel_id=source)
    if kind == "surface_vessel":
        return depths.surface_vessel(game, pid, vessel_id=source)
    if kind == "lay_mine":
        return depths.lay_mine(game, pid, card_id=source, depth_band=action["placement"])
    if kind == "attach":
        return depths.attach(game, pid, attachment_id=source, target_id=action["targets"][0])
    if kind == "cast_spell":
        return depths.cast_spell(game, pid, card_id=source, targets=list(action["targets"]),
                                 modes=list(action["modes"]))
    if kind == "activate_ability":
        return depths.activate_ability(game, pid, source_id=source, ability_index=action["x"] or 0,
                                       targets=list(action["targets"]))
    raise PuzzleError(f"no depths function for {kind!r}")


def _made_its_change(before: Any, after: Any, pid: str, action: dict) -> bool:
    """The accepted action changed what it should: a card left the hand, a band moved."""
    kind, source = action["kind"], action["source"]
    obj, was = after.objects[source], before.objects[source]
    if kind in ("deploy_vessel", "lay_mine"):
        return obj.zone == ZoneType.BATTLEFIELD and obj.state.depth_band == DepthBand[action["placement"]]
    if kind == "dive":
        return (obj.state.depth_band.value == was.state.depth_band.value + 1
                and after.players[pid].sc == before.players[pid].sc - 1)
    if kind == "surface_vessel":
        return obj.state.depth_band.value == was.state.depth_band.value - 1
    if kind in ("attach", "cast_spell"):
        return obj.zone != ZoneType.HAND
    return True


def _accepted(game: Any, pid: str, action: dict) -> bool:
    copy = fork(game)
    try:
        ok, _reason, _events = _call(copy, pid, action)
    except Exception:  # noqa: BLE001 - a handler that raises has not accepted the action
        return False
    return ok and _made_its_change(game.state, copy.state, pid, action)


def _declarations(built: Built, pid: str) -> list[dict]:
    state = built.game.state
    options = []
    for vessel in _own(state, pid, "battlefield"):
        if not depths.is_vessel(vessel):
            continue
        mine = [None]
        for band in DepthBand:
            for target in legal_targets_for(vessel, state):
                spec = AttackerSpec(vessel_id=vessel.id, target_id=target, firing_depth_band=band)
                if built.combat._validate_attacker(state, spec)[0]:
                    mine.append(spec)
        options.append(mine)
    count = 1
    for mine in options:
        count *= len(mine)
    if count > MAX_DECLARATIONS:
        raise PuzzleError(f"{count} attack declarations; keep the position smaller")
    out = []
    for choice in itertools.product(*options):
        specs = [spec for spec in choice if spec is not None]
        out.append(_attack_action(specs))
    return out


def _attack_action(specs: list[AttackerSpec]) -> dict:
    action = _action("declare_attackers",
                     fire_from={s.vessel_id: s.firing_depth_band.name for s in specs},
                     attack_targets={s.vessel_id: s.target_id for s in specs})
    action["attackers"] = frozenset(s.vessel_id for s in specs)
    return action


def _detections(built: Built, pid: str) -> list[dict]:
    state = built.game.state
    costs = {}
    for spec in built.combat.combat.attackers:
        attacker = state.objects[spec.vessel_id]
        if not is_detected(attacker):
            costs[spec.vessel_id] = detection_cost(attacker, state)
    sonar = state.players[pid].sc
    out = []
    for size in range(len(costs) + 1):
        for chosen in itertools.combinations(sorted(costs), size):
            if sum(costs[a] for a in chosen) <= sonar:
                out.append(_action("detect", sonar={a: costs[a] for a in chosen}))
    return out


def _interceptions(built: Built, pid: str) -> list[dict]:
    state = built.game.state
    attacks = built.combat.combat.attackers
    pairs = [(vessel.id, spec.vessel_id) for spec in attacks for vessel in _own(state, pid, "battlefield")
             if depths.is_vessel(vessel) and can_intercept(vessel, spec, state)]
    out = []
    for size in range(len(pairs) + 1):
        for chosen in itertools.combinations(pairs, size):
            blockers, attackers = [b for b, _ in chosen], [a for _, a in chosen]
            if len(set(blockers)) == size and len(set(attackers)) == size:
                action = _action("declare_interceptors")
                action["blocks"] = dict(chosen)
                out.append(action)
    return out


def _legal_for(built: Built, pid: str, decision: str) -> list[dict]:
    if decision == "main":
        game = built.game
        return [a for a in _main_candidates(game, pid) if a["kind"] == "end_turn" or _accepted(game, pid, a)]
    if decision == "attack":
        return _declarations(built, pid)
    if decision == "respond":
        return _detections(built, pid)
    if decision == "block":
        return _interceptions(built, pid)
    raise PuzzleError(f"no {decision!r} decision")


def legal_now(built: Built) -> list[dict]:
    return _legal_for(built, built.seat, built.decision)


def _apply(built: Built, pid: str, action: dict) -> None:
    state, kind = built.game.state, action["kind"]
    if kind == "end_turn":
        raise PuzzleError("end_turn runs the turn manager; the loader applies single actions only")
    if kind == "declare_attackers":
        specs = [AttackerSpec(vessel_id=a, target_id=action["attack_targets"][a],
                              firing_depth_band=DepthBand[action["fire_from"][a]])
                 for a in sorted(action["attackers"])]
        _ok, reason, accepted = built.combat.declare_attackers(state, specs)
        if len(accepted) != len(specs):
            raise PuzzleError(f"declare_attackers took {len(accepted)} of {len(specs)}: {reason}")
        return
    if kind == "detect":
        results = built.combat.resolve_detection(state, pid, action["sonar"])
        if not all(results[a] for a in action["sonar"]):
            raise PuzzleError(f"detection failed: {results}")
        return
    if kind == "declare_interceptors":
        specs = [BlockerSpec(interceptor_id=b, attacker_id=a) for b, a in action["blocks"].items()]
        _ok, reason, accepted = built.combat.declare_interceptors(state, specs)
        if len(accepted) != len(specs):
            raise PuzzleError(f"declare_interceptors took {len(accepted)} of {len(specs)}: {reason}")
        return
    if not _accepted(built.game, pid, action):
        raise PuzzleError(f"the engine refuses {action}")
    ok, reason, _events = _call(built.game, pid, action)
    if not ok:
        raise PuzzleError(reason)


def apply_now(built: Built, action: dict) -> None:
    if action not in legal_now(built):
        raise PuzzleError(f"{action} is not legal at this decision")
    _apply(built, built.seat, action)


# ---------------------------------------------------------------------------
# Patterns
# ---------------------------------------------------------------------------

def resolve(built: Built, ref: str) -> str:
    """A label, a card name the setup placed exactly once, @p1/@p2, or @p1.flagship/@p2.flagship."""
    if ref in ("@p1", "@p2"):
        return ref
    if ref in ("@p1.flagship", "@p2.flagship"):
        return built.game.state.players[built.seats[ref[1:3]]].flagship_id
    if ref in built.labels:
        return built.labels[ref]
    ids = built.names.get(ref, [])
    if len(ids) != 1:
        raise PuzzleError(f"{ref!r} names {len(ids)} cards in the setup; a reference needs exactly 1")
    return ids[0]


def _resolve_game_key(built: Built, key: str, want: dict) -> dict:
    out = {}
    for attacker, value in want.items():
        if key == "fire_from":
            _band(value)
        elif key == "attack_targets":
            value = resolve(built, value)
        elif not isinstance(value, int):
            raise PuzzleError(f"sonar on {attacker!r} is not a number")
        out[resolve(built, attacker)] = value
    return out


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
            ok = have == _band(want).name
        elif key == "modes":
            ok = tuple(have) == tuple(want)
        elif key in ("kind", "x"):
            ok = have == want
        elif key in GAME_KEYS:
            ok = have == _resolve_game_key(built, key, want)
        else:
            raise PuzzleError(f"unknown pattern key {key!r}")
        if not ok:
            return False
    return True


# ---------------------------------------------------------------------------
# The seat's view
# ---------------------------------------------------------------------------

def _public(state: Any, built: Built, oid: str) -> dict:
    obj = state.objects[oid]
    card = {"name": obj.name, "seat": _seat_of(built, obj.controller)}
    if obj.state.depth_band is not None:
        card["band"] = obj.state.depth_band.name
    if depths.is_vessel(obj):
        card.update(damage=obj.state.damage, tapped=obj.state.tapped, sick=obj.state.summoning_sickness,
                    detected=obj.state.detected, attacking=obj.state.attacking,
                    attached=sorted(state.objects[a].name for a in obj.state.attachments))
    return card


def seat_view(built: Built) -> dict:
    """What the deciding seat sees, with no object id in it.

    The board is public: every card in play with its band, damage, tapped, sick and
    detected flags; both charge pools and Flagship hulls; both graveyards. The seat's
    own hand is named; the other hand and both libraries are counts. A declared attack
    and its detections are public.
    """
    state = built.game.state
    names = lambda ids: sorted(state.objects[oid].name for oid in ids)  # noqa: E731
    key = lambda card: sorted(card.items())  # noqa: E731
    players = {}
    for seat, pid in built.seats.items():
        player = state.players[pid]
        hand = state.zones[f"hand_{pid}"].objects
        players[seat] = {
            "torpedo": player.tc, "sonar": player.sc, "life": player.life,
            "hand": names(hand) if pid == built.seat else len(hand),
            "library": len(state.zones[f"library_{pid}"].objects),
            "graveyard": names(state.zones[f"graveyard_{pid}"].objects),
            "fleet": sorted((_public(state, built, oid) for oid in state.zones["battlefield"].objects
                             if state.objects[oid].controller == pid
                             and not state.objects[oid].state.attached_to), key=key),
        }
    attacks = sorted(([_public(state, built, s.vessel_id), _public(state, built, s.target_id),
                       s.firing_depth_band.name] for s in built.combat.combat.attackers), key=str)
    blocks = sorted(([_public(state, built, s.interceptor_id), _public(state, built, s.attacker_id)]
                     for s in built.combat.combat.interceptors), key=str)
    phase = next(word for word, value in PHASES.items() if value[0] == built.game.turn_manager.turn_state.phase)
    return {"seat": _seat_of(built, built.seat), "decision": built.decision, "turn": state.turn_number,
            "phase": phase, "active": _seat_of(built, state.active_player), "players": players,
            "attacks": attacks, "blocks": blocks}
