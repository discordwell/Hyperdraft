"""Avatar: The Last Airbender cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

TLA = "src.cards.avatar_tla"
FDN = "src.cards.foundations"

# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = (FDN, "Leonin Skyhunter")
GROUND = (FDN, "Bear Cub")


def _pt(obj, t):
    return get_power(obj, t.state), get_toughness(obj, t.state)


# --- Printed keywords read through has_ability (ENG-ZONE's readers) ---------

def test_air_nomad_legacy_pumps_a_printed_flyer_only():
    t = Table()
    t.card(TLA, "Air Nomad Legacy")
    flyer, bear = t.card(*FLYER), t.card(*GROUND)
    assert (_pt(flyer, t), _pt(bear, t)) == ((3, 3), (2, 2))


def test_momo_grows_when_a_printed_flyer_enters():
    t = Table()
    momo = t.card(TLA, "Momo, Friendly Flier")
    base = _pt(momo, t)
    t.enter(t.card(*GROUND, ZoneType.HAND))
    assert _pt(momo, t) == base
    t.enter(t.card(*FLYER, ZoneType.HAND))
    assert _pt(momo, t) == (base[0] + 1, base[1] + 1)


# --- Cards wired by MTG-6 ------------------------------------------------------

@card_test(TLA, "Aang's Iceberg", text_sha="e800edb94abb7d6e85a3a318330b0fac5a7a789707858ae0090f9cdf5a6b52aa")
@covers("When this enchantment enters, exile up to one other target nonland permanent until this enchantment leaves the battlefield.",
        "Waterbend {3}: Sacrifice this enchantment.",
        "If you do, scry 2. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)")
def test_aangs_iceberg_exiles_until_it_leaves_and_waterbends_itself_away():
    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    for name in ("Island", "Swamp", "Forest"):
        t.any_card(name, ZoneType.LIBRARY)
    iceberg = t.card(TLA, "Aang's Iceberg", ZoneType.HAND)
    t.lands("Plains", 6)
    t.cast(iceberg)
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda choice: offered.extend(o["id"] for o in choice.options) or [bear.id]])
    assert offered == [bear.id]  # nonland, other than the Iceberg
    assert (iceberg.zone, bear.zone) == (ZoneType.BATTLEFIELD, ZoneType.EXILE)

    top = [o.id for o in t.library()][:2]
    t.activate(iceberg, "Waterbend {3}")
    with play(t.game):
        t.resolve(answers=[[top[0]]])  # scry 2: the top card goes to the bottom
    assert iceberg.zone == ZoneType.GRAVEYARD
    assert (bear.zone, bear.controller) == (ZoneType.BATTLEFIELD, t.opp.id)
    assert [o.id for o in t.library()][-1] == top[0]


def _burn(t, module_name, lands, *targets, **cast):
    spell = t.card(TLA, module_name, ZoneType.HAND)
    t.lands(lands, 6)
    t.cast(spell, *targets, **cast)
    return spell


@card_test(TLA, "Lightning Strike", text_sha="034d3d8758d78e9cd061ec08cf71bcd1e9f565e222a2626a19f4097b556cc617")
@covers("Lightning Strike deals 3 damage to any target.")
def test_lightning_strike_deals_3_to_a_creature_or_a_player():
    t = Table()
    t.card(*GROUND, owner=t.opp)
    _burn(t, "Lightning Strike", "Mountain", [t.opp.id])
    with play(t.game):
        t.resolve()
    assert t.life(t.opp) == 17

    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    _burn(t, "Lightning Strike", "Mountain", [bear.id])
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD


def test_lightning_strike_offers_every_target_and_asks_for_one():
    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    strike = t.card(TLA, "Lightning Strike", ZoneType.HAND)
    t.lands("Mountain", 2)
    t.cast(strike)  # no target given: the engine asks
    assert set(t.state.pending_choice.options and [o["id"] for o in t.state.pending_choice.options]) == {bear.id, t.you.id, t.opp.id}


@card_test(TLA, "Firebending Lesson", text_sha="72b9376c78fc0c3321c6ffc29dfb00421af5d6d4ddaec3c45a853830b810911a")
@covers("Kicker {4} (You may pay an additional {4} as you cast this spell.)",
        "Firebending Lesson deals 2 damage to target creature.",
        "If this spell was kicked, it deals 5 damage to that creature instead.")
def test_firebending_lesson_deals_2_or_5_when_kicked():
    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    _burn(t, "Firebending Lesson", "Mountain", [bear.id])  # the plain cast: no kicker
    assert t.state.pending_choice is None
    with play(t.game):
        t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD  # 2 damage kills the 2/2

    t = Table()
    giant = t.any_card("Fire Elemental", owner=t.opp)  # a 5/4
    _burn(t, "Firebending Lesson", "Mountain", [giant.id], ability_id="hand:kicker")
    assert sum(land.state.tapped for land in t.battlefield(t.you)) == 5  # {R} and kicker {4}
    with play(t.game):
        t.resolve()
    assert giant.zone == ZoneType.GRAVEYARD

    t = Table()
    giant = t.any_card("Fire Elemental", owner=t.opp)
    _burn(t, "Firebending Lesson", "Mountain", [giant.id])
    t.resolve()
    assert (giant.zone, giant.state.damage) == (ZoneType.BATTLEFIELD, 2)


def test_firebending_lesson_targets_only_a_creature():
    t = Table()
    lesson = t.card(TLA, "Firebending Lesson", ZoneType.HAND)
    t.lands("Mountain", 1)
    assert t.offered(lesson) == []  # no creature anywhere


@card_test(TLA, "Boomerang Basics", text_sha="41ed3d2ed57fdbe5dc2d37c97cd567591a36e6b1991e85d82485f4dcaeea8375")
@covers("Return target nonland permanent to its owner's hand.", "If you controlled that permanent, draw a card.")
def test_boomerang_basics_bounces_and_draws_only_for_your_own_permanent():
    t = Table()
    t.any_card("Island", ZoneType.LIBRARY)
    bear = t.card(*GROUND, owner=t.opp)
    _burn(t, "Boomerang Basics", "Island", [bear.id])
    with play(t.game):
        t.resolve()
    assert (bear.zone, len(t.hand(t.opp)), len(t.hand())) == (ZoneType.HAND, 1, 0)

    t = Table()
    t.any_card("Island", ZoneType.LIBRARY)
    mine = t.card(*GROUND)
    _burn(t, "Boomerang Basics", "Island", [mine.id])
    with play(t.game):
        t.resolve()
    assert mine.zone == ZoneType.HAND and len(t.hand()) == 2  # the bear and the card drawn


def test_boomerang_basics_cannot_target_a_land():
    t = Table()
    basics = t.card(TLA, "Boomerang Basics", ZoneType.HAND)
    t.lands("Island", 1)
    assert t.offered(basics) == []  # only lands on the battlefield


def _opponent_casts(t, module, name, *lands):
    """The opponent casts `name` (with its own lands); returns the spell on the stack."""
    spell = t.card(module, name, ZoneType.HAND, owner=t.opp)
    for land in lands:
        t.any_card(land, owner=t.opp)
    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.cast(spell, player=t.opp)
    return spell


@card_test(TLA, "It'll Quench Ya!", text_sha="11a84c1b1e9cfe18ffd11df2e136ce1fedb27246af60b2a6f9a559c9fbb05cdf")
@covers("Counter target spell unless its controller pays {2}.")
def test_itll_quench_ya_counters_unless_its_controller_pays_2():
    for pays, lands, countered in (("decline", 2, True), ("pay", 2, False), (None, 0, True)):
        t = Table()
        bear = _opponent_casts(t, FDN, "Bear Cub", *["Forest"] * (2 + lands))
        quench = t.card(TLA, "It'll Quench Ya!", ZoneType.HAND)
        t.lands("Island", 2)
        t.cast(quench, [bear.id])
        answers = [] if pays is None else [[pays]]  # no choice when the mana is not there
        t.resolve(answers=answers)
        assert bear.zone == (ZoneType.GRAVEYARD if countered else ZoneType.BATTLEFIELD), (pays, lands)


@card_test(TLA, "Abandon Attachments", text_sha="1b182ab4d6ea79ea08b7bbd67edecc1c34e7b8fe6ddcfe517f21407493504279")
@covers("You may discard a card.", "If you do, draw two cards.")
def test_abandon_attachments_trades_a_discard_for_two_cards():
    t = Table()
    for _ in range(3):
        t.any_card("Island", ZoneType.LIBRARY)
    spare = t.any_card("Mountain", ZoneType.HAND)
    _burn(t, "Abandon Attachments", "Island")
    with play(t.game):
        t.resolve(answers=[[spare.id]])
    assert spare.zone == ZoneType.GRAVEYARD
    assert [c.name for c in t.hand()] == ["Island", "Island"]

    t = Table()
    t.any_card("Island", ZoneType.LIBRARY)
    kept = t.any_card("Mountain", ZoneType.HAND)
    _burn(t, "Abandon Attachments", "Island")
    t.resolve(answers=[["none"]])
    assert t.hand() == [kept] and len(t.library()) == 1


@card_test(TLA, "Combustion Technique", text_sha="e4434f21c814235a9c7f50a72bc2d6762207227ce7a075829d2b9f25e5eb208a")
@covers("Combustion Technique deals damage equal to 2 plus the number of Lesson cards in your graveyard to target creature.",
        "If that creature would die this turn, exile it instead.")
def test_combustion_technique_burns_by_lessons_and_exiles_what_dies():
    t = Table()
    t.card(TLA, "Boomerang Basics", ZoneType.GRAVEYARD)  # one Lesson: 3 damage
    giant = t.any_card("Fire Elemental", owner=t.opp)  # a 5/4
    _burn(t, "Combustion Technique", "Mountain", [giant.id])
    with play(t.game):
        t.resolve()
    assert (giant.zone, giant.state.damage) == (ZoneType.BATTLEFIELD, 3)
    _burn(t, "Lightning Strike", "Mountain", [giant.id])  # it dies later this turn
    with play(t.game):
        t.resolve()
    assert giant.zone == ZoneType.EXILE

    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    _burn(t, "Combustion Technique", "Mountain", [bear.id])
    t.resolve()
    assert bear.zone == ZoneType.EXILE


@card_test(TLA, "Earthbender Ascension", text_sha="9457a2bed073f8e65e2e2a010e2773274e8096d3af588fdd10bf16639b1b512d")
@covers("When this enchantment enters, earthbend 2.",
        "Then search your library for a basic land card, put it onto the battlefield tapped, then shuffle.",
        "Landfall — Whenever a land you control enters, put a quest counter on this enchantment.",
        "When you do, if it has four or more quest counters on it, put a +1/+1 counter on target creature you control.",
        "It gains trample until end of turn.")
def test_earthbender_ascension_earthbends_fetches_and_quests_to_a_trampler():
    from src.engine import Event, EventType
    from src.engine.queries import get_power, get_toughness, has_ability, is_creature
    t = Table()
    forests = t.lands("Forest", 3)
    fetched = t.any_card("Forest", ZoneType.LIBRARY)
    ascension = t.card(TLA, "Earthbender Ascension", ZoneType.HAND)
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
            t.enter(t.any_card("Forest", ZoneType.HAND))
    assert ascension.state.counters.get("quest") == 3
    with play(t.game):
        t.enter(t.any_card("Forest", ZoneType.HAND))
        t.answer([land.id])  # fourth quest counter: a +1/+1 counter and trample
    assert get_power(land, t.state) == 3 and has_ability(land, "trample", t.state)

    t.happen(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": land.id}))
    assert (land.zone, land.state.tapped, is_creature(land, t.state)) == (ZoneType.BATTLEFIELD, True, False)


@card_test(TLA, "Gran-Gran", text_sha="ed03c6042ca7a06b0acfd021c8bf11e0823668bbcb6c45082becc6292a88f0f5")
@covers("Whenever Gran-Gran becomes tapped, draw a card, then discard a card.",
        "Noncreature spells you cast cost {1} less to cast as long as there are three or more Lesson cards in your graveyard.")
def test_gran_gran_loots_when_tapped_and_discounts_with_three_lessons():
    from src.engine import Event, EventType
    t = Table()
    gran = t.card(TLA, "Gran-Gran")
    t.any_card("Island", ZoneType.LIBRARY)
    t.any_card("Mountain", ZoneType.HAND)
    with play(t.game):
        t.happen(Event(type=EventType.TAP, payload={"object_id": gran.id}))
        assert [c.name for c in t.hand()] == ["Mountain", "Island"]  # drawn first
        t.answer([t.hand()[0].id])
    assert [c.name for c in t.hand()] == ["Island"] and [c.name for c in t.graveyard()] == ["Mountain"]

    t.lands("Mountain", 1)
    strike = t.card(TLA, "Lightning Strike", ZoneType.HAND)  # {1}{R}
    assert t.offered(strike) == []
    for _ in range(2):
        t.card(TLA, "Boomerang Basics", ZoneType.GRAVEYARD)
    assert t.offered(strike) == []  # two Lessons
    t.card(TLA, "Firebending Lesson", ZoneType.GRAVEYARD)
    assert [la.description for la in t.offered(strike)] == ["Cast Lightning Strike"]  # three: {R}


def test_aangs_iceberg_resolving_asks_for_no_scry():
    # mtg.play.md break 4: the first prompt of a cast Iceberg was "Scry 2", which
    # belongs to its Waterbend ability; the stack ran its text as a spell.
    t = Table()
    for _ in range(3):
        t.any_card("Island", ZoneType.LIBRARY)
    iceberg = t.card(TLA, "Aang's Iceberg", ZoneType.HAND)
    t.lands("Plains", 3)
    t.cast(iceberg)
    t.resolve()  # nothing to exile and nothing to scry: no choice is asked
    assert iceberg.zone == ZoneType.BATTLEFIELD and t.asked == []


def _play_land(t, module, name):
    land = t.card(module, name, ZoneType.HAND)
    t.play_land(land)
    t.resolve()
    return land


@card_test(TLA, "Ba Sing Se", text_sha="f98a8356a791e2a1331f85acde7843552ae7bd61e55f7641773cbc67841cc626")
@covers("This land enters tapped unless you control a basic land.", "{T}: Add {G}.", "{2}{G}, {T}: Earthbend 2.",
        "Activate only as a sorcery. (Target land you control becomes a 0/0 creature with haste that's still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)")
def test_ba_sing_se_enters_tapped_without_a_basic_and_earthbends_2():
    from src.engine.queries import get_power, is_creature
    t = Table()
    assert _play_land(t, TLA, "Ba Sing Se").state.tapped

    t = Table()
    forests = t.lands("Forest", 3)
    city = _play_land(t, TLA, "Ba Sing Se")
    assert not city.state.tapped
    assert "Activate Ba Sing Se: {T}: Add {G}." in [la.description for la in t.offered(city)]
    with play(t.game):
        t.activate(city, "Earthbend 2")
        t.resolve(answers=[[forests[0].id]])
    assert is_creature(forests[0], t.state) and get_power(forests[0], t.state) == 2


@card_test(TLA, "Agna Qel'a", text_sha="088e87e7cbb624622f7bd99a35f33aed53a19a4a26a3b8c2f7f39204304fffbe")
@covers("This land enters tapped unless you control a basic land.", "{T}: Add {U}.",
        "{2}{U}, {T}: Draw a card, then discard a card.")
def test_agna_qela_enters_tapped_without_a_basic_and_loots():
    t = Table()
    assert _play_land(t, TLA, "Agna Qel'a").state.tapped

    t = Table()
    t.lands("Island", 2)
    t.any_card("Plains", ZoneType.LIBRARY)
    spare = t.any_card("Mountain", ZoneType.HAND)
    water = _play_land(t, TLA, "Agna Qel'a")
    assert not water.state.tapped
    assert "Activate Agna Qel'a: {T}: Add {U}." in [la.description for la in t.offered(water)]
    t.lands("Island", 1)
    with play(t.game):
        t.activate(water, "Draw a card")
        t.resolve(answers=[[spare.id]])
    assert [c.name for c in t.hand()] == ["Plains"] and spare.zone == ZoneType.GRAVEYARD


@card_test(TLA, "Iroh's Demonstration", text_sha="5a5a70c16e88a27ddd7105f1c8f896a043189ab1a947f21b5ab2169491ef2517")
@covers("• Iroh's Demonstration deals 1 damage to each creature your opponents control.",
        "• Iroh's Demonstration deals 4 damage to target creature.")
def test_irohs_demonstration_pings_their_board_or_burns_one_creature():
    t = Table()
    theirs = [t.card(*GROUND, owner=t.opp) for _ in range(2)]
    mine = t.card(*GROUND)
    t.lands("Mountain", 4)
    t.cast(t.card(TLA, "Iroh's Demonstration", ZoneType.HAND))
    with play(t.game):
        t.resolve(answers=[[0]])
    assert [b.state.damage for b in theirs] == [1, 1] and mine.state.damage == 0

    giant = t.any_card("Fire Elemental", owner=t.opp)
    t.any_card("Survey Mechan", owner=t.opp)  # prints hexproof: no target for the burn
    t.cast(t.card(TLA, "Iroh's Demonstration", ZoneType.HAND))
    offered = []
    with play(t.game):
        t.resolve(answers=[[1], lambda c: offered.extend(o["id"] for o in c.options) or [giant.id]])
    assert giant.id in offered and len(offered) == 4  # the bears, yours and the giant; not the hexproof one
    assert giant.zone == ZoneType.GRAVEYARD


@card_test(TLA, "The Unagi of Kyoshi Island", text_sha="6912e35d1637862528751463a4aece5d8fe0106c3ecadc713db979b93d6e3b13")
@covers("Ward—Waterbend {4}. (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {4}. They can tap their artifacts and creatures to help. Each one pays for {1}.)",
        "Whenever an opponent draws their second card each turn, you draw two cards.")
def test_the_unagi_wards_for_4_and_draws_two_off_their_second_draw():
    """With no artifact or creature to help, the ward is paid in mana."""
    from src.engine import Event, EventType
    for paid in (True, False):
        t = Table()
        unagi = t.card(TLA, "The Unagi of Kyoshi Island")
        strike = t.card(TLA, "Lightning Strike", ZoneType.HAND, owner=t.opp)
        t.lands("Mountain", 6, owner=t.opp)
        t.cast(strike, [unagi.id], player=t.opp)
        t.answer(["pay" if paid else "decline"])
        t.resolve()
        assert unagi.state.damage == (3 if paid else 0), paid
        assert sum(land.state.tapped for land in t.battlefield(t.opp)) == (6 if paid else 2)

    t = Table()
    t.card(TLA, "The Unagi of Kyoshi Island")
    for _ in range(3):
        t.any_card("Island", ZoneType.LIBRARY)
        t.any_card("Island", ZoneType.LIBRARY, owner=t.opp)
    t.happen(Event(type=EventType.DRAW, payload={"player": t.opp.id, "amount": 1}))
    assert len(t.hand()) == 0
    with play(t.game):
        t.happen(Event(type=EventType.DRAW, payload={"player": t.opp.id, "amount": 1}))
        t.resolve()
    assert len(t.hand()) == 2


@card_test(TLA, "The Unagi of Kyoshi Island", text_sha="6912e35d1637862528751463a4aece5d8fe0106c3ecadc713db979b93d6e3b13")
@covers("Ward—Waterbend {4}. (Whenever this creature becomes the target of a spell or ability an opponent controls, counter it unless that player pays {4}. They can tap their artifacts and creatures to help. Each one pays for {1}.)")
def test_the_unagis_ward_is_paid_with_three_mana_and_a_creature_tapped_to_help():
    for bot in (False, True):
        t = Table()
        unagi = t.card(TLA, "The Unagi of Kyoshi Island")
        bear = t.card(*GROUND, owner=t.opp)  # makes no mana
        elves = t.any_card("Llanowar Elves", owner=t.opp)  # makes {G}
        strike = t.card(TLA, "Lightning Strike", ZoneType.HAND, owner=t.opp)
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


@card_test(TLA, "Badgermole Cub", text_sha="1897d1fcad1891540c3125309611fa7256c550b72dccab8e9ed1ce060bd82dec")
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
    t.card(TLA, "Badgermole Cub")
    elves = t.card(FDN, "Llanowar Elves")
    assert green_after(elves, for_mana=True) == 1  # your creature tapped for mana

    t = Table()
    t.card(TLA, "Badgermole Cub")
    forest, theirs, mine = t.any_card("Forest"), t.card(FDN, "Llanowar Elves", owner=t.opp), t.card(FDN, "Llanowar Elves")
    assert green_after(forest, for_mana=True) == 0  # a land
    assert green_after(theirs, for_mana=True) == 0  # the opponent's creature
    assert green_after(mine) == 0  # tapped, but not for mana


def test_appa_makes_an_ally_when_you_cast_a_spell_from_exile_and_only_then():
    t = Table()
    t.card(TLA, "Appa, Steadfast Guardian")
    t.lands("Mountain", 2)
    exiled = t.any_card("Shock", ZoneType.EXILE)
    exiled.state._playable_from_exile_by = t.you.id  # as "you may play that card" leaves it
    for shock, allies in ((t.any_card("Shock", ZoneType.HAND), 0), (exiled, 1)):
        t.cast(shock, [t.opp.id])
        t.resolve()
        assert sum(c.name == "Ally Token" for c in t.battlefield()) == allies
