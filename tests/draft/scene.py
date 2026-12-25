"""A position set up by hand, and moves made by card name: how the cube's cards are checked by playing them."""
from __future__ import annotations

from typing import Any

from src.ai.draft.port import HAND, SEATS, DraftGame
from src.cards.cube import BASICS, build
from src.engine import draft_core as D
from src.table.games import _draft_board as view
from src.table.games.draft import GAME

#: A 7/7 with nothing else to it, for others to be tried on.
build({"name": "Vorstclaw", "cost": "{4}{G}{G}", "type": "Creature — Elemental Horror", "text": "", "rarity": "uncommon", "colors": "G",
       "artist": "", "picture": "", "power": "7", "toughness": "7"})


class Scene:
    """Your main phase, turn 9, 20 life each, eight lands of your two colours. Names stand for cards; the second of
    two of a kind is "Name#2"."""

    def __init__(self, hand=(), mine=(), theirs=(), grave=(), library=(), their_hand=(), colours="WU", lands=8,
                 their_lands=0, life=20, their_life=20, their_grave=()):
        g = self.g = D.Game(7)
        g.turn, g.active, g.step, g.log = 9, 0, "main1", []
        for seat, zone, names in (
                (0, "hand", hand), (1, "hand", their_hand), (0, "grave", grave), (1, "grave", their_grave),
                (0, "lib", tuple(library) + ("Plains",) * 20), (1, "lib", ("Forest",) * 20)):
            for name in names:
                oid = D.new_id(g)
                g.obj[oid] = D.Obj(oid, D.card_named(name), seat, zone)
                getattr(g, zone)[seat].append(oid)
        pips = [BASICS[colours[k % len(colours)]] for k in range(lands)]
        for seat, names in ((0, pips), (1, ["Island"] * their_lands), (0, mine), (1, theirs)):
            for name in names:
                card, _, plus = name.partition("+")
                oid = D.new_id(g)
                g.obj[oid] = D.Obj(oid, D.card_named(card), seat, "bf")
                g.obj[oid].since, g.obj[oid].plus = 1, int(plus or 0)
                g.bf.append(oid)
        g.known = (frozenset(g.hand[0]), frozenset(g.hand[1]))
        g.life = [life, their_life]
        self.waits = False      # they have been attacked, and have not said how they block
        D.advance(g)

    def _unblocked(self, move=None) -> None:
        """They let everything through, unless ``block`` came first or ``move`` is an answer of theirs."""
        while self.g.ask is not None and self.g.ask.seat == 1 and (
                self.g.ask.kind == "respond" or self.waits and self.g.ask.kind == "block"):
            if move is not None and move != D.PASS and move in D.moves(self.g):
                break
            if self.g.ask.kind == "block":
                self.waits = False
            D.apply(self.g, ("block", ()) if self.g.ask.kind == "block" else D.PASS)

    # ---------------------------------------------------------------- finding things
    def id(self, name: str, zones=("bf", "hand", "grave", "stack", "exile", "lib")) -> str:
        if name in ("me", "them"):
            return D.PLAYERS[name == "them"]
        if any(it.id == name for it in self.g.stack):
            return name
        name, _, nth = name.partition("#")
        found = [i for z in zones for i, o in self.g.obj.items() if o.zone == z and o.card.name == name]
        return found[int(nth or 1) - 1]

    def obj(self, name: str) -> D.Obj:
        self._unblocked()
        return self.g.obj[self.id(name)]

    def zone(self, name: str) -> str:
        return self.obj(name).zone

    def size(self, name: str) -> tuple[int, int]:
        self._unblocked()
        v = D.seen(self.g, self.id(name, ("bf",)))
        return v.p, v.t

    def has(self, name: str, word: str) -> bool:
        return D.has(self.g, self.id(name, ("bf",)), word)

    def count(self, name: str, seat: int = 0) -> int:
        self._unblocked()
        return sum(1 for i in self.g.bf if self.g.obj[i].card.name == name and self.g.obj[i].ctl == seat)

    def names(self, zone: str, seat: int = 0) -> list[str]:
        self._unblocked()
        return [self.g.obj[i].card.name for i in getattr(self.g, zone)[seat]]

    @property
    def life(self) -> tuple[int, int]:
        self._unblocked()
        return tuple(self.g.life)

    @property
    def ask(self) -> D.Ask:
        self._unblocked()
        return self.g.ask

    # ---------------------------------------------------------------- moving
    def do(self, move: tuple) -> "Scene":
        self._unblocked(move)
        assert self.g.ask is not None, "the game is over"
        assert move in D.moves(self.g) or move[0] in ("attack", "block"), f"{move} is not offered: {D.moves(self.g)[:12]}"
        D.apply(self.g, move)
        return self

    def ways(self, name: str, how: str = "hand") -> list[tuple]:
        if not any(o.card.name == name and o.zone in ("hand", "grave") and o.owner == 1 for o in self.g.obj.values()):
            self._unblocked()
        return [m for m in D.moves(self.g) if m[0] == "cast" and self.g.obj[m[1]].card.name == name and m[2] == how]

    def cast(self, name: str, *at: str, how: str = "hand", x: int = 0, kick: bool = False, mode: int = 0) -> "Scene":
        aims = tuple(None if t is None else self.id(t) for t in at)
        found = [m for m in self.ways(name, how) if m[4] == x and m[5] == kick and m[6] == mode and set(m[3]) == set(aims)
                 and (m[3] == aims or len(aims) > 1)]
        found.sort(key=lambda m: m[3] != aims)
        assert found, f"{name} at {at} cannot be cast: {self.ways(name, how)[:6]}"
        return self.do(found[0])

    def use(self, name: str, *at: str, n: int = 0) -> "Scene":
        return self.do(("act", self.id(name), n, tuple(self.id(t) for t in at)))

    def pick(self, *names) -> "Scene":
        """Answer the open choice: a card's name, True or False, None for "no more", or a word in the option."""
        for name in names:
            options = self.ask.options
            if name in options:
                option = name
            else:
                option = next((o for o in options if o in self.g.obj and self.g.obj[o].card.name == str(name).partition("#")[0]
                               or isinstance(o, tuple) and any(part == name or part in self.g.obj and self.g.obj[part].card.name == name
                                                           for part in o if isinstance(part, str))), None)
                if isinstance(name, str) and name in ("me", "them"):
                    option = self.id(name)
                assert option is not None or name is None, f"{name} is not offered: {options}"
            self.do(("pick", option))
        return self

    def scry(self, *stay: str) -> "Scene":
        """Of the cards looked at these stay on top, the next draw first; the others go under."""
        return self.do(("pick", next(o for o in self.ask.options if [self.g.obj[i].card.name for i in o[1]] == list(stay))))

    def attack(self, *names: str) -> "Scene":
        """Go to combat with these; unblocked unless ``block`` is next."""
        if self.ask.kind == "main":
            self.do(D.PASS)
        self.do(("attack", tuple(self.id(n, ("bf",)) for n in names)))
        self.waits = True
        return self

    def block(self, *pairs: tuple[str, str]) -> "Scene":
        """(their blocker, your attacker) pairs."""
        self.waits = False
        while self.g.ask.kind == "respond" and self.g.ask.seat == 1:
            D.apply(self.g, D.PASS)
        return self.do(("block", tuple((self.id(b, ("bf",)), self.id(a, ("bf",))) for b, a in pairs)))

    def pass_(self, n: int = 1) -> "Scene":
        for _ in range(n):
            self.do(D.PASS)
        return self

    def end(self) -> "Scene":
        """On to the next player's main phase, attacking with nothing."""
        turn = self.g.turn
        while self.g.turn == turn or self.g.ask.kind != "main":
            kind = self.g.ask.kind
            self.do(("attack", ()) if kind == "attack" else ("block", ()) if kind == "block" else D.PASS)
        return self

    def their_turn(self, *attackers: str) -> "Scene":
        """Their main phase, or these of theirs attack you."""
        g = self.g
        g.active, g.step, g.ask, g.passed = 1, "main1", None, 0
        D.advance(g)
        if attackers:
            D.apply(g, D.PASS)
            D.apply(g, ("attack", tuple(self.id(n) for n in attackers)))
        return self


class Table:
    """A scene with you at the board."""

    def __init__(self, scene: Scene, attacks: str = ""):
        """``attacks``: it is their turn, and this creature of theirs attacks you."""
        g = (scene.their_turn(attacks) if attacks else scene).g
        self.scene, self.game = scene, DraftGame(g, (0,))

    def moves(self) -> dict[str, Any]:
        return {a.id: a for a in HAND.legal(self.game, HAND.decision(self.game))}

    def do(self, words: str) -> list:
        """Make the move whose id or label this is, and say what happened."""
        a = next(a for a in self.moves().values() if words in (a.id, a.label))
        assert a.disabled_reason is None, a.disabled_reason
        assert GAME.hand.apply(self.game, a).ok
        return self.game.told.pop(SEATS[0], [])

    @property
    def board(self) -> dict[str, Any]:
        return view.board(self.game, SEATS[0])

    @property
    def fight(self) -> dict[str, Any]:
        return self.board["combat"]

    def named(self, name: str) -> str:
        return next(i for i, c in self.board["cards"].items() if c["name"] == name)
