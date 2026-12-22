"""Build Hearthstone puzzle positions from ``puzzles.yaml`` as real engine games.

The format is docs/draft-door/wave-2/PUZ-schema.md ("schema 1"); the Hearthstone
part is docs/draft-door/wave-2/PUZ-hs.md. ``p1`` and ``p2`` are the first and second
players added, and ``p1`` takes the first turn, so the active seat's turns are the
odd ``turn`` numbers for ``p1`` and the even ones for ``p2``.

Per seat the setup takes ``hero`` and ``deck`` (a class name; the server deals a
class its own deck, ``src/server/routes/match.py``), ``life``, ``armor``, ``mana``
(crystals), ``mana_available``, ``hero_power_used``, ``hand``, ``hand_random``,
``library``, ``graveyard`` and ``board``. A board card takes ``label``, ``token``,
``damage``, ``sick``, ``attacked`` (attacks made this turn), ``frozen`` and
``divine_shield``. A board card is a minion that has been in play since an earlier
turn unless it is ``sick``; weapons and Secrets are refused, as no position needs one
yet. A ``token`` is made from the token definition its source card's own effect uses
(``TOKEN_SOURCES``) by the engine's CREATE_TOKEN handler, called directly so that no
interceptor fires. Neither seat is a bot: every choice a card asks for is a field of
the move (its target, ``choice`` and ``slot``), which ``_normalize`` reads as the
pattern's ``targets``, ``modes`` and ``placement``.
"""
from __future__ import annotations

import asyncio
import random
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, get_args

import yaml

from src.ai.core.port import DecisionKind
from src.engine.game import Game
from src.engine.hearthstone_legal_actions import apply_hearthstone_action, legal_hearthstone_actions
from src.engine.hearthstone_turn import HearthstonePhase
from src.engine.pipeline.handlers import EVENT_HANDLERS
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, Event, EventType, ZoneType

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
DECISIONS = get_args(DecisionKind)
KINDS = ("play_card", "attune_card", "hero_power", "attack", "end_turn")
GAME_PATTERN_KEYS: tuple[str, ...] = ()

# Token name -> the card whose own effect makes it (in the token controller's deck).
TOKEN_SOURCES = {"Mirror Image": "Mirror Image"}

SETUP_KEYS = {"seed", "turn", "phase", "active", "variant", "players", "prelude"}
SEAT_KEYS = {"hero", "deck", "life", "armor", "mana", "mana_available", "hero_power_used",
             "hand", "hand_random", "library", "graveyard", "board"}
BOARD_FIELDS = {"card", "label", "token", "damage", "sick", "attacked", "frozen", "divine_shield"}
ZONE_FIELDS = {"card", "label"}
SHOWN_KEYWORDS = ("taunt", "charge", "rush", "windfury", "divine_shield", "stealth", "lifesteal", "poisonous")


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
# Variants: heroes, hero powers, decks and global rules, as match.py installs them
# ---------------------------------------------------------------------------

def _variant(name: str) -> tuple[dict, dict, dict, Any]:
    if name == "vanilla":
        from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
        from src.cards.hearthstone.hero_powers import HERO_POWERS
        from src.cards.hearthstone.heroes import HEROES
        return HEROES, HERO_POWERS, HEARTHSTONE_DECKS, None
    if name == "riftclash":
        from src.cards.hearthstone import riftclash as v
        return v.RIFTCLASH_HEROES, v.RIFTCLASH_HERO_POWERS, v.RIFTCLASH_DECKS, v.install_riftclash_modifiers
    if name == "stormrift":
        from src.cards.hearthstone import stormrift as v
        return v.STORMRIFT_HEROES, v.STORMRIFT_HERO_POWERS, v.STORMRIFT_DECKS, v.install_stormrift_modifiers
    if name == "frierenrift":
        from src.cards.hearthstone import frierenrift as v
        return v.FRIERENRIFT_HEROES, v.FRIERENRIFT_HERO_POWERS, v.FRIERENRIFT_DECKS, v.install_frierenrift_modifiers
    raise PuzzleError(f"unknown variant {name!r}")


# ---------------------------------------------------------------------------
# build
# ---------------------------------------------------------------------------

def _entry(raw: Any, zone: str, seat: str) -> dict:
    entry = {"card": raw} if isinstance(raw, str) else dict(raw)
    allowed = BOARD_FIELDS if zone == "board" else ZONE_FIELDS
    unknown = set(entry) - allowed
    if unknown or not isinstance(entry.get("card"), str):
        raise PuzzleError(f"{seat} {zone} entry {raw!r}: fields {sorted(unknown)} not allowed here")
    return entry


def _deck_card(deck: list, name: str, seat: str):
    for card_def in deck:
        if card_def.name == name:
            return card_def
    raise PuzzleError(f"{seat}'s deck holds no {name!r}")


def _token_template(game: Game, deck: list, name: str, hero) -> dict:
    """The token dict the source card's own effect hands to CREATE_TOKEN."""
    source = TOKEN_SOURCES.get(name)
    if source is None:
        raise PuzzleError(f"no source card known for token {name!r}")
    card_def = _deck_card(deck, source, hero.controller)
    for event in card_def.spell_effect(hero, game.state, []) or []:
        token = event.payload.get("token") if event.type == EventType.CREATE_TOKEN else None
        if token and token.get("name") == name:
            return token
    raise PuzzleError(f"{source!r} makes no {name!r} token")


def _make_token(game: Game, template: dict, owner: str):
    event = Event(type=EventType.CREATE_TOKEN, payload={"controller": owner, "token": template})
    EVENT_HANDLERS[EventType.CREATE_TOKEN](event, game.state)
    if "object_id" not in event.payload:
        raise PuzzleError(f"no room on the board for {template['name']!r}")
    return game.state.objects[event.payload["object_id"]]


def _set_board_fields(obj, entry: dict) -> None:
    obj.state.summoning_sickness = bool(entry.get("sick", False))
    obj.state.damage = int(entry.get("damage", 0))
    obj.state.attacks_this_turn = int(entry.get("attacked", 0))
    obj.state.frozen = bool(entry.get("frozen", False))
    if "divine_shield" in entry:
        obj.state.divine_shield = bool(entry["divine_shield"])


def build(position: dict) -> Built:
    setup = position["setup"]
    if set(setup) - SETUP_KEYS or "seed" not in setup:
        raise PuzzleError(f"setup keys {sorted(set(setup) - SETUP_KEYS)} unknown, or no seed")
    if setup.get("phase", "main") != "main":
        raise PuzzleError("Hearthstone has one phase in which a seat acts: main")
    seed = setup["seed"]
    heroes, powers, decks, install = _variant(setup.get("variant", "vanilla"))
    players = setup["players"]
    if set(players) != set(SEATS):
        raise PuzzleError(f"players must be {SEATS}")

    # 1. The game, two players in seat order, heroes and hero powers.
    game = Game(mode="hearthstone")
    seats = {seat: game.add_player(seat, life=30).id for seat in SEATS}
    for seat in SEATS:
        spec = players[seat]
        if set(spec) - SEAT_KEYS:
            raise PuzzleError(f"{seat}: keys {sorted(set(spec) - SEAT_KEYS)} unknown")
        hero, deck = spec.get("hero"), spec.get("deck")
        if hero not in heroes or deck not in decks or deck != hero:
            raise PuzzleError(f"{seat}: hero {hero!r} and deck {deck!r} must be one served class")
        game.setup_hearthstone_player(game.state.players[seats[seat]], heroes[hero], powers[hero])

    # 2-3. Cards in their zones, then each library: listed cards on top, the deck rest below.
    labels: dict[str, str] = {}
    names: dict[str, list[str]] = {}
    expected: dict[str, int] = {}
    rng = random.Random(seed)
    for seat in SEATS:
        spec, pid = players[seat], seats[seat]
        deck = decks[spec["deck"]]
        left = Counter(card_def.name for card_def in deck)
        hero = game.state.objects[game.state.players[pid].hero_id]
        zones = {zone: [_entry(raw, zone, seat) for raw in spec.get(zone) or []]
                 for zone in ("board", "hand", "graveyard", "library")}

        def place(entry: dict, zone_type: ZoneType):
            name = entry["card"]
            if entry.get("token"):
                if zone_type != ZoneType.BATTLEFIELD:
                    raise PuzzleError(f"{seat}: token {name!r} must be on the board")
                obj = _make_token(game, _token_template(game, deck, name, hero), pid)
            else:
                card_def = _deck_card(deck, name, seat)
                if zone_type == ZoneType.BATTLEFIELD and CardType.MINION not in card_def.characteristics.types:
                    raise PuzzleError(f"{seat}: {name!r} on the board is not a minion; weapons and Secrets are not set up")
                left[name] -= 1
                if left[name] < 0:
                    raise PuzzleError(f"{seat} places more {name!r} than the {spec['deck']} deck holds")
                obj = game.create_object(name, pid, zone_type,
                                         characteristics=card_def.characteristics, card_def=card_def)
            if "label" in entry:
                if entry["label"] in labels or entry["label"] in ("@p1", "@p2"):
                    raise PuzzleError(f"label {entry['label']!r} used twice")
                labels[entry["label"]] = obj.id
            names.setdefault(name, []).append(obj.id)
            return obj

        for entry in zones["board"]:
            _set_board_fields(place(entry, ZoneType.BATTLEFIELD), entry)
        for zone, zone_type in (("hand", ZoneType.HAND), ("graveyard", ZoneType.GRAVEYARD),
                                ("library", ZoneType.LIBRARY)):
            for entry in zones[zone]:
                place(entry, zone_type)
        rest = []
        for card_def in deck:
            if left[card_def.name] > 0:
                left[card_def.name] -= 1
                rest.append(card_def)
        rng.shuffle(rest)
        dealt = int(spec.get("hand_random", 0))
        if dealt > len(rest):
            raise PuzzleError(f"{seat}: hand_random {dealt} exceeds the {len(rest)} cards left")
        for card_def, zone_type in [(c, ZoneType.HAND) for c in rest[:dealt]] + \
                                   [(c, ZoneType.LIBRARY) for c in rest[dealt:]]:
            game.create_object(card_def.name, pid, zone_type,
                               characteristics=card_def.characteristics, card_def=card_def)
        expected[f"hand_{pid}"] = len(zones["hand"]) + dealt
        expected[f"graveyard_{pid}"] = len(zones["graveyard"])
        expected[f"library_{pid}"] = len(zones["library"]) + len(rest) - dealt
        expected[f"board_{pid}"] = len(zones["board"])

    if install is not None:
        install(game)

    # 4. Scalars, the turn and the turn manager's own flags.
    state = game.state
    turn, active = int(setup["turn"]), setup["active"]
    if active not in SEATS or (turn - 1) % 2 != SEATS.index(active):
        raise PuzzleError(f"turn {turn} is not {active}'s turn (p1 plays the odd turns)")
    for seat in SEATS:
        spec, player = players[seat], state.players[seats[seat]]
        player.life = int(spec.get("life", player.life))
        game.mode_adapter.sync_hero_damage_with_life(player, state.objects[player.hero_id], state)
        player.armor = int(spec.get("armor", 0))
        player.mana_crystals = int(spec.get("mana", 0))
        player.mana_crystals_available = int(spec.get("mana_available", player.mana_crystals))
        player.hero_power_used = bool(spec.get("hero_power_used", False))
    turns = game.turn_manager
    turns.set_turn_order([seats[s] for s in SEATS])
    turns.current_player_index = SEATS.index(active)
    turns.hs_turn_state.turn_number = turns.turn_state.turn_number = state.turn_number = turn
    turns.hs_turn_state.active_player_id = state.active_player = seats[active]
    turns.hs_turn_state.phase = HearthstonePhase.MAIN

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
        if seats[step.pop("seat")] != state.active_player:
            raise PuzzleError(f"prelude step {step}: only the active seat acts")
        found = [a for a in legal_now(built) if matches(a, step, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        apply_now(built, found[0])
    if setup.get("prelude"):
        _check_invariants(built, None, players)
    if state.active_player != built.seat:
        raise PuzzleError("the deciding seat is not the active player")
    return built


def _check_invariants(built: Built, expected: dict | None, players: dict) -> None:
    """Every object in exactly one zone that agrees with its zone field; counts and labels as set up."""
    state = built.game.state
    where: dict[str, str] = {}
    for key, zone in state.zones.items():
        for oid in zone.objects:
            if oid in where:
                raise PuzzleError(f"{oid} is in {where[oid]} and {key}")
            where[oid] = key
            if state.objects[oid].zone != zone.type:
                raise PuzzleError(f"{state.objects[oid].name} sits in {key} but says {state.objects[oid].zone}")
    missing = set(state.objects) - set(where)
    if missing:
        raise PuzzleError(f"objects in no zone: {sorted(state.objects[o].name for o in missing)}")
    if expected is None:
        return
    for seat, pid in built.seats.items():
        minions = [o for o in state.zones["battlefield"].objects
                   if state.objects[o].controller == pid and CardType.MINION in state.objects[o].characteristics.types]
        counts = {f"hand_{pid}": len(state.zones[f"hand_{pid}"].objects),
                  f"graveyard_{pid}": len(state.zones[f"graveyard_{pid}"].objects),
                  f"library_{pid}": len(state.zones[f"library_{pid}"].objects),
                  f"board_{pid}": len(minions)}
        for key, count in counts.items():
            if count != expected[key]:
                raise PuzzleError(f"{seat}: {key.split('_')[0]} holds {count}, the setup implies {expected[key]}")
        for zone, zone_type in (("board", ZoneType.BATTLEFIELD), ("hand", ZoneType.HAND),
                                ("graveyard", ZoneType.GRAVEYARD), ("library", ZoneType.LIBRARY)):
            for raw in players[seat].get(zone) or []:
                if isinstance(raw, dict) and "label" in raw:
                    obj = state.objects[built.labels[raw["label"]]]
                    if obj.zone != zone_type or obj.controller != pid:
                        raise PuzzleError(f"label {raw['label']!r} is not in {seat}'s {zone}")


# ---------------------------------------------------------------------------
# Legal actions, matching and applying
# ---------------------------------------------------------------------------

def _ref(built: Built, oid: str | None) -> str | None:
    """An engine id, with each hero written as its seat (``@p1``, ``@p2``)."""
    for seat, pid in built.seats.items():
        if oid is not None and oid == built.game.state.players[pid].hero_id:
            return f"@{seat}"
    return oid


def _normalize(built: Built, action: dict) -> dict:
    payload = action.get("payload", {})
    kind = action["type"].removeprefix("HS_").lower()
    if kind == "attack":
        source, targets = payload.get("attacker_id"), [payload.get("target_id")]
    elif kind in ("play_card", "attune_card"):
        source, targets = payload.get("card_id"), list(payload.get("targets") or [])
    else:
        source, targets = None, [payload["target_id"]] if payload.get("target_id") else []
    choice = payload.get("choice")
    return {"kind": kind, "source": _ref(built, source), "targets": tuple(_ref(built, t) for t in targets),
            "modes": () if choice is None else (choice,), "placement": payload.get("slot"), "x": None,
            "attackers": frozenset(), "blocks": {}}


def legal_now(built: Built) -> list[dict]:
    """The engine's legal-action list for the deciding seat, normalized."""
    return [_normalize(built, a) for a in legal_hearthstone_actions(built.game, built.seat)]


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
        else:
            raise PuzzleError(f"unknown pattern key {key!r}")
        if not ok:
            return False
    return True


def apply_now(built: Built, action: dict) -> None:
    """Apply a listed action through the engine; raise if the seat's list does not hold it."""
    for raw in legal_hearthstone_actions(built.game, built.seat):
        if _normalize(built, raw) == action:
            ok, reason, _ = asyncio.run(apply_hearthstone_action(built.game, built.seat, raw))
            if not ok:
                raise PuzzleError(f"refused: {action}: {reason}")
            return
    raise PuzzleError(f"refused: {action} is not a legal action for the seat")


# ---------------------------------------------------------------------------
# What the deciding seat sees
# ---------------------------------------------------------------------------

def _minion_view(obj, state) -> dict:
    return {
        "name": obj.name,
        "attack": get_power(obj, state),
        "health": (get_toughness(obj, state) or 0) - obj.state.damage,
        "max_health": get_toughness(obj, state),
        "keywords": sorted(k for k in SHOWN_KEYWORDS
                           if has_ability(obj, k, state) or getattr(obj.state, k, False)),
        "sick": bool(obj.state.summoning_sickness),
        "attacks_this_turn": obj.state.attacks_this_turn,
        "frozen": bool(obj.state.frozen),
    }


def seat_view(built: Built) -> dict:
    """What the deciding seat sees, with no engine id: its own hand by name, the rest as counts."""
    state = built.game.state
    seat_of = {pid: seat for seat, pid in built.seats.items()}
    names = lambda key: [state.objects[o].name for o in state.zones[key].objects]  # noqa: E731

    def side(pid: str, own: bool) -> dict:
        player = state.players[pid]
        board = [state.objects[o] for o in state.zones["battlefield"].objects
                 if state.objects[o].controller == pid]
        view = {
            "hero": state.objects[player.hero_id].name,
            "hero_power": state.objects[player.hero_power_id].name,
            "life": player.life, "armor": player.armor,
            "mana": player.mana_crystals, "mana_available": player.mana_crystals_available,
            "hero_power_used": bool(player.hero_power_used),
            "weapon": [player.weapon_attack, player.weapon_durability],
            "minions": [_minion_view(o, state) for o in board if CardType.MINION in o.characteristics.types],
            "secrets": sum(CardType.SECRET in o.characteristics.types for o in board),
            "graveyard": names(f"graveyard_{pid}"),
            "library": len(state.zones[f"library_{pid}"].objects),
        }
        view["hand"] = names(f"hand_{pid}") if own else len(state.zones[f"hand_{pid}"].objects)
        return view

    other = next(pid for pid in built.seats.values() if pid != built.seat)
    return {"turn": state.turn_number, "active": seat_of[state.active_player], "seat": seat_of[built.seat],
            "you": side(built.seat, True), "opponent": side(other, False)}
