"""One detection path: every detection is a ``DEPTHS_DETECT`` event that one handler applies (DEP-6).

Regressions, failing at the wave-4 base (360f486bf):

- Iron Discipline prevented a detection that combat had already applied: the
  attacker was marked detected and the Sonar spent before the event ran.
- Sonar Jammer drained 1 Sonar instead of raising the price of a detection.
- A scan ended at the scanner's own Surface, so the scanned Vessel was never
  detected on its controller's next attack.
- A Mine that prints "detect the triggering Vessel" only dealt damage.
- Bottom-crawler was read by no rule: a Mine hit a Bottom-crawler Vessel.
- Silent Service Doctrine gained on every undetection, of a Vessel that was not
  detected too.
- A Decoy, which "can intercept once", intercepted again.
- Cards wrote ``detected`` themselves, so no prevention could stop them.
"""

from __future__ import annotations

import ast
import re
from pathlib import Path

from depths_card_rig import new_game, pools, put
from src.engine import depths, depths_combat
from src.engine.depths import DepthBand
from src.engine.depths_combat import AttackerSpec, BlockerSpec, DepthsCombatManager, can_intercept, detection_cost
from src.engine.types import Event, EventType, ZoneType

ROOT = Path(__file__).resolve().parents[3]


def _ready(vessel):
    vessel.state.summoning_sickness = False
    vessel.state.tapped = False
    return vessel


def _attack(game, attacker_player, vessel, defender_player):
    """``vessel`` attacks the defender's Flagship; returns the combat manager and the spec."""
    game.state.active_player = attacker_player.id
    flagship = depths.get_flagship(defender_player.id, game.state)
    spec = AttackerSpec(vessel_id=vessel.id, target_id=flagship.id, firing_depth_band=vessel.state.depth_band)
    combat = DepthsCombatManager()
    ok, message, accepted = combat.declare_attackers(game.state, [spec])
    assert ok and accepted, message
    return combat, spec


def _cast(game, player, name, targets=None):
    card = put(game, player, name, ZoneType.HAND)
    ok, message, _ = depths.cast_spell(game, player.id, card_id=card.id, targets=targets)
    assert ok, message


def _surface_phase_ends(game, turn: int):
    game.state.turn_number = turn
    game.emit(Event(type=EventType.PHASE_END, payload={"phase": "surface"}))


# ---------------------------------------------------------------------------
# Iron Discipline
# ---------------------------------------------------------------------------

def _detect_under_iron_discipline(band: DepthBand):
    game, me, opp = new_game()
    put(game, me, "Iron Discipline")
    probe = _ready(put(game, me, "Bottom-Crawler Probe", band=band))
    combat, _spec = _attack(game, me, probe, opp)
    opp.sc = 5
    price = detection_cost(probe, game.state)

    results = combat.resolve_detection(game.state, opp.id, {probe.id: price})
    return results[probe.id], probe.state.detected, opp.sc, price


def test_iron_discipline_stops_a_detection_at_deep_and_it_costs_nothing():
    detected_now, detected, sonar_left, price = _detect_under_iron_discipline(DepthBand.DEEP)

    assert price == 4  # DEEP 3, Silent Running +1
    assert (detected_now, detected, sonar_left) == (False, False, 5)


def test_iron_discipline_leaves_a_detection_at_mid():
    # Holds at the base too.
    detected_now, detected, sonar_left, price = _detect_under_iron_discipline(DepthBand.MID)

    assert (detected_now, detected, sonar_left) == (True, True, 5 - price)


def test_iron_discipline_stops_a_scan_of_a_vessel_at_deep():
    game, me, opp = new_game()
    put(game, me, "Iron Discipline")
    probe = put(game, me, "Bottom-Crawler Probe", band=DepthBand.DEEP)
    game.state.active_player = opp.id
    opp.sc = 1

    _cast(game, opp, "Periscope Sweep", targets=[probe.id])

    assert probe.state.detected is False


# ---------------------------------------------------------------------------
# Sonar Jammer
# ---------------------------------------------------------------------------

def test_sonar_jammer_raises_the_price_of_detecting_the_casters_vessels_this_turn():
    game, me, opp = new_game(turn=5)
    probe = put(game, me, "Bottom-Crawler Probe", band=DepthBand.DEEP)
    me.sc, opp.sc = 1, 3
    assert detection_cost(probe, game.state) == 4

    _cast(game, me, "Sonar Jammer")

    assert detection_cost(probe, game.state) == 5
    assert pools(opp) == (0, 3)

    game.state.turn_number = 6
    assert detection_cost(probe, game.state) == 4


def test_a_jammed_detection_is_paid_at_the_raised_price():
    game, me, opp = new_game(turn=5)
    probe = _ready(put(game, me, "Bottom-Crawler Probe", band=DepthBand.DEEP))
    me.sc, opp.sc = 1, 5
    _cast(game, me, "Sonar Jammer")
    combat, _spec = _attack(game, me, probe, opp)

    results = combat.resolve_detection(game.state, opp.id, {probe.id: 4})
    assert results[probe.id] is False and probe.state.detected is False
    assert opp.sc == 1  # the short spend is lost, as for any short spend

    opp.sc = 5
    results = combat.resolve_detection(game.state, opp.id, {probe.id: 5})
    assert results[probe.id] is True and probe.state.detected is True
    assert opp.sc == 0


# ---------------------------------------------------------------------------
# A scan lasts through the opponent's next turn
# ---------------------------------------------------------------------------

def test_a_scan_lasts_through_the_scanned_vessels_next_turn():
    game, me, opp = new_game(turn=5)
    phantom = _ready(put(game, me, "Type-XXI Phantom", band=DepthBand.SURFACE))  # cost 6: Periscope Sweep does not tap it
    guard = _ready(put(game, opp, "Coastal Raider", band=DepthBand.SURFACE))
    game.state.active_player = opp.id
    opp.sc = 1

    _cast(game, opp, "Periscope Sweep", targets=[phantom.id])
    assert phantom.state.detected is True and not phantom.state.tapped

    _surface_phase_ends(game, 5)
    assert phantom.state.detected is True

    game.state.turn_number = 6
    _combat, spec = _attack(game, me, phantom, opp)
    assert can_intercept(guard, spec, game.state)

    _surface_phase_ends(game, 6)
    assert phantom.state.detected is False


def test_combat_detection_still_ends_at_the_surface():
    # Holds at the base too.
    game, me, opp = new_game(turn=6)
    raider = _ready(put(game, me, "Coastal Raider", band=DepthBand.SURFACE))
    combat, _spec = _attack(game, me, raider, opp)
    opp.sc = 5
    assert combat.resolve_detection(game.state, opp.id, {raider.id: 1})[raider.id]

    _surface_phase_ends(game, 6)
    assert raider.state.detected is False


# ---------------------------------------------------------------------------
# Mines
# ---------------------------------------------------------------------------

def test_a_pressure_mine_detects_the_vessel_it_hits():
    game, me, opp = new_game()
    put(game, opp, "Pressure Mine", band=DepthBand.DEEP)
    triton = put(game, me, "Triton-Class", band=DepthBand.MID)
    me.sc = 1

    ok, message, _ = depths.dive_vessel(game, me.id, vessel_id=triton.id)

    assert ok, message
    assert triton.state.damage == 5
    assert triton.state.detected is True


def test_a_mine_does_not_hit_a_bottom_crawler_and_stays():
    game, me, opp = new_game()
    mine = put(game, opp, "Magnetic Mine", band=DepthBand.PERISCOPE)
    diver = put(game, me, "Salvage Diver", band=DepthBand.SURFACE)  # Bottom-crawler
    me.sc = 1

    ok, message, _ = depths.dive_vessel(game, me.id, vessel_id=diver.id)

    assert ok, message
    assert diver.state.damage == 0
    assert mine.zone == ZoneType.BATTLEFIELD


def test_a_mine_hits_a_vessel_without_bottom_crawler():
    # Holds at the base too.
    game, me, opp = new_game()
    mine = put(game, opp, "Magnetic Mine", band=DepthBand.PERISCOPE)
    hunter = put(game, me, "Type-IX Long Hunter", band=DepthBand.SURFACE)
    me.sc = 1

    ok, message, _ = depths.dive_vessel(game, me.id, vessel_id=hunter.id)

    assert ok, message
    assert hunter.state.damage == 3
    assert mine.zone == ZoneType.GRAVEYARD


# ---------------------------------------------------------------------------
# Silent Service Doctrine
# ---------------------------------------------------------------------------

def _undetect(game, me, detected: bool) -> tuple[int, int]:
    put(game, me, "Silent Service Doctrine")
    vessel = put(game, me, "Coastal Raider", band=DepthBand.PERISCOPE)
    vessel.state.detected = detected
    game.emit(Event(type=EventType.DEPTHS_BECOME_UNDETECTED, payload={"object_id": vessel.id},
                    source=vessel.id, controller=me.id))
    assert vessel.state.detected is False
    return pools(me)


def test_silent_service_doctrine_gains_nothing_for_a_vessel_that_was_not_detected():
    game, me, _opp = new_game()
    assert _undetect(game, me, detected=False) == (0, 0)


def test_silent_service_doctrine_gains_for_a_detected_vessel():
    # Holds at the base too.
    game, me, _opp = new_game()
    assert _undetect(game, me, detected=True) == (0, 1)


def test_whisper_below_on_a_detected_vessel_feeds_silent_service_doctrine():
    game, me, _opp = new_game()
    put(game, me, "Silent Service Doctrine")
    vessel = put(game, me, "Coastal Raider", band=DepthBand.PERISCOPE)
    vessel.state.detected = True
    me.sc = 2

    _cast(game, me, "Whisper Below", targets=[vessel.id])

    assert vessel.state.detected is False
    assert vessel.state.depth_band is DepthBand.MID
    assert pools(me) == (0, 1)


# ---------------------------------------------------------------------------
# Decoy Buoy's Decoy intercepts once
# ---------------------------------------------------------------------------

def test_a_decoy_intercepts_once():
    game, me, opp = new_game()
    game.state.active_player = opp.id
    opp.tc = 1
    _cast(game, opp, "Decoy Buoy")
    decoy = next(obj for obj in game.state.objects.values() if obj.name == "Decoy")
    _ready(decoy)

    def attack_and_block():
        raider = _ready(put(game, me, "Coastal Raider", band=DepthBand.SURFACE))
        raider.state.detected = True
        combat, _spec = _attack(game, me, raider, opp)
        _ok, _message, accepted = combat.declare_interceptors(
            game.state, [BlockerSpec(interceptor_id=decoy.id, attacker_id=raider.id)])
        decoy.state.blocking = False
        return len(accepted)

    assert attack_and_block() == 1
    assert attack_and_block() == 0


# ---------------------------------------------------------------------------
# One detection path
# ---------------------------------------------------------------------------

DIRECT_WRITE = re.compile(r"detected *= *True|detected_until *=|mark_detected\(")


def test_no_card_writes_detected_itself():
    writers = [
        f"{path.relative_to(ROOT)}:{number}"
        for path in sorted((ROOT / "src" / "cards" / "depths").rglob("*.py"))
        for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1)
        if DIRECT_WRITE.search(line)
    ]
    assert writers == []


def test_combat_imports_nothing_it_does_not_use():
    source = Path(depths_combat.__file__).read_text(encoding="utf-8")
    tree = ast.parse(source)
    used = {node.id for node in ast.walk(tree) if isinstance(node, ast.Name)}
    used |= {node.value for node in ast.walk(tree) if isinstance(node, ast.Constant) and isinstance(node.value, str)}
    imported = [
        alias.asname or alias.name
        for node in ast.walk(tree) if isinstance(node, ast.ImportFrom) and node.module != "__future__"
        for alias in node.names
    ]
    assert [name for name in imported if name not in used] == []
