"""Server-side SCP mode adapter (asymmetric Foundation vs Chaos Insurgency).

scp is a strict-alternation two-player game: each seat gets AP per turn and spends it on
verbs (gain / draw / play / advance / contain / infiltrate / activate). Like cats and
clankers, the human seat is driven *transactionally* — each ``SCP_*`` action mutates state
via the turn manager's ``execute_action`` — while the bot seat's full turn is driven by
``turn_manager.run_turn`` when the human ends their turn.

Faction by seat: ``player_ids[0]`` is the Foundation (goes first), ``player_ids[1]`` the
Insurgency. Decks/identities are resolved from the scp deck registry (deterministic
fallback). Fog of war is enforced by the per-viewer serializer (``client_fields``).
"""

from __future__ import annotations

import asyncio
import time
from typing import TYPE_CHECKING, Any, Optional

from src.server.models import GameLogEntry

from .base import ModeAdapter

if TYPE_CHECKING:
    from src.server.session import GameSession
    from src.server.models import PlayerActionRequest


def _coerce_target(t) -> Optional[tuple]:
    """['cell','3'] -> ('cell', 3); ['central','research'] -> ('central','research')."""
    if not t:
        return None
    parts = list(t)
    if len(parts) >= 2 and parts[0] == "cell":
        try:
            return ("cell", int(parts[1]))
        except (TypeError, ValueError):
            return tuple(parts)
    return tuple(parts)


class SCPModeAdapter(ModeAdapter):
    """SCP server adapter — per-action transactional, strict alternation, AI opponent."""

    # ─── Setup ──────────────────────────────────────────────────────────
    async def setup_game(self, session: "GameSession") -> None:
        from src.engine import scp
        from src.ai.scp_adapter import SCPAIAdapter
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

        # Resolve difficulty (ultra → hard for the in-process heuristic).
        difficulty = session.ai_difficulty or "medium"
        if hasattr(difficulty, "value"):
            difficulty = difficulty.value
        difficulty = str(difficulty).strip().lower()
        if difficulty not in ("easy", "medium", "hard"):
            difficulty = "hard" if difficulty == "ultra" else "medium"

        tm = game.turn_manager
        if hasattr(tm, "set_ai_handler"):
            tm.set_ai_handler(SCPAIAdapter(difficulty))
        for pid in pids:
            if pid not in session.human_players and hasattr(tm, "set_ai_player"):
                tm.set_ai_player(pid)

        # Open the opening turn for human_vs_bot so the human sees a ready board.
        if session.mode == "human_vs_bot" and session.human_players:
            if foundation_seat in session.human_players:
                self._open_turn(session, foundation_seat)
            else:
                # Human is the Insurgency (seat 1): let the Foundation bot take turn 1 first.
                await self._run_ai_turn(session, foundation_seat)
                if not self._finish_if_over(session):
                    self._open_turn(session, insurgency_seat)

    # ─── Game loop ──────────────────────────────────────────────────────
    async def run_game_loop(self, session: "GameSession") -> None:
        tm = session.game.turn_manager
        if session.mode == "bot_vs_bot":
            cap = 200
            turns = 0
            while not session.is_finished and turns < cap:
                try:
                    await tm.run_turn()
                except Exception as e:  # noqa: BLE001
                    print(f"[scp] run_turn failed: {e}")
                    break
                turns += 1
                if session.record_actions_for_replay:
                    active = session.game.get_active_player()
                    session._record_frame(action={
                        "kind": "turn_complete",
                        "player_id": active,
                        "player_name": session.player_names.get(active, active or ""),
                        "action_type": "SCP_TURN_COMPLETE",
                        "turn": getattr(tm, "turn_number", 0),
                    })
                if self._finish_if_over(session):
                    await self._broadcast(session)
                    break
                await self._broadcast(session)
            return
        # human_vs_bot / human_vs_human: broadcast the opening board and wait for actions.
        await self._broadcast(session)

    async def get_human_action(self, session: "GameSession", player_id, game_state) -> dict:
        """Block until the client submits an action.

        scp normally drives the human seat transactionally (handle_action), so this
        blocking path is only hit for LLM-pilot waits. Mirrors the other adapters'
        dead-LLM short-circuit: three consecutive timeouts finish the match rather
        than hanging, and each timeout falls back to SCP_END_TURN.
        """
        if session._action_processed_event:
            session._action_processed_event.set()
            session._action_processed_event = None

        loop = asyncio.get_event_loop()
        session._pending_action_future = loop.create_future()
        session._pending_player_id = player_id
        session._action_processed_event = asyncio.Event()

        if session.on_state_change:
            for pid in session.player_ids:
                state = session.get_client_state(pid)
                await session.on_state_change(pid, state.model_dump())

        try:
            action = await asyncio.wait_for(session._pending_action_future, timeout=300.0)
            session._scp_consecutive_timeouts = 0
            return action
        except asyncio.TimeoutError:
            session._scp_consecutive_timeouts = (
                getattr(session, "_scp_consecutive_timeouts", 0) + 1
            )
            if session._scp_consecutive_timeouts >= 3:
                session.is_finished = True
            return {"action_type": "SCP_END_TURN"}

    # ─── Action dispatch ────────────────────────────────────────────────
    async def handle_action(
        self, session: "GameSession", request: "PlayerActionRequest",
    ) -> tuple[bool, str]:
        from src.engine import scp

        game = session.game
        tm = game.turn_manager
        state = game.state
        atype = request.action_type
        pid = request.player_id
        active = getattr(state, "active_player", None)

        if pid != active:
            return False, "Not your turn to act"
        if game.is_game_over():
            return False, "Game is over"

        if atype == "SCP_END_TURN":
            scp.discard_to_max(game, pid)
            scp.check_scp_win(game)
            if self._finish_if_over(session):
                self._log(session, pid, "ended turn")
                await self._broadcast(session)
                return True, "Game over"
            opp = self._other_player(session, pid)
            if opp is None:
                await self._broadcast(session)
                return True, "Turn ended"
            if opp in session.human_players:
                self._open_turn(session, opp)
            else:
                await self._run_ai_turn(session, opp)
                if self._finish_if_over(session):
                    await self._broadcast(session)
                    return True, "Game over"
                self._open_turn(session, pid)
            self._log(session, pid, "ended turn")
            session._record_frame(action=request.model_dump())
            await self._broadcast(session)
            return True, "Turn ended"

        # State-mutating verbs → turn manager's execute_action.
        action: dict[str, Any] = {"action_type": atype}
        if atype == "SCP_PLAY":
            if not request.card_id:
                return False, "SCP_PLAY requires card_id"
            action["card_id"] = request.card_id
            action["cell_id"] = request.cell_id
            tgt = _coerce_target(request.scp_target)
            if tgt:
                action["target"] = tgt
        elif atype in ("SCP_ADVANCE", "SCP_CONTAIN"):
            action["anomaly_id"] = request.anomaly_id or request.card_id
        elif atype == "SCP_INFILTRATE":
            tgt = _coerce_target(request.scp_target)
            if tgt:
                action["target"] = tgt
            # A human Insurgency run still resolves synchronously, but let a bot Foundation defend
            # reactively (rez to stop, not decorate) rather than the engine's greedy auto-rez.
            # (Fully interactive per-layer human rez is deferred — see docs/design/scp_rules.md.)
            # Derive the Foundation by faction (authoritative), and only attach when the actor is
            # genuinely the Insurgency and the Foundation is a bot.
            from src.ai.scp_adapter import foundation_rez_policy
            foundation_seat = scp.foundation_id(state)
            if (foundation_seat and foundation_seat not in session.human_players
                    and scp.faction_of(state, pid) == scp.INSURGENCY):
                action["rez_policy"] = foundation_rez_policy(game, pid)
        elif atype == "SCP_ACTIVATE":
            if not request.card_id:
                return False, "SCP_ACTIVATE requires card_id"
            action["card_id"] = request.card_id
            tgt = _coerce_target(request.scp_target)
            if tgt:
                action["target"] = tgt

        try:
            ok, msg, _events = tm.execute_action(pid, action)
        except Exception as e:  # noqa: BLE001
            return False, f"scp action failed: {e}"
        if ok:
            self._log(session, pid, self._describe(state, atype, request))
            if self._finish_if_over(session):
                await self._broadcast(session)
                return True, "Game over"
            session._record_frame(action=request.model_dump())
            await self._broadcast(session)
        return ok, msg or ("Action accepted" if ok else "Rejected")

    # ─── Turn helpers ───────────────────────────────────────────────────
    def _open_turn(self, session: "GameSession", pid: str) -> None:
        """Start ``pid``'s turn: refresh AP, fire start-of-turn assets, draw 1. Mirrors the
        opening of SCPTurnManager.run_turn without the AI/human dispatch + end-of-turn."""
        from src.engine import scp

        game = session.game
        tm = game.turn_manager
        state = game.state
        state.active_player = pid
        if getattr(tm, "turn_state", None) is not None:
            tm.turn_state.active_player_id = pid
            tm.turn_state.turn_number = int(tm.turn_state.turn_number or 0) + 1
            state.turn_number = tm.turn_state.turn_number
        if tm.turn_order and pid in tm.turn_order:
            tm.current_player_index = tm.turn_order.index(pid)
        scp.ensure_scp_state(state, pid)
        scp.reset_turn_resources(state, pid)
        scp.fire_turn_start_assets(game, pid)
        scp.draw_cards(game, pid, scp.DRAW_PER_TURN)

    async def _run_ai_turn(self, session: "GameSession", pid: str) -> None:
        tm = session.game.turn_manager
        try:
            await tm.run_turn(pid)
        except Exception as e:  # noqa: BLE001
            print(f"[scp] AI run_turn failed: {e}")

    def _finish_if_over(self, session: "GameSession") -> bool:
        state = session.game.state
        players = getattr(state, "players", None) or {}
        losers = [pid for pid, p in players.items() if getattr(p, "has_lost", False)]
        if losers or session.game.is_game_over():
            session.is_finished = True
            for pid in session.player_ids:
                if pid not in losers:
                    session.winner_id = pid
                    break
            return True
        return False

    # ─── Misc helpers ───────────────────────────────────────────────────
    def _other_player(self, session: "GameSession", pid: Optional[str]) -> Optional[str]:
        for other in session.player_ids:
            if other != pid:
                return other
        return None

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

    async def _broadcast(self, session: "GameSession") -> None:
        if not session.on_state_change:
            return
        for pid in session.player_ids:
            state = session.get_client_state(pid)
            await session.on_state_change(pid, state.model_dump())

    # ─── Client state ───────────────────────────────────────────────────
    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """The ``scp`` payload: the viewer-redacted shape consumed by useSCPGame.ts.

        Fog of war: the cell board comes from ``scp.public_board`` (Phase-1-tested redaction —
        face-down anomaly/layer identities are ``[FACE-DOWN]`` to the non-owner, but advancement
        'heat' stays public). Hands reveal only the viewer's own cards; the opponent exposes a
        count. The Insurgency rig is public (breakers install face-up); Foundation assets install
        face-down, so they're redacted to the opponent.
        """
        from src.engine import scp
        from src.engine.types import CardType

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
