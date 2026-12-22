"""Green cards of the eight decks, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import MTG, Table
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.types import Event, EventType, ZoneType
from src.wiki.testing import card_test, covers, play

GROUND = "Bear Cub"
# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = "Leonin Skyhunter"


def _option_ids(choice) -> list:
    return [o["id"] if isinstance(o, dict) else o for o in choice.options]


def _pt(obj, t):
    return get_power(obj, t.state), get_toughness(obj, t.state)


def _graveyard(t, names, player=None):
    return [t.card(name, ZoneType.GRAVEYARD, player) for name in names]


@card_test(MTG, "Earthbender Ascension", text_sha="9457a2bed073f8e65e2e2a010e2773274e8096d3af588fdd10bf16639b1b512d")
@covers("When this enchantment enters, earthbend 2.",
        "Then search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
        "Landfall — Whenever a land you control enters, put a quest counter on this enchantment.",
        "When you do, if it has four or more quest counters on it, put a +1/+1 counter on target creature you control.",
        "It gains trample until end of turn.")
def test_earthbender_ascension_earthbends_fetches_and_quests_to_a_trampler():
    from src.engine import Event, EventType
    from src.engine.queries import get_power, get_toughness, has_ability, is_creature, is_creature
    t = Table()
    forests = t.lands("Forest", 3)
    fetched = t.card("Forest", ZoneType.LIBRARY)
    ascension = t.card("Earthbender Ascension", ZoneType.HAND)
    t.cast(ascension)
    with play(t.game):
        t.resolve(answers=[[forests[0].id], lambda c: [fetched.id]])
        t.settle()
    land = forests[0]
    assert is_creature(land, t.state) and has_ability(land, "haste", t.state)
    assert (get_power(land, t.state), get_toughness(land, t.state)) == (2, 2)
    assert (fetched.zone, fetched.state.tapped) == (ZoneType.BATTLEFIELD, True)
    assert ascension.state.counters.get("quest") == 1  # the fetched land's landfall

    with play(t.game):
        for _ in range(2):
            t.enter(t.card("Forest", ZoneType.HAND))
    assert ascension.state.counters.get("quest") == 3
    with play(t.game):
        t.enter(t.card("Forest", ZoneType.HAND))
        t.answer([land.id])  # fourth quest counter: a +1/+1 counter and trample
    assert get_power(land, t.state) == 3 and has_ability(land, "trample", t.state)

    t.happen(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": land.id}))
    assert (land.zone, land.state.tapped, is_creature(land, t.state)) == (ZoneType.BATTLEFIELD, True, False)


@card_test(MTG, "Badgermole Cub", text_sha="1897d1fcad1891540c3125309611fa7256c550b72dccab8e9ed1ce060bd82dec")
@covers("Whenever you tap a creature for mana, add an additional {G}.")
def test_badgermole_cub_adds_g_when_you_tap_a_creature_for_mana():
    """The card's half of the contract with MTG-19 and MTG-6b: a TAP event
    whose payload holds for_mana, processed by the game's pipeline. That the
    engine emits it for an auto-paid or hand-tapped Llanowar Elves is theirs
    (the integration's end-to-end check)."""
    from src.engine import Event, EventType
    from src.engine.mana import ManaType

    def green_after(tapped, **payload) -> int:
        t.happen(Event(type=EventType.TAP, payload={"object_id": tapped.id, **payload}))
        return t.game.mana_system.get_pool(t.you.id).get_count(ManaType.GREEN)

    t = Table()
    t.card("Badgermole Cub")
    elves = t.card("Llanowar Elves")
    assert green_after(elves, for_mana=True) == 1  # your creature tapped for mana

    t = Table()
    t.card("Badgermole Cub")
    forest, theirs, mine = t.card("Forest"), t.card("Llanowar Elves", owner=t.opp), t.card("Llanowar Elves")
    assert green_after(forest, for_mana=True) == 0  # a land
    assert green_after(theirs, for_mana=True) == 0  # the opponent's creature
    assert green_after(mine) == 0  # tapped, but not for mana


@card_test(MTG, "Fecund Greenshell", text_sha="cb0f41f24477ec56330120bb4a173cf992b6aa2c4dddfeacc30632155075cff2")
@covers("As long as you control ten or more lands, creatures you control get +2/+2.",
        "Whenever this creature or another creature you control with toughness greater than its power enters, look at the top card of your library.",
        "If it's a land card, you may put it onto the battlefield tapped.",
        "Otherwise, put it into your hand.")
def test_fecund_greenshell_ramps_off_high_toughness_creatures_and_anthems_at_ten_lands():
    t = Table()
    t.lands("Forest", 8)
    top_land = t.card("Forest", ZoneType.LIBRARY)
    shell = t.card("Fecund Greenshell", ZoneType.HAND)
    t.enter(shell)  # itself: the top card is a land
    with play(t.game):
        t.answer([True])
    assert (top_land.zone, top_land.state.tapped) == (ZoneType.BATTLEFIELD, True)
    assert (get_power(shell, t.state), get_toughness(shell, t.state)) == (4, 6)  # nine lands

    spell = t.card("Shock", ZoneType.LIBRARY)
    wall = t.card("Aegis Turtle", ZoneType.HAND)  # a 0/5: toughness greater than power
    with play(t.game):
        t.enter(wall)
    assert spell.zone == ZoneType.HAND  # not a land: into the hand

    bear = t.card(GROUND)
    t.lands("Forest", 1)  # ten lands
    assert (get_power(shell, t.state), get_power(bear, t.state)) == (6, 4)
    assert t.state.pending_choice is None
    t.enter(t.card(GROUND, ZoneType.HAND))  # a 2/2 enters: no look
    assert t.state.pending_choice is None


@card_test(MTG, "Keen-Eyed Curator", text_sha="efbf6f06acab8cbde8c842208547ff6940cfd741840e675eac44b3cb34497d1c")
@covers("As long as there are four or more card types among cards exiled with this creature, it gets +4/+4 and has trample.",
        "{1}: Exile target card from a graveyard.")
def test_keen_eyed_curator_grows_once_four_card_types_are_exiled_with_it():
    from src.engine.queries import has_ability
    t = Table()
    curator = t.card("Keen-Eyed Curator")
    t.lands("Forest", 4)
    grave = [t.card("Mountain", ZoneType.GRAVEYARD, owner=t.opp),          # land
             t.card(GROUND, ZoneType.GRAVEYARD, owner=t.opp),                  # creature
             t.card("Lightning Strike", ZoneType.GRAVEYARD, owner=t.opp),  # instant
             t.card("Soul-Guide Lantern", ZoneType.GRAVEYARD, owner=t.opp)]  # artifact
    for i, card in enumerate(grave):
        assert get_power(curator, t.state) == 3 and not has_ability(curator, "trample", t.state)
        with play(t.game):
            t.activate(curator, "Exile target card", [card.id])
            t.resolve()
        assert card.zone == ZoneType.EXILE
    assert (get_power(curator, t.state), get_toughness(curator, t.state)) == (7, 7)
    assert has_ability(curator, "trample", t.state)


@card_test(MTG, "Icetill Explorer", text_sha="718c290cfe044f8fcb7a89200bf2b1e3426c66b8b87b762378151834fce02d61")
@covers("You may play an additional land on each of your turns.", "You may play lands from your graveyard.",
        "Landfall — Whenever a land you control enters, mill a card.")
def test_icetill_explorer_plays_two_lands_a_turn_from_the_graveyard_and_mills():
    t = Table()
    t.lands("Forest", 4)
    t.card("Island", ZoneType.LIBRARY)
    t.card("Swamp", ZoneType.LIBRARY)
    from_grave = t.card("Mountain", ZoneType.GRAVEYARD)
    from_hand = t.card("Plains", ZoneType.HAND)
    explorer = t.card("Icetill Explorer", ZoneType.HAND)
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


@card_test(MTG, "Mightform Harmonizer", text_sha="b85d54a4a5bcacfea1bbbb8f3b34845995652aac05e3ab8c6c76c7eaec219952")
@covers("Landfall — Whenever a land you control enters, double the power of target creature you control until end of turn.")
def test_mightform_harmonizer_doubles_the_power_of_your_creature_until_end_of_turn_when_a_land_enters():
    from src.engine.queries import get_power, get_toughness
    t = Table()
    harmonizer = t.card("Mightform Harmonizer")
    bear = t.card("Bear Cub")
    bear.state.counters["+1/+1"] = 1  # a 3/3
    t.card("Bear Cub", owner=t.opp)  # theirs: not a target
    t.play_land(t.card("Forest", ZoneType.HAND))
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(_option_ids(c)) or [bear.id]])
    assert sorted(offered) == sorted([harmonizer.id, bear.id])
    assert (get_power(bear, t.state), get_toughness(bear, t.state)) == (6, 3)
    t._run(t.game.turn_manager._do_cleanup_step())
    assert (get_power(bear, t.state), get_toughness(bear, t.state)) == (3, 3)

    # An opponent's land entering does nothing.
    t.card("Forest", ZoneType.HAND, t.opp)
    t.enter(t.hand(t.opp)[-1])
    t.resolve()  # nothing is asked
    assert get_power(bear, t.state) == 3


@card_test(MTG, "Vivien Reid", text_sha="593be45ff33801a4332ca099eb1afe7ae3fb65aae91c2c1f1ca6cc40b215879d")
@covers("[Loyalty: 5] +1: Look at the top four cards of your library.",
        "You may reveal a creature or land card from among them and put it into your hand.",
        "Put the rest on the bottom of your library in a random order.",
        "−3: Destroy target artifact, enchantment, or creature with flying.",
        '−8: You get an emblem with "Creatures you control get +2/+2 and have vigilance, trample, and indestructible."')
def test_vivien_reid_digs_for_a_creature_destroys_a_flyer_and_makes_her_emblem():
    from src.engine.queries import has_ability
    t = Table()
    flyer, bear = t.card(FLYER, owner=t.opp), t.card(GROUND, owner=t.opp)
    deck = [t.card(name, ZoneType.LIBRARY) for name in ("Island", "Bear Cub", "Shock", "Forest", "Swamp")]
    library = t.state.zones[f"library_{t.you.id}"]
    library.objects[:] = [c.id for c in deck]
    vivien = t.card("Vivien Reid", ZoneType.HAND)
    t.lands("Forest", 5)
    t.cast(vivien)
    t.resolve()
    assert (vivien.zone, vivien.state.counters.get("loyalty")) == (ZoneType.BATTLEFIELD, 5)

    # +1: the top four; only the creature and the land can be taken; the rest go under.
    offered = []
    with play(t.game):
        t.activate(vivien, "+1: Look")
        t.resolve(answers=[lambda c: offered.extend(o["id"] for o in c.options) or [deck[1].id]])
    assert offered == [deck[0].id, deck[1].id, deck[3].id]
    assert [c.name for c in t.hand()] == ["Bear Cub"] and vivien.state.counters["loyalty"] == 6
    assert [c.name for c in t.library()][0] == "Swamp"
    assert sorted(c.name for c in t.library()[1:]) == ["Forest", "Island", "Shock"]

    # −3: a creature with flying, not a ground creature.
    t.state.turn_number += 1
    with play(t.game):
        t.activate(vivien, "-3: Destroy")
        t.resolve(answers=[lambda c: offered.clear() or offered.extend(o["id"] for o in c.options) or [flyer.id]])
    assert offered == [flyer.id]
    assert (flyer.zone, bear.zone, vivien.state.counters["loyalty"]) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD, 3)

    # −8: the emblem outlives her.
    t.state.turn_number += 1
    vivien.state.counters["loyalty"] = 8
    mine = t.card(GROUND)
    t.activate(vivien, "-8: You get an emblem")
    t.resolve()
    assert vivien.zone == ZoneType.GRAVEYARD  # 0 loyalty
    assert _pt(mine, t) == (4, 4) and _pt(bear, t) == (2, 2)
    assert all(has_ability(mine, k, t.state) for k in ("vigilance", "trample", "indestructible"))


@card_test(MTG, "Sapling Nursery", text_sha="02fa2d8fd6c2c4dca8a31719be281c9561afa8665d7770cfd8d5373fe6a4504a")
@covers("Affinity for Forests (This spell costs {1} less to cast for each Forest you control.)",
        "Landfall — Whenever a land you control enters, create a 3/4 green Treefolk creature token with reach.",
        "{1}{G}, Exile this enchantment: Treefolk and Forests you control gain indestructible until end of turn.")
def test_sapling_nursery_costs_less_per_forest_makes_treefolk_and_hardens_them():
    from src.engine.queries import has_ability
    t = Table()
    nursery = t.card("Sapling Nursery", ZoneType.HAND)  # {6}{G}{G}
    forests = t.lands("Forest", 6)
    t.cast(nursery)  # {G}{G} after six Forests
    t.resolve()
    assert nursery.zone == ZoneType.BATTLEFIELD

    land = t.card("Forest", ZoneType.HAND)
    with play(t.game):
        t.enter(land)
        t.resolve()
    treefolk = [o for o in t.battlefield(t.you) if "Treefolk" in o.characteristics.subtypes]
    assert len(treefolk) == 1 and (treefolk[0].characteristics.power, treefolk[0].characteristics.toughness) == (3, 4)
    assert has_ability(treefolk[0], "reach", t.state)

    bear = t.card(GROUND)
    with play(t.game):
        t.activate(nursery, "Exile this enchantment")
        t.resolve()
    assert nursery.zone == ZoneType.EXILE
    assert all(has_ability(o, "indestructible", t.state) for o in treefolk + forests)
    assert not has_ability(bear, "indestructible", t.state)


def test_sapling_nursery_is_exiled_to_pay_its_printed_cost():
    """A guard (it passes at the base too): its ability is registered with the
    printed cost "{1}{G}, Exile this enchantment", which the cost parser reads
    since MTG-19, in place of "Exile this card"."""
    t = Table()
    nursery = t.card("Sapling Nursery")
    t.lands("Forest", 2)
    offers = [la for la in t.offered(nursery) if la.type.name == "ACTIVATE_ABILITY"]
    assert [la.description for la in offers] == [
        "Activate Sapling Nursery: {1}{G}, Exile this enchantment: Treefolk and Forests you control gain "
        "indestructible until end of turn."]
    t.activate(nursery, "Exile this enchantment")
    assert nursery.zone == ZoneType.EXILE and all(land.state.tapped for land in t.battlefield(t.you))


@card_test(MTG, "Formidable Speaker", text_sha="f8fda61d169ddd592f7cb0cb970f7379bea7289520a2015147485856743f8d90")
@covers("When this creature enters, you may discard a card.",
        "If you do, search your library for a creature card, reveal it, put it into your hand, then shuffle.",
        "{1}, {T}: Untap another target permanent.")
def test_formidable_speaker_trades_a_discard_for_a_creature_and_untaps():
    t = Table()
    bear = t.card(GROUND, ZoneType.LIBRARY)
    t.card("Island", ZoneType.LIBRARY)
    spare = t.card("Mountain", ZoneType.HAND)
    speaker = t.card("Formidable Speaker", ZoneType.HAND)
    forests = t.lands("Forest", 4)
    t.cast(speaker)
    with play(t.game):
        t.resolve(answers=[[spare.id], [bear.id]])
    assert spare.zone == ZoneType.GRAVEYARD and bear.zone == ZoneType.HAND

    speaker.entered_zone_at = -1
    speaker.state.summoning_sickness = False
    tapped = forests[0]
    assert tapped.state.tapped
    t.activate(speaker, "Untap", [tapped.id])
    t.resolve()
    assert not tapped.state.tapped and speaker.state.tapped


@card_test(MTG, "Analyze the Pollen", text_sha="45b891584ac16d2fbb952d2cd01571ea39682ce4d78ea755ba1da75c51807e7d")
@covers("As an additional cost to cast this spell, you may collect evidence 8. "
        "(Exile cards with total mana value 8 or greater from your graveyard.)",
        "Search your library for a basic land card.",
        "If evidence was collected, instead search your library for a creature or land card.",
        "Reveal that card, put it into your hand, then shuffle.")
def test_analyze_the_pollen_finds_a_creature_when_evidence_was_collected():
    """Collecting evidence is a cast of its own; the graveyard cards it exiles
    are asked as it is cast."""
    # Evidence collected: a creature card can be found.
    t = Table()
    evidence = _graveyard(t, ["Craterhoof Behemoth"])  # mana value 8
    bear = t.card("Bear Cub", ZoneType.LIBRARY)
    t.card("Forest", ZoneType.LIBRARY)
    pollen = t.card("Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    assert [la.description for la in t.offered(pollen)] == [
        "Cast Analyze the Pollen", "Cast Analyze the Pollen (collect evidence 8)"]
    t.cast(pollen, ability_id="hand:additional")
    offered = []
    with play(t.game):
        t.answer(lambda c: offered.extend(o["id"] for o in c.options) or [evidence[0].id])
    assert offered == [evidence[0].id] and evidence[0].zone == ZoneType.EXILE
    found = []
    with play(t.game):
        t.resolve(answers=[lambda c: found.extend(o.get("id", o) if isinstance(o, dict) else o
                                                   for o in c.options) or [bear.id]])
    assert bear.id in found and bear.zone == ZoneType.HAND

    # The plain cast: nothing is asked, and only a basic land is found.
    t = Table()
    _graveyard(t, ["Craterhoof Behemoth"])
    t.card("Bear Cub", ZoneType.LIBRARY)
    forest = t.card("Forest", ZoneType.LIBRARY)
    pollen = t.card("Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    t.cast(pollen)
    assert t.state.pending_choice is None
    found = []
    with play(t.game):
        t.resolve(answers=[lambda c: found.extend(o.get("id", o) if isinstance(o, dict) else o
                                                   for o in c.options) or [forest.id]])
    assert found == [forest.id] and forest.zone == ZoneType.HAND

    # Too little in the graveyard: no evidence cast.
    t = Table()
    _graveyard(t, ["Bear Cub"])
    pollen = t.card("Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    assert [la.description for la in t.offered(pollen)] == ["Cast Analyze the Pollen"]


@card_test(MTG, "Bristly Bill, Spine Sower", text_sha="8ae4c53943509bfa4a60afba8d10a110d8cc39c6e65c1cec6374cc6bc092253a")
@covers("Landfall — Whenever a land you control enters, put a +1/+1 counter on target creature.",
        "{3}{G}{G}: Double the number of +1/+1 counters on each creature you control.")
def test_bristly_bill_grows_a_creature_you_choose_and_doubles_the_counters():
    t = Table()
    bill = t.card("Bristly Bill, Spine Sower")
    bear = t.card("Bear Cub")
    land = t.card("Forest", ZoneType.HAND)
    with play(t.game):
        t.enter(land)
        t.answer([bear.id])
    assert bear.state.counters.get("+1/+1") == 1 and not bill.state.counters.get("+1/+1")

    for _ in range(5):
        t.card("Forest")
    bill.state.counters["+1/+1"] = 2
    with play(t.game):
        t.activate(bill, "Double")
        t.resolve()
    assert (bear.state.counters.get("+1/+1"), bill.state.counters.get("+1/+1")) == (2, 4)


@card_test(MTG, "Nature's Rhythm", text_sha="3800471b90e98e348333141a7752d906d0c13aae4c502e31b318dde6ca59a405")
@covers("Search your library for a creature card with mana value X or less, put it onto the battlefield, then shuffle.",
        "Harmonize {X}{G}{G}{G}{G} (You may cast this card from your graveyard for its harmonize cost. You may tap a creature you control to reduce that cost by an amount of generic mana equal to its power. Then exile this spell.)")
def test_natures_rhythm_fetches_a_creature_of_mana_value_x_or_less_and_harmonizes():
    t = Table()
    bear = t.card(GROUND, ZoneType.LIBRARY)  # mana value 2
    t.card("Fire Elemental", ZoneType.LIBRARY)  # mana value 5
    rhythm = t.card("Nature's Rhythm", ZoneType.HAND)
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


@card_test(MTG, "Craterhoof Behemoth", text_sha="0aef1f82d2614af9b1c8d5a8bd0064f74f1a3d854bbb990a12962d48a20dcc57")
@covers("Haste",
        "When this creature enters, creatures you control gain trample and get +X/+X until end of turn, where X is the number of creatures you control.")
def test_craterhoof_behemoth_pumps_your_team_by_its_size_and_gives_trample():
    from src.engine.queries import get_power, has_ability
    t = Table()
    bears = [t.card(GROUND) for _ in range(2)]
    theirs = t.card(GROUND, owner=t.opp)
    hoof = t.card("Craterhoof Behemoth", ZoneType.HAND)
    t.lands("Forest", 8)
    t.cast(hoof)
    with play(t.game):
        t.resolve()
    assert [get_power(b, t.state) for b in bears] == [5, 5] and get_power(hoof, t.state) == 8  # X = 3
    assert all(has_ability(o, "trample", t.state) for o in bears + [hoof])
    assert get_power(theirs, t.state) == 2 and not has_ability(theirs, "trample", t.state)
    assert t.game.combat_manager._can_attack(hoof.id, t.you.id)  # haste


def test_badgermole_cub_earthbends_1_as_it_enters():
    t = Table()
    forest = t.lands("Forest", 2)[0]
    t.cast(t.card("Badgermole Cub", ZoneType.HAND))
    t.resolve(answers=[[forest.id]])
    assert is_creature(forest, t.state) and get_power(forest, t.state) == 1


def test_sentinel_of_the_nameless_city_makes_a_map_as_it_enters_and_as_it_attacks():
    t = Table()
    t.lands("Forest", 3)
    sentinel = t.card("Sentinel of the Nameless City", ZoneType.HAND)
    t.cast(sentinel)
    t.resolve()

    def maps():
        return len([o for o in t.battlefield(t.you) if o.name == "Map Token"])

    assert maps() == 1
    sentinel.state.summoning_sickness = False
    sentinel.entered_zone_at = -1
    t.attack(sentinel)
    assert maps() == 2 and t.life(t.opp) == 17 and not sentinel.state.tapped  # vigilance
