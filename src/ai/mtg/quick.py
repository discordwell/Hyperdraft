"""A quick sensible player for both sides, to see how a position tends to end (``play_out``): a land, then the dearest
thing it can cast that does something, the attack and the blocks of ``combat`` with little search. It copies nothing."""
from __future__ import annotations

import math
import random
from typing import Any

from src.ai.core.port import Action, Decision
from src.ai.mtg import combat
from src.ai.mtg import port as P
from src.ai.mtg import worth as W
from src.ai.mtg.bot import Bot, _thing
from src.engine.priority import ActionType
from src.engine.rooms import second_door
from src.engine.steady import steady
from src.engine.types import CardType, ZoneType

TURNS = 4           # both sides' turns together, before it says how things stand: eight foretold the winner of 77 matches no better
SWING = 28.0        # ``worth`` that makes a win e times as likely as a loss, fitted on those
WORK = 40           # the attack search's budget
_PASS = Action("pass", "Pass", "pass")


def play_out(world: Any, seat: str, seed: int, turns: int = TURNS) -> float:
    """1.0 when ``seat`` wins from here with this player on both sides, 0.0 when it loses, else a guess at its chance. The
    world is used up."""
    P.rush(world, "")       # nobody is asked: the driver answers every choice
    players = {pid: Bot(pid, "regular", random.Random(seed)) for pid in world.state.players}
    last, idle = world.state.turn_number + turns, None
    for _ in range(4000):
        d = P.PORT.decision(world)
        if d is None or world.state.turn_number > last:
            break
        listed = None
        if d.kind == "main" and world.stack.is_empty():
            if (now := _means(world, d.seat)) == idle:      # it has just found nothing to do with these
                move = _PASS
            else:
                listed, move = _cast(world, d.seat, players[d.seat])
                idle = now if move is _PASS else None
        else:
            move = _move(world, d)
        if not P.PORT.apply(world, move, listed).ok:
            P.PORT.apply(world, _PASS)
    if world.is_game_over():
        winner = world.get_winner()
        return 0.5 if winner is None else float(winner == seat)
    return _chance(W.value(world, W.Eye.of(world, seat), WORK, W.QUICK))


def _chance(stands: float) -> float:
    return 1.0 / (1.0 + math.exp(max(-30.0, min(30.0, -stands / SWING))))


def _means(world: Any, seat: str) -> tuple:
    """What a seat could do something with in its main phase: its cards, what is on the table and whether it is tapped."""
    state = world.state
    return state.turn_number, seat, tuple(state.zones[f"hand_{seat}"].objects), tuple(
        (o, state.objects[o].state.tapped) for o in state.zones["battlefield"].objects)


def defends(world: Any, d: Decision) -> Action:
    """An answer to somebody else's turn: the blocks, or nothing."""
    return _move(world, d) if d.kind == "block" else _PASS


def _move(world: Any, d: Decision) -> Action:
    if d.kind in ("attack", "block"):
        snapshot = combat.snapshot_of(world, d.seat if d.kind == "attack" else P._other(world, d.seat))
        if d.kind == "attack":
            pairs = combat.plan_attack(snapshot, W.QUICK, WORK).attacks
            return Action("attack:" + ",".join(f"{a}>{t}" for a, t in pairs), "", "attack")
        attacks = tuple((a.attacker_id, a.defending_player_id) for a in world.combat_manager.combat_state.attackers)
        pairs = combat.plan_blocks(snapshot, attacks, W.QUICK).blocks
        return Action("block:" + ",".join(f"{b}>{a}" for b, a in pairs), "", "block")
    if d.kind == "mulligan":
        return Action("keep", "Keep", "keep")
    if d.kind in ("choice", "target"):
        return P.PORT.legal(world, d)[0]
    return _PASS


def _cast(world: Any, seat: str, player: Bot) -> tuple[list, Action]:
    """The engine's list of what the seat may do, and what it does."""
    with steady(world.state):
        listed = world.priority_system.get_legal_actions(seat)
        return listed, _dearest(world, seat, player, listed)


def _dearest(world: Any, seat: str, player: Bot, listed: list) -> Action:
    state = world.state
    land = next((la for la in listed if la.type == ActionType.PLAY_LAND), None)
    if land is not None:
        return P.priority_actions(world, seat, [land])[1]
    best, most = _PASS, 0.0
    groups: dict[Any, list[Action]] = {}
    for a in P.priority_actions(world, seat, [la for la in listed if la.type == ActionType.CAST_SPELL]):
        obj = state.objects.get(a.source or "")
        if obj is None or a.id == "pass":
            continue
        if a.kind != "cast" or player._keeps_for_later(world, a, obj):
            continue
        groups.setdefault((obj.name, P._decode(a.id)[2].get("ab", ""), a.x), []).append(a)
    for group in groups.values():
        a = player._aimed(world, group)[0]
        gain = _gain(world, seat, a)
        if gain > most:
            best, most = a, gain
    return best


def _gain(world: Any, seat: str, a: Action) -> float:
    """About what casting it brings, a dearer card before a cheaper."""
    state = world.state
    obj = state.objects[a.source]
    size = W.mana_value(second_door(obj).cost if "|ab:hand:door" in a.id else obj.characteristics.mana_cost) + (a.x or 0)
    if W.note(obj.name).when == "kill" or (a.targets and CardType.CREATURE not in obj.characteristics.types):
        hit = 0.0
        for t in a.targets:
            thing = state.objects.get(t)
            if thing is None:
                hit += 1.0 if t != seat and state.players[t].life <= 8 else 0.0
            elif thing.zone == ZoneType.BATTLEFIELD:
                hit += _thing(world, thing) * (1 if thing.controller != seat else -1)
        return hit - 0.8 * W.in_hand(obj)
    return 0.5 + size
