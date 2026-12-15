"""Build Pokémon puzzle positions from ``puzzles.yaml`` as real engine games.

The format is docs/draft-door/wave-2/PUZ-schema.md ("schema 1"); the Pokémon part
is docs/draft-door/wave-2/PUZ-pkm.md. ``p1`` and ``p2`` are the first and second
players added. ``turn`` is the game turn (``state.turn_number``, which the engine
keeps equal to ``pkm_turn_state.game_turn_count``) and ``active`` is the seat whose
turn it is, so the first player is ``active`` on an odd turn and the other seat on
an even one.

Per seat the setup takes ``deck`` (``fire`` or ``water``, the two decks the server
deals), ``active`` (one Pokémon), ``bench`` (up to 5), ``prizes`` or
``prizes_random``, ``hand``, ``hand_random``, ``library`` (top first),
``graveyard``, and the turn flags ``energy_attached``, ``supporter_played`` and
``retreated``. A Pokémon in play takes ``label``, ``energy`` (Energy cards from the
seat's deck, attached as ``PokemonEnergySystem.attach_energy`` leaves them),
``damage`` (damage counters), ``status``, ``evolved_from`` (the lower stages, Basic
first; a Basic alone under a Stage 2 is a Rare Candy evolution) and
``played_this_turn``. An evolved Pokémon is built as ``evolve_pokemon`` and Rare
Candy build one, with ``pokemon_stack.put_on_top``: the Basic is created in play
and each upper card in the hand, then put on top, so the Pokémon in play keeps the
Basic's object id and the lower cards stay beneath it (``cards_beneath``). Every
card of each seat's deck is in the game.

Neither seat is a bot seat, so every choice the engine asks of a seat is left
open. A play that may open a choice (an Item, a Supporter, an Ability, a
Stadium's use) is read by making it on a fork. A choice of several cards
(Ultra Ball's two discards, Super Rod) is answered with the card's own pick
(``pokemon_choices.default_answer``), as the Codex referee answers it, and the
play's ``targets`` stay empty for it. A choice that picks one option (Switch,
Potion, Boss's Orders, Nest Ball, Ultra Ball's search, the Rare Candy pair, a
Tool's holder) is a ``target`` choice: ``legal_now`` lists the play once per
option and ``apply_now`` answers the choice with that option. A knocked-out
Active leaves the Active Spot empty and opens the seat's promotion.
"""
from __future__ import annotations

import random
from collections import Counter
from itertools import pairwise
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, get_args

import yaml

from src.ai.core.fork import fork
from src.ai.core.port import DecisionKind
from src.cards.pokemon.sv_starter import SV_STARTER_CARDS, make_fire_deck, make_water_deck
from src.engine.game import Game
from src.engine.pokemon_choices import default_answer
from src.engine.pokemon_legal_actions import apply_pokemon_action, legal_pokemon_actions
from src.engine.pokemon_stack import cards_beneath, put_on_top
from src.engine.pokemon_status import ALL_CONDITIONS, ROTATION_CONDITIONS
from src.engine.pokemon_turn import PokemonPhase
from src.engine.turn_state import _get_rng
from src.engine.types import CardType, Event, EventType, ZoneType

PUZZLES = Path(__file__).with_name("puzzles.yaml")

SEATS = ("p1", "p2")
DECISIONS = get_args(DecisionKind)
# The PKM_* action types of legal_pokemon_actions, lowercased. ``promote`` is the
# pick of a new Active after a knockout, which the engine asks of the seat.
KINDS = ("play_basic", "evolve", "attach_energy", "play_item", "play_supporter", "play_stadium",
         "retreat", "use_ability", "use_stadium", "attack", "end_turn", "promote")
# The plays that may open a choice for the seat, read on a fork.
CHOOSING = ("play_item", "play_supporter", "use_ability", "use_stadium")
GAME_PATTERN_KEYS: tuple[str, ...] = ()
DECKS = {"fire": make_fire_deck, "water": make_water_deck}
PHASES = {"main": PokemonPhase.MAIN}

SETUP_KEYS = {"seed", "turn", "phase", "active", "players", "prelude"}
SEAT_KEYS = {"deck", "active", "bench", "prizes", "prizes_random", "hand", "hand_random", "library",
             "graveyard", "energy_attached", "supporter_played", "retreated"}
POKEMON_FIELDS = {"card", "label", "energy", "damage", "status", "evolved_from", "played_this_turn"}
CARD_FIELDS = {"card", "label"}
IN_PLAY = {"active": ZoneType.ACTIVE_SPOT, "bench": ZoneType.BENCH}
CARD_ZONES = {"hand": ZoneType.HAND, "graveyard": ZoneType.GRAVEYARD,
              "library": ZoneType.LIBRARY, "prizes": ZoneType.PRIZE_CARDS}
ZONE_KEYS = {ZoneType.ACTIVE_SPOT: "active_spot", ZoneType.BENCH: "bench", ZoneType.HAND: "hand",
             ZoneType.GRAVEYARD: "graveyard", ZoneType.LIBRARY: "library", ZoneType.PRIZE_CARDS: "prize_cards"}
FLAGS = {"energy_attached": "energy_attached_this_turn", "supporter_played": "supporter_played_this_turn",
         "retreated": "retreated_this_turn"}
BENCH_SIZE = 5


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

def _entry(raw: Any, zone: str, seat: str) -> dict:
    entry = {"card": raw} if isinstance(raw, str) else dict(raw)
    allowed = POKEMON_FIELDS if zone in IN_PLAY else CARD_FIELDS
    unknown = set(entry) - allowed
    if unknown or not isinstance(entry.get("card"), str):
        raise PuzzleError(f"{seat} {zone} entry {raw!r}: fields {sorted(unknown)} not allowed here")
    return entry


def _zone_key(zone_type: ZoneType, pid: str) -> str:
    return f"{ZONE_KEYS[zone_type]}_{pid}"


def _evolution_steps(chain: list, seat: str) -> list[int]:
    """How many stages each card above the Basic adds: 1 by evolving, 2 by Rare Candy."""
    if chain[0].evolution_stage != "Basic":
        raise PuzzleError(f"{seat}: {chain[0].name!r} is not a Basic, so it cannot start an evolution")
    steps = []
    for lower, upper in pairwise(chain):
        if upper.evolves_from == lower.name:
            steps.append(1)
            continue
        stage1 = SV_STARTER_CARDS.get(upper.evolves_from or "")
        if (upper.evolution_stage == "Stage 2" and lower.evolution_stage == "Basic"
                and stage1 is not None and stage1.evolves_from == lower.name):
            steps.append(2)  # Rare Candy: Basic straight to Stage 2
            continue
        raise PuzzleError(f"{seat}: {upper.name!r} does not evolve from {lower.name!r}")
    return steps


def _set_pokemon_fields(obj, entry: dict, seat: str) -> None:
    damage = int(entry.get("damage", 0))
    if damage < 0 or damage * 10 >= (obj.card_def.hp or 0):
        raise PuzzleError(f"{seat}: {obj.name!r} with {damage} damage counters is knocked out")
    status = set(entry.get("status") or [])
    if status - ALL_CONDITIONS or len(status & ROTATION_CONDITIONS) > 1:
        raise PuzzleError(f"{seat}: {obj.name!r} status {sorted(status)} is not a legal set")
    obj.state.damage_counters = damage
    obj.state.status_conditions = status
    obj.state.turns_in_play = 0 if entry.get("played_this_turn") else 1
    obj.state.evolved_this_turn = False
    obj.state.ability_used_this_turn = False


def _deal_seat(game, seat: str, pid: str, spec: dict, rng: random.Random,
               labels: dict[str, str], names: dict[str, list[str]]) -> tuple[dict[str, int], int]:
    """Steps 2-3 for one seat: its cards in their zones, then its deck rest (hand_random,
    prizes_random, then the library). Returns the zone counts the setup implies and the
    number of the seat's cards in the game (its whole deck)."""
    if set(spec) - SEAT_KEYS:
        raise PuzzleError(f"{seat}: keys {sorted(set(spec) - SEAT_KEYS)} unknown")
    if spec.get("deck") not in DECKS:
        raise PuzzleError(f"{seat}: deck {spec.get('deck')!r} is not one of {sorted(DECKS)}")
    deck = DECKS[spec["deck"]]()
    defs = {card_def.name: card_def for card_def in deck}
    left = Counter(card_def.name for card_def in deck)

    def take(name: str):
        if name not in defs:
            raise PuzzleError(f"{seat}'s {spec['deck']} deck holds no {name!r}")
        left[name] -= 1
        if left[name] < 0:
            raise PuzzleError(f"{seat} places more {name!r} than the {spec['deck']} deck holds")
        return defs[name]

    def create(card_def, zone_type: ZoneType):
        return game.create_object(card_def.name, pid, zone_type,
                                  characteristics=card_def.characteristics, card_def=card_def)

    def register(entry: dict, obj) -> None:
        names.setdefault(entry["card"], []).append(obj.id)
        if "label" in entry:
            if entry["label"] in labels or entry["label"] in ("@p1", "@p2"):
                raise PuzzleError(f"label {entry['label']!r} used twice")
            labels[entry["label"]] = obj.id

    in_play = {"active": [_entry(spec["active"], "active", seat)] if spec.get("active") else [],
               "bench": [_entry(raw, "bench", seat) for raw in spec.get("bench") or []]}
    if len(in_play["bench"]) > BENCH_SIZE:
        raise PuzzleError(f"{seat}: the Bench holds at most {BENCH_SIZE} Pokémon")
    for zone, entries in in_play.items():
        for entry in entries:
            chain = [take(name) for name in entry.get("evolved_from") or []] + [take(entry["card"])]
            if any(CardType.POKEMON not in c.characteristics.types for c in chain):
                raise PuzzleError(f"{seat}: {entry['card']!r} in play is not a Pokémon")
            steps = _evolution_steps(chain, seat)
            obj = create(chain[0], IN_PLAY[zone])
            for stage, step in zip(chain[1:], steps, strict=True):  # as evolve_pokemon / Rare Candy build it
                put_on_top(game.state, obj, create(stage, ZoneType.HAND), stages=step)
            _set_pokemon_fields(obj, entry, seat)
            for name in entry.get("energy") or []:
                energy = take(name)
                if CardType.ENERGY not in energy.characteristics.types:
                    raise PuzzleError(f"{seat}: {name!r} attached to {entry['card']!r} is not an Energy")
                card = create(energy, ZoneType.HAND)  # then moved as attach_energy moves it
                game.state.zones[f"hand_{pid}"].objects.remove(card.id)
                card.zone = ZoneType.BATTLEFIELD
                obj.state.attached_energy.append(card.id)
            register(entry, obj)

    zones = {zone: [_entry(raw, zone, seat) for raw in spec.get(zone) or []] for zone in CARD_ZONES}
    for zone, zone_type in CARD_ZONES.items():
        for entry in zones[zone]:
            register(entry, create(take(entry["card"]), zone_type))

    if ("prizes" in spec) == ("prizes_random" in spec):
        raise PuzzleError(f"{seat}: give exactly one of prizes and prizes_random")
    rest = []
    for card_def in deck:
        if left[card_def.name] > 0:
            left[card_def.name] -= 1
            rest.append(card_def)
    rng.shuffle(rest)
    dealt, prized = int(spec.get("hand_random", 0)), int(spec.get("prizes_random", 0))
    if dealt + prized > len(rest):
        raise PuzzleError(f"{seat}: hand_random and prizes_random take {dealt + prized} of {len(rest)} cards")
    for i, card_def in enumerate(rest):
        create(card_def, ZoneType.HAND if i < dealt else
               ZoneType.PRIZE_CARDS if i < dealt + prized else ZoneType.LIBRARY)
    prizes = len(zones["prizes"]) + prized
    if not 1 <= prizes <= 6:
        raise PuzzleError(f"{seat}: {prizes} Prize cards; a game in progress has 1 to 6")
    counts = {
        _zone_key(ZoneType.ACTIVE_SPOT, pid): len(in_play["active"]),
        _zone_key(ZoneType.BENCH, pid): len(in_play["bench"]),
        _zone_key(ZoneType.HAND, pid): len(zones["hand"]) + dealt,
        _zone_key(ZoneType.GRAVEYARD, pid): len(zones["graveyard"]),
        _zone_key(ZoneType.PRIZE_CARDS, pid): prizes,
        _zone_key(ZoneType.LIBRARY, pid): len(zones["library"]) + len(rest) - dealt - prized,
    }
    return counts, len(deck)


def build(position: dict) -> Built:
    setup = position["setup"]
    if set(setup) - SETUP_KEYS or "seed" not in setup:
        raise PuzzleError(f"setup keys {sorted(set(setup) - SETUP_KEYS)} unknown, or no seed")
    phase = PHASES.get(setup.get("phase", "main"))
    if phase is None:
        raise PuzzleError(f"phase {setup.get('phase')!r}: a seat acts only in {sorted(PHASES)}")
    seed = setup["seed"]
    players = setup["players"]
    if set(players) != set(SEATS):
        raise PuzzleError(f"players must be {SEATS}")

    # 1. The game as match.py makes it for the mode: two players, Pokémon fields set, no deck dealt.
    game = Game(mode="pokemon")
    seats = {}
    for seat in SEATS:
        player = game.add_player(seat)
        game.setup_pokemon_player(player, [])
        seats[seat] = player.id
    state = game.state

    # 2-3. Cards in their zones, then each seat's deck rest.
    labels: dict[str, str] = {}
    names: dict[str, list[str]] = {}
    expected: dict[str, int] = {}
    owned: dict[str, int] = {}
    rng = random.Random(seed)
    for seat in SEATS:
        counts, owned[seats[seat]] = _deal_seat(game, seat, seats[seat], players[seat], rng, labels, names)
        expected.update(counts)

    # 4. Prizes left, the turn flags, the turn and the turn manager's own state.
    turn, active = int(setup["turn"]), setup["active"]
    if turn < 1 or active not in SEATS:
        raise PuzzleError(f"turn {turn} and active {active!r}: need a turn from 1 and a seat")
    other = SEATS[1 - SEATS.index(active)]
    first, second = (active, other) if turn % 2 == 1 else (other, active)
    for seat in SEATS:
        player = state.players[seats[seat]]
        player.prizes_remaining = len(state.zones[f"prize_cards_{seats[seat]}"].objects)
        player.stadium_played_this_turn = False
        for key, attr in FLAGS.items():
            if players[seat].get(key) and seat != active:
                raise PuzzleError(f"{seat}: {key} is a flag of the seat whose turn it is")
            setattr(player, attr, bool(players[seat].get(key, False)))
    turns = game.turn_manager
    turns.set_turn_order([seats[first], seats[second]])
    turns.current_player_index = turns.turn_order.index(seats[active])
    pkm = turns.pkm_turn_state
    pkm.turn_number = pkm.game_turn_count = turn
    pkm.first_player_id = seats[first]
    pkm.active_player_id = seats[active]
    pkm.phase = phase
    state.turn_number = turns.turn_state.turn_number = turn
    state.active_player = state.priority_player = seats[active]

    # 5. The state RNG from the seed.
    state.rng_seed = seed
    state._rng = None
    _get_rng(state)

    built = Built(game=game, seats=seats, labels=labels, seat=seats[position["seat"]],
                  decision=position["decision"], names=names)
    _check_invariants(built, expected, owned, players)

    # 6. The prelude, each step checked legal first.
    for step in setup.get("prelude") or []:
        step = dict(step)
        actor = seats[step.pop("seat")]
        if actor != state.active_player:
            raise PuzzleError(f"prelude step {step}: only the seat whose turn it is acts")
        found = [a for a, _raw, _target in _listed(built, actor) if matches(a, step, built)]
        if len(found) != 1:
            raise PuzzleError(f"prelude step {step} matches {len(found)} legal actions, not 1")
        _apply(built, actor, found[0])
    if setup.get("prelude"):
        _check_invariants(built, None, owned, players)
    if built.decision == "main" and state.active_player != built.seat:
        raise PuzzleError("a main decision belongs to the seat whose turn it is")
    return built


def _check_invariants(built: Built, expected: dict | None, owned: dict, players: dict) -> None:
    """Every object in exactly one zone, or attached to or beneath one Pokémon in play;
    counts and labels as set up."""
    state = built.game.state
    where: dict[str, str] = {}
    for key, zone in state.zones.items():
        for oid in zone.objects:
            if oid in where:
                raise PuzzleError(f"{oid} is in {where[oid]} and {key}")
            if oid not in state.objects:
                raise PuzzleError(f"{key} holds {oid}, which is no object")
            where[oid] = key
            if state.objects[oid].zone != zone.type:
                raise PuzzleError(f"{state.objects[oid].name} sits in {key} but says {state.objects[oid].zone}")
    for oid, obj in state.objects.items():
        for eid in obj.state.attached_energy:
            energy = state.objects.get(eid)
            if energy is None or eid in where or energy.zone != ZoneType.BATTLEFIELD:
                raise PuzzleError(f"Energy {eid} on {obj.name} is not attached as attach_energy leaves it")
            if obj.zone not in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH):
                raise PuzzleError(f"{obj.name} holds Energy outside play")
            where[eid] = f"attached to {oid}"
        if obj.zone in (ZoneType.ACTIVE_SPOT, ZoneType.BENCH):
            for card in cards_beneath(state, obj):
                if card.id in where or card.zone != ZoneType.BATTLEFIELD:
                    raise PuzzleError(f"{card.name} beneath {obj.name} is not placed as put_on_top places it")
                where[card.id] = f"beneath {oid}"
    missing = set(state.objects) - set(where)
    if missing:
        raise PuzzleError(f"objects in no zone: {sorted(state.objects[o].name for o in missing)}")
    for seat, pid in built.seats.items():
        if len(state.zones[f"active_spot_{pid}"].objects) > 1 or \
                len(state.zones[f"bench_{pid}"].objects) > BENCH_SIZE:
            raise PuzzleError(f"{seat}: more Pokémon in play than the Active Spot and Bench hold")
        if expected is None:  # after the prelude: its moves (an evolution, a knockout) changed the counts
            continue
        mine = sum(obj.owner == pid for obj in state.objects.values())
        if mine != owned[pid]:
            raise PuzzleError(f"{seat}: {mine} cards in the game, its deck holds {owned[pid]}")
        for zone_type in ZONE_KEYS:
            key = _zone_key(zone_type, pid)
            count = len(state.zones[key].objects)
            if count != expected[key]:
                raise PuzzleError(f"{seat}: {key.rsplit('_', 1)[0]} holds {count}, the setup implies {expected[key]}")
        spec = players[seat]
        for zone, zone_type in {**IN_PLAY, **CARD_ZONES}.items():
            raws = [spec[zone]] if zone == "active" and spec.get(zone) else spec.get(zone) or []
            for raw in raws:
                if isinstance(raw, dict) and "label" in raw:
                    obj = state.objects[built.labels[raw["label"]]]
                    if obj.zone != zone_type or obj.controller != pid:
                        raise PuzzleError(f"label {raw['label']!r} is not in {seat}'s {zone}")


# ---------------------------------------------------------------------------
# Legal actions, matching and applying
# ---------------------------------------------------------------------------

def _action(kind: str, source: str | None = None, targets: tuple = (), modes: tuple = ()) -> dict:
    return {"kind": kind, "source": source, "targets": tuple(targets), "modes": tuple(modes),
            "placement": None, "x": None, "attackers": frozenset(), "blocks": {}}


def _active_id(game, pid: str) -> str | None:
    active = game.state.zones[f"active_spot_{pid}"].objects
    return active[0] if active else None


def _normalize(game, pid: str, raw: dict) -> dict:
    payload, kind = raw["payload"], raw["type"].removeprefix("PKM_").lower()
    if kind in ("play_basic", "play_item", "play_supporter", "play_stadium"):
        return _action(kind, payload["card_id"])
    if kind in ("evolve", "attach_energy"):
        return _action(kind, payload.get("card_id") or payload.get("energy_id"), (payload["target_id"],))
    if kind == "retreat":
        return _action(kind, _active_id(game, pid), (payload["bench_pokemon_id"],))
    if kind == "use_ability":
        return _action(kind, payload["pokemon_id"])
    if kind == "use_stadium":
        stadium = game.state.zones["stadium_zone"].objects
        return _action(kind, stadium[0] if stadium else None)
    if kind == "attack":
        return _action(kind, _active_id(game, pid), modes=(int(payload["attack_index"]),))
    if kind == "end_turn":
        return _action(kind)
    raise PuzzleError(f"unknown Pokémon action type {raw['type']!r}")


def _open_target_choice(game, pid: str):
    choice = game.state.pending_choice
    if choice is not None and choice.player == pid and choice.choice_type == "target":
        return choice
    return None


def _option_id(option: Any) -> Any:
    return option.get("id") if isinstance(option, dict) else option


def _answer_own_picks(game, pid: str) -> None:
    """Answer each choice of several cards the seat owes with the card's own pick."""
    while (choice := game.state.pending_choice) is not None and choice.player == pid \
            and choice.choice_type == "pkm_select":
        ok, reason, _events = game.submit_choice(choice.id, pid, default_answer(choice))
        if not ok:
            raise PuzzleError(f"the card's own pick {default_answer(choice)} was refused: {reason}")


def _listed(built: Built, pid: str) -> list[tuple[dict, dict, Any]]:
    """(normalized action, engine action, target) for each legal action of ``pid``.

    A play that may open a choice is made on a fork, a choice of several cards
    answered with the card's own pick; if a target choice is then open for the
    seat, the play is listed once per option.
    """
    game = built.game
    out = []
    for raw in legal_pokemon_actions(game, pid):
        action = _normalize(game, pid, raw)
        if action["kind"] in CHOOSING:
            trial = fork(game)
            _dispatch(trial, pid, raw)
            _answer_own_picks(trial, pid)
            choice = _open_target_choice(trial, pid)
            if choice is not None:
                for option in choice.options:
                    target = _option_id(option)
                    out.append(({**action, "targets": (target,)}, raw, target))
                continue
        out.append((action, raw, None))
    return out


def legal_now(built: Built) -> list[dict]:
    """What the deciding seat may do now, normalized.

    ``main``: the engine's legal list for the seat, a targeted Trainer once per
    target. ``choice``: a promotion, the options of the target choice the engine
    opens for a seat whose Active Spot a knockout emptied.
    """
    if built.decision == "main":
        return [action for action, _raw, _target in _listed(built, built.seat)]
    if built.decision == "choice":
        choice = _open_target_choice(built.game, built.seat)
        if choice is None or _active_id(built.game, built.seat) is not None:
            return []
        return [_action("promote", targets=(_option_id(option),)) for option in choice.options]
    raise PuzzleError(f"decision {built.decision!r} has no Pokémon form")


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


def _game_over(game) -> bool:
    return game.turn_manager.check_win_conditions() is not None or game.is_game_over()


def _end_turn(game, pid: str) -> None:
    """The Codex referee's end of turn: the checkup, knockouts, then TURN_END."""
    turns = game.turn_manager
    if not _game_over(game):
        turns.pkm_turn_state.phase = PokemonPhase.CHECKUP
        turns._run_checkup()
        turns._check_pokemon_knockouts()
    if not _game_over(game):
        game.emit(Event(type=EventType.TURN_END, payload={"player": pid, "turn_number": game.state.turn_number},
                        source="PKM_PUZZLE", controller=pid))
    game.state.priority_player = None


def _dispatch(game, pid: str, raw: dict) -> None:
    """Make one listed action with ``apply_pokemon_action``, ending the turn after
    End turn or an attack, as scripts/play/pokemon_codex_match.py's apply_action_id does."""
    ok, reason, _events = apply_pokemon_action(game, pid, raw["payload"])
    if not ok:
        raise PuzzleError(f"refused: {raw['payload']}: {reason}")
    if raw["type"] in ("PKM_END_TURN", "PKM_ATTACK"):
        _end_turn(game, pid)


def _apply(built: Built, pid: str, action: dict) -> None:
    for listed, raw, target in _listed(built, pid):
        if listed == action:
            _dispatch(built.game, pid, raw)
            _answer_own_picks(built.game, pid)
            if target is not None:
                choice = _open_target_choice(built.game, pid)
                ok, reason, _events = built.game.submit_choice(choice.id, pid, [target])
                if not ok:
                    raise PuzzleError(f"refused: {action}: {reason}")
                built.game.turn_manager._check_pokemon_knockouts()
            return
    raise PuzzleError(f"refused: {action} is not a legal action for the seat")


def apply_now(built: Built, action: dict) -> None:
    """Apply a listed action through the engine; raise if the seat's list does not hold it."""
    if built.decision == "choice":
        choice = _open_target_choice(built.game, built.seat)
        if choice is None or action not in legal_now(built):
            raise PuzzleError(f"refused: {action} is not an open choice of the seat")
        ok, reason, _events = built.game.submit_choice(choice.id, built.seat, list(action["targets"]))
        if not ok:
            raise PuzzleError(f"refused: {action}: {reason}")
        return
    _apply(built, built.seat, action)


# ---------------------------------------------------------------------------
# What the deciding seat sees
# ---------------------------------------------------------------------------

def _pokemon_view(obj, state) -> dict:
    return {
        "name": obj.name,
        "hp": obj.card_def.hp,
        "damage": obj.state.damage_counters,
        "energy": sorted(state.objects[e].name for e in obj.state.attached_energy),
        "status": sorted(obj.state.status_conditions),
        "tool": state.objects[obj.state.attached_tool].name if obj.state.attached_tool else None,
        "played_this_turn": obj.state.turns_in_play == 0,
    }


def seat_view(built: Built) -> dict:
    """What the deciding seat sees, with no engine id: its own hand by name, hidden zones as counts."""
    state = built.game.state
    seat_of = {pid: seat for seat, pid in built.seats.items()}
    names = lambda key: [state.objects[o].name for o in state.zones[key].objects]  # noqa: E731
    pokemon = lambda key: [_pokemon_view(state.objects[o], state) for o in state.zones[key].objects]  # noqa: E731

    def side(pid: str, own: bool) -> dict:
        player = state.players[pid]
        return {
            "active": pokemon(f"active_spot_{pid}"),
            "bench": pokemon(f"bench_{pid}"),
            "discard": names(f"graveyard_{pid}"),
            "prizes_left": player.prizes_remaining,
            "library": len(state.zones[f"library_{pid}"].objects),
            "hand": sorted(names(f"hand_{pid}")) if own else len(state.zones[f"hand_{pid}"].objects),
            "flags": {key: bool(getattr(player, attr)) for key, attr in FLAGS.items()},
        }

    other = next(pid for pid in built.seats.values() if pid != built.seat)
    pkm = built.game.turn_manager.pkm_turn_state
    return {"turn": state.turn_number, "phase": pkm.phase.name.lower(), "active": seat_of[state.active_player],
            "first": seat_of[pkm.first_player_id], "seat": seat_of[built.seat], "decision": built.decision,
            "stadium": names("stadium_zone"), "you": side(built.seat, True), "opponent": side(other, False)}
