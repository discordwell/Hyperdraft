"""Depths plays by one set of rules, and the ``?`` sheet states them (DEP-2).

Regressions, each failing at the wave-2 base (8ced7db79):

- Two detection tables disagreed on PERISCOPE: ``depths.detection_cost`` said
  1 Sonar, combat charged 2.
- The fleet-wipe loss could not fire: ``count_vessels`` counted the Flagship,
  so a player left with nothing but a Flagship had 1 Vessel and played on.
- Wolfpack counted only the attackers declared before each one: three Pack
  Runners got +0, +1 and +1, and a Pack Leader declared first pumped nobody.
- A refused payment said "Cannot pay deploy cost", not what was short.
- The mode adapter's factories swallowed every exception: the combat factory
  called ``DepthsCombatManager(state)``, which raises TypeError, and fell back
  to MTG's manager; a broken turn manager fell back to MTG's turn manager.
- The ``?`` sheet said a fleet wipe wins, that oxygen ticks down and that a
  depth charge fired at Mid "can't reach Crush at all", and left out the
  empty-deck loss.
"""

from __future__ import annotations

import copy
from pathlib import Path

import pytest

from src.engine import depths, depths_combat
from src.engine.depths import DepthBand, setup_depths_player
from src.engine.game import Game
from src.engine.queries import get_power
from src.engine.types import ZoneType


def _card(name: str):
    from src.cards.depths import SUBS_CARDS

    return SUBS_CARDS[name]


def _two_seat_game():
    """Both seats set up with the Wolfpack deck (5 cards drawn) and a Flagship at PERISCOPE.

    A real deck, because drawing the opening hand from an empty one loses the game.
    """
    from src.cards.depths.submarine_fleet.decks import make_subs_flagship, make_subs_wolfpack_deck

    game = Game(mode="depths")
    seats = [game.add_player("A"), game.add_player("B")]
    for player in seats:
        setup_depths_player(game, player, make_subs_wolfpack_deck(), make_subs_flagship(f"{player.name} Flagship"))
    assert not any(player.has_lost for player in seats)
    return game, seats[0], seats[1]


def _put(game, owner, name: str, zone: ZoneType, band: DepthBand | None = None):
    card_def = _card(name)
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner.id,
        zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics),
        card_def=card_def,
    )
    if band is not None:
        obj.state.depth_band = band
        obj.state.summoning_sickness = False
    return obj


# ---------------------------------------------------------------------------
# One detection table
# ---------------------------------------------------------------------------

def test_combat_reads_the_one_detection_table(monkeypatch):
    """Combat keeps no detection table of its own (DEP-6 dropped the unused
    copy it imported): a change to the engine's one table is what combat charges."""
    assert not hasattr(depths_combat, "DETECTION_DIFFICULTY")
    game, _, enemy = _two_seat_game()
    vessel = _put(game, enemy, "Coastal Raider", ZoneType.BATTLEFIELD, DepthBand.DEEP)  # no Silent Running
    before = depths_combat.detection_cost(vessel, game.state)
    monkeypatch.setitem(depths.DETECTION_DIFFICULTY, DepthBand.DEEP, depths.DETECTION_DIFFICULTY[DepthBand.DEEP] + 5)
    assert depths_combat.detection_cost(vessel, game.state) == before + 5


def test_detection_costs_one_two_two_three_four_in_the_engine_and_in_combat():
    game, _, enemy = _two_seat_game()
    engine, combat = {}, {}
    for band in DepthBand:
        vessel = _put(game, enemy, "Coastal Raider", ZoneType.BATTLEFIELD, band)  # no Silent Running
        engine[band.name] = depths.detection_cost(band)
        combat[band.name] = depths_combat.detection_cost(vessel, game.state)

    assert engine == combat
    assert list(engine.values()) == [1, 2, 2, 3, 4]


def test_silent_running_costs_one_more_to_detect():
    game, _, enemy = _two_seat_game()
    for band in DepthBand:
        vessel = _put(game, enemy, "Periscope Recon", ZoneType.BATTLEFIELD, band)  # Silent Running
        assert depths_combat.detection_cost(vessel, game.state) == depths.detection_cost(band) + 1


# ---------------------------------------------------------------------------
# The fleet-wipe loss
# ---------------------------------------------------------------------------

def _only_a_flagship_left():
    """Player A's hand and library emptied into the graveyard, as ``probe_scuttle`` does."""
    game, player, _ = _two_seat_game()
    for key in (f"library_{player.id}", f"hand_{player.id}"):
        zone = game.state.zones[key]
        for oid in list(zone.objects):
            game.state.objects[oid].zone = ZoneType.GRAVEYARD
        zone.objects.clear()
    return game, player


def _check_loss(player, state) -> bool:
    return depths._depths_mode_adapter_class()().check_loss(player, state)


def test_a_player_with_nothing_but_a_flagship_loses():
    game, player = _only_a_flagship_left()

    assert depths.get_flagship(player.id, game.state) is not None
    assert depths.count_vessels(player.id, game.state) == 0
    assert _check_loss(player, game.state) is True


def test_one_vessel_left_in_the_library_keeps_the_player_in():
    game, player = _only_a_flagship_left()
    _put(game, player, "Coastal Raider", ZoneType.LIBRARY)

    assert depths.count_vessels(player.id, game.state) == 1
    assert _check_loss(player, game.state) is False


# ---------------------------------------------------------------------------
# Wolfpack counts the whole attack
# ---------------------------------------------------------------------------

def _declare_together(names: list[str]) -> tuple[list, object]:
    """Put ``names`` ready at SURFACE for player A and declare them all at B's Flagship."""
    game, attacker, defender = _two_seat_game()
    game.state.active_player = attacker.id
    vessels = [_put(game, attacker, name, ZoneType.BATTLEFIELD, DepthBand.SURFACE) for name in names]
    flagship = depths.get_flagship(defender.id, game.state)
    specs = [depths_combat.AttackerSpec(v.id, flagship.id, DepthBand.SURFACE) for v in vessels]

    ok, _, accepted = depths_combat.DepthsCombatManager().declare_attackers(game.state, specs)
    assert ok and len(accepted) == len(names)
    return vessels, game.state


def _printed_power(name: str) -> int:
    return _card(name).characteristics.power


def test_three_pack_runners_each_get_plus_one():
    names = ["Pack Runner"] * 3  # Wolfpack 1: +1 power EOT.
    vessels, state = _declare_together(names)

    assert [get_power(v, state) for v in vessels] == [_printed_power(n) + 1 for n in names]


def test_pack_leader_declared_first_pumps_the_whole_pack():
    # Wolfpack 2: your attacking Submarines get +1 power EOT.
    names = ["Pack Leader U-99", "U-Boat Wolf-cub", "U-Boat Wolf-cub"]
    vessels, state = _declare_together(names)

    assert [get_power(v, state) for v in vessels] == [_printed_power(n) + 1 for n in names]


# ---------------------------------------------------------------------------
# A refused payment says what is short
# ---------------------------------------------------------------------------

def test_a_deploy_short_of_torpedo_says_what_it_needs():
    game, player, _ = _two_seat_game()
    raider = _put(game, player, "Coastal Raider", ZoneType.HAND)  # {2T}
    player.tc, player.sc = 1, 0

    result = depths.deploy_vessel(game, player.id, card_id=raider.id)

    assert result == (False, "Needs 2T, you have 1T", [])
    assert raider.zone == ZoneType.HAND
    assert raider.id in game.state.zones[f"hand_{player.id}"].objects
    assert (player.tc, player.sc) == (1, 0)


def test_a_dive_with_no_sonar_says_what_it_needs():
    game, player, _ = _two_seat_game()
    vessel = _put(game, player, "Coastal Raider", ZoneType.BATTLEFIELD, DepthBand.SURFACE)
    player.tc, player.sc = 3, 0

    result = depths.dive_vessel(game, player.id, vessel_id=vessel.id)

    assert result == (False, "Needs 1S, you have 0S", [])
    assert vessel.state.depth_band is DepthBand.SURFACE
    assert (player.tc, player.sc) == (3, 0)


@pytest.mark.parametrize(
    ("cost", "tc", "sc", "text"),
    [
        ("{2T}", 1, 5, "Needs 2T, you have 1T"),
        ("{1S}", 4, 0, "Needs 1S, you have 0S"),
        ("{1T, 1S}", 1, 0, "Needs 1T 1S, you have 1T 0S"),
        ("{2}", 1, 0, "Needs 2 T or S, you have 1T 0S"),
        ("{2T, 1S, 1}", 2, 1, "Needs 2T 1S 1 T or S, you have 2T 1S"),
        ("{2T}", 2, 0, None),
    ],
)
def test_shortfall_names_the_cost_and_the_pools_it_draws_on(cost, tc, sc, text):
    game, player, _ = _two_seat_game()
    player.tc, player.sc = tc, sc

    assert depths.DepthsChargeSystem(game.state).shortfall(player.id, cost) == text


# ---------------------------------------------------------------------------
# The mode adapter's factories
# ---------------------------------------------------------------------------

def test_a_depths_game_holds_a_depths_combat_manager(monkeypatch):
    # The adapter called DepthsCombatManager(state), whose constructor takes no
    # argument, and swallowed the TypeError (DEP-2 deleted that override, so
    # game.combat_manager was MTG's). The adapter now builds the Depths manager
    # with no argument (DEP-4). depths_turn binds the class when it is imported
    # and builds its own manager from it; import it first, so the spy counts
    # only the adapter's call.
    import src.engine.depths_turn  # noqa: F401

    calls = []
    real = depths_combat.DepthsCombatManager

    def spy(*args, **kwargs):
        calls.append((args, kwargs))
        return real(*args, **kwargs)

    monkeypatch.setattr(depths_combat, "DepthsCombatManager", spy)
    game = Game(mode="depths")

    assert type(game.combat_manager) is real
    assert calls == [((), {})]


def test_an_error_building_the_depths_turn_manager_surfaces(monkeypatch):
    from src.engine import depths_turn

    def broken(state):
        raise RuntimeError("turn manager failed to build")

    monkeypatch.setattr(depths_turn, "DepthsTurnManager", broken)

    with pytest.raises(RuntimeError, match="turn manager failed to build"):
        Game(mode="depths")


# ---------------------------------------------------------------------------
# The ? sheet states the rules the engine runs
# ---------------------------------------------------------------------------

SHEET = Path(__file__).resolve().parents[1] / "frontend" / "src" / "data" / "rulesSheets" / "depths.md"


def _sheet_text() -> str:
    """The sheet with its line breaks folded, so a sentence reads as one line."""
    return " ".join(SHEET.read_text(encoding="utf-8").split())


def test_rules_sheet_holds_the_numbers_the_engine_uses():
    costs = [depths.detection_cost(band) for band in DepthBand]
    sentences = [
        f"Each Flagship has hull {depths.FLAGSHIP_HULL}, sits at {depths.FLAGSHIP_DEPTH.name.title()}",
        f"you gain {depths.RESUPPLY_TC} Torpedo and {depths.RESUPPLY_SC} Sonar charge",
        f"At Surface you discard down to {depths.HAND_SIZE_LIMIT} cards",
        f"You start with {depths.OPENING_HAND_SIZE} cards",
        f"no pool passes {depths.MAX_CHARGE_CAP}",
        "detect each attacker: " + ", ".join(map(str, costs[:-1])) + f" and {costs[-1]} from Surface to Crush",
        f"within {depths_combat.DEFAULT_INTERCEPT_RANGE} band of the attack's target "
        f"({depths_combat.REACH_INTERCEPT_RANGE} with Reach)",
        f"to a minimum of {depths_combat.MIN_DAMAGE_AFTER_MODIFIER}",
    ]
    text = _sheet_text()

    for sentence in sentences:
        assert sentence in text


def test_rules_sheet_names_the_empty_deck_loss_and_nothing_the_engine_lacks():
    text = _sheet_text()

    assert "when you must draw from an empty deck" in text
    for phrase in ("oxygen", "untargetable", "can't reach", "wipe"):
        assert phrase not in text.lower()
