"""What every game on the table owes a player, whatever its rules: run for each game that has a seat there."""
from __future__ import annotations

import random

import pytest

from src.table.game import GAME_IDS, Setup, table_game
from src.table.match import Match, agreed

GAMES = [g for g in GAME_IDS if table_game(g) is not None]


def setup(game: str, seed: int, you: int | None = None) -> Setup:
    rules = table_game(game)
    mine, theirs = rules.first_match()
    seat = rules.seat_for(mine)
    seat = seat if seat is not None else (you if you is not None else seed % 2)
    return Setup(game, (mine, theirs) if seat == 0 else (theirs, mine), seat, "regular", seed)


class _Random:
    """A stand-in bot: these tests are about the table, not about good play."""

    def __init__(self, seed: int):
        self.rng = random.Random(seed)

    def decide(self, game, decision, port):
        return self.rng.choice([a for a in port.legal(game, decision) if not a.disabled_reason])


def begin(game: str, seed: int, you: int | None = None) -> Match:
    match = Match("0" * 16, setup(game, seed, you))
    match.bots = {pid: _Random(seed) for pid in match.bots}
    return match


def enabled(match: Match) -> list:
    return [a for a in match.legal() if not a.disabled_reason]


def walk(match: Match, rng: random.Random, moves: int, each=lambda match, move: None, after=lambda match: None) -> None:
    for _ in range(moves):
        while match.foe_step():
            pass
        if match.ended is not None:
            return
        move = rng.choice(enabled(match))
        each(match, move)
        assert match.act(move.id) is None
        after(match)


@pytest.mark.parametrize("game", GAMES)
def test_a_preview_is_what_happens(game):
    """The board shown for a move is the board after it, wherever nothing hidden decides it."""
    shown, sure = {}, 0

    def look(match, move):
        shown.clear()
        shown.update(match.preview(move.id), move=move.label)
        assert shown["ok"], shown

    def compare(match):
        nonlocal sure
        if shown["sure"]:
            sure += 1
            assert match.steps[-1].board == shown["board"], f"{game}: {shown['move']} was shown as something else"

    walk(begin(game, 5), random.Random(1), 40, look, compare)
    assert sure


@pytest.mark.parametrize("game", GAMES)
def test_undo_gives_back_the_board_and_the_same_future(game):
    rng, undone = random.Random(2), 0
    match = begin(game, 7)
    for _ in range(60):
        while match.foe_step():
            pass
        if match.ended is not None:
            break
        was, move = match.board(), rng.choice(enabled(match))
        assert match.act(move.id) is None
        if match.undo_refusal is None:
            after = match.board()
            assert match.undo() is None
            assert match.board() == was
            assert match.act(move.id) is None
            assert match.board() == after
            undone += 1
    if game != "cats":  # every card in Cats is answered or followed by a draw
        assert undone, f"{game}: nothing could be taken back in a whole match"


@pytest.mark.parametrize("game", GAMES)
def test_a_match_is_its_setup_and_its_moves(game):
    match = begin(game, 11)
    walk(match, random.Random(3), 40)
    again = Match.replay(match.id, match.setup, match.moves)
    assert again.board() == match.board()
    assert again.moves == match.moves


@pytest.mark.parametrize("game", GAMES)
def test_steps_only_grow_and_each_has_a_board(game):
    match = begin(game, 13)
    walk(match, random.Random(4), 25)
    assert [s.n for s in match.steps] == list(range(len(match.steps)))
    assert all(s.board for s in match.steps)


def test_a_broken_card_is_told_taken_back_and_not_offered_again(monkeypatch):
    match = begin("hearthstone", 17)
    rng = random.Random(0)
    while True:
        while match.foe_step():
            pass
        if len(enabled(match)) > 2:
            break
        match.act(rng.choice(enabled(match)).id)
    move, was = enabled(match)[0], match.board()
    real = match.rules.port.apply
    monkeypatch.setattr(match.rules.port, "apply",
                        lambda game, a: 1 / 0 if a.id == move.id else real(game, a))
    assert "broke" in match.act(move.id)
    assert match.board() == was and match.steps[-1].kind == "fault" and match.faults
    assert next(a for a in match.legal() if a.id == move.id).disabled_reason
    other = next(a for a in enabled(match) if a.id != move.id)
    assert match.act(other.id) is None


def test_a_match_with_nothing_left_that_works_ends_and_nobody_lost(monkeypatch):
    match = begin("cats", 17)
    while match.foe_step():
        pass
    monkeypatch.setattr(match.rules.port, "apply", lambda game, a: 1 / 0)
    while match.ended is None:
        match.act(enabled(match)[0].id)
    assert match.ended.winner is None and match.steps[-1].kind == "over"


def test_agreed_keeps_what_every_deal_shares():
    assert agreed([{"a": 1, "b": [1, 2]}, {"a": 1, "b": [1, 3]}]) == {"a": 1, "b": [1, {"unsure": True}]}


@pytest.mark.parametrize("game", [g for g in GAMES if g != "cats"])  # its Hard is quick, and has a ceiling of its own
def test_the_opponent_is_on_the_clock(game):
    """A person is waiting: the search bots sat at the table for a day without the clock that holds them to a second
    or three, because it was handed to a wrapper that had no use for it."""
    match = Match("0" * 16, Setup(game, setup(game, 3).decks, setup(game, 3).you, "hard", 3))
    for bot in match.bots.values():
        assert (getattr(bot, "clock", None) or getattr(getattr(bot, "planner", None), "clock", None)) is not None
