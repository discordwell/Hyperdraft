"""Foundations cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.queries import get_power, get_toughness
from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

FDN = "src.cards.foundations"
TLA = "src.cards.avatar_tla"

# A flyer whose Flying is printed only in its rules text, and a ground creature.
FLYER = (FDN, "Leonin Skyhunter")
GROUND = (FDN, "Bear Cub")


def _pt(obj, t):
    return get_power(obj, t.state), get_toughness(obj, t.state)


# --- Printed keywords read through has_ability (ENG-ZONE's readers) ---------

def test_empyrean_eagle_pumps_other_printed_flyers_only():
    t = Table()
    eagle = t.card(FDN, "Empyrean Eagle")
    flyer, bear = t.card(*FLYER), t.card(*GROUND)
    assert (_pt(flyer, t), _pt(bear, t), _pt(eagle, t)) == ((3, 3), (2, 2), (2, 3))


def test_two_flyer_lords_on_one_battlefield_each_see_printed_flying():
    # Each lord's P/T query asks has_ability, which walks the live abilities
    # queries; neither lord's filter runs for an abilities probe.
    t = Table()
    eagle = t.card(FDN, "Empyrean Eagle")
    t.card(TLA, "Air Nomad Legacy")
    flyer, bear = t.card(*FLYER), t.card(*GROUND)
    assert _pt(flyer, t) == (4, 4)  # +1/+1 from each
    assert _pt(eagle, t) == (3, 4)  # a 2/3: Air Nomad Legacy's alone
    assert _pt(bear, t) == (2, 2)


# --- Cards wired by MTG-6 ------------------------------------------------------

@card_test(FDN, "Soul-Guide Lantern", text_sha="1b2bcecda3ffe785e74d4d279b5356a914d9b68eaec1df32b6153f5db9cba72b")
@covers("When this artifact enters, exile target card from a graveyard.",
        "{T}, Sacrifice this artifact: Exile each opponent's graveyard.",
        "{1}, {T}, Sacrifice this artifact: Draw a card.")
def test_soul_guide_lantern_exiles_graveyard_cards_or_cycles():
    t = Table()
    theirs = [t.any_card("Mountain", ZoneType.GRAVEYARD, owner=t.opp) for _ in range(3)]
    lantern = t.card(FDN, "Soul-Guide Lantern", ZoneType.HAND)
    t.lands("Plains", 1)
    t.cast(lantern)
    with play(t.game):
        t.resolve(answers=[[theirs[0].id]])
    assert theirs[0].zone == ZoneType.EXILE and lantern.zone == ZoneType.BATTLEFIELD
    with play(t.game):
        t.activate(lantern, "Exile each opponent's graveyard")
        t.resolve()
    assert all(c.zone == ZoneType.EXILE for c in theirs) and lantern.zone == ZoneType.GRAVEYARD

    t = Table()
    t.any_card("Island", ZoneType.LIBRARY)
    lantern = t.card(FDN, "Soul-Guide Lantern")
    t.lands("Plains", 1)
    with play(t.game):
        t.activate(lantern, "Draw a card")
        t.resolve()
    assert len(t.hand()) == 1 and lantern.zone == ZoneType.GRAVEYARD


@card_test(FDN, "Duress", text_sha="f40eaa83b50ede4ae3e3350218cf3da991975363ef1d0336e2dc11a93b1d6c05")
@covers("Target opponent reveals their hand.", "You choose a noncreature, nonland card from it.",
        "That player discards that card.")
def test_duress_takes_a_noncreature_nonland_card_from_the_opponent():
    t = Table()
    t.any_card("Mountain", ZoneType.HAND, owner=t.opp)
    t.card(*GROUND, ZoneType.HAND, owner=t.opp)
    strike = t.card(TLA, "Lightning Strike", ZoneType.HAND, owner=t.opp)
    duress = t.card(FDN, "Duress", ZoneType.HAND)
    t.lands("Swamp", 1)
    t.cast(duress, [t.opp.id])
    offered = []
    with play(t.game):
        t.resolve(answers=[lambda c: offered.extend(o["id"] for o in c.options) or [strike.id]])
    assert offered == [strike.id]
    assert strike.zone == ZoneType.GRAVEYARD and len(t.hand(t.opp)) == 2


@card_test(FDN, "Abrade", text_sha="ad1cf89df23f42a639a4bef3e6003cf7270eebc01cfb9742898df13429b01ec1")
@covers("• Abrade deals 3 damage to target creature.", "• Destroy target artifact.")
def test_abrade_burns_a_creature_or_destroys_an_artifact():
    t = Table()
    bear = t.card(*GROUND, owner=t.opp)
    lantern = t.card(FDN, "Soul-Guide Lantern", owner=t.opp)
    abrade = t.card(FDN, "Abrade", ZoneType.HAND)
    t.lands("Mountain", 2)
    t.cast(abrade)
    offered = []
    with play(t.game):
        t.resolve(answers=[[0], lambda c: offered.extend(o["id"] for o in c.options) or [bear.id]])
    assert offered == [bear.id] and bear.zone == ZoneType.GRAVEYARD

    abrade = t.card(FDN, "Abrade", ZoneType.HAND)
    t.lands("Mountain", 2)
    t.cast(abrade)
    offered.clear()
    with play(t.game):
        t.resolve(answers=[[1], lambda c: offered.extend(o["id"] for o in c.options) or [lantern.id]])
    assert offered == [lantern.id] and lantern.zone == ZoneType.GRAVEYARD


@card_test(FDN, "Vivien Reid", text_sha="593be45ff33801a4332ca099eb1afe7ae3fb65aae91c2c1f1ca6cc40b215879d")
@covers("[Loyalty: 5] +1: Look at the top four cards of your library.",
        "You may reveal a creature or land card from among them and put it into your hand.",
        "Put the rest on the bottom of your library in a random order.",
        "−3: Destroy target artifact, enchantment, or creature with flying.",
        '−8: You get an emblem with "Creatures you control get +2/+2 and have vigilance, trample, and indestructible."')
def test_vivien_reid_digs_for_a_creature_destroys_a_flyer_and_makes_her_emblem():
    from src.engine.queries import has_ability
    t = Table()
    flyer, bear = t.card(*FLYER, owner=t.opp), t.card(*GROUND, owner=t.opp)
    deck = [t.any_card(name, ZoneType.LIBRARY) for name in ("Island", "Bear Cub", "Shock", "Forest", "Swamp")]
    library = t.state.zones[f"library_{t.you.id}"]
    library.objects[:] = [c.id for c in deck]
    vivien = t.card(FDN, "Vivien Reid", ZoneType.HAND)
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
    mine = t.card(*GROUND)
    t.activate(vivien, "-8: You get an emblem")
    t.resolve()
    assert vivien.zone == ZoneType.GRAVEYARD  # 0 loyalty
    assert _pt(mine, t) == (4, 4) and _pt(bear, t) == (2, 2)
    assert all(has_ability(mine, k, t.state) for k in ("vigilance", "trample", "indestructible"))


@card_test(FDN, "Burst Lightning", text_sha="17dac5bb4f99555906182912ad5a200bbe1a0d2f3cd6523564c4871f88e2a54a")
@covers("Kicker {4} (You may pay an additional {4} as you cast this spell.)",
        "Burst Lightning deals 2 damage to any target.",
        "If this spell was kicked, it deals 4 damage instead.")
def test_burst_lightning_deals_2_or_4_when_kicked():
    """The kicker is asked as it is cast (its own CAST, optional_cost_on_cast);
    the cast path's own offer of it is MTG-20's."""
    from src.engine.targeting import Target
    for kick, dealt, tapped in ((True, 4, 5), (False, 2, 1)):
        t = Table()
        burst = t.card(FDN, "Burst Lightning", ZoneType.HAND)
        t.lands("Mountain", 5)
        t.cast(burst)
        asked = []
        t.answer([t.opp.id], lambda c: asked.append(c.prompt) or [kick])  # the target, then the kicker
        assert asked and "kicker {4}" in asked[0]
        with play(t.game):
            t.resolve()
        assert t.life(t.opp) == 20 - dealt, kick
        assert sum(land.state.tapped for land in t.battlefield(t.you)) == tapped

    # A bot with five lands kicks.
    t = Table()
    burst = t.card(FDN, "Burst Lightning", ZoneType.HAND)
    t.lands("Mountain", 5)
    t.game.priority_system.ai_players.add(t.you.id)
    t.cast(burst, [Target(id=t.opp.id, is_player=True)])
    t.resolve()
    assert t.life(t.opp) == 16
