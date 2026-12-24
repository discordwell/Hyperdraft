"""The numbers that stand on SCP's table (`src/table/games/scp.py`), each next to the move that shows whether it is true."""
from __future__ import annotations

import pytest

from src.ai.scp.port import HAND, Game
from src.cards.scp.site import SITES
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, MONSTER, ORDER, THIEVES
from src.table.games.scp import GAME
from tests.ai.scp.test_rules import hold, is_door, laid, site


def seen(s, seat="guards"):
    return GAME.board(Game(s), seat)


def in_play(s, side: int, name: str) -> int:
    """A card called ``name`` put on ``side``'s table, out of nowhere."""
    s.cards = (*s.cards, next(c for c in C.BOOK.values() if c.name == name))  # a tuple: the compiled rules take nothing else
    s.table[side].append(len(s.cards) - 1)
    return len(s.cards) - 1


# The hand said 2 on a door that Warden Vela Cross closed for nothing (2026-12-23).
@pytest.mark.parametrize("deck", [d.key for d in SITES])
def test_a_door_in_the_hand_says_what_closing_it_will_take(deck):
    s = site(deck)
    door = hold(s, GUARDS, is_door("wall"))
    s.money[GUARDS] = 20
    told = seen(s)["cards"][f"k{door}"]
    laid(s, hold(s, GUARDS, lambda card: card.kind != MONSTER and not card.door), 3, 0, door)
    s.do(("run", 3))
    assert s.to_move() == (GUARDS, "close")
    s.do(("close",))
    assert 20 - s.money[GUARDS] == told["cost"]
    assert (told["cost"] != told["printed"]) == bool(told["cost_by"]) and set(told["cost_by"]) <= {s.cards[s.table[GUARDS][0]].name}


# A lie at no heat burned nothing at all, and nothing on the table said why (The Crowded Safehouse, 2026-12-23).
def test_a_lie_says_what_it_takes_and_who_changed_that():
    for name, by in (("The Crowded Safehouse", {"cards": -1}), ("The Hostile Benefactor", {"pays": C.BAIL})):
        for heat in (0, 2):
            s = site()
            in_play(s, THIEVES, name)
            laid(s, hold(s, GUARDS, lambda card: card.kind == ORDER), 2, heat)
            s.money[THIEVES] = 3
            cell = seen(s, "thieves")["cells"][1]
            assert cell["lies_by"] == [{"name": name, **by}]
            before, money = len(s.hand[THIEVES]), s.money[THIEVES]
            s.do(("run", 2))
            took = {"burns": before - len(s.hand[THIEVES]), "money": money - s.money[THIEVES]}
            assert took in [{k: x[k] for k in took} for x in cell["lies"]]


def test_a_card_that_cannot_be_played_says_first_what_one_can_mend():
    s = site()
    dear = hold(s, GUARDS, lambda card: card.kind == ORDER and card.cost > 0)
    why = lambda: next(a.disabled_reason for a in HAND.legal(Game(s), HAND.decision(Game(s))) if a.id == f"no:{dear}")  # noqa: E731
    s.acts, s.money[GUARDS] = 0, 0
    assert why() == f"This costs {s.cards[dear].cost}, and you have 0"  # it said "No actions left"
    s.money[GUARDS] = 20
    assert why() == "No actions left"
