"""The Depths game log holds both seats' lines, made from the engine's events (DEP-9).

Regression: the log held only the person's own moves, one line per accepted
request, so the bot's whole turn (its deploys, attacks, the damage and the
sinkings) wrote nothing (``depths.play.md`` "What is not clear"). Every line
now comes from an event the engine emitted, for both seats.

One seeded match is played through the session by a scripted person who plays
what it can pay for, dives, lays mines, attacks the bot's Flagship, detects
what it can pay to detect and intercepts what it can; the bot is the server's.
"""

from __future__ import annotations

import asyncio
import functools
import re
from typing import Optional

from src.engine.types import EventStatus, EventType, ZoneType
from src.server.models import PlayerActionRequest
from src.server.modes.base import fits_log_line

from tests.test_depths_turn_server import _run, _running

TURN_CAP = 40


async def _decision(session, person: str, loop_task) -> Optional[str]:
    """Wait until the person decides: "action" or "choice"; None once the game loop ended."""
    while True:
        if loop_task.done():
            loop_task.result()
            return None
        for future, pid, kind in ((session._pending_action_future, session._pending_player_id, "action"),
                                  (session._pending_choice_future, session._pending_choice_player_id, "choice")):
            if future is not None and not future.done() and pid == person:
                return kind
        await asyncio.sleep(0.002)


def _affords(cost: dict, tc: int, sc: int) -> bool:
    t, s, either = cost.get("tc", 0), cost.get("sc", 0), cost.get("either", 0)
    return "x" not in cost and tc >= t and sc >= s and tc - t + sc - s >= either


def _moves(state, person: str, turn_moves: dict) -> list[PlayerActionRequest]:
    """What the scripted person tries now, best first: a defence answer, or in its own turn a
    card it can pay for, one dive, then an attack with every ready Vessel, then End."""
    combat = state.depths_combat or {}
    me = state.players[person]
    if combat.get("defending_player") == person:
        attackers = combat.get("attackers") or []
        if combat.get("phase") == "detection_resolution":
            picked, budget = [], me.sc
            for row in attackers:
                cost = row.get("cost") or 0
                if not row.get("detected") and 0 < cost <= budget:
                    picked.append(row["attacker_id"])
                    budget -= cost
            return [PlayerActionRequest(action_type="DEPTHS_DETECT", player_id=person, detect_targets=picked)]
        used, pairs = set(), []
        for row in attackers:
            free = [vid for vid in row.get("interceptors") or [] if vid not in used]
            if row.get("detected") and free:
                used.add(free[0])
                pairs.append({"attacker_id": row["attacker_id"], "interceptor_id": free[0]})
        return [PlayerActionRequest(action_type="DEPTHS_DECLARE_INTERCEPTORS", player_id=person, interceptors=pairs)]

    end = PlayerActionRequest(action_type="DEPTHS_END_TURN", player_id=person)
    if state.depths_phase != "PRECOMBAT_MAIN":
        return [end]
    cards = state.mode_state["depths_cards"]
    mine_ready = [c for c in state.battlefield if c.controller == person and "DEPTHS_VESSEL" in c.types
                  and "Flagship" not in c.subtypes]
    theirs = [c for c in state.battlefield if c.controller != person and "DEPTHS_VESSEL" in c.types
              and "Flagship" not in c.subtypes]
    moves = []
    for card in state.hand:
        info = cards.get(card.id, {})
        if (state.turn_number, card.id) in turn_moves or not _affords(card.depths_cost, me.tc, me.sc):
            continue
        kind, target = info.get("play"), info.get("target")
        request = dict(action_type="DEPTHS_PLAY_CARD", player_id=person, card_id=card.id)
        if kind == "mine":
            request["depth_band"] = "MID"
        elif kind == "attach":
            if not mine_ready:
                continue
            request["targets"] = [[mine_ready[0].id]]
        elif kind == "cast" and target:
            pool = mine_ready if target.get("side") == "own" else theirs
            if not pool:
                continue
            request["targets"] = [[pool[0].id]]
        moves.append(PlayerActionRequest(**request))
    flagship_id = state.players[next(pid for pid in state.players if pid != person)].flagship_id
    ready = [c for c in mine_ready if not c.tapped and not c.summoning_sickness]
    if ready and ("dive", state.turn_number) not in turn_moves and me.sc >= 1:
        moves.append(PlayerActionRequest(action_type="DEPTHS_DIVE", player_id=person, vessel_id=ready[0].id))
    if ready:
        moves.append(PlayerActionRequest(action_type="DEPTHS_DECLARE_ATTACKERS", player_id=person, attackers=[
            {"attacker_id": c.id, "target_id": flagship_id} for c in ready]))
    return moves + [end]


def _public_names(game) -> set[str]:
    zones = (ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD, ZoneType.EXILE)
    return {obj.name for obj in game.state.objects.values() if obj.zone in zones}


def _hidden_problems(session, lines) -> list[str]:
    """Lines that name a card in a hand, by id or by a name no public card has."""
    game = session.game
    in_hand = {obj.id: obj.name for pid in game.state.players for obj in game.get_hand(pid)}
    hidden_names = set(in_hand.values()) - _public_names(game)
    return [entry.text for entry in lines
            if set(entry.card_ids or []) & set(in_hand) or any(name in entry.text for name in hidden_names)]


async def _play_a_match(seed: int):
    async with _running(seed) as (session, person, bot, loop_task):
        game = session.game
        turn_moves: dict = {}
        hidden = []
        read = 0
        while (kind := await _decision(session, person, loop_task)) and game.turn_manager.turn_number <= TURN_CAP:
            state = session.get_client_state(person)
            hidden += _hidden_problems(session, session._game_log[read:])
            read = len(session._game_log)
            if kind == "choice":
                choice = state.pending_choice
                await session.handle_choice(choice.id, person, [o["id"] for o in choice.options[:choice.min_choices]])
                continue
            for request in _moves(state, person, turn_moves):
                ok, _reason = await session.handle_action(request)
                if request.action_type == "DEPTHS_PLAY_CARD":
                    turn_moves[(state.turn_number, request.card_id)] = ok
                if request.action_type == "DEPTHS_DIVE":
                    turn_moves[("dive", state.turn_number)] = ok
                if ok:
                    break
        final = session.get_client_state(person)
        hidden += _hidden_problems(session, session._game_log[read:])
        return session, person, bot, list(session._game_log), final, hidden


@functools.lru_cache(maxsize=1)
def _a_match(seed: int = 7):
    """One match for the file's tests (each would otherwise play its own)."""
    return _run(_play_a_match(seed), timeout=300)


# The events the log has a line for, as the line's event_type names them; and which of them occurred.
def _logged_kinds(game) -> dict[str, int]:
    from src.engine import depths

    kinds: dict[str, int] = {}
    for ev in game.state.event_log:
        if ev.status != EventStatus.RESOLVED:
            continue
        payload = ev.payload or {}
        obj = game.state.objects.get(payload.get("object_id")) if isinstance(payload.get("object_id"), str) else None
        if ev.type == EventType.ZONE_CHANGE:
            deployed = (payload.get("from_zone_type"), payload.get("to_zone_type")) == (ZoneType.HAND,
                                                                                         ZoneType.BATTLEFIELD)
            if not (payload.get("reason") == "depths_hand_limit_discard" or (deployed and depths.is_vessel(obj))):
                continue
        elif ev.type == EventType.DEPTHS_DETECT and not payload.get("defender"):
            continue
        elif ev.type == EventType.DAMAGE and not (payload.get("amount") or 0) > 0:
            continue
        elif ev.type == EventType.OBJECT_DESTROYED and not depths.is_vessel(obj):
            continue
        elif ev.type not in {EventType.DEPTHS_LAY_MINE, EventType.SPELL_CAST, EventType.ATTACH,
                             EventType.DEPTHS_DIVE, EventType.DEPTHS_SURFACE_VESSEL, EventType.ATTACK_DECLARED,
                             EventType.DEPTHS_DETECT, EventType.DEPTHS_DETECTION_FAIL, EventType.BLOCK_DECLARED,
                             EventType.DAMAGE, EventType.DEPTHS_MINE_TRIGGER, EventType.OBJECT_DESTROYED,
                             EventType.TURN_START, EventType.PLAYER_LOSES}:
            continue
        name = ev.type.name.lower()
        kinds[name] = kinds.get(name, 0) + 1
    return kinds


def _number_in(text: str, amount: int) -> bool:
    return re.search(rf"(?<![\w-]){amount}(?![\w-])", text) is not None


def test_every_line_fits_carries_an_icon_and_its_number_once_and_names_no_hand_card():
    session, person, bot, lines, _final, hidden = _a_match()

    assert len(lines) > 30, [entry.text for entry in lines]
    assert [e.text for e in lines if not fits_log_line(e.text)] == []
    assert [e.text for e in lines if not e.icon] == []
    assert [(e.text, e.amount) for e in lines if e.amount is not None and _number_in(e.text, e.amount)] == []
    assert hidden == []


def test_the_bots_turn_is_logged_with_its_deploys_attacks_and_damage():
    session, person, bot, lines, _final, _hidden = _a_match()
    bots = [e for e in lines if e.player == bot]
    name = session.player_names[bot]

    assert any(e.event_type == "zone_change" and e.text.startswith(f"{name} deployed ") for e in bots), \
        [e.text for e in bots]
    assert any(e.event_type == "attack_declared" for e in bots)
    damage = [e for e in bots if e.event_type == "damage"]
    assert damage and all(e.icon == "damage" and e.amount and e.amount > 0 for e in damage)
    # Each attack names its attacker, which the board highlights while the line steps.
    assert all(e.card_ids for e in bots if e.event_type in {"attack_declared", "damage", "zone_change"})


def test_each_kind_of_event_that_happened_has_its_lines():
    session, _person, _bot, lines, _final, _hidden = _a_match()
    happened = _logged_kinds(session.game)
    logged: dict[str, int] = {}
    for entry in lines:
        logged[entry.event_type] = logged.get(entry.event_type, 0) + 1

    # The scripted match reaches combat on both sides, detections, dives and the game's end.
    assert {"turn_start", "zone_change", "attack_declared", "damage", "object_destroyed"} <= set(happened), happened
    assert set(happened) <= set(logged), (happened, logged)
    # One line a turn and one an attack.
    assert logged["turn_start"] == happened["turn_start"]
    assert logged["attack_declared"] == happened["attack_declared"]


# ---------------------------------------------------------------------------
# Each template, on events the engine emits outside a match's loop
# ---------------------------------------------------------------------------

async def _lines_of_each_template():
    """In a dealt match that has not started, the engine's own functions and
    events for each line the scripted match may not meet; the person's state
    is built after each, which writes the lines."""
    from src.cards.depths import DEPTHS_CARDS
    from src.engine import depths
    from src.engine.types import Event
    from src.server.session import session_manager
    from tests.test_depths_client_play import _put
    from tests.test_depths_human_combat import _vessel
    from tests.test_depths_turn_server import _match

    response, session = await _match()
    try:
        game, state = session.game, session.game.state
        human, bot = response.player_id, response.opponent_id
        for pid in (human, bot):
            state.players[pid].tc, state.players[pid].sc = 10, 10
        seen = {}

        def lines(label, act):
            before = len(session._game_log)
            act()
            session.get_client_state(human)
            seen[label] = [(e.text, e.icon, e.amount, e.player) for e in session._game_log[before:]]

        mine = _put(game, bot, "Magnetic Mine")
        raider = _vessel(game, human, "Coastal Raider", depths.DepthBand.PERISCOPE)
        host = _vessel(game, human, "Salvage Diver", depths.DepthBand.SURFACE)
        tube = _put(game, human, "Forward Torpedo Tube")
        stalker = _vessel(game, bot, "Stalker Sub", depths.DepthBand.MID)
        jammer = _put(game, bot, "Sonar Jammer", ZoneType.BATTLEFIELD)
        assert "Magnetic Mine" in DEPTHS_CARDS

        lines("mine", lambda: depths.lay_mine(game, bot, card_id=mine.id, depth_band="MID"))
        lines("dive onto a mine", lambda: depths.dive_vessel(game, human, vessel_id=raider.id))
        lines("attach", lambda: depths.attach(game, human, attachment_id=tube.id, target_id=host.id))
        lines("failed detection", lambda: game.emit(Event(
            type=EventType.DEPTHS_DETECTION_FAIL,
            payload={"defender": human, "attacker_id": stalker.id, "spent": 1, "needed": 2},
            source=stalker.id, controller=human)))
        lines("scan", lambda: game.emit(depths.scan_event(state, stalker.id, host.id, human)))
        host.state.damage = 1
        lines("repair", lambda: game.emit(Event(type=EventType.DAMAGE_REMOVE,
                                                payload={"object_id": host.id, "amount": 1}, source=host.id)))
        lines("drain", lambda: game.emit(depths.charge_event(human, jammer.id, sc=-1)))
        hand = state.zones[f"hand_{human}"].objects[:2]

        def discard_two():
            for card_id in hand:
                game.emit(Event(type=EventType.ZONE_CHANGE, payload={
                    "object_id": card_id, "from_zone": f"hand_{human}", "from_zone_type": ZoneType.HAND,
                    "to_zone": f"graveyard_{human}", "to_zone_type": ZoneType.GRAVEYARD,
                    "reason": "depths_hand_limit_discard"}, source=card_id))

        lines("discard", discard_two)
        library = state.zones[f"library_{human}"]
        for oid in list(library.objects):
            library.objects.remove(oid)
            state.zones[f"graveyard_{human}"].objects.append(oid)
            state.objects[oid].zone = ZoneType.GRAVEYARD
        lines("empty deck", lambda: game.emit(Event(type=EventType.DRAW, payload={"player": human, "count": 1})))
        flagship = depths.get_flagship(bot, state)
        flagship.state.damage = flagship.characteristics.toughness
        lines("loss", lambda: game.emit(Event(type=EventType.PLAYER_LOSES, payload={"player": bot})))
        return seen, human, bot, {"raider": raider.id, "mine": mine.id}
    finally:
        await session_manager.remove_session(response.match_id)


def test_each_template_writes_its_line():
    seen, human, bot, ids = _run(_lines_of_each_template())
    texts = {label: [text for text, *_ in rows] for label, rows in seen.items()}

    assert texts["mine"] == ["AI Opponent laid Magnetic Mine at Mid."]
    dive = seen["dive onto a mine"]
    assert [text for text, *_ in dive][:2] == ["Human's Coastal Raider dove to Mid.", "Coastal Raider hit Magnetic Mine."]
    assert [(icon, player) for _, icon, _, player in dive][:2] == [("dive", human), ("mine", bot)]
    assert any(text == "Human's Coastal Raider took damage." and amount for text, _, amount, _ in dive)
    assert texts["attach"] == ["Human attached Forward Torpedo Tube to Salvage Diver."]
    assert texts["failed detection"] == ["Human failed to detect Stalker Sub."]
    assert texts["scan"] == ["Salvage Diver detected AI Opponent's Stalker Sub."]
    assert seen["repair"] == [("Human's Salvage Diver was repaired.", "heal", 1, human)]
    assert texts["drain"] == ["Human lost 1S to Sonar Jammer."]
    assert seen["discard"] == [("Human discarded 2 cards.", "discard", None, human)]
    assert seen["empty deck"] == [("Human drew from an empty deck.", "end", None, None),
                                  ("Human lost: empty deck.", "end", None, None)]
    assert seen["loss"] == [("AI Opponent lost: Flagship sunk.", "end", None, None)]
    for rows in seen.values():
        for text, icon, amount, _player in rows:
            assert fits_log_line(text) and icon and not (amount is not None and _number_in(text, amount)), text
