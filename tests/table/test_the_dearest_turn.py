"""After a lost match the turn that cost it is named, and the better way to play it is shown (``src/table/dearest.py``, ``src/server/dearest.py``; the owner's side,
29 December 2026: "Turn 4 cost you the most", "a wrong finger teaches the wrong thing", and no hint ever while a match runs)."""
from __future__ import annotations

import asyncio
import json
import random
from dataclasses import replace

import pytest
from fastapi.testclient import TestClient

from src.ai.cat_house import bot as bots
from src.ai.hearthstone.port import SEATS, redeal
from src.server import dearest as beside
from src.server import guests
from src.server.main import app
from src.server.routes import table
from src.table import dearest, store
from src.table.game import table_game
from src.table.guest import Guest, Seat, new_code
from src.table.match import Match
from tests.table.matches import begin, walk
from tests.table.nine_fires import hold, seated, stand
from tests.table.nine_fires import table as laid


def lost(deal=lambda game: None, own_life: int = 3, foe_life: int = 5, guest: int | None = None) -> Match:
    """Somebody has five Attack against five life, takes a burned card back, ends the turn, and falls to what stands across: a turn they could have won in."""
    game, me, foe = laid()
    hold(game, me, "falling_star", "echo")
    stand(game, me, "burning_mare")
    stand(game, foe, "burning_mare")
    game.core.sides[me].life, game.core.sides[foe].life = own_life, foe_life
    deal(game.core)
    match = seated(game, guest)
    match = Match(match.id, replace(match.setup, decks=("Mage", "Warrior")), match.rules)

    def act(kind, seat):
        able = [a for a in match.legal(seat) if not a.disabled_reason]
        return match.act(next((a.id for a in able if a.kind == kind), able[0].id), seat)  # a card may ask something first
    if guest is None:
        assert act("burn", SEATS[me]) is None and match.undo() is None
    assert act("end", SEATS[me]) is None
    while match.ended is None:
        mover, hero = match.mover, str(match.game.core.sides[me].hero_id)
        blow = next((a.id for a in match.legal(mover) if a.kind == "attack" and mover == SEATS[foe] and hero in a.targets), None)
        assert (match.act(blow, mover) if blow else act("end", mover)) is None
    assert match.ended.winner == SEATS[foe]
    return match


def told(match: Match) -> dict | None:
    return dearest.look_back(match.setup, match.log, 0, match.rules)


def test_the_turn_that_could_have_won_is_named_and_the_better_line_wins_on_the_same_board():
    match = lost()
    look = told(match)
    assert look["turn"] == match.steps[0].board["turn"] and str(look["turn"]) in look["says"]
    whole = dearest.unpacked(json.loads(json.dumps(look)), match.steps)
    assert whole["steps"][-1]["kind"] == "over" and whole["steps"][-1]["board"]["foe"]["life"] <= 0
    assert [s.kind for s in match.steps[look["at"] + 1:look["to"] + 1]][-1] == "end" and match.steps[look["at"]].kind == "undo"  # what was taken back is no part of the turn
    assert look == told(match)


# The better line is one that could be seen to be better then: with other cards in the enemy's hand and in both decks every turn costs the same.
def test_what_was_hidden_has_no_part_in_it(monkeypatch):
    monkeypatch.setattr(dearest, "WHOLE", 6)

    def priced(n):
        match = lost(lambda core: redeal(core, 0, random.Random(n)), own_life=9, foe_life=14)
        first = dearest.choices(Match("again", match.setup, match.rules), match.log, SEATS[0])[:1]
        turns = dearest.costs(match.rules, match.setup, SEATS[0], "Mage", first, 0.0)
        return [(t.turn, t.cost, t.seems) for t in dearest.ranked(match.rules, SEATS[0], dict(zip(SEATS, match.setup.decks)), turns, 0.0)]
    assert priced(1) == priced(2) != []


def test_where_nothing_would_have_been_better_nobody_is_blamed():
    assert told(lost(lambda core: core.sides[0].board.clear(), foe_life=30)) is None


def test_it_is_told_of_no_other_match_than_the_one_it_was_worked_out_for():
    match = lost()
    look = told(match)
    assert dearest.unpacked(look, match.steps[:look["at"]]) is None
    assert dearest.unpacked(look, lost(own_life=2).steps) is None
    assert dearest.look_back(match.setup, ["a move of other rules", *match.log], 0, match.rules) is None


# "You played: The Brigadier answers; Duchess Velvet for the couch. Better: The Brigadier answers" (Cats, 29 December 2026). What one cat was worth is seen when
# somebody has answered it.
def test_in_a_game_of_rounds_each_move_is_judged_by_itself_and_the_round_is_played_to_its_end():
    match, rng = begin("cats", 3), random.Random(3)
    walk(match, rng, 99)
    made = dearest.choices(Match("again", match.setup), match.log, match.you)
    assert len(made) >= 10 and all(len(c.line) == 1 for c in made)
    for c in made[:6]:
        before, instead = match.steps[c.at].board, dearest.played(match.rules, match.setup, match.log[:c.began], match.you, c.line)
        dearest.play_on(instead, match.you, before)
        assert instead.steps[-1].board["turn"] != before["turn"] != match.steps[dearest.over_at(match.steps, c.to, before)].board["turn"]


# Regular in Cats takes a lesser cat now and then since 29 December 2026, so that somebody new wins more often. What a round cost was counted with one that does not.
def test_what_a_round_cost_does_not_hang_on_how_weak_regular_is(monkeypatch):
    match = begin("cats", 3)
    walk(match, random.Random(3), 99)
    first = dearest.choices(Match("again", match.setup), match.log, match.you)[0]
    decks = dict(zip(match.seats, match.setup.decks))
    ends = lambda: [dearest.to_the_end(match.rules, first.game, match.you, first.line, decks, n) for n in range(30)]
    was = ends()
    monkeypatch.setitem(bots.LEVELS, "regular", bots.Level(looks=0, near=40.0))
    assert ends() == was and 0 < sum(was) < 30


# "Better" has to end better in something one sees. In a real match of Cats it ended round 6 at 17 to 16 like the player's own way, with another cat gone, and she could not
# tell what was better about it (match 41adc94cb9fd497b, 29 December 2026); in 45 of 88 others the score came out lower than hers and the couch no better.
def test_a_better_way_that_nobody_can_see_to_be_better_is_not_named(monkeypatch):
    house = lambda score, better, **cats: {"score": score, "better": better, **cats}
    board = lambda you, foe: {"you": you, "foe": foe}
    seen = table_game("cats").seen_better
    own = board(house(17, 2, hand=["whiskers"]), house(16, 0, bowl=["donna"]))
    assert not seen(own, board(house(17, 2, hand=["donna"]), house(16, 0, bowl=["whiskers"])))
    assert not seen(own, board(house(9, 2), house(16, 0))) and not seen(own, board(house(17, 2), house(22, 0)))
    assert seen(own, board(house(19, 2), house(16, 0))) and seen(own, board(house(17, 5), house(16, 0)))
    match = lost()
    assert told(match) is not None
    monkeypatch.setattr(type(match.rules), "seen_better", lambda *_: False)
    assert told(match) is None


# The same in Nine Fires, with the numbers of a newcomer's turn: "Burn Stone Breaker, play Forge Maiden" against "Burn Hearth Keeper, play Ashborn Falconer". More mana next turn
# alone is not seen: it is the darkest number on the board, and the life beside it stood at 14 in red where it had been 20.
def test_a_turn_of_nine_fires_is_named_only_where_life_table_or_hand_end_better_or_it_wins():
    def board(life=29, body=(3, 2), hand=5, mana=3, theirs=30):
        side = lambda life, minions, hand, mana: {"life": life, "armor": 0, "minions": minions, "hand_size": hand, "mana_next_turn": mana}
        return {"you": side(life, ["m"], hand, mana), "foe": side(theirs, ["f"], 9, 3), "cards": {"m": {"attack": body[0], "health": body[1]}, "f": {"attack": 1, "health": 3}}}
    seen = table_game("hearthstone").seen_better
    assert not seen(board(), board(body=(2, 3))) and not seen(board(), board(life=25)) and not seen(board(), board(body=(1, 1), hand=4)) and not seen(board(life=20), board(life=14, mana=5))
    assert all(seen(board(), better) for better in (board(life=30), board(theirs=27), board(body=(4, 4)), board(hand=6), board(life=1, body=(0, 1), hand=0, theirs=0)))


# And in Yu-Gi-Oh!, with the numbers of one of 78 turns: "Set Giant Germ face-down" against "Set Spirit Reaper face-down", the better way, which lies there 600 smaller.
def test_a_turn_of_a_duel_is_named_only_where_life_field_or_hand_end_better_or_it_wins():
    def board(life=8000, germ=(1000, 100), hand=5, theirs=8000, down=True):
        side = lambda life, monsters, hand: {"life": life, "monsters": monsters, "hand_size": hand}
        return {"you": side(life, ["m", None], hand), "foe": side(theirs, [None, "f"] if down else [None], 6),
                "cards": {"m": {"atk": germ[0], "def": germ[1]}, "f": {"name": "Face-down monster", "hidden": True}}}
    seen = table_game("yugioh").seen_better
    assert not seen(board(), board(germ=(300, 200))) and not seen(board(), board()) and not seen(board(), board(life=6500, germ=(500, 600)))
    assert all(seen(board(), better) for better in (board(life=8500), board(theirs=7000), board(germ=(1400, 1000)), board(hand=6), board(down=False), board(life=100, hand=0, theirs=0)))


# ── beside the server ────────────────────────────────────────────────────────
@pytest.fixture
def site(monkeypatch, tmp_path):
    """The server with matches of its own; ``counts`` are the matches it has set somebody to work on."""
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(table, "_seated", {})
    counts: list[dict] = []

    async def counted(asked: bytes):
        counts.append(json.loads(asked))
        await asyncio.sleep(0.05)
        return told(sat["match"])
    monkeypatch.setattr(beside, "_counted", counted)
    sat: dict = {}

    def sit(match: Match, guest: Guest | None = None) -> table.Seated:
        match.id = f"{len(table._seated):016x}"
        sat["match"], table._seated[match.id] = match, table.Seated(match, guest)
        return table._seated[match.id]
    with TestClient(app) as client:
        yield client, sit, counts


def test_a_running_match_is_never_spoken_of_not_to_a_visiting_ai_either(site):
    client, sit, counts = site
    over = lost()
    running = Match(over.id, over.setup, over.rules)
    for entry in over.log[:-1]:
        running.again(entry)
    sit(running)
    assert client.get(f"/api/table/{running.id}").json()["dearest"] is False
    assert client.get(f"/api/table/{running.id}/dearest").status_code == 403
    visited = lost(guest=0)
    chair = Seat(Match(visited.id, visited.setup, visited.rules), Guest(new_code()))
    assert asyncio.run(guests._dearest(None, chair, 1e12)) == "" and "most" not in chair.report()
    assert counts == []


# It takes seconds of a processor: whoever asks a hundred times makes nobody work twice, also where there is nothing to say.
@pytest.mark.parametrize("silent", [False, True])
def test_a_lost_match_is_worked_out_once_and_kept(site, silent, monkeypatch):
    client, sit, counts = site
    match = sit(lost()).match
    if silent:
        monkeypatch.setattr(f"{__name__}.told", lambda match: None)
    assert client.get(f"/api/table/{match.id}").json()["dearest"] is True
    first = client.get(f"/api/table/{match.id}/dearest?wait=5").json()
    assert first["ready"] and (first["look"] is None) == silent
    table._seated.clear()
    sit(match)
    match.id = counts and match.id
    assert client.get(f"/api/table/{'0' * 16}/dearest?wait=5").json() == first and len(counts) == 1


# Whoever has left the last page waits for nothing any more: ten matches that end in a minute are worked out for those who are still there.
def test_the_work_is_dropped_once_nobody_asks_for_it(site, monkeypatch):
    client, sit, counts = site
    monkeypatch.setattr(beside, "LEFT_S", 0.1)
    ended = []

    async def long(asked: bytes):
        try:
            await asyncio.sleep(30)
        finally:
            ended.append(True)
    monkeypatch.setattr(beside, "_counted", long)
    match = sit(lost()).match
    assert client.get(f"/api/table/{match.id}/dearest?wait=0.2").json() == {"ready": False, "look": None}
    client.portal.call(asyncio.sleep, 0.4)
    assert ended and not beside._at_work and store.look_back(match.id) is None


# A machine with no time says nothing about a match: whoever asks next has it tried again, and no more often than that. One that was cut off on a full disk is
# one that nobody has looked at.
def test_a_match_that_was_too_slow_is_tried_once_more_and_a_broken_file_is_none(site, monkeypatch):
    client, sit, counts = site
    asked = []

    async def slow(what: bytes):
        asked.append(what)
        raise asyncio.TimeoutError
    monkeypatch.setattr(beside, "_counted", slow)
    match = sit(lost()).match
    address = f"/api/table/{match.id}/dearest?wait=5"
    assert [client.get(address).json()["ready"] for _ in range(3)] == [False, True, True] and len(asked) == beside.TRIES
    store.FOLDER.joinpath(f"{match.id}.dearest").write_text('{"turn": 1, "sa')
    assert client.get(address).status_code == 200 and len(asked) > beside.TRIES


# The look back of a visiting AI held the table's lock for as long as it took (found by the lead, 29 December 2026).
def test_nobody_at_the_table_waits_for_it(site, monkeypatch):
    client, sit, counts = site
    monkeypatch.setattr(beside, "LEFT_S", 0.1)
    monkeypatch.setattr(beside, "_counted", lambda asked: asyncio.sleep(30))
    visited = sit(lost(guest=0), Guest(new_code(), name="A"))
    code = visited.guest.guest.code

    async def both():
        await visited.save()
        looks = asyncio.create_task(guests.look(code))
        while not beside._at_work:
            await asyncio.sleep(0.01)
        try:
            return await asyncio.wait_for(guests.handbook(code), 5)
        finally:
            looks.cancel()
    assert client.portal.call(both)


def test_who_won_or_only_watched_is_told_nothing_and_a_visiting_ai_that_lost_is_told_in_words(site):
    client, sit, counts = site
    match = lost()
    match._ended = replace(match.ended, winner=match.you)
    match._publish()
    sit(match)
    assert client.get(f"/api/table/{match.id}").json()["dearest"] is False and client.get(f"/api/table/{match.id}/dearest").json()["look"] is None
    visited = sit(lost(guest=0), Guest(new_code(), name="A"))
    assert client.get(f"/api/table/{visited.match.id}").json()["dearest"] is False and counts == []
    said = client.portal.call(guests._dearest, visited, visited.guest, 1e12)
    assert dearest.YOURS in said and dearest.BETTER in said and len(counts) == 1
