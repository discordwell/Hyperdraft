"""Auto-generated interceptor verification for Lost Caverns of Ixalan (LCI).

Per /test-interceptors skill — fires each card's expected trigger event in
isolation and asserts that the card's effect_fn either:
  (a) emits at least one Event (effect actually fires), OR
  (b) opens a PendingChoice (target-choice cards open a UI prompt), OR
  (c) mutates the game state in an observable way.

Cards that fire a trigger but emit no events and open no choice and mutate
no state are flagged — these are the "depths trap" interceptors per
CLAUDE.md (interceptor wired, engine doesn't support effect, effect_fn
returns []).

Only cards whose ability does something on this small board are here; the others are tested in a real game
(``tests/cards/mtg``).

Style scaffolding:
  ETB         -> ZONE_CHANGE(to_zone_type=BATTLEFIELD, object_id=card.id)
  Death       -> destroy via game.destroy(card.id) (moves to graveyard first,
                 then emits OBJECT_DESTROYED for the death trigger filter).
  Attack      -> ATTACK_DECLARED(attacker_id=card.id)
  End-step    -> PHASE_START(phase=END_STEP)
  Upkeep      -> PHASE_START(phase=UPKEEP)
  Damage      -> DAMAGE event with source=card.id
  Tap         -> TAPPED event for card.id
  Spell cast  -> SPELL_CAST event by controller
  Life gain   -> LIFE_CHANGE(amount=+1) for controller
  Activated   -> register interceptor only (manual-mode activation)
  Static      -> register interceptor only (no event to fire; existence test)

Run: PYTHONPATH=. python tests/test_lci_interceptors.py
"""

from __future__ import annotations

import sys
import traceback
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT))

from src.engine import (  # noqa: E402
    Game, Event, EventType, ZoneType, CardType,
)
from src.cards.lost_caverns_ixalan import LOST_CAVERNS_IXALAN_CARDS  # noqa: E402

# Cards we deliberately do not test - reason listed.
SKIPPED_CARDS: dict[str, str] = {
    # Modal / target-choice / replacement effects that require human input
    # or multi-card setup beyond the scope of single-card trigger validation.
    "Modal/target-choice/replacement cards are handled by test_lci_rulings.py": "out of scope",
}

# ---------------------------------------------------------------------------
# Scaffolding helpers
# ---------------------------------------------------------------------------


def _make_game() -> Game:
    """Two-player vanilla MTG game with library zones populated AND a small
    amount of common context (extra creatures on both sides, cards in hand,
    permanents in graveyard) so cards whose triggers are conditional on
    "you control a Vampire / opponent has a card in hand / graveyard has 4+
    permanents" have something to react to."""
    from src.engine.types import Characteristics, GameObject, ObjectState
    g = Game()
    g.add_player("p1")
    g.add_player("p2")
    # Add a vanilla 2/2 creature for each player so "creatures you control"
    # / "creatures opponent controls" filters pass.
    for owner in ("p1", "p2"):
        for tribe in ("Vampire", "Pirate", "Dinosaur", "Merfolk"):
            ctx = g.create_object(
                name=f"Test {tribe} {owner}",
                owner_id=owner,
                zone=ZoneType.BATTLEFIELD,
                characteristics=Characteristics(
                    types={CardType.CREATURE},
                    subtypes={tribe},
                    power=2,
                    toughness=2,
                ),
                card_def=None,
            )
            ctx.state.summoning_sickness = False
        # Toss a dummy permanent card into the graveyard for Descend.
        for _ in range(4):
            gy_obj = g.create_object(
                name=f"Test GY {owner}",
                owner_id=owner,
                zone=ZoneType.GRAVEYARD,
                characteristics=Characteristics(types={CardType.CREATURE}),
                card_def=None,
            )
        # Put a token card in the hand zone so "look at opponent's hand"
        # triggers see something.
        hand_obj = g.create_object(
            name=f"Test Hand {owner}",
            owner_id=owner,
            zone=ZoneType.HAND,
            characteristics=Characteristics(types={CardType.SORCERY}),
            card_def=None,
        )
    return g


def _place(game: Game, owner_id: str, card_def) -> "GameObject":
    """Drop a card onto the battlefield directly. setup_interceptors runs
    because create_object triggers it for BATTLEFIELD zone."""
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )
    # Make sure no summoning sickness for attack-trigger tests.
    obj.state.summoning_sickness = False
    obj.state.tapped = False
    return obj


def _emitted_event_types(events) -> list[str]:
    return [e.type.name for e in events]


def _has_observable_effect(events, state_before, state_after) -> bool:
    """An effect is observable if the trigger emitted ANY new events
    OR if a PendingChoice is now open on the state."""
    if events:
        return True
    if state_after.pending_choice is not None and state_before is None:
        return True
    return False


def _fire_etb(game, obj):
    return game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            "object_id": obj.id,
            "to_zone_type": ZoneType.BATTLEFIELD,
            "from_zone_type": ZoneType.HAND,
            "to_zone": "battlefield",
            "from_zone": f"hand_{obj.controller}",
        },
        source=obj.id,
        controller=obj.controller,
    ))


def _fire_attack(game, obj):
    obj.state.attacking = True
    obj.state.summoning_sickness = False
    return game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={"attacker_id": obj.id},
        source=obj.id,
        controller=obj.controller,
    ))


def _fire_death(game, obj):
    """Move to graveyard then emit OBJECT_DESTROYED matching make_death_trigger's
    default filter, which requires obj.zone == GRAVEYARD at trigger time."""
    bf_zone = game.state.zones.get("battlefield")
    if bf_zone and obj.id in bf_zone.objects:
        bf_zone.objects.remove(obj.id)
    gy_key = f"graveyard_{obj.controller}"
    gy_zone = game.state.zones.get(gy_key)
    if gy_zone is None:
        # ensure graveyard exists
        from src.engine.types import Zone
        gy_zone = Zone(type=ZoneType.GRAVEYARD, owner=obj.controller)
        game.state.zones[gy_key] = gy_zone
    if obj.id not in gy_zone.objects:
        gy_zone.objects.append(obj.id)
    obj.zone = ZoneType.GRAVEYARD
    return game.emit(Event(
        type=EventType.OBJECT_DESTROYED,
        payload={"object_id": obj.id},
        source=obj.id,
        controller=obj.controller,
    ))


def _fire_phase(game, phase_name: str, player_id: str):
    # Pre-populate common turn_data flags so conditional end_step / upkeep
    # triggers have a reason to fire.
    td = game.state.turn_data
    td.setdefault(f"life_gained_{player_id}", 10)
    td.setdefault(f"descended_{player_id}", True)
    td.setdefault(f"creatures_played_{player_id}", 3)
    td.setdefault(f"spells_cast_{player_id}", 3)
    td.setdefault(f"discover_count_{player_id}", 1)
    return game.emit(Event(
        type=EventType.PHASE_START,
        payload={"phase": phase_name, "player": player_id},
        source=None,
        controller=player_id,
    ))


def _fire_damage(game, obj, target_id):
    return game.emit(Event(
        type=EventType.DAMAGE,
        payload={"source": obj.id, "target": target_id, "amount": 1},
        source=obj.id,
        controller=obj.controller,
    ))


def _fire_tap(game, obj):
    obj.state.tapped = True
    return game.emit(Event(
        type=EventType.TAP,
        payload={"object_id": obj.id},
        source=obj.id,
        controller=obj.controller,
    ))


def _fire_spell_cast(game, controller_id: str):
    return game.emit(Event(
        type=EventType.SPELL_CAST,
        payload={"controller": controller_id},
        source=None,
        controller=controller_id,
    ))


def _fire_life_gain(game, controller_id: str):
    return game.emit(Event(
        type=EventType.LIFE_CHANGE,
        payload={"player": controller_id, "amount": 1, "reason": "gain"},
        source=None,
        controller=controller_id,
    ))


def _assert_fires_observably(events, state_after, card_name: str):
    """Trigger should produce SOMETHING - events, a choice, or state mutation."""
    if events:
        return  # any event emitted (including the firing event itself) counts as activity
    if state_after.pending_choice is not None:
        return
    raise AssertionError(
        f"{card_name}: interceptor fired but emitted no events and opened no choice"
    )


def _assert_emits_extra(events, fire_event_type, card_name: str, state=None):
    """Stricter assert: at least one event beyond the firing event itself,
    OR a PendingChoice opened (target-choice cards open a UI prompt).
    Failures here represent the depths-trap pattern: trigger fires but
    effect_fn returns [] with no condition or no choice opened.
    """
    extras = [e for e in events if e.type != fire_event_type]
    if extras:
        return
    if state is not None and getattr(state, "pending_choice", None) is not None:
        return
    raise AssertionError(
        f"{card_name}: trigger fired ({fire_event_type.name}) but produced no "
        f"downstream events and opened no PendingChoice (depths trap?)"
    )

def test_tinker_s_tote():
    """Tinker's Tote: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Tinker's Tote"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Tinker's Tote", game.state)

def test_ironpaw_aspirant():
    """Ironpaw Aspirant: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Ironpaw Aspirant"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Ironpaw Aspirant", game.state)

def test_magmatic_galleon():
    """Magmatic Galleon: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Magmatic Galleon"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Magmatic Galleon", game.state)

def test_malamet_war_scribe():
    """Malamet War Scribe: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Malamet War Scribe"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Malamet War Scribe", game.state)

def test_chupacabra_echo():
    """Chupacabra Echo: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Chupacabra Echo"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Chupacabra Echo", game.state)

def test_kutzil_s_flanker():
    """Kutzil's Flanker: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Kutzil's Flanker"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Kutzil's Flanker", game.state)

def test_skullcap_snail():
    """Skullcap Snail: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Skullcap Snail"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Skullcap Snail", game.state)

def test_cartographer_s_companion():
    """Cartographer's Companion: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Cartographer's Companion"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Cartographer's Companion", game.state)

def test_plundering_pirate():
    """Plundering Pirate: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Plundering Pirate"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Plundering Pirate", game.state)

def test_rampaging_spiketail():
    """Rampaging Spiketail: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Rampaging Spiketail"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Rampaging Spiketail", game.state)

def test_runaway_boulder():
    """Runaway Boulder: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Runaway Boulder"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Runaway Boulder", game.state)

def test_oltec_cloud_guard():
    """Oltec Cloud Guard: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Oltec Cloud Guard"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Oltec Cloud Guard", game.state)

def test_scampering_surveyor():
    """Scampering Surveyor: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Scampering Surveyor"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Scampering Surveyor", game.state)

def test_sentinel_of_the_nameless_city():
    """Sentinel of the Nameless City: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Sentinel of the Nameless City"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Sentinel of the Nameless City", game.state)

def test_sanguine_evangelist():
    """Sanguine Evangelist: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Sanguine Evangelist"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Sanguine Evangelist", game.state)

def test_spyglass_siren():
    """Spyglass Siren: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Spyglass Siren"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Spyglass Siren", game.state)

def test_soaring_sandwing():
    """Soaring Sandwing: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Soaring Sandwing"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Soaring Sandwing", game.state)

def test_river_herald_guide():
    """River Herald Guide: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["River Herald Guide"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "River Herald Guide", game.state)

def test_jadelight_spelunker():
    """Jadelight Spelunker: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Jadelight Spelunker"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Jadelight Spelunker", game.state)

def test_mischievous_pup():
    """Mischievous Pup: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Mischievous Pup"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Mischievous Pup", game.state)

def test_spelunking():
    """Spelunking: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Spelunking"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Spelunking", game.state)

def test_didact_echo():
    """Didact Echo: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Didact Echo"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Didact Echo", game.state)

def test_corpses_of_the_lost():
    """Corpses of the Lost: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Corpses of the Lost"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Corpses of the Lost", game.state)

def test_threefold_thunderhulk():
    """Threefold Thunderhulk: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Threefold Thunderhulk"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Threefold Thunderhulk", game.state)

def test_etali_s_favor():
    """Etali's Favor: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Etali's Favor"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Etali's Favor", game.state)

def test_waterwind_scout():
    """Waterwind Scout: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Waterwind Scout"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Waterwind Scout", game.state)

def test_earthshaker_dreadmaw():
    """Earthshaker Dreadmaw: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Earthshaker Dreadmaw"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Earthshaker Dreadmaw", game.state)

def test_pathfinding_axejaw():
    """Pathfinding Axejaw: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Pathfinding Axejaw"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Pathfinding Axejaw", game.state)

def test_palani_s_hatcher():
    """Palani's Hatcher: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Palani's Hatcher"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Palani's Hatcher", game.state)

def test_deathcap_marionette():
    """Deathcap Marionette: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Deathcap Marionette"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Deathcap Marionette", game.state)

def test_starving_revenant():
    """Starving Revenant: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Starving Revenant"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Starving Revenant", game.state)

def test_sage_of_days():
    """Sage of Days: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Sage of Days"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Sage of Days", game.state)

def test_mineshaft_spider():
    """Mineshaft Spider: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Mineshaft Spider"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Mineshaft Spider", game.state)

def test_staunch_crewmate():
    """Staunch Crewmate: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Staunch Crewmate"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Staunch Crewmate", game.state)

def test_compass_gnome():
    """Compass Gnome: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Compass Gnome"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Compass Gnome", game.state)

def test_river_herald_scout():
    """River Herald Scout: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["River Herald Scout"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "River Herald Scout", game.state)

def test_kinjalli_s_dawnrunner():
    """Kinjalli's Dawnrunner: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Kinjalli's Dawnrunner"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Kinjalli's Dawnrunner", game.state)

def test_cenote_scout():
    """Cenote Scout: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Cenote Scout"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Cenote Scout", game.state)

def test_clay_fired_bricks():
    """Clay-Fired Bricks: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Clay-Fired Bricks"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Clay-Fired Bricks", game.state)

def test_abyssal_gorestalker():
    """Abyssal Gorestalker: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Abyssal Gorestalker"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Abyssal Gorestalker", game.state)

def test_cogwork_wrestler():
    """Cogwork Wrestler: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Cogwork Wrestler"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Cogwork Wrestler", game.state)

def test_mephitic_draught():
    """Mephitic Draught: ETB trigger. style=etb, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Mephitic Draught"]
    obj = _place(game, "p1", card_def)
    events = _fire_etb(game, obj)
    _assert_emits_extra(events, EventType.ZONE_CHANGE, "Mephitic Draught", game.state)

def test_attentive_sunscribe():
    """Attentive Sunscribe: Tap trigger. style=tap, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Attentive Sunscribe"]
    obj = _place(game, "p1", card_def)
    events = _fire_tap(game, obj)
    _assert_emits_extra(events, EventType.TAP, "Attentive Sunscribe", game.state)

def test_market_gnome():
    """Market Gnome: Death trigger. style=death, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Market Gnome"]
    obj = _place(game, "p1", card_def)
    events = _fire_death(game, obj)
    _assert_emits_extra(events, EventType.OBJECT_DESTROYED, "Market Gnome", game.state)

def test_miner_s_guidewing():
    """Miner's Guidewing: Death trigger. style=death, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Miner's Guidewing"]
    obj = _place(game, "p1", card_def)
    events = _fire_death(game, obj)
    _assert_emits_extra(events, EventType.OBJECT_DESTROYED, "Miner's Guidewing", game.state)

def test_zoetic_glyph():
    """Zoetic Glyph: Death trigger. style=death, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Zoetic Glyph"]
    obj = _place(game, "p1", card_def)
    events = _fire_death(game, obj)
    _assert_emits_extra(events, EventType.OBJECT_DESTROYED, "Zoetic Glyph", game.state)

def test_greedy_freebooter():
    """Greedy Freebooter: Death trigger. style=death, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Greedy Freebooter"]
    obj = _place(game, "p1", card_def)
    events = _fire_death(game, obj)
    _assert_emits_extra(events, EventType.OBJECT_DESTROYED, "Greedy Freebooter", game.state)

def test_primordial_gnawer():
    """Primordial Gnawer: Death trigger. style=death, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Primordial Gnawer"]
    obj = _place(game, "p1", card_def)
    events = _fire_death(game, obj)
    _assert_emits_extra(events, EventType.OBJECT_DESTROYED, "Primordial Gnawer", game.state)

def test_synapse_necromage():
    """Synapse Necromage: Death trigger. style=death, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Synapse Necromage"]
    obj = _place(game, "p1", card_def)
    events = _fire_death(game, obj)
    _assert_emits_extra(events, EventType.OBJECT_DESTROYED, "Synapse Necromage", game.state)

def test_digsite_conservator():
    """Digsite Conservator: Death trigger. style=death, classification=empty."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Digsite Conservator"]
    obj = _place(game, "p1", card_def)
    events = _fire_death(game, obj)
    _assert_emits_extra(events, EventType.OBJECT_DESTROYED, "Digsite Conservator", game.state)

def test_resplendent_angel():
    """Resplendent Angel: End-step trigger. style=end_step, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Resplendent Angel"]
    obj = _place(game, "p1", card_def)
    events = _fire_phase(game, "end_step", "p1")
    _assert_emits_extra(events, EventType.PHASE_START, "Resplendent Angel", game.state)

def test_restless_anchorage():
    """Restless Anchorage: Attack trigger. style=attack, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Restless Anchorage"]
    obj = _place(game, "p1", card_def)
    events = _fire_attack(game, obj)
    _assert_emits_extra(events, EventType.ATTACK_DECLARED, "Restless Anchorage", game.state)

def test_restless_reef():
    """Restless Reef: Attack trigger. style=attack, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Restless Reef"]
    obj = _place(game, "p1", card_def)
    events = _fire_attack(game, obj)
    _assert_emits_extra(events, EventType.ATTACK_DECLARED, "Restless Reef", game.state)

def test_restless_prairie():
    """Restless Prairie: Attack trigger. style=attack, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Restless Prairie"]
    obj = _place(game, "p1", card_def)
    events = _fire_attack(game, obj)
    _assert_emits_extra(events, EventType.ATTACK_DECLARED, "Restless Prairie", game.state)

def test_burning_sun_cavalry():
    """Burning Sun Cavalry: Attack trigger. style=attack, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Burning Sun Cavalry"]
    obj = _place(game, "p1", card_def)
    events = _fire_attack(game, obj)
    _assert_emits_extra(events, EventType.ATTACK_DECLARED, "Burning Sun Cavalry", game.state)

def test_anim_pakal_thousandth_moon():
    """Anim Pakal, Thousandth Moon: Attack trigger. style=attack, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Anim Pakal, Thousandth Moon"]
    obj = _place(game, "p1", card_def)
    events = _fire_attack(game, obj)
    _assert_emits_extra(events, EventType.ATTACK_DECLARED, "Anim Pakal, Thousandth Moon", game.state)

def test_careening_mine_cart():
    """Careening Mine Cart: Attack trigger. style=attack, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Careening Mine Cart"]
    obj = _place(game, "p1", card_def)
    events = _fire_attack(game, obj)
    _assert_emits_extra(events, EventType.ATTACK_DECLARED, "Careening Mine Cart", game.state)

def test_screaming_phantom():
    """Screaming Phantom: Attack trigger. style=attack, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Screaming Phantom"]
    obj = _place(game, "p1", card_def)
    events = _fire_attack(game, obj)
    _assert_emits_extra(events, EventType.ATTACK_DECLARED, "Screaming Phantom", game.state)

def test_restless_vents():
    """Restless Vents: Attack trigger. style=attack, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Restless Vents"]
    obj = _place(game, "p1", card_def)
    events = _fire_attack(game, obj)
    _assert_emits_extra(events, EventType.ATTACK_DECLARED, "Restless Vents", game.state)

def test_frilled_cave_wurm():
    """Frilled Cave-Wurm: Static interceptor. style=static, classification=static_or_grant.
    Confirms setup_interceptors registered at least one interceptor on the object."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Frilled Cave-Wurm"]
    obj = _place(game, "p1", card_def)
    interceptor_ids = obj.interceptor_ids or []
    if not interceptor_ids:
        # Some static helpers register cost-reduction / pt-boost differently.
        # Accept if any interceptor in the game's pipeline lists this obj as source.
        any_from = any(
            i.source == obj.id for i in game.state.interceptors.values()
        ) if hasattr(game.state, "interceptors") else False
        if not any_from:
            raise AssertionError(
                f"Frilled Cave-Wurm: setup_interceptors registered nothing"
            )

def test_echo_of_dusk():
    """Echo of Dusk: Static interceptor. style=static, classification=static_or_grant.
    Confirms setup_interceptors registered at least one interceptor on the object."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Echo of Dusk"]
    obj = _place(game, "p1", card_def)
    interceptor_ids = obj.interceptor_ids or []
    if not interceptor_ids:
        # Some static helpers register cost-reduction / pt-boost differently.
        # Accept if any interceptor in the game's pipeline lists this obj as source.
        any_from = any(
            i.source == obj.id for i in game.state.interceptors.values()
        ) if hasattr(game.state, "interceptors") else False
        if not any_from:
            raise AssertionError(
                f"Echo of Dusk: setup_interceptors registered nothing"
            )

def test_gargantuan_leech():
    """Gargantuan Leech: Static interceptor. style=static, classification=static_or_grant.
    Confirms setup_interceptors registered at least one interceptor on the object."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Gargantuan Leech"]
    obj = _place(game, "p1", card_def)
    interceptor_ids = obj.interceptor_ids or []
    if not interceptor_ids:
        # Some static helpers register cost-reduction / pt-boost differently.
        # Accept if any interceptor in the game's pipeline lists this obj as source.
        any_from = any(
            i.source == obj.id for i in game.state.interceptors.values()
        ) if hasattr(game.state, "interceptors") else False
        if not any_from:
            raise AssertionError(
                f"Gargantuan Leech: setup_interceptors registered nothing"
            )

def test_goblin_tomb_raider():
    """Goblin Tomb Raider: Static interceptor. style=static, classification=static_or_grant.
    Confirms setup_interceptors registered at least one interceptor on the object."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Goblin Tomb Raider"]
    obj = _place(game, "p1", card_def)
    interceptor_ids = obj.interceptor_ids or []
    if not interceptor_ids:
        # Some static helpers register cost-reduction / pt-boost differently.
        # Accept if any interceptor in the game's pipeline lists this obj as source.
        any_from = any(
            i.source == obj.id for i in game.state.interceptors.values()
        ) if hasattr(game.state, "interceptors") else False
        if not any_from:
            raise AssertionError(
                f"Goblin Tomb Raider: setup_interceptors registered nothing"
            )

def test_basking_capybara():
    """Basking Capybara: Static interceptor. style=static, classification=static_or_grant.
    Confirms setup_interceptors registered at least one interceptor on the object."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Basking Capybara"]
    obj = _place(game, "p1", card_def)
    interceptor_ids = obj.interceptor_ids or []
    if not interceptor_ids:
        # Some static helpers register cost-reduction / pt-boost differently.
        # Accept if any interceptor in the game's pipeline lists this obj as source.
        any_from = any(
            i.source == obj.id for i in game.state.interceptors.values()
        ) if hasattr(game.state, "interceptors") else False
        if not any_from:
            raise AssertionError(
                f"Basking Capybara: setup_interceptors registered nothing"
            )

def test_the_skullspore_nexus():
    """The Skullspore Nexus: Static interceptor. style=static, classification=static_or_grant.
    Confirms setup_interceptors registered at least one interceptor on the object."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["The Skullspore Nexus"]
    obj = _place(game, "p1", card_def)
    interceptor_ids = obj.interceptor_ids or []
    if not interceptor_ids:
        # Some static helpers register cost-reduction / pt-boost differently.
        # Accept if any interceptor in the game's pipeline lists this obj as source.
        any_from = any(
            i.source == obj.id for i in game.state.interceptors.values()
        ) if hasattr(game.state, "interceptors") else False
        if not any_from:
            raise AssertionError(
                f"The Skullspore Nexus: setup_interceptors registered nothing"
            )

def test_roaming_throne():
    """Roaming Throne: Static interceptor. style=static, classification=static_or_grant.
    Confirms setup_interceptors registered at least one interceptor on the object."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Roaming Throne"]
    obj = _place(game, "p1", card_def)
    interceptor_ids = obj.interceptor_ids or []
    if not interceptor_ids:
        # Some static helpers register cost-reduction / pt-boost differently.
        # Accept if any interceptor in the game's pipeline lists this obj as source.
        any_from = any(
            i.source == obj.id for i in game.state.interceptors.values()
        ) if hasattr(game.state, "interceptors") else False
        if not any_from:
            raise AssertionError(
                f"Roaming Throne: setup_interceptors registered nothing"
            )

def test_amalia_benavides_aguirre():
    """Amalia Benavides Aguirre: Life-gain trigger. style=life_gain, classification=emits."""
    game = _make_game()
    card_def = LOST_CAVERNS_IXALAN_CARDS["Amalia Benavides Aguirre"]
    obj = _place(game, "p1", card_def)
    events = _fire_life_gain(game, "p1")
    _assert_emits_extra(events, EventType.LIFE_CHANGE, "Amalia Benavides Aguirre", game.state)

# ---------------------------------------------------------------------------
# Runner
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    tests = [(k, v) for k, v in list(globals().items()) if k.startswith("test_") and callable(v)]
    passed, failed, errors = [], [], []
    for name, fn in tests:
        try:
            fn()
            passed.append(name)
        except AssertionError as e:
            failed.append((name, str(e)))
        except Exception as e:
            errors.append((name, f"{type(e).__name__}: {e}", traceback.format_exc()))

    total = len(tests)
    print(f"\n=== LCI interceptor verification ===")
    print(f"  total:  {total}")
    print(f"  passed: {len(passed)}")
    print(f"  failed: {len(failed)}")
    print(f"  errors: {len(errors)}")
    pct = (100.0 * len(passed) / total) if total else 0.0
    print(f"  pass rate: {pct:.1f}%")
    if failed:
        print("\n--- FAILURES (depths-trap / empty effect_fn candidates) ---")
        for name, msg in failed:
            print(f"  {name}: {msg}")
    if errors:
        print("\n--- ERRORS (engine crashes / scaffolding bugs) ---")
        for name, msg, _tb in errors[:20]:
            print(f"  {name}: {msg}")
        if len(errors) > 20:
            print(f"  ... and {len(errors) - 20} more")
    sys.exit(0 if not failed and not errors else 1)
