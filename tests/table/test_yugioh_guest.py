"""What a visiting AI is told at a duel, and how its lines are played."""
from __future__ import annotations

import random
from dataclasses import replace

import pytest

from src.ai.yugioh import guide, sense
from src.ai.yugioh.port import HAND, SEATS, DuelGame
from src.engine import yugioh_core as Y
from src.table.game import Setup
from src.table.games.yugioh import GAME
from src.table.guest import Guest, Seat
from src.table.match import Match
from src.table.thinking import best, think
from tests.yugioh_scene import Scene


def at_the_table(s: Scene) -> tuple[Match, Seat]:
    """A match that stands as the scene does, with a guest in seat 0 and Hard across."""
    match = Match("0" * 16, Setup("yugioh", ("warrior", "goat"), None, "hard", 1, guest=0))
    s.d.plain, s.d.silent = False, frozenset((0,))
    game = DuelGame(s.d)
    match._game = game
    match.now = replace(match.now, game=game, mover=SEATS[s.d.ask.seat], moves=HAND.legal(game, HAND.decision(game)))
    match._listed = match.now.moves
    return match, Seat(match, Guest("BCDF-2345"))


def reads(game: DuelGame, seat: str) -> list:
    """All that is told of a position, made as if ``game`` were the truth."""
    foe = SEATS[1 - SEATS.index(seat)]
    board = GAME.board(game, seat)
    said = [GAME.tell(board), GAME.hidden(game, seat, foe)]
    if (d := HAND.decision(game)) and d.seat == seat:
        lines = GAME.lines(game, seat, "", 60.0, 3)
        said += [GAME.listed(HAND.legal(game, d)), [[a.id for a in line] for line in lines], [GAME.line(line) for line in lines],
                 [GAME.try_line(game, seat, line, 5) for line in lines], [a.id for a in GAME.sure(game, seat, 1.0, 3)]]
    return said


@pytest.mark.parametrize("seed, decks", [(1, ("goat", "burn")), (2, ("warrior", "monarch")), (3, ("dragon", "goat"))])
def test_a_guest_reads_the_same_whatever_is_hidden(seed, decks):
    rng, looked = random.Random(seed), 0
    match = Match("0" * 16, Setup("yugioh", decks, None, "regular", seed, guest=0))
    while match.ended is None and match.game.duel.turn < 14:
        if match.mover != match.guest:
            match.foe_step()
            continue
        truth = match.game
        if truth.duel.ask.kind == "main" and rng.random() < 0.3 or truth.duel.ask.kind == "respond":
            looked += 1
            told = reads(truth, match.guest)
            for n in range(2):
                other = truth.copied()
                Y.redeal(other.duel, 0, random.Random(n), sense.guess)
                assert reads(other, match.guest) == told
        listed = [m for m in match.legal(match.guest) if not m.disabled_reason]
        assert match.act(rng.choice(listed).id, match.guest) is None
    assert looked > 2


def test_a_line_goes_on_after_they_let_a_move_happen():
    """With one card of theirs face-down every move of a guest's turn was a call of its own (2026-12-22)."""
    s = Scene(mine=["Luster Dragon"], hand=["Mirror Force", "Marauding Captain"], their_backs=["Pot of Greed"], their_deck=["Bottomless Trap Hole", "Mirror Force"])
    match, chair = at_the_table(s)
    line = ["summon:Marauding Captain:", "attack:Luster Dragon:", "attack:Marauding Captain:", "set:Mirror Force:", "end::"]
    played, stopped = chair.make(line)
    calls = 0
    while match.mover != chair.seat and chair.rest:
        assert match.foe_step()
        assert match.seen[chair.seat][-1].kind == "pass"
        more, stopped = chair.answered()
        played, calls = played + more, calls + 1
    assert len(played) == 5 and stopped is None and calls >= 2


def test_a_line_waits_where_a_face_down_monster_was_turned_up():
    s = Scene(mine=["Luster Dragon", "Marauding Captain"], theirs=["Man-Eater Bug/set", "Sangan/set"], their_backs=["Pot of Greed"], their_deck=["Mirror Force"])
    match, chair = at_the_table(s)
    played, stopped = chair.make(["attack:Luster Dragon:their Sangan", "attack:Marauding Captain:their Man-Eater Bug"])
    while match.mover != chair.seat:
        assert match.foe_step()
    more, stopped = chair.answered()
    assert len(played + more) == 1 and "look again" in (stopped or "")


def test_a_line_waits_when_they_answered_and_then_let_it_happen():
    """One trap was turned up, the next was let lie, and the line went on as if there had been none (2026-12-22)."""
    s = Scene(mine=["Luster Dragon"], hand=["Marauding Captain"], their_backs=["Dimension Wall", "Waboku"], their_deck=["Pot of Greed"])
    match, chair = at_the_table(s)
    played, _ = chair.make(["attack:Luster Dragon:", "end::"])
    answer = next(m.id for m in match.legal(match.mover) if "Dimension Wall" in m.label)
    assert match.act(answer, match.mover) is None
    while match.mover != chair.seat:
        assert match.act("pass::", match.mover) is None
    assert match.seen[chair.seat][-1].kind == "pass"
    more, stopped = chair.answered()
    assert len(played) == 1 and more == [] and "they answered" in (stopped or "")


@pytest.mark.parametrize("scene, verb, rest", [
    (dict(theirs=["Sangan", "Luster Dragon"], hand=["Lava Golem", "Trade-In"]), "call", 1),
    (dict(mine=["Sangan"], hand=["Mobius the Frost Monarch", "Trade-In"], backs=["Mirror Force"], their_backs=["Pot of Greed"], their_deck=["Trade-In"]), "summon", 2),
])
def test_a_line_leaves_out_what_the_table_answers_by_itself(scene, verb, rest):
    """2026-12-24: which two of two Lava Golem takes is asked of nobody, and a line that said it stopped there."""
    match, chair = at_the_table(Scene(**scene))
    lines = [line for line in GAME.lines(match.game, chair.seat, "", 60.0, 1) if line[0].kind == verb and len(line) > rest]
    assert lines
    for line in lines[:3]:
        assert 0 < GAME.try_line(match.game, chair.seat, line, 3) < 1
        fresh, again = at_the_table(Scene(**scene))
        played, stopped = again.make([a.id for a in line])
        while fresh.mover not in (again.seat, None) and again.rest and fresh.foe_step():
            more, stopped = again.answered()
            played += more
        assert len(played) == len(line) and stopped is None, (stopped, [a.id for a in line])


def test_a_sure_win_is_told_first():
    s = Scene(mine=["Luster Dragon"], hand=["Smashing Ground"], theirs=["Spirit Reaper"], their_backs=["Trade-In"], their_deck=["Trade-In"], life=(8000, 1900))
    match, chair = at_the_table(s)
    first = best(GAME, match.game, chair.seat, chair.deck, 1.0, 1)[0]
    assert first.sure and first.line[0].id == "play:Smashing Ground:their Spirit Reaper"
    assert "1. WINS THIS TURN whatever they hold or answer: Play Smashing Ground on Spirit Reaper" in think(chair, 1.0)


def test_no_line_leaves_them_a_win_that_lies_open():
    """The quick players that play a line on miss some of these, and it was told as good."""
    s = Scene(mine=["Lava Golem"], up=["their Wave-Motion Cannon"], hand=["Mystical Space Typhoon", "Marauding Captain"], life=(1700, 6500))
    s.d.spell("their Wave-Motion Cannon").mark = 1
    end = (("end", "", ()),)
    assert guide.dead(s.d, end, 600)
    lines = guide.turns(s.d, 0, random.Random(1), 8, lambda: False)
    assert lines and not any(guide.dead(s.d, line, 600) for line in lines)
    assert all(("play", "Mystical Space Typhoon", ("their Wave-Motion Cannon",)) in line for line in lines if line[-1][0] == "end")


def test_doing_one_thing_and_no_more_is_among_the_lines():
    """Burn before Thousand-Eyes Restrict was offered to do nothing or to lay down its whole hand; the best turn, laying down one
    card, was left out (2026-12-22)."""
    hand = ["Messenger of Peace", "Chain Strike", "Compulsory Evacuation Device", "Giant Germ", "Ring of Destruction"]
    s = Scene(theirs=["Thousand-Eyes Restrict", "Breaker the Magical Warrior", "Man-Eater Bug"], hand=hand, life=(3800, 5500),
              their_backs=["Dust Tornado", "Scapegoat"], their_hand=["Sinister Serpent", "Sangan", "Heavy Storm"])
    one = [(("set", card, ()), ("end", "", ())) for card in hand]
    wins = {line: sum(guide.fares(s.d, 0, line, n) for n in range(150)) for line in one}
    for seed in range(3):
        assert max(wins, key=wins.get) in guide.turns(s.d, 0, random.Random(seed), 8, lambda: False)


def test_a_card_that_only_draws_is_played_before_anything_else():
    """The first line held Pot of Greed back for two turns, one point ahead of the lines that played it: they were finished by the quick
    player, the others chosen to their end (2026-12-22)."""
    s = Scene(mine=["Dekoichi the Battlechanted Locomotive"], theirs=["Sangan/set"], hand=["Mirror Force", "Gravekeeper's Spy", "Pot of Greed"], their_deck=["Heavy Storm"])
    pot = ("play", "Pot of Greed", ())
    assert guide.turns(s.d, 0, random.Random(1), 8, lambda: False) == [(pot,)]
    s.do("attack", "Dekoichi the Battlechanted Locomotive", "their Sangan")
    while s.asked != (0, "main"):
        Y.take(s.d, Y.moves(s.d)[0])
    assert s.d.phase == "battle"
    lines = guide.turns(s.d, 0, random.Random(1), 8, lambda: False)
    assert lines and all(line[-1] == pot for line in lines)


def turn_begins(**scene) -> tuple[Match, Seat]:
    return at_the_table(Scene(first=1, **scene).do("end"))


def test_messenger_of_peace_is_paid_for_or_let_go():
    """100 a turn were taken without a word, also from someone who wanted to be rid of it and strike."""
    match, _ = turn_begins(up=["Messenger of Peace"], mine=["Vorse Raider"], life=(8000, 5000))
    pay, let_go = match.legal(SEATS[0])
    assert [pay.label, let_go.label] == ["Pay 100 for Messenger of Peace", "Let Messenger of Peace go"]
    assert match.steps[-1].board["asks"] is None and GAME.board(match.game, SEATS[0])["asks"]["what"] == "pay 100"
    after = [match.preview(m.id, SEATS[0])["board"] for m in (pay, let_go)]
    assert [b["you"]["life"] for b in after] == [7900, 8000]
    assert ["Messenger of Peace" in b["you"]["grave"] for b in after] == [False, True]
    assert match.act(let_go.id, SEATS[0]) is None
    assert any(m.kind == "attack" for m in match.legal(SEATS[0]))


def test_sinister_serpent_comes_back_when_you_say_so():
    match, _ = turn_begins(grave=["Sinister Serpent"])
    assert [m.label for m in match.legal(SEATS[0])] == ["Take Sinister Serpent back to hand", "Leave Sinister Serpent in the graveyard"]
    assert match.act("pick:Sinister Serpent:", SEATS[0]) is None
    assert GAME.board(match.game, SEATS[0])["you"]["grave"] == ["Sinister Serpent"]


@pytest.mark.parametrize("level", ["regular", "hard"])
@pytest.mark.parametrize("scene, pays", [
    ({"mine": ["Blue-Eyes White Dragon"], "life": (8000, 2500)}, False),    # its own Dragon wins now
    ({"theirs": ["Vorse Raider", "Luster Dragon"], "life": (1500, 8000)}, True)])
def test_the_bot_lets_messenger_of_peace_go_when_it_holds_back_its_own(level, scene, pays):
    game = DuelGame(Scene(up=["Messenger of Peace"], first=1, **scene).do("end").d)
    said = GAME.bot(SEATS[0], "burn", level, 1).decide(game, HAND.decision(game), GAME.port)
    assert said.id == f"pick:Messenger of Peace:{'yes' if pays else ''}"


def test_a_guest_is_told_both_answers():
    match, _ = turn_begins(up=["Messenger of Peace"], mine=["Vorse Raider"], theirs=["Luster Dragon"], life=(8000, 5000))
    first = {line[0].id for line in GAME.lines(match.game, SEATS[0], "burn", 2.0, 3)}
    assert first == {"pick:Messenger of Peace:yes", "pick:Messenger of Peace:"}
