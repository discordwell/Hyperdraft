"""Two- and three-coloured cards of the eight decks, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import MTG, Table
from src.engine.queries import get_power, get_toughness
from src.engine.stack import TriggeredStackItem
from src.engine.types import Event, EventType, ZoneType
from src.wiki.testing import card_test, covers, play

GROUND = "Bear Cub"


def _burn(t, module_name, lands, *targets, **cast):
    spell = t.card(module_name, ZoneType.HAND)
    t.lands(lands, 6)
    t.cast(spell, *targets, **cast)
    return spell


def _lies_against_a_bear(t, forests: int):
    """The opponent casts Bear Cub with ``forests`` Forests; you cast No More Lies at it."""
    _opponents_turn(t)
    bear = t.card("Bear Cub", ZoneType.HAND, owner=t.opp)
    t.lands("Forest", forests, owner=t.opp)
    t.cast(bear, player=t.opp)
    t.lands("Plains", 1)
    t.lands("Island", 1)
    t.cast(t.card("No More Lies", ZoneType.HAND), [bear.id])
    return bear


def _opponents_turn(t):
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id


def _jeskai_lands(t, n_each=3):
    for name in ("Island", "Mountain", "Plains"):
        t.lands(name, n_each)


@card_test(MTG, "Abandon Attachments", text_sha="1b182ab4d6ea79ea08b7bbd67edecc1c34e7b8fe6ddcfe517f21407493504279")
@covers("You may discard a card.", "If you do, draw two cards.")
def test_abandon_attachments_trades_a_discard_for_two_cards():
    t = Table()
    for _ in range(3):
        t.card("Island", ZoneType.LIBRARY)
    spare = t.card("Mountain", ZoneType.HAND)
    _burn(t, "Abandon Attachments", "Island")
    with play(t.game):
        t.resolve(answers=[[spare.id]])
    assert spare.zone == ZoneType.GRAVEYARD
    assert [c.name for c in t.hand()] == ["Island", "Island"]

    t = Table()
    t.card("Island", ZoneType.LIBRARY)
    kept = t.card("Mountain", ZoneType.HAND)
    _burn(t, "Abandon Attachments", "Island")
    t.resolve(answers=[["none"]])
    assert t.hand() == [kept] and len(t.library()) == 1


def test_jeskai_revelation_returns_a_spell_from_a_stack_with_a_triggered_ability_on_it():
    from src.cards.mtg.shared import return_to_owners_hand

    t = Table()
    bear = t.card(GROUND)
    waiting = TriggeredStackItem(id="", controller=t.you.id, source_id=bear.id, source_card_name="Bear Cub",
                                 trigger_event=Event(type=EventType.TURN_START), effect_fn=lambda event, state: [])
    t.lands("Mountain", 1, owner=t.opp)
    shock = t.card("Shock", ZoneType.HAND, owner=t.opp)
    t.game.stack.push(waiting)
    t.cast(shock, [t.you.id], player=t.opp)
    for event in return_to_owners_hand(shock.id, t.state, "x"):
        t.game.emit(event)
    assert shock.zone == ZoneType.HAND and t.game.stack.items == [waiting]


@card_test(MTG, "Lightning Helix", text_sha="47dd3b2148b209d3259999b82e16ed9ecc67ea0e39b5cc6dea61087e8b602a4c")
@covers("Lightning Helix deals 3 damage to any target and you gain 3 life.")
def test_lightning_helix_hits_the_target_it_was_cast_at_and_asks_no_other():
    """Its target is chosen as it is cast; it resolves with no choice asked
    (the kit fails on an unexpected one), at a creature and at a player."""
    t = Table()
    theirs, mine = t.card("Bear Cub", owner=t.opp), t.card("Bear Cub")
    t.lands("Mountain", 1)
    t.lands("Plains", 1)
    t.cast(t.card("Lightning Helix", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.resolve()
    assert (theirs.zone, mine.zone) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)
    assert (t.life(), t.life(t.opp)) == (23, 20)

    t = Table()
    t.card("Bear Cub", owner=t.opp)
    t.lands("Mountain", 1)
    t.lands("Plains", 1)
    t.cast(t.card("Lightning Helix", ZoneType.HAND), [t.opp.id])
    with play(t.game):
        t.resolve()
    assert (t.life(), t.life(t.opp)) == (23, 17)


@card_test(MTG, "No More Lies", text_sha="2cdbeaf4ce882a9b6a5b8c970bccd08a6e7682bf2d48d78d0e6a58586e00f162")
@covers("Counter target spell unless its controller pays {3}.",
        "If that spell is countered this way, exile it instead of putting it into its owner's graveyard.")
def test_no_more_lies_counters_its_target_unless_paid_and_exiles_it():
    # The bear's controller cannot pay {3}: it is countered and exiled, and no target is asked again.
    t = Table()
    bear = _lies_against_a_bear(t, forests=2)
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.EXILE

    # They can pay and decline: countered and exiled.
    t = Table()
    bear = _lies_against_a_bear(t, forests=5)
    asked = []
    with play(t.game):
        t.resolve(answers=[lambda c: asked.append((c.player, [o["id"] for o in c.options])) or ["decline"]])
    assert asked == [(t.opp.id, ["pay", "decline"])]
    assert bear.zone == ZoneType.EXILE

    # They pay: the bear resolves.
    t = Table()
    bear = _lies_against_a_bear(t, forests=5)
    t.resolve(answers=[["pay"]])
    assert bear.zone == ZoneType.BATTLEFIELD
    assert sum(land.state.tapped for land in t.battlefield(t.opp) if land.name == "Forest") == 5


def test_no_more_lies_at_a_spell_that_cant_be_countered_leaves_it_to_its_graveyard():
    """Regression (the wave-6 closing; MTG-21's verifier): with Hexing Squelcher on the opponent's battlefield
    their Shock can't be countered, so No More Lies does nothing to it, and the Shock resolves into its owner's
    graveyard, not into exile."""
    t = Table()
    _opponents_turn(t)
    t.card("Hexing Squelcher", owner=t.opp)
    shock = t.card("Shock", ZoneType.HAND, owner=t.opp)
    t.lands("Mountain", 1, owner=t.opp)
    t.cast(shock, [t.you.id], player=t.opp)
    t.lands("Plains", 1)
    t.lands("Island", 1)
    t.cast(t.card("No More Lies", ZoneType.HAND), [shock.id])
    t.resolve()
    assert shock.zone == ZoneType.GRAVEYARD
    assert t.life() == 18


@card_test(MTG, "Jeskai Revelation", text_sha="a93c74e8362b6c77efcbfd9793396c673da4a7505cf1291950c6b6d9100951d7")
@covers("Return target spell or permanent to its owner's hand.", "Jeskai Revelation deals 4 damage to any target.",
        "Create two 1/1 white Monk creature tokens with prowess.", "Draw two cards.", "You gain 4 life.")
def test_jeskai_revelation_does_all_five_things():
    t = Table()
    for _ in range(2):
        t.card("Island", ZoneType.LIBRARY)
    bear = t.card(GROUND, owner=t.opp)
    revelation = t.card("Jeskai Revelation", ZoneType.HAND)
    _jeskai_lands(t)
    t.cast(revelation, [bear.id], [t.opp.id])
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.HAND and t.life(t.opp) == 16
    monks = [o for o in t.battlefield(t.you) if "Monk" in o.characteristics.subtypes]
    assert len(monks) == 2 and all(o.characteristics.power == 1 for o in monks)
    assert len(t.hand()) == 2 and t.life() == 24


def test_jeskai_revelation_returns_a_spell_to_its_owners_hand():
    t = Table()
    spell = t.card("Bear Cub", ZoneType.HAND, owner=t.opp)
    t.lands("Forest", 2, owner=t.opp)
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.cast(spell, player=t.opp)
    revelation = t.card("Jeskai Revelation", ZoneType.HAND)
    _jeskai_lands(t)
    t.cast(revelation, [spell.id], [t.opp.id])
    t.resolve()
    assert spell.zone == ZoneType.HAND and t.battlefield(t.opp) == [o for o in t.battlefield(t.opp) if o.name == "Forest"]


def test_spider_manifestation_untaps_for_a_spell_of_mana_value_4():
    t = Table()
    spider = t.card("Spider Manifestation")
    t.lands("Mountain", 7)
    spider.state.tapped = True
    t.cast(t.card("Lightning Strike", ZoneType.HAND), [t.opp.id])
    t.resolve()
    assert spider.state.tapped
    t.cast(t.card("Fire Elemental", ZoneType.HAND))
    t.resolve()
    assert not spider.state.tapped


def test_johann_gives_one_cast_from_the_top_each_turn_whatever_else_is_cast():
    t = Table()
    t.card("Johann, Apprentice Sorcerer")
    t.lands("Mountain", 4)
    first, second = t.card("Shock", ZoneType.LIBRARY), t.card("Shock", ZoneType.LIBRARY)
    t.state.zones[f"library_{t.you.id}"].objects = [first.id, second.id]
    t.cast(t.card("Shock", ZoneType.HAND), [t.opp.id])  # from the hand: Johann's is still there
    t.resolve()
    t.cast(first, [t.opp.id])
    t.resolve()
    assert t.life(t.opp) == 16 and t.offered(second) == []


@card_test(MTG, "Dragonfly Swarm", text_sha="0d9246641c03bd57069efb8a73b85fc0428226fb7c7b6b59fe2b23cb9a2c9e4d")
@covers("Flying, ward {1} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {1}.)",
        "This creature's power is equal to the number of noncreature, nonland cards in your graveyard.",
        "When this creature dies, if there's a Lesson card in your graveyard, draw a card.")
def test_dragonfly_swarm_strikes_for_what_was_spent_and_leaves_a_card_for_a_lesson():
    for lesson in (True, False):
        t = Table()
        t.card("Island", ZoneType.LIBRARY)
        swarm = t.card("Dragonfly Swarm")
        for name in ("Shock", "Seam Rip", GROUND, "Island", "Firebending Lesson" if lesson else "Stock Up"):
            t.card(name, ZoneType.GRAVEYARD)
        assert (get_power(swarm, t.state), get_toughness(swarm, t.state)) == (3, 3)  # no creature, no land
        t.attack(swarm)
        assert t.life(t.opp) == 17
        t.lands("Mountain", 3, owner=t.opp)
        t.cast(t.card("Lightning Strike", ZoneType.HAND, owner=t.opp), [swarm.id], player=t.opp)
        t.answer(["pay"])
        with play(t.game):
            t.resolve()
        assert swarm.zone == ZoneType.GRAVEYARD
        assert [c.name for c in t.hand()] == (["Island"] if lesson else [])
