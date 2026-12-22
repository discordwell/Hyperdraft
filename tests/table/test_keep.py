"""A match goes on from its position when the rules under it have changed (``src/table/keep.py``, ``Match.stood``)."""
from __future__ import annotations

import importlib
import inspect
import json
import os
import random
import threading
import time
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


@pytest.mark.parametrize("short", ({"FREE_LEAST": 1 << 62}, {"HELD_MOST": -1}))
def test_while_the_disk_is_short_of_room_only_setups_and_moves_are_written(short, tmp_path, monkeypatch):
    _, on = two(tmp_path)
    whole = files(tmp_path)
    with monkeypatch.context() as now:
        for name, value in short.items():
            now.setattr(store, name, value)
        walk(on, random.Random(1), 2)
        store.save(on, tmp_path)
        small = files(tmp_path)
        assert f"{on.id}.steps" not in small and small[f"{on.id}.json"] < whole[f"{on.id}.json"] / 2
        again, _ = store.load(on.id, tmp_path)
        assert seen(again) == seen(on) and again.undo_refusal == on.undo_refusal
    store.save(on, tmp_path)
    assert f"{on.id}.steps" in files(tmp_path) and seen(store.load(on.id, tmp_path)[0]) == seen(on)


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


def test_what_was_left_alone_the_longest_goes_first_and_no_draft_ever(tmp_path, monkeypatch):
    """One address could fill the room in two days, and then no match had a position any more (2026-12-22)."""
    matches = [begin("cats", seed) for seed in range(4)]
    for n, match in enumerate(matches):
        match.id = str(n) * 16
        store.save(match, tmp_path)
        os.utime(tmp_path / f"{match.id}.json", (time.time() - 600 * ((n + 2) % 4),) * 2)  # 2, 3, 0, 1: the second is the oldest
    (tmp_path / "runs").mkdir()
    (tmp_path / "runs" / "a.json").write_text("x" * 5000)
    assert store.sweep(folder=tmp_path) == 0
    assert store._held == 5000 + sum(size for name, size in files(tmp_path).items() if name != "runs")
    monkeypatch.setattr(store, "SLACK", 1.0)
    monkeypatch.setattr(store, "HELD_MOST", store._held - 1)
    assert store.sweep(folder=tmp_path) == 1
    assert [f"{m.id}.steps" in files(tmp_path) for m in matches] == [True, False, True, True]
    monkeypatch.setattr(store, "HELD_MOST", 0)
    assert store.sweep(folder=tmp_path) == 3
    assert store._held == 5000 and len(files(tmp_path)) == 5
    for match in matches:
        assert seen(store.load(match.id, tmp_path)[0]) == seen(match)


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
