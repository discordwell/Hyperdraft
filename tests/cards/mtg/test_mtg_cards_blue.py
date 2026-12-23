"""Blue cards of the eight decks, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import MTG, Table
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import Event, EventType, ZoneType
from src.wiki.testing import card_test, covers, play

GROUND = "Bear Cub"


def _library(t, names, player=None):
    """Put cards in the library, the first named on top."""
    cards = [t.card(name, ZoneType.LIBRARY, player) for name in names]
    library = t.state.zones[f"library_{(player or t.you).id}"]
    library.objects[:] = [c.id for c in cards] + [oid for oid in library.objects if oid not in {c.id for c in cards}]
    return cards


def _burn(t, module_name, lands, *targets, **cast):
    spell = t.card(module_name, ZoneType.HAND)
    t.lands(lands, 6)
    t.cast(spell, *targets, **cast)
    return spell


def _opponent_casts(t, name, *lands):
    """The opponent casts `name` (with its own lands); returns the spell on the stack."""
    spell = t.card(name, ZoneType.HAND, owner=t.opp)
    for land in lands:
        t.card(land, owner=t.opp)
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.cast(spell, player=t.opp)
    return spell


def _otters(t):
    return [o for o in t.battlefield(t.you) if "Otter" in o.characteristics.subtypes]


def _their_turn_cast(t, name, *targets, lands="Mountain", n=2):
    """The opponent casts `name` with its own lands."""
    spell = t.card(name, ZoneType.HAND, owner=t.opp)
    for _ in range(n):
        t.card(lands, owner=t.opp)
    t.cast(spell, *targets, player=t.opp)
    return spell


def _float(t, player, **colours):
    from src.engine.mana import ManaType
    for letter, n in colours.items():
        t.game.mana_system.produce_mana(player.id, getattr(ManaType, letter), n)


@card_test(MTG, "Stock Up", text_sha="054baec080156c1404f40368bda1198dfa594551a7a90f8f61fd7a5e946e184e")
@covers("Look at the top five cards of your library.",
        "Put two of them into your hand and the rest on the bottom of your library in any order.")
def test_stock_up_takes_two_of_the_top_five_and_bottoms_the_rest():
    t = Table()
    deck = _library(t, ["Island", "Forest", "Swamp", "Mountain", "Plains", "Wastes"])
    stock_up = t.card("Stock Up", ZoneType.HAND)
    t.lands("Island", 3)
    t.cast(stock_up)
    shown = []
    with play(t.game):
        t.resolve(answers=[lambda choice: shown.extend(o["id"] for o in choice.options) or [deck[1].id, deck[3].id]])
    assert shown == [c.id for c in deck[:5]]
    assert [c.name for c in t.hand()] == ["Forest", "Mountain"]
    assert [c.name for c in t.library()] == ["Wastes", "Island", "Swamp", "Plains"]
    assert stock_up.zone == ZoneType.GRAVEYARD


@card_test(MTG, "Boomerang Basics", text_sha="41ed3d2ed57fdbe5dc2d37c97cd567591a36e6b1991e85d82485f4dcaeea8375")
@covers("Return target nonland permanent to its owner's hand.", "If you controlled that permanent, draw a card.")
def test_boomerang_basics_bounces_and_draws_only_for_your_own_permanent():
    t = Table()
    t.card("Island", ZoneType.LIBRARY)
    bear = t.card(GROUND, owner=t.opp)
    _burn(t, "Boomerang Basics", "Island", [bear.id])
    with play(t.game):
        t.resolve()
    assert (bear.zone, len(t.hand(t.opp)), len(t.hand())) == (ZoneType.HAND, 1, 0)

    t = Table()
    t.card("Island", ZoneType.LIBRARY)
    mine = t.card(GROUND)
    _burn(t, "Boomerang Basics", "Island", [mine.id])
    with play(t.game):
        t.resolve()
    assert mine.zone == ZoneType.HAND and len(t.hand()) == 2  # the bear and the card drawn


def test_boomerang_basics_cannot_target_a_land():
    t = Table()
    basics = t.card("Boomerang Basics", ZoneType.HAND)
    t.lands("Island", 1)
    assert t.offered(basics) == []  # only lands on the battlefield


@card_test(MTG, "It'll Quench Ya!", text_sha="11a84c1b1e9cfe18ffd11df2e136ce1fedb27246af60b2a6f9a559c9fbb05cdf")
@covers("Counter target spell unless its controller pays {2}.")
def test_itll_quench_ya_counters_unless_its_controller_pays_2():
    for pays, lands, countered in (("decline", 2, True), ("pay", 2, False), (None, 0, True)):
        t = Table()
        bear = _opponent_casts(t, "Bear Cub", *["Forest"] * (2 + lands))
        quench = t.card("It'll Quench Ya!", ZoneType.HAND)
        t.lands("Island", 2)
        t.cast(quench, [bear.id])
        answers = [] if pays is None else [[pays]]  # no choice when the mana is not there
        t.resolve(answers=answers)
        assert bear.zone == (ZoneType.GRAVEYARD if countered else ZoneType.BATTLEFIELD), (pays, lands)


@card_test(MTG, "Gran-Gran", text_sha="ed03c6042ca7a06b0acfd021c8bf11e0823668bbcb6c45082becc6292a88f0f5")
@covers("Whenever Gran-Gran becomes tapped, draw a card, then discard a card.",
        "Noncreature spells you cast cost {1} less to cast as long as there are three or more Lesson cards in your graveyard.")
def test_gran_gran_loots_when_tapped_and_discounts_with_three_lessons():
    from src.engine import Event, EventType
    t = Table()
    gran = t.card("Gran-Gran")
    t.card("Island", ZoneType.LIBRARY)
    t.card("Mountain", ZoneType.HAND)
    with play(t.game):
        t.happen(Event(type=EventType.TAP, payload={"object_id": gran.id}))
        assert [c.name for c in t.hand()] == ["Mountain", "Island"]  # drawn first
        t.answer([t.hand()[0].id])
    assert [c.name for c in t.hand()] == ["Island"] and [c.name for c in t.graveyard()] == ["Mountain"]

    t.lands("Mountain", 1)
    strike = t.card("Lightning Strike", ZoneType.HAND)  # {1}{R}
    assert t.offered(strike) == []
    for _ in range(2):
        t.card("Boomerang Basics", ZoneType.GRAVEYARD)
    assert t.offered(strike) == []  # two Lessons
    t.card("Firebending Lesson", ZoneType.GRAVEYARD)
    assert [la.description for la in t.offered(strike)] == ["Cast Lightning Strike"]  # three: {R}


@card_test(MTG, "The Unagi of Kyoshi Island", text_sha="6912e35d1637862528751463a4aece5d8fe0106c3ecadc713db979b93d6e3b13")
@covers("Ward—Waterbend {4}. (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {4}. They can tap their artifacts and creatures to help. Each one pays for {1}.)",
        "Whenever an opponent draws their second card each turn, you draw two cards.")
def test_the_unagi_wards_for_4_and_draws_two_off_their_second_draw():
    """With no artifact or creature to help, the ward is paid in mana."""
    from src.engine import Event, EventType
    for paid in (True, False):
        t = Table()
        unagi = t.card("The Unagi of Kyoshi Island")
        strike = t.card("Lightning Strike", ZoneType.HAND, owner=t.opp)
        t.lands("Mountain", 6, owner=t.opp)
        t.cast(strike, [unagi.id], player=t.opp)
        t.answer(["pay" if paid else "decline"])
        t.resolve()
        assert unagi.state.damage == (3 if paid else 0), paid
        assert sum(land.state.tapped for land in t.battlefield(t.opp)) == (6 if paid else 2)

    t = Table()
    t.card("The Unagi of Kyoshi Island")
    for _ in range(3):
        t.card("Island", ZoneType.LIBRARY)
        t.card("Island", ZoneType.LIBRARY, owner=t.opp)
    t.happen(Event(type=EventType.DRAW, payload={"player": t.opp.id, "amount": 1}))
    assert len(t.hand()) == 0
    with play(t.game):
        t.happen(Event(type=EventType.DRAW, payload={"player": t.opp.id, "amount": 1}))
        t.resolve()
    assert len(t.hand()) == 2


@card_test(MTG, "The Unagi of Kyoshi Island", text_sha="6912e35d1637862528751463a4aece5d8fe0106c3ecadc713db979b93d6e3b13")
@covers("Ward—Waterbend {4}. (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {4}. They can tap their artifacts and creatures to help. Each one pays for {1}.)")
def test_the_unagis_ward_is_paid_with_three_mana_and_a_creature_tapped_to_help():
    for bot in (False, True):
        t = Table()
        unagi = t.card("The Unagi of Kyoshi Island")
        bear = t.card(GROUND, owner=t.opp)  # makes no mana
        elves = t.card("Llanowar Elves", owner=t.opp)  # makes {G}
        strike = t.card("Lightning Strike", ZoneType.HAND, owner=t.opp)
        lands = t.lands("Mountain", 5, owner=t.opp)  # {1}{R} for the Strike, {3} left
        if bot:
            t.game.priority_system.ai_players.add(t.opp.id)
        t.cast(strike, [unagi.id], player=t.opp)
        if not bot:
            helpers = []
            t.answer(["pay"], lambda c: helpers.extend(o["id"] for o in c.options) or [bear.id])
            assert sorted(helpers) == sorted([bear.id, elves.id])
        with play(t.game):
            t.resolve()
        assert unagi.state.damage == 3, bot  # paid: the Strike resolved
        assert bear.state.tapped and not elves.state.tapped and all(land.state.tapped for land in lands), bot


@card_test(MTG, "Stormchaser's Talent", text_sha="558459d0c36ab0b552897d6c47c392acb6872f1d108ca9212c9f2a8fbec58295")
@covers("(Gain the next level as a sorcery to add its ability.)",
        "When this Class enters, create a 1/1 blue and red Otter creature token with prowess.",
        "{3}{U}: Level 2",
        "When this Class becomes level 2, return target instant or sorcery card from your graveyard to your hand.",
        "{5}{U}: Level 3",
        "Whenever you cast an instant or sorcery spell, create a 1/1 blue and red Otter creature token with prowess.")
def test_stormchasers_talent_makes_otters_and_regrows_a_spell():
    t = Table()
    talent = t.card("Stormchaser's Talent", ZoneType.HAND)
    islands = t.lands("Island", 7)
    t.cast(talent)
    with play(t.game):
        t.resolve()
    assert len(_otters(t)) == 1

    # Prowess was a word on the Otter and nothing more: it grows with each noncreature spell of its own side.
    otter = _otters(t)[0]
    t.lands("Mountain", 3)
    t.cast(t.card("Shock", ZoneType.HAND), [t.opp.id])
    with play(t.game):
        t.resolve()
    assert (get_power(otter, t.state), get_toughness(otter, t.state)) == (2, 2)
    t.cast(t.card("Burnout Bashtronaut", ZoneType.HAND))
    with play(t.game):
        t.resolve()
    _their_turn_cast(t, "Shock", [t.you.id])
    with play(t.game):
        t.resolve()
    assert (get_power(otter, t.state), get_toughness(otter, t.state)) == (2, 2)

    strike = t.card("Lightning Strike", ZoneType.GRAVEYARD)
    for land in islands:
        land.state.tapped = False
    t.activate(talent, "Level 2")
    with play(t.game):
        t.resolve(answers=[[strike.id]])
    assert strike.zone == ZoneType.HAND

    for land in islands:
        land.state.tapped = False
    t.activate(talent, "Level 3")
    t.resolve()
    t.lands("Mountain", 2)
    t.cast(strike, [t.opp.id])
    with play(t.game):
        t.resolve()
    assert len(_otters(t)) == 2


@card_test(MTG, "Consult the Star Charts", text_sha="4b068a8a6e30e6b3935114a7cbc6ba3f7f74eba6f75564e211b062a56dced3d9")
@covers("Kicker {1}{U} (You may pay an additional {1}{U} as you cast this spell.)",
        "Look at the top X cards of your library, where X is the number of lands you control.",
        "Put one of those cards into your hand.",
        "If this spell was kicked, put two of those cards into your hand instead.",
        "Put the rest on the bottom of your library in a random order.")
def test_consult_the_star_charts_digs_lands_deep_and_keeps_two_when_kicked():
    t = Table()
    deck = _library(t, ["Forest", "Swamp", "Mountain", "Plains", "Wastes"])
    charts = t.card("Consult the Star Charts", ZoneType.HAND)
    t.lands("Island", 3)
    assert [la.description for la in t.offered(charts)] == ["Cast Consult the Star Charts"]  # no {1}{U} spare
    t.cast(charts)
    assert t.state.pending_choice is None
    shown = []
    with play(t.game):
        t.resolve(answers=[lambda c: shown.extend(o["id"] for o in c.options) or [deck[1].id]])
    assert shown == [c.id for c in deck[:3]]  # three lands: the top three
    assert [c.name for c in t.hand()] == ["Swamp"]
    assert [c.name for c in t.library()][:2] == ["Plains", "Wastes"]
    assert sorted(c.name for c in t.library()[2:]) == ["Forest", "Mountain"]

    t = Table()
    deck = _library(t, ["Forest", "Swamp", "Mountain", "Plains", "Wastes"])
    charts = t.card("Consult the Star Charts", ZoneType.HAND)
    t.lands("Island", 4)
    t.cast(charts, ability_id="hand:kicker")  # "Cast Consult the Star Charts (kicker {1}{U})"
    assert all(land.state.tapped for land in t.battlefield(t.you))
    with play(t.game):
        t.resolve(answers=[[deck[0].id, deck[3].id]])
    assert sorted(c.name for c in t.hand()) == ["Forest", "Plains"]


@card_test(MTG, "Spell Snare", text_sha="11e44ff4907ec02e915951fe5a1813d3d9ed702037abb5e3422ca8d30fbdbba8")
@covers("Counter target spell with mana value 2.")
def test_spell_snare_counters_only_a_two_mana_spell():
    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    bear = _their_turn_cast(t, "Bear Cub", lands="Forest")  # mana value 2
    snare = t.card("Spell Snare", ZoneType.HAND)
    t.lands("Island", 1)
    t.cast(snare, [bear.id])
    t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD

    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    elemental = t.card("Fire Elemental", ZoneType.HAND, owner=t.opp)  # mana value 5
    t.lands("Mountain", 5, owner=t.opp)
    t.cast(elemental, player=t.opp)
    snare = t.card("Spell Snare", ZoneType.HAND)
    t.lands("Island", 1)
    assert t.offered(snare) == []  # only a mana value 5 spell on the stack


@card_test(MTG, "Three Steps Ahead", text_sha="a87a5977e3eae7b0288c2a3b5fac03b84a7e500c6bc4026dd011c39939982472")
@covers("Spree (Choose one or more additional costs.)",
        "+ {1}{U} — Counter target spell.",
        "+ {3} — Create a token that's a copy of target artifact or creature you control.",
        "+ {2} — Draw two cards, then discard a card.")
def test_three_steps_ahead_counters_copies_and_loots_as_printed():
    """Cast on the play path with its mana floated, choosing every mode. The
    modes are answered by option id, and each chosen mode's target is chosen
    as the spell is cast, before its cost is paid (CR 601.2c)."""
    t = Table()
    deck = [t.card(name, ZoneType.LIBRARY) for name in ("Island", "Swamp")]
    mine = t.card("Bear Cub")
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.state.active_player = t.opp.id
    theirs = t.card("Bear Cub", ZoneType.HAND, owner=t.opp)
    t.lands("Forest", 2, owner=t.opp)
    t.cast(theirs, player=t.opp)
    steps = t.card("Three Steps Ahead", ZoneType.HAND)
    _float(t, t.you, BLUE=2, COLORLESS=6)
    t.cast(steps)
    offered = {}

    def pick(key, answer):
        def choose(c):
            offered[key] = [o.get("id", o) if isinstance(o, dict) else o for o in c.options]
            return answer
        return choose

    # Every mode, then the counter's and the copy's targets, all at cast.
    t.answer(pick("modes", ["0", "1", "2"]), pick("counter", [theirs.id]), pick("copy", [mine.id]))
    assert offered == {"modes": ["0", "1", "2"], "counter": [theirs.id], "copy": [mine.id]}
    assert steps.zone == ZoneType.STACK  # cast, all of it paid
    spare = t.card("Mountain", ZoneType.HAND)
    with play(t.game):  # it resolves: counter, copy, draw two, then discard one
        t.resolve(answers=[pick("discard", [spare.id])])
    assert theirs.zone == ZoneType.GRAVEYARD  # countered
    assert [o.name for o in t.battlefield(t.you) if o.state.is_token] == ["Bear Cub"]  # a token copy
    assert sorted(offered["discard"]) == sorted([spare.id] + [c.id for c in deck])  # drew two first
    assert sorted(c.name for c in t.hand()) == ["Island", "Swamp"] and spare.zone == ZoneType.GRAVEYARD


@card_test(MTG, "Marang River Regent", text_sha="3ee643c7504df3f59da47d0c74aea8de63cd8bca0bb7a1e1a2a2cb776a060a76")
@covers("When this creature enters, return up to two other target nonland permanents to their owners' hands.",
        "// Adventure — Coil and Catch {3}{U} (Instant)",
        "Draw three cards, then discard a card. (Then shuffle this card into its owner's library.)")
def test_marang_river_regent_bounces_two_or_coils_and_catches():
    t = Table()
    bears = [t.card(GROUND, owner=t.opp) for _ in range(3)]
    regent = t.card("Marang River Regent", ZoneType.HAND)
    t.lands("Island", 6)
    t.cast(regent)
    with play(t.game):
        t.resolve(answers=[[bears[0].id, bears[1].id]])
    assert [b.zone for b in bears] == [ZoneType.HAND, ZoneType.HAND, ZoneType.BATTLEFIELD]

    t = Table()
    for _ in range(4):
        t.card("Island", ZoneType.LIBRARY)
    spare = t.card("Mountain", ZoneType.HAND)
    regent = t.card("Marang River Regent", ZoneType.HAND)
    t.lands("Island", 4)
    t.activate(regent, "Coil and Catch")
    with play(t.game):
        t.resolve(answers=[[spare.id]])
    assert regent.zone == ZoneType.LIBRARY
    assert [c.name for c in t.hand()] == ["Island"] * 3 and t.graveyard() == [spare]


@card_test(MTG, "Winternight Stories", text_sha="0981a963097e61a0831c696118c1b2e076ca6350659fa44cfef253cb9f7b4b76")
@covers("Draw three cards.", "Then discard two cards unless you discard a creature card.",
        "Harmonize {4}{U} (You may cast this card from your graveyard for its harmonize cost. You may tap a creature you control to reduce that cost by {X}, where X is its power. Then exile this spell.)")
def test_winternight_stories_draws_three_then_discards_two_or_a_creature():
    t = Table()
    for _ in range(6):
        t.card("Island", ZoneType.LIBRARY)
    held = [t.card("Mountain", ZoneType.HAND), t.card(GROUND, ZoneType.HAND)]
    stories = t.card("Winternight Stories", ZoneType.HAND)
    t.lands("Island", 8)
    t.cast(stories)
    refused = []

    def one_land_then_two(choice):
        ok, _ = choice.validate_selection([held[0].id])
        refused.append(not ok)  # one card that is no creature is not enough
        return [held[0].id, held[1].id]

    with play(t.game):
        t.resolve(answers=[one_land_then_two])
    assert refused == [True] and all(c.zone == ZoneType.GRAVEYARD for c in held)
    assert [c.name for c in t.hand()] == ["Island"] * 3

    bear = t.card(GROUND, ZoneType.HAND)
    t.cast(stories)  # harmonize, from the graveyard
    with play(t.game):
        t.resolve(answers=[[bear.id]])  # one creature card is enough
    assert bear.zone == ZoneType.GRAVEYARD and len(t.hand()) == 6 and stories.zone == ZoneType.EXILE


@card_test(MTG, "Disdainful Stroke", text_sha="1bb148215e11596f35a118f9fb56bcb29e06fe0c42cf824ec69a6f040ee92194")
@covers("Counter target spell with mana value 4 or greater.")
def test_disdainful_stroke_counters_the_spell_it_was_cast_at_and_only_one_of_mana_value_four_or_more():
    t = Table()
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    angel = t.card("Serra Angel", ZoneType.HAND, owner=t.opp)
    shock = t.card("Shock", ZoneType.HAND, owner=t.opp)
    t.lands("Plains", 5, owner=t.opp)
    t.lands("Mountain", 1, owner=t.opp)
    t.cast(angel, player=t.opp)
    t.cast(shock, [t.you.id], player=t.opp)
    t.lands("Island", 2)
    t.cast(t.card("Disdainful Stroke", ZoneType.HAND))  # its target is asked as it is cast
    offered = []
    t.answer(lambda c: offered.extend(o.get("id") if isinstance(o, dict) else o for o in c.options) or [angel.id])
    assert offered == [angel.id]  # not Shock, of mana value 1
    t.resolve()
    assert (angel.zone, shock.zone, t.life()) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD, 18)


@card_test(MTG, "First-Time Flyer", text_sha="bc02b7491eaf61a3131b56a0f51050123f6b890fd7c08ee4e91417d1117aa7e4")
@covers("Flying", "This creature gets +1/+1 as long as there's a Lesson card in your graveyard.")
def test_first_time_flyer_grows_once_a_lesson_is_learned():
    t = Table()
    flyer = t.card("First-Time Flyer")
    size = lambda: (get_power(flyer, t.state), get_toughness(flyer, t.state))
    t.card("Firebending Lesson", ZoneType.GRAVEYARD, owner=t.opp)
    t.card("Shock", ZoneType.GRAVEYARD)
    assert size() == (1, 2)  # their Lesson and your Shock count for nothing
    t.card("Firebending Lesson", ZoneType.GRAVEYARD)
    t.card("Accumulate Wisdom", ZoneType.GRAVEYARD)
    assert size() == (2, 3) and has_ability(flyer, "flying", t.state)
    with play(t.game):
        t.attack(flyer)
    assert t.life(t.opp) == 18


@card_test(MTG, "Tolarian Terror", text_sha="aa604c0a2dc408412f40a3b5835ce553d97376f2bd26dcc8911a8b9ca8838242")
@covers("This spell costs {1} less to cast for each instant and sorcery card in your graveyard.",
        "Ward {2} (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {2}.)")
def test_tolarian_terror_costs_less_for_each_spell_spent_and_wards_for_2():
    t = Table()
    for name in ("Shock", "Stock Up", "Lightning Strike", "Seam Rip", GROUND, "Island"):  # three instants and sorceries
        t.card(name, ZoneType.GRAVEYARD)
    t.card("Shock", ZoneType.GRAVEYARD, owner=t.opp)
    terror = t.card("Tolarian Terror", ZoneType.HAND)
    t.lands("Island", 3)
    assert not t.offered(terror)  # {3}{U}
    t.lands("Island", 1)
    t.cast(terror)
    with play(t.game):
        t.resolve()
    assert terror.zone == ZoneType.BATTLEFIELD and all(land.state.tapped for land in t.battlefield(t.you) if land is not terror)
    for paid in (False, True):
        t.lands("Mountain", 4, owner=t.opp)
        t.cast(t.card("Lightning Strike", ZoneType.HAND, owner=t.opp), [terror.id], player=t.opp)
        t.answer(["pay" if paid else "decline"])
        t.resolve()
        assert terror.state.damage == (3 if paid else 0), paid
