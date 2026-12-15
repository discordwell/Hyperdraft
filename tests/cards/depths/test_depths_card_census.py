"""Every Depths card can be created and every Depths spell can be cast (DEP-4);
the cards whose printed text the code does not do are listed (DEP-6b).

Regression, failing at the wave-3 base (7851c1f6f): casting Decoy Buoy raised
``AttributeError: 'CardDefinition' object has no attribute 'get'``. Its effect
passed a ``CardDefinition`` as ``CREATE_TOKEN``'s ``token``, which the handler
reads as a dict. It was the only one of the 330 cards whose creation or cast
raised.

``UNDONE`` is the census of DEP-6b: every Depths card, SUBS and ABYS, whose
printed text the code does not do, with why, found by running each card in the
rig (``depths_card_rig``) through its canonical events. A served deck holds
none of them but Skipjack Drone, whose served text this unit may not change.
Fix a card, then take it off the list.
"""

from __future__ import annotations

import pytest

from depths_card_rig import battlefield, new_game, put
from src.cards.depths import DEPTHS_CARDS
from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS
from src.engine import depths
from src.engine.depths import DepthBand, parse_charge_cost
from src.engine.types import ZoneType

ZONES = (ZoneType.HAND, ZoneType.LIBRARY, ZoneType.GRAVEYARD, ZoneType.BATTLEFIELD)
SPELLS = sorted(name for name, card in DEPTHS_CARDS.items() if getattr(card, "cast_effect_fn", None))


def test_decoy_buoy_makes_a_decoy_vessel_at_surface():
    game, me, _opp = new_game()
    me.tc = 1
    buoy = put(game, me, "Decoy Buoy", ZoneType.HAND)
    before = {obj.id for obj in battlefield(game)}

    ok, message, _events = depths.cast_spell(game, me.id, card_id=buoy.id)

    made = [obj for obj in battlefield(game) if obj.id not in before]
    assert (ok, message) == (True, "Spell cast")
    assert len(made) == 1
    decoy = made[0]
    assert depths.is_vessel(decoy)
    assert decoy.name == "Decoy"
    assert "Decoy" in decoy.characteristics.subtypes
    assert (decoy.characteristics.power, decoy.characteristics.toughness) == (0, 2)
    assert decoy.state.depth_band is DepthBand.SURFACE
    assert decoy.state.is_token
    assert decoy.controller == me.id
    assert buoy.zone == ZoneType.GRAVEYARD


@pytest.mark.parametrize("name", sorted(DEPTHS_CARDS))
def test_every_card_is_created_in_every_zone(name):
    for zone in ZONES:
        game, me, _opp = new_game()
        obj = put(game, me, name, zone)
        assert obj.zone == zone


@pytest.mark.parametrize("name", SPELLS)
def test_every_spell_is_cast_with_a_vessel_on_each_side(name):
    # A targeted card (depths_target) is sent a legal target, an X card X=1
    # (DEP-6); the others are sent the opposing Raider, which they ignore.
    game, me, opp = new_game()
    me.tc = me.sc = 10
    target = put(game, opp, "Coastal Raider", band=DepthBand.SURFACE)
    put(game, opp, "Escort Carrier", band=DepthBand.PERISCOPE)
    put(game, me, "Pack Runner", band=DepthBand.MID)
    put(game, me, "Pilot Cadet", band=DepthBand.SURFACE)
    spell = put(game, me, name, ZoneType.HAND)
    spec = getattr(spell.card_def, "depths_target", None)
    if spec:
        target = next(obj for obj in battlefield(game)
                      if depths.target_refusal(game.state, me.id, spell, obj.id, spec) is None)
    x = {"x": 1} if parse_charge_cost(spell.characteristics.mana_cost).x_pool else {}

    ok, message, _events = depths.cast_spell(game, me.id, card_id=spell.id, targets=[target.id], **x)

    assert ok, message
    assert spell.zone != ZoneType.HAND


# ---------------------------------------------------------------------------
# The census (DEP-6b): cards whose printed text the code does not do
# ---------------------------------------------------------------------------

DIRECT_WRITE = "works, but by writing the state directly: no event, no log line, no trigger"
UNDONE: dict[str, str] = {
    # Does nothing it prints.
    "Bathyscaphe Pilot": "no setup: an equipped Vessel's dive still costs 1 Sonar",
    "Dive Master": "sets depths_dive_cost_zero, which the engine never reads: a dive still costs 1 Sonar",
    "Deep Vector Doctrine": "registers nothing: the first dive each turn still costs 1 Sonar",
    "Thermocline Cloak": "no setup: the detection cost of the equipped Vessel is unchanged",
    "Cold-Water Engineer": "registers nothing: a Crush-Dive still fires once",
    "Helm Officer": "registers nothing; every Vessel may already fire from a shallower band",
    "Hydrophone Operator": "its Dive-phase trigger emits PRIORITY_PASS, which does nothing; no card is looked at",
    "Kriegsmarine Banner": "clears summoning sickness as the Submarine enters, then deploy_vessel sets it again: "
                           "a Submarine deployed this turn still cannot attack",
    "Line Ahead Doctrine": "a Doctrine has no band (depth_band None), so no Vessel is at its band: it boosts nothing",
    "Scuba Saboteur": "its death trigger emits MAY_SACRIFICE, which nothing handles: no Mine is put in play",
    # Does other than it prints.
    "Strike Group Bonsai": "taps both target Drones, so neither attacks; no combined strike",
    "Coordinated Strike": "gives +1/+0 until end of turn, not Wolfpack 1 (and untaps by writing tapped directly)",
    "Hangar Tech": "the extra Drone goes to every Carrier you control, not only the equipped one",
    "Catapult Officer": "the extra Drone goes to every Carrier you control, not only the equipped one",
    "Drone Catapult": "the extra Drone goes to every Carrier you control, not only the equipped one",
    # Names a choice no Depths path asks.
    "Skipjack Drone": "creates the Drone for free and asks nothing: the {1T} is never paid",
    "Black Sea Veteran": "no path asks for the target: it detects the undetected opposing Vessel longest in play",
    "Implosion Strike": "no path asks which Vessel to sacrifice: the card takes your Vessel at DEEP with the most hull",
    "Kamikaze Run": "no path asks which Drone to sacrifice: the card takes your Drone with the least power",
    "Dive Order": "no path asks which Vessels: your 2 shallowest dive",
    "Surface Order": "no path asks which Vessels: your 2 deepest surface",
    "Dönitz's Recall": "no path asks which Submarines: the 2 tapped ones longest in play untap",
    "Bridge Logbook": "its scry leaves a choice (PendingChoice) no Depths path answers: the library stays as it was",
    # Works by a direct write.
    "Periscope Sweep": DIRECT_WRITE + " (tapped)",
    "Reload at Dock": DIRECT_WRITE + " (damage, tapped)",
    "Repair Crew": DIRECT_WRITE + " (damage)",
    "Acoustic Camouflage": DIRECT_WRITE + " (abilities, detected)",
    "Hangar Bay Doctrine": DIRECT_WRITE + " (a per-player Drone bonus in turn_data)",
    "Carrier Battle Group": DIRECT_WRITE + " (a per-player Drone bonus in turn_data)",
}
SERVED = ("SUBS_wolfpack", "SUBS_silent_hunter", "SUBS_carrier", "SUBS_deep_strike")
# A served card in UNDONE: its served text is DEP-6's, which this unit may not change.
SERVED_AND_UNDONE = {"Skipjack Drone"}
FIXED_BY_DEP_6B = ("Echo Repeater", "Loaded Tubes", "Magma Intake", "Glass-Sphere Observer",
                   "Leviathan Wake", "Apex Sounding")


def test_every_undone_card_is_a_depths_card():
    assert sorted(set(UNDONE) - set(DEPTHS_CARDS)) == []


def test_no_served_deck_holds_an_undone_card_but_the_known_one():
    served = {card.name for deck in SERVED for card in SUBS_STARTER_DECKS[deck]()}
    assert served & set(UNDONE) == SERVED_AND_UNDONE


def test_no_card_fixed_by_dep_6b_is_undone():
    assert [name for name in FIXED_BY_DEP_6B if name in UNDONE] == []
