"""Tarkir: Dragonstorm cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

TKR = "src.cards.tarkir_dragonstorm"
FDN = "src.cards.foundations"
GROUND = (FDN, "Bear Cub")


def _jeskai_lands(t, n_each=3):
    for name in ("Island", "Mountain", "Plains"):
        t.lands(name, n_each)


@card_test(TKR, "Jeskai Revelation", text_sha="a93c74e8362b6c77efcbfd9793396c673da4a7505cf1291950c6b6d9100951d7")
@covers("Return target spell or permanent to its owner's hand.", "Jeskai Revelation deals 4 damage to any target.",
        "Create two 1/1 white Monk creature tokens with prowess.", "Draw two cards.", "You gain 4 life.")
def test_jeskai_revelation_does_all_five_things():
    t = Table()
    for _ in range(2):
        t.any_card("Island", ZoneType.LIBRARY)
    bear = t.card(*GROUND, owner=t.opp)
    revelation = t.card(TKR, "Jeskai Revelation", ZoneType.HAND)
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
    spell = t.card(FDN, "Bear Cub", ZoneType.HAND, owner=t.opp)
    t.lands("Forest", 2, owner=t.opp)
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.cast(spell, player=t.opp)
    revelation = t.card(TKR, "Jeskai Revelation", ZoneType.HAND)
    _jeskai_lands(t)
    t.cast(revelation, [spell.id], [t.opp.id])
    t.resolve()
    assert spell.zone == ZoneType.HAND and t.battlefield(t.opp) == [o for o in t.battlefield(t.opp) if o.name == "Forest"]


@card_test(TKR, "Nature's Rhythm", text_sha="3800471b90e98e348333141a7752d906d0c13aae4c502e31b318dde6ca59a405")
@covers("Search your library for a creature card with mana value X or less, put it onto the battlefield, then shuffle.",
        "Harmonize {X}{G}{G}{G}{G} (You may cast this card from your graveyard for its harmonize cost. You may tap a creature you control to reduce that cost by an amount of generic mana equal to its power. Then exile this spell.)")
def test_natures_rhythm_fetches_a_creature_of_mana_value_x_or_less_and_harmonizes():
    t = Table()
    bear = t.card(*GROUND, ZoneType.LIBRARY)  # mana value 2
    t.any_card("Fire Elemental", ZoneType.LIBRARY)  # mana value 5
    rhythm = t.card(TKR, "Nature's Rhythm", ZoneType.HAND)
    t.lands("Forest", 4)
    t.cast(rhythm, x=2)
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o.get("id", o) if isinstance(o, dict) else o for o in c.options) or [bear.id]])
    assert offered == [bear.id]
    assert bear.zone == ZoneType.BATTLEFIELD and rhythm.zone == ZoneType.GRAVEYARD

    # Harmonize from the graveyard: X=0 finds a creature of mana value 0 or less.
    for land in t.battlefield(t.you):
        land.state.tapped = False
    t.lands("Forest", 2)
    casts = [la.description for la in t.offered(rhythm)]
    assert any("harmonize" in d.lower() for d in casts), casts
    t.cast(rhythm, x=0)
    with play(t.game):
        t.resolve()
    assert rhythm.zone == ZoneType.EXILE


@card_test(TKR, "Mistrise Village", text_sha="045052e7be9c8bb937410c811934ec65f9e11d23e0717bdbfda522d81ca265fa")
@covers("This land enters tapped unless you control a Mountain or a Forest.", "{T}: Add {U}.",
        "{U}, {T}: The next spell you cast this turn can't be countered.")
def test_mistrise_village_enters_tapped_without_mountain_or_forest_and_protects_the_next_spell():
    t = Table()
    village = t.card(TKR, "Mistrise Village", ZoneType.HAND)
    t.play_land(village)
    assert village.state.tapped

    t = Table()
    t.lands("Forest", 2)
    village = t.card(TKR, "Mistrise Village", ZoneType.HAND)
    t.play_land(village)
    assert not village.state.tapped
    assert "Activate Mistrise Village: {T}: Add {U}." in [la.description for la in t.offered(village)]
    t.lands("Island", 1)
    t.activate(village, "can't be countered")
    t.resolve()
    bear = t.card(*GROUND, ZoneType.HAND)
    t.cast(bear)
    quench = t.card("src.cards.avatar_tla", "It'll Quench Ya!", ZoneType.HAND, owner=t.opp)
    t.lands("Island", 2, owner=t.opp)
    t.cast(quench, [bear.id], player=t.opp)
    t.resolve()  # no {2} left to pay: countered, unless it can't be
    assert bear.zone == ZoneType.BATTLEFIELD

    bear2 = t.card(*GROUND, ZoneType.HAND)  # the one after it can be countered
    t.lands("Forest", 2)
    t.cast(bear2)
    quench2 = t.card("src.cards.avatar_tla", "It'll Quench Ya!", ZoneType.HAND, owner=t.opp)
    t.lands("Island", 2, owner=t.opp)
    t.cast(quench2, [bear2.id], player=t.opp)
    t.resolve()
    assert bear2.zone == ZoneType.GRAVEYARD


@card_test(TKR, "Marang River Regent", text_sha="3ee643c7504df3f59da47d0c74aea8de63cd8bca0bb7a1e1a2a2cb776a060a76")
@covers("When this creature enters, return up to two other target nonland permanents to their owners' hands.",
        "// Adventure — Coil and Catch {3}{U} (Instant)",
        "Draw three cards, then discard a card. (Then shuffle this card into its owner's library.)")
def test_marang_river_regent_bounces_two_or_coils_and_catches():
    t = Table()
    bears = [t.card(*GROUND, owner=t.opp) for _ in range(3)]
    regent = t.card(TKR, "Marang River Regent", ZoneType.HAND)
    t.lands("Island", 6)
    t.cast(regent)
    with play(t.game):
        t.resolve(answers=[[bears[0].id, bears[1].id]])
    assert [b.zone for b in bears] == [ZoneType.HAND, ZoneType.HAND, ZoneType.BATTLEFIELD]

    t = Table()
    for _ in range(4):
        t.any_card("Island", ZoneType.LIBRARY)
    spare = t.any_card("Mountain", ZoneType.HAND)
    regent = t.card(TKR, "Marang River Regent", ZoneType.HAND)
    t.lands("Island", 4)
    t.activate(regent, "Coil and Catch")
    with play(t.game):
        t.resolve(answers=[[spare.id]])
    assert regent.zone == ZoneType.LIBRARY
    assert [c.name for c in t.hand()] == ["Island"] * 3 and t.graveyard() == [spare]


@card_test(TKR, "Qarsi Revenant", text_sha="fbc8df31ad310a1d857a55e0f2aeb669c230a35102768f599737554dedf88610")
@covers("Flying, deathtouch, lifelink",
        "Renew — {2}{B}, Exile this card from your graveyard: Put a flying counter, a deathtouch counter, and a lifelink counter on target creature.",
        "Activate only as a sorcery.")
def test_qarsi_revenant_has_its_keywords_and_renews_them_onto_a_creature():
    from src.engine import Event, EventType
    from src.engine.queries import has_ability
    t = Table()
    revenant = t.card(TKR, "Qarsi Revenant")
    assert all(has_ability(revenant, k, t.state) for k in ("flying", "deathtouch", "lifelink"))
    t.happen(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": revenant.id}))
    assert revenant.zone == ZoneType.GRAVEYARD
    bear = t.card(*GROUND)
    t.lands("Swamp", 3)
    with play(t.game):
        t.activate(revenant, "Renew", [bear.id])
        t.resolve()
    assert revenant.zone == ZoneType.EXILE
    assert all(bear.state.counters.get(k) == 1 for k in ("flying", "deathtouch", "lifelink"))
    assert all(has_ability(bear, k, t.state) for k in ("flying", "deathtouch", "lifelink"))


def test_qarsi_revenant_renews_only_as_a_sorcery():
    from src.engine.turn import Phase, Step
    t = Table(phase=Phase.COMBAT, step=Step.DECLARE_ATTACKERS)
    revenant = t.card(TKR, "Qarsi Revenant", ZoneType.GRAVEYARD)
    t.card(*GROUND)
    t.lands("Swamp", 3)
    assert [la for la in t.offered(revenant) if "Renew" in la.description] == []


@card_test(TKR, "Tersa Lightshatter", text_sha="100802a7d0115166b8ae8a95ec289a4ae85c568fed3277b7f532a7b2ebe55ba7")
@covers("Haste", "When Tersa Lightshatter enters, discard up to two cards, then draw that many cards.",
        "Whenever Tersa Lightshatter attacks, if there are seven or more cards in your graveyard, exile a card at random from your graveyard.",
        "You may play that card this turn.")
def test_tersa_lightshatter_rummages_two_and_attacks_to_cast_from_the_graveyard():
    import asyncio
    from src.engine import AttackDeclaration
    t = Table()
    for _ in range(3):
        t.any_card("Mountain", ZoneType.LIBRARY)
    spare = [t.any_card("Plains", ZoneType.HAND) for _ in range(2)]
    tersa = t.card(TKR, "Tersa Lightshatter", ZoneType.HAND)
    t.lands("Mountain", 3)
    t.cast(tersa)
    with play(t.game):
        t.resolve(answers=[[c.id for c in spare]])
    assert all(c.zone == ZoneType.GRAVEYARD for c in spare) and [c.name for c in t.hand()] == ["Mountain"] * 2
    assert t.game.combat_manager._can_attack(tersa.id, t.you.id)  # haste: it can attack the turn it arrives

    strike = t.card("src.cards.avatar_tla", "Lightning Strike", ZoneType.GRAVEYARD)
    for c in list(t.graveyard()):
        if c is not strike:
            c.zone = ZoneType.EXILE  # leave only the spell...
            t.state.zones[f"graveyard_{t.you.id}"].objects.remove(c.id)
    for _ in range(6):
        t.card("src.cards.avatar_tla", "Lightning Strike", ZoneType.GRAVEYARD)  # ...and six more like it
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(tersa.id, t.opp.id)])
    t.game.set_block_handler(lambda pid, attacks, legal: [])
    with play(t.game):
        asyncio.run(t.game.combat_manager.run_combat())
        t.resolve()
    exiled = [c for c in t.exile() if c.name == "Lightning Strike"]
    assert len(exiled) == 1 and len(t.graveyard()) == 6
    t.lands("Mountain", 2)
    assert any(la.card_id == exiled[0].id for la in t.legal())  # castable from exile this turn


@card_test(TKR, "Winternight Stories", text_sha="0981a963097e61a0831c696118c1b2e076ca6350659fa44cfef253cb9f7b4b76")
@covers("Draw three cards.", "Then discard two cards unless you discard a creature card.",
        "Harmonize {4}{U} (You may cast this card from your graveyard for its harmonize cost. You may tap a creature you control to reduce that cost by {X}, where X is its power. Then exile this spell.)")
def test_winternight_stories_draws_three_then_discards_two_or_a_creature():
    t = Table()
    for _ in range(6):
        t.any_card("Island", ZoneType.LIBRARY)
    held = [t.any_card("Mountain", ZoneType.HAND), t.card(*GROUND, ZoneType.HAND)]
    stories = t.card(TKR, "Winternight Stories", ZoneType.HAND)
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

    bear = t.card(*GROUND, ZoneType.HAND)
    t.cast(stories)  # harmonize, from the graveyard
    with play(t.game):
        t.resolve(answers=[[bear.id]])  # one creature card is enough
    assert bear.zone == ZoneType.GRAVEYARD and len(t.hand()) == 6 and stories.zone == ZoneType.EXILE


@card_test(TKR, "Craterhoof Behemoth", text_sha="0aef1f82d2614af9b1c8d5a8bd0064f74f1a3d854bbb990a12962d48a20dcc57")
@covers("Haste",
        "When this creature enters, creatures you control gain trample and get +X/+X until end of turn, where X is the number of creatures you control.")
def test_craterhoof_behemoth_pumps_your_team_by_its_size_and_gives_trample():
    from src.engine.queries import get_power, has_ability
    t = Table()
    bears = [t.card(*GROUND) for _ in range(2)]
    theirs = t.card(*GROUND, owner=t.opp)
    hoof = t.card(TKR, "Craterhoof Behemoth", ZoneType.HAND)
    t.lands("Forest", 8)
    t.cast(hoof)
    with play(t.game):
        t.resolve()
    assert [get_power(b, t.state) for b in bears] == [5, 5] and get_power(hoof, t.state) == 8  # X = 3
    assert all(has_ability(o, "trample", t.state) for o in bears + [hoof])
    assert get_power(theirs, t.state) == 2 and not has_ability(theirs, "trample", t.state)
    assert t.game.combat_manager._can_attack(hoof.id, t.you.id)  # haste


def _registered(t, obj, starts):
    return [la for la in t.offered(obj) if (la.ability_id or "").startswith("activated:") and starts in la.description]


@card_test(TKR, "Ugin, Eye of the Storms", text_sha="ed1e85cc7585d6ab4e1a7677029476ac309f88bca6b87d09f065952230574d1e")
@covers("[Loyalty: 7] When you cast this spell, exile up to one target permanent that's one or more colors.",
        "Whenever you cast a colorless spell, exile up to one target permanent that's one or more colors.",
        "+2: You gain 3 life and draw a card.", "0: Add {C}{C}{C}.",
        "−11: Search your library for any number of colorless nonland cards, exile them, then shuffle.",
        "Until end of turn, you may cast those cards without paying their mana costs.")
def test_ugin_exiles_on_casts_and_runs_its_registered_loyalty_abilities():
    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    t.any_card("Island", ZoneType.LIBRARY)
    ugin = t.card(TKR, "Ugin, Eye of the Storms", ZoneType.HAND)
    t.lands("Wastes", 7)
    t.cast(ugin)
    with play(t.game):
        t.answer([bear.id])  # as it is cast
    assert bear.zone == ZoneType.EXILE
    t.resolve()
    assert ugin.zone == ZoneType.BATTLEFIELD and ugin.state.counters.get("loyalty") == 7

    # +2 through the registered ability (not the text path): 7 -> 9, 3 life, a card.
    plus = _registered(t, ugin, "+2")
    assert plus, [la.description for la in t.offered(ugin)]
    with play(t.game):
        t.activate(ugin, "+2: You gain 3 life")
        t.resolve()
    assert (ugin.state.counters.get("loyalty"), t.life(), len(t.hand())) == (9, 23, 1)

    # A colourless spell exiles a coloured permanent; the 0 adds {C}{C}{C}.
    t.state.turn_number += 1
    other = t.card(*GROUND, owner=t.opp)
    lantern = t.card(FDN, "Soul-Guide Lantern", ZoneType.HAND)
    t.lands("Wastes", 1)
    t.cast(lantern)
    with play(t.game):
        t.answer([other.id])
    assert other.zone == ZoneType.EXILE
    t.resolve()
    t.activate(ugin, "0: Add")
    t.resolve()
    assert ugin.state.counters.get("loyalty") == 9
    assert t.game.priority_system.mana_system.get_pool(t.you.id).can_pay(
        __import__("src.engine.mana", fromlist=["ManaCost"]).ManaCost.parse("{3}"))

    # −11: colourless nonland cards from the library to exile, then cast free this turn.
    t.state.turn_number += 1
    ugin.state.counters["loyalty"] = 11
    relic = t.card(FDN, "Soul-Guide Lantern", ZoneType.LIBRARY)
    t.any_card("Island", ZoneType.LIBRARY)
    with play(t.game):
        t.activate(ugin, "−11")
        t.resolve(answers=[[relic.id]])
    assert relic.zone == ZoneType.EXILE and ugin.zone != ZoneType.BATTLEFIELD
    for land in t.battlefield(t.you):
        land.state.tapped = True
    assert any(la.card_id == relic.id for la in t.legal())  # free: no mana open


def test_spectral_denial_counters_a_spell_whose_controller_cannot_pay_x():
    t = Table()
    lands = t.lands("Forest", 4, owner=t.opp)
    t.lands("Island", 4)
    t.state.active_player = t.game.turn_manager.turn_state.active_player_id = t.opp.id
    for x, countered in ((1, False), (3, True)):  # the bear leaves two lands to pay with
        bear = t.card(*GROUND, ZoneType.HAND, owner=t.opp)
        t.cast(bear, player=t.opp)
        t.cast(t.card(TKR, "Spectral Denial", ZoneType.HAND), [bear.id], x=x)
        t.resolve(answers=[] if countered else [["pay"]])
        assert bear.zone == (ZoneType.GRAVEYARD if countered else ZoneType.BATTLEFIELD)
        for land in lands + t.battlefield(t.you):
            land.state.tapped = False
