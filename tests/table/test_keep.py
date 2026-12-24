"""A match goes on from its position when the rules under it have changed (``src/table/keep.py``, ``Match.stood``)."""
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
from dataclasses import replace
from pathlib import Path

import pytest

from src.table import keep, store
from src.table.game import table_game
from src.table.match import UPDATED, Match, Stale
from tests.table.test_match import GAMES, begin, enabled, walk

KEPT = [g for g in GAMES if table_game(g).printed() is not None]


@pytest.fixture
def other_rules(monkeypatch):
    """The moves lead nowhere any more, as after most changes to a deck or a number."""
    def refused(*_a, **_k):
        raise Stale("the rules have changed")
    monkeypatch.setattr(Match, "replay", refused)


def seen(match: Match) -> dict:
    return json.loads(json.dumps({who: [(s.n, s.label, s.board, s.beats) for s in steps] for who, steps in match.seen.items()}))


@pytest.mark.parametrize("seed", range(3))
@pytest.mark.parametrize("game", KEPT)
def test_a_match_goes_on_under_other_rules_from_the_board_that_was_left(game, seed, tmp_path, other_rules):
    match, rng = begin(game, 30 + seed), random.Random(seed)
    for turn in range(12):
        walk(match, rng, 3)
        store.save(match, tmp_path)
        again, _ = store.load(match.id, tmp_path)
        assert seen(again) == seen(match)
        assert [(a.id, a.label, a.disabled_reason) for a in again.now.moves] == [(a.id, a.label, a.disabled_reason) for a in match.now.moves]
        assert again.ended == match.ended
        if match.ended is not None:
            return
        assert again.undo_refusal == UPDATED and again.undo() == UPDATED
        again.bots = match.bots
        match = again
    assert len(match.steps) > 30


@pytest.mark.parametrize("over", [False, True])
def test_cards_with_new_words_are_told_unless_the_match_is_over(over, tmp_path, other_rules, monkeypatch):
    match = begin("hearthstone", 5)
    if over:
        match.concede()
    store.save(match, tmp_path)
    for card in table_game("hearthstone").printed().values():
        monkeypatch.setattr(card, "text", f"{card.text} And more.")
    again, _ = store.load(match.id, tmp_path)
    assert [s.label for s in again.steps] == [*(s.label for s in match.steps), *([] if over else [UPDATED])]
    assert again.ended == match.ended


@pytest.mark.parametrize("game", KEPT)
def test_the_same_rules_give_the_match_back_with_what_can_be_taken_back(game, tmp_path):
    match, rng, could = begin(game, 41), random.Random(5), 0
    for _ in range(25):
        walk(match, rng, 1)
        while match.foe_step():
            pass
        if match.ended is not None:
            break
        store.save(match, tmp_path)
        again, _ = store.load(match.id, tmp_path)
        assert again.undo_refusal == match.undo_refusal and seen(again) == seen(match)
        could += match.undo_refusal is None
    assert could


@pytest.mark.parametrize("game", KEPT)
def test_a_field_the_rules_have_gained_begins_as_in_a_new_match(game):
    """The commonest change to a class. Each field that begins by itself (an id does not) is taken out of the position in turn,
    as if it had not been there."""
    rules, match = table_game(game), begin(game, 7)
    walk(match, random.Random(7), 12)
    text = rules.position(match.game)["position"]
    kinds, _ = json.loads(text)
    for n, (module, name, *fields) in enumerate(kinds):
        if "<locals>" in name:  # a function
            continue
        asked = inspect.signature(getattr(importlib.import_module(module), name)).parameters
        for field in (f for f in fields if f != "id" and (f not in asked or asked[f].default is not inspect.Parameter.empty)):
            at = 2 + fields.index(field)
            old_kinds, old_body = json.loads(text)
            old_kinds[n].remove(field)
            pruned = _without(old_body, n, at)
            if pruned is None:  # what it held is spoken of elsewhere: no real old position is like this
                continue
            made = keep.read(json.dumps([old_kinds, pruned]), rules._shared, begin(game, 7).game)
            assert made is not None, f"{name}.{field}"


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


def without(monkeypatch, rules, gone: str) -> None:
    """The build in which the card ``gone`` is no more."""
    cards = {name: card for name, card in rules.printed().items() if name != gone}
    monkeypatch.setattr(rules, "printed", lambda: cards)
    monkeypatch.setitem(rules.__dict__, "_shared", keep.Printed(cards))


@pytest.mark.parametrize("told", (True, False))
@pytest.mark.parametrize("side", (0, 1))
def test_a_card_that_is_gone_ends_the_match_and_shows_no_other_board(side, told, tmp_path, other_rules, monkeypatch):
    """In the hand the person does not see it ended nothing, and the match broke at the other side's turn (2026-12-22)."""
    match = begin("hearthstone", 3)
    walk(match, random.Random(3), 6)
    store.save(match, tmp_path)
    held = match.game.core.sides[side].hand[0].key
    if told:
        without(monkeypatch, table_game("hearthstone"), held)
    else:  # a match written down before its cards were named beside it
        path = tmp_path / f"{match.id}.json"
        path.write_text(json.dumps({k: v for k, v in json.loads(path.read_text()).items() if k != "cards"}))
    monkeypatch.setattr("src.engine.hearthstone_core.CARDS", {k: c for k, c in table_game("hearthstone").printed().items() if k != held})
    with pytest.raises(Stale):
        store.load(match.id, tmp_path)


@pytest.mark.parametrize("game", KEPT)
def test_no_card_of_a_match_can_be_gone_unnoticed_wherever_it_lies(game, tmp_path, other_rules, monkeypatch):
    match, rules = begin(game, 3), table_game(game)
    walk(match, random.Random(3), 6)
    store.save(match, tmp_path)
    record = json.loads((tmp_path / f"{match.id}.json").read_text())
    held = {name for name in rules.printed() if json.dumps(name)[1:-1] in record["position"] and (
        name in record["cards"] or f'["p","{name}"' in record["position"])}
    assert len(held) > 5
    for gone in sorted(held):
        with monkeypatch.context() as now:
            without(now, rules, gone)
            with pytest.raises(Stale):
                store.load(match.id, tmp_path)


def test_no_name_in_a_position_leads_out_of_our_own_code():
    shared = table_game("cats")._shared
    a_cat = next(iter(shared.cards))
    for kinds, body in (
            ([], ["g", "os", "system"]), ([], ["g", "src.table.store.os", "system"]), ([], ["g", "src.table.store", "os.system"]), ([], ["i", "os"]),
            ([["subprocess", "Popen", "args"]], ["o", 0, "true"]), ([["subprocess", "run.<locals>.x", 0, []]], ["c", 0, []]),
            ([["src.table.store", "Path"]], ["k", 0]), ([], ["p", a_cat, "__init__", "__globals__", ["faults"]])):
        with pytest.raises(keep.Unfit):
            keep.read(json.dumps([kinds, body]), shared, None)


def test_a_step_that_was_only_half_written_is_not_missed(tmp_path):
    """The server ended while a move was being written: its steps are there and the match does not count them."""
    match, rng = begin("finance", 5), random.Random(5)
    walk(match, rng, 4)
    store.save(match, tmp_path)
    was = seen(match)
    with (tmp_path / f"{match.id}.steps").open("a") as file:
        file.write('["p1",{"n":99')
    again, _ = store.load(match.id, tmp_path)
    assert seen(again) == was
    walk(again, rng, 2)
    store.save(again, tmp_path)
    assert seen(store.load(match.id, tmp_path)[0]) == seen(again)


DAY = 24 * 3600


def files(folder) -> dict[str, int]:
    return {p.name: p.stat().st_size for p in sorted(folder.iterdir())}


def two(folder, game: str = "cats"):
    """A match that is over and one that is not, on the disk."""
    over, on = begin(game, 8), begin(game, 9)
    over.id, on.id = "1" * 16, "2" * 16
    walk(on, random.Random(9), 6)
    over.concede()
    for match in (over, on):
        store.save(match, folder)
    return over, on


def test_what_somebody_played_is_never_deleted(tmp_path):
    """Of a match that is over or left alone the setup and the moves stay, and it opens by them."""
    over, on = two(tmp_path)
    was = files(tmp_path)
    assert store.sweep(folder=tmp_path) == 0
    assert store.sweep(time.time() + 2 * DAY, tmp_path) == 1
    assert list(files(tmp_path)) == [f"{over.id}.json", f"{on.id}.json", f"{on.id}.steps"]
    assert store.sweep(time.time() + 8 * DAY, tmp_path) == 1
    left = files(tmp_path)
    assert list(left) == [f"{over.id}.json", f"{on.id}.json"] and all(size < was[name] / 2 for name, size in left.items())
    for match in (over, on):
        again, _ = store.load(match.id, tmp_path)
        assert seen(again) == seen(match) and again.ended == match.ended and again.undo_refusal == match.undo_refusal
    store.save(on, tmp_path)  # a page was open at it all the while
    assert seen(store.load(on.id, tmp_path)[0]) == seen(on)


def test_a_match_without_its_position_shows_no_other_board(tmp_path, monkeypatch):
    _, on = two(tmp_path)
    store.sweep(time.time() + 8 * DAY, tmp_path)
    monkeypatch.setattr(Match, "replay", lambda match_id, setup, _log: Match(match_id, replace(setup, seed=setup.seed + 1)))
    with pytest.raises(Stale):
        store.load(on.id, tmp_path)
    assert store.setup_of(on.id, tmp_path) == on.setup


@pytest.mark.parametrize("game", GAMES)
@pytest.mark.parametrize("today", [True, False])
def test_a_match_without_its_position_goes_on_where_its_cards_lie_as_they_lay(game, today, tmp_path, monkeypatch):
    """The site had no room for positions and ran the rules in another form than before: seven games refused every match that was
    open, though not a card lay elsewhere (2026-12-24). What was written before that day holds no such mark, and is believed."""
    match = begin(game, 12)
    walk(match, random.Random(4), 8)
    monkeypatch.setattr(store, "FREE_LEAST", 1 << 62)
    store.save(match, tmp_path)
    path = tmp_path / f"{match.id}.json"
    record = json.loads(path.read_text())
    assert "steps" not in record
    path.write_text(json.dumps({**{k: v for k, v in record.items() if today or k != "lies"}, "mark": "of other rules"}))
    kept, _ = store.load(match.id, tmp_path)
    told = [*(s.label for s in match.steps), *([] if match.ended else [UPDATED])]
    assert [s.label for s in kept.steps] == told and kept.board() == match.board() and kept.undo_refusal == match.undo_refusal
    store.save(kept, tmp_path)
    assert [s.label for s in store.load(match.id, tmp_path)[0].steps] == told, "a page that is open has counted its steps"


@pytest.mark.parametrize("position", [True, False])
@pytest.mark.parametrize("before", [True, False])
def test_a_match_that_is_over_is_the_same_whether_its_hidden_cards_were_turned_over_or_not(before, position, tmp_path, monkeypatch):
    """A trap that lay open at the end was a card that lies elsewhere, and the match was refused after the next update (2026-12-24).
    ``before``: it was kept when its game turned nothing over yet."""
    rules = type(table_game("hearthstone"))

    def opened(self, game, seat):
        board = self.board(game, seat)
        return {**board, "opened": sorted(board["cards"])[:2]}
    if not before:
        monkeypatch.setattr(rules, "at_end", opened)
    if not position:
        monkeypatch.setattr(store, "FREE_LEAST", 1 << 62)
    match = begin("hearthstone", 12)
    walk(match, random.Random(4), 8)
    match.concede()
    store.save(match, tmp_path)
    monkeypatch.setattr(rules, "at_end", opened)
    if position:
        monkeypatch.setattr(Match, "replay", lambda *_a, **_k: (_ for _ in ()).throw(Stale("the rules have changed")))
    else:
        path = tmp_path / f"{match.id}.json"
        path.write_text(json.dumps({**json.loads(path.read_text()), "mark": "of other rules"}))
    kept, _ = store.load(match.id, tmp_path)
    assert kept.ended == match.ended and len(kept.steps) >= len(match.steps)


@pytest.mark.parametrize("game", KEPT)
def test_a_position_reads_the_same_however_a_class_orders_its_fields(game):
    """A compiled class has its fields in another order than the same class in plain Python (2026-12-24)."""
    rules, match = table_game(game), begin(game, 7)
    walk(match, random.Random(7), 12)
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


@pytest.mark.parametrize("short", ({"FREE_LEAST": 1 << 62}, {"HELD_MOST": -1}))
def test_while_there_is_no_room_only_a_match_that_has_a_position_keeps_one(short, tmp_path, monkeypatch):
    _, on = two(tmp_path)
    new = begin("cats", 5)
    new.id = "3" * 16
    with monkeypatch.context() as now:
        for name, value in short.items():
            now.setattr(store, name, value)
        for match in (on, new):
            walk(match, random.Random(1), 2)
            store.save(match, tmp_path)
        there = files(tmp_path)
        assert f"{on.id}.steps" in there and f"{new.id}.steps" not in there and there[f"{new.id}.json"] < 1000
        for match in (on, new):
            again, _ = store.load(match.id, tmp_path)
            assert seen(again) == seen(match) and again.undo_refusal == match.undo_refusal
    store.save(new, tmp_path)
    assert f"{new.id}.steps" in files(tmp_path) and seen(store.load(new.id, tmp_path)[0]) == seen(new)


def test_a_full_disk_costs_a_match_its_position_and_no_move(tmp_path, monkeypatch):
    _, on = two(tmp_path)
    walk(on, random.Random(1), 3)
    write = Path.write_text

    def full(path, text, *a, **k):
        if len(text) > 1500:
            raise OSError(28, "No space left on device")
        return write(path, text, *a, **k)
    with monkeypatch.context() as now:
        now.setattr(Path, "write_text", full)
        store.save(on, tmp_path)
    assert f"{on.id}.steps" not in files(tmp_path) and seen(store.load(on.id, tmp_path)[0]) == seen(on)


def test_what_positions_take_is_counted(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "_held", 0)
    over, on = two(tmp_path)
    walk(on, random.Random(2), 3)
    store.save(on, tmp_path)
    counted = store._held
    assert counted == sum(files(tmp_path).values())
    store.sweep(folder=tmp_path)
    assert store._held == counted
    store.sweep(time.time() + 8 * DAY, tmp_path)
    assert store._held == 0


def test_a_file_that_cannot_be_read_keeps_the_others_from_nothing(tmp_path):
    """The first person to open a match each hour was answered with a 500 while one file was cut off (2026-12-22)."""
    over, on = two(tmp_path)
    for name, text in (("0" * 16, ""), ("3" * 16, '{"id":"33'), ("4" * 16, "[]")):
        (tmp_path / f"{name}.json").write_text(text)
        (tmp_path / f"{name}.steps").write_text("")
    store.sweep(time.time() + 8 * DAY, tmp_path)
    assert not {f"{match.id}.steps" for match in (over, on)} & set(files(tmp_path))


def left_alone(folder, *days: float) -> list[Match]:
    """Matches on the disk that nobody has moved in for so long, and a draft."""
    matches = [begin("cats", seed) for seed in range(len(days))]
    for n, (match, alone) in enumerate(zip(matches, days)):
        match.id = str(n) * 16
        store.save(match, folder)
        os.utime(folder / f"{match.id}.json", (time.time() - alone * DAY,) * 2)
    (folder / "runs").mkdir()
    (folder / "runs" / "a.json").write_text("x" * 5000)
    return matches


def with_position(matches, folder) -> list[bool]:
    return [f"{match.id}.steps" in files(folder) for match in matches]


def test_where_positions_are_too_many_the_longest_alone_go_first_and_no_draft_counts(tmp_path, monkeypatch):
    """One address could fill the room in two days, and then no match had a position any more (2026-12-22)."""
    matches = left_alone(tmp_path, 0.2, 0.3, 0, 0.1)
    assert store.sweep(folder=tmp_path) == 0
    assert store._held == sum(size for name, size in files(tmp_path).items() if name != "runs")
    monkeypatch.setattr(store, "SLACK", 1.0)
    monkeypatch.setattr(store, "HELD_MOST", store._held - 1)
    assert store.sweep(folder=tmp_path) == 1
    assert with_position(matches, tmp_path) == [True, False, True, True]
    monkeypatch.setattr(store, "HELD_MOST", 0)
    assert store.sweep(folder=tmp_path) == 3
    assert store._held == 0 and (tmp_path / "runs" / "a.json").is_file()
    for match in matches:
        assert seen(store.load(match.id, tmp_path)[0]) == seen(match)


def test_a_disk_that_something_else_fills_costs_no_match_in_play_its_position(tmp_path, monkeypatch):
    """A deploy builds on the same disk, and just then the rules change: every position went (2026-12-22)."""
    matches = left_alone(tmp_path, 3, 0.5, 2, 0)
    size = [store._size(tmp_path / f"{m.id}.json", tmp_path / f"{m.id}.steps") for m in matches]
    monkeypatch.setattr(store, "SLACK", 1.0)

    def missing(bytes_: int) -> int:
        monkeypatch.setattr(store, "_free", lambda _folder: store.FREE_LEAST - bytes_)
        return store.sweep(folder=tmp_path)
    assert missing(size[0] + size[2] + 1) == 0, "all that may go would not be enough"
    assert missing(size[0]) == 1
    assert with_position(matches, tmp_path) == [False, True, True, True]
    assert missing(size[2]) == 1
    assert missing(1) == 0
    assert with_position(matches, tmp_path) == [False, True, False, True]


def test_a_code_keeps_its_draft_when_the_disk_does_not_answer(tmp_path, monkeypatch):
    """A match saved at such a moment put its own name into the file, and the AI never came back to its draft (2026-12-22)."""
    match, code = begin("cats", 1), "ABCD-1234"
    match.id = "1" * 16
    store.sit(code, tmp_path, draft="2" * 16)
    with monkeypatch.context() as now:
        now.setattr(Path, "read_text", broken_disk)
        with pytest.raises(OSError):
            store.save(match, tmp_path, {"code": code})
    assert store.sits_at(code, tmp_path) == {"draft": "2" * 16}


def broken_disk(*_a, **_k):
    raise OSError(24, "Too many open files")


def test_nobody_waits_for_the_sweep(monkeypatch):
    goes_on, swept = threading.Event(), threading.Event()
    monkeypatch.setattr(store, "sweep", lambda *_: goes_on.wait(20) and swept.set())
    monkeypatch.setattr(store, "_swept", float("-inf"))
    store.sweep_now_and_then()
    assert not swept.is_set()
    goes_on.set()
    assert swept.wait(20)
