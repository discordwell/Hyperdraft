"""Edge of Eternities cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine import Event, EventType
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

EOE = "src.cards.edge_of_eternities"
FDN = "src.cards.foundations"


def _library(t, names, player=None):
    """Put cards in the library, the first named on top."""
    cards = [t.any_card(name, ZoneType.LIBRARY, player) for name in names]
    library = t.state.zones[f"library_{(player or t.you).id}"]
    library.objects[:] = [c.id for c in cards] + [oid for oid in library.objects if oid not in {c.id for c in cards}]
    return cards


@card_test(EOE, "Consult the Star Charts", text_sha="4b068a8a6e30e6b3935114a7cbc6ba3f7f74eba6f75564e211b062a56dced3d9")
@covers("Kicker {1}{U} (You may pay an additional {1}{U} as you cast this spell.)",
        "Look at the top X cards of your library, where X is the number of lands you control.",
        "Put one of those cards into your hand.",
        "If this spell was kicked, put two of those cards into your hand instead.",
        "Put the rest on the bottom of your library in a random order.")
def test_consult_the_star_charts_digs_lands_deep_and_keeps_two_when_kicked():
    t = Table()
    deck = _library(t, ["Forest", "Swamp", "Mountain", "Plains", "Wastes"])
    charts = t.card(EOE, "Consult the Star Charts", ZoneType.HAND)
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
    charts = t.card(EOE, "Consult the Star Charts", ZoneType.HAND)
    t.lands("Island", 4)
    t.cast(charts, ability_id="hand:kicker")  # "Cast Consult the Star Charts (kicker {1}{U})"
    assert all(land.state.tapped for land in t.battlefield(t.you))
    with play(t.game):
        t.resolve(answers=[[deck[0].id, deck[3].id]])
    assert sorted(c.name for c in t.hand()) == ["Forest", "Plains"]


@card_test(EOE, "Seam Rip", text_sha="bfe1fc10fb3996013c2c9a6fd4562591cc250c846db2b5cf040a3bc82f0beec7")
@covers("When this enchantment enters, exile target nonland permanent an opponent controls with mana value 2 or less until this enchantment leaves the battlefield.")
def test_seam_rip_exiles_an_opposing_two_drop_until_it_leaves():
    from src.engine import Event, EventType
    t = Table()
    claw = t.card("src.cards.bloomburrow", "Hired Claw", owner=t.opp)  # mana value 1
    t.any_card("Fire Elemental", owner=t.opp)  # mana value 5
    t.any_card("Mountain", owner=t.opp)  # a land
    t.card(FDN, "Bear Cub")  # yours
    rip = t.card(EOE, "Seam Rip", ZoneType.HAND)
    t.lands("Plains", 1)
    t.cast(rip)
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o["id"] for o in c.options) or [claw.id]])
    assert offered == [claw.id]
    assert claw.zone == ZoneType.EXILE

    t.happen(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": rip.id}))
    t.resolve()
    assert rip.zone == ZoneType.GRAVEYARD
    assert (claw.zone, claw.controller) == (ZoneType.BATTLEFIELD, t.opp.id)


@card_test(EOE, "Icetill Explorer", text_sha="718c290cfe044f8fcb7a89200bf2b1e3426c66b8b87b762378151834fce02d61")
@covers("You may play an additional land on each of your turns.", "You may play lands from your graveyard.",
        "Landfall — Whenever a land you control enters, mill a card.")
def test_icetill_explorer_plays_two_lands_a_turn_from_the_graveyard_and_mills():
    t = Table()
    t.lands("Forest", 4)
    t.any_card("Island", ZoneType.LIBRARY)
    t.any_card("Swamp", ZoneType.LIBRARY)
    from_grave = t.any_card("Mountain", ZoneType.GRAVEYARD)
    from_hand = t.any_card("Plains", ZoneType.HAND)
    explorer = t.card(EOE, "Icetill Explorer", ZoneType.HAND)
    assert not any(la.card_id == from_grave.id for la in t.legal())  # not yet
    t.cast(explorer)
    t.resolve()
    assert [la.description for la in t.offered(from_grave)] == ["Play Mountain (from graveyard)"]
    with play(t.game):
        t.play_land(from_grave)
        t.resolve()
    assert from_grave.zone == ZoneType.BATTLEFIELD and len(t.graveyard()) == 1  # milled one
    t.play_land(from_hand)  # the additional land
    t.resolve()
    assert from_hand.zone == ZoneType.BATTLEFIELD and len(t.library()) == 0

    from src.engine import Event, EventType
    t.happen(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": explorer.id}))
    t.state.lands_played_this_turn = 0
    t.resolve()
    assert not any(la.card_id in {c.id for c in t.graveyard()} and la.type.name == "PLAY_LAND" for la in t.legal())


@card_test(EOE, "Archenemy's Charm", text_sha="20ca31dcbd4e07f4fa82a08505b380c11df18953b19e5f249b68dd881cec3133")
@covers("• Exile target creature or planeswalker.",
        "• Return one or two target creature and/or planeswalker cards from your graveyard to your hand.",
        "• Put two +1/+1 counters on target creature you control.", "It gains lifelink until end of turn.")
def test_archenemys_charm_exiles_regrows_or_pumps():
    from src.engine.queries import has_ability
    t = Table()
    theirs = t.card(FDN, "Bear Cub", owner=t.opp)
    mine = t.card(FDN, "Bear Cub")
    fallen = [t.card(FDN, "Bear Cub", ZoneType.GRAVEYARD) for _ in range(2)]
    t.lands("Swamp", 9)

    def charm(mode, *answers):
        t.cast(t.card(EOE, "Archenemy's Charm", ZoneType.HAND))
        with play(t.game):
            t.resolve(answers=[[mode], *answers])

    charm(0, [theirs.id])
    assert theirs.zone == ZoneType.EXILE
    charm(1, [fallen[0].id, fallen[1].id])  # one or two, in one pick
    assert all(c.zone == ZoneType.HAND for c in fallen)
    charm(2, [mine.id])
    assert mine.state.counters.get("+1/+1") == 2 and has_ability(mine, "lifelink", t.state)


def _option_ids(choice) -> list:
    return [o["id"] if isinstance(o, dict) else o for o in choice.options]


@card_test(EOE, "Nova Hellkite", text_sha="3dd0d2b1c1763a5528a78bc580442893bb067f648bc1cacf8e834c632b5293b8")
@covers("When this creature enters, it deals 1 damage to target creature an opponent controls.")
def test_nova_hellkite_deals_1_to_an_opposing_creature_as_it_enters_cast_either_way():
    for cast_by in (None, "hand:warp"):
        t = Table()
        elf = t.any_card("Llanowar Elves", owner=t.opp)  # a 1/1
        t.any_card("Llanowar Elves")  # yours: not a target
        kite = t.card(EOE, "Nova Hellkite", ZoneType.HAND)
        t.lands("Mountain", 5)
        t.cast(kite, ability_id=cast_by)
        offered = []
        with play(t.game):
            t.resolve(answers=[lambda c: offered.extend(_option_ids(c)) or [elf.id]])
        assert kite.zone == ZoneType.BATTLEFIELD, cast_by
        assert offered == [elf.id] and elf.zone == ZoneType.GRAVEYARD, cast_by

    # No creature an opponent controls: nothing is asked and nothing is dealt.
    t = Table()
    kite = t.card(EOE, "Nova Hellkite", ZoneType.HAND)
    t.lands("Mountain", 5)
    t.cast(kite)
    t.resolve()
    assert kite.zone == ZoneType.BATTLEFIELD and t.life(t.opp) == 20


@card_test(EOE, "Mightform Harmonizer", text_sha="b85d54a4a5bcacfea1bbbb8f3b34845995652aac05e3ab8c6c76c7eaec219952")
@covers("Landfall — Whenever a land you control enters, double the power of target creature you control until end of turn.")
def test_mightform_harmonizer_doubles_the_power_of_your_creature_until_end_of_turn_when_a_land_enters():
    from src.engine.queries import get_power, get_toughness
    t = Table()
    harmonizer = t.card(EOE, "Mightform Harmonizer")
    bear = t.card(FDN, "Bear Cub")
    bear.state.counters["+1/+1"] = 1  # a 3/3
    t.card(FDN, "Bear Cub", owner=t.opp)  # theirs: not a target
    t.play_land(t.any_card("Forest", ZoneType.HAND))
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(_option_ids(c)) or [bear.id]])
    assert sorted(offered) == sorted([harmonizer.id, bear.id])
    assert (get_power(bear, t.state), get_toughness(bear, t.state)) == (6, 3)
    t._run(t.game.turn_manager._do_cleanup_step())
    assert (get_power(bear, t.state), get_toughness(bear, t.state)) == (3, 3)

    # An opponent's land entering does nothing.
    t.any_card("Forest", ZoneType.HAND, t.opp)
    t.enter(t.hand(t.opp)[-1])
    t.resolve()  # nothing is asked
    assert get_power(bear, t.state) == 3


def test_what_seam_rip_exiled_comes_back_at_once_and_nobody_can_answer_it():
    """"Exile ... until this leaves" is one trigger, on entering. The return is no ability: it never waits on the stack."""
    t = Table()
    bear = t.any_card("Bear Cub", owner=t.opp)
    rip = t.card(EOE, "Seam Rip", ZoneType.HAND)
    t.game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": rip.id, "from_zone_type": ZoneType.HAND, "to_zone_type": ZoneType.BATTLEFIELD}))
    assert len(t.state.pending_triggers) == 1 and bear.zone == ZoneType.BATTLEFIELD
    t.answer([bear.id])
    assert bear.zone == ZoneType.EXILE
    t.game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": rip.id}))
    assert not t.state.pending_triggers and bear.zone == ZoneType.BATTLEFIELD
