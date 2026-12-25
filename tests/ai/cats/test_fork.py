"""A fork of a Cats game shares nothing mutable with it (PLAN §1.3, adapted to a pure core).

The core has no interceptors, so `closure_census` has nothing to walk. What it
guards, that a copy shares nothing it could change with the original, is tested
directly: every mutable object a fork reaches is its own. The last test forks the
game a live server session hands its bot while the person owes the move.
"""
from __future__ import annotations

import asyncio
import gc
import os
import pickletools
import random
import socket
import statistics
import sys
import time
import types

import cloudpickle
from fastapi import BackgroundTasks

from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, CatsGame
from src.ai.core.fork import fork, fork_for_seat, state_digest
from src.engine import cats_core as C
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.modes import cats as cats_mode
from src.server.routes.match import create_match
from src.server.session import GameSession, session_manager
from tests.ai.cats.seeded import game
from tests.time_bounds import assert_fork_is_cheap, fork_cost

MUTABLE = (list, dict, set, bytearray, CatsGame)
PILES = ("pile_territory", "pile_nap", "pile_snack", "pile_attention")


def _human_requests(cats: dict, human: str) -> list[PlayerActionRequest]:
    """The human's candidate requests, in the order it tries them; none when it owes no move."""
    if cats["game_over"]:
        return []
    if cats["phase"] == "claim":
        if cats["current_trick"]["winner"] != "me":
            return []
        return [PlayerActionRequest(action_type="CATS_CHOOSE_PILE", player_id=human, pile_name=p) for p in PILES]
    if (cats["phase"] == "pounce") != (cats["lead_player"] == "opponent"):
        return []
    return [PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=human, card_id=c["id"])
            for c in cats["player"]["hand"]]


async def _human_moves(session, human: str) -> bool:
    """The human makes its move; False when it owes none or the server takes none of its requests."""
    for request in _human_requests(session.get_client_state(human).cats, human):
        ok, _ = await session.handle_action(request)
        if ok:
            return True
    return False


def after(i: int, decisions: int) -> CatsGame:
    g, rng = game(i), random.Random(i)
    for _ in range(decisions):
        d = PORT.decision(g)
        assert PORT.apply(g, rng.choice([a for a in PORT.legal(g, d) if a.disabled_reason is None])).ok
    return g


def reachable(root) -> dict[int, object]:
    module_globals = {id(d) for m in list(sys.modules.values()) if (d := getattr(m, "__dict__", None)) is not None}
    seen: dict[int, object] = {}
    todo = [root]
    while todo:
        obj = todo.pop()
        if id(obj) in seen or id(obj) in module_globals or isinstance(obj, (type, types.ModuleType)):
            continue
        seen[id(obj)] = obj
        todo.extend(gc.get_referents(obj))
    return seen


def test_a_fork_after_8_decisions_shares_no_mutable_object_with_the_original():
    for i in range(6):
        g = after(i, 8)
        copy = fork(g)
        assert copy.state == g.state and copy.plays == g.plays and copy.digest == g.digest
        original = {k for k, o in reachable(g).items() if isinstance(o, MUTABLE)}
        copied = {k for k, o in reachable(copy).items() if isinstance(o, MUTABLE)}
        assert len(copied) >= 4  # the holder, its plays list and the two dicts
        assert not original & copied


def test_stepping_a_fork_two_rounds_leaves_the_original():
    g = after(7, 8)
    before = state_digest(g, PORT.facts(g))
    copy, rng = fork(g), random.Random(70)
    start = copy.state.round
    while copy.state.round < start + 2:
        d = PORT.decision(copy)
        assert PORT.apply(copy, rng.choice([a for a in PORT.legal(copy, d) if a.disabled_reason is None])).ok
    assert state_digest(copy, PORT.facts(copy)) != before
    assert state_digest(g, PORT.facts(g)) == before


def pickled_modules(g: CatsGame) -> set[str]:
    """The module of every global a protocol-2 pickle of the game names (protocol 2 writes each as a GLOBAL opcode)."""
    modules = set()
    for op, arg, _ in pickletools.genops(cloudpickle.dumps(g, protocol=2)):
        if op.name == "GLOBAL":
            modules.add(arg.split(" ")[0])
        assert op.name != "STACK_GLOBAL"
    return modules


def test_the_pickle_names_only_the_core_the_cats_bot_package_and_the_standard_library():
    g = after(9, 12)
    modules = pickled_modules(g)
    assert "src.engine.cats_core" in modules and "src.ai.cats.port" in modules
    outside = {m for m in modules if m.split(".")[0] not in sys.stdlib_module_names
               and m != "src.engine.cats_core" and not m.startswith("src.ai.cats.")}
    assert not outside, outside


def test_fork_round_trip_time_at_rounds_2_4_and_8():
    """At round 8, ``assert_fork_is_cheap`` (PLAN §1.3 and §5): no slower than a deep copy of the same game,
    and at most 15 ms of CPU on the reference machine. ``fork_for_seat`` (a fork and a redeal) is recorded."""
    times, worlds = {}, {}
    for target in (2, 4, 8):
        g, rng = game(13), random.Random(13)
        while g.state.round < target or g.state.phase != C.POUNCE:
            d = PORT.decision(g)
            assert PORT.apply(g, rng.choice([a for a in PORT.legal(g, d) if a.disabled_reason is None])).ok
        times[target] = fork_cost(g)
        dealt = []
        for k in range(30):
            start = time.perf_counter()
            fork_for_seat(g, "p1", PORT, random.Random(k))
            dealt.append((time.perf_counter() - start) * 1000)
        worlds[target] = statistics.median(dealt)
    load = os.getloadavg()[0]
    for target, cost in times.items():
        print(f"\ncats round {target}: fork and deep copy CPU ms, fork per deep copy, fork CPU ms on the reference "
              f"machine {tuple(round(x, 3) for x in cost)}; fork_for_seat (fork and redeal) p50 {worlds[target]:.3f} ms "
              f"of 30; load average {load:.1f}")
    assert_fork_is_cheap(times[8])


async def test_a_fork_of_the_game_a_live_session_hands_its_bot_holds_nothing_of_the_session():
    """PLAN §1.3: a human-against-Hard match through the server (create_match, start, handle_action), played to
    round 8 with the person to move. The game `_bot_move` hands the bot there, forked as the bot forks it
    (`fork_for_seat`) and as `fork` does, reaches no session, future, event, socket, bot or shared `Game`; stepping
    the fork two rounds leaves the session as it was; and the fork is cheap at round 8."""
    random.seed(8)
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="cats", ai_difficulty="hard", player_name="Scripted",
                                   player_deck_id="Naptime Denial", ai_deck_id="Couch Empire"),
        background_tasks=BackgroundTasks())
    session = session_manager.get_session(response.match_id)
    try:
        await session.start_game()
        await session.run_until_human_input()
        while cats_mode.cats_state(session).round < 8:
            assert await _human_moves(session, response.player_id)
        state = cats_mode.cats_state(session)
        assert C.to_move(state)[0] == cats_mode.seat_of(session, response.player_id)  # the person owes the move
        handed = cats_mode._bot_game(session)
        assert handed.state is state

        bot_seat = ("p1", "p2")[cats_mode.seat_of(session, response.opponent_id)]
        forks = {"fork": fork(handed), "fork_for_seat": fork_for_seat(handed, bot_seat, PORT, random.Random(8))}
        attached = (GameSession, asyncio.Future, asyncio.Event, socket.socket, Bot)
        for name, copy in forks.items():
            held = [type(o).__name__ for o in reachable(copy).values()
                    if isinstance(o, attached) or o is session.game or o is session]
            assert not held, (name, held)

        before = state_digest(handed, PORT.facts(handed))
        copy, rng = forks["fork"], random.Random(80)
        while copy.state.round < 8 + 2:
            d = PORT.decision(copy)
            assert PORT.apply(copy, rng.choice([a for a in PORT.legal(copy, d) if a.disabled_reason is None])).ok
        assert cats_mode.cats_state(session) is state
        now = cats_mode._bot_game(session)
        assert state_digest(now, PORT.facts(now)) == before

        cost = fork_cost(handed)
        print(f"\nlive session, round 8: fork and deep copy CPU ms, fork per deep copy, fork CPU ms on the reference "
              f"machine {tuple(round(x, 3) for x in cost)}; load average {os.getloadavg()[0]:.1f}")
        assert_fork_is_cheap(cost)
    finally:
        await session_manager.remove_session(response.match_id)
