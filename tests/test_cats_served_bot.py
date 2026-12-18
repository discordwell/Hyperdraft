"""The bots a Cats match seats: Regular at Easy and Medium, Hard at Hard and Ultra (``src/server/modes/cats.py``).

Every match here is played on the server's path (``create_match``, the start the route runs, ``handle_action``):
one bot per bot seat for the whole game, drawn from the session's seed, answering from its own seat's view, and,
for Hard, bounded by the server's wall ceiling.
"""

from __future__ import annotations

import os
import random
import statistics
import subprocess
import sys
from pathlib import Path

import pytest
from fastapi import BackgroundTasks

import src.engine.cats_core as C
from src.ai.cats import hard
from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, CatsGame
from src.ai.core.seeds import bot_rng
from src.cards.cats.CATS.decks import CATS_DECKS
from src.server.models import CreateMatchRequest, PlayerActionRequest
from src.server.modes.cats import cats_state
from src.server.routes.match import create_match
from src.server.session import session_manager
from tests.ai.cats import puzzle_setup
from tests.test_cats_softlock import _human_moves
from tests.time_bounds import Meter

DECKS = list(CATS_DECKS)
POSITIONS = {p["id"]: p for p in puzzle_setup.load_positions()}


async def _match(difficulty: str, *, global_seed: int = 1, rng_seed: int | None = None, decks=(None, None)):
    """A started human-against-bot match; the person is seat 0."""
    random.seed(global_seed)
    response = await create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="cats", ai_difficulty=difficulty,
                                   player_name="Scripted", player_deck_id=decks[0], ai_deck_id=decks[1]),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    if rng_seed is not None:
        session.game.state.rng_seed = rng_seed
    await session.start_game()
    await session.run_until_human_input()
    return session, response.player_id, response.opponent_id


async def _play_out(session, human: str, person=None) -> None:
    """The person moves until the game is over: `person(session, human)` when given, else ``_human_moves``."""
    move = person or _human_moves
    while not session.is_finished:
        assert await move(session, human), "the person could not move"


# ── The regression: a served Hard seat answers from its own view ────────────


@pytest.mark.parametrize("twin", ["cats-hidden-hand-holds-a-zero", "cats-hidden-hand-holds-only-high-cats"])
def test_the_twin_positions_differ_only_in_what_the_bot_cannot_see(twin):
    a = puzzle_setup.build(POSITIONS["cats-hidden-hand-holds-a-zero"]).game.state
    b = puzzle_setup.build(POSITIONS[twin]).game.state
    assert PORT.view(CatsGame(a), "p2") == PORT.view(CatsGame(b), "p2")
    assert (a == b) == (twin == "cats-hidden-hand-holds-a-zero")


async def test_a_served_hard_seat_pounces_the_same_card_whatever_the_persons_hidden_hand_holds(monkeypatch):
    """PUZ-cats' twins: round 9, the bot (Shadow Cats) to Pounce, the person (Snack Rush) holding a 0 or only high
    Cats. The legacy Hard bot read the person's hand and Pounced Whispertoes against one and Gary Junior against
    the other. Two sessions with one seed, one twin each, must get one Pounce."""
    twins = [puzzle_setup.build(POSITIONS[twin]).game.state
             for twin in ("cats-hidden-hand-holds-a-zero", "cats-hidden-hand-holds-only-high-cats")]
    for deck in ("Snack Rush", "Shadow Cats"):  # the positions have no Commander, so the match's decks have none
        monkeypatch.setitem(CATS_DECKS, deck, (None, CATS_DECKS[deck][1]))
    pounces = []
    for built in twins:
        assert built.seats[0].commander is built.seats[1].commander is None
        monkeypatch.setattr(C, "new_game", lambda decks, seed, built=built: built)
        session, _, _ = await _match("hard", decks=("Snack Rush", "Shadow Cats"))
        try:
            state = cats_state(session)
            assert (state.round, state.phase) == (9, C.COUNTER)  # the bot Pounced at setup
            pounces.append(state.spec(state.trick.pounce).name)
        finally:
            await session_manager.remove_session(session.id)
    assert pounces[0] == pounces[1], pounces
    assert pounces[0] in ("Gary Junior", "Whispertoes")


# ── Replay: the bots draw from the session's seed ───────────────────────────
#
# The server's wall ceiling stops a Hard decision by the clock, so a seeded Hard match replays only while no
# decision reaches it; these tests read the seed, so they turn it off.


async def _views(difficulty: str, rng_seed: int, global_seed: int) -> list:
    session, human, _ = await _match(difficulty, global_seed=global_seed, rng_seed=rng_seed)
    try:
        views = [session.get_client_state(human).cats]
        while not session.is_finished and await _human_moves(session, human):
            views.append(session.get_client_state(human).cats)
        return views + [[line.text for line in session._game_log]]
    finally:
        await session_manager.remove_session(session.id)


@pytest.mark.parametrize("difficulty", ["medium", "hard"])
async def test_two_matches_with_one_rng_seed_send_the_same_states(difficulty, monkeypatch):
    monkeypatch.setattr(hard, "SERVER_CEILING_S", None)
    first = await _views(difficulty, 11, global_seed=1)
    again = await _views(difficulty, 11, global_seed=2)
    assert first == again
    assert first != await _views(difficulty, 12, global_seed=1)


_DIGEST_GAME = """
import asyncio, hashlib, json, sys
from src.ai.cats import hard
from tests.test_cats_served_bot import _views
hard.SERVER_CEILING_S = None
views = asyncio.run(_views(sys.argv[1], int(sys.argv[2]), global_seed=int(sys.argv[3])))
print(len(views), hashlib.sha256(json.dumps(views, sort_keys=True).encode()).hexdigest())
"""


def test_a_seeded_hard_match_sends_the_same_states_under_two_hash_seeds():
    root = Path(__file__).resolve().parents[1]
    digests = []
    for hash_seed, global_seed in (("1", "1"), ("2", "5")):
        env = dict(os.environ, PYTHONHASHSEED=hash_seed, PYTHONPATH=str(root))
        run = subprocess.run([sys.executable, "-c", _DIGEST_GAME, "hard", "11", global_seed], cwd=root, env=env,
                             capture_output=True, text=True, timeout=300)
        assert run.returncode == 0, run.stderr[-2000:]
        digests.append(run.stdout.strip().splitlines()[-1])
    assert digests[0] == digests[1], digests


# ── One bot per seat, for the whole game ────────────────────────────────────


@pytest.fixture
def decisions(monkeypatch):
    """Every bot decision of the matches the test plays: (bot, round, phase, the game handed, its answer)."""
    seen: list = []
    real = Bot.decide

    def decide(self, game, decision, port):
        answer = real(self, game, decision, port)
        seen.append((self, game.state.round, game.state.phase, game, answer))
        return answer

    monkeypatch.setattr(Bot, "decide", decide)
    return seen


async def test_a_seat_keeps_one_bot_from_round_1_to_round_9(decisions):
    session, human, bot_id = await _match("hard", rng_seed=5)
    try:
        bot = session._cats_bots[bot_id]
        assert bot.difficulty == "hard" and bot.seat == "p2" and bot.ceiling == hard.SERVER_CEILING_S
        await _play_out(session, human)
        rounds = {r for b, r, *_ in decisions}
        assert rounds == set(range(1, C.ROUNDS + 1))
        assert all(b is bot for b, *_ in decisions) and session._cats_bots[bot_id] is bot
    finally:
        await session_manager.remove_session(session.id)


@pytest.mark.parametrize("difficulty, logic", [("easy", "regular"), ("medium", "regular"), ("hard", "hard"),
                                               ("ultra", "hard")])
async def test_each_level_seats_its_bot(difficulty, logic):
    session, _, bot_id = await _match(difficulty)
    try:
        assert {pid: b.difficulty for pid, b in session._cats_bots.items()} == {bot_id: logic}
    finally:
        await session_manager.remove_session(session.id)


# ── The wall ceiling ────────────────────────────────────────────────────────


async def test_with_the_ceiling_at_0_a_hard_seat_plays_regulars_choice_to_the_games_end(monkeypatch, decisions):
    rollouts = []
    real_rollout = hard.rollout
    monkeypatch.setattr(hard, "rollout", lambda state, me: rollouts.append(1) or real_rollout(state, me))
    monkeypatch.setattr(hard, "SERVER_CEILING_S", 0.0)
    session, human, _ = await _match("hard", rng_seed=7)
    try:
        await _play_out(session, human, _regular_person)
        state = cats_state(session)
        assert session.is_finished and state.phase == C.OVER and state.round == C.ROUNDS + 1
        hard_calls = [(b.seat, game, answer) for b, _, _, game, answer in decisions if b.difficulty == "hard"]
        assert len(hard_calls) >= C.ROUNDS
        for seat, game, answer in hard_calls:
            assert answer == Bot(seat, "regular", bot_rng(0)).decide(game, PORT.decision(game), PORT)
        assert rollouts == []  # no world was rolled out: every search stopped before its first
    finally:
        _person_bots.pop(session.id, None)
        await session_manager.remove_session(session.id)


# ── Criterion 5: Hard's p95 decision, read on the reference machine ─────────


_person_bots: dict = {}


async def _regular_person(session, human: str) -> bool:
    """A person who plays as Regular does (so Hard's reading of it lets Hard search, the slow case)."""
    game = CatsGame(cats_state(session))
    decision = PORT.decision(game)
    if decision is None or decision.seat != "p1":
        return False
    action = _person_bots.setdefault(session.id, Bot("p1", "regular", bot_rng(0))).decide(game, decision, PORT)
    if action.kind == "play_card":
        request = PlayerActionRequest(action_type="CATS_PLAY_CARD", player_id=human, card_id=action.source)
    else:
        request = PlayerActionRequest(action_type="CATS_CHOOSE_PILE", player_id=human, pile_name=action.placement)
    ok, reason = await session.handle_action(request)
    assert ok, reason
    return True


MATCHES = 12
P95_LIMIT_MS = 50.0  # PLAN §1.4 and §1.10 criterion 5: a Cats Hard decision at p95 on the reference machine


async def test_hard_decides_within_50_ms_at_p95_on_the_reference_machine(monkeypatch):
    """Criterion 5 on the served bot. Hard against a person who plays as Regular, MATCHES seeded matches over the
    deck pairings, through the server. Each Hard decision is read in its own `Meter` part (its CPU time converted
    to the reference machine by a calibration taken right before it). The server's wall ceiling is off here: it
    would cut a decision short on a loaded machine, and this reads Hard's whole work."""
    monkeypatch.setattr(hard, "SERVER_CEILING_S", None)
    real = Bot.decide
    readings: list[float] = []

    def decide(self, game, decision, port):
        if self.difficulty != "hard":
            return real(self, game, decision, port)
        meter = Meter()
        with meter.part():
            answer = real(self, game, decision, port)
        readings.append(meter.reference_ms)
        return answer

    monkeypatch.setattr(Bot, "decide", decide)
    load = os.getloadavg()[0]
    for k in range(MATCHES):
        session, human, _ = await _match("hard", rng_seed=500 + k, decks=(DECKS[k % 6], DECKS[(k * 5 + 1) % 6]))
        try:
            await _play_out(session, human, _regular_person)
        finally:
            _person_bots.pop(session.id, None)
            await session_manager.remove_session(session.id)
    readings.sort()
    p50, p95 = statistics.median(readings), readings[int(0.95 * (len(readings) - 1))]
    print(f"\nHard on the server, {MATCHES} matches: {len(readings)} decisions, p50 {p50:.2f} ms, p95 {p95:.2f} ms "
          f"on the reference machine; load average {load:.1f} before, {os.getloadavg()[0]:.1f} after")
    assert len(readings) >= 10 * MATCHES
    assert p95 < P95_LIMIT_MS, (p50, p95, len(readings))
