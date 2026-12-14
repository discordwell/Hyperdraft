"""The Magic cast path (MTG-6b): flash read once, a hand-tapped land's spend
restriction, modal spells offered only when castable, Spree as printed, warp
end to end, a land played from exile, the costs a person pays by hand, and
waterbend's help.

Each test drives the engine's own path, as a session or a bot does:
``PrioritySystem.get_legal_actions``, ``_execute_action``, the priority loop
and ``Game.submit_choice``, through the Magic card tests' table
(tests/cards/mtg/mtg_card_kit.py).
"""
from __future__ import annotations

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent / "cards" / "mtg"))

from mtg_card_kit import Table  # noqa: E402
from src.engine import ActionType, PlayerAction  # noqa: E402
from src.engine.types import ZoneType  # noqa: E402

EOE = "src.cards.edge_of_eternities"
LCI = "src.cards.lost_caverns_ixalan"
TLA = "src.cards.avatar_tla"


def _casts(t: Table, obj, player=None) -> list:
    return [la for la in t.legal(player) if la.type == ActionType.CAST_SPELL and la.card_id == obj.id]


def _execute(t: Table, player, **action) -> list:
    return t._run(t.game.priority_system._execute_action(PlayerAction(player_id=player.id, **action)))


# ---------------------------------------------------------------------------
# Step 2: one reading of flash and of a hand-tapped land's restriction
# ---------------------------------------------------------------------------


def test_a_card_that_prints_flash_is_offered_at_instant_speed_and_one_that_does_not_is_not():
    """A guard: both hold at the base too. Flash is read once, from the
    printed keyword line (queries.printed_keywords)."""
    t = Table()
    iceberg = t.card(TLA, "Aang's Iceberg", ZoneType.HAND)  # "Flash" on its own line
    ascension = t.card(TLA, "Airbender Ascension", ZoneType.HAND)  # no flash
    t.lands("Plains", 3)
    t.game.turn_manager.turn_state.active_player_id = t.opp.id  # the opponent's turn
    t.state.active_player = t.opp.id
    assert _casts(t, iceberg)
    assert _casts(t, ascension) == []


def test_cavern_of_souls_tapped_by_hand_pays_for_a_creature_spell_of_its_chosen_type_only():
    t = Table()
    cavern = t.card(LCI, "Cavern of Souls")
    cavern.state.chosen_type = "Elf"
    elf = t.any_card("Llanowar Elves", ZoneType.HAND)
    insect = t.card(EOE, "Gene Pollinator", ZoneType.HAND)
    t.activate(cavern, "Add {G}")
    assert _casts(t, insect) == []
    assert _casts(t, elf), [la.description for la in t.legal()]
    t.cast(elf)
    t.resolve()
    assert elf.zone == ZoneType.BATTLEFIELD


# ---------------------------------------------------------------------------
# Step 3: a modal spell is offered only when it can be cast
# ---------------------------------------------------------------------------

FDN = "src.cards.foundations"
DSK = "src.cards.duskmourn"
_EVERY_MODE_TARGETS = [(FDN, "Abrade"), (EOE, "Archenemy's Charm"), (DSK, "Get Out")]


def _modal_table(module: str, name: str):
    t = Table()
    spell = t.card(module, name, ZoneType.HAND)
    for basic in ("Plains", "Island", "Swamp", "Mountain", "Forest"):
        t.lands(basic, 3)
    return t, spell


@pytest.mark.parametrize(("module", "name"), _EVERY_MODE_TARGETS)
def test_a_modal_spell_whose_every_mode_targets_is_not_offered_with_nothing_to_target(module, name):
    t, spell = _modal_table(module, name)
    assert _casts(t, spell) == []


@pytest.mark.parametrize(("module", "name"), _EVERY_MODE_TARGETS)
def test_a_modal_spell_is_offered_once_one_mode_has_a_target(module, name):
    t, spell = _modal_table(module, name)
    t.any_card("Grizzly Bears")  # a creature you own and control
    assert [la.description for la in _casts(t, spell)] == [f"Cast {name}"]


def test_a_modal_spell_with_an_untargeted_mode_is_offered_with_nothing_to_target():
    """A guard: it holds at the base too. Iroh's Demonstration's "1 damage to
    each creature your opponents control" needs no target."""
    t, spell = _modal_table(TLA, "Iroh's Demonstration")
    assert [la.description for la in _casts(t, spell)] == ["Cast Iroh's Demonstration"]
