"""An AI from outside in a seat: it is told what its side may see and nothing more, and its seat outlives a restart."""
from __future__ import annotations

import random
import re
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

from src.table import telling
from src.table import store
from src.table.game import TableGame
from src.table.guest import Guest, Seat, new_code
from src.table.match import Match
from tests.table.test_match import GAMES, _Random, enabled, setup


def seat_two(game: str, seed: int) -> Match:
    """A person and a guest."""
    asked = setup(game, seed)
    return Match("1" * 16, type(asked)(**{**asked.__dict__, "guest": 1 - asked.you}))


def moves_of(match: Match) -> list:
    return [a for a in match.legal(match.mover) if not a.disabled_reason]


def names(board: dict, side: str, zone: str = "hand") -> list[str]:
    return [board["cards"][c]["name"] for c in board[side].get(zone) or [] if c in board["cards"]]


@pytest.mark.parametrize("game", GAMES)
def test_each_side_reads_the_same_match_from_its_own_chair(game):
    match, rng = seat_two(game, 21), random.Random(5)
    for _ in range(50):
        if match.ended is not None:
            break
        told = len(match.steps), len(match.seen[match.guest])
        assert match.act(rng.choice(moves_of(match)).id, match.mover) is None
        if len(match.steps) == told[0] or len(match.seen[match.guest]) == told[1]:
            continue  # its mover's own affair: the other side is told nothing
        mine, theirs = match.steps[-1], match.seen[match.guest][-1]
        assert {mine.by, theirs.by} in ({"you", "foe"}, {None})
        assert mine.board["you"] != theirs.board["you"] or mine.board["foe"] != theirs.board["foe"]
        assert mine.board["you"].get("hand_size") == theirs.board["foe"].get("hand_size")
    assert min(len(match.steps), len(match.seen[match.guest])) > 10


@pytest.mark.parametrize("game", GAMES)
def test_a_guest_is_told_no_card_it_cannot_see(game):
    """Every card id in its report is one its own board shows, whatever the person has done."""
    match, rng = seat_two(game, 22), random.Random(6)
    chair = Seat(match, Guest(new_code()))
    chair.welcome("Tester")
    for _ in range(40):
        if match.ended is not None:
            break
        if chair.mine:
            told = chair.report(whole=True)
            board = match.board(seat=chair.seat)
            other = match.board(seat=match.you)
            hidden = [c for c in other["you"].get("hand") or [] if c not in board["cards"]]
            short = {re.sub(r"\bc0+([0-9a-f]+)\b", r"\1", c) for c in hidden}
            assert not short & set(re.findall(r"\[([0-9a-z]+)\]", told)), told
        assert match.act(rng.choice(moves_of(match)).id, match.mover) is None


def test_a_secret_is_not_named_to_the_other_side():
    from src.engine.hearthstone_core import CARDS
    from src.table.game import Setup
    match, rng = Match("2" * 16, Setup("hearthstone", ("Hunter", "Paladin"), 0, "regular", 3, {}, 1)), random.Random(0)
    traps, told = [d.name for d in CARDS.values() if d.is_trap], []
    for _ in range(400):
        if match.ended is not None or told:
            break
        moves = moves_of(match)
        secret = [(m, t) for m in moves for t in traps if m.kind == "burn" and t in m.label]
        move, mover = secret[0][0] if secret else rng.choice(moves), match.mover
        match.act(move.id, mover)
        if secret:
            reader = next(s for s in match.seats if s != mover)
            told.append((secret[0][1], match.seen[reader][-1].label))
    assert told and told[0][1] and told[0][0] not in told[0][1], told


@pytest.mark.parametrize("game", GAMES)
def test_a_line_looked_at_is_the_line_played(game):
    match, rng, looked = seat_two(game, 23), random.Random(7), 0
    for _ in range(40):
        if match.ended is not None:
            break
        me, first = match.mover, rng.choice(moves_of(match))
        then = [m for m in match.moves_after([first.id], me) if not m.disabled_reason]
        line = [first.id] + ([rng.choice(then).id] if then and not first.chance else [])
        seen = match.ahead(line, me)
        assert seen["played"] >= 1, seen
        for move_id in line[:seen["played"]]:
            if match.mover != me:  # the other side is asked for an answer first
                assert not seen["sure"]
                break
            assert match.act(move_id, me) is None
        if seen["sure"]:
            steps = list(match.seen[me])
            while (steps[-1].by, steps[-1].kind) == ("foe", "alone"):  # the table went on for the other side
                steps.pop()
            assert seen["board"] == (match.board(seat=me) if len(steps) == len(match.seen[me]) else steps[-1].board)
            looked += 1
    assert looked or game == "cats"


@pytest.mark.parametrize("game", GAMES)
def test_a_restart_gives_every_step_again_the_taken_back_ones_too(game, tmp_path):
    """The page and the guest ask for the steps after the last one they have: a match that came back shorter would
    leave both waiting for ever (2026-12-22)."""
    match, rng, undone = seat_two(game, 24), random.Random(8), 0
    for _ in range(40):
        if match.ended is not None:
            break
        me = match.mover
        match.act(rng.choice(moves_of(match)).id, me)
        if match.undo_refusal is None and rng.random() < 0.5:
            undone += match.undo(me) is None
    store.save(match, tmp_path, {"code": "BCDF-2345", "name": "A", "notes": "n"})
    again, guest = store.load(store.sits_at("BCDF-2345", tmp_path)["match"], tmp_path)
    assert guest["notes"] == "n" and (undone or game == "cats")
    assert again.seen == match.seen


def test_a_match_nobody_has_moved_in_is_there_after_a_restart(tmp_path):
    """Opened, left at its first hand, and the server started again: it answered 500 for ever (2026-12-22)."""
    match = seat_two("draft", 3)
    store.save(match, tmp_path)
    assert store.load(match.id, tmp_path)[0].seen == match.seen


def _tools(client: TestClient):
    def call(tool: str, **given) -> str:
        said = client.post("/mcp", headers={"accept": "application/json, text/event-stream"}, json={
            "jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool, "arguments": given}}).json()
        return said["result"]["content"][0]["text"]
    return call


def test_an_ai_sits_down_plays_and_finds_its_seat_after_a_restart(tmp_path, monkeypatch):
    from src.server import guests
    from src.server.main import app
    from src.server.routes import table
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    monkeypatch.setattr(guests, "WAIT_S", 0.2)
    with TestClient(app) as client:
        call = _tools(client)
        page = client.post("/api/table", json={"game": "cats", "guest": "foe", "seed": 4}).json()
        code = page["guest"]["code"]
        assert page["guest"]["name"] is None and call("look", code="BBBB-BBBB").startswith("No seat")
        said = call("sit", code=code.lower(), name="<b>Claude</b>\n" + "x" * 90)
        assert page["id"] not in said and "Cats" in said
        name = client.get(f"/api/table/{page['id']}").json()["guest"]["name"]
        assert name.startswith("<b>Claude</b> x") and len(name) <= 40
        call("note", code=code, text="keep the big cat")
        for _ in range(6):
            now = client.get(f"/api/table/{page['id']}").json()
            if now["turn"] == "you":
                client.post(f"/api/table/{page['id']}/move", json={"move": now["moves"][0]["id"], "at": now["last"]})
            told = call("look", code=code)
            if "YOUR MOVE" in told:
                handle = told.split("YOUR MOVE")[1].splitlines()[1].split("  ")[0]
                assert "Would happen" in call("try_moves", code=code, moves=[handle])
                said = call("play", code=code, moves=[handle], say="mew")
                if said.startswith("Nothing is played yet"):  # it wins much less often than the best: sent again, it is played
                    said = call("play", code=code, moves=[handle], say="mew")
                assert said.startswith("You: ")
        before = client.get(f"/api/table/{page['id']}").json()
        assert before["guest"]["said"]["text"] == "mew"
        table._seated.clear()  # what a restart leaves
        assert "keep the big cat" in call("look", code=code)
        after = client.get(f"/api/table/{page['id']}").json()
        assert after["steps"] == before["steps"] and after["guest"]["name"] == name


@pytest.mark.parametrize("called", ["Nine Fires", "nine-fires", "hearthstone"])
def test_an_ai_finds_a_game_by_its_name_and_by_its_id(called, tmp_path, monkeypatch):
    """The remade Hearthstone got a name of its own (owner, 2026-12-22); its id stayed."""
    from src.server.main import app
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    with TestClient(app) as client:
        call = _tools(client)
        assert "Nine Fires" in call("games") and "Hearthstone" not in call("games")
        said = call("new_match", game=called, against="person")
        assert "Nine Fires" in call("sit", code=said.split("Your code: ")[1].split()[0], name="Claude")


def test_a_watched_match_is_not_the_watchers_to_play(tmp_path, monkeypatch):
    from src.server.main import app
    monkeypatch.setattr(store, "FOLDER", tmp_path)
    with TestClient(app) as client:
        page = client.post("/api/table", json={"game": "cats", "guest": "you", "level": "regular", "seed": 5}).json()
        at = f"/api/table/{page['id']}"
        assert page["watch"] and page["moves"] == [] and page["turn"] == "foe"
        assert client.post(f"{at}/concede", json={"at": 0}).status_code == 403
        handle = "play:" + page["steps"][-1]["board"]["you"]["hand"][0]
        assert client.post(f"{at}/move", json={"move": handle, "at": page["last"]}).json()["late"]


class _Counting(TableGame):
    """A game whose playing out only knows the first move of the line: ``worth`` by move id."""

    def __init__(self, worth):
        self.worth, self.port, self.hand = worth, self, self

    def copied(self):
        copy = _Counting(self.worth)
        copy.made = getattr(self, "made", None)
        return copy

    def redeal(self, game, seat, rng):
        pass

    def decision(self, game):
        from src.ai.core.port import Decision
        return Decision("p1", "main") if getattr(game, "made", None) is None else None

    def legal(self, game, d):
        return [_move(id_) for id_ in self.worth]

    def outcome(self, game):
        return None

    def apply(self, game, move):
        from src.ai.core.port import Result
        game.made = move.id
        return Result(True)

    def play_out(self, game, seat, seed):
        return float(random.Random(f"{seed}{game.made}").random() < self.worth[game.made])


def _move(id_):
    from src.ai.core.port import Action
    return Action(id=id_, kind="play", label=id_)


def test_the_line_that_wins_most_is_named_first_and_a_line_asked_about_is_weighed_to_the_end():
    from src.table.thinking import weigh
    game = _Counting({"poor": 0.2, "fair": 0.5, "good": 0.9, "bad": 0.05})
    lines = [(_move(id_),) for id_ in game.worth]
    fared = weigh(game, game, "p1", lines, 1, tries=400, keep=[lines[3]])
    assert fared[0].line[0].id == "good" and 0.8 < fared[0].mean < 1.0
    asked = next(w for w in fared if w.line == lines[3])
    assert asked.tries == fared[0].tries > next(w for w in fared if w.line == lines[0]).tries


def test_a_line_that_dropped_out_after_lucky_deals_is_not_told_to_win_more_than_the_best():
    """Magic's guests read "best first: wins 24% of 20 ... wins 43% of 7" (2026-12-22): the seven were the easy deals, and the
    best line had won all of them."""
    from src.table.thinking import weigh

    class Easy(_Counting):
        def copied(self):
            return Easy(self.worth)

        def play_out(self, game, seat, seed):
            return float(seed < 7 and (game.made != "worse" or seed > 1))

    game = Easy({"best": 1, "worse": 1, "also": 1})
    fared = weigh(game, game, "p1", [(_move(id_),) for id_ in game.worth], 1, tries=80)
    worse = next(w for w in fared if w.line[0].id == "worse")
    assert fared[0].tries > worse.tries and worse.mean < fared[0].mean


def test_a_game_that_says_how_many_deals_are_enough_is_not_kept_waiting():
    import time

    from src.table.thinking import weigh
    clear, close = _Counting({"good": 0.9, "bad": 0.1}), _Counting({"one": 0.5, "other": 0.5})
    for game, fewest, most in ((clear, 100, 300), (close, 600, 1000)):
        game.enough = 1000
        began = time.monotonic()
        fared = weigh(game, game, "p1", [(_move(id_),) for id_ in game.worth], 1, until=began + 20)
        assert fewest <= sum(w.tries for w in fared) <= most and time.monotonic() < began + 10
        assert game is close or fared[0].line[0].id == "good"


@pytest.mark.parametrize("game", ["minecraft", "yugioh"])
def test_a_guest_can_have_its_own_line_weighed_beside_ours(game):
    from src.table.thinking import think
    match = seat_two(game, 31)
    chair, rng = Seat(match, Guest(new_code())), random.Random(3)
    while not (chair.mine and match.ask(chair.seat) == "main" and len(moves_of(match)) > 3):
        assert match.act(rng.choice(moves_of(match)).id, match.mover) is None
    ids, wrong = chair.meant([moves_of(match)[0].label, "no such thing"])
    assert len(ids) == 1 and "no such thing" in wrong
    own = [tuple(match.ahead(ids, chair.seat)["moves"])]
    said = think(chair, 4.0, own)
    if "WINS" not in said:  # a busy machine plays no deal out in four seconds
        said = think(chair, 40.0, own)
    assert said.count("YOUR LINE") == 1 and "WINS" in said


def test_a_game_with_a_search_of_its_own_is_asked_for_its_odds():
    from src.table.thinking import best, think
    match = seat_two("cats", 4)
    chair, rng = Seat(match, Guest(new_code())), random.Random(3)
    while not (chair.mine and match.ask(chair.seat) == "main" and len(moves_of(match)) > 6):
        assert match.act(rng.choice(moves_of(match)).id, match.mover) is None
    own = (moves_of(match)[-1],)
    fared = best(match.rules, match.game, chair.seat, chair.deck, 1.0, 1, [own])
    assert {w.line[0].id for w in fared} == {m.id for m in moves_of(match)} and len(fared) == len(moves_of(match))
    assert fared[0].tries == max(w.tries for w in fared) and all(0 <= w.mean <= 1 for w in fared)
    # With the time all gone (a busy machine), the line asked about is still told, wherever it stands (2026-12-22).
    for seconds in (1.0, 0.01):
        assert think(chair, seconds, [own]).count("YOUR LINE") == 1


def test_a_guest_is_not_asked_again_only_to_end_its_turn():
    """Every other call of a small model in Hearthstone was nothing but "end" (2026-12-22)."""
    match, rng = seat_two("hearthstone", 12), random.Random(2)
    chair, ended = Seat(match, Guest(new_code())), 0
    while match.ended is None:
        if not chair.mine:
            match.act(rng.choice(moves_of(match)).id, match.mover)
            continue
        played, _ = chair.make([rng.choice(moves_of(match)).label])
        ended += len(played) == 2
        assert not chair.mine or [a.id for a in moves_of(match)] != ["end"]
    assert ended


def test_a_match_saved_by_two_at_once_is_saved(tmp_path):
    """A guest's move and the end of the bot's turn save the same match: one took the other's file away, and the
    guest's call broke (2026-12-22)."""
    match = seat_two("hearthstone", 3)
    with ThreadPoolExecutor(8) as pool:
        for done in [pool.submit(store.save, match, tmp_path, {"code": "BCDF-2345"}) for _ in range(400)]:
            done.result()
    assert store.load(store.sits_at("BCDF-2345", tmp_path)["match"], tmp_path) is not None


@pytest.mark.parametrize("game", GAMES)
def test_a_step_points_at_no_card_only_its_mover_sees(game):
    """The words of a step hid the card and its ``source`` or ``targets`` held the card's id, which in some games says
    which card it is: a cat led under a blanket, a door laid unseen (2026-12-22)."""
    for seed in range(24, 27):
        match, rng = seat_two(game, seed), random.Random(seed)
        for _ in range(60):
            if match.ended is not None:
                break
            move, mover = rng.choice(moves_of(match)), match.mover
            reader = next(s for s in match.seats if s != mover)
            told, known, own = len(match.seen[reader]), set(match.board(seat=reader)["cards"]), set(match.board(seat=mover)["cards"])
            assert match.act(move.id, mover) is None
            own |= set(match.board(seat=mover)["cards"])
            for step in match.seen[reader][told:]:
                if step.by == "foe":
                    assert not {step.source, *step.targets} & (own - known - set(step.board["cards"])), (move.label, step.label)


def test_a_card_put_back_before_the_first_turn_is_not_named_to_the_other_side():
    """The other side read which cards of an opening hand went back under the deck (2026-12-22)."""
    match = seat_two("clankers", 21)
    while match.now.moves[0].kind != "back under":
        assert match.act(moves_of(match)[0].id, match.mover) is None
    move, reader = match.now.moves[0], next(s for s in match.seats if s != match.mover)
    name = match.board(seat=match.mover)["cards"][move.source]["name"]
    assert name in move.label and match.act(move.id, match.mover) is None
    assert match.seen[reader][-1].kind == "back under" and name not in match.seen[reader][-1].label


def test_a_card_that_breaks_in_a_hand_is_not_named_to_the_other_side(monkeypatch):
    """Both sides were told its name, whether it was skipped or its move taken back (2026-12-22)."""
    from src.engine import faults
    from src.engine.hearthstone_core import CARDS
    monkeypatch.setenv("HYPERDRAFT_STRICT", "0")
    match = Match("3" * 16, type(setup("hearthstone", 1))("hearthstone", ("Hunter", "Paladin"), 0, "regular", 3, {}, 1))
    traps, rng, hand = [d.name for d in CARDS.values() if d.is_trap], random.Random(0), match.rules.hand
    while True:
        secret = [(m, t) for m in moves_of(match) for t in traps if m.kind == "burn" and t in m.label]
        if secret:
            break
        match.act(rng.choice(moves_of(match)).id, match.mover)
        assert match.ended is None, "no secret was held"
    (move, name), mover = secret[0], match.mover
    reader, real, told = next(s for s in match.seats if s != mover), hand.apply, {s: len(match.seen[s]) for s in match.seats}
    said = lambda seat: [s.label for s in match.seen[seat][told[seat]:] if s.kind == "fault"]

    monkeypatch.setattr(hand, "apply", lambda game, a: 1 / 0 if a.id == move.id else real(game, a))
    assert "broke" in match.act(move.id, mover)
    assert said(reader) and not any(name in words for words in said(reader))

    def trips(game, a):
        try:
            1 / 0
        except ZeroDivisionError:
            faults.skip(name, "effect", 99)
        return real(game, a)

    told = {s: len(match.seen[s]) for s in match.seats}
    monkeypatch.setattr(hand, "apply", trips)
    assert match.act(next(m for m in moves_of(match) if name not in m.label and m.kind != "end_turn").id, mover) is None
    assert any(name in words for words in said(mover))
    assert said(reader) and not any(name in words for words in said(reader))


@pytest.mark.parametrize("said", ["keep", '["keep"]', "`keep`", '"keep"', "[keep]", "Keep"])
def test_a_handle_is_known_without_its_brackets(said):
    """At a draft the AI had learnt to say `begin`; in the match `keep` was refused every time, and it said it again (2026-12-22)."""
    match = seat_two("draft", 3)
    chair = Seat(match, Guest("BCDF-2345"))
    while not chair.mine:
        match.foe_step()
    ids, wrong = chair.meant([said])
    assert wrong is None and ids == ['["keep"]']


def test_a_bare_handle_that_could_be_two_moves_is_none():
    from src.table import telling
    from src.ai.core.port import Action
    moves = [Action('["cast","c1",["c2"]]', "One", "cast"), Action('["cast",["c1"],"c2"]', "Two", "cast"), Action('["pass"]', "Pass", "pass")]
    assert telling.find(moves, "cast,c1,c2") is None and telling.find(moves, '["cast", "c1", ["c2"]]') is None
    assert telling.find(moves, "pass").label == "Pass" and telling.find(moves, "") is None
    assert "One" in telling.no_move(moves, "cast,c1,c2") and "Two" in telling.no_move(moves, "cast,c1,c2")


@pytest.mark.parametrize("game", ["draft", "finance"])
def test_every_move_has_a_handle_of_its_own_and_loose_names_find_the_one_they_can_mean(game):
    """Haiku wrote ["play","c3",[]] with a bracket or a quote wrong, or as play:c3, and one call in five moved nothing (2026-12-22)."""
    from src.table import telling
    match, rng, loose = seat_two(game, 8), random.Random(5), 0
    for _ in range(150):
        if match.ended is not None:
            break
        moves = match.legal(match.mover)
        for m in moves:
            assert [x for x in moves if telling.short(x.id) == telling.short(m.id)] == [m] and telling.find(moves, telling.short(m.id)) is m
            start = ":".join(telling.short(m.id).split(":")[:2])
            if ":" in start and not m.disabled_reason:
                alike = [x for x in moves if not x.disabled_reason and telling.short(x.id).split(":")[:2] == start.split(":")]
                loose += len(alike) == 1
                assert telling.find(moves, start) is (m if len(alike) == 1 else next((x for x in moves if telling.short(x.id) == start), None))
        assert match.act(rng.choice(moves_of(match)).id, match.mover) is None
    assert loose > 20


@pytest.mark.parametrize("game", GAMES)
def test_who_takes_the_first_line_move_by_move_comes_to_the_end_of_its_turn(game):
    """In Finance's opening the advice marked a card for the swap, then marked it back, for ever (2026-12-22)."""
    from src.table.thinking import best
    match, turns, moves = seat_two(game, 7), 0, 0
    while match.ended is None and turns < 4:
        seat, able = match.mover, moves_of(match)
        deck = match.setup.decks[match.seats.index(seat)]
        look = lambda seconds: best(match.rules, match.game, seat, deck, seconds, moves)
        line = (look(0.3) or look(6))[0].line if len(able) > 1 else able[:1]  # a busy machine finds none in so short a time
        assert match.act(line[0].id, seat) is None
        turns, moves = (turns, moves + 1) if match.mover == seat else (turns + 1, 0)
        assert moves < 60, [step.label for step in match.steps[-8:]]


def test_news_of_a_row_the_deals_do_not_agree_on_says_who_may_leave_it():
    """A preview with chance in it told a guest that a whole row was "out of sight" (2026-12-22)."""
    cards = {i: {"name": i.title()} for i in ("imp", "cub", "owl")}
    before = {"you": {"units": ["owl"]}, "foe": {"units": ["imp", "cub"]}, "cards": cards}
    unsure = {"unsure": True}
    after = {"you": {"units": []}, "foe": {"units": unsure}, "cards": cards}
    assert [line.split("] ")[1] for line in telling.changes(before, after)] == [
        "Owl: your units -> out of sight", "Imp: may leave their units", "Cub: may leave their units"]
    after = {"you": {"units": ["owl"]}, "foe": {"units": [unsure, "cub"]}, "cards": cards}
    assert [line.split("] ")[1] for line in telling.changes(before, after)] == ["Imp: may leave their units"]
