"""One draft, from the first pack to the last match: the packs, the picks, the deck and three results.

Everything a run shows is worked out from that record, so it can be left at any point and taken up again after a
restart, also under a cube or three others that have changed since. The three others draft, build and (against each other)
play by themselves; they answer the same way every time.

Three rounds, everybody plays everybody, winners meet winners first. Whoever wins takes one card out of the deck they
beat, a copy: the loser keeps theirs."""
from __future__ import annotations

import random
from dataclasses import asdict, dataclass, field, fields
from itertools import zip_longest
from typing import Any, Optional

from src.ai.draft.drafter import COLOURS, EYES, SPELLS, Drafter, best_deck, whole
from src.cards.cube import BASICS, CUBE, colour_of
from src.cards.cube.plans import GIVES, PLANS, WANTS
from src.engine import draft_core as D
from src.engine import draft_run as R

NAMES = ("Ada", "Bruno", "Cleo")
LEAST = 40
NOT_NOW = {"pick": "The draft is not over.", "play": "Finish the match first.", "spoils": "Take a card from the deck you beat first.",
           "over": "The run is over."}


@dataclass
class Run:
    """What is kept. ``packs`` are the packs as they were dealt, and ``theirs`` what the three others took at each pick; a
    draft begun before 2026-12-22 has neither until it is taken up again. ``pools`` are what the four took, once the packs
    are empty, and what they won; ``deck`` is None until then. ``matches`` has one entry a round: whom, which match, won or
    not (None while it is played), and the card the winner took ("" while the person has not chosen, None for none);
    ``others`` the same between the three. With a ``guest`` "the person" is an AI of theirs, and they watch."""

    id: str
    seed: int
    level: str = "regular"
    packs: Optional[list[list[str]]] = None
    picks: list[list[str]] = field(default_factory=list)
    theirs: list[list[list[str]]] = field(default_factory=list)
    pools: Optional[list[list[str]]] = None
    deck: Optional[dict[str, Any]] = None       # {"spells": [names], "lands": {"W": 9, "R": 8}}
    matches: list[dict[str, Any]] = field(default_factory=list)
    others: list[dict[str, Any]] = field(default_factory=list)
    guest: Optional[dict[str, Any]] = None      # the AI from outside that drafts and plays here in the person's place

    def kept(self) -> dict[str, Any]:
        return asdict(self)

    @classmethod
    def of(cls, kept: dict[str, Any]) -> "Run":
        """The run of ``kept``, which may have been written by an older or a newer build."""
        return cls(**{f.name: kept[f.name] for f in fields(cls) if f.name in kept})


class Refused(ValueError):
    """It cannot be done, and why, in words for the person."""


class Drafting:
    """A run with its table standing where the picks have brought it."""

    def __init__(self, run: Run):
        """Raises ``Refused`` when a card of the draft is no longer known, or when nobody wrote down its packs and today's are
        others."""
        if run.packs is None and run.pools is None:
            run.packs = R.deal_packs(run.seed, CUBE, colour_of)
        if any(name not in COLOURS for pile in run.pools or run.packs for name in pile):
            raise Refused("Some of these cards are not in the packs any more.")
        self.run, self.eye = run, EYES[run.level]        # how the three others look at a card
        self.guest: Any = None      # the AI that sits in the person's place, as the server knows it
        self.asked = 0.0            # when somebody last asked for it, by the server's clock
        self.packs: list[list[str]] = []        # what lay in front of the person at each pick so far
        self.pod: Optional[R.Pod] = None if run.pools else R.Pod(
            run.packs, [Drafter(f"{run.seed} {name}", eye=self.eye) for name in NAMES])
        if self.pod:
            theirs, run.theirs = run.theirs, []
            for names, took in zip_longest(run.picks, theirs):
                self._take(names, took)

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

    def _take(self, names: list[str], theirs: Optional[list[list[str]]] = None) -> None:
        pack = list(self.pod.pack)
        try:
            self.run.theirs.append(self.pod.pick(names, theirs))
        except ValueError as why:
            raise Refused(str(why)) from why
        self.packs.append(pack)

    def gone(self) -> list[str]:
        """What the three others took out of this pack since the person last held it; nothing the first time it comes."""
        before = len(self.packs) - R.SEATS
        if self.pod.number < R.SEATS:
            return []
        return [n for n in self.packs[before] if n not in self.pod.pack and n not in self.run.picks[before]]

    def around(self) -> list[dict[str, Any]]:
        """The three others while the packs go round: how much each has taken, and, once the first packs are empty and they
        have sorted their piles on the table, in which two colours most of it is."""
        rows = []
        for k, one in enumerate(self.pod.others, 1):
            depth = one.depth()
            two = sorted(sorted(D.COLORS, key=lambda c: -depth[c])[:2], key=D.COLORS.index)
            rows.append({"seat": k, "name": NAMES[k - 1], "taken": len(one.pool), "colours": "".join(two) if self.pod.round else ""})
        return rows

    @property
    def pool(self) -> list[str]:
        return self.pod.pool if self.pod else self.run.pools[0]

    @property
    def phase(self) -> str:
        """"pick", "build", "play" (a match is on), "spoils" (a match is won: take a card), or "over"."""
        run = self.run
        if self.pod is not None:
            return "pick"
        if run.matches and run.matches[-1].get("took") == "":
            return "spoils"
        if len(run.matches) == len(NAMES) and all(m["won"] is not None for m in run.matches):
            return "over"
        return "play" if run.matches and run.matches[-1]["won"] is None else "build"

    # ---------------------------------------------------------------- the deck
    def suggested(self) -> dict[str, Any]:
        spells, lands, _ = best_deck(self.cards_of(0))
        return {"spells": spells, "lands": lands}

    def prize(self, who: int) -> Optional[str]:
        """The card a seat took last from a deck it beat. It is not one of the forty: it lies in the first hand of every
        match from then on, on top of the seven, until the seat wins another."""
        run, last = self.run, None
        for n, match in enumerate(run.matches):
            winner = 0 if match["won"] else match["foe"] if match["won"] is False else None
            for row in ({"won": winner, "took": match.get("took")}, *run.others[n:n + 1]):
                if row["won"] == who and row["took"]:
                    last = row["took"]
        return last

    def cards_of(self, who: int) -> list[str]:
        """What a seat may build its deck from: what it took and won, without its prize."""
        out, prize = list(self.run.pools[who] if self.run.pools else self.pool), self.prize(who)
        if prize in out:
            out.remove(prize)
        return out

    def build(self, spells: list[str], lands: dict[str, int], by_hand: bool = False) -> None:
        """``by_hand``: the person has set the lands, and no card that comes or goes changes them."""
        if self.phase != "build":
            raise Refused(NOT_NOW[self.phase])
        left = self.cards_of(0)
        for name in spells:
            if name not in left:
                raise Refused(f"{name} is not among your cards.")
            left.remove(name)
        if any(c not in BASICS or not 0 <= n <= 40 for c, n in lands.items()):
            raise Refused("Those are not basic lands.")
        self.run.deck = {"spells": list(spells), "lands": {c: n for c, n in lands.items() if n}, **({"by_hand": True} if by_hand else {})}

    def size(self) -> int:
        deck = self.run.deck or {"spells": [], "lands": {}}
        return len(deck["spells"]) + sum(deck["lands"].values())

    def list_of(self, who: int) -> list[str]:
        """The forty of a seat: 0 is the person."""
        if who == 0:
            return whole(self.run.deck["spells"], self.run.deck["lands"])
        spells, lands, _ = self.deck_of(who)
        return whole(spells, lands)

    def deck_of(self, who: int) -> tuple[list[str], dict[str, int], float]:
        """What one of the three builds from its cards."""
        return best_deck(self.cards_of(who), eye=self.eye)

    # ---------------------------------------------------------------- the matches
    def next_match(self) -> dict[str, Any]:
        """Whom to play now and what the match is dealt from."""
        if self.phase != "build":
            raise Refused(NOT_NOW[self.phase])
        if self.size() < LEAST:
            raise Refused(f"A deck has at least {LEAST} cards; yours has {self.size()}.")
        foe = self.next_foe()
        return {"foe": foe, "seed": random.Random(f"match {self.run.seed} {foe}").getrandbits(31),
                "yours": self.list_of(0), "theirs": self.list_of(foe), "prizes": (self.prize(0), self.prize(foe)),
                "decks": (pair_of(self.run.deck), pair_of({"lands": self._lands(foe)}))}

    def next_foe(self) -> int:
        """Of those the person has not played, the one whose record is nearest theirs."""
        met = {m["foe"] for m in self.run.matches}
        won = {row["seat"]: row["won"] for row in self.table()}
        return min((k for k in (1, 2, 3) if k not in met), key=lambda k: (abs(won[k] - won[0]), k))

    def _lands(self, who: int) -> dict[str, int]:
        return self.deck_of(who)[1]

    def began(self, match_id: str) -> None:
        self.run.matches.append({"foe": self.next_foe(), "match": match_id, "won": None})

    @property
    def match(self) -> str:
        """The match that is on, or the last one: its id at the table."""
        return self.run.matches[-1]["match"]

    def called_off(self) -> None:
        self.run.matches.pop()

    def ended(self, won: Optional[bool]) -> None:
        """The match that is on has been decided. The other two at the table have played theirs by then."""
        match = self.run.matches[-1]
        foe, last = match["foe"], len(self.run.matches) == len(NAMES)
        a, b = (k for k in (1, 2, 3) if k != foe)
        first = self._between(a, b)
        match["won"] = bool(won)
        winner, loser = (a, b) if first else (b, a)
        beaten = self.deck_of(loser)[0]
        match["took"] = None if last else "" if won else self._takes(foe, self.run.deck["spells"])
        self.run.others.append({"a": a, "b": b, "won": winner, "took": None if last else self._takes(winner, beaten)})

    def _takes(self, who: int, beaten: list[str]) -> Optional[str]:
        """The card one of the three takes from the deck it beat, to have in hand when its next match begins."""
        pool, two = self.run.pools[who], pair_of({"lands": self._lands(who)})
        card = max(sorted(n for n in set(beaten) if set(colour_of(n)) <= set(two)), key=self.eye.at_once, default=None)
        if card is not None:
            pool.append(card)
        return card

    def take(self, card: Optional[str]) -> None:
        """The person's card from the deck they beat, or none."""
        if self.phase != "spoils":
            raise Refused("There is no card to take.")
        if card is not None:
            if card not in self.beaten():
                raise Refused(f"{card} was not in that deck.")
            self.run.pools[0].append(card)
        self.run.matches[-1]["took"] = card

    def beaten(self) -> list[str]:
        """The spells of the deck the person played last."""
        return self.deck_of(self.run.matches[-1]["foe"])[0]

    def swap(self) -> Optional[dict[str, str]]:
        """The card won before the last one, which is no prize any more, and the one it would best replace, when it belongs
        in the deck as it stands."""
        won = [m["took"] for m in self.run.matches if m.get("took") and m["won"]][:-1]
        deck = self.run.deck
        if not won or won[-1] in deck["spells"] or len(deck["spells"]) != SPELLS or not set(colour_of(won[-1])) <= set(pair_of(deck)):
            return None
        kept = best_deck([*deck["spells"], won[-1]], pair_of(deck))[0]
        out = next(n for n in [*deck["spells"], won[-1]] if n not in kept)
        return None if out == won[-1] else {"in": won[-1], "out": out}

    def _between(self, a: int, b: int) -> bool:
        """Whether ``a`` beats ``b``: they play it out."""
        from src.ai.draft.player import Player
        dice = random.Random(f"others {self.run.seed} {a} {b}")
        flip = dice.random() < 0.5
        lists = (self.list_of(b), self.list_of(a)) if flip else (self.list_of(a), self.list_of(b))
        prizes = (self.prize(b), self.prize(a)) if flip else (self.prize(a), self.prize(b))
        g = D.new_game(lists, dice.getrandbits(31), prizes)
        players = [Player(s, "regular", dice) for s in (0, 1)]
        while g.over is None and g.turn < 80:
            g.log = []
            D.apply(g, players[g.ask.seat].move(g))
        return g.over == (1 if flip else 0)

    # ---------------------------------------------------------------- what the person sees
    def table(self) -> list[dict[str, Any]]:
        """The four at the table with their wins and losses, the best first."""
        rows = [{"seat": k, "name": "You" if k == 0 else NAMES[k - 1], "won": 0, "lost": 0,
                 "colours": pair_of(self.run.deck) if k == 0 else pair_of({"lands": self._lands(k)}), "prize": self.prize(k)} for k in range(4)]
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
            "id": run.id, "level": run.level, "phase": phase, "pool": self.cards_of(0), "plan": plan_of(self.pool),
            "picks": {"made": len(run.picks), "of": R.PACKS * -(-R.SIZE // R.TAKE)}, "least": LEAST}
        if pod is not None:
            names |= set(pod.pack)
            out.update(round=pod.round + 1, rounds=R.PACKS, take=min(pod.take, len(pod.pack)), pack=sorted(pod.pack, key=_by_sight),
                       passing="right" if pod.round % 2 else "left", gone=sorted(self.gone(), key=_by_sight), around=self.around())
            names |= set(out["gone"])
        else:
            out.update(deck=run.deck, suggested=self.suggested(), size=self.size(), table=self.table(),
                       matches=[{**m, "name": NAMES[m["foe"] - 1]} for m in run.matches],
                       others=[{"won": NAMES[m["won"] - 1], "lost": NAMES[m["a"] + m["b"] - m["won"] - 1], "took": m["took"]}
                               for m in run.others],
                       record=[sum(m["won"] is True for m in run.matches), sum(m["won"] is False for m in run.matches)],
                       won=[m["took"] for m in run.matches if m["won"] and m["took"]], prize=self.prize(0), swap=self.swap())
            if phase in ("build", "spoils") and len(run.matches) < len(NAMES):
                foe = self.next_foe()
                out["next"] = {"foe": foe, "name": NAMES[foe - 1]}
            if phase == "spoils":
                out["spoils"] = {"name": NAMES[run.matches[-1]["foe"] - 1], "cards": sorted(self.beaten(), key=_by_sight)}
                names |= set(out["spoils"]["cards"])
        if phase == "over":
            out["decks"] = [{"seat": k, "name": NAMES[k - 1], "cards": self.list_of(k)} for k in (1, 2, 3)]
            names |= {n for deck in out["decks"] for n in deck["cards"]}
        names |= {m["took"] for m in [*run.matches, *run.others] if m.get("took")}
        out["cards"] = {n: face(n) for n in sorted(names | set(BASICS.values()))}
        return out


def _by_sight(name: str) -> tuple:
    """A pack lies as a player fans it: rares first, then by colour and cost."""
    c = D.CARDS[name]
    rank = {"special": 0, "mythic": 0, "rare": 1, "uncommon": 2}.get(c.rarity, 3)
    return rank, "WUBRG".find(colour_of(name)) if len(c.colors) == 1 else 9 - len(c.colors), c.mv, name


def face(name: str) -> dict[str, Any]:
    """A card as it lies in a pack: the same fields as on the board."""
    from src.table.games._draft_board import OLD, picture
    c = D.CARDS[name]
    out = {"name": name, "cost": c.printed_cost, "value": c.mv, "line": c.type_line, "text": c.text, "rarity": c.rarity,
           "colors": sorted(c.colors, key=D.COLORS.index), "types": sorted(c.types), "keywords": sorted(c.kw), "artist": c.artist,
           "art": picture(c), "face": picture(c, "face")}
    if c.creature or "Vehicle" in c.subs:
        out.update(power=c.p, toughness=c.t)
    if name in OLD:
        out["old"] = True
    return out


def pair_of(deck: Optional[dict[str, Any]]) -> str:
    """A deck's colours, by its basic lands."""
    return "".join(c for c in D.COLORS if deck and deck["lands"].get(c))


def plan_of(pool: list[str]) -> Optional[dict[str, Any]]:
    """What the cards so far would make together, and which of them it is made of; None while there are too few to say so."""
    if len(pool) < 8:
        return None
    pair = "".join(c for c in D.COLORS if c in best_deck(pool)[1])
    plan = PLANS.get(pair)
    serve = [n for n in pool if plan and set(colour_of(n)) <= set(pair) and set(plan.tags).intersection(GIVES.get(n, ()) + WANTS.get(n, ()))]
    return {"colours": pair, "name": plan.name, "line": plan.line, "cards": serve} if len(serve) > 1 else None
