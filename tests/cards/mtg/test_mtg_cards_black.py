"""Black cards of the eight decks, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

import asyncio

from mtg_card_kit import MTG, Table
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import Event, EventType, ZoneType
from src.wiki.testing import card_test, covers, play

GROUND = "Bear Cub"
# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = "Leonin Skyhunter"


def _libraries(t, size=20):
    """``size`` cards in each player's library, top first."""
    return {p.id: [t.card("Island" if i % 2 else "Swamp", ZoneType.LIBRARY, p).id for i in range(size)]
            for p in (t.you, t.opp)}


def _can_attack(t, creature):
    return t.game.combat_manager._can_attack(creature.id, t.you.id)


def _minus(obj) -> int:
    return obj.state.counters.get("-1/-1", 0)


def _graveyard(t, names, player=None):
    return [t.card(name, ZoneType.GRAVEYARD, player) for name in names]


def _the_end_at_a_bear(t):
    """The opponent's Grizzly Bears, with one more in their hand, graveyard and library."""
    bear = t.card("Grizzly Bears", owner=t.opp)
    copies = {zone: t.card("Grizzly Bears", zone, t.opp)
              for zone in (ZoneType.HAND, ZoneType.GRAVEYARD, ZoneType.LIBRARY)}
    for _ in range(3):
        t.card("Island", ZoneType.LIBRARY, t.opp)
    return bear, copies


@card_test(MTG, "Doomsday Excruciator", text_sha="a1f907d7559cbdca67b0c9f8afdfe684f9aa29597e3fb87f502c3891d551dd0f")
@covers("When this creature enters, if it was cast, each player exiles all but the bottom six cards of their library "
        "face down.")
def test_doomsday_excruciator_cast_leaves_each_library_its_bottom_six_and_exiles_the_rest_face_down():
    t = Table()
    libraries = _libraries(t)
    t.lands("Swamp", 6)
    t.cast(t.card("Doomsday Excruciator", ZoneType.HAND))
    with play(t.game):
        t.resolve()
    for player in (t.you, t.opp):
        before = libraries[player.id]
        assert [c.id for c in t.library(player)] == before[-6:]  # the bottom six, in order
        gone = [t.state.objects[oid] for oid in before[:-6]]
        assert all(c.zone == ZoneType.EXILE and c.state.face_down for c in gone)

    # Six or fewer: nothing to exile.
    t = Table()
    short = _libraries(t, size=6)
    t.lands("Swamp", 6)
    t.cast(t.card("Doomsday Excruciator", ZoneType.HAND))
    t.resolve()
    assert {p.id: [c.id for c in t.library(p)] for p in (t.you, t.opp)} == short and t.exile() == []


@card_test(MTG, "Doomsday Excruciator", text_sha="a1f907d7559cbdca67b0c9f8afdfe684f9aa29597e3fb87f502c3891d551dd0f")
@covers("Flying", "At the beginning of your upkeep, draw a card.")
def test_doomsday_excruciator_put_onto_the_battlefield_exiles_nothing_flies_and_draws_at_upkeep():
    from src.engine.turn import Step
    t = Table()
    libraries = _libraries(t)
    doomsday = t.card("Doomsday Excruciator", ZoneType.HAND)
    t.enter(doomsday)  # not cast
    assert doomsday.zone == ZoneType.BATTLEFIELD
    assert {p.id: [c.id for c in t.library(p)] for p in (t.you, t.opp)} == libraries and t.exile() == []

    bear = t.card("Bear Cub", owner=t.opp)
    assert t.game.combat_manager._block_refusal(bear.id, doomsday.id, t.opp.id) == \
        "Doomsday Excruciator has flying: only a creature with flying or reach can block it"

    t.game.turn_manager.turn_state.step = Step.UPKEEP
    with play(t.game):
        asyncio.run(t.game.turn_manager._emit_step_start())
        t.settle()
    assert [c.id for c in t.hand()] == [libraries[t.you.id][0]]


@card_test(MTG, "Demon Wall", text_sha="0bd9253d0cfb76d951777e6070f0a8ad7d652a7c7a4585bd882de6ab10bd1c91")
@covers("Defender", "As long as this creature has a counter on it, it can attack as though it didn't have defender.",
        "{5}{B}: Put two +1/+1 counters on this creature.")
def test_demon_wall_attacks_once_it_has_a_counter():
    t = Table()
    wall = t.card("Demon Wall")
    t.lands("Swamp", 6)
    assert not _can_attack(t, wall)
    with play(t.game):
        t.activate(wall, "{5}{B}")
        t.resolve()
    assert wall.state.counters.get("+1/+1") == 2 and get_power(wall, t.state) == 5
    assert _can_attack(t, wall)


@card_test(MTG, "Duress", text_sha="f40eaa83b50ede4ae3e3350218cf3da991975363ef1d0336e2dc11a93b1d6c05")
@covers("Target opponent reveals their hand.", "You choose a noncreature, nonland card from it.",
        "That player discards that card.")
def test_duress_takes_a_noncreature_nonland_card_from_the_opponent():
    t = Table()
    t.card("Mountain", ZoneType.HAND, owner=t.opp)
    t.card(GROUND, ZoneType.HAND, owner=t.opp)
    strike = t.card("Lightning Strike", ZoneType.HAND, owner=t.opp)
    duress = t.card("Duress", ZoneType.HAND)
    t.lands("Swamp", 1)
    t.cast(duress, [t.opp.id])
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o["id"] for o in c.options) or [strike.id]])
    assert offered == [strike.id]
    assert strike.zone == ZoneType.GRAVEYARD and len(t.hand(t.opp)) == 2


@card_test(MTG, "Requiting Hex", text_sha="4295850bf1bbd8048f4fa5180f560f23cd65977e0f05244a07b975ae4094f099")
@covers("As an additional cost to cast this spell, you may blight 1. (You may put a -1/-1 counter on a creature you control.)",
        "Destroy target creature with mana value 2 or less.",
        "If this spell's additional cost was paid, you gain 2 life.")
def test_requiting_hex_destroys_a_two_drop_and_gains_2_when_blighted():
    """The blighted cast is its own action; which creature of yours takes the
    counter is asked as it is cast."""
    t = Table()
    mine, other = t.card(FLYER), t.card(GROUND)
    bear = t.card(GROUND, owner=t.opp)
    hex_ = t.card("Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    assert [la.description for la in t.offered(hex_)] == ["Cast Requiting Hex", "Cast Requiting Hex (blight 1)"]
    t.cast(hex_, [bear.id], ability_id="hand:additional")
    with play(t.game):
        t.answer([mine.id])  # blight 1 as it is cast
    assert (_minus(mine), _minus(other)) == (1, 0)
    with play(t.game):
        t.resolve()
    assert (bear.zone, t.life()) == (ZoneType.GRAVEYARD, 22)

    t = Table()
    t.card(FLYER)
    bear = t.card(GROUND, owner=t.opp)
    hex_ = t.card("Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    t.cast(hex_, [bear.id])  # the plain cast asks nothing
    assert t.state.pending_choice is None
    t.resolve()
    assert (bear.zone, t.life()) == (ZoneType.GRAVEYARD, 20)


def test_requiting_hex_is_not_offered_without_a_creature_of_mana_value_2_or_less():
    t = Table()
    t.card("Sear", ZoneType.GRAVEYARD)
    t.card("Serra Angel", owner=t.opp)  # mana value 5
    hex_ = t.card("Requiting Hex", ZoneType.HAND)
    t.lands("Swamp", 1)
    assert t.offered(hex_) == []


@card_test(MTG, "Bitter Triumph", text_sha="7048fa12b41a3aca65c2ea5021642119ba87490b1bd1f7083de85d6e110bcbf3")
@covers("As an additional cost to cast this spell, discard a card or pay 3 life.",
        "Destroy target creature or planeswalker.")
def test_bitter_triumph_pays_its_cost_as_it_is_cast_and_destroys_its_target():
    def cost(word):
        return lambda c: [o["id"] for o in c.options if word in o["label"].lower()]

    # Discard a card.
    t = Table()
    theirs, mine = t.card("Bear Cub", owner=t.opp), t.card("Bear Cub")
    island = t.card("Island", ZoneType.HAND)
    t.lands("Swamp", 2)
    t.cast(t.card("Bitter Triumph", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.answer(cost("discard"), [island.id])
    assert island.zone == ZoneType.GRAVEYARD
    with play(t.game):
        t.resolve()
    assert (theirs.zone, mine.zone, t.life()) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD, 20)

    # Pay 3 life.
    t = Table()
    theirs = t.card("Bear Cub", owner=t.opp)
    t.card("Island", ZoneType.HAND)
    t.lands("Swamp", 2)
    t.cast(t.card("Bitter Triumph", ZoneType.HAND), [theirs.id])
    t.answer(cost("life"))
    t.resolve()
    assert (theirs.zone, t.life()) == (ZoneType.GRAVEYARD, 17)


@card_test(MTG, "Deadly Cover-Up", text_sha="5a7f48c1219340ee41e3c3965bcfacfb82bda7dd59aa29264005be18647a29f0")
@covers("As an additional cost to cast this spell, you may collect evidence 6.",
        "Destroy all creatures.",
        "If evidence was collected, exile a card from an opponent's graveyard.",
        "Then search its owner's graveyard, hand, and library for any number of cards with that name and exile them.",
        "That player shuffles, then draws a card for each card exiled from their hand this way.")
def test_deadly_cover_up_with_evidence_exiles_every_card_of_the_name():
    t = Table()
    evidence = _graveyard(t, ["Craterhoof Behemoth"])  # mana value 8
    mine, theirs = t.card("Bear Cub"), t.card("Bear Cub", owner=t.opp)
    named = _graveyard(t, ["Shock"], t.opp)[0]
    in_hand = t.card("Shock", ZoneType.HAND, t.opp)
    in_library = t.card("Shock", ZoneType.LIBRARY, t.opp)
    for _ in range(2):
        t.card("Island", ZoneType.LIBRARY, t.opp)
    cover = t.card("Deadly Cover-Up", ZoneType.HAND)
    t.lands("Swamp", 5)
    t.cast(cover, ability_id="hand:additional")  # "Cast Deadly Cover-Up (collect evidence 6)"
    with play(t.game):
        t.answer([evidence[0].id])
    assert evidence[0].zone == ZoneType.EXILE
    offered, found = [], []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o["id"] for o in c.options) or [named.id],
                           lambda c: found.extend(o["id"] for o in c.options) or found])  # every copy found
    assert mine.zone == ZoneType.GRAVEYARD and theirs.zone == ZoneType.GRAVEYARD
    assert theirs.id in offered and named.id in offered and mine.id not in offered  # an opponent's graveyard
    assert sorted(found) == sorted([in_hand.id, in_library.id])
    assert all(c.zone == ZoneType.EXILE for c in (named, in_hand, in_library))
    assert [c.name for c in t.hand(t.opp)] == ["Island"]  # drew one for the Shock taken from the hand

    # Without evidence, it only destroys.
    t = Table()
    bear = t.card("Bear Cub", owner=t.opp)
    shock = _graveyard(t, ["Shock"], t.opp)[0]
    cover = t.card("Deadly Cover-Up", ZoneType.HAND)
    t.lands("Swamp", 5)
    assert [la.description for la in t.offered(cover)] == ["Cast Deadly Cover-Up"]  # nothing to collect
    t.cast(cover)
    assert t.state.pending_choice is None
    t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD and shock.zone == ZoneType.GRAVEYARD


@card_test(MTG, "Deadly Cover-Up", text_sha="5a7f48c1219340ee41e3c3965bcfacfb82bda7dd59aa29264005be18647a29f0")
@covers("Then search its owner's graveyard, hand, and library for any number of cards with that name and exile them.",
        "That player shuffles, then draws a card for each card exiled from their hand this way.")
def test_deadly_cover_up_exiles_the_copies_its_caster_chooses_and_they_draw_for_those_from_their_hand():
    t = Table()
    evidence = _graveyard(t, ["Craterhoof Behemoth"])
    named = _graveyard(t, ["Shock"], t.opp)[0]
    kept, taken = t.card("Shock", ZoneType.HAND, t.opp), t.card("Shock", ZoneType.HAND, t.opp)
    in_library = t.card("Shock", ZoneType.LIBRARY, t.opp)
    for _ in range(3):
        t.card("Island", ZoneType.LIBRARY, t.opp)
    cover = t.card("Deadly Cover-Up", ZoneType.HAND)
    t.lands("Swamp", 5)
    t.cast(cover, ability_id="hand:additional")
    t.answer([evidence[0].id])
    found = []
    with play(t.game):
        t.resolve(answers=[[named.id], lambda c: found.extend(o["id"] for o in c.options) or [taken.id, in_library.id]])
    assert sorted(found) == sorted([kept.id, taken.id, in_library.id])  # three copies found
    assert (taken.zone, in_library.zone, kept.zone) == (ZoneType.EXILE, ZoneType.EXILE, ZoneType.HAND)
    assert sorted(c.name for c in t.hand(t.opp)) == ["Island", "Shock"]  # drew one, for the one taken from the hand

    # A bot caster exiles every copy found.
    t = Table()
    t.game.priority_system.ai_players.add(t.you.id)
    _graveyard(t, ["Craterhoof Behemoth"])
    named = _graveyard(t, ["Shock"], t.opp)[0]
    copies = [t.card("Shock", ZoneType.HAND, t.opp), t.card("Shock", ZoneType.LIBRARY, t.opp)]
    t.card("Island", ZoneType.LIBRARY, t.opp)
    cover = t.card("Deadly Cover-Up", ZoneType.HAND)
    t.lands("Swamp", 5)
    t.cast(cover, ability_id="hand:additional")
    t.resolve()
    assert all(c.zone == ZoneType.EXILE for c in [named] + copies)


@card_test(MTG, "Qarsi Revenant", text_sha="fbc8df31ad310a1d857a55e0f2aeb669c230a35102768f599737554dedf88610")
@covers("Flying, deathtouch, lifelink",
        "Renew — {2}{B}, Exile this card from your graveyard: Put a flying counter, a deathtouch counter, and a lifelink counter on target creature.",
        "Activate only as a sorcery.")
def test_qarsi_revenant_has_its_keywords_and_renews_them_onto_a_creature():
    from src.engine import Event, EventType
    from src.engine.queries import has_ability
    t = Table()
    revenant = t.card("Qarsi Revenant")
    assert all(has_ability(revenant, k, t.state) for k in ("flying", "deathtouch", "lifelink"))
    t.happen(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": revenant.id}))
    assert revenant.zone == ZoneType.GRAVEYARD
    bear = t.card(GROUND)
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
    revenant = t.card("Qarsi Revenant", ZoneType.GRAVEYARD)
    t.card(GROUND)
    t.lands("Swamp", 3)
    assert [la for la in t.offered(revenant) if "Renew" in la.description] == []


@card_test(MTG, "Harvester of Misery", text_sha="efedca89c1a696744aa9c681281a3da1c1e75dcc601a9149b102ea90afed13f2")
@covers("When this creature enters, other creatures get -2/-2 until end of turn.",
        "{1}{B}, Discard this card: Target creature gets -2/-2 until end of turn.")
def test_harvester_of_misery_shrinks_every_other_creature_or_one_from_the_hand():
    t = Table()
    bears = [t.card("Bear Cub"), t.card("Bear Cub", owner=t.opp)]
    giant = t.card("Fire Elemental", owner=t.opp)  # a 5/4
    harvester = t.card("Harvester of Misery", ZoneType.HAND)
    t.lands("Swamp", 5)
    t.cast(harvester)
    with play(t.game):
        t.resolve()
    assert all(b.zone == ZoneType.GRAVEYARD for b in bears)
    assert (get_power(giant, t.state), get_toughness(giant, t.state)) == (3, 2)
    assert (get_power(harvester, t.state), get_toughness(harvester, t.state)) == (5, 4)

    t = Table()
    bear = t.card("Bear Cub", owner=t.opp)
    harvester = t.card("Harvester of Misery", ZoneType.HAND)
    t.lands("Swamp", 2)
    with play(t.game):
        t.activate(harvester, "Discard this card", [bear.id])
        t.resolve()
    assert harvester.zone == ZoneType.GRAVEYARD and bear.zone == ZoneType.GRAVEYARD


@card_test(MTG, "The End", text_sha="d49b4e2c35ee456d8f1efd1d2121d501984ce749a7bc416e796aeab31abb1f7b")
@covers("Exile target creature or planeswalker.")
def test_the_end_exiles_the_target_it_was_cast_at_and_asks_no_other():
    t = Table()
    theirs, mine = t.card("Bear Cub", owner=t.opp), t.card("Bear Cub")
    t.lands("Swamp", 4)
    t.cast(t.card("The End", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.resolve()
    assert (theirs.zone, mine.zone) == (ZoneType.EXILE, ZoneType.BATTLEFIELD)


@card_test(MTG, "The End", text_sha="d49b4e2c35ee456d8f1efd1d2121d501984ce749a7bc416e796aeab31abb1f7b")
@covers("Exile target creature or planeswalker.",
        "Search its controller's graveyard, hand, and library for any number of cards with the same name as that "
        "permanent and exile them.",
        "That player shuffles, then draws a card for each card exiled from their hand this way.")
def test_the_end_exiles_the_namesakes_its_caster_chooses_and_their_controller_draws_for_those_from_hand():
    t = Table()
    bear, copies = _the_end_at_a_bear(t)
    t.lands("Swamp", 4)
    t.cast(t.card("The End", ZoneType.HAND), [bear.id])
    found, library = [], [c.id for c in t.library(t.opp)]
    with play(t.game):
        t.resolve(answers=[lambda c: found.extend(o["id"] for o in c.options)
                           or [copies[ZoneType.HAND].id, copies[ZoneType.GRAVEYARD].id]])
    assert (t.asked[0].player, sorted(found)) == (t.you.id, sorted(c.id for c in copies.values()))
    assert [bear.zone, copies[ZoneType.HAND].zone, copies[ZoneType.GRAVEYARD].zone] == [ZoneType.EXILE] * 3
    assert copies[ZoneType.LIBRARY].zone != ZoneType.EXILE  # not chosen
    [drawn] = t.hand(t.opp)  # one card drawn, for the one exiled from the hand
    assert drawn.id in library

    # A bot caster exiles every copy found; none from the hand, none drawn.
    t = Table()
    t.game.priority_system.ai_players.add(t.you.id)
    bear, copies = _the_end_at_a_bear(t)
    t.state.zones[f"hand_{t.opp.id}"].objects.remove(copies[ZoneType.HAND].id)
    t.state.zones[f"library_{t.opp.id}"].objects.append(copies[ZoneType.HAND].id)
    copies[ZoneType.HAND].zone = ZoneType.LIBRARY
    t.lands("Swamp", 4)
    t.cast(t.card("The End", ZoneType.HAND), [bear.id])
    t.resolve()
    assert all(c.zone == ZoneType.EXILE for c in [bear, *copies.values()]) and t.hand(t.opp) == []


@card_test(MTG, "The End", text_sha="d49b4e2c35ee456d8f1efd1d2121d501984ce749a7bc416e796aeab31abb1f7b")
@covers("This spell costs {2} less to cast if your life total is 5 or less.")
def test_the_end_costs_two_less_at_five_life_or_less():
    for life, offered in ((6, False), (5, True)):
        t = Table()
        t.state.players[t.you.id].life = life
        bear = t.card("Grizzly Bears", owner=t.opp)
        swamps = t.lands("Swamp", 2)
        the_end = t.card("The End", ZoneType.HAND)
        assert bool(t.offered(the_end)) is offered, life
    t.cast(the_end, [bear.id])
    t.resolve()
    assert bear.zone == ZoneType.EXILE and all(s.state.tapped for s in swamps)
