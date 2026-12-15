"""One price for a Hearthstone card on every path (``src/engine/hearthstone_cost.py``).

A card is played on three paths: the human path (``hearthstone_play.play_card``,
which the person's turn calls), the legal list and ``apply_hearthstone_action``,
and the legacy bot (``HearthstoneAIAdapter._get_mana_cost`` and
``_execute_card_play``). Each prices it with ``effective_cost`` and spends the
modifiers that priced it.

Regression tests (each failed at 7851c1f6f): the human path added every
modifier with the wrong sign to every card type and spent none; the legal list
and the bot spent Preparation's discount on Preparation itself; the Throne and
Void Matrix wrote string card types that only the human path read; Void Matrix
leaked after a return to the hand and doubled on a replay; Void Anchor, Mana
Wraith and Pint-Sized Summoner changed costs from the hand or the library.
"""
import ast
import asyncio
import copy
from pathlib import Path

import pytest

from src.ai.hearthstone_adapter import HearthstoneAIAdapter
from src.cards.hearthstone import classic, mage, riftclash, rogue, stormrift
from src.cards.hearthstone.hero_powers import HERO_POWERS
from src.cards.hearthstone.heroes import HEROES
from src.engine.game import Game, make_minion, make_spell
from src.engine.hearthstone_cost import (
    cost_aura,
    effective_cost,
    pricing_modifiers,
    printed_cost,
    spend_modifiers,
)
from src.engine.hearthstone_legal_actions import apply_hearthstone_action, legal_hearthstone_actions
from src.engine.hearthstone_play import play_card
from src.engine.hearthstone_targets import legal_targets, spec_of
from src.engine.types import (
    CardType, Event, EventType, Interceptor, InterceptorAction, InterceptorPriority, InterceptorResult, ZoneType,
    new_id,
)
from tests.time_bounds import Meter

PATHS = ("human", "legal", "bot")
BOT = HearthstoneAIAdapter(difficulty="hard")
YETI, FIREBALL = classic.CHILLWIND_YETI, classic.FIREBALL


# --- Games ------------------------------------------------------------------

def _game(heroes=HEROES, powers=HERO_POWERS, classes=("Mage", "Warrior"), install=None):
    game = Game(mode="hearthstone")
    game.state.rng_seed = 0
    a, b = game.add_player("A"), game.add_player("B")
    game.setup_hearthstone_player(a, heroes[classes[0]], powers[classes[0]])
    game.setup_hearthstone_player(b, heroes[classes[1]], powers[classes[1]])
    if install is not None:
        install(game)
    game.turn_manager.set_turn_order([a.id, b.id])
    _activate(game, a)
    return game, a, b


def _activate(game, player):
    game.state.active_player = player.id
    game.turn_manager.hs_turn_state.active_player_id = player.id


def _make(game, card_def, owner_id, zone):
    return game.create_object(
        name=card_def.name, owner_id=owner_id, zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def,
    )


def _move(game, obj, to_zone_type):
    game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": obj.id, "from_zone_type": obj.zone, "to_zone_type": to_zone_type,
    }))
    assert obj.zone == to_zone_type


def _destroy(game, obj):
    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": obj.id}))
    assert obj.zone == ZoneType.GRAVEYARD


def _turn_start(game, player):
    _activate(game, player)
    game.emit(Event(type=EventType.TURN_START, payload={"player": player.id}))


def _end_turn(game, player):
    _activate(game, player)
    asyncio.run(game.turn_manager._run_end_phase())


def _set_mana(player, mana):
    player.mana_crystals = player.mana_crystals_available = mana


def _take_out_of_hand(game, card):
    game.state.zones[f"hand_{card.owner}"].objects.remove(card.id)


# --- The three paths ----------------------------------------------------------

def _offer(game, card, player):
    """The listed play of ``card``, aimed at the enemy hero when it may be."""
    enemy = next(p for pid, p in game.state.players.items() if pid != player.id)
    offered = [a for a in legal_hearthstone_actions(game, player.id)
               if a["type"] == "HS_PLAY_CARD" and a["payload"]["card_id"] == card.id]
    return next((a for a in offered if a["payload"]["targets"] == [enemy.hero_id]), offered[0] if offered else None)


def _human_plays(game, card, player, mana) -> bool:
    """What the person's turn calls; a card that names a target is aimed at the enemy hero
    when it may be, and a Choose One card takes its first option."""
    _set_mana(player, mana)
    enemy = next(p for pid, p in game.state.players.items() if pid != player.id)
    spec = spec_of(card)
    choice = 0 if spec and spec.options else None
    legal = legal_targets(game.state, player.id, card, choice)
    targets = [enemy.hero_id if enemy.hero_id in legal else legal[0]] if legal else []
    play_card(game, player.id, card.id, targets, choice)
    return card.zone != ZoneType.HAND


def _play(path, game, card_def, player, card=None):
    """The least mana with which ``path`` plays a fresh copy of ``card_def`` (or
    ``card``, already in the hand) for ``player``. It is played with exactly
    that mana: it leaves the hand and all of the mana is spent."""
    _activate(game, player)
    card = card or _make(game, card_def, player.id, ZoneType.HAND)
    if path == "human":
        mana = 0
        while not _human_plays(game, card, player, mana):
            assert player.mana_crystals_available == mana, "a refused card spent mana"
            assert mana < 12, f"the human path refused {card_def.name} with 12 mana"
            mana += 1
    elif path == "legal":
        for mana in range(13):
            _set_mana(player, mana)
            action = _offer(game, card, player)
            if action:
                break
        else:
            raise AssertionError(f"the legal list never offered {card_def.name}")
        asyncio.run(apply_hearthstone_action(game, player.id, action))
    else:
        mana = BOT._get_mana_cost(card, game.state, player.id)
        _set_mana(player, mana)
        asyncio.run(BOT._execute_card_play({"card_id": card.id, "card": card}, game.state, game))
    assert card.zone != ZoneType.HAND, f"{path} did not play {card_def.name}"
    assert player.mana_crystals_available == 0, f"{path} spent {mana - player.mana_crystals_available} of {mana}"
    return mana


def _play_on_battlefield(path, game, card_def, player):
    """Play a card through ``path`` and return its object on the battlefield."""
    before = set(game.state.zones["battlefield"].objects)
    _play(path, game, card_def, player)
    (obj_id,) = [oid for oid in game.state.zones["battlefield"].objects
                 if oid not in before and game.state.objects[oid].name == card_def.name]
    return game.state.objects[obj_id]


# --- The module ----------------------------------------------------------------

def _minion(cost, name="Test Minion"):
    return make_minion(name=name, attack=1, health=1, mana_cost=f"{{{cost}}}")


def test_printed_cost_sums_the_numbers_in_braces():
    game, a, _ = _game()
    assert printed_cost(_make(game, YETI, a.id, ZoneType.HAND)) == 4
    assert printed_cost(_make(game, make_spell(name="Free", mana_cost=""), a.id, ZoneType.HAND)) == 0
    assert printed_cost(_make(game, make_spell(name="Odd", mana_cost="{2}{1}"), a.id, ZoneType.HAND)) == 3


def test_a_floor_limits_only_how_far_the_discounts_go():
    game, a, _ = _game()
    a.cost_modifiers.append({"card_type": CardType.MINION, "amount": 2, "floor": 1})  # Summoning Portal
    assert [effective_cost(_make(game, _minion(n), a.id, ZoneType.HAND), a.id, game.state)
            for n in (0, 1, 2, 3, 5)] == [0, 1, 1, 1, 3]
    a.cost_modifiers.append({"card_type": CardType.MINION, "amount": -3})  # Venture Co. Mercenary
    assert effective_cost(_make(game, _minion(4), a.id, ZoneType.HAND), a.id, game.state) == 5
    assert effective_cost(_make(game, FIREBALL, a.id, ZoneType.HAND), a.id, game.state) == 4


def test_effective_cost_starts_from_a_dynamic_cost_and_never_goes_below_zero():
    game, a, _ = _game()
    giant = _make(game, classic.MOUNTAIN_GIANT, a.id, ZoneType.HAND)
    for _ in range(4):
        _make(game, YETI, a.id, ZoneType.HAND)
    assert effective_cost(giant, a.id, game.state) == 12 - 4
    a.cost_modifiers.append({"card_type": CardType.MINION, "amount": 1})
    assert effective_cost(giant, a.id, game.state) == 12 - 4 - 1
    a.cost_modifiers.append({"card_type": CardType.MINION, "amount": 99})
    assert effective_cost(giant, a.id, game.state) == 0


def test_only_modifiers_of_the_cards_types_and_its_players_price_it():
    game, a, b = _game()
    fireball = _make(game, FIREBALL, a.id, ZoneType.HAND)
    spell = {"card_type": CardType.SPELL, "amount": 1}
    a.cost_modifiers += [spell, {"card_type": CardType.MINION, "amount": 1}, {"card_type": "spell", "amount": 3}]
    b.cost_modifiers.append({"card_type": CardType.SPELL, "amount": 2})
    assert pricing_modifiers(fireball, a.id, game.state) == [spell]
    assert effective_cost(fireball, a.id, game.state) == 3


def test_spending_spends_only_the_modifiers_that_priced_the_card():
    game, a, _ = _game()
    once = {"card_type": CardType.SPELL, "amount": 3, "uses_remaining": 1}
    twice = {"card_type": CardType.SPELL, "amount": 1, "uses_remaining": 2}
    always = {"card_type": CardType.SPELL, "amount": 1}
    minion_once = {"card_type": CardType.MINION, "amount": 1, "uses_remaining": 1}
    a.cost_modifiers += [once, twice, always, minion_once]
    priced = pricing_modifiers(_make(game, FIREBALL, a.id, ZoneType.HAND), a.id, game.state)
    written_by_the_card = {"card_type": CardType.SPELL, "amount": 3, "uses_remaining": 1}
    a.cost_modifiers.append(written_by_the_card)

    spend_modifiers(a, priced)

    assert a.cost_modifiers == [twice, always, minion_once, written_by_the_card]
    assert twice["uses_remaining"] == 1 and written_by_the_card["uses_remaining"] == 1


@pytest.mark.parametrize("seats, a_mods, b_mods", [("you", 1, 0), ("enemies", 0, 1), ("all", 1, 1)])
def test_a_cost_aura_writes_once_for_each_named_seat_while_on_the_battlefield(seats, a_mods, b_mods):
    game, a, b = _game()
    source = _make(game, _minion(2, "Aura"), a.id, ZoneType.HAND)
    for interceptor in cost_aura(source, CardType.MINION, 1, seats=seats, state=game.state):
        game.register_interceptor(interceptor, source)
    assert a.cost_modifiers == b.cost_modifiers == []

    _move(game, source, ZoneType.BATTLEFIELD)
    _move(game, source, ZoneType.BATTLEFIELD)
    assert (len(a.cost_modifiers), len(b.cost_modifiers)) == (a_mods, b_mods)
    assert all(m["card_type"] is CardType.MINION and m["amount"] == 1
               for m in a.cost_modifiers + b.cost_modifiers)

    _move(game, source, ZoneType.HAND)
    assert a.cost_modifiers == b.cost_modifiers == []


def test_a_first_each_turn_aura_writes_at_each_named_seats_turn_start():
    game, a, b = _game()
    source = _make(game, _minion(2, "Aura"), a.id, ZoneType.BATTLEFIELD)
    for interceptor in cost_aura(source, CardType.SPELL, 2, seats="all", state=game.state,
                                 first_each_turn=True):
        game.register_interceptor(interceptor, source)
    assert a.cost_modifiers == b.cost_modifiers == []

    _turn_start(game, a)
    assert [(m["amount"], m["uses_remaining"], m["duration"]) for m in a.cost_modifiers] == [(2, 1, "this_turn")]
    assert b.cost_modifiers == []
    _turn_start(game, a)
    assert len(a.cost_modifiers) == 1
    _turn_start(game, b)
    assert len(b.cost_modifiers) == 1

    _destroy(game, source)
    assert a.cost_modifiers == b.cost_modifiers == []


# --- Regression tests ------------------------------------------------------------

@pytest.mark.parametrize("path", PATHS)
def test_preparation_makes_the_next_spell_cost_3_less_on_every_path(path):
    game, a, _ = _game(classes=("Rogue", "Warrior"))
    assert _play(path, game, rogue.PREPARATION, a) == 0

    assert _play(path, game, YETI, a) == 4
    assert _play(path, game, FIREBALL, a) == 1
    assert _play(path, game, FIREBALL, a) == 4


@pytest.mark.parametrize("path", PATHS)
def test_the_throne_discounts_each_turns_first_spell_only(path):
    game, a, b = _game()
    _make(game, riftclash.RIFTCLASH_THRONE, a.id, ZoneType.BATTLEFIELD)
    _turn_start(game, a)

    assert _play(path, game, YETI, a) == 4
    assert _play(path, game, FIREBALL, a) == 2
    assert _play(path, game, FIREBALL, a) == 4
    assert _play(path, game, YETI, a) == 4

    _end_turn(game, a)
    _turn_start(game, b)
    assert _play(path, game, YETI, b) == 4
    assert _play(path, game, FIREBALL, b) == 2
    assert _play(path, game, FIREBALL, b) == 4


@pytest.mark.parametrize("path", PATHS)
def test_void_matrix_discounts_its_owners_spells_while_in_play(path):
    game, a, b = _game()
    matrix = _play_on_battlefield(path, game, riftclash.VOID_MATRIX, a)

    assert _play(path, game, FIREBALL, a) == 3
    assert _play(path, game, YETI, a) == 4
    assert _play(path, game, FIREBALL, b) == 4

    _move(game, matrix, ZoneType.HAND)
    assert _play(path, game, FIREBALL, a) == 4

    assert _play(path, game, riftclash.VOID_MATRIX, a, card=matrix) == 5
    assert matrix.zone == ZoneType.BATTLEFIELD
    assert _play(path, game, FIREBALL, a) == 3

    _destroy(game, matrix)
    assert _play(path, game, FIREBALL, a) == 4


@pytest.mark.parametrize("card_def", [stormrift.VOID_ANCHOR, classic.MANA_WRAITH, classic.PINT_SIZED_SUMMONER],
                         ids=lambda c: c.name)
@pytest.mark.parametrize("zone", [ZoneType.HAND, ZoneType.LIBRARY], ids=lambda z: z.name.lower())
@pytest.mark.parametrize("owner", ["A", "B"])
def test_a_cost_aura_in_a_hand_or_library_changes_no_cost(card_def, zone, owner):
    for path in PATHS:
        game, a, b = _game()
        _make(game, card_def, (a if owner == "A" else b).id, zone)
        _turn_start(game, a)
        _turn_start(game, b)
        assert a.cost_modifiers == b.cost_modifiers == []
        assert _play(path, game, YETI, a) == 4, path
        assert _play(path, game, YETI, b) == 4, path


@pytest.mark.parametrize("path", PATHS)
def test_cost_auras_on_the_battlefield(path):
    # Void Anchor: enemy minions cost (1) more.
    game, a, b = _game()
    anchor = _make(game, stormrift.VOID_ANCHOR, a.id, ZoneType.BATTLEFIELD)
    assert _play(path, game, YETI, b) == 5
    assert _play(path, game, YETI, a) == 4
    assert _play(path, game, FIREBALL, b) == 4
    _move(game, anchor, ZoneType.HAND)
    assert _play(path, game, YETI, b) == 4
    _move(game, anchor, ZoneType.BATTLEFIELD)
    assert _play(path, game, YETI, b) == 5
    _destroy(game, anchor)
    assert _play(path, game, YETI, b) == 4

    # Mana Wraith: ALL minions cost (1) more.
    game, a, b = _game()
    wraith = _make(game, classic.MANA_WRAITH, b.id, ZoneType.BATTLEFIELD)
    assert _play(path, game, YETI, a) == 5
    assert _play(path, game, YETI, b) == 5
    assert _play(path, game, FIREBALL, a) == 4
    _move(game, wraith, ZoneType.HAND)
    assert _play(path, game, YETI, a) == 4
    _move(game, wraith, ZoneType.BATTLEFIELD)
    assert _play(path, game, YETI, a) == 5
    _destroy(game, wraith)
    assert _play(path, game, YETI, a) == 4
    assert _play(path, game, YETI, b) == 4

    # Pint-Sized Summoner: the first minion you play each turn costs (1) less.
    game, a, b = _game()
    summoner = _make(game, classic.PINT_SIZED_SUMMONER, a.id, ZoneType.BATTLEFIELD)
    _turn_start(game, a)
    assert _play(path, game, FIREBALL, a) == 4
    assert _play(path, game, YETI, a) == 3
    assert _play(path, game, YETI, a) == 4
    _end_turn(game, a)
    _turn_start(game, b)
    assert _play(path, game, YETI, b) == 4
    _end_turn(game, b)
    _turn_start(game, a)
    assert _play(path, game, YETI, a) == 3
    _end_turn(game, a)
    _turn_start(game, a)
    _move(game, summoner, ZoneType.HAND)
    assert _play(path, game, YETI, a) == 4
    _move(game, summoner, ZoneType.BATTLEFIELD)
    _turn_start(game, a)
    _destroy(game, summoner)
    assert _play(path, game, YETI, a) == 4


def test_a_human_mage_with_an_apprentice_in_play_casts_mana_wyrm_with_one_mana():
    game, mage_player, _ = _game()
    apprentice = _play_on_battlefield("human", game, mage.SORCERERS_APPRENTICE, mage_player)
    assert apprentice.zone == ZoneType.BATTLEFIELD

    assert _play("human", game, mage.MANA_WYRM, mage_player) == 1
    assert _play("human", game, FIREBALL, mage_player) == 3


# --- One convention for every writer ---------------------------------------------

_HS_CARDS = Path(__file__).resolve().parent.parent / "src" / "cards" / "hearthstone"
_AURA_CALLS = {"make_cost_reduction_aura": "card_type_filter", "add_one_shot_cost_reduction": "card_type_filter",
               "cost_aura": "card_type"}


def _is_card_type(node) -> bool:
    return (isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name)
            and node.value.id == "CardType" and node.attr in CardType.__members__)


def _is_cost_modifiers(node) -> bool:
    return isinstance(node, ast.Attribute) and node.attr == "cost_modifiers"


def _written_dicts(tree):
    """Each dict literal appended to, inserted in, extended into or assigned into
    a ``cost_modifiers`` list, with a dict bound to a name followed to its literal."""
    bound = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.Dict):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    bound.setdefault(target.id, []).append(node.value)

    def dicts(value):
        if isinstance(value, ast.Dict):
            return [value]
        if isinstance(value, ast.Name):
            return bound.get(value.id, [])
        if isinstance(value, (ast.List, ast.Tuple)):
            return [d for elt in value.elts for d in dicts(elt)]
        return []

    for node in ast.walk(tree):
        if (isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute)
                and _is_cost_modifiers(node.func.value) and node.args):
            if node.func.attr in ("append", "extend"):
                yield from dicts(node.args[0])
            elif node.func.attr == "insert" and len(node.args) == 2:
                yield from dicts(node.args[1])
        elif isinstance(node, ast.Assign) and any(_is_cost_modifiers(t) for t in node.targets):
            yield from dicts(node.value)
        elif isinstance(node, ast.AugAssign) and _is_cost_modifiers(node.target):
            yield from dicts(node.value)


def test_every_cost_modifier_writer_uses_the_one_convention():
    wrong = []
    writers = 0
    for path in sorted(_HS_CARDS.glob("*.py")):
        tree = ast.parse(path.read_text(), filename=str(path))
        for literal in _written_dicts(tree):
            writers += 1
            fields = {k.value: v for k, v in zip(literal.keys, literal.values) if isinstance(k, ast.Constant)}
            if not _is_card_type(fields.get("card_type")):
                wrong.append(f"{path.name}:{literal.lineno} card_type {ast.unparse(fields.get('card_type', literal))}")
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and getattr(node.func, "id", getattr(node.func, "attr", None)) in _AURA_CALLS:
                writers += 1
                name = getattr(node.func, "id", getattr(node.func, "attr", None))
                kw = {k.arg: k.value for k in node.keywords}
                card_type = node.args[1] if len(node.args) > 1 else kw.get(_AURA_CALLS[name])
                if not _is_card_type(card_type):
                    shown = ast.unparse(card_type) if card_type else None
                    wrong.append(f"{path.name}:{node.lineno} {name} type {shown}")
    assert writers >= 10
    assert wrong == []


# --- The three paths agree on every served card ---------------------------------------

def _served_decks():
    from src.cards.hearthstone import frierenrift
    from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
    variants = [
        (HEARTHSTONE_DECKS, HEROES, HERO_POWERS, None),
        (riftclash.RIFTCLASH_DECKS, riftclash.RIFTCLASH_HEROES, riftclash.RIFTCLASH_HERO_POWERS,
         riftclash.install_riftclash_modifiers),
        (stormrift.STORMRIFT_DECKS, stormrift.STORMRIFT_HEROES, stormrift.STORMRIFT_HERO_POWERS,
         stormrift.install_stormrift_modifiers),
        (frierenrift.FRIERENRIFT_DECKS, frierenrift.FRIERENRIFT_HEROES, frierenrift.FRIERENRIFT_HERO_POWERS,
         frierenrift.install_frierenrift_modifiers),
    ]
    for decks, heroes, powers, install in variants:
        for name, deck in decks.items():
            enemy = next(other for other in decks if other != name)
            yield name, deck, dict(heroes=heroes, powers=powers, classes=(name, enemy), install=install)


def _human_cast(game, card_def, player):
    card = _make(game, card_def, player.id, ZoneType.HAND)
    assert _human_plays(game, card, player, 10)


def _enters(game, card_def, player):
    _move(game, _make(game, card_def, player.id, ZoneType.HAND), ZoneType.BATTLEFIELD)


STATES = {
    "no modifier": lambda game, a, b: None,
    "Sorcerer's Apprentice": lambda game, a, b: _enters(game, mage.SORCERERS_APPRENTICE, a),
    "after Preparation": lambda game, a, b: _human_cast(game, rogue.PREPARATION, a),
    "the Throne at a turn start": lambda game, a, b: (
        _enters(game, riftclash.RIFTCLASH_THRONE, a), _turn_start(game, a)),
    "Void Matrix": lambda game, a, b: _enters(game, riftclash.VOID_MATRIX, a),
    "an enemy Void Anchor": lambda game, a, b: _enters(game, stormrift.VOID_ANCHOR, b),
    "an enemy Mana Wraith": lambda game, a, b: _enters(game, classic.MANA_WRAITH, b),
    "Pint-Sized Summoner at a turn start": lambda game, a, b: (
        _enters(game, classic.PINT_SIZED_SUMMONER, a), _turn_start(game, a)),
}


def _state_game(setup, state_name):
    game, a, b = _game(**setup)
    _make(game, YETI, a.id, ZoneType.BATTLEFIELD)
    _make(game, YETI, b.id, ZoneType.BATTLEFIELD)
    STATES[state_name](game, a, b)
    _activate(game, a)
    return game, a, b


def _mana_as_it_enters(game, card, player) -> list[int]:
    """Record the player's mana when the card's first zone change arrives, after
    the payment and before a battlecry (Aurelia's sets the mana to 10)."""
    seen: list[int] = []

    def entering(event, s):
        return event.type == EventType.ZONE_CHANGE and event.payload.get("object_id") == card.id and not seen

    def record(event, s):
        seen.append(player.mana_crystals_available)
        return InterceptorResult(action=InterceptorAction.PASS)

    game.register_interceptor(Interceptor(
        id=new_id(), source=card.id, controller=player.id, priority=InterceptorPriority.TRANSFORM,
        filter=entering, handler=record, duration="forever"))
    return seen


def _check_card(game, a, card_def, counts) -> bool:
    """Check one card's three prices; return whether the game changed."""
    card = _make(game, card_def, a.id, ZoneType.HAND)
    cost = effective_cost(card, a.id, game.state)
    where = f"{card_def.name}: effective_cost {cost}"
    assert BOT._get_mana_cost(card, game.state, a.id) == cost, where

    _set_mana(a, 10)
    if _offer(game, card, a):
        _set_mana(a, cost)
        assert _offer(game, card, a), f"{where}, not offered with {cost}"
        if cost > 0:
            _set_mana(a, cost - 1)
            assert not _offer(game, card, a), f"{where}, offered with {cost - 1}"
    else:
        counts["not offered"] += 1

    types = card_def.characteristics.types
    if CardType.SECRET not in types and cost > 0:
        assert not _human_plays(game, card, a, cost - 1), f"{where}, the human played it with {cost - 1}"
        assert a.mana_crystals_available == cost - 1, f"{where}, a refusal spent mana"
    if types & {CardType.MINION, CardType.WEAPON}:
        mana_left = _mana_as_it_enters(game, card, a)
        assert _human_plays(game, card, a, cost), f"{where}, the human could not play it with {cost}"
        assert mana_left == [0], f"{where}, the human spent {cost - mana_left[0]}"
        counts["human plays"] += 1
        return True
    _take_out_of_hand(game, card)
    return False


def test_the_three_paths_agree_on_every_served_card():
    """Within 30 s on the reference machine, read through ``tests.time_bounds``."""
    meter = Meter()
    counts = {"decks": 0, "cards": 0, "checks": 0, "not offered": 0, "human plays": 0}
    for _name, deck, setup in _served_decks():
        counts["decks"] += 1
        distinct = list({card_def.name: card_def for card_def in deck}.values())
        counts["cards"] += len(distinct)
        for state_name in STATES:
            with meter.part():
                game, a, _ = _state_game(setup, state_name)
                for card_def in distinct:
                    counts["checks"] += 1
                    if _check_card(game, a, card_def, counts):
                        game, a, _ = _state_game(setup, state_name)
    print(f"\n{counts} over {len(STATES)} states in {meter.cpu_ms / 1000:.1f} s of CPU here, "
          f"{meter.reference_ms / 1000:.1f} s on the reference machine")
    assert counts["decks"] == 15
    assert meter.reference_ms < 30_000, (meter.cpu_ms, meter.reference_ms)
