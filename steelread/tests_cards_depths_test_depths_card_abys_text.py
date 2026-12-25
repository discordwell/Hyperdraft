"""An ABYS card's text is rendered from the rules its code runs (DEP-6b).

Each builder in ``abyssal_expanse/_mechanics.py`` carries the sentence its
arguments make, and a card's text is its keywords and its rules' sentences
joined by ``rules_text.render_text``. Computed from the ABYS cards of
``DEPTHS_CARDS``.

Regressions, failing at the wave-5 base (876b24019): 85 ABYS cards printed one
of six placeholder sentences ("Large pressure threat.", ...), Magma Intake and
Apex Sounding printed design notes, and the hand-written texts drifted from
the code (Lantern-Back Colossus's Formation pumps it as well; Glass-Sphere
Observer's ability said it drew).
"""

from __future__ import annotations

import re

import pytest

from src.cards.depths import DEPTHS_CARDS
from src.cards.depths.abyssal_expanse import _mechanics as m
from src.cards.depths.abyssal_expanse.rules_text import render_text
from src.cards.depths.keywords import KEYWORDS, MECHANICS
from src.engine.depths import DepthBand

ABYS = sorted(name for name, card in DEPTHS_CARDS.items() if card.domain == "ABYS")
NOT_RULES = (
    "Large pressure threat.",
    "Formation and escort support.",
    "Scan/minefield support Vessel.",
    "Research scan/draw support.",
    "Salvage attrition Vessel.",
    "Vent/pressure support for the Thermals archetype.",
    "Vanilla",
    "ABYS approximates",
    "simulated",
)


@pytest.mark.parametrize("name", ABYS)
def test_an_abys_card_prints_the_rendering_of_its_rules(name):
    card = DEPTHS_CARDS[name]
    assert card.text == render_text(card)


@pytest.mark.parametrize("name", ABYS)
def test_an_abys_card_prints_no_placeholder_or_design_note(name):
    text = DEPTHS_CARDS[name].text or ""
    assert [note for note in NOT_RULES if note in text] == []


@pytest.mark.parametrize("name", ABYS)
def test_an_abys_card_labels_its_rules_by_the_vocabulary(name):
    """A one-word sentence is a keyword; a rule's label ("Vent:", "Formation 2:") is a mechanic."""
    sentences = re.split(r"(?<=\.) (?=[A-Z{])", DEPTHS_CARDS[name].text or "")
    bare = [s[:-1] for s in sentences if re.fullmatch(r"[A-Z][\w-]*(?: [A-Z][\w-]*)?\.", s)]
    labels = [found.group(1) for s in sentences
              if (found := re.match(r"(?:Your \w+ have )?([A-Za-z][^:{\"]*?)(?: \d+)?: ", s))]
    assert [word for word in bare if word not in KEYWORDS.values()] == []
    assert [label for label in labels if label not in MECHANICS] == []


# ---------------------------------------------------------------------------
# A sentence comes from its builder's arguments, not a copy
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("builder, args, says", [
    ("make_vent_setup", dict(tc=2), "Vent: gain 2 TC."),
    ("make_vent_setup", dict(sc=3, pump=2, draw=1), "Vent: gain 3 SC, +2/+0 until end of turn and draw 1."),
    ("make_salvage_setup", dict(tc=1, sc=2, draw=3), "Salvage: gain 1 TC and 2 SC, and draw 3."),
    ("make_salvage_setup", dict(drone=True), "Salvage: create an Abyss Drone (1/1, Homing) at SURFACE."),
    ("make_pressure_setup", dict(power=2, hull=3), "Pressure: +2/+3."),
    ("make_formation_attack_setup", dict(n=3, power=2, flag_damage=4),
     "Formation 3: +2/+0 until end of turn and deal 4 damage to the enemy Flagship."),
    ("make_formation_attack_setup", dict(n=2, power=1, same_depth_only=False),
     "When this attacks with 2 or more other Vessels of yours, it gets +1/+0 until end of turn."),
    ("make_formation_attack_setup", dict(n=1, power=2, subtype="Leviathan"),
     "Your Leviathans have Formation 1: +2/+0 until end of turn."),
    ("make_scan_etb_setup", dict(count=3, damage_detected=2),
     "When this enters, Scan the 3 opposing Vessels longest in play and deal 2 damage to each."),
    ("make_dive_phase_scan_setup", dict(count=3),
     "At the start of your Dive phase, Scan the enemy Flagship and the 2 opposing Vessels longest in play."),
    ("make_same_depth_lord_setup", dict(subtype="Convoy", power=2, hull=1),
     "Your Convoy Vessels at its band get +2/+1."),
    ("make_depth_end_charge_setup", dict(sc=2, drones=3),
     "At the start of your Surface phase, gain 2 SC and create 3 Abyss Drones (1/1, Homing) at SURFACE."),
    ("make_damage_flagship_draw_setup", dict(), "Whenever this deals combat damage to the enemy Flagship, draw 1."),
    ("make_simple_activated_setup", dict(cost="{2T}", damage=3),
     "{2T}: deal 3 damage to the opposing Vessel with the least hull left, the Flagship included."),
    ("make_simple_activated_setup", dict(cost="{1S}", draw=2, sc=1, once_per_turn=True),
     "{1S}: draw 2 and gain 1 SC. Once each turn."),
    ("make_pressure_count_setup", dict(subtype="Leviathan", cap=2),
     "Your Leviathans get +1/+0 for each of your Vessels at DEEP or CRUSH, up to +2."),
    ("equipment_setup", dict(power=2, hull=3, keywords={"reach", "homing"}),
     "Equipped Vessel gets +2/+3, Homing and Reach."),
    ("action_damage", dict(amount=5), "Deal 5 damage to the opposing Vessel with the least hull left, the Flagship included."),
    ("action_scan_damage", dict(amount=3, count=1), "Scan the enemy Flagship and deal 3 damage to it."),
    ("action_draw_charge", dict(draw=3, sc=2), "Draw 3 and gain 2 SC."),
    ("action_create_drones", dict(count=4), "Create 4 Abyss Drones (1/1, Homing) at SURFACE."),
])
def test_a_builder_says_what_its_arguments_make(builder, args, says):
    assert getattr(m, builder)(**args).depths_text == says


def test_compose_setups_joins_its_parts_in_order():
    rule = m.compose_setups(m.make_pressure_setup(power=1), None, m.make_salvage_setup(draw=2))
    assert rule.depths_text == "Pressure: +1/+0. Salvage: draw 2."


def test_a_granted_ability_says_its_cost_and_effect():
    ability = m.granted_ability(cost="{2S}", tc=3, once_per_turn=True)
    assert (ability["text"], ability["description"]) == ("{2S}: gain 3 TC. Once each turn.", "Gain 3 TC. Once each turn.")
    weapon = m.abys_weapon("Test Valve", cost="{1T}", power_mod=1, granted_activated_abilities=[ability])
    assert weapon.text == 'Equipped Vessel gets +1/+0. Equipped Vessel has "{2S}: gain 3 TC. Once each turn."'


def test_a_mine_says_its_damage_its_band_and_whether_it_detects():
    mine = m.abys_mine("Test Mine", cost="{1T}", damage=6, default_depth=DepthBand.CRUSH, detect_triggering_vessel=True)
    assert mine.text == ("Deals 6 damage to the enemy Vessel that sets it off and detects it. "
                         "Laid at CRUSH unless you choose another band.")


def test_a_rule_without_a_sentence_cannot_make_an_abys_card():
    with pytest.raises(ValueError):
        m.abys_vessel("Test Hull", power=1, hull=1, cost="{1T}", subtypes={"Submarine"},
                      setup_interceptors=lambda obj, state: [])
