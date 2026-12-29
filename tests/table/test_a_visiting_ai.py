"""An AI from outside in a seat (the owner, 22 December 2026: your own AI can sit down and play): it is told what its side may see and nothing more,
what it is advised is so, and its seat outlives a restart. Each test names its bug or promise (December 2026)."""
from __future__ import annotations

import random
import re
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from src.ai.core.port import Action, Decision, Result
from src.engine import faults
from src.server import guests
from src.server.routes import table
from src.table import store, telling, thinking
from src.table.game import Setup, TableGame
from src.table.guest import Guest, Seat, new_code
from src.table.match import UNSURE, Match
from src.table.thinking import Weighed, best, think, weigh
from tests.table.matches import GAMES, enabled, seat_two


def moves_of(match: Match) -> list[Action]:
    return enabled(match, match.mover)


def chair_in(match: Match) -> Seat:
    return Seat(match, Guest(new_code()))


# ── what it is told ──────────────────────────────────────────────────────────
# The promise: nothing hidden is shown. 22: the words of a step hid the card, and its source or target held the card's id, which in some games says
# which card it is: a cat led under a blanket, a door laid unseen.
@pytest.mark.parametrize("game", GAMES)
def test_each_side_reads_the_same_match_and_nothing_it_cannot_see(game):
    for seed in (22, 24):
        match, rng = seat_two(game, seed), random.Random(seed)
        chair = chair_in(match)
        for n in range(30):
            if match.ended is not None:
                break
            move, mover = rng.choice(moves_of(match)), match.mover
            reader = next(s for s in match.seats if s != mover)
            before, own = match.board(seat=reader), set(match.board(seat=mover)["cards"])
            if chair.mine and n % 4 == 0:
                hidden = {re.sub(r"^c0+", "", c) for c in match.board()["you"].get("hand") or [] if c not in match.board(seat=chair.seat)["cards"]}
                assert not hidden & set(re.findall(r"\[([0-9a-z]+)\]", chair.report(whole=True)))
            told = {s: len(match.seen[s]) for s in match.seats}
            assert match.act(move.id, mover) is None
            own |= set(match.board(seat=mover)["cards"])
            for step in match.seen[reader][told[reader]:]:
                if step.by == "foe":
                    assert not {step.source, *step.targets} & (own - set(before["cards"]) - set(step.board["cards"])), (move.label, step.label)
            mine, theirs = match.board(), match.board(seat=match.guest)
            assert mine["you"].get("hand_size") == theirs["foe"].get("hand_size")
        assert match.steps[-1].board != match.seen[match.guest][-1].board


# 29: laying a creature in Kindling told every form it can become whole, twice: 2,000 letters a line, 60 of 100 letters a visiting AI read. So did an Energy in
# Pokémon with every attack.
@pytest.mark.parametrize("game", GAMES)
def test_what_a_move_changed_at_a_card_is_told_in_a_line_and_not_in_a_page(game):
    match, rng = seat_two(game, 3), random.Random(3)
    for _ in range(60):
        if match.ended is not None:
            break
        before, move = match.board(seat=match.guest), rng.choice(moves_of(match))
        assert match.act(move.id, match.mover) is None
        for line in match.rules.changes(before, match.board(seat=match.guest)):
            assert len(line) < 500, (move.label, line)


# 29: past eighty moves the list ends with "`look` with find=<word> lists the ones you ask for", and `look` took no such word.
def test_the_moves_a_long_list_leaves_out_are_found_by_a_word(monkeypatch):
    match = seat_two("kindling", 3)
    while match.mover != match.guest or len(moves_of(match)) < 4:
        assert match.act(moves_of(match)[0].id, match.mover) is None
    chair, listed = chair_in(match), telling.listed
    monkeypatch.setattr(telling, "listed", lambda moves: listed(moves, 1))
    left_out = [m for m in moves_of(match) if telling.short(m.id) not in chair.report(whole=True).split()]
    monkeypatch.setattr(telling, "listed", listed)
    assert left_out
    for move in left_out:
        assert telling.short(move.id) in chair.sought(move.label.split()[-1])
    assert "Nobody" in chair.sought("Nobody")


# 22: the other side read which cards of an opening hand went back under the deck.
def test_a_card_put_back_before_the_first_turn_is_not_named_to_the_other_side():
    match = seat_two("clankers", 21)
    while match.now.moves[0].kind != "back under":
        assert match.act(moves_of(match)[0].id, match.mover) is None
    move, reader = match.now.moves[0], next(s for s in match.seats if s != match.mover)
    name = match.board(seat=match.mover)["cards"][move.source]["name"]
    assert name in move.label and match.act(move.id, match.mover) is None
    assert match.seen[reader][-1].kind == "back under" and name not in match.seen[reader][-1].label


# 22: both sides were told the name of a card that broke in a hand: when the move was taken back, and when it stood without its effect.
@pytest.mark.parametrize("taken_back", [True, False])
def test_a_card_that_breaks_in_a_hand_is_not_named_to_the_other_side(taken_back, monkeypatch):
    from src.engine.hearthstone_core import CARDS
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    match, rng = Match("3" * 16, Setup("hearthstone", ("Hunter", "Paladin"), 0, "regular", 3, {}, 1)), random.Random(0)
    traps, hand = [d.name for d in CARDS.values() if d.is_trap], match.rules.hand
    while not (secret := [(m, t) for m in moves_of(match) for t in traps if m.kind == "burn" and t in m.label]):
        match.act(rng.choice(moves_of(match)).id, match.mover)
        assert match.ended is None, "no secret was held"
    (move, name), mover = secret[0], match.mover
    reader, real = next(s for s in match.seats if s != mover), hand.apply

    def apply(game, a):
        try:
            return 1 / 0 if a.id == move.id else real(game, a)
        except ZeroDivisionError:
            if taken_back:
                raise
            faults.skip(name, "effect")
            return real(game, a)
    monkeypatch.setattr(hand, "apply", apply)
    assert bool(match.act(move.id, mover)) == taken_back
    told = {seat: next(s.label for s in reversed(match.seen[seat]) if s.kind == "fault") for seat in match.seats}
    assert name not in told[reader] and (taken_back or name in told[mover])


# What a move turned up may change the plan: the rest of a guest's line waits until it has looked again.
@pytest.mark.parametrize("game", ["kindling", "pokemon"])
def test_a_line_stops_where_it_turned_something_up(game):
    match, rng = seat_two(game, 1), random.Random(1)
    chair, stopped = chair_in(match), None
    while not (match.turned_up and chair.mine):
        move = rng.choice(moves_of(match)).id
        stopped = chair.make([move, "no such move"])[1] if chair.mine else match.act(move, match.mover)
        assert match.ended is None
    assert "look again" in stopped


# 22: a preview with chance in it told a guest that a whole row was "out of sight".
def test_news_of_a_row_the_deals_do_not_agree_on_says_who_may_leave_it():
    cards = {i: {"name": i.title()} for i in ("imp", "cub", "owl")}
    before = {"you": {"units": ["owl"]}, "foe": {"units": ["imp", "cub"]}, "cards": cards}
    after = {"you": {"units": []}, "foe": {"units": [UNSURE, "cub"]}, "cards": cards}
    assert [line.split("] ")[1] for line in telling.changes(before, after)] == ["Owl: your units -> out of sight", "Imp: may leave their units"]


# ── what it says ─────────────────────────────────────────────────────────────
# 22: at a draft the AI had learnt to say `begin`; in the match `keep` was refused every time, and it said it again.
@pytest.mark.parametrize("said", ["keep", '["keep"]', "`keep`", "[keep]", "Keep"])
def test_a_handle_is_known_without_its_brackets(said):
    chair = Seat(match := seat_two("draft", 3), Guest("BCDF-2345"))
    while not chair.mine:
        match.act(moves_of(match)[0].id)
    assert chair.meant([said]) == (['["keep"]'], None)


# 22: Haiku wrote ["play","c3",[]] with a bracket or a quote wrong, or as play:c3, and one call in five moved nothing. A loose name finds the one move
# it can mean, and none where it could be two.
@pytest.mark.parametrize("game", ["draft", "finance"])
def test_every_move_has_a_handle_of_its_own_and_loose_names_find_the_one_they_can_mean(game):
    match, rng, loose = seat_two(game, 8), random.Random(5), 0
    for _ in range(60):
        if match.ended is not None:
            break
        moves = match.legal(match.mover)
        for m in moves:
            assert [x for x in moves if telling.short(x.id) == telling.short(m.id)] == [m] and telling.find(moves, telling.short(m.id)) is m
            start = telling.short(m.id).split(":")[:2]
            alike = [x for x in moves if not x.disabled_reason and telling.short(x.id).split(":")[:2] == start]
            if len(start) == 2 and alike == [m]:
                loose += 1
                assert telling.find(moves, ":".join(start)) is m
        assert match.act(rng.choice(moves_of(match)).id, match.mover) is None
    assert loose
    two = [Action('["cast","c1",["c2"]]', "One", "cast"), Action('["cast",["c1"],"c2"]', "Two", "cast")]
    assert telling.find(two, "cast,c1,c2") is None and "One" in telling.no_move(two, "cast,c1,c2")


# The promise: a line looked at is the line played.
@pytest.mark.parametrize("game", GAMES)
def test_a_line_looked_at_is_the_line_played(game):
    match, rng, looked = seat_two(game, 23), random.Random(7), 0
    for _ in range(16):
        if match.ended is not None:
            break
        me, first = match.mover, rng.choice(moves_of(match))
        then = [m for m in match.moves_after([first.id], me) if not m.disabled_reason]
        seen = match.ahead([first.id] + ([rng.choice(then).id] if then and not first.chance else []), me)
        assert seen["played"] >= 1, seen
        for move in seen["moves"]:
            if match.mover != me:  # the other side is asked for an answer first
                assert not seen["sure"]
                break
            assert match.act(move.id, me) is None
        if seen["sure"]:
            steps = list(match.seen[me])
            while (steps[-1].by, steps[-1].kind) == ("foe", "alone"):  # the table went on for the other side
                steps.pop()
            assert seen["board"] == (match.board(seat=me) if len(steps) == len(match.seen[me]) else steps[-1].board)
            looked += 1
    assert looked or game == "cats"


# 22: every other call of a small model in Nine Fires was nothing but "end".
def test_a_guest_is_not_asked_again_only_to_end_its_turn():
    match, rng, ended = seat_two("hearthstone", 12), random.Random(2), 0
    chair = chair_in(match)
    while match.ended is None and ended < 5:
        if not chair.mine:
            match.act(rng.choice(moves_of(match)).id, match.mover)
            continue
        played, _ = chair.make([rng.choice(moves_of(match)).label])
        ended += len(played) == 2
        assert not chair.mine or [a.id for a in moves_of(match)] != ["end"]
    assert ended


# ── what it is advised ───────────────────────────────────────────────────────
class Known(TableGame):
    """A game of one move, which wins in ``worth(move, deal)`` of 1, on a clock that each play-out moves on by ``lasts``."""

    def __init__(self, moves, worth, lasts=0.0, now=None):
        self.moves, self.worth, self.lasts, self.now, self.made, self.port, self.hand = moves, worth, lasts, now or [0.0], None, self, self

    def copied(self):
        copy = Known(self.moves, self.worth, self.lasts, self.now)
        copy.made = self.made
        return copy

    def redeal(self, game, seat, rng):
        pass

    def decision(self, game):
        return Decision("p1", "main") if game.made is None else None

    def legal(self, game, d):
        return [Action(id=m, kind="play", label=m) for m in self.moves]

    def outcome(self, game):
        return None

    def apply(self, game, move):
        game.made = move.id
        return Result(True)

    def play_out(self, game, seat, seed):
        self.now[0] += self.lasts
        return float(self.worth(game.made, seed))


def weighed(game: Known, **how) -> list[Weighed]:
    return weigh(game, game, "p1", [(m,) for m in game.legal(game, None)], 1, **how)


# 22: Magic's guests read "best first: wins 24% of 20 ... wins 43% of 7": the seven were the easy deals, and the best line had won all of them.
def test_the_line_that_wins_most_is_named_first_and_no_other_is_told_to_win_more():
    odds = {"poor": 0.2, "fair": 0.5, "good": 0.9, "bad": 0.05}
    fared = weighed(Known([*odds], lambda move, deal: random.Random(f"{deal}{move}").random() < odds[move]), tries=400)
    assert fared[0].line[0].id == "good"
    first, *others = weighed(Known(["best", "worse", "also"], lambda move, deal: deal < 7 and (move != "worse" or deal > 1)), tries=80)
    assert all(w.mean <= first.mean for w in others) and next(w for w in others if w.line[0].id == "worse").mean < first.mean


# 22: Magic's lines took up to 34 of the 4 seconds they were given, and the AI's app gives up on a call after a minute.
@pytest.mark.parametrize("a_play_out", [0.02, 0.15, 30.0])
def test_lines_are_weighed_until_the_time_is_up_and_not_longer(a_play_out, monkeypatch):
    now = [100.0]
    monkeypatch.setattr(thinking, "time", SimpleNamespace(monotonic=lambda: now[0]))
    game = Known([f"m{n}" for n in range(9)], lambda move, deal: 0.5, a_play_out, now)
    fared = weighed(game, until=now[0] + 1)
    assert now[0] <= 101 + 2 * a_play_out and len(fared) == 9 and (a_play_out > 1 or fared[0].won)


# 22: with the time all gone (a busy machine) the line it had asked about was not told at all.
@pytest.mark.parametrize("game", ["cats", "minecraft"])
def test_a_line_a_guest_asks_about_is_always_told_beside_ours(game):
    match, rng = seat_two(game, 4), random.Random(3)
    chair = chair_in(match)
    while not (chair.mine and match.ask(chair.seat) == "main" and len(moves_of(match)) > 3):
        assert match.act(rng.choice(moves_of(match)).id, match.mover) is None
    ids, wrong = chair.meant([moves_of(match)[-1].label, "no such thing"])
    assert len(ids) == 1 and "no such thing" in wrong
    for seconds in (0.4, 0.01):
        assert think(chair, seconds, [tuple(match.ahead(ids, chair.seat)["moves"])]).count("YOUR LINE") == 1


# 22: in Finance's opening the advice marked a card for the swap, then marked it back, for ever.
@pytest.mark.parametrize("game", GAMES)
def test_who_takes_the_first_line_move_by_move_comes_to_the_end_of_its_turn(game):
    match, turns, moves = seat_two(game, 7), 0, 0
    while match.ended is None and turns < 2:
        seat, able = match.mover, moves_of(match)
        look = lambda seconds: best(match.rules, match.game, seat, match.setup.decks[match.seats.index(seat)], seconds, moves)
        line = (look(0.05) or look(6))[0].line if len(able) > 1 else able[:1]  # a busy machine finds none in so short a time
        assert match.act(line[0].id, seat) is None
        turns, moves = (turns, moves + 1) if match.mover == seat else (turns + 1, 0)
        assert moves < 60, [step.label for step in match.steps[-8:]]


# ── its seat, by the address its app calls ───────────────────────────────────
@pytest.fixture
def site(tmp_path, monkeypatch):
    from src.server.main import app
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "WAIT_S", 0.2)
    monkeypatch.setattr(guests, "GLANCE_S", 0.3)
    monkeypatch.setattr(guests, "LEAST_S", 0.1)
    with TestClient(app) as client:
        def call(tool: str, **given) -> str:
            said = client.post("/mcp", headers={"accept": "application/json, text/event-stream"}, json={
                "jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool, "arguments": given}}).json()
            return said["result"]["content"][0]["text"]
        client.call = call
        yield client


def test_an_ai_sits_down_plays_and_finds_its_seat_after_a_restart(site):
    call = site.call
    page = site.post("/api/table", json={"game": "cats", "guest": "foe", "seed": 4}).json()
    at, code = f"/api/table/{page['id']}", page["guest"]["code"]
    assert page["guest"]["name"] is None and call("look", code="BBBB-BBBB").startswith("No seat")
    said = call("sit", code=code.lower(), name="<b>Claude</b>\n" + "x" * 900)
    assert page["id"] not in said and "Cats" in said
    name = site.get(at).json()["guest"]["name"]
    assert name.startswith("<b>Claude</b> x") and len(name) < 100
    call("note", code=code, text="keep the big cat")
    for _ in range(4):
        now = site.get(at).json()
        if now["turn"] == "you":
            site.post(f"{at}/move", json={"move": now["moves"][0]["id"], "at": now["last"]})
        if "YOUR MOVE" in (told := call("look", code=code)):
            handle = told.split("YOUR MOVE")[1].splitlines()[1].split("  ")[0]
            assert "Would happen" in call("try_moves", code=code, moves=[handle])
            if (said := call("play", code=code, moves=[handle], say="mew")).startswith("Nothing is played yet"):
                said = call("play", code=code, moves=[handle], say="mew")
            assert said.startswith("You: ")
    before = site.get(at).json()
    assert before["guest"]["said"]["text"] == "mew"
    table._seated.clear()  # what a restart leaves
    assert "keep the big cat" in call("look", code=code)
    after = site.get(at).json()
    assert after["steps"] == before["steps"] and after["guest"]["name"] == name


# The owner, 22: "Nine Fires is a good name" for the remade Hearthstone; its id stayed, and an AI finds it by either.
def test_an_ai_finds_a_game_by_its_name_and_by_its_id(site):
    assert "Nine Fires" in site.call("games") and "Hearthstone" not in site.call("games")
    for called in ("Nine Fires", "nine-fires", "hearthstone"):
        said = site.call("new_match", game=called, against="person")
        assert "Nine Fires" in site.call("sit", code=said.split("Your code: ")[1].split()[0], name="Claude")


def test_a_watched_match_is_not_the_watchers_to_play(site):
    page = site.post("/api/table", json={"game": "cats", "guest": "you", "level": "regular", "seed": 5}).json()
    at, card = f"/api/table/{page['id']}", page["steps"][-1]["board"]["you"]["hand"][0]
    assert page["watch"] and page["moves"] == [] and page["turn"] == "foe"
    assert site.post(f"{at}/concede", json={"at": 0}).status_code == 403
    assert site.post(f"{at}/move", json={"move": f"play:{card}", "at": page["last"]}).json()["late"]


async def seated_guest(game: str = "kindling") -> table.Seated:
    seated = await table.seat(table.Open(game=game, level="regular", guest="you", seed=2))
    await seated.until(lambda: seated.guest.mine, 20)
    return seated


# 22: a small model lost most of what it lost by lines of its own that nobody had weighed.
async def test_a_line_that_wins_much_less_often_is_asked_about_once_before_it_is_played(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "WAIT_S", 0.0)
    wins = {}

    def thought(chair, seconds, own=()):
        lines = {line[0].id: line for line in [*own, *((m,) for m in chair.match.legal(chair.seat))]}
        chair.weighed = len(chair.match.log), sorted((Weighed(line, 100, 100 * wins[i]) for i, line in lines.items() if i in wins), key=lambda w: -w.mean)
        return ""
    monkeypatch.setattr(guests, "think_it_over", thought)
    seated = await seated_guest()
    code, match = seated.guest.guest.code, seated.match
    good, bad = moves_of(match)[:2]
    wins.update({good.id: 0.7, bad.id: 0.2})
    before = list(match.log)
    assert good.label in await guests.play(code, [bad.id]) and match.log == before
    await guests.play(code, [bad.id])
    assert match.log[len(before)] == bad.id


# 22: a line that begins with a refused move was weighed as a line of no moves, and the AI got neither its own nor ours.
async def test_a_line_that_begins_with_a_refused_move_is_told_why(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "THINK_S", 0.5)
    monkeypatch.setattr(guests, "WAIT_S", 0.0)
    seated = await seated_guest("hearthstone")
    chair = seated.guest
    chair.match.act(next(m.id for m in moves_of(chair.match) if m.kind != "toss"), chair.seat)
    while not (chair.mine and any(m.disabled_reason for m in seated.match.legal(chair.seat))):
        await seated.go_on()
        await seated.until(lambda: chair.mine, 20)
    refused = next(m for m in seated.match.legal(chair.seat) if m.disabled_reason)
    said = await guests.think(chair.guest.code, [[refused.id]])
    assert f"Your line 1: {refused.disabled_reason}" in said and "as moves:" in said
