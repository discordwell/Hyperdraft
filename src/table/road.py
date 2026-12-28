"""The road: one deck through six others, and out of every deck it beats it takes cards.

Before each match the person chooses between two decks. Whoever they meet has walked too: at the third match it has beaten two decks and
taken cards out of both, as the person could have. Two matches lost and the road is over. No rule of any game is touched, and nothing here
names one: a game joins by its ``Way``, the four things the road has to know of it. Where a deck can only sit on one side (SCP's guards
and thieves), whoever one meets carries a deck of one's own side that it has beaten, and that one lies open.

``Road`` is the record, all that is kept. What two decks were offered is written down with their whole lists when they are drawn: a later
build changes nobody's road. ``Walk`` is a road with its rules. How a game joins: docs/cards/ROAD.md."""
from __future__ import annotations

import json
import random
from dataclasses import asdict, dataclass, field, fields
from functools import lru_cache
from pathlib import Path
from statistics import pstdev
from typing import Any, Iterable, Mapping, Optional, Sequence

from src.table.game import LEVELS, TableGame

MATCHES, LOSSES, OFFERS = 6, 2, 2
# How often whoever one meets has taken cards out of a beaten deck, at each stop. Below zero they have been robbed so often themselves.
# The owner, 2026-12-28: "make the first two you meet weaker, not the player's cards stronger".
TAKINGS = (-2, -1, 2, 3, 4, 5)
UNSURE = 0.4  # of how far apart cards lie in worth: so far a deck one meets misjudges them

Swap = tuple[str, str]  # the card taken, and the one given up for it
Held = tuple[str, Optional[str]]  # a card of a deck, and out of whose deck it was taken (None: it was there from the start)


class Refused(ValueError):
    """What was asked cannot be done; the text says why, to the person."""


class Way:
    """What the road has to know of a game, hung on its ``TableGame`` as ``way``."""

    takes: int  # how many cards may be taken out of a beaten deck

    def list_of(self, deck: str) -> Sequence[str]:
        """The cards of one of the game's decks, by the ids its registry deals from."""
        raise NotImplementedError

    def most(self, card: str) -> int:
        """How many of this card one deck may hold; 0 for a card that is not in the game (any more)."""
        raise NotImplementedError

    def face(self, card: str) -> dict[str, Any]:
        """The card as printed, in the shape of ``board()["cards"]``."""
        raise NotImplementedError


@lru_cache(maxsize=None)
def worths(game: str) -> Mapping[str, float]:
    """How much more a deck wins with one of a card than with another: what the decks one meets take and give up by, and what is shown as
    worth taking. Learned by scripts/table/road_learn.py; as long as nobody has, those one meets take nothing."""
    learned = Path(__file__).parents[1] / "ai" / game / "road.json"
    return json.loads(learned.read_text()) if learned.is_file() else {}


def lying(offer: Mapping[str, Any]) -> Mapping[str, Any]:
    """What lies open once that deck is beaten (``deck``, ``cards``): itself, or the one of the person's own side that it carries."""
    return offer.get("lies") or offer


@dataclass(kw_only=True)
class Road:
    """``stops`` has a row for each match won and one for where the person stands: ``offers`` (deck, its cards, what it took as [card, out of
    whose deck], ``lost`` where its best cards were taken from it, as [card, by whose deck], and ``lies`` where another deck than itself lies open once it is beaten), ``matches`` (foe: which offer; match: its id; won; by: the card that ended it), ``swaps`` (None until they went on)."""

    id: str
    seed: int
    game: str
    deck: str
    cards: list[str] = field(default_factory=list)  # as it set out
    level: Optional[str] = None  # said with the first match
    stops: list[dict[str, Any]] = field(default_factory=list)

    def kept(self) -> dict[str, Any]:
        return asdict(self)

    @classmethod
    def of(cls, kept: Mapping[str, Any]) -> "Road":
        """A field of another build is left out."""
        known = {f.name for f in fields(cls)}
        return cls(**{k: v for k, v in kept.items() if k in known})


NOT_NOW = {"meet": "Choose whom to meet first.", "play": "A match is on.", "take": "Take your cards first.", "over": "This road is over."}


class Walk:
    def __init__(self, road: Road, rules: Optional[TableGame]):
        """Raises ``Refused`` when a card of the road is no longer in the game."""
        way = rules and rules.way
        if way is None:
            raise Refused("There is no road for this game.")
        self.run, self.rules, self.way = road, rules, way
        self.asked = 0.0  # when somebody last asked for it, by the server's clock
        if not road.stops:
            road.cards = road.cards or list(way.list_of(road.deck))
            self._offer()
        held = {*road.cards, *(c for stop in road.stops for offer in stop["offers"] for c in (*offer["cards"], *lying(offer)["cards"], *(c for c, _ in offer.get("lost", ()))))}
        if gone := sorted(c for c in held if not way.most(c)):
            raise Refused(f"Not in the game any more: {', '.join(gone)}.")

    # ── where it stands ──────────────────────────────────────────────────────
    @property
    def phase(self) -> str:
        """"meet" (choose whom), "play" (a match is on), "take" (the beaten deck lies open), "over"."""
        stop = self.run.stops[-1]
        last = stop["matches"][-1]["won"] if stop["matches"] else False
        if last is None:
            return "play"
        won, lost = self.record
        if lost >= LOSSES or won >= MATCHES:
            return "over"
        return "take" if last else "meet"

    @property
    def record(self) -> tuple[int, int]:
        won = [m["won"] for stop in self.run.stops for m in stop["matches"]]
        return won.count(True), won.count(False)

    @property
    def match(self) -> str:
        """The match that is on, or the last one: its id at the table."""
        return self.run.stops[-1]["matches"][-1]["match"]

    def deck(self) -> list[Held]:
        """The deck as it is now."""
        cards: list[Held] = [(card, None) for card in self.run.cards]
        for stop in self.run.stops:
            if stop["swaps"]:
                _swapped(cards, stop["swaps"], lying(self._beaten(stop))["deck"])
        return cards

    def _beaten(self, stop: Mapping[str, Any]) -> dict[str, Any]:
        return stop["offers"][stop["matches"][-1]["foe"]]

    # ── whom to meet ─────────────────────────────────────────────────────────
    def _offer(self) -> None:
        """Two decks to choose between, those met least first."""
        road, n = self.run, len(self.run.stops)
        dice = random.Random(f"{road.seed} offers {n}")

        def least(decks: list[str], of: Any) -> list[str]:
            """Those least often beaten come first, then those least often shown."""
            beaten = [of(self._beaten(stop))["deck"] for stop in road.stops]
            shown = [of(offer)["deck"] for stop in road.stops for offer in stop["offers"]]
            dice.shuffle(decks)
            return sorted(decks, key=lambda d: (beaten.count(d), shown.count(d)))[:OFFERS]
        side = self.rules.seat_for(road.deck)
        offers = [self._grown(d, n, dice) for d in least([d for d in self._others(road.deck) if side is None or self.rules.seat_for(d) != side], dict)]
        if side is not None:
            for offer, own in zip(offers, least(self._beside(road.deck), lying)):
                offer["lies"] = {"deck": own, "cards": list(self.way.list_of(own))}
        road.stops.append({"offers": offers, "matches": [], "swaps": None})

    def _others(self, deck: str) -> list[str]:
        return [d.id for d in self.rules.decks() if d.id != deck]

    def _beside(self, deck: str) -> list[str]:
        """The others whose cards it can use: all of them, or those of its side."""
        return [d for d in self._others(deck) if self.rules.seat_for(d) == self.rules.seat_for(deck)]

    def _grown(self, deck: str, stop: int, dice: random.Random) -> dict[str, Any]:
        """A deck that has beaten as many others as ``TAKINGS`` says and taken its best out of each, or was beaten by them."""
        beaten = TAKINGS[stop]
        cards: list[Held] = [(card, None) for card in self.way.list_of(deck)]
        others = self._beside(deck)
        dice.shuffle(others)
        if beaten < 0:
            left, lost = [card for card, _ in cards], []
            for other in (others[n % len(others)] for n in range(-beaten)):
                lost += [[card, other] for card in self._robbed(left, self.way.list_of(other), dice)]
            return {"deck": deck, "cards": left, "took": [], "lost": lost}
        for other in (others[n % len(others)] for n in range(beaten)):  # a game with few decks: it met them twice, as the person does
            _swapped(cards, self.best([card for card, _ in cards], self.way.list_of(other), dice), other)
        return {"deck": deck, "cards": [card for card, _ in cards], "took": [list(held) for held in cards if held[1]]}

    def _robbed(self, cards: list[str], by: Sequence[str], dice: random.Random) -> list[str]:
        """``cards`` after whoever holds ``by`` beat them: their best are gone, and in their place lies the worst of the other deck. Which went."""
        learned, gone = worths(self.rules.id), [take for take, _ in self.best(by, cards, dice)]
        for take in gone:
            cards.remove(take)
            cards.append(min((c for c in by if cards.count(c) < self.way.most(c)), key=lambda c: (learned.get(c, 0.0), c)))
        return gone

    def best(self, cards: Sequence[str], there: Sequence[str], dice: Optional[random.Random] = None) -> list[Swap]:
        """What whoever holds ``cards`` takes out of ``there`` when they go by worth alone: the best of theirs for the worst of its own. With
        ``dice`` they are not quite sure of it, and two of them do not take the same."""
        learned = worths(self.rules.id)
        known, cards, out = {c: learned.get(c, 0.0) for c in {*cards, *there}}, list(cards), []
        if dice is not None:
            unsure = pstdev(known.values()) * UNSURE
            known = {c: known[c] + dice.gauss(0, unsure) for c in sorted(known)}
        worth = known.__getitem__
        own = sorted(cards, key=lambda c: (worth(c), c))
        for take in sorted(there, key=lambda c: (-worth(c), c)):
            if len(out) == self.way.takes or worth(take) <= worth(own[len(out)]):
                break
            if cards.count(take) < self.way.most(take):
                cards[cards.index(own[len(out)])] = take
                out.append((take, own[len(out)]))
        return out

    # ── the matches ──────────────────────────────────────────────────────────
    def next_match(self, foe: int, level: Optional[str]) -> dict[str, Any]:
        """What the match against that offer is dealt from. The level is said with the first and stays."""
        if self.phase != "meet":
            raise Refused(NOT_NOW[self.phase])
        road, stop = self.run, self.run.stops[-1]
        if not 0 <= foe < len(stop["offers"]):
            raise Refused("There is no such deck here.")
        if road.level is None:
            if level not in LEVELS:
                raise Refused(f"The levels are {' and '.join(LEVELS)}.")
            road.level = level
        offer = stop["offers"][foe]
        seed = random.Random(f"{road.seed} match {sum(self.record)} {foe}").getrandbits(31)
        mine = self.rules.seat_for(road.deck)
        return {"seed": seed, "decks": (road.deck, offer["deck"]), "lists": ([card for card, _ in self.deck()], offer["cards"]),
                "you": seed % 2 if mine is None else mine}

    def began(self, foe: int, match: str) -> None:
        self.run.stops[-1]["matches"].append({"foe": foe, "match": match, "won": None, "by": None})

    def called_off(self) -> None:
        self.run.stops[-1]["matches"].pop()

    def struck(self, name: Optional[str]) -> None:
        """The last blow of the match that is on was made with a card of that name: written down if it is one of the deck."""
        self.run.stops[-1]["matches"][-1]["by"] = next((c for c, _ in self.deck() if self.way.face(c)["name"] == name), None)

    def ended(self, won: bool) -> None:
        self.run.stops[-1]["matches"][-1]["won"] = won

    # ── what is taken ────────────────────────────────────────────────────────
    def take(self, swaps: Sequence[Swap]) -> None:
        """Take these out of the beaten deck, each for one of the person's own, and go on to the next stop."""
        if self.phase != "take":
            raise Refused(NOT_NOW[self.phase])
        stop, way = self.run.stops[-1], self.way
        if len(swaps) > way.takes:
            raise Refused(f"No more than {way.takes} cards.")
        there, own = list(lying(self._beaten(stop))["cards"]), [card for card, _ in self.deck()]
        for take, give in swaps:
            if take not in there:
                raise Refused("That card is not in the deck you beat.")
            if give not in own:
                raise Refused("That card is not in your deck.")
            there.remove(take)
            own.remove(give)
        own += [take for take, _ in swaps]
        for take, _ in swaps:
            if own.count(take) > way.most(take):
                raise Refused(f"No more than {way.most(take)} of a card in one deck.")
        stop["swaps"] = [list(swap) for swap in swaps]
        self._offer()

    # ── what the person sees ─────────────────────────────────────────────────
    def page(self) -> dict[str, Any]:
        road, deck = self.run, self.deck()
        mine = [card for card, _ in deck]
        now = road.stops[-1] if len(road.stops) < MATCHES else None  # out of the last deck nothing is taken any more
        stops = [{"offers": [{**offer, "best": [take for take, _ in self.best(mine, lying(offer)["cards"])]} if stop is now else offer
                             for offer in stop["offers"]],
                  "matches": stop["matches"], "swaps": stop["swaps"]} for stop in road.stops]
        seen = {*mine, *road.cards, *(c for stop in road.stops for offer in stop["offers"] for c in (*offer["cards"], *lying(offer)["cards"], *(c for c, _ in offer.get("lost", ())))),
                *(m["by"] for stop in road.stops for m in stop["matches"] if m["by"])}
        return {"id": road.id, "game": road.game, "level": road.level, "phase": self.phase, "deck": road.deck, "cards": deck, "stops": stops,
                "record": self.record, "matches": MATCHES, "losses": LOSSES, "takes": self.way.takes,
                "decks": {d.id: asdict(d) for d in self.rules.decks()},
                "faces": {c: {**self.way.face(c), "most": self.way.most(c)} for c in sorted(seen) if self.way.most(c)}}


def _swapped(cards: list[Held], swaps: Iterable[Sequence[str]], whose: str) -> None:
    """Of two of a card, the one that was there from the start goes before the one that was taken."""
    for take, give in swaps:
        at = min((n for n, (card, _) in enumerate(cards) if card == give), key=lambda n: cards[n][1] is not None)
        cards[at] = (take, whose)
