"""How a Magic spell resolves, on the engine's play path (MTG-18, wave 4).

Each test casts through `PrioritySystem._execute_action` and resolves through
`run_priority_loop`, with the table of tests/cards/mtg/mtg_card_kit.py.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / "cards" / "mtg"))

from mtg_card_kit import Table  # noqa: E402

from src.engine import EventType  # noqa: E402
from src.engine.game import make_instant, make_sorcery  # noqa: E402
from src.engine.types import ZoneType  # noqa: E402

EOE = "src.cards.edge_of_eternities"
FDN = "src.cards.foundations"
TDM = "src.cards.tarkir_dragonstorm"
ECL = "src.cards.lorwyn_eclipsed"
TLA = "src.cards.avatar_tla"


def _events_from(t: Table, act) -> list:
    """The events the pipeline processed while `act()` ran."""
    start = len(t.state.event_log)
    act()
    return t.state.event_log[start:]


# --- A permanent spell resolves by entering ---------------------------------

def test_quantum_riddler_enters_once_and_draws_only_on_entering():
    """The stack ran Quantum Riddler's text as a spell (a DRAW for "draw a
    card") before it entered; now it only enters, and its enters trigger draws."""
    t = Table()
    for name in ("Plains", "Swamp", "Forest"):  # more than one card: no Riddler bonus draw
        t.any_card(name, ZoneType.HAND)
    for _ in range(4):
        t.any_card("Island", ZoneType.LIBRARY)
    riddler = t.card(EOE, "Quantum Riddler", ZoneType.HAND)
    t.lands("Island", 5)
    t.cast(riddler)
    assert t.game.priority_system.stack.get_items()[-1].resolve_fn is None
    events = _events_from(t, t.resolve)
    enters = [i for i, e in enumerate(events) if e.type == EventType.ZONE_CHANGE
              and e.payload.get("object_id") == riddler.id
              and e.payload.get("to_zone_type") == ZoneType.BATTLEFIELD]
    assert len(enters) == 1
    assert [e.type for e in events[:enters[0]] if e.source == riddler.id] == []
    assert riddler.zone == ZoneType.BATTLEFIELD
    assert len(t.hand()) == 4


def test_vivien_reid_enters_with_her_loyalty_and_destroys_nothing():
    """Vivien Reid ran the text resolver's destroy as she resolved, and with no
    loyalty she died on entering; now she enters with 5 loyalty, and the
    opponent's flyer is untouched."""
    t = Table()
    flyer = t.any_card("Serra Angel", owner=t.opp)
    vivien = t.card(FDN, "Vivien Reid", ZoneType.HAND)
    t.lands("Forest", 5)
    t.cast(vivien)
    assert t.game.priority_system.stack.get_items()[-1].resolve_fn is None
    t.resolve()
    assert vivien.zone == ZoneType.BATTLEFIELD
    assert vivien.state.counters.get("loyalty") == 5
    assert flyer.zone == ZoneType.BATTLEFIELD


def test_unholy_annex_and_sentinel_make_no_token_as_they_resolve():
    """The text resolver made a stray token as each resolved: Unholy Annex a
    Demon (its unlocked door's text) and Sentinel of the Nameless City a
    second Map beside its own enters trigger's."""
    t = Table()
    annex = t.card("src.cards.duskmourn", "Unholy Annex", ZoneType.HAND)
    t.lands("Swamp", 3)
    t.cast(annex)
    t.resolve()
    assert annex.zone == ZoneType.BATTLEFIELD
    assert [o.name for o in t.battlefield() if "Token" in o.name] == []

    t = Table()
    sentinel = t.card("src.cards.lost_caverns_ixalan", "Sentinel of the Nameless City", ZoneType.HAND)
    t.lands("Forest", 3)
    t.cast(sentinel)
    t.resolve()
    assert [o.name for o in t.battlefield() if "Token" in o.name] == ["Map Token"]  # its enters trigger's


def test_an_instant_with_no_resolve_still_resolves_by_its_text():
    """A guard, passing at the base and after: only permanent spells lost the
    stack's text resolver; an instant with no resolve of its own keeps it."""
    probe = make_instant(name="Probe Muster", mana_cost="{W}",
                         text="Create a 1/1 white Soldier creature token.")
    t = Table()
    spell = t._create(probe, ZoneType.HAND, None)
    t.lands("Plains", 1)
    t.cast(spell)
    assert t.game.priority_system.stack.get_items()[-1].resolve_fn is not None
    t.resolve()
    assert [o.name for o in t.battlefield(t.you) if o.state.is_token] == ["Soldier Token"]
    assert spell.zone == ZoneType.GRAVEYARD


# --- A spell's resolve is handed its X --------------------------------------

def test_a_resolve_that_takes_x_value_gets_the_x_it_was_cast_with():
    """The stack item held X and resolve_top never passed it."""
    seen = []

    def resolve(targets, state, x_value=None):
        seen.append(x_value)
        return []

    probe = make_sorcery(name="Probe X", mana_cost="{X}{R}", text="Probe X does nothing.", resolve=resolve)
    t = Table()
    spell = t._create(probe, ZoneType.HAND, None)
    t.lands("Mountain", 4)
    t.cast(spell, x=3)
    t.resolve()
    assert seen == [3]


def test_natures_rhythm_reads_its_x_from_the_stack():
    """Nature's Rhythm cast for X=2 offers only the creature of mana value 2,
    through the play path, and has no cast-time copy of X (the interceptor
    that wrote it onto the card is deleted: its definition has no setup)."""
    t = Table()
    bear = t.any_card("Grizzly Bears", ZoneType.LIBRARY)  # mana value 2
    t.any_card("Fire Elemental", ZoneType.LIBRARY)  # mana value 5
    rhythm = t.card(TDM, "Nature's Rhythm", ZoneType.HAND)
    assert rhythm.card_def.setup_interceptors is None
    t.lands("Forest", 4)
    t.cast(rhythm, x=2)
    offered = []
    t.resolve(answers=[lambda c: offered.extend(o.get("id", o) if isinstance(o, dict) else o
                                                for o in c.options) or [bear.id]])
    assert offered == [bear.id]
    assert bear.zone == ZoneType.BATTLEFIELD


# --- A modal spell keeps every pick -----------------------------------------

def test_a_modal_mode_that_targets_two_creatures_gets_both():
    """make_modal_resolve kept only the first pick of a requirement that takes two."""
    from src.cards.interceptor_helpers import ModeSpec, make_modal_resolve
    from src.engine.targeting import TargetFilter, TargetRequirement
    from src.engine.types import CardType
    got = []

    def both(state, caster_id, spell_id, targets=None):
        got.append([t.id for t in targets or [] if t is not None])
        return []

    probe = make_sorcery(
        name="Probe Modal", mana_cost="{R}", text="Choose one —\n• Two target creatures.\n• Nothing.",
        resolve=make_modal_resolve("Probe Modal", [
            ModeSpec("two target creatures", both, target_requirement=TargetRequirement(
                filter=TargetFilter(types={CardType.CREATURE}), count=2, label="two target creatures")),
            ModeSpec("nothing", lambda state, caster_id, spell_id: []),
        ]))
    t = Table()
    first, second = t.any_card("Grizzly Bears", owner=t.opp), t.any_card("Grizzly Bears", owner=t.opp)
    spell = t._create(probe, ZoneType.HAND, None)
    t.lands("Mountain", 1)
    t.cast(spell)
    t.resolve(answers=[[0], [first.id, second.id]])
    assert got == [[first.id, second.id]]


# --- An extra land play the turn it arrives ---------------------------------

def _explorer(t: Table):
    """A test-built creature with "You may play an additional land on each of your turns."."""
    from src.cards.interceptor_helpers import make_additional_land_play
    from src.engine.game import make_creature
    card = make_creature(name="Probe Explorer", power=1, toughness=1, mana_cost="{G}",
                         text="You may play an additional land on each of your turns.",
                         setup_interceptors=lambda obj, state: [make_additional_land_play(obj, 1)])
    return t._create(card, ZoneType.HAND, None)


def test_an_extra_land_play_works_the_turn_its_permanent_enters():
    """make_additional_land_play granted the play only from the next TURN_START."""
    t = Table()
    first, second = t.any_card("Forest", ZoneType.HAND), t.any_card("Forest", ZoneType.HAND)
    t.lands("Forest", 1)
    t.play_land(first)
    assert t.offered(second) == []  # one land a turn
    explorer = _explorer(t)
    t.cast(explorer)
    t.resolve()
    assert explorer.zone == ZoneType.BATTLEFIELD
    assert [la.description for la in t.offered(second)] == ["Play Forest"]
    t.play_land(second)
    assert second.zone == ZoneType.BATTLEFIELD


def test_an_extra_land_play_leaves_with_its_permanent():
    """Granted on arrival, the extra play is taken back when the permanent
    leaves that turn, and the allowance never drops below one land."""
    from src.engine import Event
    t = Table()
    first, second = t.any_card("Forest", ZoneType.HAND), t.any_card("Forest", ZoneType.HAND)
    t.lands("Forest", 1)
    explorer = _explorer(t)
    t.cast(explorer)
    t.resolve()
    t.play_land(first)
    assert t.offered(second) != []
    t.game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": explorer.id}))
    t.resolve()
    assert explorer.zone == ZoneType.GRAVEYARD
    assert t.offered(second) == []
    assert t.state.lands_allowed_this_turn == 1


# --- Ward lets the spell's controller pay -----------------------------------

def _warded_bear_and_their_shock(t: Table, *, bot: bool = False):
    """Your 2/2 with "Ward {2}" (make_ward), and the opponent, active with
    three Mountains, casting Shock at it: two Mountains stay open. The ward
    triggers as Shock's target is chosen; with ``bot`` the opponent is an AI
    seat by then."""
    from src.cards.interceptor_helpers import make_ward
    from src.engine.game import make_creature
    warded = make_creature(name="Probe Warded Bear", power=2, toughness=2, mana_cost="{1}{G}", text="Ward {2}",
                           setup_interceptors=lambda obj, state: [make_ward(obj, mana_cost="{2}")])
    bear = t._create(warded, ZoneType.BATTLEFIELD, None)
    lands = t.lands("Mountain", 3, owner=t.opp)
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.state.active_player = t.opp.id
    shock = t.any_card("Shock", ZoneType.HAND, owner=t.opp)
    t.cast(shock, player=t.opp)
    if bot:
        t.game.priority_system.ai_players.add(t.opp.id)
    t.answer([bear.id])
    return bear, shock, lands


def _ward_asked(t: Table) -> list:
    return [c for c in t.asked if [o.get("id") for o in c.options] == ["pay", "decline"]]


def test_ward_asks_the_caster_and_a_paid_shock_resolves():
    """make_ward countered an opponent's spell with no chance to pay."""
    t = Table()
    bear, shock, lands = _warded_bear_and_their_shock(t)
    t.resolve(answers=[["pay"]])
    assert [c.player for c in _ward_asked(t)] == [t.opp.id]
    assert all(land.state.tapped for land in lands)  # one for Shock, two for ward
    assert (shock.zone, bear.zone) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD)  # Shock resolved


def test_ward_counters_a_shock_whose_caster_declines():
    t = Table()
    bear, shock, lands = _warded_bear_and_their_shock(t)
    t.resolve(answers=[["decline"]])
    assert len(_ward_asked(t)) == 1
    assert sum(land.state.tapped for land in lands) == 1
    assert (shock.zone, bear.zone) == (ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)  # countered


def test_a_bot_caster_pays_ward_when_it_can():
    t = Table()
    bear, shock, lands = _warded_bear_and_their_shock(t, bot=True)
    t.resolve()
    assert all(land.state.tapped for land in lands)
    assert bear.zone == ZoneType.GRAVEYARD


# --- "Counter target spell unless its controller pays", through the helper --

def _their_bear_on_the_stack(t: Table, open_lands: int):
    """The opponent, active, casts Bear Cub ({1}{G}) and keeps `open_lands`
    Forests untapped; you have priority with Islands."""
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.state.active_player = t.opp.id
    lands = t.lands("Forest", 2 + open_lands, owner=t.opp)
    bear = t.card(FDN, "Bear Cub", ZoneType.HAND, owner=t.opp)
    t.cast(bear, player=t.opp)
    return bear, lands


def test_confounding_riddle_counters_only_an_unpaid_spell():
    """Confounding Riddle's counter mode countered with no chance to pay {4}."""
    t = Table()
    bear, lands = _their_bear_on_the_stack(t, open_lands=4)
    t.lands("Island", 3)
    t.cast(t.card("src.cards.lost_caverns_ixalan", "Confounding Riddle", ZoneType.HAND))
    t.resolve(answers=[[1], [bear.id], ["pay"]])
    assert bear.zone == ZoneType.BATTLEFIELD
    assert all(land.state.tapped for land in lands)


def test_dispelling_exhale_counters_only_an_unpaid_spell():
    """Dispelling Exhale countered with no chance to pay {2} (its resolve also
    read a choice field its own resolve never set, and raised)."""
    t = Table()
    bear, lands = _their_bear_on_the_stack(t, open_lands=2)
    t.lands("Island", 2)
    t.cast(t.card(TDM, "Dispelling Exhale", ZoneType.HAND))
    t.answer([bear.id])
    t.resolve(answers=[["pay"]])
    assert bear.zone == ZoneType.BATTLEFIELD
    assert all(land.state.tapped for land in lands)

    t = Table()
    bear, lands = _their_bear_on_the_stack(t, open_lands=2)
    t.lands("Island", 2)
    t.cast(t.card(TDM, "Dispelling Exhale", ZoneType.HAND))
    t.answer([bear.id])
    t.resolve(answers=[["decline"]])
    assert bear.zone == ZoneType.GRAVEYARD


def test_phantom_interference_counter_mode_counters_only_an_unpaid_spell():
    """Phantom Interference's +{1} mode countered with no chance to pay {2}.
    Its mode's effect is run directly: Spree's cast-time targets are MTG-6b's."""
    from src.cards.outlaws_thunder_junction import _PHANTOM_INTERFERENCE_MODES
    t = Table()
    bear, lands = _their_bear_on_the_stack(t, open_lands=2)
    spell = t.card("src.cards.outlaws_thunder_junction", "Phantom Interference", ZoneType.STACK)
    counter = next(m for m in _PHANTOM_INTERFERENCE_MODES if m.targets_required)
    events = counter.effect_fn(spell, t.state, [bear.id])
    assert events == [] and t.state.pending_choice.player == t.opp.id
    t.resolve(answers=[["pay"]])
    assert bear.zone == ZoneType.BATTLEFIELD
    assert all(land.state.tapped for land in lands)


def test_hexing_squelchers_2_life_ward_is_asked_through_the_helper():
    """Hexing Squelcher (Mono-Red x4) asked for its ward payment in its own
    code; its ward, on it and on your other creatures, is counter_unless_paid's
    pay-or-decline choice now."""
    t = Table()
    t.card(ECL, "Hexing Squelcher")
    bear = t.card(FDN, "Bear Cub")
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.state.active_player = t.opp.id
    t.lands("Mountain", 1, owner=t.opp)
    strike = t.card(TLA, "Lightning Strike", ZoneType.HAND, owner=t.opp)
    t.lands("Mountain", 1, owner=t.opp)
    t.cast(strike, [bear.id], player=t.opp)
    t.resolve(answers=[["pay"]])
    assert [c.player for c in _ward_asked(t)] == [t.opp.id]
    assert (t.life(t.opp), bear.zone) == (18, ZoneType.GRAVEYARD)


# --- Served cards draw from the game's RNG ----------------------------------

def _tersa_exiles(global_seed: int) -> list[str]:
    import random
    from src.engine import Event
    t = Table()
    t.state.rng_seed = 7
    tersa = t.card(TDM, "Tersa Lightshatter")
    grave = [t.any_card(name, ZoneType.GRAVEYARD) for name in
             ("Plains", "Island", "Swamp", "Mountain", "Forest", "Wastes", "Shock", "Bear Cub")]
    random.seed(global_seed)
    t.game.emit(Event(type=EventType.ATTACK_DECLARED,
                      payload={"attacker_id": tersa.id, "defending_player": t.opp.id}))
    t.resolve()
    return [c.name for c in grave if c.zone == ZoneType.EXILE]


def _consult_bottoms(global_seed: int) -> list[str]:
    import random
    t = Table()
    t.state.rng_seed = 7
    deck = [t.any_card(name, ZoneType.LIBRARY) for name in ("Plains", "Island", "Swamp", "Mountain", "Forest", "Wastes")]
    library = t.state.zones[f"library_{t.you.id}"]
    library.objects[:] = [c.id for c in deck]
    charts = t.card(EOE, "Consult the Star Charts", ZoneType.HAND)
    t.lands("Island", 6)
    for land in t.battlefield(t.you)[2:]:
        land.state.tapped = True  # two open: no kicker
    t.cast(charts)
    random.seed(global_seed)
    t.resolve(answers=[[deck[0].id]])
    return [t.state.objects[oid].name for oid in library.objects]


def test_tersas_random_card_repeats_under_one_seed():
    """Tersa Lightshatter's "exile a card at random" drew from the global random."""
    first = _tersa_exiles(1)
    assert len(first) == 1
    assert _tersa_exiles(2) == first


def test_consult_the_star_charts_random_order_repeats_under_one_seed():
    """Consult the Star Charts' "in a random order" drew from the global random."""
    first = _consult_bottoms(1)
    assert len(first) == 5
    assert _consult_bottoms(2) == first
