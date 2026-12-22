"""Cats on the table: two houses, three places in each, and the two cats on the floor between them."""
from __future__ import annotations

from typing import Any, Optional

from src.ai.cat_house import registry
from src.ai.cat_house.port import HAND, PORT, SEATS, cat_id
from src.cards.cats.house import BREED_TEXT, DECKS
from src.engine import cat_house as E
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from

WHO = ("you", "foe")


class Cats(TableGame):
    id, name, port, hand = "cats", "Cats", PORT, HAND

    def decks(self) -> list[Deck]:
        return [Deck(d.name, d.name, d.line, art=f"cat:{d.head.key}") for d in DECKS.values()]

    def first_match(self) -> tuple[str, str]:
        return "Couch Empire", "Greg's Diary"

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def beats(self, before: Any, after: Any, action: Any, seat: str) -> list[dict[str, Any]]:
        """What the move did, in order: ``fight``, ``lies``, ``moves``, ``leaves``, ``returns``, ``points``, ``sick``,
        ``well``, ``picks``, ``again``, ``draws``. Sides read "you" and "foe"; a cat led unseen is not named."""
        me, out = SEATS.index(seat), []
        for event in after.events or ():
            beat = dict(event)
            hidden = beat["kind"] == "leads" and beat["unseen"] and beat["side"] != me and not after.seen[me] >> beat["cat"] & 1
            for key, value in event.items():
                if key in ("cat", "lead", "answer") and value is not None:
                    beat[key] = None if hidden else cat_id(value)
                elif key in ("side", "to_side", "winner"):
                    beat[key] = WHO[value != me]
                elif key in ("place", "to_place") and value is not None:
                    beat[key] = None if hidden and after.cats[event["cat"]].power.hides_place else E.PLACES[value]
            out.append(beat)
        return out

    def board(self, game: E.House, seat: str) -> dict[str, Any]:
        h, me = game, SEATS.index(seat)
        cards: dict[str, Any] = {}

        def show(cat: int) -> str:
            spec, cid = h.cats[cat], cat_id(cat)
            cards[cid] = {"name": spec.name, "key": spec.key, "number": spec.number, "breed": spec.breed,
                          "text": spec.power.text, "breed_text": BREED_TEXT[spec.breed], "flavor": spec.flavor,
                          "owner": WHO[cat // E.SIDE != me]}
            return cid

        def house(side: int) -> dict[str, Any]:
            t, head, at = h.totals[side], h.heads[side], E.points(h, side)
            hand = h.hand[side] if side == me else [c for c in h.hand[side] if h.seen[me] >> c & 1]
            return {"head": {"key": head.key, "name": head.name, "text": head.text},
                    "hand": [show(c) for c in hand], "hand_size": len(h.hand[side]), "library": len(h.library[side]),
                    **{E.PLACES[p]: [show(c) for c in h.lie[side][p]] for p in range(3)},
                    "counts": {E.PLACES[p]: t[p] for p in range(3)},
                    "better": E.couch(h, side), "sun_each": E.sun_each(h, side), "holds": E.holds(h, side),
                    "sick": E.sick(h, side), "next": h.next[side], "points": at, "score": E.score(h, side)}

        return {"turn": min(h.round, E.ROUNDS), "rounds": E.ROUNDS, "phase": h.phase, "leader": WHO[h.leader != me],
                "trick": self._trick(h, me, show), "marks": self._marks(h, me), "you": house(me), "foe": house(1 - me),
                "gone": [show(c) for c in h.gone], "cards": cards}

    def _trick(self, h: E.House, me: int, show: Any) -> Optional[dict[str, Any]]:
        """The floor: who leads what for which place, and the number to beat."""
        t = h.trick
        if t.lead is None or h.phase == E.OVER:
            return None
        covered = _covered(h, me)
        secret = covered and h.cats[t.lead].power.hides_place
        out: dict[str, Any] = {"by": WHO[h.leader != me], "place": None if secret else E.PLACES[t.place],
                               "lead": None if covered else show(t.lead), "covered": covered,
                               "blanket": E.unseen(h, t.lead),
                               "smaller_wins": None if covered else E.low_wins(h, t.lead)}
        if t.answer is None:
            why: list[tuple[str, int]] = []
            out["number"] = None if covered else E.number(h, t.lead, t.place, True, why=why)
            out["parts"] = [] if covered else why
            return out
        out |= {"answer": show(t.answer), "number": t.numbers[0], "answer_number": t.numbers[1],
                "winner": WHO[t.winner != me], "why": t.why}
        return out

    def _marks(self, h: E.House, me: int) -> dict[str, Any]:
        """For each cat in your hand, what it is worth now. As an answer: both numbers, whether it wins and what
        settles it, with the parts of its number (all None against a cat you cannot see). As a lead: its number at each
        place."""
        side = E.to_move(h)
        marks: dict[str, Any] = {}
        for cat in h.hand[me]:
            if h.phase == E.ANSWER and side == me:
                t, why = h.trick, []
                if _covered(h, me):
                    known = None if h.cats[t.lead].power.hides_place else t.place
                    n = None if known is None else E.number(h, cat, known, False, why=why)
                    marks[cat_id(cat)] = {"number": n, "against": None, "wins": None, "why": None, "parts": why}
                    continue
                leads, (theirs, mine), settled = E.compare(h, t.lead, cat, t.place)
                E.number(h, cat, t.place, False, t.lead, why=why)
                marks[cat_id(cat)] = {"number": mine, "against": theirs, "wins": not leads, "why": settled, "parts": why}
            else:
                marks[cat_id(cat)] = {E.PLACES[p]: E.number(h, cat, p, True) for p in range(3)}
        return marks


def _covered(h: E.House, me: int) -> bool:
    """Whether the cat on the floor is under the blanket for this side."""
    t = h.trick
    return (h.phase == E.ANSWER and h.leader != me and E.unseen(h, t.lead) and not h.seen[me] >> t.lead & 1)


GAME = Cats()
