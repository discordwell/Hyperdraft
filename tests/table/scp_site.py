"""A position of SCP laid for a test: `site` is a fresh deal, `At` a turn with just the cards that are named."""
from __future__ import annotations

from dataclasses import replace

from src.ai.scp.port import Game
from src.cards.scp.site import DECKS, FRONT
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, THIEVES, Site
from src.table.games.scp import GAME


NOBODY = [replace(DECKS[d].boss, key="nobody", name="Nobody", text="", on={}) for d in ("corridor", "graves")]
"""Leaders who change nothing."""


def site(guards: str = "corridor", thieves: str = "graves", seed: int = 1) -> Site:
    g, t = DECKS[guards], DECKS[thieves]
    return C.deal((g.boss, list(g.cards)), (t.boss, list(t.cards)), seed, FRONT)


def pass_turn(s: Site) -> None:
    s.do(("end",))
    while s.to_move() is not None and s.to_move()[1] == "drop":
        s.do(s.moves()[-1])


class At:
    """A turn of the thieves, or of the guards, with these cards about. A cell is "card heat door door+", the first door outside,
    a + where it is closed. Whoever is not led by a leader among ``posts`` or ``crew`` is led by nobody."""

    def __init__(self, *cells: str, hand: str = "", theirs: str = "", crew: str = "", posts: str = "", money: int = 20, their_money: int = 20, acts: int = 3, guards: bool = False, office: str = "", stolen: str = "", locked: str = "", gone: str = "", old: int = 1):
        """``hand``, ``money`` and ``crew`` are the thieves', ``theirs``, ``their_money`` and ``posts`` the guards'."""
        s = self.s = site()
        if not guards:
            pass_turn(s)
        self.ids: dict[str, list[int]] = {}
        s.hand, s.gone, s.won, s.score, s.money, s.acts, s.once = [[], []], [[], []], [[], []], [0, 0], [their_money, money], acts, set()
        s.table = [self.make(posts), self.make(crew)]
        for table, nobody in zip(s.table, NOBODY):
            if not any(s.cards[c].kind == C.BOSS for c in table):
                s.cards = (*s.cards, nobody)
                table.append(len(s.cards) - 1)
        s.hand = [self.make(theirs), self.make(hand)]
        s.gone[THIEVES] = self.make(gone)
        s.deck = [self.make("zero " * 20, False), self.make("sato " * 20, False)]
        for side, keys in ((THIEVES, stolen), (GUARDS, locked)):
            for c in self.make(keys):
                s.score_up(side, c)
        for place, said in enumerate(cells, 1):
            if said:
                key, heat, *doors = said.split()
                s.cells[place] = C.Cell(self.make(key)[0], int(heat), self.doors(doors), s.turn - old)
        s.cells[0].doors[:0] = self.doors(office.split())

    def make(self, keys: str, named: bool = True) -> list[int]:
        those = keys.split()
        made = list(range(len(self.s.cards), len(self.s.cards) + len(those)))
        self.s.cards = (*self.s.cards, *(C.BOOK[key] for key in those))  # a tuple: the compiled rules take nothing else
        for key, c in zip(those, made):
            if named:
                self.ids.setdefault(key, []).append(c)
        return made

    def doors(self, said: list[str]) -> list[int]:
        made = [self.make(k.rstrip("+"))[0] for k in said]
        self.s.shut |= {c for c, k in zip(made, said) if k.endswith("+")}
        return made

    def id(self, key: str) -> int:
        return next(i for i, c in enumerate(self.s.cards) if c.key == key) if key == "front" else self.ids[key][0]

    def move(self, *move) -> tuple:
        verb, *rest = move
        return (verb, *(self.id(x) if isinstance(x, str) else x for x in rest))

    def can(self, *move) -> bool:
        return self.move(*move) in self.s.moves()

    def do(self, *moves) -> "At":
        for m in moves:
            m = self.move(*(m if isinstance(m, tuple) else (m,)))
            assert m in self.s.moves(), (m, self.s.moves())
            self.s.do(m)
        return self

    def run(self, place: int, *moves) -> "At":
        return self.do(("run", place), *moves)

    def play(self, key: str, *aim) -> "At":
        return self.do(("play", key, *aim))

    def pick(self, answer) -> "At":
        self.s.do(("pick", self.id(answer) if isinstance(answer, str) else answer))
        return self

    def end(self) -> "At":
        pass_turn(self.s)
        return self

    # what stands there afterwards
    def cards(self, side: int = THIEVES) -> int:
        return len(self.s.hand[side])

    def where(self, key: str) -> str:
        s, c = self.s, self.id(key)
        for name, zones in (("hand", s.hand), ("gone", s.gone), ("won", s.won), ("table", s.table), ("deck", s.deck)):
            if any(c in z for z in zones):
                return name
        return next((f"{'cell' if c == cell.card else 'door'} {p}" for p, cell in enumerate(s.cells) if c == cell.card or c in cell.doors), "")

    def heat(self, place: int) -> int:
        return self.s.cells[place].heat

    def strong(self, key: str) -> int:
        return self.s.strength(self.id(key), 1)

    def known(self, key: str) -> bool:
        return not self.s.hidden_from(THIEVES, self.id(key))

    def board(self, seat: str = "thieves") -> dict:
        return GAME.board(Game(self.s), seat)

    @property
    def points(self) -> int:
        return self.s.score[THIEVES]

    @property
    def lost(self) -> bool:
        return self.s.over == (GUARDS, "burned out")


FIVE = "cross " * 5
"""Five cards in the thieves' hand that do nothing when they burn."""
