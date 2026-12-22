"""Server-side SCP mode adapter (asymmetric Foundation vs Chaos Insurgency).

The server drives SCP through its rules API, ``src.engine.scp_actions``: ``decision`` names the
seat that decides and the kind of decision, ``legal_actions`` lists what that seat may do, and
``apply`` takes one choice or refuses it with a reason. A person's request becomes one action
(``to_action``) applied in ``handle_action``.

Who answers a decision. A bot's seat answers each of its own through its bot (``seat_bots``). A person
answers each of theirs by request, from the offers in their ``scp.legal``: their main actions, the rez
of a layer a run meets, the break of a rezzed layer their own run meets, the breaker a firing sentry
trashes, and each end-of-turn discard.

End Turn answers at once. The bot's turn then runs as a task kept on the session (``bot_turn``),
one action at a time, and every seat is sent the state after each action. When the bot's run reaches
a person's decision, the task waits for the person's request (``waits_on_person``).

Faction by deck: the Foundation is the seat whose recorded deck is a Foundation deck (``player_ids[0]``
when neither seat's is), the Insurgency the other, so a person plays the faction of the deck they
picked. The Foundation moves first. Decks and identities come from the SCP deck registry. Fog of war
is enforced by the per-viewer serializer (``client_fields``).
"""

from __future__ import annotations

import asyncio
import contextlib
import logging
from typing import TYPE_CHECKING, Any, Optional, Union

from src.engine import scp
from src.engine import scp_actions as A
from src.engine.scp_actions import SCPAction, SCPDecision
from src.engine.types import CardType, EventType, ZoneType
from src.server.models import GameLogEntry

from .base import ModeAdapter, broadcast_state, fits_log_line, log_entry

if TYPE_CHECKING:
    from src.ai.scp_adapter import SCPAIAdapter
    from src.server.models import PlayerActionRequest
    from src.server.session import GameSession

logger = logging.getLogger(__name__)

# A bot's turn stops after this many actions even with AP left (the legacy bot's own cap).
MAX_BOT_ACTIONS = 24
# Bot against bot, a match stops after this many turns.
MAX_TURNS = 200
# Where a person is sent the states, the server waits this long before each bot action, so the bot's
# turn shows one action at a time and End Turn's own answer reaches the client before the first push.
BOT_ACTION_PAUSE_S = 0.4
# A bot turn waiting on a person rechecks the match this often, so a match that ends during a prompt
# ends the task. A bound on a leaked task, not an order: nothing waits on this clock.
PERSON_RECHECK_S = 1.0

_SIMPLE_REQUESTS = {"SCP_GAIN": "gain", "SCP_DRAW": "draw", "SCP_END_TURN": "end_turn"}
_REQUEST_TYPES = {"gain": "SCP_GAIN", "draw": "SCP_DRAW", "end_turn": "SCP_END_TURN", "play": "SCP_PLAY",
                  "advance": "SCP_ADVANCE", "contain": "SCP_CONTAIN", "activate": "SCP_ACTIVATE",
                  "infiltrate": "SCP_INFILTRATE"}
_ACTION_KINDS = frozenset(kind for kinds in A.ACTION_KINDS.values() for kind in kinds)
# The kinds whose id carries no card (``SCPAction.id``): the rest name a card after the kind.
_CARDLESS = ("gain", "draw", "end_turn", "infiltrate")


# ─── Seats ─────────────────────────────────────────────────────────────────
def seat_bots(session: "GameSession") -> dict[str, "SCPAIAdapter"]:
    """Each seat's bot, by player id: the adapters the turn manager's handler dispatches to."""
    return session.game.turn_manager.scp_ai_handler.adapters


def bot_turn(session: "GameSession") -> Optional[asyncio.Task]:
    """The task of the bot turn the server started last, or None before the first."""
    return getattr(session, "_scp_bot_turn", None)


def _person_decides(session: "GameSession", d: Optional[SCPDecision]) -> bool:
    """True when ``d`` waits for a person's request: any decision of a person's seat."""
    return d is not None and d.seat in session.human_players


def waits_on_person(session: "GameSession") -> bool:
    """True while the bot's turn waits at a person's decision, so the person decides now."""
    return getattr(session, "_scp_person_answered", None) is not None and \
        _person_decides(session, A.decision(session.game))


def _difficulty(session: "GameSession", pid: str) -> str:
    """The seat's difficulty for the in-process bot: easy, medium or hard; ultra plays hard."""
    difficulty = session._player_difficulty(pid)
    if difficulty in ("easy", "medium", "hard"):
        return difficulty
    return "hard" if difficulty == "ultra" else "medium"


# ─── Requests and actions ──────────────────────────────────────────────────
def _place(parts) -> Optional[tuple]:
    """``["new"]`` → ("new",); ``["cell", "3"]`` → ("cell", 3); ``["central", name]`` → ("central", name)."""
    if not parts:
        return None
    place = tuple(parts)
    if place[0] == "cell" and len(place) > 1:
        try:
            return ("cell", int(place[1]))
        except (TypeError, ValueError):
            return place
    return place


def _from_id(seat: str, action_id: str) -> Union[SCPAction, str]:
    """The action an offered id names, as ``SCPAction.id`` writes it: the kind, the card and the place
    joined by ``:``, a place's parts by ``/`` (``rez:<layer>``, ``play:<card>:cell/2``, ``infiltrate:central/hq``)."""
    kind, *rest = action_id.split(":")
    if kind not in _ACTION_KINDS:
        return "Unknown action"
    card = rest.pop(0) if rest and kind not in _CARDLESS else None
    return SCPAction(seat, kind, card, _place(rest[0].split("/")) if rest else None)


def to_action(state, request: "PlayerActionRequest") -> Union[SCPAction, str]:
    """The action a request names, or why it names none. ``scp_actions.apply`` refuses one that is
    not offered at the pending decision, with its own reason."""
    seat, atype = request.player_id, getattr(request.action_type, "value", request.action_type)
    if atype in _SIMPLE_REQUESTS:
        return SCPAction(seat, _SIMPLE_REQUESTS[atype])
    if atype in ("SCP_ADVANCE", "SCP_CONTAIN"):
        card = request.anomaly_id or request.card_id
        return SCPAction(seat, atype[len("SCP_"):].lower(), card) if card else "Choose an anomaly"
    if atype == "SCP_ACTIVATE":
        if request.ability_id:
            return _from_id(seat, request.ability_id)
        return SCPAction(seat, "activate", request.card_id) if request.card_id else "Choose a card"
    if atype == "SCP_INFILTRATE":
        place = _place(request.scp_target)
        return SCPAction(seat, "infiltrate", place=place) if place else "Choose what to run"
    if atype == "SCP_PLAY":
        if not request.card_id:
            return "Choose a card"
        place = _place(request.scp_target)
        if place is None and request.cell_id is not None:
            place = ("cell", request.cell_id)
        card = state.objects.get(request.card_id)
        if place is None and card is not None and getattr(card.card_def, "scp_kind", None) == CardType.SCP_ANOMALY:
            place = ("new",)  # the request field's documented meaning (models.py, cell_id)
        return SCPAction(seat, "play", request.card_id, place)
    return "Unknown action"


def to_request(action: SCPAction) -> dict:
    """The request that sends an offered action; ``to_action`` reads it back.

    A ``main`` action has its own request type and fields. Every other answer (a rez or its decline,
    a break, the breaker a firing sentry trashes, a discard) goes as ``SCP_ACTIVATE`` with the offered
    action's id in ``ability_id``. ``ActionType`` has no SCP member for an answer, and the client never
    builds one: it sends each offer's request as the server wrote it. So a request type of its own
    would change nothing a person sees (PLAN §4.13)."""
    if action.kind not in A.ACTION_KINDS[A.MAIN]:
        return {"action_type": "SCP_ACTIVATE", "ability_id": action.id}
    fields: dict[str, Any] = {"action_type": _REQUEST_TYPES[action.kind]}
    if action.kind in ("advance", "contain"):
        fields["anomaly_id"] = action.card
    elif action.card is not None:
        fields["card_id"] = action.card
    if action.place is not None:
        fields["scp_target"] = [str(part) for part in action.place]
    return fields


def _legal(game, viewer_id: Optional[str]) -> list[dict]:
    """What the viewer may do, when it decides: each offered action with its label, its reason when
    it is disabled, and the request that sends it. Empty for anyone else and for a spectator."""
    d = A.decision(game)
    if viewer_id is None or d is None or d.seat != viewer_id:
        return []
    return [{"id": a.id, "kind": a.kind, "label": a.label, "disabled_reason": a.disabled_reason,
             "request": to_request(a)} for a in A.legal_actions(game, viewer_id)]


def _run_view(state) -> Optional[dict]:
    """The run in progress, or None: its target as a request writes it, the id of the layer it is at
    (None past the last), and the stop it waits at. The target and the layer's slot are public; the
    layer's identity reaches a viewer only as the board's own redaction gives it."""
    runner = scp._runner_of_run(state)
    if runner is None:
        return None
    run = state.scp_state[runner]["run"]
    layers, at = run["layers"], run["at"]
    return {"target": [str(part) for part in run["target"]],
            "layer": layers[at] if at < len(layers) else None, "pending": run["pending"]}


# ─── Decisions the server answers ──────────────────────────────────────────
def _answer(session: "GameSession", d: SCPDecision) -> SCPAction:
    """What a bot's seat answers at ``d``, a decision that is not a ``main`` one: the bot's own choice."""
    game = session.game
    state = game.state
    bot = seat_bots(session)[d.seat]
    if d.kind == A.DISCARD:
        return SCPAction(d.seat, "discard", bot.discard(game, d.seat))
    _seat, _kind, layer_id = scp.run_decision(state)
    runner = scp._runner_of_run(state)
    if d.kind == scp.REZ:
        rez = bot.rez_policy(game, runner)(scp.ensure_scp_state(state, d.seat), state.objects[layer_id])
        return SCPAction(d.seat, "rez" if rez else "decline", layer_id)
    if d.kind == scp.BREAK:
        breaks = _bot_breaks(game, bot, runner, state.objects[layer_id])
        return SCPAction(d.seat, "break" if breaks else "decline", layer_id)
    return SCPAction(d.seat, "neutralize", bot.neutralize(game, runner))


def _bot_breaks(game, bot: "SCPAIAdapter", runner: str, layer) -> bool:
    """A bot runner's break at a stop of its run that the server answers (the run came into the
    server's hands at a person's rez, ``_PersonDecides``): the break policy the legacy Insurgency
    hands ``scp.infiltrate`` itself, greedy on easy. It goes with that stopgap."""
    from src.ai.scp_adapter import insurgency_break_policy

    if bot.difficulty == "easy":
        return True
    _can, cost = scp._can_break(game.state, runner, layer)
    return bool(insurgency_break_policy(game)(scp.ensure_scp_state(game.state, runner), layer, True, cost))


def _answer_until_a_person_decides(session: "GameSession") -> None:
    """Answer each bot's pending decision that is not a ``main`` one, until a person decides. It stops at
    a ``main`` decision and at any decision of a person's."""
    game = session.game
    while (d := A.decision(game)) is not None and d.kind != A.MAIN and not _person_decides(session, d):
        ok, reason, _events = A.apply(game, _answer(session, d))
        if not ok:
            raise RuntimeError(f"SCP {d.kind} answer refused: {reason}")


# ─── The bot's turn ────────────────────────────────────────────────────────
# 2026-12-14 stopgap (SCP-5): the legacy Insurgency plays each run whole inside its `act`, through
# `scp.infiltrate`, which asks the rez and neutralize policies it is handed at each rez stop and at a
# firing sentry's choice of breaker. When the Foundation is a person's seat, those policies raise
# `_PersonDecides` instead of answering: `infiltrate` has started the run and left it at that stop, and
# the server takes the run from there, asking the person at each of their stops. It goes when the
# server seats SCP-7's bot, which answers through the port.
class _PersonDecides(Exception):
    """The bot Insurgency's run has reached a rez stop, or a sentry's choice, of a person's Foundation."""


def _persons_rez(*_stop):
    raise _PersonDecides


def _start_bot_turn(session: "GameSession") -> None:
    """Start the active seat's bot turn as a task kept on the session."""
    session._scp_bot_turn = asyncio.ensure_future(_play_bot_turn(session, session.game.state.active_player))


def _bot_turn_running(session: "GameSession") -> bool:
    task = bot_turn(session)
    return task is not None and not task.done()


async def _wait_for_person(session: "GameSession") -> None:
    """Wait while the decision is a person's and the match goes on. ``handle_action`` sets the event
    kept on the session after each request it takes; ``PERSON_RECHECK_S`` bounds the wait so a match
    that ends during the prompt ends the task."""
    answered = session._scp_person_answered = asyncio.Event()
    try:
        while True:
            answered.clear()
            if session.is_finished or not _person_decides(session, A.decision(session.game)):
                return
            with contextlib.suppress(asyncio.TimeoutError):
                await asyncio.wait_for(answered.wait(), PERSON_RECHECK_S)
    finally:
        session._scp_person_answered = None


async def _pause(session: "GameSession") -> None:
    """Before a bot action: ``BOT_ACTION_PAUSE_S`` when a person is sent the states, the match's
    ``spectator_delay_ms`` bot against bot (so a watcher can follow), else one yield. Either way the
    End Turn request answers before the bot's first action."""
    if session.mode == "bot_vs_bot":
        await asyncio.sleep(max(session.spectator_delay_ms, 0) / 1000.0)
        return
    watched = session.human_players and session.on_state_change is not None
    await asyncio.sleep(BOT_ACTION_PAUSE_S if watched else 0)


async def _play_bot_turn(session: "GameSession", seat: str) -> None:
    """One whole bot turn: each action through the bot's ``act``, the state pushed after each; then
    End Turn and the bot's own discards. An exception is logged and the turn passes on, as before."""
    game = session.game
    try:
        await _bot_actions(session, seat)
    except Exception:  # noqa: BLE001 - a bot fault must not strand the person's turn
        logger.exception("SCP bot turn failed (match %s, seat %s)", session.id, seat)
    if not session.is_finished:
        try:
            _end_turn(session, seat)
        except Exception:  # noqa: BLE001
            logger.exception("SCP bot turn could not end (match %s, seat %s)", session.id, seat)
    if game.is_game_over():
        session.finish_match()
    await broadcast_state(session)


async def _bot_actions(session: "GameSession", seat: str) -> None:
    game = session.game
    bots = seat_bots(session)
    foundation = scp.foundation_id(game.state)
    for _ in range(MAX_BOT_ACTIONS):
        await _pause(session)
        if session.is_finished or A.decision(game) != SCPDecision(seat, A.MAIN):
            return
        rez_policy = neutralize_policy = None
        if seat != foundation:
            if foundation in session.human_players:
                rez_policy = neutralize_policy = _persons_rez
            else:
                rez_policy = bots[foundation].rez_policy(game, seat)
                neutralize_policy = lambda _rec, _ids, bot=bots[foundation]: bot.neutralize(game, seat)  # noqa: E731
        before = _purse(game.state, seat)
        try:
            acted, events = bots[seat].act(game, seat, rez_policy=rez_policy, neutralize_policy=neutralize_policy)
        except _PersonDecides:
            # The run waits at the person's rez or sentry choice: they see the prompt, and their requests
            # carry the run on; the next action comes once no person's decision is pending.
            await broadcast_state(session)
            await _wait_for_person(session)
            continue
        if not acted:
            return
        _log_gain_or_draw(session, seat, before, events)
        await broadcast_state(session)


def _end_turn(session: "GameSession", seat: str) -> None:
    """End a bot seat's turn, every pending decision answered by the seat it names."""
    game = session.game
    _answer_until_a_person_decides(session)
    if A.decision(game) == SCPDecision(seat, A.MAIN):
        ok, reason, _events = A.apply(game, SCPAction(seat, "end_turn"))
        if not ok:
            raise RuntimeError(f"SCP end of turn refused: {reason}")
        _answer_until_a_person_decides(session)


# ─── The log ───────────────────────────────────────────────────────────────
# One line per action of either seat and per step of a run, from the engine's events (``log_line``),
# plus Gain and Draw, which emit none (``_log_gain_or_draw``). A line names no face-down card and no
# card in a hand. PLAN §3.2 rule 7: at most 8 words, its numbers in the text. Icon keys beyond the
# kit's (SRV-2): advance, contain, run, layer, free, trap, expose, breach, gain, win.

_FACTION = {scp.FOUNDATION: "Foundation", scp.INSURGENCY: "Insurgency"}
_CENTRAL = {"hq": "HQ", "research": "Research", "archives": "Archives"}
_WIN_CAUSE = {"containment": "Containment", "liberation": "Liberation", "total_breach": "Total Breach",
              "burnout": "burnout", "foundation_collapse": "collapse"}
_SABOTAGE = {"hand_trash": "HQ raid trashed a hand card", "mill": "Research raid milled the deck",
             "draw": "Archives raid drew a card"}
# The kinds the Foundation installs face-down: their install line says "a card".
_FACE_DOWN = (CardType.SCP_ANOMALY, CardType.SCP_LAYER, CardType.SCP_ASSET)


def _who(state, pid: Optional[str]) -> str:
    return _FACTION.get(scp.faction_of(state, pid), "A player") if pid in state.players else "A player"


def _names(obj) -> tuple[str, str]:
    """A card's full name, and the short one a long line falls back to (an anomaly's designation)."""
    first = obj.name.split()[0]
    short = first if getattr(obj.card_def, "scp_kind", None) == CardType.SCP_ANOMALY and first.startswith("SCP-") else obj.name
    return obj.name, short


def _fit(template: str, *objs) -> str:
    """``template`` with each card's full name, or its short name when the line would pass 8 words."""
    full = template.format(*(_names(o)[0] for o in objs))
    return full if fits_log_line(full) else template.format(*(_names(o)[1] for o in objs))


def _place_words(place) -> str:
    return f"cell {place[1]}" if place[0] == "cell" else _CENTRAL.get(place[1], str(place[1]))


def _turn_at(log: list, index: int) -> tuple[int, Optional[str]]:
    """The turn number and seat of the turn the event at ``index`` belongs to."""
    for k in range(index, -1, -1):
        if log[k].type == EventType.TURN_START:
            return log[k].payload["turn_number"], log[k].payload["player"]
    return 0, None


def _line_names(state, event) -> Optional[str]:
    """The card that ``event``'s line names and sends to a discard: a played operation or event, a
    freed anomaly, a sprung trap, a breaker a layer trashed."""
    p = event.payload or {}
    if event.type == EventType.SCP_INSTALL:
        kind = getattr(state.objects[p["object_id"]].card_def, "scp_kind", None)
        return p["object_id"] if kind in (CardType.SCP_OPERATION, CardType.SCP_EVENT) else None
    if event.type == EventType.SCP_FREE:
        return p.get("object_id")
    if event.type == EventType.SCP_ACCESS:
        trap = state.objects.get(p.get("scp_anomaly") or "")
        return trap.id if trap is not None and getattr(trap.card_def, "scp_trap", False) else None
    if event.type == EventType.SCP_LAYER_ENCOUNTER:
        return p.get("scp_trashed")
    return None


def _named_this_turn(state, log: list, index: int, oid: str) -> bool:
    """True when the line of another event of the same turn names the card that reached a discard."""
    start = index
    while start > 0 and log[start].type != EventType.TURN_START:
        start -= 1
    end = index
    while end + 1 < len(log) and log[end + 1].type != EventType.TURN_START:
        end += 1
    return any(_line_names(state, log[k]) == oid for k in range(start, end + 1) if k != index)


def _event_line(state, log: list, index: int) -> Optional[tuple[str, str, list]]:
    """(text, icon, card ids) of the line for the event at ``index``, or None."""
    event = log[index]
    p = event.payload or {}
    obj = state.objects.get(p.get("object_id") or "")
    t = event.type
    if t == EventType.TURN_START:
        return f"Turn {p['turn_number']}: {_who(state, p['player'])}", "turn", []
    if t == EventType.SCP_INSTALL:
        who, kind = _who(state, p["player"]), obj.card_def.scp_kind
        if scp.faction_of(state, p["player"]) == scp.FOUNDATION and kind in _FACE_DOWN:
            if kind == CardType.SCP_ANOMALY:
                where = f"in cell {obj.state.scp_cell}"
            elif kind == CardType.SCP_LAYER:
                where = f"guarding {_place_words(obj.state.scp_guard)}"
            else:
                where = "as an asset"
            return f"{who} installed a card {where}", "set", [obj.id]
        verb = "played" if kind in (CardType.SCP_OPERATION, CardType.SCP_EVENT) else "installed"
        return _fit(f"{who} {verb} {{}}", obj), "play", [obj.id]
    if t == EventType.SCP_ADVANCE:
        return f"{_who(state, p['player'])} advanced cell {obj.state.scp_cell} to heat {p['advancement']}", \
            "advance", [obj.id]
    if t == EventType.SCP_CONTAIN:
        return _fit(f"{_who(state, p['player'])} contained {{}}: Value {p['value']}", obj), "contain", [obj.id]
    if t == EventType.SCP_ACTIVATE:
        who = _who(state, p["player"])
        if getattr(obj.state, "scp_facedown", False):
            return f"{who} activated a face-down card", "ability", [obj.id]
        return _fit(f"{who} activated {{}}", obj), "ability", [obj.id]
    if t == EventType.SCP_INFILTRATE:
        return f"{_who(state, p['player'])} ran {_place_words(p['target'])}", "run", []
    if t == EventType.SCP_LAYER_ENCOUNTER:
        layer, who = state.objects[p["layer_id"]], _who(state, p["player"])
        if not p["rezzed"]:
            return f"{who} passed a face-down layer", "layer", [layer.id]
        if p["broken"]:
            return _fit(f"{who} broke {{}}", layer), "layer", [layer.id]
        trashed = state.objects.get(p.get("scp_trashed") or "")
        if trashed is not None:
            return _fit("{} trashed {}", layer, trashed), "layer", [layer.id, trashed.id]
        if getattr(layer.card_def, "scp_sub", None) == "end_run":
            return _fit("{} ended the run", layer), "layer", [layer.id]
        return _fit("{} fired", layer), "layer", [layer.id]
    if t == EventType.SCP_FREE:
        return _fit(f"{_who(state, p['player'])} freed {{}}: Value {p['value']}", obj), "free", [obj.id]
    if t == EventType.SCP_ACCESS:
        trap = state.objects.get(p.get("scp_anomaly") or "")
        if trap is not None and getattr(trap.card_def, "scp_trap", False):
            return _fit(f"{_who(state, p['player'])} sprang {{}}", trap), "trap", [trap.id]
        return None
    if t == EventType.SCP_SABOTAGE:
        text = _SABOTAGE.get(p["effect"]) or f"{_CENTRAL.get(p['central'], p['central'])} raid found nothing"
        return text, "run", []
    if t == EventType.SCP_DAMAGE:
        return f"{_who(state, p['player'])} took {p['amount']} damage", "damage", []
    if t == EventType.SCP_EXPOSE:
        n = int(p.get("amount") or 1)
        who = _who(state, p["player"])
        return (f"{who} was exposed" if n == 1 else f"{who} was exposed {n} times"), "expose", []
    if t == EventType.SCP_BREACH:
        amount = int(p.get("amount") or 0)
        if amount == 0:
            return None
        return f"Total Breach {'rose' if amount > 0 else 'fell'} to {p['total_breach']}", "breach", []
    if t == EventType.SCP_WIN:
        return f"{_who(state, p['winner'])} won by {_WIN_CAUSE.get(p['reason'], p['reason'])}", "win", []
    if t == EventType.ZONE_CHANGE and p.get("to_zone_type") == ZoneType.GRAVEYARD and obj is not None:
        if _named_this_turn(state, log, index, obj.id):
            return None
        owner = _who(state, obj.owner)
        left = p.get("scp_from")
        if left == "hand":
            return _fit(f"{owner} discarded {{}}", obj), "discard", [obj.id]
        if left == "library":
            return _fit(f"Milled {{}} from {owner}'s deck", obj), "discard", [obj.id]
        if left == "battlefield":
            return _fit(f"{owner}'s {{}} was trashed", obj), "discard", [obj.id]
    return None


def _purse(state, seat: str) -> tuple[int, int]:
    """A seat's credits and hand size."""
    return scp.ensure_scp_state(state, seat)["credits"], len(scp.hand_ids(state, seat))


def _log_gain_or_draw(session: "GameSession", seat: str, before: tuple[int, int], events: list) -> None:
    """The line for a Gain or a Draw, which emit no SCP event: told apart by the seat's credits and
    hand around the action. Every other action emits an SCP event and gets its line from it."""
    if any(e.type.name.startswith("SCP_") for e in events):
        return
    state = session.game.state
    credits, hand = _purse(state, seat)
    who = _who(state, seat)
    session._drain_event_log()  # the lines of the events before this action come first
    if credits == before[0] + scp.GAIN_AMOUNT:
        money = "Funding" if scp.faction_of(state, seat) == scp.FOUNDATION else "Cells"
        entry = log_entry(session, f"{who} gained {scp.GAIN_AMOUNT} {money}", "scp_gain", seat, icon="gain")
    else:
        text = f"{who} drew a card" if hand > before[1] else f"{who} drew nothing"
        entry = log_entry(session, text, "scp_draw", seat, icon="draw")
    session._game_log.append(entry)


class SCPModeAdapter(ModeAdapter):
    """SCP server adapter: a person's requests through ``apply``; the bot's turns as tasks."""

    # ─── Setup ──────────────────────────────────────────────────────────
    async def setup_game(self, session: "GameSession") -> None:
        from src.ai.scp_adapter import DispatchSCPAIAdapter, SCPAIAdapter
        from src.cards.scp.decks import SCP_FOUNDATION_DECKS, SCP_INSURGENCY_DECKS

        game = session.game
        pids = list(session.player_ids)
        if len(pids) < 2:
            return
        decks = session.deck_id_by_player
        # The Foundation is the seat whose recorded deck is a Foundation deck, else the first seat whose deck is
        # not an Insurgency deck; the Insurgency is the other.
        foundation_seat = next((p for p in pids if decks.get(p) in SCP_FOUNDATION_DECKS), None) or \
            next((p for p in pids if decks.get(p) not in SCP_INSURGENCY_DECKS), pids[0])
        insurgency_seat = next(p for p in pids if p != foundation_seat)

        fkeys, ikeys = list(SCP_FOUNDATION_DECKS), list(SCP_INSURGENCY_DECKS)
        fkey = decks.get(foundation_seat)
        fkey = fkey if fkey in SCP_FOUNDATION_DECKS else fkeys[0]
        ikey = decks.get(insurgency_seat)
        ikey = ikey if ikey in SCP_INSURGENCY_DECKS else ikeys[0]
        session.deck_id_by_player[foundation_seat] = fkey
        session.deck_id_by_player[insurgency_seat] = ikey
        fident, fbuild = SCP_FOUNDATION_DECKS[fkey]
        iident, ibuild = SCP_INSURGENCY_DECKS[ikey]

        scp.setup_scp_game(
            game, game.state.players[foundation_seat], game.state.players[insurgency_seat],
            foundation_deck=fbuild(), insurgency_deck=ibuild(),
            foundation_identity=fident, insurgency_identity=iident,
        )
        game.state.game_mode = "scp"

        # One bot per seat at that seat's difficulty. A person's seat gets a stand-in that answers
        # only that seat's break during its own run (SCP-8 asks the person). run_turn (/bot-game) plays
        # the seats marked as AI through the same adapters.
        tm = game.turn_manager
        tm.set_ai_handler(DispatchSCPAIAdapter({pid: SCPAIAdapter(_difficulty(session, pid)) for pid in pids}))
        for pid in pids:
            if pid not in session.human_players:
                tm.set_ai_player(pid)

        # The setup (the opening hands) is not logged: the log starts at turn 1.
        session._event_log_cursor = len(game.state.event_log)
        # A match with a person starts here; bot against bot starts in run_game_loop.
        if session.human_players:
            A.start(game)
            if foundation_seat not in session.human_players:
                await _play_bot_turn(session, foundation_seat)

    # ─── Game loop ──────────────────────────────────────────────────────
    async def run_game_loop(self, session: "GameSession") -> None:
        if session.mode != "bot_vs_bot":
            # A person's match is driven by its requests: send the opening board.
            await broadcast_state(session)
            return
        game = session.game
        tm = game.turn_manager
        A.start(game)
        while not session.is_finished and not game.is_game_over() and tm.turn_number <= MAX_TURNS:
            seat, turn = game.state.active_player, tm.turn_number
            await _play_bot_turn(session, seat)
            if session.record_actions_for_replay:
                session._record_frame(action={
                    "kind": "turn_complete",
                    "player_id": seat,
                    "player_name": session.player_names.get(seat, seat or ""),
                    "action_type": "SCP_TURN_COMPLETE",
                    "turn": turn,
                })
        if not session.is_finished:
            session.finish_match()  # past MAX_TURNS: a draw, so the Watch lobby stops listing it as running

    # ─── Action dispatch ────────────────────────────────────────────────
    async def handle_action(
        self, session: "GameSession", request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        game = session.game
        pid = request.player_id
        if game.is_game_over():
            return False, "Game is over"
        d = A.decision(game)
        # The deciding seat, not the active one: a person answers a rez during the bot's turn.
        if d is None or d.seat != pid or not _person_decides(session, d):
            return False, "Not your turn to act"
        action = to_action(game.state, request)
        if isinstance(action, str):
            return False, action
        before = _purse(game.state, pid)
        ok, reason, events = A.apply(game, action)
        if not ok:
            return False, reason
        if action.kind in ("gain", "draw"):
            _log_gain_or_draw(session, pid, before, events)
        _answer_until_a_person_decides(session)
        if game.is_game_over():
            session.finish_match()
        session._record_frame(action=request.model_dump())
        await broadcast_state(session)
        answered = getattr(session, "_scp_person_answered", None)
        if answered is not None:
            answered.set()  # the bot's turn waits on this person: it goes on
        elif not game.is_game_over() and (d := A.decision(game)) is not None and d.kind == A.MAIN \
                and d.seat not in session.human_players and not _bot_turn_running(session):
            _start_bot_turn(session)  # after End Turn, or after the last discard it asked for
        return True, ("Turn ended" if action.kind == "end_turn" else "Action accepted")

    # ─── Game log ───────────────────────────────────────────────────────
    def log_line(self, session: "GameSession", event: Any) -> Optional[GameLogEntry]:
        """The line for one engine event (``_event_line``), stamped with the turn and the seat of the
        turn it happened in: the session reads the log after the event's turn may have ended."""
        log = session.game.state.event_log
        index = session._event_log_cursor - 1  # _drain_event_log has moved past this event
        if not (0 <= index < len(log) and log[index] is event):
            index = next(k for k in range(len(log) - 1, -1, -1) if log[k] is event)
        line = _event_line(session.game.state, log, index)
        if line is None:
            return None
        text, icon, card_ids = line
        turn, seat = _turn_at(log, index)
        entry = log_entry(session, text, event.type.name.lower(), seat, icon=icon, card_ids=card_ids)
        entry.turn = turn
        return entry

    # ─── Client state ───────────────────────────────────────────────────
    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """The ``scp`` payload: the viewer-redacted shape consumed by useSCPGame.ts.

        Fog of war: the cell board comes from ``scp.public_board`` (Phase-1-tested redaction —
        face-down anomaly/layer identities are ``[FACE-DOWN]`` to the non-owner, but advancement
        'heat' stays public). Hands reveal only the viewer's own cards; the opponent exposes a
        count. The Insurgency rig is public (breakers install face-up); Foundation assets install
        face-down, so they're redacted to the opponent.

        The generic ``battlefield`` and ``graveyard`` lists go out empty: the generic battlefield
        names face-down cards, no SCP client file reads either, and together they were most of a
        late state's bytes. ``get_client_state`` lays these fields over its own.

        With no viewer (a spectator, a replay frame, ``/state`` without ``player_id``) the payload is
        the public view, what both seats may see: no hand (the counts stay), every face-down card
        ``[FACE-DOWN]``, face-down assets redacted, and no ``foundation_reachable``. Its ``me`` is the
        Foundation and its ``opponent`` the Insurgency, so the read-only board keeps its shape.
        """
        fid = scp.foundation_id(game_state)
        iid = scp.insurgency_id(game_state)
        first = viewer_id or fid  # the seat sent as `me`
        board = scp.public_board(game_state, viewer_id)
        active = getattr(game_state, "active_player", None)
        zone = game_state.zones.get("battlefield")
        battlefield = list(zone.objects) if zone else []

        def _card_dto(obj_id: str, reveal: bool) -> dict:
            obj = game_state.objects.get(obj_id)
            if obj is None:
                return {"id": obj_id, "name": "?", "kind": None, "hidden": True}
            cd = obj.card_def
            kind = getattr(cd, "scp_kind", None)
            if not reveal:
                return {"id": obj_id, "name": "[REDACTED]", "kind": None, "hidden": True}
            dto = {
                "id": obj_id, "name": obj.name, "hidden": False,
                "kind": kind.name if kind else None,
                "text": (cd.text or "") if cd else "",
                "cost": int(getattr(cd, "scp_cost", 0) or 0),
            }
            if getattr(cd, "flavor", ""):
                dto["flavor"] = cd.flavor  # the Inspector's, never the rules text (PLAN §3.2 rule 4)
            if kind == CardType.SCP_ANOMALY:
                dto.update(threshold=int(getattr(cd, "scp_threshold", 0) or 0),
                           value=int(getattr(cd, "scp_value", 0) or 0),
                           trap=bool(getattr(cd, "scp_trap", False)))
            elif kind == CardType.SCP_LAYER:
                dto.update(ltype=getattr(cd, "scp_ltype", None),
                           strength=scp._effective_strength(game_state, obj),
                           rez=int(getattr(cd, "scp_rez", 0) or 0),
                           rezzed=bool(getattr(obj.state, "scp_rezzed", False)))
            elif kind == CardType.SCP_OPERATIVE:
                dto.update(breaks=getattr(cd, "scp_breaks", None),
                           power=int(getattr(cd, "scp_power", 0) or 0),
                           boost=int(getattr(cd, "scp_boost", 1) or 1))
            return dto

        def _layer_detail(layer: dict) -> None:
            # A layer this viewer may see (its own, or rezzed) carries what its face shows; a hidden
            # one keeps only id, name, rezzed and hidden.
            if layer["hidden"]:
                return
            obj = game_state.objects[layer["id"]]
            cd = obj.card_def
            layer.update(ltype=getattr(cd, "scp_ltype", None), strength=scp._effective_strength(game_state, obj),
                         rez=int(getattr(cd, "scp_rez", 0) or 0), text=cd.text or "")

        def _seat(pid):
            if pid is None:
                return None
            rec = dict(board["players"].get(pid, {}))  # faction, credits, ap, counters, cells (redacted)
            # A cell anomaly this viewer may see carries its threshold and Value, so the board can show
            # heat 2/4 and offer Contain only at threshold. One hidden from it gets no key: fog holds.
            for cell in rec.get("cells", []):
                anomaly = cell.get("anomaly")
                if anomaly and not anomaly["hidden"]:
                    cd = game_state.objects[anomaly["id"]].card_def
                    anomaly.update(threshold=int(getattr(cd, "scp_threshold", 0) or 0),
                                   value=int(getattr(cd, "scp_value", 0) or 0),
                                   trap=bool(getattr(cd, "scp_trap", False)), text=cd.text or "")
                    if getattr(cd, "flavor", ""):
                        anomaly["flavor"] = cd.flavor
                for layer in cell["layers"]:
                    _layer_detail(layer)
            for stack in rec.get("centrals", {}).values():
                for layer in stack:
                    _layer_detail(layer)
            r = scp.ensure_scp_state(game_state, pid)
            rec["hand_limit"] = scp.hand_limit(game_state, pid)
            # The score area: the anomalies this seat contained, face-up since `contain`, with Value.
            rec["contained"] = [
                {"id": oid, "name": obj.name, "value": int(getattr(obj.card_def, "scp_value", 0) or 0)}
                for oid in battlefield
                if (obj := game_state.objects.get(oid)) is not None and obj.owner == pid
                and getattr(obj.state, "scp_status", None) == "contained"
            ]
            is_me = viewer_id is not None and pid == viewer_id
            hand = scp.hand_ids(game_state, pid)
            rec["hand"] = [_card_dto(h, reveal=True) for h in hand] if is_me else None
            rec["hand_count"] = len(hand)
            rec["deck_count"] = len(scp.deck_ids(game_state, pid))
            rec["discard_count"] = len(scp.discard_ids(game_state, pid))
            rec["rig"] = [_card_dto(o, reveal=True) for o in r.get("rig", []) if o in game_state.objects]
            rec["assets"] = [
                _card_dto(o, reveal=not scp.card_hidden_from(game_state, game_state.objects[o], viewer_id))
                for o in r.get("assets", []) if o in game_state.objects
            ]
            ident_id = r.get("identity")
            ident = game_state.objects.get(ident_id) if ident_id else None
            rec["identity"] = ident.name if ident is not None else None
            if ident is not None and getattr(ident.card_def, "flavor", ""):
                rec["identity_flavor"] = ident.card_def.flavor
            return rec

        losers = [pid for pid, p in game_state.players.items() if getattr(p, "has_lost", False)]
        game_over = bool(losers)
        winner = reason = None
        if game_over and fid and iid:
            winner = fid if losers[0] == iid else iid
            f = scp.ensure_scp_state(game_state, fid)
            i = scp.ensure_scp_state(game_state, iid)
            if f["containment_points"] >= scp.CONTAINMENT_TARGET:
                reason = "containment"
            elif i.get("burned_out"):
                reason = "burnout"
            elif i["liberation_points"] >= scp.LIBERATION_TARGET:
                reason = "liberation"
            elif f["total_breach"] >= scp.BREACH_CATASTROPHE:
                reason = "total_breach"
            elif scp._foundation_reachable_containment(game_state, fid) < scp.CONTAINMENT_TARGET:
                # The Foundation can no longer reach Containment (anomaly supply spent) → it lost by
                # collapse; mirrors the engine's check_scp_win so the client shows the real reason.
                reason = "foundation_collapse"

        return {"battlefield": [], "graveyard": {}, "scp": {
            "foundation_id": fid, "insurgency_id": iid,
            "legal": _legal(session.game, viewer_id),
            "run": _run_view(game_state),
            "viewer_faction": (scp.faction_of(game_state, viewer_id) if viewer_id else None),
            "active_player": active,
            "your_turn": bool(viewer_id is not None and viewer_id == active),
            "game_over": game_over, "winner": winner, "win_reason": reason,
            "targets": {"containment": scp.CONTAINMENT_TARGET,
                        "liberation": scp.LIBERATION_TARGET,
                        "breach": scp.BREACH_CATASTROPHE},
            # Collapse telegraph: the most Containment the Foundation could still reach (current
            # points + every anomaly it can still contain). When this nears the target the
            # Foundation is being denied toward a *collapse* loss — surfaced so it's a visible
            # clock, not a sudden anticlimax. Foundation-only: it counts the Foundation's hidden
            # hand/deck, so exposing it to the Insurgency would leak fog (None for that viewer).
            "foundation_reachable": (scp._foundation_reachable_containment(game_state, fid)
                                     if (fid and viewer_id == fid) else None),
            "me": _seat(first) if first else None,
            "opponent": _seat(scp.opponent_of(game_state, first)) if first else None,
        }}
