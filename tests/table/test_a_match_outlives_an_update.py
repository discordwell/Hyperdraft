"""A match and the board somebody left are there again after a restart, a full disk and an update that changed the rules (``src/table/store.py``,
``keep.py``). The owner: a match survives a deploy, and nothing that somebody played is ever deleted. Each test names its bug or promise (December 2026)."""
from __future__ import annotations

import gc
import importlib
import inspect
import json
import os
import random
import threading
import time
import types
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from pathlib import Path

import pytest

from src.table import keep, store
from src.table.game import table_game
from src.table.match import UPDATED, Match, Stale
from tests.table.matches import GAMES, begin, enabled, seat_two, theirs, walk

KEPT = [g for g in GAMES if table_game(g).printed() is not None]
DAY = 24 * 3600
NO_ROOM = 1 << 62


def refused(*_a, **_k):
    raise Stale("the rules have changed")


@pytest.fixture
def other_rules(monkeypatch):
    """The moves lead nowhere any more, as after most changes to a deck or a number."""
    monkeypatch.setattr(Match, "replay", refused)


def seen(match: Match) -> dict:
    return json.loads(json.dumps({who: [(s.n, s.label, s.board, s.beats) for s in steps] for who, steps in match.seen.items()}))


def labels(match: Match) -> list[str]:
    return [s.label for s in match.steps]


def files(folder: Path) -> dict[str, int]:
    return {p.name: p.stat().st_size for p in sorted(folder.iterdir())}


# 22: the page and a guest ask for the steps after the last one they have; a match that came back shorter left both waiting for ever, and one
# nobody had moved in yet answered 500.
@pytest.mark.parametrize("game", GAMES)
def test_a_restart_gives_every_step_again_the_taken_back_ones_too(game, tmp_path):
    match, rng = seat_two(game, 24), random.Random(8)
    store.save(match, tmp_path, {"code": "BCDF-2345", "name": "A", "notes": "n"})
    assert store.load(match.id, tmp_path)[0].seen == match.seen
    for _ in range(25):
        if match.ended is not None:
            break
        me = match.mover
        match.act(rng.choice(enabled(match, me)).id, me)
        if match.undo_refusal is None and rng.random() < 0.5:
            match.undo(me)
    store.save(match, tmp_path, {"code": "BCDF-2345", "name": "A", "notes": "n"})
    again, guest = store.load(store.sits_at("BCDF-2345", tmp_path)["match"], tmp_path)
    assert guest["notes"] == "n" and again.seen == match.seen and again.undo_refusal == match.undo_refusal


# The promise: the board that was left, the same moves, and what came before can no longer be taken back.
@pytest.mark.parametrize("game", KEPT)
def test_a_match_goes_on_under_other_rules_from_the_board_that_was_left(game, tmp_path, other_rules):
    match, rng = begin(game, 30), random.Random(0)
    for _ in range(5):
        walk(match, rng, 5)
        store.save(match, tmp_path)
        again, _ = store.load(match.id, tmp_path)
        assert seen(again) == seen(match) and again.ended == match.ended
        assert [(a.id, a.label, a.disabled_reason) for a in again.now.moves] == [(a.id, a.label, a.disabled_reason) for a in match.now.moves]
        if match.ended is not None:
            break
        assert again.undo() == UPDATED
        again.bots = match.bots
        match = again


# Somebody whose cards have changed is told so; whose match is over is not.
@pytest.mark.parametrize("over", [False, True])
def test_cards_with_new_words_are_told_unless_the_match_is_over(over, tmp_path, other_rules, monkeypatch):
    match = begin("hearthstone", 5)
    if over:
        match.concede()
    store.save(match, tmp_path)
    for card in table_game("hearthstone").printed().values():
        monkeypatch.setattr(card, "text", f"{card.text} And more.")
    assert labels(store.load(match.id, tmp_path)[0]) == [*labels(match), *([] if over else [UPDATED])]


# The commonest change to a class: a field that begins by itself (an id does not) is taken out of the position, as if it had not been there.
@pytest.mark.parametrize("game", KEPT)
def test_a_field_the_rules_have_gained_begins_as_in_a_new_match(game):
    rules, match, fresh = table_game(game), begin(game, 7), begin(game, 7).game
    walk(match, random.Random(7), 8)
    text = rules.position(match.game)["position"]
    kinds, _ = json.loads(text)
    gained = []
    for n, (module, name, *fields) in enumerate(kinds):
        if "<locals>" not in name:  # else a function
            asked = inspect.signature(getattr(importlib.import_module(module), name)).parameters
            gained += [(n, name, f, 2 + i) for i, f in enumerate(fields) if f != "id" and (f not in asked or asked[f].default is not inspect.Parameter.empty)]
    for n, name, field, at in random.Random(7).sample(gained, min(30, len(gained))):
        old_kinds, old_body = json.loads(text)
        old_kinds[n].remove(field)
        pruned = _without(old_body, n, at)
        if pruned is not None:  # else what it held is spoken of elsewhere: no real old position is like this
            assert keep.read(json.dumps([old_kinds, pruned]), rules._shared, fresh) is not None, f"{name}.{field}"


def _without(body, kind: int, at: int):
    """The position with one field taken out of each object of this kind; None where that would unhinge what points at it."""
    dropped = []

    def look(w):
        if type(w) is not list:
            return w
        if w[:2] in (["o", kind], ["b", kind]):
            here = at + (w[0] == "b")  # what it holds stands before its fields
            dropped.append(w[here])
            w = w[:here] + w[here + 1:]
        return [look(x) for x in w]

    def numbered(w) -> bool:
        return type(w) is list and w != [] and (w[0] not in "tfpeg" or any(map(numbered, w[1:])))

    out = look(body)
    return None if any(map(numbered, dropped)) else out


# 22: a card that is no more, in a hand the person does not see, ended nothing, and the match broke at the other side's turn.
@pytest.mark.parametrize("side", (0, 1))
def test_a_card_that_is_gone_ends_the_match_and_shows_no_other_board(side, tmp_path, other_rules, monkeypatch):
    match, rules = begin("hearthstone", 3), table_game("hearthstone")
    walk(match, random.Random(3), 6)
    store.save(match, tmp_path)
    cards = {key: card for key, card in rules.printed().items() if key != match.game.core.sides[side].hand[0].key}
    monkeypatch.setattr(rules, "printed", lambda: cards)
    monkeypatch.setitem(rules.__dict__, "_shared", keep.Printed(cards))
    with pytest.raises(Stale):
        store.load(match.id, tmp_path)


# A file that somebody has tampered with starts nothing.
def test_no_name_in_a_position_leads_out_of_our_own_code():
    shared = table_game("cats")._shared
    a_cat = next(iter(shared.cards))
    for kinds, body in (
            ([], ["g", "os", "system"]), ([], ["g", "src.table.store.os", "system"]), ([], ["g", "src.table.store", "os.system"]), ([], ["i", "os"]),
            ([["subprocess", "Popen", "args"]], ["o", 0, "true"]), ([["subprocess", "run.<locals>.x", 0, []]], ["c", 0, []]),
            ([["src.table.store", "Path"]], ["k", 0]), ([], ["p", a_cat, "__init__", "__globals__", ["faults"]])):
        with pytest.raises(keep.Unfit):
            keep.read(json.dumps([kinds, body]), shared, None)


# The server ended while a move was being written: its steps are there and the match does not count them; nor do they stop it when the rules have
# changed as well, and its steps are all there is.
@pytest.mark.parametrize("rules", ["the same", "other"])
def test_a_step_that_was_only_half_written_is_not_missed(rules, tmp_path, monkeypatch):
    match, rng = begin("finance", 5), random.Random(5)
    walk(match, rng, 4)
    store.save(match, tmp_path)
    was = seen(match)
    with (tmp_path / f"{match.id}.steps").open("a") as file:
        file.write('["p1",{"n":99')
    if rules == "other":
        monkeypatch.setattr(Match, "replay", refused)
    again, _ = store.load(match.id, tmp_path)
    assert seen(again) == was
    again.bots = match.bots
    walk(again, rng, 2)
    store.save(again, tmp_path)
    assert seen(store.load(match.id, tmp_path)[0]) == seen(again)


# 24: the site had no room for positions and ran the rules in another form than before: seven games refused every match that was open, though
# not a card lay elsewhere. (22: under other cards the moves of Depths led to another board, without a word.)
@pytest.mark.parametrize("game", GAMES)
def test_a_match_without_its_position_goes_on_only_where_its_cards_lie_as_they_lay(game, tmp_path, monkeypatch):
    match = begin(game, 12)
    walk(match, random.Random(4), 8)
    monkeypatch.setattr(store, "FREE_LEAST", NO_ROOM)
    store.save(match, tmp_path)
    path = tmp_path / f"{match.id}.json"
    record = json.loads(path.read_text())
    path.write_text(json.dumps({**record, "mark": "of other rules"}))
    told = [*labels(match), *([] if match.ended else [UPDATED])]
    kept, _ = store.load(match.id, tmp_path)
    assert labels(kept) == told and kept.board() == match.board()
    store.save(kept, tmp_path)
    assert labels(store.load(match.id, tmp_path)[0]) == told, "a page that is open has counted its steps"
    real = Match.replay
    monkeypatch.setattr(Match, "replay", lambda match_id, setup, _log: real(match_id, replace(setup, seed=setup.seed + 1), []))
    with pytest.raises(Stale):
        store.load(match.id, tmp_path)


# 24: a trap that lay open at the end was a card that lies elsewhere, and the match was refused after the next update.
# ``before``: it was kept when its game turned nothing over yet.
@pytest.mark.parametrize("position", [True, False])
@pytest.mark.parametrize("before", [True, False])
def test_a_match_that_is_over_is_the_same_whether_its_hidden_cards_were_turned_over_or_not(before, position, tmp_path, monkeypatch):
    rules = type(table_game("hearthstone"))

    def opened(self, game, seat):
        board = self.board(game, seat)
        return {**board, "opened": sorted(board["cards"])[:2]}
    if not before:
        monkeypatch.setattr(rules, "at_end", opened)
    if not position:
        monkeypatch.setattr(store, "FREE_LEAST", NO_ROOM)
    match = begin("hearthstone", 12)
    walk(match, random.Random(4), 8)
    match.concede()
    store.save(match, tmp_path)
    monkeypatch.setattr(rules, "at_end", opened)
    if position:
        monkeypatch.setattr(Match, "replay", refused)
    else:
        path = tmp_path / f"{match.id}.json"
        path.write_text(json.dumps({**json.loads(path.read_text()), "mark": "of other rules"}))
    kept, _ = store.load(match.id, tmp_path)
    assert kept.ended == match.ended and len(kept.steps) >= len(match.steps)


# 24: a compiled class has its fields in another order than the same class in plain Python, so every open match of seven games was refused.
@pytest.mark.parametrize("game", KEPT)
def test_a_position_reads_the_same_however_a_class_orders_its_fields(game):
    rules, match = table_game(game), begin(game, 7)
    walk(match, random.Random(7), 8)
    text, turned, todo = rules.position(match.game)["position"], set(), [match.game]
    while todo:
        thing = todo.pop()
        own = getattr(thing, "__dict__", None)
        if id(thing) in turned or isinstance(thing, (type, types.ModuleType, types.FunctionType)):
            continue
        turned.add(id(thing))
        if type(own) is dict and type(thing).__module__.startswith(keep.OURS):
            fields = list(own.items())
            own.clear()
            own.update(reversed(fields))
        todo += gc.get_referents(thing)
    assert rules.position(match.game)["position"] == text


# ── what goes when there is no room ──────────────────────────────────────────
def two(folder: Path) -> tuple[Match, Match]:
    """A match that is over and one that is not, on the disk."""
    over, on = begin("cats", 8), begin("cats", 9)
    over.id, on.id = "1" * 16, "2" * 16
    walk(on, random.Random(9), 6)
    over.concede()
    for match in (over, on):
        store.save(match, folder)
    return over, on


def left_alone(folder: Path, *days: float) -> list[Match]:
    """Matches on the disk that nobody has moved in for so long, and a draft."""
    matches = [begin("cats", seed) for seed in range(len(days))]
    for n, (match, alone) in enumerate(zip(matches, days)):
        match.id = str(n) * 16
        store.save(match, folder)
        os.utime(folder / f"{match.id}.json", (time.time() - alone * DAY,) * 2)
    (folder / "runs").mkdir()
    (folder / "runs" / "a.json").write_text("x" * 5000)
    return matches


def with_position(matches: list[Match], folder: Path) -> list[bool]:
    return [f"{match.id}.steps" in files(folder) for match in matches]


# The owner's rule (22): nothing somebody played is ever deleted. Of a match that is over or left alone the setup and the moves stay, and it
# opens by them; and one file that is cut off keeps the others from nothing (the first person of each hour was answered with a 500).
def test_what_somebody_played_is_never_deleted(tmp_path):
    over, on = both = two(tmp_path)
    for name, text in (("0" * 16, ""), ("3" * 16, '{"id":"33'), ("4" * 16, "[]")):
        (tmp_path / f"{name}.json").write_text(text)
        (tmp_path / f"{name}.steps").write_text("")
    store.sweep(folder=tmp_path)
    assert with_position(both, tmp_path) == [True, True]
    store.sweep(time.time() + 2 * DAY, tmp_path)
    assert with_position(both, tmp_path) == [False, True]
    store.sweep(time.time() + 30 * DAY, tmp_path)
    assert with_position(both, tmp_path) == [False, False]
    for match in both:
        again, _ = store.load(match.id, tmp_path)
        assert seen(again) == seen(match) and again.ended == match.ended and again.undo_refusal == match.undo_refusal
    store.save(on, tmp_path)  # a page was open at it all the while
    assert seen(store.load(on.id, tmp_path)[0]) == seen(on)


# Without room only a match that has a position keeps one, and a full disk costs a match its position and no move.
def test_no_room_costs_a_match_its_position_and_no_move(tmp_path, monkeypatch):
    _, on = two(tmp_path)
    new, rng, write = begin("cats", 5), random.Random(1), Path.write_text
    new.id = "3" * 16

    def play_and_load() -> list[bool]:
        for match in (on, new):
            walk(match, rng, 2)
            store.save(match, tmp_path)
            again, _ = store.load(match.id, tmp_path)
            assert seen(again) == seen(match) and again.undo_refusal == match.undo_refusal
        return with_position([on, new], tmp_path)

    def full(path, text, *a, **k):
        if len(text) > 1500:
            raise OSError(28, "No space left on device")
        return write(path, text, *a, **k)
    with monkeypatch.context() as now:
        now.setattr(store, "FREE_LEAST", NO_ROOM)
        assert play_and_load() == [True, False]
    assert play_and_load() == [True, True]
    with monkeypatch.context() as now:
        now.setattr(Path, "write_text", full)
        assert play_and_load() == [False, False]


# 22: one address could fill the room in two days, and then no match had a position any more.
def test_where_positions_are_too_many_the_longest_alone_go_first_and_no_draft_counts(tmp_path, monkeypatch):
    matches = left_alone(tmp_path, 0.2, 0.3, 0, 0.1)
    monkeypatch.setattr(store, "SLACK", 1.0)
    taken = sum(size for name, size in files(tmp_path).items() if name != "runs")
    for most, dropped, stand in ((taken, 0, [True] * 4), (taken - 1, 1, [True, False, True, True]), (0, 3, [False] * 4)):
        monkeypatch.setattr(store, "HELD_MOST", most)
        assert store.sweep(folder=tmp_path) == dropped and with_position(matches, tmp_path) == stand
    assert (tmp_path / "runs" / "a.json").is_file()


# 22: a deploy builds on the same disk, and just then the rules change: every position went.
def test_a_disk_that_something_else_fills_costs_no_match_in_play_its_position(tmp_path, monkeypatch):
    matches = left_alone(tmp_path, 3, 0.5, 2, 0)
    size = [sum(n for name, n in files(tmp_path).items() if name.startswith(match.id)) for match in matches]
    monkeypatch.setattr(store, "SLACK", 1.0)

    def missing(room: int) -> list[bool]:
        monkeypatch.setattr(store, "_free", lambda _folder: store.FREE_LEAST - room)
        store.sweep(folder=tmp_path)
        return with_position(matches, tmp_path)
    assert missing(size[0] + size[2] + 1) == [True] * 4, "all that may go would not be enough"
    assert missing(size[0]) == [False, True, True, True]
    assert missing(size[2]) == [False, True, False, True]
    assert missing(1) == [False, True, False, True]


# 22: a match saved while the disk did not answer put its own name into the file, and the AI never came back to its draft; on a full disk the
# file stayed behind empty, and the code never worked again.
def test_a_code_keeps_its_seat_when_the_disk_does_not_answer(tmp_path, monkeypatch):
    match, code, write = begin("cats", 1), "ABCD-1234", Path.write_text

    def full(path, text, *a, **k):
        write(path, text[:20] if path.stem == code else text, *a, **k)
        if path.stem == code:
            raise OSError(28, "No space left on device")

    def broken(*_a, **_k):
        raise OSError(24, "Too many open files")
    with monkeypatch.context() as now, pytest.raises(OSError):
        now.setattr(Path, "write_text", full)
        store.save(match, tmp_path, {"code": code})
    assert store.sits_at(code, tmp_path) == {}
    store.sit(code, tmp_path, draft="2" * 16)
    with monkeypatch.context() as now, pytest.raises(OSError):
        now.setattr(Path, "read_text", broken)
        store.save(match, tmp_path, {"code": code})
    assert store.sits_at(code, tmp_path) == {"draft": "2" * 16}


# 22: a guest's move and the end of the bot's turn save the same match: one took the other's file away, and the guest's call broke.
def test_a_match_saved_by_two_at_once_is_saved(tmp_path):
    match = seat_two("hearthstone", 3)
    with ThreadPoolExecutor(8) as pool:
        for done in [pool.submit(store.save, match, tmp_path, {"code": "BCDF-2345"}) for _ in range(150)]:
            done.result()
    assert store.load(store.sits_at("BCDF-2345", tmp_path)["match"], tmp_path) is not None


# 22: and of the two the later one stays, however long the first takes: else a move that was made is gone after a restart.
def test_of_two_saves_at_once_the_later_one_stays(tmp_path, monkeypatch):
    match = seat_two("hearthstone", 3)
    store.save(match, tmp_path)
    written, second = match.written, threading.Thread(target=store.save, args=(match, tmp_path))

    def slow():
        first = written()
        monkeypatch.setattr(match, "written", written)
        assert match.act(enabled(match, match.mover)[0].id, match.mover) is None
        second.start()
        second.join(0.2)
        return first
    monkeypatch.setattr(match, "written", slow)
    store.save(match, tmp_path)
    second.join(20)
    assert store.load(match.id, tmp_path)[0].seen == match.seen


# Nobody waits for the sweep.
def test_the_sweep_goes_on_beside_what_people_do(monkeypatch):
    goes_on, swept = threading.Event(), threading.Event()
    monkeypatch.setattr(store, "sweep", lambda *_: goes_on.wait(20) and swept.set())
    monkeypatch.setattr(store, "_swept", float("-inf"))
    store.sweep_now_and_then()
    assert not swept.is_set()
    goes_on.set()
    assert swept.wait(20)
