"""Cats on the table: two houses, three places in each, and the two cats on the floor between them."""
from __future__ import annotations

import random
import time
from typing import Any, Iterator, Optional

from src.ai.cat_house import bot as bots
from src.ai.cat_house.port import PORT, SEATS, action, cat_id, covered, heard
from src.ai.cats import registry
from src.ai.core.port import Action
from src.cards.cats.house import BREED_TEXT, DECKS
from src.engine import cat_house as E
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from

WHO = ("you", "foe")


class Cats(TableGame):
    id, name, port = "cats", "Cats", PORT

    def decks(self) -> list[Deck]:
        return [Deck(d.name, d.name, d.line, art=f"cat:{d.head.key}") for d in DECKS.values()]

    def first_match(self) -> tuple[str, str]:
        return "Couch Empire", "Greg's Diary"

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def heard(self, game: E.House, move: Action) -> str:
        return heard(game, move)

    def library(self, game: E.House, seat: str) -> list[str]:
        return [game.cats[c].name for c in game.library[SEATS.index(seat)]]

    def unseen(self, game: E.House, seat: str, foe: str) -> dict[str, Any]:
        """The cats of ``foe`` still to come: in hand, in the deck, and the one under the blanket."""
        h, me = game, SEATS.index(seat)
        held = [c for c in h.hand[1 - me] if not h.seen[me] >> c & 1]
        cats = held + h.library[1 - me] + ([h.trick.lead] if covered(h, me) else [])
        return {"cards": sorted(h.cats[c].name for c in cats), "held": len(held)}

    def lines(self, game: E.House, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        h, me = game.copy(), SEATS.index(seat)
        found = bots.search(h, me, bots.LOOKS, random.Random(seed), time.monotonic() + seconds)
        return [(action(h, move),) for move in sorted(found, key=lambda m: -found[m][0])[:4]]

    def play_out(self, game: E.House, seat: str, seed: int) -> float:
        """How the match ends for ``seat`` when both sides play on, each looking one trick ahead: 1 won, 0 lost."""
        me = SEATS.index(seat)
        bots.play_on(game, random.Random(seed))
        d = E.score(game, me) - E.score(game, 1 - me)
        return 1.0 if d > 0 else 0.0 if d < 0 else 0.5

    def tell(self, board: dict[str, Any]) -> str:
        return "\n".join(_told(board))

    def beats(self, before: Any, after: Any, action: Action, seat: str) -> list[dict[str, Any]]:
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
            t, head = h.totals[side], h.heads[side]
            hand = h.hand[side] if side == me else [c for c in h.hand[side] if h.seen[me] >> c & 1]
            return {"head": {"key": head.key, "name": head.name, "text": head.text},
                    "hand": [show(c) for c in hand], "hand_size": len(h.hand[side]), "library": len(h.library[side]),
                    **{E.PLACES[p]: [show(c) for c in h.lie[side][p]] for p in range(3)},
                    "counts": {E.PLACES[p]: t[p] for p in range(3)},
                    "better": E.better(h, side), "couch_better": E.couch(h, side), "sun_each": E.sun_each(h, side), "holds": E.holds(h, side),
                    "sick": E.sick(h, side), "next": h.next[side], "points": E.points(h, side), "score": E.score(h, side)}

        return {"turn": min(h.round, E.ROUNDS), "rounds": E.ROUNDS, "phase": h.phase, "leader": WHO[h.leader != me],
                "trick": self._trick(h, me, show), "marks": self._marks(h, me), "you": house(me), "foe": house(1 - me),
                "gone": [show(c) for c in h.gone], "cards": cards}

    def _trick(self, h: E.House, me: int, show: Any) -> Optional[dict[str, Any]]:
        """The floor: who leads what for which place, and the number to beat."""
        t = h.trick
        if t.lead is None or h.phase == E.OVER:
            return None
        hidden = covered(h, me)
        secret = hidden and h.cats[t.lead].power.hides_place
        out: dict[str, Any] = {"by": WHO[h.leader != me], "place": None if secret else E.PLACES[t.place],
                               "lead": None if hidden else show(t.lead), "covered": hidden,
                               "blanket": E.unseen(h, t.lead, h.leader),
                               "smaller_wins": None if hidden else E.low_wins(h, t.lead)}
        if t.answer is None:
            why: list[tuple[str, int]] = []
            out["number"] = None if hidden else E.number(h, t.lead, h.leader, t.place, True, why=why)
            out["parts"] = why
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
                if covered(h, me):
                    known = None if h.cats[t.lead].power.hides_place else t.place
                    n = None if known is None else E.number(h, cat, me, known, False, why=why)
                    marks[cat_id(cat)] = {"number": n, "against": None, "wins": None, "why": None, "parts": why}
                    continue
                leads, (theirs, mine), settled = E.compare(h, t.lead, cat, t.place)
                E.number(h, cat, me, t.place, False, t.lead, why=why)
                marks[cat_id(cat)] = {"number": mine, "against": theirs, "wins": not leads, "why": settled, "parts": why}
            else:
                marks[cat_id(cat)] = {E.PLACES[p]: E.number(h, cat, me, p, True) for p in range(3)}
        return marks


def _told(board: dict[str, Any]) -> Iterator[str]:
    """The board in words for an AI."""
    cards, trick, phase = board["cards"], board["trick"], board["phase"]

    def cat(cid: str) -> str:
        c = cards[cid]
        return f"[{cid}] {c['name']} ({c['number']}, {c['breed']})"

    def cats(ids: list[str]) -> str:
        return ", ".join(cat(c) for c in ids) or "nobody"

    yield f"Round {board['turn']} of {board['rounds']}. {'You lead' if board['leader'] == 'you' else 'They lead'} this round."
    if trick is not None:
        lead = "a cat under a blanket" if trick["covered"] else f"{cat(trick['lead'])}, worth {trick['number']} here"
        yield (f"On the floor: {'your' if trick['by'] == 'you' else 'their'} lead, {lead}, "
               + (f"for the {trick['place']}." if trick["place"] else "for a place they keep secret.")
               + ("" if trick["covered"] else f" The {'smaller' if trick['smaller_wins'] else 'bigger'} number wins, a tie goes to the lead."))
        if "answer" in trick:
            yield (f"The answer: {cat(trick['answer'])}, worth {trick['answer_number']}. "
                   f"{'You' if trick['winner'] == 'you' else 'They'} won the trick.")
    if phase == "answer" and board["leader"] == "foe":
        yield "Your answers now: " + "; ".join(
            f"{cards[c]['name']} " + ("?" if m["number"] is None else str(m["number"]))
            + ("" if m["wins"] is None else " wins" if m["wins"] else " loses")
            + (" by its power" if m["why"] == "power" else "") for c, m in board["marks"].items())
    elif phase == "lead" and board["leader"] == "you":
        yield "Your cats if they lead, for couch/sunbeam/bowl: " + "; ".join(
            f"{cards[c]['name']} {m['couch']}/{m['sunbeam']}/{m['bowl']}" for c, m in board["marks"].items())
    for who, h in (("You", board["you"]), ("They", board["foe"])):
        n, p = h["counts"], h["points"]
        yield (f"{who}: {h['score']} points. Head of the house: {h['head']['name']} ({h['head']['text']}) "
               f"All cats {h['better']} better" + (f", the next one {h['next']} more" if h["next"] else "") + ".")
        yield f"  couch, {n['couch']} cats, makes the others {h['couch_better']} better: {cats(h['couch'])}"
        yield f"  sunbeam, {n['sunbeam']} cats at {h['sun_each']}, {p['sunbeam']} points: {cats(h['sunbeam'])}"
        yield (f"  bowl, {n['bowl']} cats, holds {h['holds']}{', SICK' if h['sick'] else ''}, {p['bowl']} points: {cats(h['bowl'])}")
        if p["more"] or p["couch"]:
            yield f"  points besides: {p['more'] + p['couch']}"
        unknown = h["hand_size"] - len(h["hand"])
        yield (f"  hand: {cats(h['hand']) if h['hand'] or not unknown else ''}"
               + (f"{' and ' if h['hand'] else ''}{unknown} you cannot see" if unknown else "")
               + f"; {h['library']} more in the deck")
    if board["gone"]:
        yield f"Ran off, in no house: {cats(board['gone'])}"


GAME = Cats()
