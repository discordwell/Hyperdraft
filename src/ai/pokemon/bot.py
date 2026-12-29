"""The Pokémon bots. ``Bot(seat, level, rng)`` answers ``decide(game, decision, port)`` for any decision of its seat.

Hard plays the few moves that ``Policy`` finds worth a look on, in many deals of what it cannot see (``think.weigh``), past
the other side's answer, and makes the one that fares best. Regular looks at the four likeliest in a handful of deals, to the end
of its own turn, and spends no card for nothing (``Bot.wasted``). It is easier by two things a simple player does, and by no
blunder: it fights whoever stands in front (``Effort.front``), and what it lays down or looks for is nearly the best and not
always the best (``Effort.ease``).

Before it thinks, each looks for a win that is sure (``win``): Regular for one of a move or two, Hard for any. Hard also does
not leave its turn open to a win of the other side that lies in sight, while it can (``Bot.spared``).
"""
from __future__ import annotations

import random
from typing import Any, Callable, Optional

from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action, Decision, GamePort
from src.ai.core.seeds import bot_rng
from src.ai.pokemon import win
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.port import PORT, SEATS, Move
from src.ai.pokemon.think import Effort, Tried, comes_to, finds_nothing, likely, line, options, pulls, weigh
from src.ai.pokemon.value import Value
from src.engine.pokemon_core import ITEM, SUPPORTER, Game

EFFORTS = {
    "regular": Effort(wide=4, deals=6, ahead=0, win=300, most=2, plans=1, front=True, ease=0.3),
    "hard": Effort(wide=8, deals=36, ahead=2, win=1500, safe=6000, plans=2, last=4),
}
MEANT = ("attack", "end", "retreat", "ability")  # what Regular does only as the best it sees, never for being nearly as good
CEILING_S = 3.0  # with a clock only: a person is waiting


class Bot:
    def __init__(self, seat: str, level: str, rng: random.Random, effort: Optional[Effort] = None,
                 policy: Optional[Policy] = None, value: Optional[Value] = None):
        self.seat, self.me, self.level, self.rng = seat, SEATS.index(seat), level, rng
        self.budget = effort or EFFORTS[level]
        self.policy, self.value = policy or Policy(), value or Value()
        self.clock: Optional[Callable[[], float]] = None
        self.nodes = 0  # turns played on
        self.tried: list[Tried] = []  # what it weighed for its last move; nothing where it did not have to think
        self.plan: Optional[tuple[Game, win.Line]] = None  # the rest of a sure win, and the position it goes on from
        self.watch: Optional[win.Watch] = None  # its look at the ways to end this turn
        self.sought: tuple = ()  # what it knew when it last looked for one
        self.keeps = (0, "")  # the turn, and the Pokémon worth two Prize cards that is better off in the hand for that long

    def decide(self, game: Game, decision: Decision, port: GamePort) -> Action:
        return PORT.action(game, self.me, self.move(game))

    def move(self, game: Game) -> Move:
        self.tried = []
        if game.mover == self.me and game.phase != "setup" and (sure := self.sure(game)) is not None:
            return sure
        moves = options(game)
        if len(moves) == 1:
            return self.spared(game, [Tried(moves[0], 1.0)])
        tried = self.weighed(game)
        while len(tried) > 1 and (self.gives_up(game, tried[0].move) or self.in_vain(game, tried)):
            del tried[0]
        if self.level == "regular":
            if self.budget.front:
                tried = [t for t in tried if pulls(game, self.me, t.move) is None] or tried
            tried = [t for t in tried if not self.wasted(game, t.move)] or tried
            pool = self.alike(tried)
            self.rng.shuffle(pool)
            while len(pool) > 1 and finds_nothing(game, self.me, pool[0].move, self.rng):
                del pool[0]
            return pool[0].move
        return self.spared(game, tried)

    def sure(self, game: Game) -> Optional[Move]:
        """The next move of a line that wins this turn whatever comes, once such a line is found."""
        if not self.budget.win:
            return None
        line = self.planned(game) or self.found(game)
        if line is None:
            return None
        self.plan = (win.made(win.blind(game, self.me), line[0]), line[1:])
        return line[0]

    def planned(self, game: Game) -> Optional[win.Line]:
        """The rest of the plan, with the cards that came in place of the ones it could not know."""
        plan, self.plan = self.plan, None
        if plan is None or plan[0].turn != game.turn:
            return None
        self.sought = ()  # should it have come otherwise, there is a new one to be found
        names = win.renamed(plan[0], game, self.me)
        line = tuple([tuple([names.get(x, x) for x in move]) for move in plan[1]])
        return line if win.follows(win.blind(game, self.me), self.me, line) else None

    def found(self, game: Game) -> Optional[win.Line]:
        """A look for one, as often as there is something new to go by."""
        s, foe = game.seats[self.me], game.seats[1 - self.me]
        known = (game.turn, len(s.deck), len(s.prizes), s.looked, foe.active and foe.active.id)
        if known == self.sought:
            return None
        self.sought = known
        line = win.winning(game, self.me, self.budget.win, self.budget.most)
        return line if line is not None and len(line) <= self.budget.most else None

    def spared(self, game: Game, tried: list[Tried]) -> Move:
        """The best move, passing over those that leave the turn's end open to a win that lies in sight, while there is a line
        that does not."""
        best = tried[0].move
        if not self.budget.safe or game.mover != self.me or game.turn < 2 or game.phase == "setup":
            return best
        if self.watch is None or self.watch.turn != game.turn:
            self.watch = win.Watch(self.me, game.turn, self.policy, self.budget.safe)
        world = win.blind(game, self.me)
        if self.watch.safe(world, best):
            return best
        line = self.watch.refuge(world)
        if line is None:
            return best
        return next((t.move for t in tried[1:5] if t.won and self.watch.safe(world, t.move)), line[0])

    def alike(self, tried: list[Tried]) -> list[Tried]:
        """The best move and those that are nearly as good: which card is laid down, looked for or given Energy. It never leaves its
        attack out or goes back for it."""
        best = tried[0]
        if not best.won or best.move[0] in MEANT:
            return [best]
        return [best] + [t for t in tried[1:] if t.won and t.mean >= best.mean - self.budget.ease and t.move[0] not in MEANT]

    def gives_up(self, game: Game, move: Move) -> bool:
        """Whether the match is lost by the move itself: Dusknoir falls by its own Cursed Blast, and the other side takes its last Prize card."""
        if move[0] not in ("ability", "attack"):
            return False
        world = win.blind(game, self.me)
        world = win.made(world, move)
        return world.over and world.winner == 1 - self.me

    def in_vain(self, game: Game, tried: list[Tried]) -> bool:
        """Whether the first of them is a search that finds nothing and does not do better than the next all the same: in a match that is
        lost every move is worth the same, and it attacked with a Technical Machine whose cards it knew to be its Prize cards."""
        best = tried[0]
        return best.mean <= tried[1].mean + 0.02 and finds_nothing(game, self.me, best.move, self.rng)

    def wasted(self, game: Game, move: Move) -> bool:
        """A card spent for nothing: one that finds nothing, a Technical Machine nobody then attacks with, one that pulls up a Pokémon
        nobody then attacks, or seven cards drawn out of a deck that hardly has more. A short look does not see that; Hard weighs it (and
        may pull one up to make time)."""
        if move[0] != "play":
            return False
        card = game.cards[move[1]]
        if card.kind not in (ITEM, SUPPORTER) and not card.attacks:
            return False
        if card.name == "Professor's Research" and len(game.seats[self.me].deck) < 9:
            return True
        does, attacks = comes_to(game, self.me, move, self.policy, self.rng)
        for_an_attack = bool(card.attacks) or len(move) > 2 and game.owner(move[2]) != self.me
        return not does or (for_an_attack and attacks < 0.5)

    def weighed(self, game: Game) -> list[Tried]:
        """The moves, best first."""
        if not self.budget.deals:
            return likely(self.policy, game, self.me, options(game))
        late = None
        if self.clock is not None:
            clock, until = self.clock, self.clock() + CEILING_S
            late = lambda: clock() > until  # noqa: E731
        tried, plays = weigh(game, self.me, self.policy, self.value, self.budget, self.rng, late, self.kept(game))
        if tried[0].keeps:  # then the rest of the turn is thought over as one without it
            self.keeps = (game.turn, tried[0].keeps)
            self.nodes += plays
            tried, plays = weigh(game, self.me, self.policy, self.value, self.budget, self.rng, late, self.kept(game))
        self.nodes += plays
        self.tried = tried if plays else []
        return tried

    def kept(self, game: Game) -> str:
        turn, card = self.keeps
        return card if turn == game.turn else ""

    def lines(self, game: Game, most: int) -> list[list[Move]]:
        """Its best moves, best first, each with what it would do after it, up to the first thing that turns up. A sure win
        goes before them all."""
        world = fork_for_seat(game, self.seat, PORT, self.rng)
        lines = [line(world, self.me, t.move, self.policy) for t in self.weighed(game)[:most]]
        sure = win.winning(game, self.me, self.budget.win) if game.mover == self.me and game.phase != "setup" else None
        return [win.shown(game, self.me, sure), *lines][:most] if sure else lines


def make(level: str) -> Callable[[int, str], Any]:
    """The registry's maker of bots of this level."""
    return lambda seed, deck: lambda seat: Bot(seat, level, bot_rng(seed))
