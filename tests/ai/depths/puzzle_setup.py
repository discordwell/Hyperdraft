"""Set each Depths puzzle position up as a real Depths game, from puzzles.yaml alone.

The interface is PUZ-schema's ("Setting a position up from data alone",
docs/draft-door/wave-2/PUZ-schema.md); docs/draft-door/wave-2/PUZ-dep.md adds what
is particular to Depths. ``p1`` and ``p2`` are the first and second players added.

Decisions: ``main`` (deploy, attach, cast, depth moves, in MANEUVER or REGROUP),
``attack`` (the attack declaration, each attacker with a target and a firing band),
``respond`` (the defender's Sonar spends) and ``block`` (interceptions). The loader sets
the turn's record (``state.depths_turn``) at the position's step and plays a combat
position's prelude through ``depths_actions.apply``, so the declared attack is
``game.combat_manager``'s and ``depths_actions.decision(game)`` is the position's decision:
a bot is asked through its port.

An action is legal when the engine lists it enabled, as one shape (PUZ-schema's normalized
action), from ``depths_actions.legal_actions`` (PUZ-dep moves ``legal_now`` onto it once it exists):

- main kinds: each enabled main action (a cast with each target set and X it takes, an
  ability with its targets; End of phase and End of turn as ``end_turn``);
- ``declare_attackers``: every whole volley, each attacker refused by ``attack_refusal``
  left out;
- ``detect``: every set of the attackers the engine lists detectable, at their price,
  within the seat's Sonar;
- ``declare_interceptors``: each 1:1 matching of pairs ``can_intercept`` takes.

``apply_now`` applies the action as the engine's actions in order (``depths_actions.apply``).
"""
from __future__ import annotations

import itertools
import random
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

import yaml

import re

from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS, make_subs_flagship
from src.engine import depths
from src.engine import depths_actions as A
from src.engine.depths import DepthBand, DepthsChargeSystem
from src.engine.depths_actions import DepthsAction, DepthsTurn
from src.engine.depths_combat import (
    AttackerSpec,
    attack_refusal,
    can_intercept,
    detection_cost,
    detection_refusal,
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
    names: dict[str, list[str]] = field(default_factory=dict)  # card name -> ids the setup placed
    where: dict[str, str] = field(default_factory=dict)        # placed id -> where the setup put it

    @property
    def combat(self):
        """The game's combat manager, which the prelude's attack is declared through."""
        return self.game.combat_manager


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
    """The active seat in its phase, as ``depths_actions`` leaves it: the turn manager's counters and
    phase, and the turn's record (``state.depths_turn``) at the position's step (a combat position's
    at the attack, which its prelude moves on)."""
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
    step = {"maneuver": A.MANEUVER, "regroup": A.REGROUP, "engagement": A.ATTACK}[setup["phase"]]
    state.depths_turn = DepthsTurn(seat=active, step=step, defender=other if step == A.ATTACK else None)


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
    d = A.decision(built.game)
    want = {"main": A.MAIN, "attack": A.ATTACK, "respond": A.DETECT, "block": A.INTERCEPT}[built.decision]
    if d is None or (d.seat, d.kind) != (built.seat, want):
        raise PuzzleError(f"the engine's decision is {d}, not the position's {built.decision}")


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


_INDEX = re.compile(r":#(\d+)")
_MAIN_KIND = {"deploy": "deploy_vessel", "surface": "surface_vessel", "mine": "lay_mine", "cast": "cast_spell",
              "activate": "activate_ability", "dive": "dive", "attach": "attach", "end_phase": "end_turn",
              "end_turn": "end_turn"}
_ENGINE_KIND = {v: k for k, v in _MAIN_KIND.items() if k != "end_phase"}


def normalised(action: Any, game: Any = None) -> dict:
    """An engine main action (``DepthsAction``) or a port's ``Action`` (``src.ai.core.port``) as the
    loader's shape (PUZ-schema's normalized action). A port's whole volley, detection or
    interception, and an engine ``attack_done``, ``detect_done`` or ``intercept_done`` with nothing
    chosen, are the whole declaration; a detection's prices are read from ``game``."""
    kind = action.kind
    source = getattr(action, "card", None) if isinstance(action, DepthsAction) else action.source
    band = getattr(action, "band", None) if isinstance(action, DepthsAction) else action.placement
    if kind == "volley":
        bands = (action.placement or "").split(",")
        specs = [AttackerSpec(a, t, DepthBand[b]) for a, t, b in zip(action.attackers, action.targets, bands)]
        return _attack_action(specs)
    if kind == "attack_done":
        return _attack_action([])
    if kind in ("detections", "detect_done"):
        state = game.state if game is not None else None
        return _action("detect", sonar={a: detection_cost(state.objects[a], state) for a in action.targets})
    if kind in ("interceptions", "intercept_done"):
        out = _action("declare_interceptors")
        out["blocks"] = dict(action.blocks)
        return out
    if kind not in _MAIN_KIND:
        raise PuzzleError(f"no normalized kind for {kind!r}")
    if _MAIN_KIND[kind] == "end_turn":
        return _action("end_turn")
    index = action.index if isinstance(action, DepthsAction) else (
        int(m.group(1)) if (m := _INDEX.search(action.id)) else 0)
    x = index if kind == "activate" else (action.x or None)
    return _action(_MAIN_KIND[kind], source, targets=tuple(action.targets), placement=band, x=x)


def _main_actions(game: Any, pid: str) -> list[dict]:
    """Each enabled main action ``depths_actions.legal_actions`` lists, in the loader's shape, once."""
    out = []
    for a in A.legal_actions(game, pid):
        if a.disabled_reason is None:
            action = normalised(a)
            if action not in out:
                out.append(action)
    return out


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
                if attack_refusal(state, spec) is None:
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
    """Every set of the attackers the engine lists detectable now, at their price, within the Sonar."""
    state = built.game.state
    costs = {}
    for a in A.legal_actions(built.game, pid):
        if a.kind == "detect" and detection_refusal(state.objects[a.card], state) is None:
            costs[a.card] = detection_cost(state.objects[a.card], state)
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
        return _main_actions(built.game, pid)
    if decision == "attack":
        return _declarations(built, pid)
    if decision == "respond":
        return _detections(built, pid)
    if decision == "block":
        return _interceptions(built, pid)
    raise PuzzleError(f"no {decision!r} decision")


def legal_now(built: Built) -> list[dict]:
    return _legal_for(built, built.seat, built.decision)


def _engine_actions(built: Built, pid: str, action: dict) -> list[DepthsAction]:
    """The engine's actions, in order, that take ``action``."""
    kind, state = action["kind"], built.game.state
    if kind == "declare_attackers":
        order = [oid for oid in state.zones["battlefield"].objects if oid in action["attackers"]]
        fires = [DepthsAction("fire", pid, a, (action["attack_targets"][a],), action["fire_from"][a]) for a in order]
        return [DepthsAction("end_phase", pid)] * (A.decision(built.game).kind == A.MAIN) + fires + [
            DepthsAction("attack_done", pid)]
    if kind == "detect":
        return [*(DepthsAction("detect", pid, a) for a in action["sonar"]), DepthsAction("detect_done", pid)]
    if kind == "declare_interceptors":
        return [*(DepthsAction("intercept", pid, b, (a,)) for b, a in action["blocks"].items()),
                DepthsAction("intercept_done", pid)]
    engine = _ENGINE_KIND[kind]
    return [DepthsAction(engine, pid, action["source"], tuple(action["targets"]), action["placement"],
                         index=(action["x"] or 0) if engine == "activate" else 0,
                         x=(action["x"] or 0) if engine == "cast" else 0)]


def _apply(built: Built, pid: str, action: dict) -> None:
    if action["kind"] == "end_turn":
        raise PuzzleError("end_turn runs into the next turn; the loader applies single actions only")
    for step in _engine_actions(built, pid, action):
        ok, reason, _events = A.apply(built.game, step)
        if not ok:
            raise PuzzleError(f"the engine refuses {step.id}: {reason}")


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
