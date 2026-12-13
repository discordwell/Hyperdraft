"""Build Yu-Gi-Oh! puzzle positions from ``puzzles.yaml`` as real engine games.

The format is docs/draft-door/wave-2/PUZ-schema.md ("schema 1"); the Yu-Gi-Oh! part
is docs/draft-door/wave-2/PUZ-ygo.md. ``p1`` and ``p2`` are the first and second
players added. ``turn`` is the game turn (``state.turn_number``, which the turn
manager keeps equal to ``ygo_turn_state.turn_number`` and ``game_turn_count``), so
the first player is ``active`` on an odd turn and the other seat on an even one.
``phase`` is a ``YGOPhase`` value: ``main1``, ``battle_step`` or ``main2``. The
turn's flags are ``normal_summon_used`` and ``battle_phase_entered`` (true by
default in ``battle_step``).

Per seat the setup takes ``deck`` (a key of the deck table the server deals from,
``src/server/routes/match.py:441-457``), ``lp``, ``hand``, ``hand_random``,
``monsters`` and ``spells_traps`` (up to 5 slots each; a slot may be null),
``field_spell``, ``graveyard``, ``banished``, ``extra_deck`` and ``library`` (top
first). A monster takes ``position`` (``face_up_atk``, the default,
``face_up_def`` or ``face_down_def``) and, when face-down, ``turns_set`` (default
1: set on an earlier turn). A card in the Spell & Trap Zone is set face-down
unless ``face_up: true`` (a Continuous card); set, it takes ``turns_set``
(default 1; a trap set this turn has 0 and cannot be activated). The Extra Deck
holds the served Extra Deck less the Extra Deck cards the setup places elsewhere.

Legal now is the engine's list, ``legal_yugioh_actions``, normalized, plus one
addition. The list leaves out a set trap whose text says "destroy" while the
opponent has no face-up monster (Mirror Force, Bottomless Trap Hole, Sakuretsu
Armor, Solemn Judgment), although ``_do_activate_trap`` accepts it with no target
and the legacy bot fires it so (play note lines 258 and 261). In a Main Phase,
``legal_now`` therefore also lists each of the seat's traps on the field activated
with no target, when the list does not hold that action and the engine accepts it
on a fork. A ``respond`` decision lists nothing until YGO-8 adds the response
window; its prelude's attack declaration resolves at once today.
"""
from __future__ import annotations

import random
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, get_args

import yaml

from src.ai.core.fork import fork
from src.ai.core.port import DecisionKind
from src.cards.yugioh.ygo_classic import KAIBA_DECK, KAIBA_EXTRA_DECK, YUGI_DECK, YUGI_EXTRA_DECK
from src.cards.yugioh.ygo_optimized import YGO_OPTIMIZED_DECKS
from src.cards.yugioh.ygo_starter import (
    SPELLCASTER_DECK,
    SPELLCASTER_EXTRA_DECK,
    WARRIOR_DECK,
    WARRIOR_EXTRA_DECK,
)
from src.engine.game import Game
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, Event, EventType, ZoneType
from src.engine.yugioh_legal_actions import legal_yugioh_actions
from src.engine.yugioh_types import STARTING_LP, YGOPhase

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
DECISIONS = get_args(DecisionKind)
# The YGO_* action types of legal_yugioh_actions, lowercased, with the prefix dropped.
KINDS = ("normal_summon", "set_monster", "flip_summon", "change_position", "activate_spell",
         "activate_trap", "activate_monster_effect", "set_spell_trap", "enter_battle",
         "declare_attack", "end_phase", "end_turn")
# A Tribute Summon or Set names its tributes; a pattern matches them as a set.
GAME_PATTERN_KEYS = ("tributes",)
# The deck table of src/server/routes/match.py:441-457, by the same keys.
DECKS = {
    **{key: (YGO_OPTIMIZED_DECKS[key]["deck"], YGO_OPTIMIZED_DECKS[key]["extra"])
       for key in ("goat_control", "monarch_control", "chain_burn", "dragon_beatdown")},
    "yugi": (YUGI_DECK, YUGI_EXTRA_DECK),
    "kaiba": (KAIBA_DECK, KAIBA_EXTRA_DECK),
    "warrior": (WARRIOR_DECK, WARRIOR_EXTRA_DECK),
    "spellcaster": (SPELLCASTER_DECK, SPELLCASTER_EXTRA_DECK),
}
PHASES = {phase.value: phase for phase in (YGOPhase.MAIN1, YGOPhase.BATTLE_STEP, YGOPhase.MAIN2)}
MAIN_PHASES = (YGOPhase.MAIN1, YGOPhase.MAIN2)
POSITIONS = ("face_up_atk", "face_up_def", "face_down_def")
SLOTS = 5

SETUP_KEYS = {"seed", "turn", "phase", "active", "players", "prelude", "normal_summon_used",
              "battle_phase_entered"}
SEAT_KEYS = {"deck", "lp", "hand", "hand_random", "monsters", "spells_traps", "field_spell", "graveyard",
             "banished", "extra_deck", "library"}
MONSTER_FIELDS = {"card", "label", "position", "turns_set"}
SPELL_TRAP_FIELDS = {"card", "label", "face_up", "turns_set"}
CARD_FIELDS = {"card", "label"}
# Zones a plain card entry goes to, in the order the loader creates them.
PILES = {"field_spell": ZoneType.FIELD_SPELL_ZONE, "hand": ZoneType.HAND, "graveyard": ZoneType.GRAVEYARD,
         "banished": ZoneType.BANISHED, "extra_deck": ZoneType.EXTRA_DECK, "library": ZoneType.LIBRARY}
FROM_MAIN_DECK = {"hand", "library"}
ZONE_KEYS = {ZoneType.MONSTER_ZONE: "monster_zone", ZoneType.SPELL_TRAP_ZONE: "spell_trap_zone",
             ZoneType.FIELD_SPELL_ZONE: "field_spell_zone", ZoneType.HAND: "hand",
             ZoneType.GRAVEYARD: "graveyard", ZoneType.BANISHED: "banished",
             ZoneType.EXTRA_DECK: "extra_deck", ZoneType.LIBRARY: "library",
             ZoneType.PENDULUM_ZONE: "pendulum_zone"}
# What the Codex referee (scripts/play/yugioh_codex_match.py:327-337) sends to _execute_action.
ENGINE_ACTIONS = {"YGO_NORMAL_SUMMON", "YGO_SET_MONSTER", "YGO_FLIP_SUMMON", "YGO_CHANGE_POSITION",
                  "YGO_ACTIVATE_SPELL", "YGO_ACTIVATE_TRAP", "YGO_SET_SPELL_TRAP",
                  "YGO_ACTIVATE_MONSTER_EFFECT"}


class PuzzleError(Exception):
    """A position the loader refuses: bad data, or a state the engine did not reach."""


@dataclass
class Built:
    game: Any
    seats: dict[str, str]
    labels: dict[str, str]
    seat: str
    decision: str
    names: dict[str, list[str]] = field(default_factory=dict)


def load_document(path: Path = PUZZLES) -> dict:
    return yaml.safe_load(path.read_text())


def load_positions() -> list[dict]:
    return load_document()["positions"]


# ---------------------------------------------------------------------------
# build
# ---------------------------------------------------------------------------

def _entry(raw: Any, allowed: set[str], where: str) -> dict:
    entry = {"card": raw} if isinstance(raw, str) else dict(raw)
    unknown = set(entry) - allowed
    if unknown or not isinstance(entry.get("card"), str):
        raise PuzzleError(f"{where} entry {raw!r}: fields {sorted(unknown)} not allowed here")
    return entry


def _types(card_def) -> set:
    return set(card_def.characteristics.types or ())


def _set_turns(entry: dict, face_down: bool, where: str) -> int:
    if not face_down:
        if "turns_set" in entry:
            raise PuzzleError(f"{where} {entry['card']!r}: turns_set is for a face-down card")
        return 0
    turns_set = int(entry.get("turns_set", 1))
    if turns_set < 0:
        raise PuzzleError(f"{where} {entry['card']!r}: turns_set {turns_set} is negative")
    return turns_set


def _deal_seat(game, seat: str, pid: str, spec: dict, rng: random.Random,
               labels: dict[str, str], names: dict[str, list[str]]) -> dict[str, int]:
    """Steps 2-3 for one seat: its cards in their zones, then its deck rest (hand_random,
    then the library; the Extra Deck rest to the Extra Deck). Returns the zone counts
    the setup implies."""
    if set(spec) - SEAT_KEYS:
        raise PuzzleError(f"{seat}: keys {sorted(set(spec) - SEAT_KEYS)} unknown")
    if spec.get("deck") not in DECKS:
        raise PuzzleError(f"{seat}: deck {spec.get('deck')!r} is not one of {sorted(DECKS)}")
    main, extra = DECKS[spec["deck"]]
    defs = {card_def.name: card_def for card_def in [*main, *extra]}
    left = {"main": Counter(c.name for c in main), "extra": Counter(c.name for c in extra)}
    state = game.state

    def take(name: str, zone: str):
        pools = ("main",) if zone in FROM_MAIN_DECK else ("extra",) if zone == "extra_deck" else ("main", "extra")
        if not any(name in left[pool] for pool in pools):
            raise PuzzleError(f"{seat}'s {spec['deck']} deck holds no {name!r} that can be in its {zone}")
        for pool in pools:
            if left[pool][name] > 0:
                left[pool][name] -= 1
                return defs[name]
        raise PuzzleError(f"{seat} places more {name!r} than the {spec['deck']} deck holds")

    def create(card_def, zone_type: ZoneType):
        return game.create_object(card_def.name, pid, zone_type,
                                  characteristics=card_def.characteristics, card_def=card_def)

    def register(entry: dict, obj) -> None:
        names.setdefault(entry["card"], []).append(obj.id)
        if "label" in entry:
            if entry["label"] in labels or entry["label"] in ("@p1", "@p2"):
                raise PuzzleError(f"label {entry['label']!r} used twice")
            labels[entry["label"]] = obj.id

    def slotted(zone_type: ZoneType, key: str, allowed: set[str], place) -> int:
        raws = spec.get(key) or []
        if len(raws) > SLOTS:
            raise PuzzleError(f"{seat}: {key} has {len(raws)} slots, the zone has {SLOTS}")
        slots = []
        for raw in raws:
            if raw is None:
                slots.append(None)
                continue
            entry = _entry(raw, allowed, f"{seat} {key}")
            card_def = take(entry["card"], key)
            obj = create(card_def, zone_type)
            place(obj, card_def, entry)
            register(entry, obj)
            slots.append(obj.id)
        state.zones[f"{ZONE_KEYS[zone_type]}_{pid}"].objects = slots
        return sum(oid is not None for oid in slots)

    def place_monster(obj, card_def, entry: dict) -> None:
        if CardType.YGO_MONSTER not in _types(card_def):
            raise PuzzleError(f"{seat}: {card_def.name!r} in the Monster Zone is not a monster")
        position = entry.get("position", "face_up_atk")
        if position not in POSITIONS:
            raise PuzzleError(f"{seat}: {card_def.name!r} position {position!r} is not one of {POSITIONS}")
        # As _do_normal_summon (yugioh_turn.py:483-484) and _do_set_monster (:545-546) leave a monster.
        obj.state.ygo_position = position
        obj.state.face_down = position == "face_down_def"
        obj.state.turns_set = _set_turns(entry, obj.state.face_down, seat)

    def place_spell_trap(obj, card_def, entry: dict) -> None:
        kinds = _types(card_def)
        if not kinds & {CardType.YGO_SPELL, CardType.YGO_TRAP} or card_def.ygo_spell_type == "Field":
            raise PuzzleError(f"{seat}: {card_def.name!r} cannot sit in the Spell & Trap Zone")
        face_up = bool(entry.get("face_up", False))
        if face_up and "Continuous" not in (card_def.ygo_spell_type, card_def.ygo_trap_type):
            raise PuzzleError(f"{seat}: only a Continuous card stays face-up in the Spell & Trap Zone")
        obj.state.face_down = not face_up
        obj.state.turns_set = _set_turns(entry, not face_up, seat)

    counts = {
        f"monster_zone_{pid}": slotted(ZoneType.MONSTER_ZONE, "monsters", MONSTER_FIELDS, place_monster),
        f"spell_trap_zone_{pid}": slotted(ZoneType.SPELL_TRAP_ZONE, "spells_traps", SPELL_TRAP_FIELDS,
                                          place_spell_trap),
    }
    for key, zone_type in PILES.items():
        raws = spec.get(key) or []
        raws = [raws] if key == "field_spell" and not isinstance(raws, list) else raws
        if key == "field_spell" and len(raws) > 1:
            raise PuzzleError(f"{seat}: the Field Zone holds one card")
        for raw in raws:
            entry = _entry(raw, CARD_FIELDS, f"{seat} {key}")
            card_def = take(entry["card"], key)
            if key == "field_spell" and card_def.ygo_spell_type != "Field":
                raise PuzzleError(f"{seat}: {card_def.name!r} is not a Field Spell")
            register(entry, create(card_def, zone_type))
        counts[f"{ZONE_KEYS[zone_type]}_{pid}"] = len(raws)

    def rest_of(pool: str, cards: list) -> list:
        out = []
        for card_def in cards:
            if left[pool][card_def.name] > 0:
                left[pool][card_def.name] -= 1
                out.append(card_def)
        return out

    rest = rest_of("main", main)
    rng.shuffle(rest)
    dealt = int(spec.get("hand_random", 0))
    if not 0 <= dealt <= len(rest):
        raise PuzzleError(f"{seat}: hand_random {dealt} of {len(rest)} cards left in the deck")
    for i, card_def in enumerate(rest):
        create(card_def, ZoneType.HAND if i < dealt else ZoneType.LIBRARY)
    extra_rest = rest_of("extra", extra)
    for card_def in extra_rest:
        create(card_def, ZoneType.EXTRA_DECK)
    counts[f"hand_{pid}"] += dealt
    counts[f"library_{pid}"] += len(rest) - dealt
    counts[f"extra_deck_{pid}"] += len(extra_rest)
    counts[f"pendulum_zone_{pid}"] = 0
    return counts


def build(position: dict) -> Built:
    setup = position["setup"]
    if set(setup) - SETUP_KEYS or "seed" not in setup:
        raise PuzzleError(f"setup keys {sorted(set(setup) - SETUP_KEYS)} unknown, or no seed")
    phase = PHASES.get(setup.get("phase", "main1"))
    if phase is None:
        raise PuzzleError(f"phase {setup.get('phase')!r}: a position starts in one of {sorted(PHASES)}")
    if position["decision"] not in ("main", "respond"):
        raise PuzzleError(f"decision {position['decision']!r} has no Yu-Gi-Oh! form")
    seed = setup["seed"]
    players = setup["players"]
    if set(players) != set(SEATS):
        raise PuzzleError(f"players must be {SEATS}")

    # 1. The game as match.py makes it for the mode: two players, LP set, no deck dealt.
    game = Game(mode="yugioh")
    seats = {}
    for seat in SEATS:
        player = game.add_player(seat)
        game.setup_yugioh_player(player, [], [])
        seats[seat] = player.id
    state = game.state

    # 2-3. Cards in their zones, then each seat's deck rest.
    labels: dict[str, str] = {}
    names: dict[str, list[str]] = {}
    expected: dict[str, int] = {}
    rng = random.Random(seed)
    for seat in SEATS:
        expected.update(_deal_seat(game, seat, seats[seat], players[seat], rng, labels, names))

    # 4. LP, the turn, the phase, the active seat and the turn manager's flags.
    turn, active = int(setup["turn"]), setup["active"]
    if turn < 1 or active not in SEATS:
        raise PuzzleError(f"turn {turn} and active {active!r}: need a turn from 1 and a seat")
    other = SEATS[1 - SEATS.index(active)]
    first = active if turn % 2 == 1 else other
    summoned = bool(setup.get("normal_summon_used", False))
    entered = bool(setup.get("battle_phase_entered", phase == YGOPhase.BATTLE_STEP))
    if phase == YGOPhase.BATTLE_STEP and (not entered or turn == 1):
        raise PuzzleError("battle_step needs battle_phase_entered, and there is no Battle Phase on turn 1")
    if phase == YGOPhase.MAIN1 and entered:
        raise PuzzleError("main1 comes before the Battle Phase")
    for seat in SEATS:
        player = state.players[seats[seat]]
        lp = int(players[seat].get("lp", STARTING_LP))
        if lp <= 0:
            raise PuzzleError(f"{seat}: LP {lp} has already lost")
        player.lp = player.life = lp  # game.py:234-236
        player.normal_summon_used = summoned and seat == active
    turns = game.turn_manager
    ygo = turns.ygo_turn_state
    ygo.turn_number = ygo.game_turn_count = turn
    ygo.active_player_id = seats[active]
    ygo.first_player_id = seats[first]
    ygo.phase = phase
    ygo.normal_summon_used = summoned
    ygo.battle_phase_entered = entered
    state.turn_number = turns.turn_state.turn_number = turn
    turns.turn_state.active_player_id = seats[active]
    state.active_player = state.priority_player = seats[active]

    # 5. The state RNG from the seed.
    state.rng_seed = seed
    state._rng = None
    _get_rng(state)

    built = Built(game=game, seats=seats, labels=labels, seat=seats[position["seat"]],
                  decision=position["decision"], names=names)
    _check_invariants(built, expected, players)

    # 6. The prelude, each step checked legal first.
    for step in setup.get("prelude") or []:
        step = dict(step)
        actor = seats[step.pop("seat")]
        if actor != state.active_player:
            raise PuzzleError(f"prelude step {step}: only the seat whose turn it is acts")
        found = [raw for action, raw in _listed(built, actor) if matches(action, step, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        _dispatch(built, actor, found[0])
    if setup.get("prelude"):
        _check_invariants(built, None, players)
    if (built.decision == "main") != (state.active_player == built.seat):
        raise PuzzleError("a main decision belongs to the seat whose turn it is, a respond to the other")
    return built


def _check_invariants(built: Built, expected: dict | None, players: dict) -> None:
    """Every object in exactly one zone that agrees with its own zone field; counts and labels as set up."""
    state = built.game.state
    where: dict[str, str] = {}
    for key, zone in state.zones.items():
        for oid in zone.objects:
            if oid is None:
                if not key.startswith(("monster_zone_", "spell_trap_zone_")):
                    raise PuzzleError(f"{key} holds an empty slot")
                continue
            if oid in where:
                raise PuzzleError(f"{oid} is in {where[oid]} and {key}")
            if oid not in state.objects:
                raise PuzzleError(f"{key} holds {oid}, which is no object")
            where[oid] = key
            if state.objects[oid].zone != zone.type:
                raise PuzzleError(f"{state.objects[oid].name} sits in {key} but says {state.objects[oid].zone}")
    missing = set(state.objects) - set(where)
    if missing:
        raise PuzzleError(f"objects in no zone: {sorted(state.objects[o].name for o in missing)}")
    for seat, pid in built.seats.items():
        for kind in ("monster_zone", "spell_trap_zone"):
            if sum(oid is not None for oid in state.zones[f"{kind}_{pid}"].objects) > SLOTS:
                raise PuzzleError(f"{seat}: more than {SLOTS} cards in the {kind}")
        if expected is None:  # after the prelude: its moves changed the counts
            continue
        main, extra = DECKS[players[seat]["deck"]]
        mine = sum(obj.owner == pid for obj in state.objects.values())
        if mine != len(main) + len(extra):
            raise PuzzleError(f"{seat}: {mine} cards in the game, the deck holds {len(main) + len(extra)}")
        for key in (k for k in expected if k.endswith(pid)):
            count = sum(oid is not None for oid in state.zones[key].objects)
            if count != expected[key]:
                raise PuzzleError(f"{seat}: {key.rsplit('_', 1)[0]} holds {count}, the setup implies {expected[key]}")
        spec = players[seat]
        zone_of = {"monsters": ZoneType.MONSTER_ZONE, "spells_traps": ZoneType.SPELL_TRAP_ZONE, **PILES}
        for key, zone_type in zone_of.items():
            raws = spec.get(key) or []
            for raw in [raws] if not isinstance(raws, list) else raws:
                if isinstance(raw, dict) and "label" in raw:
                    obj = state.objects[built.labels[raw["label"]]]
                    if obj.zone != zone_type or obj.controller != pid:
                        raise PuzzleError(f"label {raw['label']!r} is not in {seat}'s {key}")
    shared = [key for key in ("battlefield", "stack", "exile", "command") if state.zones[key].objects]
    if shared:
        raise PuzzleError(f"Yu-Gi-Oh! cards in the shared zones {shared}")


# ---------------------------------------------------------------------------
# Legal actions, matching and applying
# ---------------------------------------------------------------------------

def _action(kind: str, source: str | None = None, targets: tuple = (), tributes: frozenset = frozenset()) -> dict:
    return {"kind": kind, "source": source, "targets": tuple(targets), "modes": (), "placement": None,
            "x": None, "attackers": frozenset(), "blocks": {}, "tributes": frozenset(tributes)}


def _opponent(game, pid: str) -> str:
    return next(other for other in game.state.players if other != pid)


def _normalize(built: Built, pid: str, raw: dict) -> dict:
    payload, kind = raw["payload"], raw["type"].removeprefix("YGO_").lower()
    if kind not in KINDS:
        raise PuzzleError(f"unknown Yu-Gi-Oh! action type {raw['type']!r}")
    if kind == "declare_attack":
        target = payload.get("target_id")
        if target is None:  # a direct attack targets the opponent, as @p1 or @p2
            target = "@" + next(seat for seat, p in built.seats.items() if p == _opponent(built.game, pid))
        return _action(kind, payload["attacker_id"], (target,))
    if kind in ("enter_battle", "end_phase", "end_turn"):
        return _action(kind)
    return _action(kind, payload["card_id"], tuple(payload.get("targets") or ()),
                   frozenset(payload.get("tribute_ids") or ()))


def _accepted_on_fork(game, pid: str, payload: dict) -> bool:
    """The engine activates the trap on a copy: it returns events and the card turns face-up or leaves."""
    trial = fork(game)
    events = trial.turn_manager._execute_action(pid, dict(payload))
    card = trial.state.objects[payload["card_id"]]
    return bool(events) and (card.zone != ZoneType.SPELL_TRAP_ZONE or not card.state.face_down)


def _listed(built: Built, pid: str) -> list[tuple[dict, dict]]:
    """(normalized action, engine action) for each legal action of ``pid``: the engine's list,
    then, in a Main Phase, each trap of the seat's activated with no target when the list
    lacks that action and the engine accepts it on a fork (see the module docstring)."""
    game = built.game
    out = [(_normalize(built, pid, raw), raw) for raw in legal_yugioh_actions(game, pid)]
    if game.turn_manager.ygo_turn_state.phase not in MAIN_PHASES:
        return out
    listed = [action for action, _raw in out]
    for oid in game.state.zones[f"spell_trap_zone_{pid}"].objects:
        card = game.state.objects.get(oid) if oid else None
        if card is None or CardType.YGO_TRAP not in card.characteristics.types:
            continue
        action = _action("activate_trap", oid)
        payload = {"action_type": "activate_trap", "card_id": oid}
        if action not in listed and _accepted_on_fork(game, pid, payload):
            out.append((action, {"type": "YGO_ACTIVATE_TRAP", "payload": payload,
                                 "label": f"Activate {card.name} with no target"}))
    return out


def legal_now(built: Built) -> list[dict]:
    """What the deciding seat may do now, normalized.

    ``main``: the engine's legal list for the seat, plus the untargeted trap
    activations the engine accepts (module docstring). ``respond``: nothing, since
    no seat may answer the opponent before YGO-8's response window.
    """
    if built.decision == "main":
        return [action for action, _raw in _listed(built, built.seat)]
    if built.decision == "respond":
        return []
    raise PuzzleError(f"decision {built.decision!r} has no Yu-Gi-Oh! form")


def resolve(built: Built, ref: str) -> str:
    """A pattern reference: a label, ``@p1``/``@p2``, or the name of exactly one card in the setup."""
    if ref in ("@p1", "@p2"):
        return ref
    if ref in built.labels:
        return built.labels[ref]
    ids = built.names.get(ref, [])
    if len(ids) != 1:
        raise PuzzleError(f"reference {ref!r} names {len(ids)} cards in the setup; use a label")
    return ids[0]


def matches(action: dict, pattern: dict, built: Built) -> bool:
    refs = lambda values: {resolve(built, v) for v in values}  # noqa: E731
    for key, want in pattern.items():
        if key == "kind":
            ok = action["kind"] == want
        elif key == "source":
            ok = action["source"] == resolve(built, want)
        elif key == "targets":
            ok = set(action["targets"]) == refs(want)
        elif key == "targets_include":
            ok = refs(want) <= set(action["targets"])
        elif key == "modes":
            ok = tuple(action["modes"]) == tuple(want)
        elif key in ("placement", "x"):
            ok = action[key] == want
        elif key == "attackers":
            ok = set(action["attackers"]) == refs(want)
        elif key == "attackers_include":
            ok = refs(want) <= set(action["attackers"])
        elif key == "attackers_exclude":
            ok = not refs(want) & set(action["attackers"])
        elif key == "blocks":
            ok = {resolve(built, b): resolve(built, a) for b, a in want.items()} == action["blocks"]
        elif key == "blocks_include":
            ok = all(action["blocks"].get(resolve(built, b)) == resolve(built, a) for b, a in want.items())
        elif key == "tributes":
            ok = set(action["tributes"]) == refs(want)
        else:
            raise PuzzleError(f"unknown pattern key {key!r}")
        if not ok:
            return False
    return True


def _end_turn(game, pid: str) -> None:
    """The Codex referee's end_turn (yugioh_codex_match.py:226-239), then its begin_turn_if_needed
    (:184-223) for the next player, so the next prelude step finds that player in Main Phase 1."""
    turns, state = game.turn_manager, game.state
    ygo = turns.ygo_turn_state
    ygo.phase = YGOPhase.END
    turns._run_end_phase(pid)
    game.emit(Event(type=EventType.TURN_END, payload={"player": pid}, source="YGO_PUZZLE", controller=pid))
    nxt = _opponent(game, pid)
    ygo.active_player_id = turns.turn_state.active_player_id = nxt
    state.active_player = state.priority_player = nxt
    ygo.turn_number += 1
    ygo.game_turn_count += 1
    state.turn_number = turns.turn_state.turn_number = ygo.turn_number
    ygo.normal_summon_used = ygo.battle_phase_entered = False
    ygo.position_changes.clear()
    ygo.attacks_declared.clear()
    state.players[nxt].normal_summon_used = False
    turns._increment_set_turns()
    game.emit(Event(type=EventType.TURN_START, payload={"player": nxt, "turn": ygo.turn_number},
                    source="YGO_PUZZLE", controller=nxt))
    ygo.phase = YGOPhase.DRAW
    turns._draw_cards(nxt, 1)
    ygo.phase = YGOPhase.MAIN1


def _dispatch(built: Built, pid: str, raw: dict) -> None:
    """Apply one engine action the way the Codex referee's apply_action_id does
    (yugioh_codex_match.py:292-345): phase moves set directly, attacks through the
    combat manager, everything else through ``_execute_action``."""
    game = built.game
    kind, payload = raw["type"], dict(raw["payload"])
    ygo = game.turn_manager.ygo_turn_state
    if kind == "YGO_END_TURN":
        _end_turn(game, pid)
        return
    if kind == "YGO_ENTER_BATTLE":
        ygo.battle_phase_entered = True
        ygo.phase = YGOPhase.BATTLE_STEP
        return
    if kind == "YGO_END_PHASE":
        ygo.phase = YGOPhase.MAIN2
        return
    if kind == "YGO_DECLARE_ATTACK":
        events = game.combat_manager.resolve_attack(pid, payload["attacker_id"], payload.get("target_id"),
                                                    _opponent(game, pid))
    elif kind in ENGINE_ACTIONS:
        events = game.turn_manager._execute_action(pid, payload)
    else:
        raise PuzzleError(f"unknown Yu-Gi-Oh! action type {kind!r}")
    if not events:
        raise PuzzleError(f"refused by the engine: {raw.get('label', kind)}")


def apply_now(built: Built, action: dict) -> None:
    """Apply a legal action of the deciding seat through the engine; raise if it is not legal now."""
    if built.decision != "main":
        raise PuzzleError(f"refused: a {built.decision} decision has no legal action before YGO-8")
    for listed, raw in _listed(built, built.seat):
        if listed == action:
            _dispatch(built, built.seat, raw)
            return
    raise PuzzleError(f"refused: {action} is not a legal action for the seat")


# ---------------------------------------------------------------------------
# What the deciding seat sees
# ---------------------------------------------------------------------------

def seat_view(built: Built) -> dict:
    """What the deciding seat sees, with no engine id: its own cards by name, the opponent's
    set cards as set cards, and hidden piles as counts."""
    state = built.game.state
    ygo = built.game.turn_manager.ygo_turn_state
    seat_of = {pid: seat for seat, pid in built.seats.items()}
    objects = lambda key: state.zones[key].objects  # noqa: E731
    names = lambda key: [state.objects[o].name for o in objects(key) if o]  # noqa: E731

    def card(oid: str | None, own: bool, monster: bool) -> dict | None:
        if oid is None:
            return None
        obj = state.objects[oid]
        view: dict[str, Any] = {"face_down": obj.state.face_down}
        if monster:
            view["position"] = obj.state.ygo_position
        if obj.state.face_down:
            view["turns_set"] = obj.state.turns_set
        if own or not obj.state.face_down:
            view["name"] = obj.name
        if own and monster:
            view["attacked"] = bool(ygo.attacks_declared.get(oid))
            view["position_changed"] = bool(ygo.position_changes.get(oid))
        return view

    def side(pid: str, own: bool) -> dict:
        return {
            "lp": state.players[pid].lp,
            "hand": names(f"hand_{pid}") if own else len(objects(f"hand_{pid}")),
            "library": len(objects(f"library_{pid}")),
            "extra_deck": sorted(names(f"extra_deck_{pid}")) if own else len(objects(f"extra_deck_{pid}")),
            "graveyard": names(f"graveyard_{pid}"),
            "banished": names(f"banished_{pid}"),
            "field_spell": names(f"field_spell_zone_{pid}"),
            "monsters": [card(o, own, True) for o in objects(f"monster_zone_{pid}")],
            "spells_traps": [card(o, own, False) for o in objects(f"spell_trap_zone_{pid}")],
        }

    other = next(pid for pid in built.seats.values() if pid != built.seat)
    return {"turn": state.turn_number, "phase": ygo.phase.value, "active": seat_of[state.active_player],
            "first": seat_of[ygo.first_player_id], "seat": seat_of[built.seat], "decision": built.decision,
            "normal_summon_used": ygo.normal_summon_used, "battle_phase_entered": ygo.battle_phase_entered,
            "you": side(built.seat, True), "opponent": side(other, False)}
