"""Server-side SCP mode adapter (asymmetric Foundation vs Chaos Insurgency).

The server drives SCP through its rules API, ``src.engine.scp_actions``: ``decision`` names the
seat that decides and the kind of decision, ``legal_actions`` lists what that seat may do, and
``apply`` takes one choice or refuses it with a reason. A person's request becomes one action
(``to_action``) applied in ``handle_action``. Every other decision is asked of the seat that owns
it (``_answer_pending``): the Foundation's rez during a run, the runner's break, the breaker a
firing sentry trashes and the end-of-turn discard. Each seat has its own bot (``seat_bots``); a
person's seat has a stand-in at the session's difficulty that answers for it until the client asks
the person (SCP-5, SCP-8).

End Turn answers at once. The bot's turn then runs as a task kept on the session (``bot_turn``),
one action at a time, and every seat is sent the state after each action.

Faction by seat: ``player_ids[0]`` is the Foundation (moves first), ``player_ids[1]`` the
Insurgency. Decks and identities come from the SCP deck registry. Fog of war is enforced by the
per-viewer serializer (``client_fields``).
"""

from __future__ import annotations

import asyncio
import logging
import time
from typing import TYPE_CHECKING, Any, Optional, Union

from src.engine import scp
from src.engine import scp_actions as A
from src.engine.scp_actions import SCPAction, SCPDecision
from src.engine.types import CardType
from src.server.models import GameLogEntry

from .base import ModeAdapter, broadcast_state

if TYPE_CHECKING:
    from src.ai.scp_adapter import SCPAIAdapter
    from src.server.models import PlayerActionRequest
    from src.server.session import GameSession

logger = logging.getLogger(__name__)

# A bot's turn stops after this many actions even with AP left (the legacy bot's own cap).
MAX_BOT_ACTIONS = 24
# Bot against bot, a match stops after this many turns.
MAX_TURNS = 200

_SIMPLE_REQUESTS = {"SCP_GAIN": "gain", "SCP_DRAW": "draw", "SCP_END_TURN": "end_turn"}
_REQUEST_TYPES = {"gain": "SCP_GAIN", "draw": "SCP_DRAW", "end_turn": "SCP_END_TURN", "play": "SCP_PLAY",
                  "advance": "SCP_ADVANCE", "contain": "SCP_CONTAIN", "activate": "SCP_ACTIVATE",
                  "infiltrate": "SCP_INFILTRATE"}


# ─── Seats ─────────────────────────────────────────────────────────────────
def seat_bots(session: "GameSession") -> dict[str, "SCPAIAdapter"]:
    """Each seat's bot, by player id: the adapters the turn manager's handler dispatches to."""
    return session.game.turn_manager.scp_ai_handler.adapters


def bot_turn(session: "GameSession") -> Optional[asyncio.Task]:
    """The task of the bot turn the server started last, or None before the first."""
    return getattr(session, "_scp_bot_turn", None)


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


def _default_place(state, seat: str, card_id: str) -> Optional[tuple]:
    """Where a played card goes when the request names no place."""
    obj = state.objects.get(card_id)
    kind = getattr(obj.card_def, "scp_kind", None) if obj is not None else None
    if kind == CardType.SCP_ANOMALY:
        return ("new",)  # the request field's documented meaning (models.py, cell_id)
    if kind == CardType.SCP_LAYER:
        # 2026-12-13 stopgap (SCP-4): the client sends no placement until SCP-5, so a layer with no
        # place guards the newest cell, or a new one when there is none, as before. SCP-5 deletes it.
        cells = scp.ensure_scp_state(state, seat)["cells"]
        return ("cell", cells[-1]["id"]) if cells else ("new",)
    return None


def to_action(state, request: "PlayerActionRequest") -> Union[SCPAction, str]:
    """The action a request names, or why it names none."""
    seat, atype = request.player_id, getattr(request.action_type, "value", request.action_type)
    if atype in _SIMPLE_REQUESTS:
        return SCPAction(seat, _SIMPLE_REQUESTS[atype])
    if atype in ("SCP_ADVANCE", "SCP_CONTAIN"):
        card = request.anomaly_id or request.card_id
        return SCPAction(seat, atype[len("SCP_"):].lower(), card) if card else "Choose an anomaly"
    if atype == "SCP_ACTIVATE":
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
        if place is None:
            place = _default_place(state, seat, request.card_id)
        return SCPAction(seat, "play", request.card_id, place)
    return "Unknown action"


def to_request(action: SCPAction) -> dict:
    """The request fields that send an offered ``main`` action; ``to_action`` reads them back."""
    fields: dict[str, Any] = {"action_type": _REQUEST_TYPES[action.kind]}
    if action.kind in ("advance", "contain"):
        fields["anomaly_id"] = action.card
    elif action.card is not None:
        fields["card_id"] = action.card
    if action.place is not None:
        fields["scp_target"] = [str(part) for part in action.place]
    return fields


# ─── Decisions the server answers ──────────────────────────────────────────
def _answer(game, bot: "SCPAIAdapter", d: SCPDecision) -> SCPAction:
    """The action ``bot`` takes at a decision that is not a ``main`` one."""
    state = game.state
    if d.kind == A.DISCARD:
        return SCPAction(d.seat, "discard", bot.discard(game, d.seat))
    _seat, _kind, layer_id = scp.run_decision(state)
    runner = scp._runner_of_run(state)
    if d.kind == scp.REZ:
        rez = bot.rez_policy(game, runner)(scp.ensure_scp_state(state, d.seat), state.objects[layer_id])
        return SCPAction(d.seat, "rez" if rez else "decline", layer_id)
    if d.kind == scp.BREAK:
        # Only a person's run stops here; it breaks whenever it can, as the engine always has. SCP-8 asks.
        return SCPAction(d.seat, "break", layer_id)
    return SCPAction(d.seat, "neutralize", bot.neutralize(game, runner))


def _answer_pending(session: "GameSession") -> None:
    """Answer every pending decision that is not a ``main`` one, each asked of the seat it names."""
    game = session.game
    bots = seat_bots(session)
    while (d := A.decision(game)) is not None and d.kind != A.MAIN:
        ok, reason, _events = A.apply(game, _answer(game, bots[d.seat], d))
        if not ok:
            raise RuntimeError(f"SCP {d.kind} answer refused: {reason}")


# ─── The bot's turn ────────────────────────────────────────────────────────
def _start_bot_turn(session: "GameSession") -> None:
    """Start the active seat's bot turn as a task kept on the session."""
    session._scp_bot_turn = asyncio.ensure_future(_play_bot_turn(session, session.game.state.active_player))


async def _play_bot_turn(session: "GameSession", seat: str) -> None:
    """One whole bot turn: each action through the bot's ``act``, the state pushed after each; then
    End Turn and the bot's own discards. An exception is logged and the turn passes on, as before."""
    game = session.game
    await asyncio.sleep(0)  # the End Turn request answers before the first action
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
        if session.is_finished or A.decision(game) != SCPDecision(seat, A.MAIN):
            return
        rez_policy = bots[foundation].rez_policy(game, seat) if seat != foundation else None
        acted, _events = bots[seat].act(game, seat, rez_policy=rez_policy)
        if not acted:
            return
        await broadcast_state(session)
        await asyncio.sleep(0)


def _end_turn(session: "GameSession", seat: str) -> None:
    """End ``seat``'s turn, every pending decision answered by the seat it names."""
    game = session.game
    _answer_pending(session)
    if A.decision(game) == SCPDecision(seat, A.MAIN):
        ok, reason, _events = A.apply(game, SCPAction(seat, "end_turn"))
        if not ok:
            raise RuntimeError(f"SCP end of turn refused: {reason}")
        _answer_pending(session)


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
        foundation_seat, insurgency_seat = pids[0], pids[1]

        fkeys, ikeys = list(SCP_FOUNDATION_DECKS), list(SCP_INSURGENCY_DECKS)
        fkey = session.deck_id_by_player.get(foundation_seat)
        fkey = fkey if fkey in SCP_FOUNDATION_DECKS else fkeys[0]
        ikey = session.deck_id_by_player.get(insurgency_seat)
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
        # only that seat's rez and discard (SCP-5 asks the person). run_turn (/bot-game) plays the
        # seats marked as AI through the same adapters.
        tm = game.turn_manager
        tm.set_ai_handler(DispatchSCPAIAdapter({pid: SCPAIAdapter(_difficulty(session, pid)) for pid in pids}))
        for pid in pids:
            if pid not in session.human_players:
                tm.set_ai_player(pid)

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

    # ─── Action dispatch ────────────────────────────────────────────────
    async def handle_action(
        self, session: "GameSession", request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        game = session.game
        pid = request.player_id
        if pid != game.state.active_player:
            return False, "Not your turn to act"
        if game.is_game_over():
            return False, "Game is over"
        action = to_action(game.state, request)
        if isinstance(action, str):
            return False, action
        ok, reason, _events = A.apply(game, action)
        if not ok:
            return False, reason
        if action.kind == "end_turn":
            self._log(session, pid, "ended turn")
        else:
            self._log(session, pid, self._describe(game.state, request.action_type, request))
        _answer_pending(session)
        if game.is_game_over():
            session.finish_match()
        session._record_frame(action=request.model_dump())
        await broadcast_state(session)
        if action.kind != "end_turn":
            return True, "Action accepted"
        if not game.is_game_over() and game.state.active_player not in session.human_players:
            _start_bot_turn(session)
        return True, "Turn ended"

    # ─── Misc helpers ───────────────────────────────────────────────────
    def _describe(self, state, atype: str, request) -> str:
        verb = atype.replace("SCP_", "").lower()
        if request.card_id and request.card_id in state.objects:
            return f"{verb} {state.objects[request.card_id].name}"
        if atype == "SCP_INFILTRATE" and request.scp_target:
            return f"infiltrate {'/'.join(str(x) for x in request.scp_target)}"
        return verb

    def _log(self, session: "GameSession", player: Optional[str], text: str) -> None:
        tm = session.game.turn_manager
        turn = int(getattr(tm, "turn_number", 0) or getattr(getattr(tm, "turn_state", None), "turn_number", 0) or 0)
        name = session.player_names.get(player, "AI") if player else ""
        session._game_log.append(GameLogEntry(
            turn=turn, text=(f"{name}: {text}" if name else text),
            event_type="scp_action", player=player, timestamp=time.time(),
        ))

    # ─── Client state ───────────────────────────────────────────────────
    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """The ``scp`` payload: the viewer-redacted shape consumed by useSCPGame.ts.

        Fog of war: the cell board comes from ``scp.public_board`` (Phase-1-tested redaction —
        face-down anomaly/layer identities are ``[FACE-DOWN]`` to the non-owner, but advancement
        'heat' stays public). Hands reveal only the viewer's own cards; the opponent exposes a
        count. The Insurgency rig is public (breakers install face-up); Foundation assets install
        face-down, so they're redacted to the opponent.
        """
        fid = scp.foundation_id(game_state)
        iid = scp.insurgency_id(game_state)
        # Spectators / replay frames serialize with no viewer; show the Foundation's
        # perspective (its own board revealed, the Insurgency redacted) rather than a
        # blank board. Live play passes the real viewer, so this is a no-op there.
        eff_viewer = viewer_id or fid
        board = scp.public_board(game_state, eff_viewer)
        active = getattr(game_state, "active_player", None)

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

        def _seat(pid):
            if pid is None:
                return None
            rec = dict(board["players"].get(pid, {}))  # faction, credits, ap, counters, cells (redacted)
            # A cell anomaly this viewer may see carries its threshold, so the board can show
            # heat 2/4 and offer Contain only at threshold. One hidden from it gets no key: fog holds.
            for cell in rec.get("cells", []):
                anomaly = cell.get("anomaly")
                if anomaly and not anomaly["hidden"]:
                    cd = game_state.objects[anomaly["id"]].card_def
                    anomaly["threshold"] = int(getattr(cd, "scp_threshold", 0) or 0)
            r = scp.ensure_scp_state(game_state, pid)
            is_me = (pid == eff_viewer)
            hand = scp.hand_ids(game_state, pid)
            rec["hand"] = [_card_dto(h, reveal=True) for h in hand] if is_me else None
            rec["hand_count"] = len(hand)
            rec["deck_count"] = len(scp.deck_ids(game_state, pid))
            rec["discard_count"] = len(scp.discard_ids(game_state, pid))
            rec["rig"] = [_card_dto(o, reveal=True) for o in r.get("rig", []) if o in game_state.objects]
            rec["assets"] = [
                _card_dto(o, reveal=not scp.card_hidden_from(game_state, game_state.objects[o], eff_viewer))
                for o in r.get("assets", []) if o in game_state.objects
            ]
            ident_id = r.get("identity")
            rec["identity"] = game_state.objects[ident_id].name if (ident_id and ident_id in game_state.objects) else None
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

        return {"scp": {
            "foundation_id": fid, "insurgency_id": iid,
            "viewer_faction": (scp.faction_of(game_state, eff_viewer) if eff_viewer else None),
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
                                     if (fid and eff_viewer == fid) else None),
            "me": _seat(eff_viewer) if eff_viewer else None,
            "opponent": _seat(scp.opponent_of(game_state, eff_viewer)) if eff_viewer else None,
        }}
