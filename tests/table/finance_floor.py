"""Set a Finance floor for a test: whose Traders stand there, what is in hand, how much Cash there is."""
from __future__ import annotations

import random

from src.ai.finance.port import PORT
from src.cards.finance import floor as cards  # noqa: F401  (fills CARDS)
from src.engine import finance_core as C
from src.engine.finance_core import CARDS, Floor, Piece


def table(mine: list = (), theirs: list = (), hand: list[str] = (), cash: int = 10, *, capital: tuple[int, int] = (30, 30),
          tape: list[int] | None = None, library: list[str] = ("Day Trader",) * 9, their_library: list[str] = ("Day Trader",) * 9,
          hidden: list[str] = (), discard: list[str] = ()) -> Floor:
    """Seat 0 is on the move on turn 3. A Trader is its name, or (name, debt); it has been there a turn, and its Debt
    too. ``library`` is written top first; ``hidden`` are the other seat's face-down orders."""
    f = Floor()
    f.log, f.phase, f.turn, f.day = [], "main", 3, 1
    f.tape = [1, *(tape or [1, 1, 1, 1])] + [1] * 40
    n = 0

    def cid() -> str:
        nonlocal n
        n += 1
        return f"s9c{n:02d}"

    for seat, row in ((0, mine), (1, theirs)):
        s = f.seats[seat]
        s.capital = capital[seat]
        for entry in row:
            name, debt = entry if isinstance(entry, tuple) else (entry, 0)
            p = Piece(cid(), CARDS[name], seat, seat)
            p.new, p.debt = False, debt
            (s.fixtures if p.card.kind == C.FIXTURE else s.floor).append(p)
        s.library = [(cid(), CARDS[name]) for name in reversed(library if seat == 0 else their_library)]
    me = f.seats[0]
    me.cash = me.cash_most = cash
    me.hand = [(cid(), CARDS[name]) for name in hand]
    me.discard = [(cid(), CARDS[name]) for name in discard]
    f.seats[1].hidden = [Piece(cid(), CARDS[name], 1, 1) for name in hidden]
    return f


def at(f: Floor, name: str, seat: int | None = None, nth: int = 0) -> Piece | None:
    """The Trader or fixture of that name (on ``seat``'s side)."""
    found = [p for i, s in enumerate(f.seats) for p in s.floor + s.fixtures if p.card.name == name and seat in (None, i)]
    return found[nth] if nth < len(found) else None


def do(f: Floor, *move) -> None:
    """Make a move that must be legal, cards and Traders by name: ``do(f, "play", "Short Sale", "Fox")``."""
    kind, *rest = move
    seat = C.to_move(f)
    if kind == "play":
        held = next(cid for cid, card in f.seats[seat].hand if card.name == rest[0])
        aims = tuple(x.id if isinstance(x, Piece) else next(
            [p.id for i in (1 - seat, seat) for p in f.seats[i].floor + f.seats[i].fixtures + f.seats[i].hidden
             if p.card.name == x] + [cid for cid, card in f.seats[seat].discard if card.name == x]
            for _ in (0,))[0] for x in rest[1:])
        made = ("play", held, aims)
    elif kind in ("borrow", "repay"):
        made = (kind, rest[0].id if isinstance(rest[0], Piece) else at(f, rest[0], seat).id, rest[1])
    elif kind == "use":
        made = ("use", at(f, rest[0], seat).id, tuple(at(f, x, seat).id for x in rest[1:]))
    elif kind in ("send", "back", "unblock"):
        made = (kind, at(f, rest[0], seat).id)
    elif kind == "block":
        made = ("block", at(f, rest[0], seat).id, at(f, rest[1], 1 - seat).id)
    elif kind == "pick":
        made = ("pick", [card.name for _, card in f.ask.options].index(rest[0]))
    else:
        made = (kind,)
    assert made in [m for m, _ in C.legal(f)], f"{move} is not a move now: {[m for m, _ in C.legal(f)]}"
    assert C.apply(f, made) is None


def attack(f: Floor, *names: str, blocks: dict[str, str] | None = None) -> None:
    """Seat 0 attacks with ``names``; ``blocks`` is attacker -> blocker."""
    for name in names:
        do(f, "send", name)
    do(f, "fight")
    if f.phase == "block":
        for attacker, blocker in (blocks or {}).items():
            do(f, "block", blocker, attacker)
        do(f, "done")


def evenings(f) -> dict[tuple[int, int], tuple[int | None, int, bool]]:
    """For a seat and a day of the ones shown: the Rate its Debt is paid at that evening (None: it owes nothing), what is paid, and
    whether it has nothing left by then, when both sides only end their turns."""
    g, found = f.copied(), {}
    g.quiet = True
    while g.winner is None and g.day < f.day + C.TAPE_SHOWN:
        seat, day, paid = g.active, g.day, g.seats[g.active].paid
        g.log = []
        do(g, "end")
        found[seat, day] = (next((e["rate"] for e in g.log if e["what"] == "bill"), None), g.seats[seat].paid - paid, g.seats[seat].capital <= 0)
    return found


def go(f: Floor, *moves: tuple) -> Floor:
    for move in moves:
        do(f, *move)
    return f


def struck(f: Floor, *names: str, **blocks: str) -> Floor:
    """The floor after this attack; ``blocks`` is attacker = blocker, a name of two words with an underscore."""
    attack(f, *names, blocks={k.replace("_", " "): v for k, v in blocks.items()})
    return f


def wander(seed: int, a: str, b: str, turns: int):
    """A match of random moves from the first turns on, before each of them: the floor, and what may be done there."""
    f, rng = C.new_floor(seed, (cards.deck(a), cards.deck(b))), random.Random(seed)
    while f.winner is None and f.turn < turns:
        listed = [a for a in PORT.legal(f, PORT.decision(f)) if not a.disabled_reason]
        yield f, listed, rng
        made = [a for a in listed if a.kind not in ("end", "back", "unblock")]
        assert PORT.apply(f, rng.choice(made if made and rng.random() < .8 else listed)).ok


def capital(f: Floor) -> tuple[int, int]:
    return f.seats[0].capital, f.seats[1].capital


def hand(f: Floor, seat: int = 0) -> list[str]:
    return [card.name for _, card in f.seats[seat].hand]


def size(f: Floor, name: str, seat: int | None = None) -> tuple[int, int]:
    p = at(f, name, seat)
    return f.attack(p), f.health(p)
