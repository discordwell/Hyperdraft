"""MTG puzzle positions: load them, build each as a real MTG game at its decision, list what is legal there.

The file format and this interface are ``docs/draft-door/wave-2/PUZ-schema.md``; the MTG
specifics are ``docs/draft-door/wave-2/PUZ-mtg.md``.

Seats: ``p1`` and ``p2`` are the first and second players added to ``Game()``. Decisions, as the
port names them (``src/ai/mtg/port.py``, MTG-9): ``main`` is the active seat's priority in a main
phase with an empty stack, ``respond`` is any other priority (the opponent's turn, a spell on the
stack, the seat's own upkeep), ``attack`` and ``block`` are the combat declarations, ``choice`` is
a pending choice (a shockland's pay-2), ``target`` a pending target choice (an enters trigger's,
after a prelude that cast the permanent and passed priority), and ``mulligan`` is the opening hand
(a fresh seven: mulligan count 0).

Legal now, per decision:

- ``main``/``respond``: ``PrioritySystem.get_legal_actions``, one normalized action per
  legal action. A spell with ``target_requirements`` is listed once per legal choice of
  targets (``TargetingSystem.get_legal_targets``), never without them.
- ``attack``: every subset of ``CombatManager._get_legal_attackers``, the empty one included.
- ``block``: every assignment of ``CombatManager._get_legal_blockers`` to the declared
  attackers (or to none) that ``CombatManager.check_blocks`` accepts whole.
- ``choice``: the selections the pending choice allows.
- ``mulligan``: ``keep`` and ``mulligan``.

A normalized action holds the schema's fields plus two MTG keys: ``ability`` (the engine's
``ability_id``, such as ``"hand:warp"`` or ``"mana:0"``; ``None`` for a spell cast for its
printed cost) and ``selected`` (the list a pending choice takes, such as ``[False]``).
``target_groups`` keeps the targets per target requirement for ``apply_now``.
"""
from __future__ import annotations

import asyncio
import itertools
import random
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

import yaml

from src.cards import ALL_CARDS
from src.decks import ALL_DECKS, load_deck
from src.engine.combat import AttackDeclaration, BlockDeclaration
from src.engine.game import Game
from src.engine.priority import ActionType, PlayerAction
from src.engine.queries import has_ability
from src.engine.targeting import TargetingSystem, TargetRequirement
from src.engine.turn import Phase, Step
from src.engine.turn_state import _get_rng
from src.engine.types import Event, EventType, ZoneType

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
DECKS = ("mono_red_netdeck", "azorius_simulacrum_netdeck")
DECISIONS = ("main", "respond", "attack", "block", "choice", "target", "mulligan")
PRIORITY_KINDS = tuple(t.name.lower() for t in ActionType)
KINDS = PRIORITY_KINDS + ("declare_attackers", "declare_blockers", "choose", "keep", "mulligan")
GAME_PATTERN_KEYS = ("ability", "selected")
STARTING_LIFE = 20

_SETUP_KEYS = {"seed", "turn", "phase", "step", "active", "priority", "players", "attacking", "prelude"}
_REQUIRED_SETUP = {"seed", "turn", "phase", "active", "players"}
_PLAYER_KEYS = {"deck", "life", "hand", "hand_random", "library", "graveyard", "battlefield",
                "lands_played", "human"}
_ZONES = {"hand": ZoneType.HAND, "library": ZoneType.LIBRARY, "graveyard": ZoneType.GRAVEYARD,
          "battlefield": ZoneType.BATTLEFIELD}
_PERMANENT_FIELDS = {"tapped", "sick", "damage", "counters", "attached_to"}
_MAX_LISTED = 4096  # more legal combinations than this is a position too big to read


class PuzzleError(ValueError):
    """A position the loader refuses to build, or an action the engine would not take."""


@dataclass
class Built:
    game: Any                    # src.engine.game.Game in MTG mode
    seats: dict[str, str]        # {"p1": player_id, "p2": player_id}
    labels: dict[str, str]       # label -> object id
    seat: str                    # deciding player id
    decision: str                # the position's decision kind
    names: dict[str, Optional[str]] = field(default_factory=dict)  # written card name -> id; None when written twice


def load_document() -> dict:
    return yaml.safe_load(PUZZLES.read_text())


def load_positions() -> list[dict]:
    return load_document()["positions"]


def served_deck(key: str) -> list:
    """The card definitions the server deals for ``key`` (``routes/match.py`` ``get_deck_cards``)."""
    if key not in DECKS:
        raise PuzzleError(f"deck {key!r} is not one of {DECKS}")
    return load_deck(ALL_CARDS, ALL_DECKS[key])


# ---------------------------------------------------------------------------
# Building a position
# ---------------------------------------------------------------------------

def build(position: dict) -> Built:
    """The position as a live MTG game at its decision, built from the YAML alone."""
    setup = position["setup"]
    _only(setup, _SETUP_KEYS, "setup")
    missing = _REQUIRED_SETUP - set(setup)
    if missing:
        raise PuzzleError(f"setup needs {sorted(missing)}")
    players = setup["players"]
    if set(players) != set(SEATS):
        raise PuzzleError(f"players must be exactly {SEATS}")
    seed, turn = setup["seed"], setup["turn"]
    if not isinstance(seed, int) or not isinstance(turn, int) or turn < 0:
        raise PuzzleError("seed and turn must be integers, turn 0 or more")
    phase = _enum(Phase, setup["phase"], "phase")
    default_step = "MAIN" if phase in (Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN) else None
    if setup.get("step", default_step) is None:
        raise PuzzleError(f"phase {phase.name} needs a step")
    step = _enum(Step, setup.get("step", default_step), "step")

    # 1. The game as the server makes it for MTG, two players in seat order, no deck dealt.
    game = Game(mode="mtg")
    seats = {s: game.add_player(s).id for s in SEATS}
    state = game.state
    built = Built(game=game, seats=seats, labels={}, seat=seats[_seat(position["seat"])],
                  decision=position["decision"])
    defs: dict[str, dict[str, Any]] = {}
    remaining: dict[str, Counter] = {}
    for s in SEATS:
        _only(players[s], _PLAYER_KEYS, f"players.{s}")
        cards = served_deck(players[s].get("deck"))
        defs[s] = {cd.name: cd for cd in cards}
        remaining[s] = Counter(cd.name for cd in cards)

    # 2. Every written card, in its zone, by the engine's own factory (no zone-change event).
    placed: dict[str, tuple[str, ZoneType]] = {}   # object id -> (seat, zone) the setup put it in
    permanents: list[tuple[Any, dict]] = []

    def place(entry: Any, s: str, where: str) -> Any:
        entry = {"card": entry} if isinstance(entry, str) else dict(entry)
        allowed = {"card", "label"} | (_PERMANENT_FIELDS if where == "battlefield" else set())
        _only(entry, allowed, f"a card in players.{s}.{where}")
        name = entry["card"]
        if remaining[s][name] <= 0:
            raise PuzzleError(f"{name!r} is not in {players[s]['deck']} as many times as the setup places it")
        remaining[s][name] -= 1
        obj = _create(game, defs[s][name], seats[s], _ZONES[where])
        placed[obj.id] = (s, _ZONES[where])
        built.names[name] = None if name in built.names else obj.id
        label = entry.get("label")
        if label is not None:
            if label in built.labels or label in SEATS or str(label).startswith("@"):
                raise PuzzleError(f"label {label!r} is used twice or is reserved")
            built.labels[label] = obj.id
        if where == "battlefield":
            permanents.append((obj, entry))
        return obj

    for s in SEATS:
        for where in ("battlefield", "graveyard", "hand", "library"):
            for entry in players[s].get(where) or []:
                place(entry, s, where)

    # 3. Each library: the written cards on top, then the deck rest shuffled by seed;
    #    ``hand_random`` cards come off the shuffled rest first.
    rng = random.Random(seed)
    for s in SEATS:
        rest = sorted(remaining[s].elements())
        rng.shuffle(rest)
        n = players[s].get("hand_random", 0)
        if not isinstance(n, int) or not 0 <= n <= len(rest):
            raise PuzzleError(f"players.{s}.hand_random must be 0 to {len(rest)}")
        for name in rest[:n]:
            placed[_create(game, defs[s][name], seats[s], ZoneType.HAND).id] = (s, ZoneType.HAND)
        for name in rest[n:]:
            placed[_create(game, defs[s][name], seats[s], ZoneType.LIBRARY).id] = (s, ZoneType.LIBRARY)

    # 4. Scalars, card state, the turn.
    active = seats[_seat(setup["active"])]
    ts = game.turn_manager.turn_state
    ts.turn_number, ts.active_player_id, ts.phase, ts.step = turn, active, phase, step
    game.turn_manager.set_turn_order([seats[s] for s in SEATS])
    game.turn_manager.current_player_index = game.turn_manager.turn_order.index(active)
    state.turn_number, state.active_player = turn, active
    # The summoning-sickness baseline (turn.py run_turn): a permanent is sick iff it
    # entered at or after it (combat._can_attack).
    state.turn_start_timestamp = state.next_timestamp()
    for s in SEATS:
        player = state.players[seats[s]]
        player.life = players[s].get("life", STARTING_LIFE)
        played = players[s].get("lands_played", 0)
        if played and seats[s] != active:
            raise PuzzleError(f"players.{s}.lands_played: only the active seat plays lands")
        if seats[s] == active:
            state.lands_played_this_turn = ts.lands_played_count = played
            ts.land_played = played > 0
        if not players[s].get("human"):
            game.set_ai_player(seats[s])
    for obj, entry in permanents:
        sick = bool(entry.get("sick", False))
        obj.entered_zone_at = state.turn_start_timestamp if sick else -1
        obj.state.summoning_sickness = sick
        obj.state.tapped = bool(entry.get("tapped", False))
        obj.state.damage = int(entry.get("damage", 0))
        obj.state.counters = dict(entry.get("counters") or {})
        if entry.get("attached_to") is not None:
            host = state.objects[resolve(built, entry["attached_to"])]
            obj.state.attached_to = host.id
            host.state.attachments.append(obj.id)

    # 5. The state RNG from the seed.
    state.rng_seed = seed
    state._rng = None
    _get_rng(state)

    _check_setup(built, players, placed)

    if setup.get("attacking"):
        if phase != Phase.COMBAT:
            raise PuzzleError("attacking needs phase COMBAT")
        _declare_attackers(built, active, [resolve(built, ref) for ref in setup["attacking"]], emit=False)

    # 6. The prelude, each step checked legal first.
    for entry in setup.get("prelude") or []:
        entry = dict(entry)
        pid = seats[_seat(entry.pop("seat", None))]
        found = [a for a in _legal_for(built, pid, _decision_of(entry.get("kind"))) if matches(a, entry, built)]
        if not found:
            raise PuzzleError(f"prelude step {entry} is not legal")
        _apply(built, pid, found[0])

    game.priority_system.priority_player = seats[_seat(setup.get("priority", position["seat"]))]
    game.priority_system.passed_players = set()

    # 7. Invariants.
    _check_zones(state)
    _check_decision(built, position)
    return built


def _create(game: Game, card_def: Any, owner: str, zone: ZoneType) -> Any:
    """``Game.create_object`` exactly as ``tests/test_mtg_priority_rules.py``'s ``_card`` calls it."""
    return game.create_object(name=card_def.name, owner_id=owner, zone=zone,
                              characteristics=card_def.characteristics, card_def=card_def)


def _check_setup(built: Built, players: dict, placed: dict) -> None:
    """Every labelled card where the setup put it, and each zone holding what the setup implies."""
    state = built.game.state
    for label, oid in built.labels.items():
        s, zone = placed[oid]
        obj = state.objects[oid]
        if obj.zone != zone or obj.owner != built.seats[s]:
            raise PuzzleError(f"{label!r} is in {obj.zone.name}, not {zone.name}")
    for s in SEATS:
        pid, spec = built.seats[s], players[s]
        expected = {
            f"hand_{pid}": len(spec.get("hand") or []) + spec.get("hand_random", 0),
            f"graveyard_{pid}": len(spec.get("graveyard") or []),
            f"library_{pid}": len(served_deck(spec["deck"])) - len(spec.get("hand") or [])
            - spec.get("hand_random", 0) - len(spec.get("graveyard") or []) - len(spec.get("battlefield") or []),
        }
        for key, count in expected.items():
            if len(state.zones[key].objects) != count:
                raise PuzzleError(f"{key} holds {len(state.zones[key].objects)} cards, the setup implies {count}")
        mine = [o for o in state.zones["battlefield"].objects if state.objects[o].controller == pid]
        if len(mine) != len(spec.get("battlefield") or []):
            raise PuzzleError(f"players.{s}.battlefield holds {len(mine)} cards, the setup lists "
                              f"{len(spec.get('battlefield') or [])}")


def _check_zones(state: Any) -> None:
    """Every object is in exactly one zone, and its own zone field agrees."""
    where: dict[str, list[str]] = {}
    for key, zone in state.zones.items():
        for oid in zone.objects:
            where.setdefault(oid, []).append(key)
            obj = state.objects.get(oid)
            if obj is None or obj.zone != zone.type:
                raise PuzzleError(f"{oid} in {key} reads zone {getattr(obj, 'zone', None)}")
    for oid, obj in state.objects.items():
        if len(where.get(oid, [])) != 1:
            raise PuzzleError(f"{obj.name} is in zones {where.get(oid, [])}")


def _check_decision(built: Built, position: dict) -> None:
    """The decision the position names is the one the built game is at."""
    state, decision = built.game.state, built.decision
    if decision not in DECISIONS:
        raise PuzzleError(f"decision {decision!r} is not one of {DECISIONS}")
    ts = built.game.turn_manager.turn_state
    if decision == "attack" and (ts.step != Step.DECLARE_ATTACKERS or ts.active_player_id != built.seat):
        raise PuzzleError("an attack is the active seat's, in the declare-attackers step")
    if decision == "block" and not _attackers_at(built, built.seat):
        raise PuzzleError("a block needs creatures attacking the seat (setup.attacking)")
    if decision == "choice" and (state.pending_choice is None or state.pending_choice.player != built.seat):
        raise PuzzleError("a choice needs a choice pending for the seat (a human seat's, from the prelude)")
    if decision == "target" and (state.pending_choice is None or state.pending_choice.player != built.seat
                                 or state.pending_choice.choice_type not in ("target", "target_with_callback")):
        raise PuzzleError("a target needs a target choice pending for the seat (a human seat's, from the prelude)")
    if decision == "mulligan" and ts.turn_number != 0:
        raise PuzzleError("a mulligan is taken before turn 1 (turn 0)")
    if decision == "respond" and ts.active_player_id == built.seat and not state.zones["stack"].objects \
            and ts.phase in (Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN):
        raise PuzzleError("respond is priority but the active seat's in a main phase with an empty stack")


# ---------------------------------------------------------------------------
# References and patterns
# ---------------------------------------------------------------------------

def resolve(built: Built, ref: Any) -> str:
    """A label, a card name written once in the setup, or ``@p1``/``@p2``, as an object id or seat."""
    if isinstance(ref, str) and ref in ("@p1", "@p2"):
        return ref
    if ref in built.labels:
        return built.labels[ref]
    if ref in built.names:
        if built.names[ref] is None:
            raise PuzzleError(f"{ref!r} names more than one card in the setup; give one a label")
        return built.names[ref]
    raise PuzzleError(f"{ref!r} names no card in the setup")


def _player_ref(built: Built, ref: str) -> str:
    """A target in an action: an object id stays, a player id becomes its seat (``@p1``)."""
    for s, pid in built.seats.items():
        if ref == pid:
            return f"@{s}"
    return ref


def matches(action: dict, pattern: dict, built: Built) -> bool:
    for key, want in pattern.items():
        if key == "kind":
            ok = action["kind"] == want
        elif key == "source":
            ok = action["source"] == resolve(built, want)
        elif key == "targets":
            ok = set(action["targets"]) == {resolve(built, r) for r in want}
        elif key == "targets_include":
            ok = all(resolve(built, r) in action["targets"] for r in want)
        elif key == "modes":
            ok = tuple(action["modes"]) == tuple(want)
        elif key in ("placement", "x", "ability"):
            ok = action.get(key) == want
        elif key == "attackers":
            ok = action["attackers"] == frozenset(resolve(built, r) for r in want)
        elif key == "attackers_include":
            ok = all(resolve(built, r) in action["attackers"] for r in want)
        elif key == "attackers_exclude":
            ok = not any(resolve(built, r) in action["attackers"] for r in want)
        elif key == "blocks":
            ok = action["blocks"] == {resolve(built, b): resolve(built, a) for b, a in want.items()}
        elif key == "blocks_include":
            ok = all(action["blocks"].get(resolve(built, b)) == resolve(built, a) for b, a in want.items())
        elif key == "selected":
            ok = action.get("selected") == [_resolve_option(built, o) for o in want]
        else:
            raise PuzzleError(f"unknown pattern key {key!r}")
        if not ok:
            return False
    return True


def _resolve_option(built: Built, option: Any) -> Any:
    return resolve(built, option) if isinstance(option, str) else option


# ---------------------------------------------------------------------------
# Legal now
# ---------------------------------------------------------------------------

def _action(kind: str, **fields: Any) -> dict:
    action = {"kind": kind, "source": None, "targets": (), "modes": (), "placement": None, "x": None,
              "attackers": frozenset(), "blocks": {}, "ability": None, "selected": None}
    action.update(fields)
    return action


def legal_now(built: Built) -> list[dict]:
    """The actions the engine accepts from the deciding seat at its decision, normalized."""
    return _legal_for(built, built.seat, built.decision)


def _decision_of(kind: Optional[str]) -> str:
    if kind in PRIORITY_KINDS:
        return "main"
    return {"declare_attackers": "attack", "declare_blockers": "block", "choose": "choice",
            "keep": "mulligan", "mulligan": "mulligan"}.get(kind) or _fail(f"unknown action kind {kind!r}")


def _legal_for(built: Built, pid: str, decision: str) -> list[dict]:
    if decision in ("main", "respond"):
        return _priority_actions(built, pid)
    if decision == "attack":
        legal = built.game.combat_manager._get_legal_attackers(pid)
        if len(legal) > 12:
            raise PuzzleError(f"{len(legal)} possible attackers is too many to list")
        return [_action("declare_attackers", attackers=frozenset(subset))
                for n in range(len(legal) + 1) for subset in itertools.combinations(legal, n)]
    if decision == "block":
        return _block_actions(built, pid)
    if decision in ("choice", "target"):
        return _choice_actions(built, pid)
    if decision == "mulligan":
        return [_action("keep"), _action("mulligan")]
    raise PuzzleError(f"decision {decision!r} has no legal list")


def _priority_actions(built: Built, pid: str) -> list[dict]:
    state = built.game.state
    out = []
    for la in built.game.priority_system.get_legal_actions(pid):
        kind = la.type.name.lower()
        source = la.card_id or la.source_id
        fields = {"source": source, "ability": la.ability_id, "x": la.x_value or None}
        card = state.objects.get(la.card_id) if la.type == ActionType.CAST_SPELL else None
        requirements = getattr(card.card_def, "target_requirements", None) if card and card.card_def else None
        if not requirements:
            out.append(_action(kind, **fields))
            continue
        for groups in _target_choices(built, card, pid, list(requirements)):
            flat = tuple(t for group in groups for t in group)
            out.append(_action(kind, targets=flat, target_groups=groups, **fields))
    return out


def _target_choices(built: Built, card: Any, pid: str, requirements: list) -> list[tuple]:
    """Every legal choice of targets, one group per requirement, read through the targeting system."""
    targeting = TargetingSystem(built.game.state)
    choices: list[tuple] = []

    def walk(index: int, picks: list[tuple]) -> None:
        if len(choices) > _MAX_LISTED:
            raise PuzzleError(f"{card.name} has more than {_MAX_LISTED} target choices")
        if index == len(requirements):
            choices.append(tuple(picks))
            return
        spec = requirements[index]
        req = spec if isinstance(spec, TargetRequirement) else spec(built.game.state, pid, [list(p) for p in picks])
        legal = targeting.get_legal_targets(req, card, pid)
        most = len(legal) if req.count_type == "any_number" else min(req.count, len(legal))
        for n in range(max(req.min_targets(), 0), most + 1):
            if n == 0 and req.min_targets() > 0:
                continue
            for group in itertools.combinations(legal, n):
                walk(index + 1, picks + [tuple(_player_ref(built, t) for t in group)])

    walk(0, [])
    return choices


def _attackers_at(built: Built, defender: str) -> list[str]:
    return [d.attacker_id for d in built.game.combat_manager.combat_state.attackers
            if d.defending_player_id == defender]


def _block_actions(built: Built, pid: str) -> list[dict]:
    combat = built.game.combat_manager
    attackers = _attackers_at(built, pid)
    blockers = combat._get_legal_blockers(pid)
    if (len(attackers) + 1) ** len(blockers) > _MAX_LISTED:
        raise PuzzleError("too many block assignments to list")
    out = []
    for assignment in itertools.product([None, *attackers], repeat=len(blockers)):
        blocks = {b: a for b, a in zip(blockers, assignment) if a is not None}
        _accepted, refused = combat.check_blocks(pid, [BlockDeclaration(b, a) for b, a in blocks.items()])
        if not refused:
            out.append(_action("declare_blockers", blocks=blocks))
    return out


def _choice_actions(built: Built, pid: str) -> list[dict]:
    choice = built.game.state.pending_choice
    if choice is None or choice.player != pid:
        return []
    options = [_option_id(o) for o in choice.options]
    most = min(choice.max_choices, len(options))
    return [_action("choose", selected=list(pick))
            for n in range(choice.min_choices, most + 1)
            for pick in itertools.combinations(options, n)]


def _option_id(option: Any) -> Any:
    """What a selection names an option by, as ``submit_choice`` takes it: a dict's ``id`` (else ``index``),
    else the option (a target choice's options are dicts, a shockland's True and False)."""
    if isinstance(option, dict):
        return option.get("id", option.get("index"))
    return option


# ---------------------------------------------------------------------------
# Applying an action
# ---------------------------------------------------------------------------

def apply_now(built: Built, action: dict) -> None:
    """Apply a normalized action for the deciding seat through the engine; raise if it refuses."""
    _apply(built, built.seat, action)


def _apply(built: Built, pid: str, action: dict) -> None:
    kind = action["kind"]
    if kind == "pass":
        _pass(built, pid)
    elif kind in PRIORITY_KINDS:
        _apply_priority(built, pid, action)
    elif kind == "declare_attackers":
        _declare_attackers(built, pid, list(action["attackers"]), emit=True)
    elif kind == "declare_blockers":
        _declare_blockers(built, pid, dict(action["blocks"]))
    elif kind == "choose":
        choice = built.game.state.pending_choice
        if choice is None:
            raise PuzzleError("no choice is pending")
        ok, error, _events = built.game.submit_choice(choice.id, pid, list(action["selected"]))
        if not ok:
            raise PuzzleError(f"choice refused: {error}")
    elif kind == "keep":
        pass
    elif kind == "mulligan":
        game = built.game
        game._shuffle_hand_into_library(pid)
        game.draw_cards(pid, game.state.opening_hand_size)
    else:
        raise PuzzleError(f"unknown action kind {kind!r}")


def _pass(built: Built, pid: str) -> None:
    """``pid`` passes priority, as ``run_priority_loop`` takes a Pass: once every player has passed in
    a row, the top of the stack resolves, then the state-based actions and the triggers waiting go
    on (``_check_state_based_actions``, ``_put_triggers_on_stack``), and the passes clear."""
    ps = built.game.priority_system
    ps.passed_players.add(pid)
    if not ps._all_players_passed() or ps.stack.is_empty():
        return
    for event in ps.stack.resolve_top():
        ps._emit_event(event)
    _run(ps._check_state_based_actions())
    _run(ps._put_triggers_on_stack())
    ps.passed_players.clear()


def _same_priority_action(a: dict, b: dict) -> bool:
    return all(a.get(k) == b.get(k) for k in ("kind", "source", "ability", "x")) and \
        set(a.get("targets") or ()) == set(b.get("targets") or ())


def _apply_priority(built: Built, pid: str, action: dict) -> None:
    legal = [a for a in _priority_actions(built, pid) if _same_priority_action(a, action)]
    if not legal:
        raise PuzzleError(f"{action['kind']} of {action.get('source')} is not a legal action")
    chosen = legal[0]
    offer = next(la for la in built.game.priority_system.get_legal_actions(pid)
                 if la.type.name.lower() == chosen["kind"] and (la.card_id or la.source_id) == chosen["source"]
                 and la.ability_id == chosen["ability"] and (la.x_value or None) == chosen["x"])
    groups = action.get("target_groups") or chosen.get("target_groups") or ()
    seats = {f"@{s}": p for s, p in built.seats.items()}
    player_action = PlayerAction(
        type=offer.type, player_id=pid, card_id=offer.card_id, source_id=offer.source_id,
        ability_id=offer.ability_id, x_value=offer.x_value or 0,
        targets=[[seats.get(t, t) for t in group] for group in groups],
        data={"crew_with": list(offer.crew_with)} if offer.crew_with else {},
    )
    _run(built.game.priority_system._execute_action(player_action))


def _run(coroutine: Any) -> Any:
    """Run an engine coroutine to its end, also when the caller is inside an event loop."""
    try:
        asyncio.get_running_loop()
    except RuntimeError:
        return asyncio.run(coroutine)
    with ThreadPoolExecutor(max_workers=1) as pool:
        return pool.submit(asyncio.run, coroutine).result()


def _declare_attackers(built: Built, pid: str, attacker_ids: list[str], *, emit: bool) -> None:
    """Combat's own declaration state (``CombatManager._declare_attackers_step``), without its
    priority loop. ``emit=False`` (the setup's ``attacking``) sets the state the step leaves and
    fires no event, so attack triggers count as resolved before the position; ``emit=True``
    (an ``attack`` decision applied) sends the step's events through the pipeline."""
    game = built.game
    combat = game.combat_manager
    legal = set(combat._get_legal_attackers(pid))
    refused = [game.state.objects[a].name for a in attacker_ids if a not in legal]
    if refused:
        raise PuzzleError(f"cannot attack: {refused}")
    defender = next(p for p in built.seats.values() if p != pid)
    for attacker_id in attacker_ids:
        combat.combat_state.attackers.append(AttackDeclaration(attacker_id=attacker_id, defending_player_id=defender))
        attacker = game.state.objects[attacker_id]
        attacker.state.attacking = True
        if not has_ability(attacker, "vigilance", game.state):
            if emit:
                game.emit(Event(type=EventType.TAP, payload={"object_id": attacker_id}))
            else:
                attacker.state.tapped = True
        if emit:
            game.emit(Event(type=EventType.ATTACK_DECLARED, payload={
                "attacker_id": attacker_id, "attacking_player": pid,
                "defending_player": defender, "is_attacking_planeswalker": False}))
    if emit:
        game.emit(Event(type=EventType.COMBAT_DECLARED, payload={
            "attacking_player": pid, "attackers": [d.attacker_id for d in combat.combat_state.attackers]}))


def _declare_blockers(built: Built, pid: str, blocks: dict[str, str]) -> None:
    """Combat's own block declaration (``CombatManager._declare_blockers_step``), refused whole
    when ``check_blocks`` refuses any part of it."""
    game = built.game
    combat = game.combat_manager
    accepted, refused = combat.check_blocks(pid, [BlockDeclaration(b, a) for b, a in blocks.items()])
    if refused:
        raise PuzzleError(f"blocks refused: {[reason for _decl, reason in refused]}")
    for decl in accepted:
        combat.combat_state.blockers.append(decl)
        combat.combat_state.blocked_attackers.add(decl.blocking_attacker_id)
        game.state.objects[decl.blocker_id].state.blocking = True
        game.emit(Event(type=EventType.BLOCK_DECLARED, payload={
            "blocker_id": decl.blocker_id, "attacker_id": decl.blocking_attacker_id}))


# ---------------------------------------------------------------------------
# What the deciding seat sees
# ---------------------------------------------------------------------------

def seat_view(built: Built) -> dict:
    """Everything the deciding seat can see, with no engine id in it."""
    game, state = built.game, built.game.state
    seat_of = {pid: s for s, pid in built.seats.items()}
    name = lambda oid: state.objects[oid].name if oid in state.objects else seat_of.get(oid, "?")  # noqa: E731
    ts = game.turn_manager.turn_state
    view: dict[str, Any] = {
        "seat": seat_of[built.seat], "decision": built.decision, "turn": ts.turn_number,
        "phase": ts.phase.name, "step": ts.step.name, "active": seat_of.get(ts.active_player_id),
        "priority": seat_of.get(game.priority_system.priority_player),
        "lands_played": state.lands_played_this_turn,
        "players": {}, "battlefield": [], "stack": [], "exile": [],
    }
    for s, pid in built.seats.items():
        hand = [state.objects[o].name for o in state.zones[f"hand_{pid}"].objects]
        pool = game.mana_system.pools.get(pid)
        view["players"][s] = {
            "life": state.players[pid].life,
            "hand": sorted(hand) if pid == built.seat else len(hand),
            "library": len(state.zones[f"library_{pid}"].objects),
            "graveyard": [name(o) for o in state.zones[f"graveyard_{pid}"].objects],
            "pool": sorted(str(unit.color.value) for unit in pool.mana) if pool else [],
        }
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        view["battlefield"].append({
            "card": obj.name, "controller": seat_of[obj.controller], "owner": seat_of[obj.owner],
            "tapped": obj.state.tapped, "sick": obj.entered_zone_at >= state.turn_start_timestamp,
            "damage": obj.state.damage, "counters": sorted(obj.state.counters.items()),
            "attached_to": name(obj.state.attached_to) if obj.state.attached_to else None,
            "attacking": obj.state.attacking, "blocking": obj.state.blocking,
        })
    view["battlefield"].sort(key=repr)
    view["stack"] = [{"card": state.objects[o].name, "controller": seat_of[state.objects[o].controller]}
                     for o in state.zones["stack"].objects]
    view["exile"] = sorted(state.objects[o].name for o in state.zones["exile"].objects)
    combat = game.combat_manager.combat_state
    view["attacks"] = sorted((name(d.attacker_id), seat_of.get(d.defending_player_id)) for d in combat.attackers)
    view["blocks"] = sorted((name(d.blocker_id), name(d.blocking_attacker_id)) for d in combat.blockers)
    choice = state.pending_choice
    if choice is not None and choice.player == built.seat:
        view["choice"] = {"type": choice.choice_type, "options": [repr(name(_option_id(o)))
                                                                  if isinstance(_option_id(o), str) else repr(o)
                                                                  for o in choice.options],
                          "min": choice.min_choices, "max": choice.max_choices}
    return view


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _only(mapping: Any, allowed: set, where: str) -> None:
    if not isinstance(mapping, dict):
        raise PuzzleError(f"{where} must be a mapping")
    extra = set(mapping) - allowed
    if extra:
        raise PuzzleError(f"{where} has unknown keys {sorted(extra)}")


def _seat(name: Any) -> str:
    if name not in SEATS:
        raise PuzzleError(f"{name!r} is not a seat ({SEATS})")
    return name


def _enum(enum: Any, name: Any, what: str) -> Any:
    try:
        return enum[name]
    except KeyError:
        raise PuzzleError(f"{what} {name!r} is not one of {[e.name for e in enum]}") from None


def _fail(message: str) -> Any:
    raise PuzzleError(message)
