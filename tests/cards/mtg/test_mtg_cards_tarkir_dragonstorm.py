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
    t.game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": revenant.id}))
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
