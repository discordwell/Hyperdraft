"""Cats on the table: two houses, three places in each, and the two cats on the floor between them."""
from __future__ import annotations

import random
import time
from typing import Any, Iterator, Optional

from src.ai.cat_house import bot as bots
from src.ai.cat_house.judge import Judge
from src.ai.cat_house.port import PORT, SEATS, action, cat_id, covered, heard
from src.ai.cats import registry
from src.ai.core.port import Action
from src.cards.cats.house import BREED_TEXT, DECKS
from src.engine import cat_house as E
from src.table import telling
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from

WHO = ("you", "foe")
GUEST_LOOKS = 60_000  # at most, for one look at a turn: some three seconds


class Cats(TableGame):
    id, name, port = "cats", "Cats", PORT

    def decks(self) -> list[Deck]:
        return [Deck(d.name, d.name, d.line, art=f"cat:{d.head.key}") for d in DECKS.values()]

    def first_match(self) -> tuple[str, str]:
        return "Couch Empire", "Naptime Tyrants"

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

    def searched(self, game: E.House, seat: str, until: float, seed: int) -> list[tuple[Action, int, float, float]]:
        """Hard's own search, looking longer than Hard does. Playing its best moves on would throw away what it learned."""
        h, me = game.copy(), SEATS.index(seat)
        if len(E.legal(h)) < 2:
            return []
        found = bots.search(h, me, GUEST_LOOKS, random.Random(seed), until, Judge(h))
        return [(action(h, move), n, won, squares) for move, (n, _, _, _, won, squares) in found.items() if n]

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
        """What the move did, in order: ``leads``, ``meets`` (the answer sits down beside the lead), ``fight``, ``lies``,
        ``moves``, ``leaves``, ``returns``, ``visits``, ``points``, ``sick``, ``well``, ``picks``, ``again``, ``draws``.
        Sides read "you" and "foe"; a cat led unseen is not named. ``set`` holds what each changed on the board."""
        me, out, was = SEATS.index(seat), [], self.board(before, seat)
        for event in after.events or ():
            beat = {k: v for k, v in event.items() if k != "then"}
            hidden = beat["kind"] == "leads" and beat["unseen"] and beat["side"] != me and not after.seen[me] >> beat["cat"] & 1
            for key, value in event.items():
                if key in ("cat", "lead", "answer") and value is not None:
                    beat[key] = None if hidden else cat_id(value)
                elif key in ("side", "to_side", "winner"):
                    beat[key] = WHO[value != me]
                elif key in ("place", "to_place") and value is not None:
                    beat[key] = None if hidden and after.cats[event["cat"]].power.hides_place else E.PLACES[value]
            now = self.board(event["then"], seat)
            beat["set"], was = _changed(was, now), now
            if beat["kind"] == "fight":
                out.append(beat | {"kind": "meets"})
                beat["set"] = {}
            out.append(beat)
        return out

    def board(self, game: E.House, seat: str) -> dict[str, Any]:
        h, me = game, SEATS.index(seat)
        cards: dict[str, Any] = {}

        def show(cat: int) -> str:
            spec, cid = h.cats[cat], cat_id(cat)
            cards[cid] = {"name": spec.name, "kind": "cat", "key": spec.key, "number": spec.number, "breed": spec.breed,
                          "text": spec.power.text, "short": spec.power.short, "breed_text": BREED_TEXT[spec.breed],
                          "flavor": spec.flavor, "owner": WHO[cat // E.SIDE != me]}
            return cid

        def house(side: int) -> dict[str, Any]:
            t, head, who = h.totals[side], h.heads[side], WHO[side != me]
            hand = h.hand[side] if side == me else [c for c in h.hand[side] if h.seen[me] >> c & 1]
            says = head.text if side == me else head.theirs
            cards[f"{who}_head"] = {"name": head.name, "kind": "head", "key": head.key, "text": says,
                                    "short": head.short, "flavor": head.flavor}
            for place, text in zip(E.PLACES, _says(h, side)):
                cards[f"{who}_{place}"] = {"name": f"{'Your' if side == me else 'Their'} {place}", "kind": "place",
                                           "key": place, "text": text}
            return {"head": {"key": head.key, "name": head.name, "text": says},
                    "hand": [show(c) for c in hand], "hand_size": len(h.hand[side]), "library": len(h.library[side]),
                    **{E.PLACES[p]: [show(c) for c in h.lie[side][p]] for p in range(3)},
                    "counts": {E.PLACES[p]: t[p] for p in range(3)},
                    "better": E.better(h, side), "couch_better": E.couch(h, side), "sun_each": E.sun_each(h, side),
                    "bowl_each": E.SICK_POINTS if E.sick(h, side) else E.BOWL_POINTS, "holds": E.holds(h, side),
                    "sick": E.sick(h, side), "next": h.next[side], "points": E.points(h, side), "score": E.score(h, side)}

        return {"turn": min(h.round, E.ROUNDS), "rounds": E.ROUNDS, "phase": h.phase, "leader": WHO[h.leader != me],
                "trick": self._trick(h, me, show), "marks": self._marks(h, me), "stakes": _stakes(h, me),
                "you": house(me), "foe": house(1 - me), "gone": [show(c) for c in h.gone], "cards": cards}

    def _trick(self, h: E.House, me: int, show: Any) -> Optional[dict[str, Any]]:
        """The floor: who leads what for which place, and the number to beat."""
        t = h.trick
        if t.lead is None or h.phase == E.OVER:
            return None
        hidden = covered(h, me)
        secret = hidden and h.cats[t.lead].power.hides_place
        out: dict[str, Any] = {"by": WHO[h.leader != me], "place": None if secret else E.PLACES[t.place],
                               "lead": None if hidden else show(t.lead), "covered": hidden,
                               "blanket": E.unseen(h, t.lead),
                               "smaller_wins": None if hidden else E.low_wins(h, t.lead)}
        if t.answer is None:
            why: list[tuple[str, int]] = []
            out["number"] = None if hidden else E.number(h, t.lead, h.leader, t.place, True, why=why)
            out["parts"] = why
            return out
        parts = t.parts or ([], [])
        return out | {"answer": show(t.answer), "number": t.numbers[0], "answer_number": t.numbers[1],
                      "winner": WHO[t.winner != me], "why": t.why, "parts": parts[0], "answer_parts": parts[1]}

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


def _changed(was: dict[str, Any], now: dict[str, Any]) -> dict[str, Any]:
    """The values of the board that a beat changed, by path."""
    out = {key: now[key] for key in ("trick", "gone") if now[key] != was[key]}
    out |= {f"{who}.{key}": value for who in WHO for key, value in now[who].items() if value != was[who][key]}
    return out | {f"cards.{cid}": card for cid, card in now["cards"].items() if card != was["cards"].get(cid)}


def _says(h: E.House, side: int) -> tuple[str, str, str]:
    """What the three places of a house do now, in words."""
    whose, holds, each = "your", E.holds(h, side), E.sun_each(h, side)
    gives = 0 if h.totals[1 - side][E.HUSH] else h.heads[side].couch_gives
    couch = f"Each cat on it makes the cats of this house {gives} better in a trick." if gives else "It helps nobody while Jealous Delilah lies in the other house."
    sun = f"{each} point{'s' * (each != 1)} for each cat in it."
    bowl = (f"{E.BOWL_POINTS} points for each cat, as long as no more than {holds} eat here. One more and they are all sick: "
            f"then each costs {-E.SICK_POINTS} point.")
    return couch, sun, bowl


def _stakes(h: E.House, me: int) -> dict[str, Any]:
    """What two cats more at each place would be worth to either house, in points and in how much better its cats get."""
    out: dict[str, Any] = {}
    for place, at in zip(E.PLACES, (E.ON_COUCH, E.IN_SUN, E.AT_BOWL)):
        out[place] = {}
        for side in (me, 1 - me):
            then = h.copy()
            then.totals[side][at] += 2
            out[place][WHO[side != me]] = {"points": E.score(then, side) - E.score(h, side), "better": E.better(then, side) - E.better(h, side)}
    return out


def _told(board: dict[str, Any]) -> Iterator[str]:
    """The board in words for an AI. In a preview any value may be ``UNSURE``, which reads "?"."""
    cards, trick, say = board["cards"], board["trick"], telling.value

    def cat(cid: Any) -> str:
        c = cards.get(cid) if isinstance(cid, str) else None
        return "?" if c is None else f"[{cid}] {c['name']} ({c['number']}, {c['breed']})"

    def cats(ids: Any) -> str:
        return (", ".join(cat(c) for c in ids) or "nobody") if isinstance(ids, list) else "?"

    leader = {"you": "You lead", "foe": "They lead"}.get(say(board["leader"]), "? leads")
    yield f"Round {say(board['turn'])} of {board['rounds']}. {leader} this round."
    if isinstance(trick, dict) and "by" in trick:
        lead = ("a cat under a blanket" if trick["covered"] is True
                else f"{cat(trick['lead'])}, worth {say(trick['number'])} here")
        yield (f"On the floor: {'your' if trick['by'] == 'you' else 'their'} lead, {lead}, "
               + (f"for the {say(trick['place'])}." if trick["place"] else "for a place they keep secret.")
               + {True: " The smaller number wins", False: " The bigger number wins"}.get(
                   trick["smaller_wins"] if trick["smaller_wins"] in (True, False) else None, " What wins is not known yet")
               + ", a tie goes to the lead.")
        if "answer" in trick:
            yield f"The answer: {cat(trick['answer'])}, worth {say(trick['answer_number'])}. Won by: {say(trick['winner'])}."
    marks = [(cards[c]["name"], m) for c, m in board["marks"].items() if c in cards]
    if board["phase"] == "answer" and board["leader"] == "foe":
        yield "Your answers now: " + "; ".join(
            f"{name} {'?' if m.get('number') is None else say(m['number'])}"
            + {True: " wins", False: " loses"}.get(m["wins"] if m.get("wins") in (True, False) else None, "")
            + (" by its power" if m.get("why") == "power" else "") for name, m in marks)
    elif board["phase"] == "lead" and board["leader"] == "you":
        yield "Your cats if they lead, for couch/sunbeam/bowl: " + "; ".join(
            f"{name} " + "/".join(say(m[p]) for p in E.PLACES) for name, m in marks)
    for who, h in (("You", board["you"]), ("They", board["foe"])):
        n, p = h["counts"], h["points"]
        yield (f"{who}: {say(h['score'])} points. Head of the house: {h['head']['name']} ({h['head']['text']}) "
               f"All cats {say(h['better'])} better" + (f", the next one {say(h['next'])} more" if h["next"] else "") + ".")
        yield f"  couch, {say(n['couch'])} cats, makes the others {say(h['couch_better'])} better: {cats(h['couch'])}"
        yield (f"  sunbeam, {say(n['sunbeam'])} cats at {say(h['sun_each'])}, {say(p['sunbeam'])} points: "
               f"{cats(h['sunbeam'])}")
        yield (f"  bowl, {say(n['bowl'])} cats, holds {say(h['holds'])}{', SICK' if h['sick'] is True else ''}, "
               f"{say(p['bowl'])} points: {cats(h['bowl'])}")
        if p["more"] or p["couch"]:
            yield f"  other points: {say(p['more'])} from powers, {say(p['couch'])} from the couch"
        hand = h["hand"] if isinstance(h["hand"], list) else []
        unknown = h["hand_size"] - len(hand) if isinstance(h["hand_size"], int) else "some"
        held = [cats(hand)] * bool(hand) + [f"{unknown} you cannot see"] * bool(unknown)
        yield f"  hand: {' and '.join(held) or 'nobody'}; {say(h['library'])} more in the deck"
    if board["gone"]:
        yield f"Ran off, in no house: {cats(board['gone'])}"


GAME = Cats()
