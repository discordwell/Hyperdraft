"""White cards of the eight decks, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import MTG, Table
from src.cards.interceptor_helpers import map_token
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import CardType, Event, EventType, ZoneType
from src.wiki.testing import card_test, covers, play

GROUND = "Bear Cub"


@card_test(MTG, "Aang's Iceberg", text_sha="e800edb94abb7d6e85a3a318330b0fac5a7a789707858ae0090f9cdf5a6b52aa")
@covers("When this enchantment enters, exile up to one other target nonland permanent until this enchantment leaves the battlefield.",
        "Waterbend {3}: Sacrifice this enchantment.",
        "If you do, scry 2. (While paying a waterbend cost, you can tap your artifacts and creatures to help. Each one pays for {1}.)")
def test_aangs_iceberg_exiles_until_it_leaves_and_waterbends_itself_away():
    t = Table()
    bear = t.card(GROUND, owner=t.opp)
    for name in ("Island", "Swamp", "Forest"):
        t.card(name, ZoneType.LIBRARY)
    iceberg = t.card("Aang's Iceberg", ZoneType.HAND)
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


def test_aangs_iceberg_resolving_asks_for_no_scry():
    # mtg.play.md break 4: the first prompt of a cast Iceberg was "Scry 2", which
    # belongs to its Waterbend ability; the stack ran its text as a spell.
    t = Table()
    for _ in range(3):
        t.card("Island", ZoneType.LIBRARY)
    iceberg = t.card("Aang's Iceberg", ZoneType.HAND)
    t.lands("Plains", 3)
    t.cast(iceberg)
    t.resolve()  # nothing to exile and nothing to scry: no choice is asked
    assert iceberg.zone == ZoneType.BATTLEFIELD and t.asked == []


@card_test(MTG, "Seam Rip", text_sha="bfe1fc10fb3996013c2c9a6fd4562591cc250c846db2b5cf040a3bc82f0beec7")
@covers("When this enchantment enters, exile target nonland permanent an opponent controls with mana value 2 or less until this enchantment leaves the battlefield.")
def test_seam_rip_exiles_an_opposing_two_drop_until_it_leaves():
    from src.engine import Event, EventType
    t = Table()
    claw = t.card("Hired Claw", owner=t.opp)  # mana value 1
    t.card("Fire Elemental", owner=t.opp)  # mana value 5
    t.card("Mountain", owner=t.opp)  # a land
    t.card("Bear Cub")  # yours
    rip = t.card("Seam Rip", ZoneType.HAND)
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


def test_what_seam_rip_exiled_comes_back_at_once_and_nobody_can_answer_it():
    """"Exile ... until this leaves" is one trigger, on entering. The return is no ability: it never waits on the stack."""
    t = Table()
    bear = t.card("Bear Cub", owner=t.opp)
    rip = t.card("Seam Rip", ZoneType.HAND)
    t.game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": rip.id, "from_zone_type": ZoneType.HAND, "to_zone_type": ZoneType.BATTLEFIELD}))
    assert len(t.state.pending_triggers) == 1 and bear.zone == ZoneType.BATTLEFIELD
    t.answer([bear.id])
    assert bear.zone == ZoneType.EXILE
    t.game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": rip.id}))
    assert not t.state.pending_triggers and bear.zone == ZoneType.BATTLEFIELD


@card_test(MTG, "Get Lost", text_sha="0c27ff2b12352d3174239785f59e5d6dd8958b7dde11a62dc9a3c74a74348ede")
@covers("Destroy target creature, enchantment, or planeswalker.")
def test_get_lost_destroys_the_target_it_was_cast_at_and_asks_no_other():
    t = Table()
    theirs, mine = t.card("Bear Cub", owner=t.opp), t.card("Bear Cub")
    t.lands("Plains", 2)
    t.cast(t.card("Get Lost", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.resolve()
    assert (theirs.zone, mine.zone) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)


@card_test(MTG, "Get Lost", text_sha="0c27ff2b12352d3174239785f59e5d6dd8958b7dde11a62dc9a3c74a74348ede")
@covers('Its controller creates two Map tokens. (They\'re artifacts with "{1}, {T}, Sacrifice this token: Target '
        'creature you control explores. Activate only as a sorcery.")')
def test_get_losts_maps_are_tokens_whose_ability_makes_a_creature_explore():
    from src.engine.types import CardType

    t = Table()
    theirs = t.card("Bear Cub", owner=t.opp)
    t.lands("Plains", 2)
    t.cast(t.card("Get Lost", ZoneType.HAND), [theirs.id])
    with play(t.game):
        t.resolve()
    maps = [o for o in t.battlefield() if o.name == "Map"]
    assert len(maps) == 2 and all(m.controller == t.opp.id and m.state.is_token for m in maps)
    assert all(CardType.ARTIFACT in m.characteristics.types and m.characteristics.subtypes == {"Map"} for m in maps)
    assert [la for m in maps for la in t.offered(m, player=t.opp)] == []  # not on your turn: a sorcery's timing

    t.state.active_player = t.opp.id
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    scout = t.card("Bear Cub", owner=t.opp)
    plains = t.lands("Plains", 2, owner=t.opp)
    forest = t.card("Forest", ZoneType.LIBRARY, t.opp)  # a land on top: to the hand
    t.activate(maps[0], "explores", [scout.id], player=t.opp)
    assert maps[0].zone == ZoneType.GRAVEYARD and maps[0].state.tapped and plains[0].state.tapped
    t.resolve()
    assert forest.zone == ZoneType.HAND and not scout.state.counters.get("+1/+1")

    shock = t.card("Shock", ZoneType.LIBRARY, t.opp)  # a nonland on top: a counter, and it may go
    t.activate(maps[1], "explores", [scout.id], player=t.opp)
    asked = []
    t.resolve(answers=[lambda c: asked.append((c.player, [o["id"] for o in c.options])) or ["graveyard"]])
    assert asked == [(t.opp.id, ["top", "graveyard"])]
    assert scout.state.counters.get("+1/+1") == 1 and shock.zone == ZoneType.GRAVEYARD


def test_ultima_destroys_artifacts_and_creatures_and_leaves_the_rest():
    t = Table()
    bear, lantern = t.card("Bear Cub", owner=t.opp), t.card("Soul-Guide Lantern", owner=t.opp)
    talent = t.card("Artist's Talent", owner=t.opp)
    t.lands("Plains", 5)
    t.cast(t.card("Ultima", ZoneType.HAND))
    t.resolve()
    assert (bear.zone, lantern.zone, talent.zone) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)


@card_test(MTG, "Beza, the Bounding Spring", text_sha="0c2f7916da846702ba10221a3bab35065129c4b70e52c4f4fd144ecf41c27621")
@covers("When Beza enters, create a Treasure token if an opponent controls more lands than you.",
        "You gain 4 life if an opponent has more life than you.",
        "Create two 1/1 blue Fish creature tokens if an opponent controls more creatures than you.",
        "Draw a card if an opponent has more cards in hand than you.")
def test_beza_gives_for_each_thing_the_opponent_has_more_of_and_nothing_else():
    for more in ("lands", "life", "creatures", "cards", "nothing"):
        t = Table()
        t.card("Island", ZoneType.LIBRARY)
        t.you.life = 15 if more == "life" else 20
        t.lands("Plains", 4)
        t.lands("Forest", 5 if more == "lands" else 4, owner=t.opp)
        t.lands(GROUND, 2 if more == "creatures" else 1, owner=t.opp)  # one each once Beza is there
        if more == "cards":
            t.card("Forest", ZoneType.HAND, owner=t.opp)
        t.cast(t.card("Beza, the Bounding Spring", ZoneType.HAND))
        with play(t.game):
            t.resolve()
        new = [o.name for o in t.battlefield(t.you) if o.name not in ("Plains", "Beza, the Bounding Spring")]
        assert (new, t.life(), [c.name for c in t.hand()]) == {
            "lands": (["Treasure"], 20, []), "life": ([], 19, []), "creatures": (["Fish", "Fish"], 20, []),
            "cards": ([], 20, ["Island"]), "nothing": ([], 20, [])}[more], more


@card_test(MTG, "Lyra Dawnbringer", text_sha="4955f21f3d3e751736c7eb760347242074946b945d664b274ff3ef21af6c1462")
@covers("Flying", "First strike (This creature deals combat damage before creatures without first strike.)",
        "Lifelink (Damage dealt by this creature also causes you to gain that much life.)",
        "Other Angels you control get +1/+1 and have lifelink.")
def test_lyra_gains_life_as_she_strikes_and_leads_the_other_angels():
    t = Table()
    lyra, angel = t.card("Lyra Dawnbringer"), t.card("Serra Angel")
    theirs = t.card("Serra Angel", owner=t.opp)
    assert all(has_ability(lyra, k, t.state) for k in ("flying", "first_strike", "lifelink"))
    assert (get_power(lyra, t.state), get_power(angel, t.state), get_toughness(angel, t.state)) == (5, 5, 5)
    assert (get_power(theirs, t.state), has_ability(theirs, "lifelink", t.state)) == (4, False)
    with play(t.game):
        t.attack(lyra, angel)
    assert (t.life(), t.life(t.opp)) == (30, 10)


@card_test(MTG, "Pinnacle Starcage", text_sha="160aaaefc47f5dd909020be168c63c4b2ec017583479f17a067a93eb06c0d714")
@covers("When this artifact enters, exile all artifacts and creatures with mana value 2 or less until this artifact leaves the battlefield.",
        "{6}{W}{W}: Put each card exiled with this artifact into its owner's graveyard, then create a 2/2 colorless Robot artifact creature token for each card put into a graveyard this way.",
        "Sacrifice this artifact.")
def test_pinnacle_starcage_takes_what_is_small_and_makes_robots_of_it():
    def caged(*theirs):
        t = Table()
        small = [t.card(n, owner=t.opp) for n in theirs]
        cage = t.card("Pinnacle Starcage", ZoneType.HAND)
        t.lands("Plains", 11)
        return t, cage, small

    t, cage, small = caged("Hired Claw", GROUND, "Soul-Guide Lantern")
    big, mine, rip = t.card("Fire Elemental", owner=t.opp), t.card("Llanowar Elves"), t.card("Seam Rip")  # 5; yours; an enchantment
    t.cast(cage)
    with play(t.game):
        t.resolve()
    assert {o.zone for o in [*small, mine]} == {ZoneType.EXILE}
    assert {o.zone for o in (big, rip, cage)} == {ZoneType.BATTLEFIELD}
    t.happen(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": cage.id}))
    t.resolve(answers=[[cage.id]])  # the Lantern enters again and takes a card from a graveyard
    assert {o.zone for o in [*small, mine]} == {ZoneType.BATTLEFIELD}
    assert (small[0].controller, mine.controller) == (t.opp.id, t.you.id)

    for theirs in ([GROUND], [GROUND, "Hired Claw"]):
        t, cage, small = caged(*theirs)
        t.cast(cage)
        t.resolve()
        t.activate(cage, "{6}{W}{W}")
        with play(t.game):
            t.resolve()
        assert cage.zone == ZoneType.GRAVEYARD and all(o in t.graveyard(t.opp) for o in small)
        robots = [o for o in t.battlefield(t.you) if o.name == "Robot"]
        assert [(get_power(r, t.state), get_toughness(r, t.state)) for r in robots] == [(2, 2)] * len(theirs)


@card_test(MTG, "Authority of the Consuls", text_sha="ec9a68d77e8ec3e9757e94fcefb321a4cf27399fb728eb68f70014dce54a4b00")
@covers("Creatures your opponents control enter tapped.", "Whenever a creature an opponent controls enters, you gain 1 life.")
def test_authority_of_the_consuls_taps_their_creatures_and_gains_life_for_each():
    t = Table()
    t.card("Authority of the Consuls")
    theirs, land, mine = t.card(GROUND, ZoneType.HAND, owner=t.opp), t.card("Forest", ZoneType.HAND, owner=t.opp), t.card(GROUND, ZoneType.HAND)
    with play(t.game):
        t.enter(theirs)
        t.resolve()
    with play(t.game):
        for card in (land, mine):
            t.enter(card)
            t.resolve()
        for kind in (EventType.CREATE_TOKEN, EventType.OBJECT_CREATED):  # a token comes by either
            t.happen(Event(type=kind, payload={
                "controller": t.opp.id, "owner_id": t.opp.id, "name": "Demon", "power": 6, "toughness": 6, "zone": ZoneType.BATTLEFIELD,
                "types": {CardType.CREATURE}, "subtypes": {"Demon"}, "is_token": True}))
            t.resolve()
    tokens = [o for o in t.battlefield(t.opp) if o.name == "Demon"]
    assert [o.state.tapped for o in (theirs, land, mine, *tokens)] == [True, False, False, True, True]
    assert (t.life(), t.life(t.opp)) == (23, 20)


@card_test(MTG, "No Witnesses", text_sha="d2654be11b3e18ab0085c8af78ad4e7d557871a58a99ae5f46102cb8a176a48a")
@covers("Each player who controls the most creatures investigates.", "Then destroy all creatures. (To investigate, create "
        "a Clue token. It's an artifact with \"{2}, Sacrifice this token: Draw a card.\")")
def test_no_witnesses_destroys_all_creatures_and_whoever_had_the_most_gets_a_clue():
    for mine, theirs in ((1, 2), (1, 1), (0, 0)):
        t = Table()
        creatures = [t.card(GROUND) for _ in range(mine)] + [t.card(GROUND, owner=t.opp) for _ in range(theirs)]
        t.lands("Plains", 6)
        t.cast(t.card("No Witnesses", ZoneType.HAND))
        with play(t.game):
            t.resolve()
        assert all(c.zone == ZoneType.GRAVEYARD for c in creatures)
        clues = [[o for o in t.battlefield(who) if o.name == "Clue"] for who in (t.you, t.opp)]
        assert [len(c) for c in clues] == [int(mine >= theirs), int(theirs >= mine)]
        if clues[0]:
            assert clues[0][0].card_def.text == "{2}, Sacrifice this token: Draw a card."  # what the bot reads
            top = t.card("Forest", ZoneType.LIBRARY)
            t.activate(clues[0][0], "{2}")
            with play(t.game):
                t.resolve()
            assert top.zone == ZoneType.HAND and clues[0][0].zone != ZoneType.BATTLEFIELD


@card_test(MTG, "Clarion Conqueror", text_sha="b918bcdeb15bd58d9c19fb17da61dca990649066558484c2ebeaa5d069e3354b")
@covers("Flying", "Activated abilities of artifacts, creatures, and planeswalkers can't be activated.")
def test_clarion_conqueror_stops_every_activated_ability_but_a_lands():
    t = Table()
    elves, forest, claw = t.card("Llanowar Elves"), t.card("Forest"), t.card("Hired Claw")
    ugin = t.card("Ugin, Eye of the Storms")
    with play(t.game):
        t.game.emit(map_token(t.you.id, None))
    paper = next(o for o in t.battlefield(t.you) if o.name == "Map")
    offers = lambda card: [a.description for a in t.game.priority_system._get_activatable_abilities(card, t.you.id)]
    mana = lambda: t.game.mana_system.get_untapped_mana_sources(t.you.id)
    assert offers(elves) and offers(ugin) and len(mana()) == 2
    dragon = t.card("Clarion Conqueror", owner=t.opp)
    assert has_ability(dragon, "flying", t.state)
    assert [offers(c) for c in (elves, claw, ugin, paper)] == [[]] * 4 and offers(forest)
    assert len(mana()) == 1
    with play(t.game):
        t.game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": dragon.id}))
    assert offers(elves) and offers(ugin) and len(mana()) == 2
