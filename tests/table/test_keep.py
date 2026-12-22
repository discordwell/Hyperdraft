"""A match goes on from its position when the rules under it have changed (``src/table/keep.py``, ``Match.stood``)."""
from __future__ import annotations

import importlib
import inspect
import json
import random
import time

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


def test_a_card_that_is_gone_ends_the_match_and_shows_no_other_board(tmp_path, other_rules, monkeypatch):
    match = begin("hearthstone", 3)
    walk(match, random.Random(3), 6)
    store.save(match, tmp_path)
    rules = table_game("hearthstone")
    held = match.game.core.sides[0].hand[0].key
    cards = {key: card for key, card in rules.printed().items() if key != held}
    monkeypatch.setattr("src.engine.hearthstone_core.CARDS", cards)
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


def test_what_somebody_played_is_never_deleted(tmp_path):
    over, on = begin("cats", 8), begin("cats", 9)
    over.id = "1" * 16
    over.concede()
    for match in (over, on):
        store.save(match, tmp_path)
    assert store.sweep(folder=tmp_path) == 0
    assert store.sweep(time.time() + 365 * 24 * 3600, tmp_path) == 1
    assert sorted(p.name for p in tmp_path.iterdir()) == [f"{on.id}.json", f"{on.id}.steps", f"{over.id}.json"]
    assert store.load(over.id, tmp_path)[0].ended == over.ended
