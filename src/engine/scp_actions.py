"""SCP rules API: who decides, what they may do, and one synchronous call that applies a choice.

A caller (a test, a bot, the server) drives a whole game with ``start``, then ``decision``,
``legal_actions`` and ``apply``, one decision at a time, with no turn-manager loop and no callback.
Five kinds of decision:

  main        the active seat's verbs
  rez         whether the Foundation rezzes the layer a run meets
  break       whether the runner breaks the rezzed layer it meets
  neutralize  which breaker a firing sentry trashes (NEUTRALIZE_CHOOSER decides)
  discard     the end-of-turn hand limit, one card at a time

Pending state lives in the player records (``"run"``, ``"ending_turn"``), so a fork carries it.
This module imports only from src.engine.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Optional

from . import scp
from .scp import BREAK, NEUTRALIZE, REZ
from .types import CardType, Event, ZoneType

MAIN, DISCARD = "main", "discard"
DECISION_KINDS = (MAIN, REZ, BREAK, NEUTRALIZE, DISCARD)

# The action kinds each decision takes.
ACTION_KINDS = {
    MAIN: ("gain", "draw", "play", "advance", "contain", "activate", "infiltrate", "end_turn"),
    REZ: ("rez", "decline"),
    BREAK: ("break", "decline"),
    NEUTRALIZE: ("neutralize",),
    DISCARD: ("discard",),
}

MAX_LABEL_WORDS = 6
_CENTRAL_NAMES = {"hq": "HQ", "research": "Research", "archives": "Archives"}
_PLACED_KINDS = (CardType.SCP_ANOMALY, CardType.SCP_LAYER)
_PLAYABLE_KINDS = _PLACED_KINDS + (CardType.SCP_ASSET, CardType.SCP_TOOL, CardType.SCP_OPERATIVE,
                                   CardType.SCP_OPERATION, CardType.SCP_EVENT)


@dataclass(frozen=True)
class SCPDecision:
    seat: str   # player id
    kind: str   # one of DECISION_KINDS


@dataclass(frozen=True)
class SCPAction:
    """One complete choice. ``card`` is an object id (the hand card, anomaly, installed card, layer,
    operative or card to discard); ``place`` is ("new",), ("cell", <id>) or ("central", <name>).
    ``label`` is at most 6 words with no ids; it is not part of the action's identity."""

    seat: str
    kind: str
    card: Optional[str] = None
    place: Optional[tuple] = None
    disabled_reason: Optional[str] = None
    label: str = field(default="", compare=False)

    @property
    def id(self) -> str:
        parts = [self.kind]
        if self.card is not None:
            parts.append(self.card)
        if self.place is not None:
            parts.append("/".join(str(p) for p in self.place))
        return ":".join(parts)


# --------------------------------------------------------------------------- reading the game
def _rec(state, pid: str) -> dict:
    return scp.ensure_scp_state(state, pid)


def _started(game) -> bool:
    return game.turn_manager.turn_state.turn_number > 0


def _over_limit(state, pid: str) -> bool:
    return len(scp.hand_ids(state, pid)) > scp.hand_limit(state, pid)


def _kind(obj) -> Any:
    return getattr(obj.card_def, "scp_kind", None)


def _int(obj, attr: str, default: int = 0) -> int:
    return int(getattr(obj.card_def, attr, default) or 0)


def _fit(text: str) -> str:
    return " ".join(text.split()[:MAX_LABEL_WORDS])


def _short_name(obj) -> str:
    """An anomaly goes by its designation (SCP-2451), anything else by its name."""
    first = obj.name.split()[0]
    return first if _kind(obj) == CardType.SCP_ANOMALY and first.startswith("SCP-") else obj.name


def _place_text(place: tuple) -> str:
    if place[0] == "new":
        return "new cell"
    if place[0] == "cell":
        return f"cell {place[1]}"
    return _CENTRAL_NAMES.get(place[1], str(place[1]))


def decision(game) -> Optional[SCPDecision]:
    """Who decides now, and what kind of decision; None before ``start`` and once the game is over."""
    state = game.state
    if game.is_game_over() or not _started(game):
        return None
    stop = scp.run_decision(state)
    if stop is not None:
        return SCPDecision(stop[0], stop[1])
    active = state.active_player
    if _rec(state, active).get("ending_turn") and _over_limit(state, active):
        return SCPDecision(active, DISCARD)
    return SCPDecision(active, MAIN)


def legal_actions(game, seat: str) -> list[SCPAction]:
    """Every action of ``seat`` at the pending decision, the ones it cannot take now included with
    the engine's reason. Empty for a seat that is not deciding."""
    d = decision(game)
    if d is None or d.seat != seat:
        return []
    if d.kind == MAIN:
        return _main_actions(game, seat)
    if d.kind == DISCARD:
        return [SCPAction(seat, "discard", oid, label=_fit(f"Discard {game.state.objects[oid].name}"))
                for oid in scp.hand_ids(game.state, seat)]
    return _run_actions(game, seat, d.kind)


def _main_actions(game, seat: str) -> list[SCPAction]:
    state = game.state
    r = _rec(state, seat)
    ap, credits = r["ap"], r["credits"]
    no_ap = "No actions left" if ap < 1 else None
    money = "Funding" if r["faction"] == scp.FOUNDATION else "Cells"
    out = [SCPAction(seat, "gain", disabled_reason=no_ap, label=f"Gain {scp.GAIN_AMOUNT} {money}"),
           SCPAction(seat, "draw", disabled_reason=no_ap, label="Draw a card")]

    for oid in scp.hand_ids(state, seat):
        obj = state.objects[oid]
        kind = _kind(obj)
        if kind not in _PLAYABLE_KINDS:
            continue
        reason = no_ap or ("Insufficient credits" if credits < _int(obj, "scp_cost") else None)
        if kind == CardType.SCP_ANOMALY:
            places = [("new",)] + [("cell", c["id"]) for c in r["cells"] if c["anomaly"] is None]
        elif kind == CardType.SCP_LAYER:
            places = ([("new",)] + [("cell", c["id"]) for c in r["cells"]]
                      + [("central", name) for name in scp.CENTRALS])
        else:
            out.append(SCPAction(seat, "play", oid, disabled_reason=reason, label=_fit(f"Play {obj.name}")))
            continue
        for place in places:
            out.append(SCPAction(seat, "play", oid, place, reason,
                                 label=_fit(f"{_short_name(obj)} to {_place_text(place)}")))

    for cell in r["cells"]:
        aid = cell["anomaly"]
        if aid is None:
            continue
        a = state.objects[aid]
        advance_reason = no_ap or ("Insufficient credits" if credits < 1 else None)
        contain_reason = ("Not enough advancement to contain"
                          if int(getattr(a.state, "scp_advancement", 0)) < _int(a, "scp_threshold")
                          else no_ap)
        out.append(SCPAction(seat, "advance", aid, disabled_reason=advance_reason,
                             label=f"Advance cell {cell['id']}"))
        out.append(SCPAction(seat, "contain", aid, disabled_reason=contain_reason,
                             label=f"Contain cell {cell['id']}"))

    for oid in _activatable(state, seat):
        obj = state.objects[oid]
        reason = ("No actions left" if ap < _int(obj, "scp_ability_ap", 1)
                  else "Insufficient credits" if credits < _int(obj, "scp_ability_cost") else None)
        out.append(SCPAction(seat, "activate", oid, disabled_reason=reason, label=_fit(f"Activate {obj.name}")))

    if r["faction"] == scp.INSURGENCY:
        for place in _run_targets(state):
            out.append(SCPAction(seat, "infiltrate", place=place, disabled_reason=no_ap,
                                 label=f"Run {_place_text(place)}"))

    out.append(SCPAction(seat, "end_turn", label="End turn"))
    return out


def _activatable(state, seat: str) -> list[str]:
    """The seat's installed cards with an activated ability, in battlefield order."""
    bf = state.zones.get("battlefield")
    return [oid for oid in (bf.objects if bf else [])
            if (obj := state.objects.get(oid)) is not None and obj.controller == seat
            and callable(getattr(obj.card_def, "scp_ability", None))]


def _run_targets(state) -> list[tuple]:
    fid = scp.foundation_id(state)
    cells = _rec(state, fid)["cells"] if fid else []
    return [("cell", c["id"]) for c in cells] + [("central", name) for name in scp.CENTRALS]


def _run_actions(game, seat: str, kind: str) -> list[SCPAction]:
    state = game.state
    _seat, _kind_, layer_id = scp.run_decision(state)
    layer = state.objects[layer_id]
    if kind == REZ:
        return [SCPAction(seat, "rez", layer_id, label=_fit(f"Rez {layer.name} for {scp._rez_cost(layer)}")),
                SCPAction(seat, "decline", layer_id, label=_fit(f"Leave {layer.name} unrezzed"))]
    if kind == BREAK:
        runner = scp._runner_of_run(state)
        _can, cost = scp._can_break(state, runner, layer)
        return [SCPAction(seat, "break", layer_id, label=_fit(f"Break {layer.name}: {cost} Cells")),
                SCPAction(seat, "decline", layer_id, label=_fit(f"Let {layer.name} fire"))]
    runner = scp._runner_of_run(state)
    return [SCPAction(seat, "neutralize", oid, label=_fit(f"Trash {state.objects[oid].name}"))
            for oid in scp._operatives(state, _rec(state, runner))]


# --------------------------------------------------------------------------- acting
def start(game) -> tuple[bool, str, list[Event]]:
    """Begin the first seat's turn on a game ``setup_scp_game`` built."""
    if _started(game):
        return False, "Game already started", []
    tm = game.turn_manager
    return True, "", tm.begin_turn(tm.turn_order[0])


def apply(game, action: SCPAction) -> tuple[bool, str, list[Event]]:
    """Take ``action`` if it is an enabled member of ``legal_actions``; otherwise refuse it with a
    reason and change nothing."""
    d = decision(game)
    if d is None:
        return False, ("Game is over" if _started(game) else "Game has not started"), []
    if action.seat != d.seat:
        return False, "Not your decision", []
    listed = {a.id: a for a in legal_actions(game, action.seat)}
    match = listed.get(action.id)
    if match is None:
        return False, _why_not(game, d, action), []
    if match.disabled_reason:
        return False, match.disabled_reason, []
    return _take(game, match)


def _take(game, a: SCPAction) -> tuple[bool, str, list[Event]]:
    state, seat, kind = game.state, a.seat, a.kind
    if kind == "gain":
        return scp.gain_credits(game, seat)
    if kind == "draw":
        return scp.draw_action(game, seat)
    if kind == "play":
        if a.place is None or (a.place[0] == "new" and _kind(state.objects[a.card]) == CardType.SCP_ANOMALY):
            return scp.play_card(game, seat, a.card)
        if a.place[0] == "new":
            return scp.play_card(game, seat, a.card, cell_id=scp.open_cell(state, seat))
        if a.place[0] == "cell":
            return scp.play_card(game, seat, a.card, cell_id=a.place[1])
        return scp.play_card(game, seat, a.card, target=tuple(a.place))
    if kind == "advance":
        return scp.advance(game, seat, a.card)
    if kind == "contain":
        return scp.contain(game, seat, a.card)
    if kind == "activate":
        return scp.activate_ability(game, seat, a.card)
    if kind == "infiltrate":
        return scp.begin_run(game, seat, tuple(a.place))
    if kind in ("rez", "break"):
        return True, "", scp.answer_run(game, True)
    if kind == "decline":
        return True, "", scp.answer_run(game, False)
    if kind == "neutralize":
        return True, "", scp.answer_run(game, a.card)
    if kind == "end_turn":
        _rec(state, seat)["ending_turn"] = True
        return True, "", _end_turn_if_within_limit(game, seat)
    # discard: the only kind left at a DISCARD decision
    events = scp.discard_card(game, seat, a.card)
    return True, "", events + _end_turn_if_within_limit(game, seat)


def _end_turn_if_within_limit(game, seat: str) -> list[Event]:
    state = game.state
    if _over_limit(state, seat):
        return []
    _rec(state, seat).pop("ending_turn")
    tm = game.turn_manager
    events = tm.finish_turn(seat)
    if not game.is_game_over():
        events.extend(tm.begin_turn(scp.opponent_of(state, seat)))
    return events


def _why_not(game, d: SCPDecision, a: SCPAction) -> str:
    """A short reason for an action that is not listed at all."""
    state, seat = game.state, a.seat
    if a.kind not in ACTION_KINDS[d.kind]:
        if d.kind in (REZ, BREAK, NEUTRALIZE):
            return "A run is in progress"
        if d.kind == DISCARD:
            return "Discard down to your hand limit first"
        if a.kind in ("rez", "break", "decline", "neutralize"):
            return "No run decision is pending"
        if a.kind == "discard":
            return "No discard is pending"
        return "Unknown action"
    if d.kind in (REZ, BREAK):
        return "Not the layer being met"
    if d.kind == NEUTRALIZE:
        return "Not a breaker in the rig"
    if d.kind == DISCARD or a.kind == "play":
        if a.card not in scp.hand_ids(state, seat):
            return "Card not in hand"
    r = _rec(state, seat)
    if a.kind == "play":
        return _why_not_placed(state, r, a)
    if a.kind in ("advance", "contain"):
        obj = state.objects.get(a.card or "")
        if obj is None or obj.controller != seat or getattr(obj.state, "scp_role", None) != "anomaly":
            return "Not your anomaly"
        return "Anomaly is not in a cell"
    if a.kind == "activate":
        obj = state.objects.get(a.card or "")
        if obj is None or obj.controller != seat or obj.zone != ZoneType.BATTLEFIELD:
            return "Not your installed card"
        return "No activated ability"
    if a.kind == "infiltrate":
        if r["faction"] != scp.INSURGENCY:
            return "Only the Insurgency runs"
        return _why_not_target(state, a.place)
    return "Not a legal action"


def _why_not_placed(state, r: dict, a: SCPAction) -> str:
    kind = _kind(state.objects[a.card])
    place = a.place
    if kind not in _PLACED_KINDS:
        return "This card takes no place" if place is not None else "Cannot play this card"
    if not place:
        return "Choose where it goes"
    if place[0] == "cell":
        cell = next((c for c in r["cells"] if c["id"] == place[1]), None)
        if cell is None:
            return "No such cell"
        if kind == CardType.SCP_ANOMALY and cell["anomaly"] is not None:
            return "Cell already holds an anomaly"
    if place[0] == "central":
        if kind == CardType.SCP_ANOMALY:
            return "Anomalies go in cells"
        if len(place) < 2 or place[1] not in scp.CENTRALS:
            return "No such central"
    return "Not a legal placement"


def _why_not_target(state, place) -> str:
    if not place or place[0] not in ("cell", "central"):
        return "Bad target"
    if place[0] == "central":
        return "No such central"
    return "No such cell"


# --------------------------------------------------------------------------- facts for a digest
def state_facts(game) -> dict:
    """What SCP keeps that the core's ``state_digest`` does not read, as plain JSON values: whose
    turn it is, each player's record in seat order, and every object's ``scp_*`` attributes by zone."""
    state = game.state
    zones = {}
    for key, zone in state.zones.items():
        zones[key] = [[oid, {k: _plain(v) for k, v in sorted(vars(state.objects[oid].state).items())
                             if k.startswith("scp_")}]
                      for oid in zone.objects if oid in state.objects]
    return {
        "active_player": state.active_player,
        "turn_number": state.turn_number,
        "records": [_plain(state.scp_state.get(pid)) for pid in state.players],
        "zones": zones,
    }


def _plain(value: Any) -> Any:
    if isinstance(value, dict):
        return {str(k): _plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    return value
