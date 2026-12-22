"""One draft, from the first pack to the last match: a seed, the picks, the deck and three results.

Everything a run shows is worked out from that record, so it can be left at any point and taken up again after a
restart. The three others draft, build and (against each other) play by themselves; they answer the same way every time."""
from __future__ import annotations

import random
from dataclasses import asdict, dataclass, field
from typing import Any, Optional

from src.ai.draft.drafter import Drafter, best_deck, whole
from src.cards.cube import BASICS, CUBE, colour_of
from src.cards.cube.plans import PLANS
from src.engine import draft_core as D
from src.engine import draft_run as R

NAMES = ("Ada", "Bruno", "Cleo")
LEAST = 40


@dataclass
class Run:
    """What is kept. ``pools`` are what the four took, once the packs are empty; ``deck`` is None until then.
    ``matches`` has one entry a round: whom, which match, won or not (None while it is played); ``others`` the results
    between the three, by round."""

    id: str
    seed: int
    level: str = "regular"
    picks: list[list[str]] = field(default_factory=list)
    pools: Optional[list[list[str]]] = None
    deck: Optional[dict[str, Any]] = None       # {"spells": [names], "lands": {"W": 9, "R": 8}}
    matches: list[dict[str, Any]] = field(default_factory=list)
    others: list[dict[str, Any]] = field(default_factory=list)

    def kept(self) -> dict[str, Any]:
        return asdict(self)


class Refused(ValueError):
    """It cannot be done, and why, in words for the person."""


class Drafting:
    """A run with its table standing where the picks have brought it."""

    def __init__(self, run: Run):
        """Raises ``Refused`` when today's packs are not the ones the picks were made from."""
        self.run = run
        self.pod: Optional[R.Pod] = None if run.pools else R.Pod(
            R.deal_packs(run.seed, CUBE, colour_of), [Drafter(f"{run.seed} {name}") for name in NAMES])
        for names in run.picks if self.pod else ():
            self._take(names)

    # ---------------------------------------------------------------- the packs
    def pick(self, names: list[str]) -> None:
        if self.pod is None:
            raise Refused("The draft is over.")
        self._take(names)
        self.run.picks.append(list(names))
        if self.pod.done:
            self.run.pools = [list(self.pod.pool), *(list(o.pool) for o in self.pod.others)]
            self.pod = None
            self.run.deck = self.suggested()

    def _take(self, names: list[str]) -> None:
        try:
            self.pod.pick(names)
        except ValueError as why:
            raise Refused(str(why)) from why

    @property
    def pool(self) -> list[str]:
        return self.pod.pool if self.pod else self.run.pools[0]

    @property
    def phase(self) -> str:
        """"pick", "build", "play" (a match is on), or "over"."""
        run = self.run
        if self.pod is not None:
            return "pick"
        if len(run.matches) == len(NAMES) and all(m["won"] is not None for m in run.matches):
            return "over"
        return "play" if run.matches and run.matches[-1]["won"] is None else "build"

    # ---------------------------------------------------------------- the deck
    def suggested(self) -> dict[str, Any]:
        spells, lands, _ = best_deck(self.pool)
        return {"spells": spells, "lands": lands}

    def build(self, spells: list[str], lands: dict[str, int]) -> None:
        if self.pod is not None:
            raise Refused("The draft is not over.")
        if self.phase != "build":
            raise Refused("Finish the match first." if self.phase == "play" else "The run is over.")
        left = list(self.pool)
        for name in spells:
            if name not in left:
                raise Refused(f"{name} is not among your cards.")
            left.remove(name)
        if any(c not in BASICS or not 0 <= n <= 40 for c, n in lands.items()):
            raise Refused("Those are not basic lands.")
        self.run.deck = {"spells": list(spells), "lands": {c: n for c, n in lands.items() if n}}

    def size(self) -> int:
        deck = self.run.deck or {"spells": [], "lands": {}}
        return len(deck["spells"]) + sum(deck["lands"].values())

    def list_of(self, who: int) -> list[str]:
        """The forty of a seat: 0 is the person."""
        if who == 0:
            return whole(self.run.deck["spells"], self.run.deck["lands"])
        spells, lands, _ = best_deck(self.run.pools[who])
        return whole(spells, lands)

    # ---------------------------------------------------------------- the matches
    def next_match(self) -> dict[str, Any]:
        """Whom to play now and what the match is dealt from."""
        if self.phase != "build":
            raise Refused({"pick": "The draft is not over.", "play": "A match is on.", "over": "The run is over."}[self.phase])
        if self.size() < LEAST:
            raise Refused(f"A deck has at least {LEAST} cards; yours has {self.size()}.")
        foe = len(self.run.matches) + 1
        return {"foe": foe, "seed": random.Random(f"match {self.run.seed} {foe}").getrandbits(31),
                "yours": self.list_of(0), "theirs": self.list_of(foe),
                "decks": (pair_of(self.run.deck), pair_of({"lands": self._lands(foe)}))}

    def _lands(self, who: int) -> dict[str, int]:
        return best_deck(self.run.pools[who])[1]

    def began(self, match_id: str) -> None:
        self.run.matches.append({"foe": len(self.run.matches) + 1, "match": match_id, "won": None})

    def ended(self, won: Optional[bool]) -> None:
        """The match that is on has been decided. The other two at the table have played theirs by then."""
        self.run.matches[-1]["won"] = bool(won)
        foe = self.run.matches[-1]["foe"]
        a, b = (k for k in (1, 2, 3) if k != foe)
        self.run.others.append({"a": a, "b": b, "won": a if self._between(a, b) else b})

    def _between(self, a: int, b: int) -> bool:
        """Whether ``a`` beats ``b``: they play it out."""
        from src.ai.draft.bot import Player
        dice = random.Random(f"others {self.run.seed} {a} {b}")
        flip = dice.random() < 0.5
        lists = (self.list_of(b), self.list_of(a)) if flip else (self.list_of(a), self.list_of(b))
        g = D.new_game(lists, dice.getrandbits(31))
        players = [Player(s, "regular", dice) for s in (0, 1)]
        while g.over is None and g.turn < 80:
            g.log = []
            D.apply(g, players[g.ask.seat].move(g))
        return g.over == (1 if flip else 0)

    # ---------------------------------------------------------------- what the person sees
    def table(self) -> list[dict[str, Any]]:
        """The four at the table with their wins and losses, the best first."""
        rows = [{"seat": k, "name": "You" if k == 0 else NAMES[k - 1], "won": 0, "lost": 0,
                 "colours": pair_of(self.run.deck) if k == 0 else pair_of({"lands": self._lands(k)})} for k in range(4)]
        for m in self.run.matches:
            if m["won"] is not None:
                rows[0 if m["won"] else m["foe"]]["won"] += 1
                rows[m["foe"] if m["won"] else 0]["lost"] += 1
        for m in self.run.others:
            rows[m["won"]]["won"] += 1
            rows[m["a"] + m["b"] - m["won"]]["lost"] += 1
        return sorted(rows, key=lambda r: (-r["won"], r["lost"], r["seat"]))

    def page(self) -> dict[str, Any]:
        run, pod, phase = self.run, self.pod, self.phase
        names = set(self.pool)
        out: dict[str, Any] = {
            "id": run.id, "level": run.level, "phase": phase, "pool": list(self.pool), "plan": plan_of(self.pool),
            "picks": {"made": len(run.picks), "of": R.PACKS * -(-R.SIZE // R.TAKE)}, "least": LEAST}
        if pod is not None:
            names |= set(pod.pack)
            out.update(round=pod.round + 1, rounds=R.PACKS, take=min(pod.take, len(pod.pack)), pack=sorted(pod.pack, key=_by_sight),
                       passing="right" if pod.round % 2 else "left")
        else:
            done = sum(m["won"] is not None for m in run.matches)
            out.update(deck=run.deck, suggested=self.suggested(), size=self.size(), table=self.table(),
                       matches=[{**m, "name": NAMES[m["foe"] - 1]} for m in run.matches],
                       record=[sum(m["won"] is True for m in run.matches), sum(m["won"] is False for m in run.matches)],
                       next=None if phase == "over" else {"foe": done + 1, "name": NAMES[done]})
        if phase == "over":
            out["decks"] = [{"seat": k, "name": NAMES[k - 1], "cards": self.list_of(k)} for k in (1, 2, 3)]
            names |= {n for deck in out["decks"] for n in deck["cards"]}
        out["cards"] = {n: face(n) for n in sorted(names | set(BASICS.values()))}
        return out


def _by_sight(name: str) -> tuple:
    """A pack lies as a player fans it: rares first, then by colour and cost."""
    c = D.CARDS[name]
    rank = {"special": 0, "mythic": 0, "rare": 1, "uncommon": 2}.get(c.rarity, 3)
    return rank, "WUBRG".find(colour_of(name)) if len(c.colors) == 1 else 9 - len(c.colors), c.mv, name


def face(name: str) -> dict[str, Any]:
    """A card as it lies in a pack: the same fields as on the board."""
    from src.table.games._draft_board import picture
    c = D.CARDS[name]
    out = {"name": name, "cost": c.printed_cost, "value": c.mv, "line": c.type_line, "text": c.text, "rarity": c.rarity,
           "colors": sorted(c.colors, key=D.COLORS.index), "types": sorted(c.types), "keywords": sorted(c.kw), "artist": c.artist,
           "art": picture(c), "face": picture(c, "face")}
    if c.creature or "Vehicle" in c.subs:
        out.update(power=c.p, toughness=c.t)
    return out


def pair_of(deck: Optional[dict[str, Any]]) -> str:
    """A deck's colours, by its basic lands."""
    return "".join(c for c in D.COLORS if deck and deck["lands"].get(c))


def plan_of(pool: list[str]) -> Optional[dict[str, str]]:
    """What the cards so far would make together, once there are enough to say."""
    if len(pool) < 8:
        return None
    pair = "".join(c for c in D.COLORS if c in best_deck(pool)[1])
    plan = PLANS.get(pair)
    return None if plan is None else {"colours": pair, "name": plan.name, "line": plan.line}
