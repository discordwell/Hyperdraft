"""What every game on the table owes a player, whatever its rules: run for each game that has a seat there."""
from __future__ import annotations

import random
import re

import pytest

from src.ai.core.fork import fork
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
    nothing = match.undo_refusal
    while match.foe_step():
        pass
    assert match.undo_refusal == nothing, "you have not moved yet: there is nothing to say about it"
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
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    match = begin("hearthstone", 17)
    rng = random.Random(0)
    while True:
        while match.foe_step():
            pass
        if len(enabled(match)) > 2:
            break
        match.act(rng.choice(enabled(match)).id)
    move, was = enabled(match)[0], match.board()
    hand = match.rules.hand  # the way a person's own moves are made, which need not be the bots'
    real = hand.apply
    monkeypatch.setattr(hand, "apply", lambda game, a: 1 / 0 if a.id == move.id else real(game, a))
    assert "broke" in match.act(move.id)
    assert match.board() == was and match.steps[-1].kind == "fault" and match.faults
    assert next(a for a in match.legal() if a.id == move.id).disabled_reason
    other = next(a for a in enabled(match) if a.id != move.id)
    assert match.act(other.id) is None


def test_a_match_with_nothing_left_that_works_ends_and_nobody_lost(monkeypatch):
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    match = begin("cats", 17)
    while match.foe_step():
        pass
    monkeypatch.setattr(match.rules.port, "apply", lambda game, a: 1 / 0)
    while match.ended is None:
        match.act(enabled(match)[0].id)
    assert match.ended.winner is None and match.broke and match.steps[-1].kind == "over"


def test_agreed_keeps_what_every_deal_shares():
    assert agreed([{"a": 1, "b": [1, 2]}, {"a": 1, "b": [1, 3]}]) == {"a": 1, "b": [1, {"unsure": True}]}


@pytest.mark.parametrize("game", GAMES)
def test_the_opponent_is_on_the_clock(game):
    """A person is waiting: the search bots sat at the table for a day without the clock that holds them to a second
    or three, because it was handed to a wrapper that had no use for it."""
    match = Match("0" * 16, Setup(game, setup(game, 3).decks, setup(game, 3).you, "hard", 3))
    for bot in match.bots.values():
        assert (getattr(bot, "clock", None) or getattr(getattr(bot, "planner", None), "clock", None)) is not None


@pytest.mark.parametrize("game", GAMES)
@pytest.mark.parametrize("seed", [41, 42, 43])
def test_every_move_offered_can_be_made(game, seed):
    """In Cats one cat's offer was refused whenever it was taken."""
    match, rng = begin(game, seed), random.Random(seed)
    for _ in range(80):
        if match.ended is not None:
            break
        moves = [a for a in match.legal(match.mover) if not a.disabled_reason]
        port = match._port(match.mover)
        for move in rng.sample(moves, min(4, len(moves))):
            result = port.apply(fork(match.game), move)
            assert result.ok, f"{game}: {move.label}: {result.reason}"
        match.act(rng.choice(moves).id, match.mover)


@pytest.mark.parametrize("game", GAMES)
@pytest.mark.parametrize("seed", [31, 32])
def test_every_move_says_what_it_is(game, seed):
    """The person's list, the log of the other side's turn and an AI that sees no board read a move by its words, and
    the board points at what it touches: no two moves at once under one name, no id for a name, no thing that is not
    there."""
    match, rng = begin(game, seed), random.Random(seed)
    for _ in range(120):
        if match.ended is not None:
            break
        moves = [a for a in match.legal(match.mover) if not a.disabled_reason]
        if match.mover != match.you:  # our bot's own list: nobody reads it
            match.act(rng.choice(moves).id, match.mover)
            continue
        cards = match.board(seat=match.mover)["cards"]

        def same(ids) -> list:  # two copies of one card are one thing to a reader
            return [(cards.get(i) or {}).get("name", "a card of the deck") if isinstance(i, str) else i for i in ids]

        def touches(a) -> bool:
            return bool(a.source or a.targets or a.placement)

        told: dict[str, list] = {}
        for a in moves:
            does = [a.kind, a.placement, a.x, *a.modes, *same([a.source, *a.targets])]
            assert told.setdefault(a.label, does) == does, f"{game}: one name for two moves: {a.label}: {told[a.label]}, {does}"
        for a in moves:
            assert any(c.isalpha() for c in a.label), a
            assert not re.search(r"\bc[0-9a-f]{7}\b", a.label), a
            assert touches(a) or len([b for b in moves if b.kind == a.kind and not touches(b)]) < 5, f"{game}: touches nothing: {a}"
        match.act(rng.choice(match.legal(match.mover)).id, match.mover)
