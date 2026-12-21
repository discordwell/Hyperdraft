"""Set each Finance puzzle position up as a real Finance game, from puzzles.yaml alone.

The interface is PUZ-schema's ("Setting a position up from data alone",
docs/draft-door/wave-2/PUZ-schema.md); docs/draft-door/wave-2/PUZ-fin.md adds what is
particular to Finance. ``p1`` and ``p2`` are the first and second players added. The server
seats the human first and keeps that order (``FinanceModeAdapter.shuffle_turn_order``), so
p1 moves on odd turns.

Decisions: ``main`` (plays in the Trading Session before combat, or in Settlement),
``attack`` (the attack declaration) and ``block`` (the defender's blocks). A block
position's attackers are declared in the prelude by ``game.combat_manager``, the
``FinanceCombatManager`` that ``Game`` wires to its pipeline and the server hands the turn
manager, so Alpha Strike triggers fire as in play. A built game waits at its position's
decision as ``finance_actions.decision`` reads it: ``fin_turn_state.step`` is ``MAIN`` while
the prelude plays (as a turn's main step is), then ``ATTACK`` or ``BLOCK`` for those
positions, so a bot is asked through its port and ``finance_actions.apply`` takes its answer.

An action is legal when the engine accepts it:

- ``play_card``: ``FinanceTurnManager._play_card_action`` on a fork takes the card out of
  the hand and emits its FIN_PLAY_CARD (it paid the cost). A card whose resolution asks the
  seat for a target gives one action per target the engine offers, and the play takes the
  target sent with it;
- ``end_phase``, ``end_turn``: always, at a main decision;
- ``declare_attackers``: any subset of ``get_legal_attackers``, the empty one included;
- ``declare_blockers``: any map of ``get_legal_blockers`` onto the declared attackers, one
  blocker per attacker, no blocks included.

Activations are legal since FIN-7 (``finance_actions``), but no position holds a card with an
activated ability, so the loader offers none.
"""
from __future__ import annotations

import asyncio
import itertools
import random
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

import yaml

from src.ai.core.fork import fork
from src.cards.finance import FINANCE_DECKS
from src.engine import finance
from src.engine.finance_turn import FinancePhase, TurnStep
from src.engine.game import Game
from src.engine.queries import get_power, get_toughness
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, EventType, ZoneType

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
NAMES = {"p1": "Player", "p2": "AI Opponent"}
# Every key the server deals a Finance deck under (routes/match.py, the finance block).
DECKS = tuple(FINANCE_DECKS)
DECISIONS = ("main", "attack", "block")
DECISION_OF = {"play_card": "main", "end_phase": "main", "end_turn": "main",
               "declare_attackers": "attack", "declare_blockers": "block"}
# The server's other FIN_* kinds: no position needs them, and the loader offers none of them.
KINDS = (*DECISION_OF, "activate_ability", "play_response", "pass_response")
PHASES = {"trading_session": FinancePhase.TRADING_SESSION, "settlement": FinancePhase.SETTLEMENT}

SETUP_KEYS = {"seed", "turn", "phase", "active", "players", "prelude"}
SEAT_KEYS = {"deck", "capital", "liquidity", "liquidity_max", "hand", "hand_random", "library",
             "graveyard", "traders", "deriv_desk", "dark_pool"}
CARD_KEYS = {"card", "label"}
TRADER_KEYS = CARD_KEYS | {"damage", "sick", "tapped", "leverage", "derivatives"}
IN_PLAY = {CardType.FIN_TRADER, CardType.FIN_ASSET, CardType.FIN_STRUCTURE}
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


def _run(coro: Any) -> Any:
    return asyncio.run(coro)


# ---------------------------------------------------------------------------
# build
# ---------------------------------------------------------------------------

def build(position: dict) -> Built:
    setup = position["setup"]
    _check_keys(setup, SETUP_KEYS, "setup")
    decision, phase = position["decision"], setup["phase"]
    if decision not in DECISIONS:
        raise PuzzleError(f"the Finance loader builds no {decision!r} decision")
    if phase not in PHASES:
        raise PuzzleError(f"no decision is taken in phase {phase!r}")
    if decision != "main" and phase != "trading_session":
        raise PuzzleError(f"a {decision} decision is taken in the trading_session")
    if (position["seat"] == setup["active"]) != (decision in ("main", "attack")):
        raise PuzzleError(f"the {'active' if decision in ('main', 'attack') else 'other'} seat takes a {decision} decision")

    # As routes/match.py's finance block: two players, then setup_finance_player for each.
    game = Game(mode="finance")
    players = {seat: game.add_player(NAMES[seat]) for seat in SEATS}
    for player in players.values():
        game.setup_finance_player(player)
    built = Built(game=game, seats={s: p.id for s, p in players.items()}, labels={},
                  seat=players[position["seat"]].id, decision=decision)

    turn = int(setup["turn"])
    rng = random.Random(setup["seed"])
    for seat in SEATS:
        _build_seat(built, seat, setup["players"][seat], rng, turn, setup["active"] == seat)
    if sum(1 for seat in SEATS if "dark_pool" in setup["players"][seat]) > 1:
        raise PuzzleError("the Dark Pool is one slot")
    _set_turn(built, setup)
    game.state.rng_seed = setup["seed"]
    game.state._rng = None
    _get_rng(game.state)
    _check_invariants(built, setup)

    for step in setup.get("prelude") or []:
        step = dict(step)
        seat = step.pop("seat")
        kind = step.get("kind")
        if kind not in DECISION_OF or kind in ("end_phase", "end_turn"):
            raise PuzzleError(f"prelude step {kind!r} is not an action the loader applies")
        if (seat == setup["active"]) != (DECISION_OF[kind] in ("main", "attack")):
            raise PuzzleError(f"prelude step {kind!r} is not {seat}'s to take")
        found = [a for a in _legal_for(built, built.seats[seat], DECISION_OF[kind]) if matches(a, step, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        _apply(built, built.seats[seat], found[0])
        if found[0]["source"] in built.where:
            built.where[found[0]["source"]] = _zone_word(game.state, found[0]["source"])

    _check_zones(built)
    if decision != "main":
        game.turn_manager.fin_turn_state.step = TurnStep.ATTACK if decision == "attack" else TurnStep.BLOCK
    declared = bool(game.turn_manager.fin_turn_state.attackers_declared)
    if declared != (decision == "block"):
        raise PuzzleError(f"a {decision} decision with {'an' if declared else 'no'} attack declared")
    if game.is_game_over():
        raise PuzzleError("the game is over")
    return built


def _check_keys(mapping: dict, allowed: set, where: str) -> None:
    unknown = set(mapping) - allowed
    if unknown:
        raise PuzzleError(f"{where}: unknown keys {sorted(unknown)}")


def _turns_taken(seat: str, turn: int) -> int:
    """Pre-Markets the seat has had by this turn: p1 moves on odd turns, p2 on even ones."""
    return (turn + 1) // 2 if seat == "p1" else turn // 2


def _build_seat(built: Built, seat: str, spec: dict, rng: random.Random, turn: int, active: bool) -> None:
    _check_keys(spec, SEAT_KEYS, f"players.{seat}")
    game, pid = built.game, built.seats[seat]
    state, player = game.state, game.state.players[pid]
    key = spec["deck"]
    if key not in DECKS:
        raise PuzzleError(f"{seat}: {key!r} is not a served Finance deck")
    deck = FINANCE_DECKS[key]()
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
        # event and registers the card's standing effects.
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

    for entry in spec.get("traders", []):
        obj, given = place(entry, ZoneType.BATTLEFIELD, "traders", TRADER_KEYS)
        types = obj.characteristics.types
        if not types & IN_PLAY:
            raise PuzzleError(f"{obj.name} is not a Trader, an Asset or a Structure")
        if CardType.FIN_TRADER in types:
            obj.state.summoning_sickness = bool(given.get("sick", False))
            obj.state.tapped = bool(given.get("tapped", False))
            leverage = int(given.get("leverage", 0))
            if leverage:
                obj.state.counters["leverage"] = leverage
            obj.state.damage = int(given.get("damage", 0))
            for item in given.get("derivatives", []):
                deriv, _ = place(item, ZoneType.BATTLEFIELD, "traders")
                if CardType.FIN_DERIVATIVE not in deriv.characteristics.types:
                    raise PuzzleError(f"{deriv.name} is not a Derivative")
                # As attach.py's ATTACH handler binds them.
                deriv.state.attached_to = obj.id
                obj.state.attachments.append(deriv.id)
        else:
            obj.state.summoning_sickness = False
            trader_only = set(given) - CARD_KEYS
            if trader_only:
                raise PuzzleError(f"{obj.name} is not a Trader: {sorted(trader_only)}")
            if CardType.FIN_STRUCTURE in types:
                finance.inc_structure_count(state, pid)

    for entry in spec.get("deriv_desk", []):
        deriv, _ = place(entry, ZoneType.BATTLEFIELD, "deriv_desk")
        if CardType.FIN_DERIVATIVE not in deriv.characteristics.types:
            raise PuzzleError(f"{deriv.name} is not a Derivative")
        finance.add_to_deriv_desk(state, pid, deriv.id)

    if "dark_pool" in spec:
        order, _ = place(spec["dark_pool"], ZoneType.EXILE, "dark_pool")
        if not str(order.card_def.text).startswith("Dark Pool."):
            raise PuzzleError(f"{order.name} is not a Dark Pool Order")
        # As finance_turn.py stages one: the card says EXILE and only the slot holds it.
        state.zones["exile"].objects.remove(order.id)
        finance.set_dark_pool(state, order.id)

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

    # Capital is player.life; Liquidity is the mana crystals (finance.py, setup_finance_player).
    capital = int(spec.get("capital", finance.STARTING_CAPITAL))
    if not 0 < capital <= finance.STARTING_CAPITAL:
        raise PuzzleError(f"{seat}: capital {capital} is not a live firm's")
    player.life = capital
    diversifiers = sum(1 for oid in state.zones["battlefield"].objects
                       if state.objects[oid].controller == pid
                       and state.objects[oid].name == "Portfolio Diversifier")
    cap = min(finance.LIQUIDITY_MAX, _turns_taken(seat, turn)) + diversifiers
    most = int(spec.get("liquidity_max", min(finance.LIQUIDITY_MAX, _turns_taken(seat, turn))))
    now = int(spec.get("liquidity", most if active else 0))
    if not 0 <= now <= most <= cap:
        raise PuzzleError(f"{seat}: Liquidity {now}/{most} is over turn {turn}'s maximum of {cap}")
    player.mana_crystals, player.mana_crystals_available = most, now


def _set_turn(built: Built, setup: dict) -> None:
    """The active seat in its phase, as FinanceTurnManager.run_turn leaves it (finance_turn.py)."""
    game, state = built.game, built.game.state
    tm = game.turn_manager
    turn, active = int(setup["turn"]), built.seats[setup["active"]]
    if turn < 1:
        raise PuzzleError("the first turn is turn 1")
    if (setup["active"] == "p1") != (turn % 2 == 1):
        raise PuzzleError(f"{setup['active']} does not move on turn {turn}: p1 moves on odd turns")
    tm.set_turn_order([built.seats["p1"], built.seats["p2"]])
    tm.current_player_index = tm.turn_order.index(active)
    tm.fin_turn_state.turn_number = tm.turn_state.turn_number = state.turn_number = turn
    tm.fin_turn_state.active_player_id = tm.turn_state.active_player_id = state.active_player = active
    tm.fin_turn_state.phase = PHASES[setup["phase"]]
    # The turn's main step, as FinanceTurnManager._open_main leaves it: no seat holds priority, no Dark Pool
    # Order is firing, no ask spent. ``build`` moves on to the attack or the block after the prelude.
    tm.fin_turn_state.step = TurnStep.MAIN
    tm.fin_turn_state.priority_player = None
    tm.fin_turn_state.dark_pool_at_open = None
    tm.fin_turn_state.main_asks = 0
    # As FinanceModeAdapter.setup_game (src/server/modes/finance.py) wires it.
    tm.finance_combat_manager = game.combat_manager


def _zone_word(state: Any, oid: str) -> str:
    obj = state.objects[oid]
    if obj.zone == ZoneType.BATTLEFIELD:
        owner = obj.controller
        return "deriv_desk" if oid in finance.get_deriv_desk(state, owner) else "traders"
    if obj.zone == ZoneType.EXILE and finance.get_dark_pool(state) == oid:
        return "dark_pool"
    return obj.zone.name.lower()


def _check_zones(built: Built) -> None:
    """Every object sits in exactly one zone, and its zone field agrees; the staged Dark Pool
    Order alone is held by the slot. Every placed card is where the setup (or the prelude) put it."""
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
    staged = finance.get_dark_pool(state)
    unplaced = set(state.objects) - set(seen) - ({staged} if staged else set())
    if unplaced:
        raise PuzzleError(f"{sorted(state.objects[o].name for o in unplaced)} are in no zone")
    for oid, where in built.where.items():
        if _zone_word(state, oid) != where:
            raise PuzzleError(f"{state.objects[oid].name} is in {_zone_word(state, oid)}, not {where}")
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        host = obj.state.attached_to
        if host and oid not in state.objects[host].state.attachments:
            raise PuzzleError(f"{obj.name} points at a host that does not hold it")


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
        if placed != len(FINANCE_DECKS[spec["deck"]]()):
            raise PuzzleError(f"{seat}: {placed} cards in the game, the deck has a different count")
        for oid in state.zones["battlefield"].objects:
            obj = state.objects[oid]
            if (obj.controller == pid and CardType.FIN_TRADER in obj.characteristics.types
                    and obj.state.damage >= get_toughness(obj, state)):
                raise PuzzleError(f"{obj.name}: damage {obj.state.damage} would have liquidated it")


# ---------------------------------------------------------------------------
# Actions
# ---------------------------------------------------------------------------

def _action(kind: str, source: Optional[str] = None, *, targets: tuple = (),
            attackers: frozenset = frozenset(), blocks: Optional[dict] = None) -> dict:
    return {"kind": kind, "source": source, "targets": tuple(targets), "modes": (), "placement": None,
            "x": None, "attackers": frozenset(attackers), "blocks": dict(blocks or {})}


def _seat_of(built: Built, pid: str) -> str:
    return next(seat for seat, p in built.seats.items() if p == pid)


def _accepted(game: Any, pid: str, oid: str, events: list) -> bool:
    """The play went through: the card left the hand and its FIN_PLAY_CARD (the cost paid) fired."""
    state = game.state
    obj = state.objects[oid]
    return (oid not in state.zones[f"hand_{pid}"].objects and obj.zone != ZoneType.HAND
            and any(e.type == EventType.FIN_PLAY_CARD and e.payload.get("card_id") == oid for e in events))


def _target_choice(game: Any, pid: str) -> Any:
    choice = game.state.pending_choice
    if choice is not None and choice.player == pid and choice.choice_type == "target":
        return choice
    return None


def _option_id(option: Any) -> str:
    return option.get("id") if isinstance(option, dict) else option


def _plays(game: Any, pid: str) -> list[dict]:
    out = []
    for oid in list(game.state.zones[f"hand_{pid}"].objects):
        copy = fork(game)
        try:
            events = _run(copy.turn_manager._play_card_action(pid, oid, []))
        except Exception:  # noqa: BLE001 - a play that raises has not been accepted
            continue
        if not _accepted(copy, pid, oid, events):
            continue
        choice = _target_choice(copy, pid)
        if choice is None:
            out.append(_action("play_card", oid))
        else:
            out += [_action("play_card", oid, targets=(_option_id(o),)) for o in choice.options]
    return out


def _declarations(game: Any, pid: str) -> list[dict]:
    ready = sorted(game.combat_manager.get_legal_attackers(pid))
    if 2 ** len(ready) > MAX_DECLARATIONS:
        raise PuzzleError(f"{2 ** len(ready)} attack declarations; keep the position smaller")
    return [_action("declare_attackers", attackers=frozenset(chosen))
            for size in range(len(ready) + 1) for chosen in itertools.combinations(ready, size)]


def _blocks(game: Any, pid: str) -> list[dict]:
    attackers = list(game.turn_manager.fin_turn_state.attackers_declared)
    blockers = sorted(game.combat_manager.get_legal_blockers(pid, attackers))
    out = []
    for size in range(min(len(attackers), len(blockers)) + 1):
        for chosen in itertools.combinations(blockers, size):
            for held in itertools.permutations(attackers, size):
                out.append(_action("declare_blockers", blocks=dict(zip(chosen, held))))
                if len(out) > MAX_DECLARATIONS:
                    raise PuzzleError("too many block declarations; keep the position smaller")
    return out


def _legal_for(built: Built, pid: str, decision: str) -> list[dict]:
    game = built.game
    if decision == "main":
        return _plays(game, pid) + [_action("end_phase"), _action("end_turn")]
    if decision == "attack":
        return _declarations(game, pid)
    if decision == "block":
        return _blocks(game, pid)
    raise PuzzleError(f"no {decision!r} decision")


def legal_now(built: Built) -> list[dict]:
    return _legal_for(built, built.seat, built.decision)


def _apply(built: Built, pid: str, action: dict) -> None:
    game, kind = built.game, action["kind"]
    tm, combat = game.turn_manager, game.combat_manager
    if kind in ("end_phase", "end_turn"):
        raise PuzzleError(f"{kind} runs the turn manager; the loader applies single actions only")
    if kind == "play_card":
        source, targets = action["source"], list(action["targets"])
        events = _run(tm._play_card_action(pid, source, targets))
        if not _accepted(game, pid, source, events):
            raise PuzzleError(f"the engine refuses to play {game.state.objects[source].name}")
        if _target_choice(game, pid) is not None:
            # The engine takes a target sent with the play, so a choice left
            # means the sent target was not one it offers.
            raise PuzzleError(f"{game.state.objects[source].name} left a target choice for {targets}")
        return
    if kind == "declare_attackers":
        attackers = sorted(action["attackers"])
        # As FinanceTurnManager._attack: declare, then record the
        # attackers the combat manager took.
        events = _run(combat.declare_attackers(pid, attackers))
        tm.fin_turn_state.attackers_declared = [
            e.payload["attacker_id"] for e in events if e.type == EventType.ATTACK_DECLARED
        ]
        return
    if kind == "declare_blockers":
        blocks = {attacker: blocker for blocker, attacker in action["blocks"].items()}
        tm.fin_turn_state.combat_blocks = dict(blocks)
        events = _run(combat.declare_blockers(pid, blocks))
        if len(events) != len(blocks):
            raise PuzzleError(f"declare_blockers took {len(events)} of {len(blocks)} blocks")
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
        elif key == "modes":
            ok = tuple(have) == tuple(want)
        elif key in ("kind", "placement", "x"):
            ok = have == want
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
    card: dict = {"name": obj.name, "seat": _seat_of(built, obj.controller)}
    if CardType.FIN_TRADER in obj.characteristics.types:
        card.update(power=get_power(obj, state), toughness=get_toughness(obj, state),
                    damage=obj.state.damage, tapped=obj.state.tapped, sick=obj.state.summoning_sickness,
                    leverage=int(obj.state.counters.get("leverage", 0) or 0),
                    attacking=bool(obj.state.attacking), blocking=bool(obj.state.blocking),
                    derivatives=sorted(state.objects[a].name for a in obj.state.attachments))
    return card


def seat_view(built: Built) -> dict:
    """What the deciding seat sees, with no object id in it.

    Public (reader's note §4): both boards with effective power and toughness, damage,
    Leverage, tapped, sick, attacking and blocking, and the Derivatives on each Trader;
    Capital and Liquidity; both Derivatives Desks; both graveyards; whether the Dark Pool is
    occupied. The seat's own hand and its own staged Order are named; the other hand and
    both libraries are counts.
    """
    state = built.game.state
    names = lambda ids: sorted(state.objects[oid].name for oid in ids)  # noqa: E731
    key = lambda card: sorted(card.items())  # noqa: E731
    staged = finance.get_dark_pool(state)
    players = {}
    for seat, pid in built.seats.items():
        player = state.players[pid]
        hand = state.zones[f"hand_{pid}"].objects
        desk = finance.get_deriv_desk(state, pid)
        players[seat] = {
            "capital": player.life, "liquidity": player.mana_crystals_available,
            "liquidity_max": player.mana_crystals,
            "hand": names(hand) if pid == built.seat else len(hand),
            "library": len(state.zones[f"library_{pid}"].objects),
            "graveyard": names(state.zones[f"graveyard_{pid}"].objects),
            "deriv_desk": names(desk),
            "traders": sorted((_public(state, built, oid) for oid in state.zones["battlefield"].objects
                               if state.objects[oid].controller == pid and oid not in desk
                               and not state.objects[oid].state.attached_to), key=key),
        }
    pool = None
    if staged:
        mine = state.objects[staged].controller == built.seat
        pool = {"seat": _seat_of(built, state.objects[staged].controller),
                "card": state.objects[staged].name if mine else None}
    phase = next(word for word, value in PHASES.items() if value == built.game.turn_manager.fin_turn_state.phase)
    return {"seat": _seat_of(built, built.seat), "decision": built.decision, "turn": state.turn_number,
            "phase": phase, "active": _seat_of(built, state.active_player), "players": players,
            "dark_pool": pool}
