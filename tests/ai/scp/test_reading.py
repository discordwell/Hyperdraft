"""What a visiting AI is helped with at SCP: how likely a laid card is a monster, and its lines played on, by nothing its seat may not know."""
from __future__ import annotations

import random

import pytest

from src.ai.scp import registry
from src.ai.scp.port import HAND, SEATS, Game, move_of, redeal
from src.ai.scp.read import reading
from src.engine.scp_core import GUARDS, MONSTER, THIEVES
from src.table.game import table_game

RULES = table_game("scp")


def places(seed: int, wild: float = .5):
    """The positions of a match played half at random."""
    from src.ai.scp import quick

    game = registry.build_match(seed, *registry.pairings()[seed * 5 % 16], lambda s: None, lambda s: None).game
    r = random.Random(seed)
    while game.site.over is None:
        yield game
        s = game.site
        s.do(r.choice(s.moves()) if r.random() < wild else quick.pick(s, r))
        game.read = None


@pytest.mark.parametrize("seed", range(8))
def test_a_move_means_the_same_in_every_deal_of_what_its_seat_cannot_see(seed):
    """The Burning Elevator named an unseen door by its number: in a deal another door stood there, and nothing burned."""
    for n, game in enumerate(places(seed)):
        s = game.site
        moves = s.moves()
        assert [move_of(HAND.action(s, m).id) for m in moves] == moves
        world = s.clone()
        redeal(world, s.to_move()[0], random.Random(n))
        assert world.moves() == moves


@pytest.mark.parametrize("seed", range(6))
def test_the_thieves_are_told_nothing_that_depends_on_what_lies_there(seed):
    asked = 0
    for n, game in enumerate(places(seed)):
        s = game.site
        if s.to_move()[0] != THIEVES:
            continue
        other = Game(s.clone())
        redeal(other.site, THIEVES, random.Random(n))
        assert reading(s) == reading(other.site)
        assert RULES.odds(game, "thieves") == RULES.odds(other, "thieves")
        assert RULES.unseen(game, "thieves", "guards") == RULES.unseen(other, "thieves", "guards"), "it named those of one deal's hand and deck"
        asked += 1
    assert asked


def test_a_card_they_have_seen_is_no_guess_and_the_rest_are_dealt_as_they_were_read():
    seen = 0
    for n, game in enumerate(places(3)):
        s = game.site
        read = reading(s)
        assert set(read) == set(s.laid())
        for p in s.laid():
            if s.cells[p].card in s.seen:
                assert read[p] == (s.cards[s.cells[p].card].kind == MONSTER)
                seen += 1
        world = s.clone()
        redeal(world, THIEVES, random.Random(n), dict.fromkeys(read, 0.0))
        traps = [p for p in s.laid() if s.cells[p].card not in s.seen]
        others = sum(s.cards[c].kind != MONSTER and c not in s.seen for zone in (s.deck[GUARDS], s.hand[GUARDS]) for c in zone)
        assert others < 4 or all(world.cards[world.cells[p].card].kind != MONSTER for p in traps)
    assert seen


def test_a_line_is_played_on_in_a_deal_and_leaves_the_match_alone():
    for n, game in enumerate(places(2, wild=0)):
        s = game.site
        if n % 20:
            continue
        seat = SEATS[s.to_move()[0]]
        before = HAND.facts(game)
        lines = RULES.lines(game, seat, "", 9, n)
        assert lines and all(line[0].id in {HAND.action(s, m).id for m in s.moves()} for line in lines)
        chance = RULES.try_line(game, seat, lines[0], n)
        assert 0 <= chance <= 1 and chance == RULES.try_line(game, seat, lines[0], n)
        assert HAND.facts(game) == before


def test_what_changed_is_told_in_a_few_lines_and_never_what_lies_in_a_cell():
    said = 0
    for seed in (1, 4):
        last = {}
        for game in places(seed):
            for seat, me in (("guards", GUARDS), ("thieves", THIEVES)):
                board = RULES.board(game, seat)
                told = RULES.changes(last.get(me, board), board)
                last[me] = board
                assert len(told) <= 7
                s = game.site
                hidden = {s.cards[c].name for x in s.cells for c in (x.card, *x.doors) if c >= 0 and s.hidden_from(me, c)}
                seen = {s.cards[c].name for c in range(len(s.cards)) if not s.hidden_from(me, c)}
                assert not [name for name in hidden - seen if name in "; ".join(told)]
                said += len(told)
    assert said


def test_thieves_who_found_the_ocean_get_the_money_to_carry_it_before_they_come_back():
    """They ran at it three times a turn with empty pockets, so guards who left it lying were told 98 of 100 and robbed."""
    from src.ai.scp import quick
    from tests.ai.scp.test_rules import hold, laid, site

    carried = 0
    for seed in range(20):
        s = site("corridor", "redrite", seed)
        ocean = hold(s, GUARDS, lambda card: card.key == "ocean")
        laid(s, ocean, 1, 0)
        s.seen.add(ocean)
        s.money[THIEVES], s.log, turn, r = 1, [], s.turn, random.Random(seed)
        while s.over is None and s.turn == turn:
            s.do(quick.pick(s, r))
        carried += s.cells[1].card < 0
        assert not [e for e in s.log if e["what"] == "stays"]
    assert carried > 10
