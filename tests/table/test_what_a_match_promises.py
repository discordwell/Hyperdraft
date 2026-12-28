"""What every game on the table owes a player, whatever its rules. Each test names the bug or the promise it stands for (December 2026)."""
from __future__ import annotations

import os
import random
import re
import subprocess
import sys
from dataclasses import replace
from pathlib import Path
from types import SimpleNamespace
from typing import Any, Iterator

import pytest

from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.port import Action
from src.table import patience
from src.table.game import Setup, table_game
from src.table.match import MAYBE, UNSURE, Match, agreed
from src.table.patience import Patience
from tests.table.matches import GAMES, _Random, begin, enabled, setup, theirs, walk


# The promise of BRIEF.md: you see what a move will do, and take it back until something hidden is shown.
# 22: a page asked for its moves while another's move arrived; the match then offered wrong moves and could not be loaded again.
@pytest.mark.parametrize("game", GAMES)
def test_a_move_is_what_was_foretold_and_can_be_taken_back(game):
    match, rng, sure, undone, looked = begin(game, 5), random.Random(1), 0, 0, []
    for _ in range(25):
        theirs(match)
        if match.ended is not None:
            break
        now, was, move = match.now, match.board(), rng.choice(enabled(match))
        looked.append((now, [replace(a) for a in now.moves], was))
        shown = match.preview(move.id)
        assert shown["ok"], shown
        assert match.act(move.id) is None
        after = match.steps[-1].board
        if shown["sure"]:
            sure += 1
            assert after == shown["board"], f"{move.label} was shown as something else"
        elif repr(UNSURE) in repr(shown["board"]):
            assert match.undo_refusal, f"{move.label} showed something hidden, and can be taken back"
        if match.undo_refusal is None:
            undone += 1
            assert match.undo() is None and match.board() == was
            assert match.act(move.id) is None and match.steps[-1].board == after, f"{move.label} came out otherwise the second time"
    assert sure and undone
    for now, moves, board in looked:  # what somebody looks at stays as it was while moves are made
        port = match._port(now.mover)
        assert list(now.moves) == moves and match.board(now.game) == board
        assert [a.id for a in port.legal(now.game, port.decision(now.game))] == [a.id for a in moves]


# 28: a new field of `Deck` came to stand before the picture, and in ten games every deck lost its picture and said its file's name to whoever played against it.
@pytest.mark.parametrize("game", GAMES)
def test_every_deck_says_in_a_sentence_what_it_does_to_either_side(game):
    assert [deck.id for deck in table_game(game).decks() if not all(" " in said for said in (deck.line, deck.across or deck.line))] == []


# 22: in Cats one cat's offer was refused whenever it was taken. The person's list, the log of the other side's turn and an AI that sees no
# board read a move by its words: no two at once under one name, no id for a name, and what touches a thing points at it.
@pytest.mark.parametrize("game", GAMES)
def test_every_move_offered_can_be_made_and_says_what_it_is(game):
    match, rng = begin(game, 41), random.Random(41)
    for _ in range(45):
        if match.ended is not None:
            break
        moves, port = enabled(match, match.mover), match._port(match.mover)
        for move in rng.sample(moves, min(3, len(moves))):
            result = port.apply(fork(match.game), move)
            assert result.ok, f"{move.label}: {result.reason}"
        if match.mover == match.you:  # nobody reads our bot's own list
            can_be_told_apart(moves, match.board()["cards"])
        match.act(rng.choice(moves).id, match.mover)


def can_be_told_apart(moves: list[Action], cards: dict[str, Any]) -> None:
    touches = lambda a: bool(a.source or a.targets or a.placement)
    named = lambda i: (cards.get(i) or {}).get("name", "a card of the deck") if isinstance(i, str) else i  # two copies of a card are one to a reader
    told: dict[str, list] = {}
    for a in moves:
        does = [a.kind, a.placement, a.x, *a.modes, *map(named, [a.source, *a.targets])]
        assert told.setdefault(a.label, does) == does, f"one name for two moves: {a.label}: {told[a.label]}, {does}"
        assert any(c.isalpha() for c in a.label) and not re.search(r"\bc[0-9a-f]{7}\b", a.label), a
        assert touches(a) or len([b for b in moves if b.kind == a.kind and not touches(b)]) < 5, f"touches nothing: {a}"


# The same setup and the same moves are the same match, in any process and under any hash seed: that is how a match is kept.
def test_every_game_plays_the_same_match_again_in_another_process(tmp_path):
    def run(hash_seed: str, *args: str) -> str:
        done = subprocess.run([sys.executable, "-m", "tests.table.another_process", *args], cwd=Path(__file__).resolve().parents[2], text=True,
                              capture_output=True, timeout=600, env={**os.environ, "PYTHONHASHSEED": hash_seed})
        assert done.returncode == 0, done.stderr[-3000:]
        return done.stdout.strip()
    kept = str(tmp_path / "played.json")
    run("1", "play", kept, "--moves", "20")
    assert run("2", "again", kept) == ""


def lying(board: dict[str, Any]) -> list[tuple[str, str, str]]:
    """Every card of ``board`` by its place, its id and its name, in order."""
    cards = board["cards"]

    def under(value: Any, at: str) -> Iterator[tuple[str, str, str]]:
        if isinstance(value, str) and value in cards:
            yield at, value, cards[value].get("name", "")
        elif isinstance(value, list):
            for v in value:
                yield from under(v, at)
        elif isinstance(value, dict):
            for key, v in value.items():
                yield from under(v, f"{at}.{key}" if at else key)
    return [one for key, value in board.items() if key != "cards" for one in under(value, key)]


# Nothing hidden is shown (24): in every deal of what is hidden from a side its board is the same to the last word, and the cards lie as they do in the match.
@pytest.mark.parametrize("game", GAMES)
def test_a_board_is_the_same_in_every_deal_of_what_is_hidden(game):
    match, rng, seen = begin(game, 3), random.Random(3), 0
    for _ in range(5):
        walk(match, rng, 5)
        if match.ended is not None:
            break
        mine, one, other = match.board(), *(match.board(match._deal_again(match.now, match.you, deal)[0]) for deal in range(2))
        seen += len(lying(mine))
        assert one == other and lying(one) == lying(mine)
    assert seen > 10


# Every wiki says that the computer does not see what is hidden from it (24): its first choices, each made with their hand and both decks dealt anew.
@pytest.mark.parametrize("game", GAMES)
def test_the_computer_plays_the_same_whatever_lies_hidden(game):
    rules, asked = table_game(game), setup(game, 5)
    dealt, port, choices, differ = rules.deal(replace(asked, you=None)), rules.port, 0, 0
    for _ in range(60):
        d = port.decision(dealt.game)
        if d is None or choices == 4:
            break
        if len(port.legal(dealt.game, d)) > 1:
            worlds = [fork_for_seat(dealt.game, d.seat, port, random.Random(k)) for k in range(3)]
            deck, other = asked.decks[dealt.seats.index(d.seat)], next(s for s in dealt.seats if s != d.seat)
            assert len({rules.bot(d.seat, deck, "regular", 7).decide(w, port.decision(w), port).id for w in worlds}) == 1
            differ += len({repr(port.view(w, other)) for w in worlds}) > 1
            choices += 1
        port.apply(dealt.game, dealt.bots[d.seat].decide(dealt.game, d, port))
    assert choices and differ, "nothing was hidden, so nothing was shown"


class _Tripped(Exception):
    pass


@pytest.fixture
def cards_code():
    """Sees every function of a card start: ``met`` holds those that did, the one in ``broken`` trips."""
    seen = SimpleNamespace(met=set(), broken=None)
    watch, tool = sys.monitoring, 4

    def starts(code, offset):
        if "/src/cards/" not in code.co_filename or code.co_name.startswith("<"):
            return watch.DISABLE
        seen.met.add(code)
        if code is seen.broken:
            raise _Tripped(code.co_qualname)

    watch.use_tool_id(tool, "cards_code")
    watch.register_callback(tool, watch.events.PY_START, starts)
    watch.set_events(tool, watch.events.PY_START)
    watch.restart_events()
    yield seen
    watch.set_events(tool, 0)
    watch.free_tool_id(tool)


# 22: outside Magic such a card was not skipped: listing the moves tries them on a copy, the card tripped there, and the page of the match
# answered with an error from then on.
@pytest.mark.parametrize("game", GAMES)
def test_a_card_whose_code_trips_is_skipped_and_the_match_goes_on(game, cards_code, monkeypatch):
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")

    def play(broken) -> Match:
        match = begin(game, 1)
        cards_code.met.clear()
        cards_code.broken = broken
        walk(match, random.Random(1), 12, lambda match, move: match.preview(move.id))
        cards_code.broken = None
        return match

    play(None)
    ran, told = sorted(cards_code.met, key=lambda c: (c.co_filename, c.co_firstlineno)), 0
    for broken in random.Random(4).sample(ran, min(2, len(ran))):
        match = play(broken)
        assert not match.broke and not [s.label for s in match.steps if "taken back" in s.label], broken.co_qualname
        told += any(s.kind == "fault" for s in match.steps)
    assert told, "no broken card was told"


# Nobody stands still: a move that breaks is told, taken back and not offered again; where none is left that works, the match ends and nobody lost.
def test_a_broken_move_is_told_taken_back_and_not_offered_again(monkeypatch):
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    match, hand = begin("cats", 17), table_game("cats").hand
    theirs(match)
    (move, other, *_), was, real = enabled(match), match.board(), hand.apply
    broken = {move.id}
    monkeypatch.setattr(hand, "apply", lambda game, a: 1 / 0 if a.id in broken else real(game, a))
    assert "broke" in match.act(move.id)
    assert match.board() == was and match.steps[-1].kind == "fault" and next(a for a in match.legal() if a.id == move.id).disabled_reason
    assert match.act(other.id) is None
    theirs(match)
    monkeypatch.setattr(hand, "apply", lambda game, a: 1 / 0)
    while match.ended is None:
        match.act(enabled(match)[0].id)
    assert match.ended.winner is None and match.broke and match.steps[-1].kind == "over"


# 23: Nine Fires' board broke once somebody had won, so the killing blow was refused and the match went on.
def test_a_drawing_that_breaks_at_the_end_does_not_take_the_win_back(monkeypatch):
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    match, rng = begin("cats", 3), random.Random(3)
    rules, real = match.rules, match.rules.board
    monkeypatch.setattr(rules, "board", lambda game, who: 1 / 0 if rules.port.outcome(game) is not None else real(game, who))
    walk(match, rng, 500)
    assert match.ended.winner and not match.broke and match.steps[-1].kind == "over" and match.steps[-1].board
    assert not [s.label for s in match.steps if "taken back" in s.label]


# 22: it was made and could not be found again, so the match was lost at the next restart.
def test_a_bots_move_that_is_not_on_the_list_is_not_made(monkeypatch):
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    match = begin("cats", 23, 0)
    lost = SimpleNamespace(decide=lambda game, decision, port: Action("no such move", "No such move", "main"))
    match.bots = dict.fromkeys(match.bots, lost)
    walk(match, random.Random(7), 3)
    assert match.faults, "the bot was never asked"
    assert Match.replay(match.id, match.setup, match.log).board() == match.board()


# 24: every card of the hand had a question mark on it while an Ability was held that may bring one more.
def test_only_what_the_deals_disagree_about_is_unsure():
    fewer, more = ({"hand": hand, "life": 20, "words": words, "cards": {"a": {}, "b": {}, "c": {}}} for hand, words in ((["a", "b"], "x"), (["a", "b", "c"], "y")))
    assert agreed([fewer, more]) == {"hand": ["a", "b", MAYBE], "life": 20, "words": UNSURE, "cards": fewer["cards"]}


# 28, Yu-Gi-Oh!: Thestalos takes a random card of three, and the one that no deal had happened to pick had no question mark.
def test_where_chance_picks_a_card_none_is_shown_to_stay():
    was = {"hand": ["a", "b", "c"], "row": ["d", None], "cards": dict.fromkeys("abcd", {})}
    deals = [{**was, "hand": hand} for hand in (["a", "b"], ["a", "c"], ["a", "b"])]
    assert agreed(deals, was=was) == {**was, "hand": [UNSURE, UNSURE]}
    assert agreed([{**was, "hand": hand} for hand in (["a", "b"], ["a", "b", "c"])], was=was)["hand"] == ["a", "b", MAYBE]


# 22: the search bots sat at the table for a day without the clock that holds them to a second or three.
@pytest.mark.parametrize("game", GAMES)
def test_the_opponent_is_on_the_clock(game):
    match = Match("0" * 16, replace(setup(game, 3), level="hard"))
    assert all(bot.clock is match.patience for bot in match.bots.values())


# 22: in a watched match it ran from the deal and ever faster, so after half a minute both bots only ended their turns.
def test_the_clock_begins_again_when_the_side_changes():
    match = Match("0" * 16, Setup("cats", table_game("cats").first_match(), None, "hard", 1))
    match.bots = {seat: _Random(1) for seat in match.seats}
    for _ in range(3):
        mover = match.mover
        while match.mover == mover:
            match.foe_step()
        match.patience.since -= 1000
        late = match.patience()
        match.foe_step()
        assert match.patience() < late


# 22: and it begins when the person has moved, not while they think: after a long look at the board the opponent only ended its turns.
def test_the_opponents_clock_does_not_run_while_the_person_thinks():
    match = begin("cats", 1)
    theirs(match)
    match.patience.since -= 1000
    late = match.patience()
    assert match.act(enabled(match)[0].id) is None and match.patience() < late


# 22: a Hard opponent's turn of many small moves lasted up to 15 seconds.
def test_the_moves_of_a_long_turn_do_not_each_take_their_whole_time(monkeypatch):
    now = [0.0]
    monkeypatch.setattr(patience, "time", SimpleNamespace(monotonic=lambda: now[0]))
    clock = Patience("hard")

    def turn(moves: int) -> float:
        began = now[0]
        clock.begin()
        for _ in range(moves):
            stop = clock() + clock.seconds / 2
            while clock() < stop:
                now[0] += clock.seconds / 1000
        return now[0] - began
    assert turn(20) < 8 * turn(1)
