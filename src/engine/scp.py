"""SCP: SECURE / CONTAIN / SUBVERT — asymmetric engine core.

Foundation (the builder) vs Chaos Insurgency (the disruptor), modeled on Netrunner.
See docs/design/scp_rules.md for the full ruleset. This module is the pure-Python
engine: state model, card constructors, the action verbs, the infiltration (run)
resolution, and the symmetric win check. No server/frontend dependencies.

Design invariants worth keeping in mind while reading:
  * There is NO self-inflicted loss. Each faction's win is the other's loss (§7 of the
    spec). ``check_scp_win`` is the single arbiter, run as a state-based action.
  * Installed cards live on the shared ``battlefield`` zone; the board *structure*
    (which cell, which layer stack, the rig) is tracked in each player's ``state.scp_state``
    record.
  * Per-object scp data (advancement, face-down, rezzed) lives on ``obj.state`` as
    dynamic ``scp_*`` attrs (ObjectState is a plain dataclass, no __slots__).
  * Total Breach is a single shared clock kept on the Foundation's record (its
    containment is what's failing).
"""

from __future__ import annotations

import random
from typing import Any, Callable, Optional

from . import faults
from .turn_state import _get_rng
from .types import (
    CardDefinition,
    Characteristics,
    CardType,
    Event,
    EventType,
    GameState,
    GameObject,
    Player,
    Zone,
    ZoneType,
)

# ---------------------------------------------------------------------------
# Constants (initial values — tuned in Phase 4; see spec §10)
# ---------------------------------------------------------------------------
FOUNDATION = "foundation"
INSURGENCY = "insurgency"

AP_PER_TURN = 4             # Phase-4 tuned 3→4: the Foundation's plan is action-heavy
STARTING_CREDITS = 5
GAIN_AMOUNT = 2
DRAW_PER_TURN = 1
MAX_HAND = 5

CONTAINMENT_TARGET = 6      # Foundation primary win (Phase-4 tuned 7→6)
LIBERATION_TARGET = 7       # Insurgency primary win
BREACH_CATASTROPHE = 24     # Insurgency secondary win, "unleash" (10→14→16→24). The 16 era was a
                            # HOLLOW breach axis: the breach deck ran Black Queen and actually won by
                            # *liberation*. Giving it the Sarkic Cult identity (breach events +1) made
                            # breach a real engine — and explosive (~85% vs Foundation at 16). With a
                            # real engine + Foundation counterplay (Containment Sweep) the bar must be
                            # higher: 24 restores ~50/50 (mean Found 52% / 480 games) with breach a
                            # live-but-fair ~1/4 of wins. Re-tune this whenever the breach engine changes.

LAYER_TYPES = ("barrier", "sentry", "sensor")
CENTRALS = ("hq", "research", "archives")

# Default subroutine per layer type (a card may override via scp_sub).
_DEFAULT_SUB = {"barrier": "end_run", "sentry": "neutralize", "sensor": "expose"}


# ---------------------------------------------------------------------------
# Per-player state model
# ---------------------------------------------------------------------------
def _player_defaults(faction: str) -> dict[str, Any]:
    return {
        "faction": faction,
        "credits": STARTING_CREDITS,
        "ap": 0,
        # win counters
        "containment_points": 0,   # Foundation
        "liberation_points": 0,    # Insurgency
        "total_breach": 0,         # kept on the Foundation record; shared clock
        # Insurgency status
        "exposed": 0,              # tag count
        "burned_out": False,       # flatline flag → Foundation soft-kill win
        # board structure
        "cells": [],               # Foundation: [{"id", "anomaly": obj_id|None, "layers": [obj_id]}]
        "centrals": {c: [] for c in CENTRALS},  # Foundation: layer stacks on HQ/Research/Archives
        "assets": [],              # Foundation: installed asset obj_ids
        "rig": [],                 # Insurgency: installed operative/tool obj_ids
        "next_cell_id": 1,
    }


def ensure_scp_state(state: GameState, player_id: str, faction: Optional[str] = None) -> dict:
    rec = state.scp_state.get(player_id)
    if rec is None:
        rec = _player_defaults(faction or FOUNDATION)
        state.scp_state[player_id] = rec
    if faction:
        rec["faction"] = faction
    for key, value in _player_defaults(rec["faction"]).items():
        rec.setdefault(key, value)
    return rec


def setup_scp_player(game, player: Player, faction: str) -> None:
    """Initialise a player as a Foundation site or an Insurgency cell network."""
    player.life = 0
    player.max_life = 0
    player.has_lost = False
    ensure_scp_state(game.state, player.id, faction)
    # The shared battlefield zone holds installed cards; create it if missing
    # (per-player library/hand/graveyard are made by Game.add_player).
    if "battlefield" not in game.state.zones:
        game.state.zones["battlefield"] = Zone(type=ZoneType.BATTLEFIELD, owner=None)


def faction_of(state: GameState, player_id: str) -> str:
    return ensure_scp_state(state, player_id)["faction"]


def _player_with_faction(state: GameState, faction: str) -> Optional[str]:
    for pid in state.players:
        if faction_of(state, pid) == faction:
            return pid
    return None


def foundation_id(state: GameState) -> Optional[str]:
    return _player_with_faction(state, FOUNDATION)


def insurgency_id(state: GameState) -> Optional[str]:
    return _player_with_faction(state, INSURGENCY)


def opponent_of(state: GameState, player_id: str) -> Optional[str]:
    for pid in state.players:
        if pid != player_id:
            return pid
    return None


# ---------------------------------------------------------------------------
# Card constructors
# ---------------------------------------------------------------------------
def _card(name: str, ctype: CardType, text: str = "", **attrs: Any) -> CardDefinition:
    cd = CardDefinition(
        name=name,
        mana_cost=None,
        domain="SCP",
        text=text,
        characteristics=Characteristics(types={ctype}),
    )
    cd.scp_kind = ctype
    for key, value in attrs.items():
        setattr(cd, "scp_" + key, value)
    return cd


def make_anomaly(name: str, threshold: int, value: int, *, trap: bool = False,
                 cost: int = 0, text: str = "", on_contain: Optional[Callable] = None,
                 on_free: Optional[Callable] = None, on_access: Optional[Callable] = None,
                 breach_on_free: Optional[int] = None) -> CardDefinition:
    """Foundation agenda. ``threshold`` advancement to lock; ``value`` points when contained.

    A ``trap`` looks like an anomaly (advanceable, fogged) but punishes on access via
    ``on_access`` (default: deal 2 damage). ``breach_on_free`` overrides how much a freed
    real anomaly adds to Total Breach (defaults to its value).
    """
    return _card(name, CardType.SCP_ANOMALY, text, threshold=threshold, value=value,
                 trap=trap, cost=cost, on_contain=on_contain, on_free=on_free,
                 on_access=on_access, breach_on_free=breach_on_free)


def make_layer(name: str, ltype: str, strength: int, rez: int, *,
               sub: Optional[str] = None, text: str = "") -> CardDefinition:
    """Foundation containment layer (ICE). ``ltype`` in LAYER_TYPES; ``sub`` overrides the
    default subroutine for that type (end_run / neutralize / expose / damage2 / discard)."""
    assert ltype in LAYER_TYPES, f"bad layer type {ltype}"
    return _card(name, CardType.SCP_LAYER, text, ltype=ltype, strength=strength,
                 rez=rez, sub=sub or _DEFAULT_SUB[ltype])


def make_asset(name: str, *, cost: int = 0, text: str = "",
               on_install: Optional[Callable] = None,
               on_turn_start: Optional[Callable] = None,
               ability: Optional[Callable] = None,
               ability_cost: int = 0, ability_ap: int = 1) -> CardDefinition:
    """Foundation persistent. ``ability(game, pid, obj, target)`` is an activated ability
    costing ``ability_ap`` AP + ``ability_cost`` Funding (fired via ``activate_ability``)."""
    return _card(name, CardType.SCP_ASSET, text, cost=cost, on_install=on_install,
                 on_turn_start=on_turn_start, ability=ability,
                 ability_cost=ability_cost, ability_ap=ability_ap)


def make_operation(name: str, *, cost: int = 0, text: str = "",
                   effect: Optional[Callable] = None) -> CardDefinition:
    return _card(name, CardType.SCP_OPERATION, text, cost=cost, effect=effect)


def make_operative(name: str, breaks: str, power: int, *, boost: int = 1,
                   cost: int = 0, text: str = "") -> CardDefinition:
    """Insurgency breaker. Breaks layers of type ``breaks``; ``power`` base, ``boost`` Cells
    per +1 power for the encounter."""
    assert breaks in LAYER_TYPES, f"bad break type {breaks}"
    return _card(name, CardType.SCP_OPERATIVE, text, breaks=breaks, power=power,
                 boost=boost, cost=cost)


def make_tool(name: str, *, cost: int = 0, text: str = "",
              on_install: Optional[Callable] = None,
              ability: Optional[Callable] = None,
              ability_cost: int = 0, ability_ap: int = 1) -> CardDefinition:
    """Insurgency persistent. ``ability(game, pid, obj, target)`` is an activated ability
    costing ``ability_ap`` AP + ``ability_cost`` Cells (fired via ``activate_ability``)."""
    return _card(name, CardType.SCP_TOOL, text, cost=cost, on_install=on_install,
                 ability=ability, ability_cost=ability_cost, ability_ap=ability_ap)


def make_event(name: str, *, cost: int = 0, text: str = "",
               effect: Optional[Callable] = None) -> CardDefinition:
    return _card(name, CardType.SCP_EVENT, text, cost=cost, effect=effect)


def make_identity(name: str, faction: str, *, text: str = "",
                  passive: Optional[Callable] = None) -> CardDefinition:
    return _card(name, CardType.SCP_IDENTITY, text, faction=faction, passive=passive)


# ---------------------------------------------------------------------------
# Zones / movement / draw
# ---------------------------------------------------------------------------
def _zkey(ztype: ZoneType, owner: str) -> str:
    return f"{ztype.name.lower()}_{owner}"


def hand_ids(state: GameState, player_id: str) -> list[str]:
    z = state.zones.get(_zkey(ZoneType.HAND, player_id))
    return list(z.objects) if z else []


def deck_ids(state: GameState, player_id: str) -> list[str]:
    z = state.zones.get(_zkey(ZoneType.LIBRARY, player_id))
    return list(z.objects) if z else []


def discard_ids(state: GameState, player_id: str) -> list[str]:
    z = state.zones.get(_zkey(ZoneType.GRAVEYARD, player_id))
    return list(z.objects) if z else []


def _relocate(game, obj: GameObject, to_zone: ZoneType, *, source: Optional[str] = None) -> list[Event]:
    """Move an object between zones, keeping zone object-lists and obj.zone in sync, and
    emit a ZONE_CHANGE so interceptors/replays observe it. ``scp_from`` names the zone it left
    (hand, library, battlefield, graveyard); the pipeline reads no key of that name."""
    state = game.state
    left = obj.zone.name.lower()
    # remove from current zone list
    from_key = ("battlefield" if obj.zone in (ZoneType.BATTLEFIELD,)
                else _zkey(obj.zone, obj.owner))
    fz = state.zones.get(from_key)
    if fz and obj.id in fz.objects:
        fz.objects.remove(obj.id)
    to_key = "battlefield" if to_zone == ZoneType.BATTLEFIELD else _zkey(to_zone, obj.owner)
    if to_key not in state.zones and to_zone == ZoneType.BATTLEFIELD:
        state.zones[to_key] = Zone(type=ZoneType.BATTLEFIELD, owner=None)
    tz = state.zones.get(to_key)
    obj.zone = to_zone
    if tz and obj.id not in tz.objects:
        tz.objects.append(obj.id)
    return game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={"object_id": obj.id, "to_zone_type": to_zone, "to_zone": to_key, "scp_from": left},
        source=source or obj.id,
        controller=obj.controller,
    ))


def draw_cards(game, player_id: str, n: int = 1) -> list[Event]:
    """Move the top ``n`` library cards to hand. Decking out is not an scp loss (the
    spec has no self-inflicted loss); an empty library simply draws nothing."""
    state = game.state
    events: list[Event] = []
    for _ in range(n):
        dz = state.zones.get(_zkey(ZoneType.LIBRARY, player_id))
        if not dz or not dz.objects:
            break
        top = dz.objects[-1]
        obj = state.objects.get(top)
        if obj is None:
            dz.objects.pop()
            continue
        events.extend(_relocate(game, obj, ZoneType.HAND))
        events.append(Event(type=EventType.DRAW, payload={"player": player_id, "object_id": top}))
    return events


def _emit(game, etype: EventType, controller: Optional[str] = None, **payload: Any) -> list[Event]:
    return game.emit(Event(type=etype, payload=payload, source="SCP_SYSTEM", controller=controller))


def game_rng(state: GameState) -> random.Random:
    """The source of every random choice SCP makes: the game's own RNG, ``turn_state._get_rng``.

    ``state._rng`` when it is set (a fork that ``redeal_pools`` re-dealt sets it). Otherwise it is
    built once and kept there: ``random.Random(state.rng_seed)`` when the seed is set, else a
    ``random.Random`` seeded by one draw from the global ``random`` at the game's first random step.
    No later random step reads the global stream, so a caller that seeds only that stream still
    replays its game.
    """
    return _get_rng(state)


# ---------------------------------------------------------------------------
# Resource / AP helpers
# ---------------------------------------------------------------------------
def reset_turn_resources(state: GameState, player_id: str) -> None:
    r = ensure_scp_state(state, player_id)
    r["ap"] = AP_PER_TURN


def _spend_ap(r: dict, n: int = 1) -> bool:
    if r["ap"] < n:
        return False
    r["ap"] -= n
    return True


def _spend_credits(r: dict, n: int) -> bool:
    if r["credits"] < n:
        return False
    r["credits"] -= n
    return True


# ---------------------------------------------------------------------------
# Card-effect helpers — the vocabulary card closures call. Each is a thin,
# directly-callable function (no AP/credit gate; the playing verb already paid
# that). They mutate the per-player record and emit the matching event so the
# log/frontend observe the effect. Used by card on_*/effect/ability closures.
# ---------------------------------------------------------------------------
def add_credits(state: GameState, player_id: str, n: int) -> list[Event]:
    ensure_scp_state(state, player_id)["credits"] = max(0, ensure_scp_state(state, player_id)["credits"] + n)
    return []


def add_breach(game, n: int) -> list[Event]:
    """Raise the shared Total Breach clock (kept on the Foundation record). A breach-doctrine
    Insurgency identity (Sarkic Cult) adds ``breach_event_bonus`` to every breach event — this is
    the only path breach events take, so the bonus lands exactly on Leak/Wetwork/Anonymous Tip."""
    state = game.state
    fid = foundation_id(state)
    if fid is None:
        return []
    iid = insurgency_id(state)
    if iid is not None:
        n += int(ensure_scp_state(state, iid).get("breach_event_bonus", 0))
    fr = ensure_scp_state(state, fid)
    fr["total_breach"] += n
    return _emit(game, EventType.SCP_BREACH, amount=n, total_breach=fr["total_breach"])


def reduce_breach(game, n: int) -> list[Event]:
    """Roll the shared Total Breach clock back down (Foundation counterplay to the breach axis).
    Clamps at 0 — the Foundation re-contains loosed material rather than reversing past 'safe'."""
    state = game.state
    fid = foundation_id(state)
    if fid is None:
        return []
    fr = ensure_scp_state(state, fid)
    before = fr["total_breach"]
    fr["total_breach"] = max(0, before - n)
    return _emit(game, EventType.SCP_BREACH, amount=fr["total_breach"] - before,
                 total_breach=fr["total_breach"])


def expose(game, n: int = 1) -> list[Event]:
    """Tag the Insurgency (enables Foundation soft-kill punishment)."""
    state = game.state
    iid = insurgency_id(state)
    if iid is None:
        return []
    ir = ensure_scp_state(state, iid)
    ir["exposed"] = int(ir.get("exposed", 0)) + n
    return _emit(game, EventType.SCP_EXPOSE, controller=iid, player=iid, amount=n)


def mill(game, player_id: str, n: int) -> list[Event]:
    """Trash the top ``n`` cards of ``player_id``'s deck to discard (Insurgency sabotage). A
    denial-doctrine Insurgency identity (Black Lodge Cell) trashes ``mill_bonus`` extra per mill —
    every mill here is Insurgency→Foundation, so the bonus lands on Sabotage/Data Heist/Research."""
    state = game.state
    iid = insurgency_id(state)
    if iid is not None and player_id == foundation_id(state):
        n += int(ensure_scp_state(state, iid).get("mill_bonus", 0))
    events: list[Event] = []
    for _ in range(n):
        dz = state.zones.get(_zkey(ZoneType.LIBRARY, player_id))
        if not dz or not dz.objects:
            break
        top = state.objects.get(dz.objects[-1])
        if top is None:
            dz.objects.pop()
            continue
        events.extend(_relocate(game, top, ZoneType.GRAVEYARD))
    return events


def recover_anomaly(game, fid: str, n: int = 1, *, advancement: int = 0) -> list[Event]:
    """Foundation recontainment — reclaim the ``n`` highest-Value anomalies from the Foundation's
    discard. Milled *and* freed anomalies both land in the discard and stop counting toward
    ``_foundation_reachable_containment``; reclaiming one restores reachable Containment, so a deck
    built on this is hard to mill out or steal from (every freed/milled anomaly can come back).

    With ``advancement > 0`` it re-secures each anomaly straight onto a cell (face-down) with a head
    start toward locking, *preferring an empty cell that still has its layers* — when the Insurgency
    frees an anomaly the cell keeps its walls, so the reclaimed anomaly returns **behind existing
    defenses** rather than naked. With ``advancement == 0`` it returns to hand. Traps (Value 0) are
    skipped. Returns [] when the discard holds no real anomaly (the card supplies its own fallback)."""
    state = game.state
    r = ensure_scp_state(state, fid)
    anomalies = [state.objects.get(oid) for oid in discard_ids(state, fid)]
    anomalies = [o for o in anomalies if o is not None
                 and getattr(o.card_def, "scp_kind", None) == CardType.SCP_ANOMALY
                 and int(getattr(o.card_def, "scp_value", 0) or 0) > 0]
    anomalies.sort(key=lambda o: int(getattr(o.card_def, "scp_value", 0) or 0), reverse=True)
    events: list[Event] = []
    for o in anomalies[:n]:
        if advancement > 0:
            defended = next((c for c in r["cells"]
                             if c["anomaly"] is None and c["layers"]), None)
            events.extend(_install_anomaly(game, fid, o, defended["id"] if defended else None))
            threshold = int(getattr(o.card_def, "scp_threshold", 0) or 0)
            o.state.scp_advancement = min(advancement, max(0, threshold - 1))  # never auto-lock
        else:
            events.extend(_relocate(game, o, ZoneType.HAND))
    return events


def reinforce(state: GameState, layer_obj: GameObject, n: int) -> list[Event]:
    """Permanently raise a layer's effective strength (Foundation reinforcement tech)."""
    layer_obj.state.scp_strength_mod = int(getattr(layer_obj.state, "scp_strength_mod", 0)) + n
    return []


def trash_a_tool(game) -> list[Event]:
    """Foundation soft-kill: trash one installed Insurgency tool (or operative if no tool)."""
    state = game.state
    iid = insurgency_id(state)
    if iid is None:
        return []
    ir = ensure_scp_state(state, iid)
    for role in ("tool", "operative"):
        for oid in list(ir["rig"]):
            obj = state.objects.get(oid)
            if obj and getattr(obj.state, "scp_role", None) == role:
                ir["rig"].remove(oid)
                return _relocate(game, obj, ZoneType.GRAVEYARD)
    return []


def _effective_strength(state: GameState, layer: GameObject) -> int:
    """A layer's strength after reinforcement modifiers (read at break-check time)."""
    base = int(getattr(layer.card_def, "scp_strength", 0) or 0)
    mod = int(getattr(layer.state, "scp_strength_mod", 0) or 0)
    return max(0, base + mod)


# ---------------------------------------------------------------------------
# Shared verbs
# ---------------------------------------------------------------------------
def gain_credits(game, player_id: str) -> tuple[bool, str, list[Event]]:
    r = ensure_scp_state(game.state, player_id)
    if not _spend_ap(r):
        return False, "No actions left", []
    r["credits"] += GAIN_AMOUNT
    return True, "", []


def draw_action(game, player_id: str) -> tuple[bool, str, list[Event]]:
    r = ensure_scp_state(game.state, player_id)
    if not _spend_ap(r):
        return False, "No actions left", []
    return True, "", draw_cards(game, player_id, 1)


PLACED_KINDS = (CardType.SCP_ANOMALY, CardType.SCP_LAYER)
PLAYABLE_KINDS = PLACED_KINDS + (CardType.SCP_ASSET, CardType.SCP_TOOL, CardType.SCP_OPERATIVE,
                                 CardType.SCP_OPERATION, CardType.SCP_EVENT)


def placement_refusal(state: GameState, player_id: str, kind: Any, place: Optional[tuple]) -> Optional[str]:
    """Why ``player_id`` cannot play a card of ``kind`` to ``place``, or None when it can.

    ``place`` is None, ("new",), ("cell", <id>) or ("central", <name>). An anomaly goes to a new
    cell (None or ("new",)) or to one of the player's cells that holds no anomaly. A layer goes to a
    new cell, one of the player's cells or a central. Any other playable card takes no place."""
    if kind not in PLAYABLE_KINDS:
        return "Cannot play this card"
    if kind not in PLACED_KINDS:
        return "This card takes no place" if place is not None else None
    if place is None:
        return None if kind == CardType.SCP_ANOMALY else "Choose where it goes"
    if place[0] == "new":
        return None
    if place[0] == "cell":
        cell = _find_cell(ensure_scp_state(state, player_id), place[1] if len(place) > 1 else None)
        if cell is None:
            return "No such cell"
        if kind == CardType.SCP_ANOMALY and cell["anomaly"] is not None:
            return "Cell already holds an anomaly"
        return None
    if place[0] == "central":
        if kind == CardType.SCP_ANOMALY:
            return "Anomalies go in cells"
        return None if len(place) > 1 and place[1] in CENTRALS else "No such central"
    return "Not a legal placement"


def play_card(game, player_id: str, card_id: str, *, cell_id: Optional[int] = None,
              target: Optional[tuple] = None) -> tuple[bool, str, list[Event]]:
    """Spend 1 AP + the card's credit cost to install a card or resolve a one-shot.

    The card's place is ``target`` (("new",), ("cell", id) or ("central", name)), else
    ("cell", ``cell_id``) when ``cell_id`` is given, else none. ``placement_refusal`` says which
    places each kind takes; a card refused there, or one the player cannot pay for, changes nothing."""
    state = game.state
    r = ensure_scp_state(state, player_id)
    obj = state.objects.get(card_id)
    if not obj or obj.owner != player_id or obj.zone != ZoneType.HAND:
        return False, "Card not in hand", []
    cd = obj.card_def
    kind = getattr(cd, "scp_kind", None)
    place = tuple(target) if target else (("cell", cell_id) if cell_id is not None else None)
    refusal = placement_refusal(state, player_id, kind, place)
    if refusal:
        return False, refusal, []
    cost = int(getattr(cd, "scp_cost", 0) or 0)
    if r["ap"] < 1:
        return False, "No actions left", []
    if r["credits"] < cost:
        return False, "Not enough Funding" if r["faction"] == FOUNDATION else "Not enough Cells", []
    r["ap"] -= 1
    r["credits"] -= cost
    # The play is logged before what the card does, so a log reads cause, then effect.
    events = _emit(game, EventType.SCP_INSTALL, controller=player_id,
                   player=player_id, object_id=card_id, kind=kind.name)

    if kind == CardType.SCP_ANOMALY:
        events.extend(_install_anomaly(game, player_id, obj, place[1] if place and place[0] == "cell" else None))
    elif kind == CardType.SCP_LAYER:
        events.extend(_install_layer(game, player_id, obj, place))
    elif kind in (CardType.SCP_ASSET, CardType.SCP_TOOL, CardType.SCP_OPERATIVE):
        events.extend(_install_persistent(game, player_id, obj, kind))
    else:  # an operation or an event
        effect = getattr(cd, "scp_effect", None)
        if callable(effect):
            events.extend(faults.effect(state, card_id, "effect", effect, game, player_id))
        events.extend(_relocate(game, obj, ZoneType.GRAVEYARD))
    events.extend(check_scp_win(game))
    return True, "", events


def _new_cell(r: dict) -> dict:
    cell = {"id": r["next_cell_id"], "anomaly": None, "layers": []}
    r["next_cell_id"] += 1
    r["cells"].append(cell)
    return cell


def _find_cell(r: dict, cell_id: Optional[int]) -> Optional[dict]:
    if cell_id is None:
        return None
    for cell in r["cells"]:
        if cell["id"] == cell_id:
            return cell
    return None


def _cell_holding(r: dict, anomaly_id: str) -> Optional[dict]:
    """The player's cell whose occupant is ``anomaly_id``. A contained anomaly has left its cell,
    and a freed one sits in the discard, so neither has one."""
    for cell in r["cells"]:
        if cell.get("anomaly") == anomaly_id:
            return cell
    return None


def _install_anomaly(game, player_id: str, obj: GameObject, cell_id: Optional[int]) -> list[Event]:
    """Install face-down into the player's empty cell ``cell_id``, or into a new cell for None."""
    r = ensure_scp_state(game.state, player_id)
    cell = _new_cell(r) if cell_id is None else _find_cell(r, cell_id)
    cell["anomaly"] = obj.id
    obj.state.scp_role = "anomaly"
    obj.state.scp_facedown = True
    obj.state.scp_advancement = 0
    obj.state.scp_cell = cell["id"]
    obj.state.scp_status = "advancing"
    return _relocate(game, obj, ZoneType.BATTLEFIELD)


def _install_layer(game, player_id: str, obj: GameObject, place: tuple) -> list[Event]:
    """Install face-down and unrezzed at ``place``: ("central", name), ("cell", id) or ("new",)."""
    r = ensure_scp_state(game.state, player_id)
    obj.state.scp_role = "layer"
    obj.state.scp_facedown = True
    obj.state.scp_rezzed = False
    if place[0] == "central":
        r["centrals"][place[1]].append(obj.id)
        obj.state.scp_guard = ("central", place[1])
    else:
        cell = _new_cell(r) if place[0] == "new" else _find_cell(r, place[1])
        cell["layers"].append(obj.id)
        obj.state.scp_guard = ("cell", cell["id"])
    return _relocate(game, obj, ZoneType.BATTLEFIELD)


def _install_persistent(game, player_id: str, obj: GameObject, kind: CardType) -> list[Event]:
    r = ensure_scp_state(game.state, player_id)
    obj.state.scp_role = {CardType.SCP_ASSET: "asset", CardType.SCP_TOOL: "tool",
                           CardType.SCP_OPERATIVE: "operative"}[kind]
    obj.state.scp_facedown = (kind == CardType.SCP_ASSET)  # Foundation assets install hidden
    (r["assets"] if kind == CardType.SCP_ASSET else r["rig"]).append(obj.id)
    events = _relocate(game, obj, ZoneType.BATTLEFIELD)
    on_install = getattr(obj.card_def, "scp_on_install", None)
    if callable(on_install):
        events.extend(on_install(game, player_id, obj) or [])
    return events


def activate_ability(game, player_id: str, card_id: str, *,
                     target: Optional[tuple] = None) -> tuple[bool, str, list[Event]]:
    """Activate an installed asset/tool ability: spend its AP + credit cost, run its closure.

    The card declares ``scp_ability_ap`` (default 1) and ``scp_ability_cost`` (default 0).
    Closure signature: ``ability(game, player_id, obj, target) -> list[Event]``.
    """
    state = game.state
    r = ensure_scp_state(state, player_id)
    obj = state.objects.get(card_id)
    if not obj or obj.controller != player_id or obj.zone != ZoneType.BATTLEFIELD:
        return False, "Not your installed card", []
    ability = getattr(obj.card_def, "scp_ability", None)
    if not callable(ability):
        return False, "No activated ability", []
    ap_cost = int(getattr(obj.card_def, "scp_ability_ap", 1) or 0)
    credit_cost = int(getattr(obj.card_def, "scp_ability_cost", 0) or 0)
    if r["ap"] < ap_cost:
        return False, "No actions left", []
    if r["credits"] < credit_cost:
        return False, "Not enough Funding" if r["faction"] == FOUNDATION else "Not enough Cells", []
    r["ap"] -= ap_cost
    r["credits"] -= credit_cost
    events = _emit(game, EventType.SCP_ACTIVATE, controller=player_id,
                   player=player_id, object_id=card_id)
    events.extend(ability(game, player_id, obj, target) or [])
    events.extend(check_scp_win(game))
    return True, "", events


# ---------------------------------------------------------------------------
# Foundation verbs: advance / contain
# ---------------------------------------------------------------------------
def advance(game, player_id: str, anomaly_id: str) -> tuple[bool, str, list[Event]]:
    """Foundation: spend 1 AP + 1 credit to place an advancement token (public)."""
    state = game.state
    r = ensure_scp_state(state, player_id)
    obj = state.objects.get(anomaly_id)
    if not obj or obj.controller != player_id or getattr(obj.state, "scp_role", None) != "anomaly":
        return False, "Not your anomaly", []
    if getattr(obj.state, "scp_status", None) != "advancing":
        return False, "Anomaly is not advanceable", []
    if _cell_holding(r, anomaly_id) is None:
        return False, "Anomaly is not in a cell", []
    if r["ap"] < 1:
        return False, "No actions left", []
    if r["credits"] < 1:
        return False, "Not enough Funding" if r["faction"] == FOUNDATION else "Not enough Cells", []
    r["ap"] -= 1
    r["credits"] -= 1
    obj.state.scp_advancement = int(getattr(obj.state, "scp_advancement", 0)) + 1
    return True, "", _emit(game, EventType.SCP_ADVANCE, controller=player_id,
                           player=player_id, object_id=anomaly_id,
                           advancement=obj.state.scp_advancement)


def contain(game, player_id: str, anomaly_id: str) -> tuple[bool, str, list[Event]]:
    """Foundation: lock an anomaly whose advancement met its threshold → score its value."""
    state = game.state
    r = ensure_scp_state(state, player_id)
    obj = state.objects.get(anomaly_id)
    if not obj or obj.controller != player_id or getattr(obj.state, "scp_role", None) != "anomaly":
        return False, "Not your anomaly", []
    cell = _cell_holding(r, anomaly_id)
    if cell is None:
        return False, "Anomaly is not in a cell", []
    cd = obj.card_def
    threshold = int(getattr(cd, "scp_threshold", 0) or 0)
    if int(getattr(obj.state, "scp_advancement", 0)) < threshold:
        return False, "Not enough advancement to contain", []
    if r["ap"] < 1:
        return False, "No actions left", []
    r["ap"] -= 1
    value = int(getattr(cd, "scp_value", 0) or 0)
    obj.state.scp_status = "contained"
    obj.state.scp_facedown = False
    cell["anomaly"] = None  # the cell keeps its layers
    r["containment_points"] += value
    events = _emit(game, EventType.SCP_CONTAIN, controller=player_id,
                   player=player_id, object_id=anomaly_id, value=value,
                   containment_points=r["containment_points"])
    on_contain = getattr(cd, "scp_on_contain", None)
    if callable(on_contain):
        events.extend(on_contain(game, player_id, obj) or [])
    events.extend(check_scp_win(game))
    return True, "", events


# ---------------------------------------------------------------------------
# Insurgency verb: infiltrate (the run) + damage
# ---------------------------------------------------------------------------
def _layer_stack(state: GameState, fid: str, target: tuple) -> list[str]:
    fr = ensure_scp_state(state, fid)
    if target[0] == "central":
        return fr["centrals"].get(target[1], [])
    cell = _find_cell(fr, target[1])
    return cell["layers"] if cell else []


def _can_break(state: GameState, insurgent_id: str, layer: GameObject) -> tuple[bool, int]:
    """Does the Insurgency control a breaker that can crack this layer, and at what Cell cost?"""
    ir = ensure_scp_state(state, insurgent_id)
    ltype = getattr(layer.card_def, "scp_ltype", None)
    strength = _effective_strength(state, layer)
    best: Optional[int] = None
    for oid in ir["rig"]:
        op = state.objects.get(oid)
        if not op or getattr(op.state, "scp_role", None) != "operative":
            continue
        if getattr(op.card_def, "scp_breaks", None) != ltype:
            continue
        power = int(getattr(op.card_def, "scp_power", 0) or 0)
        boost = max(1, int(getattr(op.card_def, "scp_boost", 1) or 1))
        deficit = max(0, strength - power)
        cost = deficit * boost
        if power + (ir["credits"] // boost) >= strength:
            if best is None or cost < best:
                best = cost
    return (best is not None), (best or 0)


def deal_damage(game, insurgent_id: str, n: int) -> list[Event]:
    """Discard ``n`` random cards from the Insurgency's hand. Damage with an empty hand =
    burned out (flatline) → Foundation soft-kill win (resolved by check_scp_win)."""
    state = game.state
    ir = ensure_scp_state(state, insurgent_id)
    # Foundation kill-identity (Overseer Council): punishment bites +1 harder while the Insurgency
    # is exposed (tag-then-burn). Backward-compatible — damage_bonus defaults to 0 otherwise.
    fid = foundation_id(state)
    if fid is not None and int(ir.get("exposed", 0)) > 0:
        n += int(ensure_scp_state(state, fid).get("damage_bonus", 0))
    events: list[Event] = []
    for _ in range(n):
        hand = hand_ids(state, insurgent_id)
        if not hand:
            ir["burned_out"] = True
            break
        victim = state.objects.get(game_rng(state).choice(hand))
        if victim:
            events.extend(_relocate(game, victim, ZoneType.GRAVEYARD))
    events.extend(_emit(game, EventType.SCP_DAMAGE, controller=insurgent_id,
                        player=insurgent_id, amount=n))
    return events


def _operatives(state: GameState, ir: dict) -> list[str]:
    """The breakers in the Insurgency's rig, oldest first."""
    return [oid for oid in ir["rig"]
            if getattr(state.objects.get(oid), "state", None)
            and getattr(state.objects[oid].state, "scp_role", None) == "operative"]


def _trash_operative(game, ir: dict, operative_id: str) -> list[Event]:
    ir["rig"].remove(operative_id)
    return _relocate(game, game.state.objects[operative_id], ZoneType.GRAVEYARD)


def _rez_cost(layer: GameObject) -> int:
    return int(getattr(layer.card_def, "scp_rez", 0) or 0)


def _resolve_subroutine(game, insurgent_id: str, layer: GameObject, run: dict) -> list[Event]:
    """Fire an unbroken layer's subroutine. Sets run['ended'] for end_run, and run['pending'] to
    NEUTRALIZE when a sentry must pick one of 2 or more breakers."""
    state = game.state
    ir = ensure_scp_state(state, insurgent_id)
    sub = getattr(layer.card_def, "scp_sub", None) or _DEFAULT_SUB.get(
        getattr(layer.card_def, "scp_ltype", ""), "expose")
    events: list[Event] = []
    if sub == "end_run":
        run["ended"] = True
    elif sub == "neutralize":
        # trash one rig operative (the chooser picks among 2 or more); if none, 1 damage
        operatives = _operatives(state, ir)
        if len(operatives) >= 2:
            run["pending"] = NEUTRALIZE
        elif operatives:
            run["trashed"] = operatives[0]
            events.extend(_trash_operative(game, ir, operatives[0]))
        else:
            events.extend(deal_damage(game, insurgent_id, 1))
    elif sub == "damage2":
        events.extend(deal_damage(game, insurgent_id, 2))
    elif sub == "expose":
        ir["exposed"] = int(ir.get("exposed", 0)) + 1
        events.extend(_emit(game, EventType.SCP_EXPOSE, controller=insurgent_id, player=insurgent_id))
    elif sub == "discard":
        hand = hand_ids(state, insurgent_id)
        if hand:
            victim = state.objects.get(game_rng(state).choice(hand))
            if victim:
                events.extend(_relocate(game, victim, ZoneType.GRAVEYARD))
    return events


# ---------------------------------------------------------------------------
# The run as resumable steps. A run in progress is the runner's record's "run" entry, plain JSON:
#   {"target": [kind, name_or_cell_id], "layers": [layer ids, snapshot at the start], "at": index,
#    "pending": REZ | BREAK | NEUTRALIZE | None, "rezzed": bool, "broken": bool, "ended": bool}
# It stops at each choice a seat makes and is removed when the run is over.
# ---------------------------------------------------------------------------
REZ, BREAK, NEUTRALIZE = "rez", "break", "neutralize"

# The faction that picks which breaker a firing sentry trashes when the rig holds 2 or more.
NEUTRALIZE_CHOOSER = FOUNDATION


def _runner_of_run(state: GameState) -> Optional[str]:
    for pid in state.players:
        r = state.scp_state.get(pid)
        if r is not None and "run" in r:
            return pid
    return None


def run_refusal(state: GameState, runner: str, target: Optional[tuple]) -> Optional[str]:
    """Why ``runner`` cannot run ``target``, or None: only the Insurgency runs, and only a cell the
    Foundation has or a central."""
    if ensure_scp_state(state, runner)["faction"] != INSURGENCY:
        return "Only the Insurgency runs"
    if not target or target[0] not in ("cell", "central"):
        return "Bad target"
    if target[0] == "central":
        return None if len(target) > 1 and target[1] in CENTRALS else "No such central"
    fid = foundation_id(state)
    if _find_cell(ensure_scp_state(state, fid), target[1] if len(target) > 1 else None) is None:
        return "No such cell"
    return None


def begin_run(game, runner: str, target: tuple) -> tuple[bool, str, list[Event]]:
    """Start a run on ``target`` (("cell", id) or ("central", name)): the checks, the AP, the
    SCP_INFILTRATE event, then the walk to its first stop or its end."""
    state = game.state
    ir = ensure_scp_state(state, runner)
    fid = foundation_id(state)
    if fid is None:
        return False, "No Foundation", []
    refusal = run_refusal(state, runner, target)
    if refusal:
        return False, refusal, []
    if _runner_of_run(state) is not None:
        return False, "A run is in progress", []
    if ir["ap"] < 1:
        return False, "No actions left", []
    ir["ap"] -= 1
    events = _emit(game, EventType.SCP_INFILTRATE, controller=runner,
                   player=runner, target=list(target))
    ir["run"] = {"target": list(target), "layers": list(_layer_stack(state, fid, target)),
                 "at": 0, "pending": None, "rezzed": False, "broken": False, "ended": False}
    events.extend(_advance_run(game))
    return True, "", events


def _advance_run(game) -> list[Event]:
    """Meet the run's layers from run['at'] on, in install order, until a seat must choose. After
    the last layer: access (unless a barrier ended the run), the win check, and the run is over."""
    state = game.state
    runner = _runner_of_run(state)
    ir = state.scp_state[runner]
    run = ir["run"]
    fr = ensure_scp_state(state, foundation_id(state))
    events: list[Event] = []
    while not run["ended"] and run["at"] < len(run["layers"]):
        layer = state.objects.get(run["layers"][run["at"]])
        if layer is None:
            run["at"] += 1
            continue
        run["rezzed"] = bool(getattr(layer.state, "scp_rezzed", False))
        run["broken"] = False
        if not run["rezzed"] and fr["credits"] >= _rez_cost(layer):
            run["pending"] = REZ  # an unaffordable layer passes unrezzed, unasked
            return events
        events.extend(_meet_rezzed(game, runner, run, layer))
        if run["pending"]:
            return events
    if not run["ended"]:
        events.extend(_access(game, runner, tuple(run["target"])))
    events.extend(check_scp_win(game))
    ir.pop("run")
    return events


def _meet_rezzed(game, runner: str, run: dict, layer: GameObject) -> list[Event]:
    """The rest of one layer once its rez is settled: a breakable rezzed layer stops for the
    runner; an unbreakable one fires; then the encounter."""
    if not run["rezzed"]:
        return _end_layer(game, runner, run, layer)
    can, _cost = _can_break(game.state, runner, layer)
    if can:
        run["pending"] = BREAK
        return []
    events = _resolve_subroutine(game, runner, layer, run)
    if run["pending"]:
        return events
    return events + _end_layer(game, runner, run, layer)


def _end_layer(game, runner: str, run: dict, layer: GameObject) -> list[Event]:
    """The encounter is over: SCP_LAYER_ENCOUNTER, with ``scp_trashed`` when the layer trashed a breaker."""
    run["at"] += 1
    trashed = run.pop("trashed", None)  # set and taken within one call: never there at a stop
    extra = {"scp_trashed": trashed} if trashed else {}
    return _emit(game, EventType.SCP_LAYER_ENCOUNTER, controller=runner, player=runner,
                 layer_id=layer.id, rezzed=run["rezzed"], broken=run["broken"], **extra)


def run_decision(state: GameState) -> Optional[tuple[str, str, str]]:
    """The run's pending stop as (seat, kind, layer id), or None."""
    runner = _runner_of_run(state)
    if runner is None or state.scp_state[runner]["run"]["pending"] is None:
        return None
    run = state.scp_state[runner]["run"]
    seat = {REZ: foundation_id(state), BREAK: runner,
            NEUTRALIZE: _player_with_faction(state, NEUTRALIZE_CHOOSER)}[run["pending"]]
    return seat, run["pending"], run["layers"][run["at"]]


def answer_run(game, choice) -> list[Event]:
    """Answer the pending stop and walk on. ``choice`` is True or False at REZ and BREAK, and the
    id of the breaker to trash at NEUTRALIZE."""
    state = game.state
    if run_decision(state) is None:
        raise ValueError("No run decision is pending")
    runner = _runner_of_run(state)
    ir = state.scp_state[runner]
    run = ir["run"]
    layer = state.objects[run["layers"][run["at"]]]
    kind, run["pending"] = run["pending"], None
    if kind == REZ:
        fr = ensure_scp_state(state, foundation_id(state))
        if choice and fr["credits"] >= _rez_cost(layer):
            fr["credits"] -= _rez_cost(layer)
            layer.state.scp_rezzed = True
            layer.state.scp_facedown = False
            run["rezzed"] = True
        events = _meet_rezzed(game, runner, run, layer)
    elif kind == BREAK:
        if choice:
            _can, cost = _can_break(state, runner, layer)
            ir["credits"] -= cost
            run["broken"] = True
            events = _end_layer(game, runner, run, layer)
        else:
            events = _resolve_subroutine(game, runner, layer, run)
            if not run["pending"]:
                events.extend(_end_layer(game, runner, run, layer))
    else:
        run["trashed"] = choice
        events = _trash_operative(game, ir, choice) + _end_layer(game, runner, run, layer)
    if not run["pending"]:
        events.extend(_advance_run(game))
    return events


def infiltrate(game, insurgent_id: str, target: tuple, *,
               rez_policy: Optional[Callable] = None,
               break_policy: Optional[Callable] = None,
               neutralize_policy: Optional[Callable] = None) -> tuple[bool, str, list[Event]]:
    """Insurgency run, resolved whole. ``target`` = ("cell", cell_id) or ("central", name).

    rez_policy(foundation_rec, layer) -> bool : Foundation's reactive rez choice, asked at each
        unrezzed layer it can pay for (default: greedy — rez it).
    break_policy(insurgent_rec, layer, can_break, cost) -> bool : Insurgency's break choice, asked
        at each rezzed layer it can break (default: break whenever able).
    neutralize_policy(foundation_rec, breaker_ids) -> id : the Foundation's choice of the breaker a
        firing sentry trashes, asked when the rig holds 2 or more (default: the oldest).
    Served play never calls this: it answers every stop of a run through ``scp_actions``, a bot seat
    through its bot and a person's by request.
    """
    state = game.state
    rezzer = rez_policy or (lambda frec, layer: frec["credits"] >= _rez_cost(layer))
    breaker = break_policy or (lambda irec, layer, can, cost: can)
    chooser = neutralize_policy or (lambda frec, breaker_ids: breaker_ids[0])
    ok, reason, events = begin_run(game, insurgent_id, target)
    while ok and (stop := run_decision(state)) is not None:
        _seat, kind, layer_id = stop
        layer = state.objects[layer_id]
        ir = ensure_scp_state(state, insurgent_id)
        if kind == REZ:
            choice = bool(rezzer(ensure_scp_state(state, foundation_id(state)), layer))
        elif kind == BREAK:
            _can, cost = _can_break(state, insurgent_id, layer)
            choice = bool(breaker(ir, layer, True, cost))
        else:
            choice = chooser(ensure_scp_state(state, foundation_id(state)), list(_operatives(state, ir)))
        events.extend(answer_run(game, choice))
    return ok, reason, events


def _access(game, insurgent_id: str, target: tuple) -> list[Event]:
    """SCP_ACCESS, with ``scp_anomaly`` when the cell holds one; then the central's effect, the
    sprung trap or the free."""
    state = game.state
    fr = ensure_scp_state(state, foundation_id(state))
    cell = _find_cell(fr, target[1]) if target[0] == "cell" else None
    anomaly = state.objects.get(cell["anomaly"]) if cell and cell.get("anomaly") else None
    extra = {"scp_anomaly": anomaly.id} if anomaly else {}
    events = _emit(game, EventType.SCP_ACCESS, controller=insurgent_id,
                   player=insurgent_id, target=list(target), **extra)
    if target[0] == "central":
        return events + _access_central(game, insurgent_id, target[1])
    if anomaly is None:
        return events  # empty cell — nothing to free
    cd = anomaly.card_def
    if bool(getattr(cd, "scp_trap", False)):
        events.extend(_spring_trap(game, insurgent_id, anomaly))
        cell["anomaly"] = None
        events.extend(_relocate(game, anomaly, ZoneType.GRAVEYARD))
        return events
    events.extend(_free_anomaly(game, insurgent_id, anomaly, cell))
    return events


def _access_central(game, insurgent_id: str, name: str) -> list[Event]:
    """Espionage/sabotage on a central — the Insurgency's disruption surface when no cell is
    worth cracking. Centrals never grant Liberation (no anomaly); their payoff is tempo so the
    run still does *something* when the cells are walled. Deliberately no breach here (that would
    over-feed the breach-rush axis):

      HQ       → trash 1 random card from the Foundation's hand (espionage / hand attrition).
      Research → trash the top 2 of the Foundation's deck (sabotage / mill).
      Archives → the Insurgency draws 1 (intel pulled from the archived files).
    """
    state = game.state
    fid = foundation_id(state)
    events: list[Event] = []
    effect = "none"
    if name == "hq" and fid is not None:
        hand = hand_ids(state, fid)
        if hand:
            victim = state.objects.get(game_rng(state).choice(hand))
            if victim:
                events.extend(_relocate(game, victim, ZoneType.GRAVEYARD))
                effect = "hand_trash"
    elif name == "research" and fid is not None:
        events.extend(mill(game, fid, 2))
        effect = "mill"
    elif name == "archives":
        events.extend(draw_cards(game, insurgent_id, 1))
        effect = "draw"
    events.extend(_emit(game, EventType.SCP_SABOTAGE, controller=insurgent_id,
                        player=insurgent_id, central=name, effect=effect))
    return events


def _spring_trap(game, insurgent_id: str, anomaly: GameObject) -> list[Event]:
    on_access = getattr(anomaly.card_def, "scp_on_access", None)
    if callable(on_access):
        return on_access(game, insurgent_id, anomaly) or []
    return deal_damage(game, insurgent_id, 2)  # default trap bite


def _free_anomaly(game, insurgent_id: str, anomaly: GameObject, cell: dict) -> list[Event]:
    state = game.state
    fid = foundation_id(state)
    ir = ensure_scp_state(state, insurgent_id)
    fr = ensure_scp_state(state, fid)
    cd = anomaly.card_def
    value = int(getattr(cd, "scp_value", 0) or 0)
    # A steal-engine identity (e.g. Black Queen Cell) banks bonus Liberation per free.
    ir["liberation_points"] += value + int(ir.get("free_bonus_lib", 0))
    breach = getattr(cd, "scp_breach_on_free", None)
    breach = value if breach is None else int(breach)
    fr["total_breach"] += breach
    cell["anomaly"] = None
    events = _emit(game, EventType.SCP_FREE, controller=insurgent_id,
                   player=insurgent_id, object_id=anomaly.id, value=value,
                   liberation_points=ir["liberation_points"])
    events.extend(_emit(game, EventType.SCP_BREACH, controller=insurgent_id,
                        amount=breach, total_breach=fr["total_breach"]))
    on_free = getattr(cd, "scp_on_free", None)
    if callable(on_free):
        events.extend(on_free(game, insurgent_id, anomaly) or [])
    events.extend(_relocate(game, anomaly, ZoneType.GRAVEYARD))
    return events


# ---------------------------------------------------------------------------
# Win check (the single arbiter; run as a state-based action)
# ---------------------------------------------------------------------------
def _declare_win(game, winner: str, loser: str, reason: str) -> list[Event]:
    state = game.state
    if state.players[loser].has_lost:
        return []
    state.players[loser].has_lost = True
    return game.emit(Event(
        type=EventType.SCP_WIN,
        payload={"winner": winner, "loser": loser, "reason": reason},
        source="SCP_SYSTEM", controller=winner,
    )) + game.emit(Event(
        type=EventType.PLAYER_LOSES,
        payload={"player": loser, "reason": reason, "winner": winner},
        source="SCP_SYSTEM", controller=winner,
    ))


def _foundation_reachable_containment(state: GameState, fid: str) -> int:
    """The most Containment the Foundation could still reach: current points plus the Value of every
    anomaly it can still contain — uncontained-and-unfreed, in its library, hand, or installed on a
    cell. Traps (Value 0) add nothing. When this falls below CONTAINMENT_TARGET the Foundation's
    primary win is mathematically dead — the Insurgency has loosed too many anomalies for it to ever
    reach the target."""
    f = ensure_scp_state(state, fid)
    total = f["containment_points"]
    for oid in hand_ids(state, fid) + deck_ids(state, fid):
        obj = state.objects.get(oid)
        if obj is not None and getattr(obj.card_def, "scp_kind", None) == CardType.SCP_ANOMALY:
            total += int(getattr(obj.card_def, "scp_value", 0) or 0)
    for cell in f["cells"]:
        anomaly = state.objects.get(cell.get("anomaly")) if cell.get("anomaly") else None
        if anomaly is not None and getattr(anomaly.state, "scp_status", None) != "contained":
            total += int(getattr(anomaly.card_def, "scp_value", 0) or 0)
    return total


def check_scp_win(game) -> list[Event]:
    state = game.state
    fid = foundation_id(state)
    iid = insurgency_id(state)
    if fid is None or iid is None:
        return []
    if state.players[fid].has_lost or state.players[iid].has_lost:
        return []
    f = ensure_scp_state(state, fid)
    i = ensure_scp_state(state, iid)
    if f["containment_points"] >= CONTAINMENT_TARGET:
        return _declare_win(game, fid, iid, "containment")
    if i.get("burned_out"):
        return _declare_win(game, fid, iid, "burnout")
    if i["liberation_points"] >= LIBERATION_TARGET:
        return _declare_win(game, iid, fid, "liberation")
    if f["total_breach"] >= BREACH_CATASTROPHE:
        return _declare_win(game, iid, fid, "total_breach")
    # Foundation collapse — the decisive resolution of mutual exhaustion (the game has no draw).
    # The Foundation's mandate is Containment; once it can no longer reach the target — its remaining
    # anomaly Value spent by the Insurgency's frees (see _foundation_reachable_containment) — it has
    # failed to contain, and the Insurgency wins by default. This converts the old ~0.4% "ran to the
    # turn cap" stall (a board where neither side can progress — the Foundation out of anomalies, the
    # Insurgency out of targets) into a clean Insurgency win, and fixes the matching human-play hang.
    # Guard: the soft-kill (burnout) needs an *empty* Insurgency hand, so while the Insurgency still
    # holds cards (>=2) the Foundation cannot flatline it this turn and collapse is the true outcome;
    # if the hand is nearly empty we defer, leaving a genuine burnout window to resolve on its own.
    if (_foundation_reachable_containment(state, fid) < CONTAINMENT_TARGET
            and len(hand_ids(state, iid)) >= 2):
        return _declare_win(game, iid, fid, "foundation_collapse")
    return []


# ---------------------------------------------------------------------------
# Fog of war: redaction logic (wired into the per-viewer serializer in Phase 5)
# ---------------------------------------------------------------------------
def card_hidden_from(state: GameState, obj: GameObject, viewer_id: Optional[str]) -> bool:
    """True if ``obj``'s identity must be hidden from ``viewer_id`` (face-down and not theirs).
    The advancement token COUNT stays public even when the identity is hidden."""
    if viewer_id is not None and obj.owner == viewer_id:
        return False
    return bool(getattr(obj.state, "scp_facedown", False))


def public_board(state: GameState, viewer_id: Optional[str]) -> dict:
    """A viewer-specific board snapshot with face-down identities redacted. Used by the
    frontend serializer (Phase 5); kept here so the redaction rule lives with the engine
    and can be unit-tested in Phase 1."""
    out: dict[str, Any] = {"players": {}}
    for pid in state.players:
        r = ensure_scp_state(state, pid)
        rec_out: dict[str, Any] = {
            "faction": r["faction"],
            "credits": r["credits"],
            "ap": r["ap"],
            "containment_points": r["containment_points"],
            "liberation_points": r["liberation_points"],
            "total_breach": r["total_breach"],
            "exposed": r["exposed"],
        }
        cells_out = []
        for cell in r["cells"]:
            anomaly = state.objects.get(cell["anomaly"]) if cell.get("anomaly") else None
            anomaly_view = None
            if anomaly is not None:
                hidden = card_hidden_from(state, anomaly, viewer_id)
                anomaly_view = {
                    "id": anomaly.id,  # opaque object id (not a fog leak — needed to advance/contain)
                    "advancement": int(getattr(anomaly.state, "scp_advancement", 0)),  # public
                    "name": ("[FACE-DOWN]" if hidden else anomaly.name),
                    "hidden": hidden,
                }
            layers_out = []
            for lid in cell["layers"]:
                layer = state.objects.get(lid)
                if not layer:
                    continue
                hidden = card_hidden_from(state, layer, viewer_id)
                layers_out.append({
                    "id": layer.id,
                    "name": ("[FACE-DOWN]" if hidden else layer.name),
                    "rezzed": bool(getattr(layer.state, "scp_rezzed", False)),
                    "hidden": hidden,
                })
            cells_out.append({"id": cell["id"], "anomaly": anomaly_view, "layers": layers_out})
        rec_out["cells"] = cells_out
        # Central-access layer stacks (HQ / Research / Archives) — a defensible board
        # region the Insurgency runs into via the central-infiltrate path. Face-down
        # identities redacted to the non-owner exactly like cell layers.
        centrals_out: dict[str, Any] = {}
        for cname in CENTRALS:
            stack = []
            for lid in r["centrals"].get(cname, []):
                layer = state.objects.get(lid)
                if not layer:
                    continue
                hidden = card_hidden_from(state, layer, viewer_id)
                stack.append({
                    "id": layer.id,
                    "name": ("[FACE-DOWN]" if hidden else layer.name),
                    "rezzed": bool(getattr(layer.state, "scp_rezzed", False)),
                    "hidden": hidden,
                })
            centrals_out[cname] = stack
        rec_out["centrals"] = centrals_out
        out["players"][pid] = rec_out
    return out


# ---------------------------------------------------------------------------
# Turn-manager support + game setup
# ---------------------------------------------------------------------------
def fire_turn_start_assets(game, player_id: str) -> list[Event]:
    """Run start-of-turn hooks on the active player's installed assets."""
    state = game.state
    r = ensure_scp_state(state, player_id)
    events: list[Event] = []
    for oid in list(r["assets"]):
        obj = state.objects.get(oid)
        if not obj:
            continue
        hook = getattr(obj.card_def, "scp_on_turn_start", None)
        if callable(hook):
            events.extend(hook(game, player_id, obj) or [])
    return events


def hand_limit(state: GameState, player_id: str) -> int:
    """The end-of-turn hand size: MAX_HAND, or the identity's ``max_hand`` (Site-19 Command: 6)."""
    return int(ensure_scp_state(state, player_id).get("max_hand") or MAX_HAND)


def discard_card(game, player_id: str, card_id: str) -> list[Event]:
    """Move one card from ``player_id``'s hand to their discard."""
    if card_id not in hand_ids(game.state, player_id):
        raise ValueError(f"{card_id} is not in {player_id}'s hand")
    return _relocate(game, game.state.objects[card_id], ZoneType.GRAVEYARD)


def discard_to_max(game, player_id: str) -> list[Event]:
    """End-of-turn cleanup for a caller that does not ask the player: discard at random down to
    the hand limit. The rules API (scp_actions) asks instead, with its ``discard`` decision."""
    state = game.state
    events: list[Event] = []
    while len(hand_ids(state, player_id)) > hand_limit(state, player_id):
        victim = state.objects.get(game_rng(state).choice(hand_ids(state, player_id)))
        if not victim:
            break
        events.extend(discard_card(game, player_id, victim.id))
    return events


def setup_scp_game(game, foundation_player: Player, insurgency_player: Player, *,
                    foundation_deck: list[CardDefinition], insurgency_deck: list[CardDefinition],
                    foundation_identity: Optional[CardDefinition] = None,
                    insurgency_identity: Optional[CardDefinition] = None,
                    shuffle: bool = True, rng: Optional[random.Random] = None,
                    opening_hand: int = 5) -> None:
    """Wire up a full scp game: factions, libraries, identities, opening hands, turn order
    (Foundation first). Decks are lists of CardDefinition (templates)."""
    rng = rng or game_rng(game.state)
    setup_scp_player(game, foundation_player, FOUNDATION)
    setup_scp_player(game, insurgency_player, INSURGENCY)

    for player, deck, identity in (
        (foundation_player, foundation_deck, foundation_identity),
        (insurgency_player, insurgency_deck, insurgency_identity),
    ):
        cards = list(deck)
        if shuffle:
            rng.shuffle(cards)
        for cd in cards:
            game.create_object(name=cd.name, owner_id=player.id, zone=ZoneType.LIBRARY,
                               characteristics=cd.characteristics, card_def=cd)
        if identity is not None:
            ident = game.create_object(name=identity.name, owner_id=player.id,
                                       zone=ZoneType.BATTLEFIELD,
                                       characteristics=identity.characteristics, card_def=identity)
            ident.state.scp_role = "identity"
            ensure_scp_state(game.state, player.id)["identity"] = ident.id
            # Apply the identity's passive once, at install. It mutates the player record
            # (e.g. starting credits, max_hand) — the engine reads those flags thereafter.
            passive = getattr(identity, "scp_passive", None)
            if callable(passive):
                passive(game, player.id, ident)
        draw_cards(game, player.id, opening_hand)

    tm = game.turn_manager
    if hasattr(tm, "set_turn_order"):
        tm.set_turn_order([foundation_player.id, insurgency_player.id])
