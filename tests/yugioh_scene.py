"""A Yu-Gi-Oh! duel set up by hand, for tests. Cards are called by their names: "Sangan" is seat 0's, "their Sangan" the
other seat's, and a second copy is "Sangan 2". On the field "Sangan/def" and "Sangan/set" say how a monster stands."""
from __future__ import annotations

from src.cards.yugioh.core_decks import CARDS
from src.engine import yugioh_core as Y


class Scene:
    def __init__(self, mine=(), theirs=(), hand=(), their_hand=(), backs=(), their_backs=(), up=(), grave=(),
                 their_grave=(), deck=(), their_deck=(), extra=(), life=(8000, 8000), turn=5, first=0, plain=True):
        names = ["Luster Dragon"] * 8
        self.d = d = Y.new_duel(((names, ()), (names, ())), 1)
        d.hand, d.deck, d.grave, d.gone, d.extra = [[], []], [[], []], [[], []], [[], []], [[], []]
        d.name, d.owner, d.lists = {}, {}, (tuple(), tuple())
        d.turn, d.active, d.plain, d.lp, d.ask, d.todo = turn, first, plain, list(life), None, []
        self.count: dict[str, int] = {}
        for seat, zones in enumerate(((mine, hand, backs, grave, deck, extra), (theirs, their_hand, their_backs, their_grave,
                                                                               their_deck, ()))):
            field, held, down, dead, left, forms = zones
            for word in field:
                name, _, stands = word.partition("/")
                m = Y.Mon(self._new(name, seat), CARDS[name], seat, stands or Y.ATK, turn - 2)
                d.field[seat][d.field[seat].index(None)] = m
                if m.pos != Y.SET:
                    Y.stand(d, seat, m.id)
            for name in down:
                d.back[seat][d.back[seat].index(None)] = Y.Back(self._new(name, seat), CARDS[name], seat, False, turn - 2)
            for zone, listed in ((d.hand, held), (d.grave, dead), (d.deck, reversed(tuple(left))), (d.extra, forms)):
                for name in listed:
                    zone[seat].append(self._new(name, seat))
        for word in up:  # spells and traps already at work; "their X" is the other seat's
            seat, name = (1, word[6:]) if word.startswith("their ") else (0, word)
            b = Y.Back(self._new(name, seat), CARDS[name], seat, True, turn - 2)
            row = d.back[seat]
            row[Y.FIELD_SPELL if CARDS[name].sub == "field" else row.index(None)] = b
            Y.stand(d, seat, b.id)
        d.lists = tuple(tuple(d.name[c] for c in d.name if d.owner[c] == s and CARDS[d.name[c]].sub not in (
            "token", "fusion")) for s in (0, 1))
        for seat in (0, 1):
            while len(d.deck[seat]) < 12:  # nobody runs out of cards here
                d.deck[seat].insert(0, self._new("Mountain", seat))
        Y.run(d)

    def _new(self, name: str, seat: int) -> str:
        said = f"their {name}" if seat else name
        n = self.count[said] = self.count.get(said, 0) + 1
        cid = said if n == 1 else f"{said} {n}"
        self.d.name[cid], self.d.owner[cid] = name, seat
        return cid

    # ---- playing
    def moves(self, verb=None, card=None) -> list:
        return [m for m in Y.moves(self.d, every=True) if verb in (None, m[0]) and card in (None, m[1])]

    def do(self, verb: str, card: str = "", *picks: str) -> "Scene":
        move = (verb, card, tuple(picks))
        assert move in self.moves(), f"{move} is no move; there are {self.moves()}"
        Y.take(self.d, move)
        return self

    def pick(self, *picks: str) -> "Scene":
        return self.do("pick", self.d.ask.about[0], *picks)

    def let(self) -> "Scene":
        return self.do("pass")

    def can(self, verb: str, card: str = "", *picks: str) -> bool:
        return any(m[1] == card and m[2][:len(picks)] == picks for m in self.moves(verb))

    # ---- looking
    @property
    def asked(self):
        return None if self.d.ask is None else (self.d.ask.seat, self.d.ask.kind)

    @property
    def options(self) -> set:
        return {m[2][0] if m[2] else None for m in self.moves("pick")}

    @property
    def life(self) -> tuple:
        return tuple(self.d.lp)

    def at(self, cid: str) -> str:
        d = self.d
        for word, zones in (("hand", d.hand), ("deck", d.deck), ("grave", d.grave), ("banished", d.gone), ("extra", d.extra)):
            for seat in (0, 1):
                if cid in zones[seat]:
                    return word if seat == (1 if cid.startswith("their ") else 0) else f"the other {word}"
        side = d.side(cid)
        return "nowhere" if side < 0 else "field" if side == 0 else "their field"

    def stands(self, cid: str) -> str:
        return self.d.mon(cid).pos

    def atk(self, cid: str) -> int:
        return Y.attack_of(self.d, self.d.mon(cid))

    def held(self, seat: int = 0) -> int:
        return len(self.d.hand[seat])

    def tokens(self, seat: int, name: str) -> list:
        return [m for m in self.d.mons(seat) if m.card.name == name]


# ---- positions for the tests of the page: `python -m tests.yugioh_scene` writes them to frontend/src/table/recorded/yugioh-scenes.json

def _through(s: Scene, attacker: str, target: str) -> Scene:
    """The attack, and nobody answers it."""
    s.do("attack", attacker, target)
    while s.asked != (0, "main"):
        verb, card, picks = next((m for m in s.moves() if m[0] == "pass"), s.moves()[0])
        s.do(verb, card, *picks)
    return s


def scenes() -> dict[str, Scene]:
    """Each on your own turn, but for the one that is answered."""
    fought = dict(mine=["Elemental HERO Stratos", "Breaker the Magical Warrior"], theirs=["Sangan", "Spirit Reaper"], their_backs=["Mirror Force"],
                  hand=["Exiled Force", "Mirror Force", "Pot of Greed"])
    burial = Scene(first=1, hand=["Sangan"], backs=["Mystical Space Typhoon", "Mirror Force"], their_backs=["Premature Burial", "Sakuretsu Armor"], their_grave=["Luster Dragon"])
    return {  # name: what a monster may still do
        "fought": _through(Scene(**fought), "Breaker the Magical Warrior", "their Sangan"),  # Stratos may still strike
        "over": _through(Scene(**fought), "Breaker the Magical Warrior", "their Sangan").do("summon", "Exiled Force"),  # and now he may not
        "alone": _through(Scene(mine=fought["mine"], theirs=["Sangan"], hand=["Exiled Force"]), "Breaker the Magical Warrior", "their Sangan").do("summon", "Exiled Force"),
        "turns": Scene(mine=["Sangan/set", "Stealth Bird"], theirs=["Command Knight"]),  # each does one thing, and that to itself
        "sheep": Scene(hand=["Scapegoat", "Luster Dragon"], theirs=["Command Knight"]).do("play", "Scapegoat"),
        "king": Scene(mine=["Sangan"], hand=["Mobius the Frost Monarch"], theirs=["Command Knight"]),  # only one to give up for him
        "kings": Scene(mine=["Sangan", "Stealth Bird"], hand=["Mobius the Frost Monarch"], theirs=["Command Knight"]),
        "ice": Scene(mine=["Sangan"], hand=["Mobius the Frost Monarch"], backs=["Mirror Force"], their_backs=["Trade-In", "Pot of Greed"]).do("summon", "Mobius the Frost Monarch", "Sangan").pick("their Trade-In"),
        "charity": Scene(hand=["Graceful Charity", "Sangan"], deck=["Kuriboh", "Luster Dragon", "Vorse Raider"]).do("play", "Graceful Charity"),  # which two go?
        "frog": Scene(mine=["Sangan"], grave=["Treeborn Frog"]),
        "gives": Scene(mine=["Magician of Faith", "Sangan"], hand=["Metamorphosis", "Enemy Controller"], extra=["Thousand-Eyes Restrict"], theirs=["Command Knight"]),  # one of yours first, and then a choice
        "burial": burial.do("play", "their Premature Burial", "their Luster Dragon"),  # and your Typhoon may answer it
    }


def _served(s: Scene) -> dict:
    from src.ai.yugioh.port import HAND, SEATS, DuelGame
    from src.server.routes.table import _move
    from src.table.games.yugioh import GAME

    game = DuelGame(s.d)
    return {"board": GAME.board(game, SEATS[0]), "moves": [_move(a) for a in HAND.legal(game, HAND.decision(game))]}


if __name__ == "__main__":
    import json
    from pathlib import Path

    out = Path(__file__).parents[1] / "frontend/src/table/recorded/yugioh-scenes.json"
    out.write_text(json.dumps({name: _served(s) for name, s in scenes().items()}, separators=(",", ":")) + "\n")
