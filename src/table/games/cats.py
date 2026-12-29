"""Cats on the table: two houses, three places in each, and the two cats on the floor between them."""
from __future__ import annotations

import random
import time
from collections import Counter
from typing import Any, Iterator, Optional

from src.ai.cat_house import bets, bot as bots
from src.ai.cat_house.judge import Judge
from src.ai.cat_house.port import PORT, SEATS, action, cat_id, covered, heard, move_of
from src.ai.cats import registry
from src.ai.core.fork import as_world
from src.ai.core.port import Action
from src.ai.core.seeds import bot_rng
from src.cards.cats.house import BREED_TEXT, CATS, DECKS
from src.engine import cat_house as E
from src.table import telling
from src.table.dearest import Bounds
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from

WHO = ("you", "foe")
COUNTED = 3  # points a house gains at once from which the page counts them out on the cats they come from
GOES = ("lies", "moves", "leaves", "visits", "returns")  # what is told of a cat that goes somewhere
GUEST_LOOKS = 60_000  # at most, for one look at a turn: some three seconds


class Cats(TableGame):
    id, name, port = "cats", "Cats", PORT
    passing = {"House.events": None}
    rounds = True
    dearest = {name: Bounds() for name in DECKS}

    def decks(self) -> list[Deck]:
        return [Deck(d.name, d.name, d.line, art=f"cat:{d.head.key}") for d in DECKS.values()]

    def first_match(self) -> tuple[str, str]:
        return "Couch Empire", "Snack Rush"  # Greg lets whoever loses begin again: not what one meets first (25 of 40 first matches won, 23 against him; 2026-12-24)

    def printed(self) -> dict[str, Any]:
        return {**E._CATS, **{f"head of the house: {key}": head for key, head in E._HEADS.items()}}

    def stood(self, game: E.House) -> None:
        E.add_up(game)

    def turn_name(self, board: dict[str, Any]) -> str:
        return f"Round {board['turn']}"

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
        return {"cards": sorted(h.cats[c].name for c in E.unknown(h, me)), "held": len(held)}

    def worlds(self, game: E.House, seat: str) -> list[E.House]:
        worlds = [as_world(w, seat) for w in E.deals(game, SEATS.index(seat))]
        for w in worlds:
            w.one_of_many = True
        return worlds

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

    def seen_better(self, own: dict[str, Any], better: dict[str, Any]) -> bool:
        """In the score, or in how much better the couch makes one's cats, each against theirs. "Better" ended at 17 to 16 like the player's own way, with another cat gone,
        and nobody could tell what was better about it; and whoever sees the score come out lower takes the page to be wrong, whatever ten later rounds would say
        (a new player and the lead of the card games, 29 December 2026)."""
        ahead = lambda board, of: board["you"][of] - board["foe"][of]
        return any(ahead(better, of) > ahead(own, of) for of in ("score", "better"))

    def yardstick(self, seat: str, deck: str, seed: int) -> bots.Bot:
        """Regular as it was when "Round 7 cost you the most" was counted (29 December 2026): it always takes the cat it holds to be best."""
        return bots.Bot(seat, bots.Level(looks=0, near=0.0), bot_rng(seed))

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
        Sides read "you" and "foe"; a cat led unseen is not named. ``moves`` and ``leaves`` name the cat whose doing it is
        (``sent_by``), and what it does (``does``: "drives"). ``set`` holds what each changed on the board.
        ``gains`` are the points of a house that rose by ``COUNTED`` or more, by the cats they come from; from several cats
        they are a beat of their own, ``counts``, which follows the one that brought them and has the numbers in its ``set``; where a
        cat is paid by each of several, it stands for that beat and names it (``paid``).
        A bowl that gets too full is told in three: ``fills``, the cat that did it, wherever it lies; ``sick``; and ``falls``,
        what each cat there costs the house now. Until then nobody at it is sick, and it is worth what it was.
        ``works``: the cats whose doing in the other house has just begun, or grown.
        ``without``, in the first beat: what the move would have come to otherwise (``_without``), for the last page.
        A house's score never turns back while cats still go: where it would, it waits until the last of them is down (``_at_once``)."""
        me, out, was, stood = SEATS.index(seat), [], self._drawn(before, seat), before
        ends: list[tuple[str, E.House]] = []  # for each of ``out`` what it tells of, and the match after it
        events = after.events or ()
        full: dict[int, tuple[E.House, int]] = {}  # by the side whose bowl is too full, which is not told yet: how all stood before, and who made it so
        for i, event in enumerate(events):
            gains = {WHO[side != me]: gained for side in (0, 1) if (gained := _gains(stood, event, side))}
            for told in events[i:]:
                if told["kind"] == "sick" and told["side"] not in full and E.sick(event["then"], told["side"]):
                    full[told["side"]] = stood, event["cat"]
            works = [w for w in _works(stood, event["then"]) if full.get(w[1], (None, None))[1] != w[0]]
            stood = event["then"]
            beat = {k: v for k, v in event.items() if k not in ("then", "among")}
            hidden = beat["kind"] == "leads" and beat["unseen"] and beat["side"] != me and not after.seen[me] >> beat["cat"] & 1
            for key, value in event.items():
                if key in ("cat", "lead", "answer", "sent_by", "hushed") and value is not None:
                    beat[key] = None if hidden else cat_id(value)
                elif key in ("side", "to_side", "winner"):
                    beat[key] = WHO[value != me]
                elif key in ("place", "to_place") and value is not None:
                    beat[key] = None if hidden and after.cats[event["cat"]].power.hides_place else E.PLACES[value]
            if works:
                beat["works"] = [{"cat": cat_id(cat), "side": WHO[side != me], "place": E.PLACES[place]} for cat, side, place in works]
            now, falls = self._drawn(event["then"], seat), None
            if beat["kind"] == "sick":
                well, cat = full.pop(event["side"])
                falls = _falls(well, stood, event["side"])
                out.append({"kind": "fills", "cat": cat_id(cat), "side": beat["side"], "place": E.PLACES[E.BOWL], "set": {}})
                _as_worth(now, was, beat["side"])
            for side in full:
                _as_worth(now, was, WHO[side != me])
                _as_well(now, was, WHO[side != me])
            beat["set"], was = _changed(was, now), now
            if falls:
                now = self._drawn(event["then"], seat)
                out += [beat, {"kind": "falls", "side": beat["side"], "gains": {beat["side"]: falls}, "set": _changed(was, now)}]
                was = now
                ends += [("sick", stood)] * (len(out) - len(ends))
                continue
            if beat["kind"] == "fight":
                out.append(beat | {"kind": "meets"})
                beat["set"] = {}
            if not gains:
                out.append(beat)
            elif max(map(len, gains.values())) == 1:
                out.append(beat | {"gains": gains})
            else:
                numbers = {f"{who}.{key}" for who in gains for key in ("points", "score")} | {f"cards.{who}_points" for who in gains}
                counts = {"kind": "counts", "side": max(gains, key=lambda who: sum(n for _, parts in gains[who] for n in parts.values())),
                          "gains": gains, "set": {k: v for k, v in beat["set"].items() if k in numbers}}
                beat["set"] = {k: v for k, v in beat["set"].items() if k not in numbers}
                out += [counts | {"paid": beat["cat"], "points": beat["points"]}] if beat["kind"] == "points" else [beat, counts]
            ends += [(event["kind"], stood)] * (len(out) - len(ends))
        out = _at_once(out, ends, before, me)
        if out and before.phase in (E.ANSWER, E.PLACE, E.CHOOSE) and action is not None:
            out[0]["without"] = _without(before, after, move_of(before, action), me)
        return out

    def board(self, game: E.House, seat: str) -> dict[str, Any]:
        out = self._drawn(game, seat, bet=not hasattr(game, "one_of_many"))
        out["you"] |= _taught(out, game, SEATS.index(seat))
        return out

    def _drawn(self, h: E.House, seat: str, bet: bool = False) -> dict[str, Any]:
        """The board. ``bets`` are the dear part: they are left out inside a move and in the many deals of a preview,
        which would not agree on them."""
        me = SEATS.index(seat)
        cards: dict[str, Any] = {}

        def face(cat: int, side: int) -> dict[str, Any]:
            """A cat as it works for ``side``: across the table its words are told the other way round, "you" is who reads."""
            spec = h.cats[cat]
            says = spec.power.told(h.heads[side], side == me)
            return {"name": spec.name, "kind": "cat", "key": spec.key, "number": spec.number, "breed": spec.breed,
                    "text": E.plain(says), "says": says, "breed_text": BREED_TEXT[spec.breed],
                    "flavor": spec.flavor, "owner": WHO[cat // E.SIDE != me]}

        def show(cat: int, side: int = me) -> str:
            cards[cat_id(cat)] = face(cat, side)
            return cat_id(cat)

        def house(side: int) -> dict[str, Any]:
            t, head, who, your = h.totals[side], h.heads[side], WHO[side != me], "Your" if side == me else "Their"
            hand = h.hand[side] if side == me else [c for c in h.hand[side] if h.seen[me] >> c & 1]
            says = head.says if side == me else head.theirs
            cards[f"{who}_head"] = {"name": head.name, "kind": "head", "key": head.key, "text": E.plain(says),
                                    "says": says, "flavor": head.flavor}
            if h.next[side]:
                cards[f"{who}_next"] = {"name": f"{your} next cat: +{h.next[side]}", "kind": "sign", "key": "next",
                                        "text": f"It is {h.next[side]} better, in the next round alone."}
            for place, (worth, text) in zip((*E.PLACES, "points"), (*_says(h, side, me), (_signed(E.score(h, side)), _sum(h, side)))):
                cards[f"{who}_{place}"] = {"name": f"{your} {place}: {worth}", "kind": "place", "key": place, "text": text}
            cards[f"{who}_points"]["number"] = E.score(h, side)
            return {"head": {"key": head.key, "name": head.name, "text": E.plain(says)},
                    "hand": [show(c, side) for c in hand], "hand_size": len(h.hand[side]), "library": len(h.library[side]),
                    "comes": _comes(h, side), "stays": _stays(h, side) if side == me else [], **{E.PLACES[p]: [show(c, side) for c in h.lie[side][p]] for p in range(3)},
                    "counts": {E.PLACES[p]: t[p] for p in range(3)}, "trades_at": _trades_at(h, side, me),
                    "better": E.better(h, side), "couch_better": E.couch(h, side), "sun_each": E.sun_each(h, side),
                    "bowl_each": E.SICK_POINTS if E.sick(h, side) else E.BOWL_POINTS, "holds": E.holds(h, side),
                    "sick": E.sick(h, side), "next": h.next[side], "points": E.points(h, side), "score": E.score(h, side)}

        unknown = E.unknown(h, me)
        for cat in unknown:
            cards[f"~{h.cats[cat].key}"] = face(cat, 1 - me)  # what they still have, by name and not by where it is
        held = len([c for c in h.hand[1 - me] if not h.seen[me] >> c & 1])
        cards["foe_unseen"] = {"name": "Behind the hedge", "kind": "place", "key": "hedge",
                               "text": _still(h, unknown, held), "number": held}
        for side in (me, 1 - me):
            if says := _trader(h, side, me):
                cards[f"{WHO[side != me]}_trades"] = {"name": says[0], "kind": "sign", "key": "trades", "text": E.plain(says[1]), "says": says[1]}
        for key, (name, text) in (("stake", _stake(h, me)), ("basket", _basket(h, me)), ("clock", _clock(h)), ("lamp", _lamp(h, me))):
            cards[key] = {"name": name, "kind": "sign", "key": key, "text": text}
        if covered(h, me):
            cards["blanket"] = {"name": "Somebody under a blanket", "kind": "sign", "key": "blanket",
                                "text": "A Sneaky cat leads unseen. Nobody knows who it is until you have answered: it is one of the faces beside it."}
        trick = self._trick(h, me, show)
        if trick and trick["blanket"] and trick["lead"] and "answer" not in trick:
            if not covered(h, 1 - h.leader):
                cards[trick["lead"]]["breed_text"] = "Leads under a blanket, but " + ("they saw it in your hand, so they know it." if h.leader == me else "you saw it in their hand, so you know it.")
            elif h.leader == me:  # a player lost her to the one cat that beat her and could take her, and wondered (2026-12-29)
                cards[trick["lead"]]["breed_text"] = "Leads under a blanket. They do not know who it is until they have answered."
        return {"turn": min(h.round, E.ROUNDS), "rounds": E.ROUNDS, "phase": h.phase, "wants": _wants(h, me), "leader": WHO[h.leader != me],
                "trick": trick, "marks": self._marks(h, me), "known": self._known(h, me), "bets": _bets(h, me) if bet else {},
                "you": house(me), "foe": house(1 - me), "gone": [show(c) for c in h.gone], "cards": cards}

    def _trick(self, h: E.House, me: int, show: Any) -> Optional[dict[str, Any]]:
        """The floor: who leads what for which place, and the number to beat."""
        t = h.trick
        if t.lead is None or h.phase == E.OVER:
            return None
        hidden = covered(h, me)
        secret = hidden and h.cats[t.lead].power.hides_place
        out: dict[str, Any] = {"by": WHO[h.leader != me], "place": None if secret else E.PLACES[t.place],
                               "lead": None if hidden else show(t.lead, h.leader), "covered": hidden,
                               "blanket": E.unseen(h, t.lead),
                               "smaller_wins": None if hidden else E.low_wins(h, t.lead)}
        if t.answer is None:
            why: list[tuple[str, int]] = []
            out["number"] = None if hidden else E.number(h, t.lead, h.leader, t.place, True, why=why)
            out["parts"] = why
            return out
        parts = t.parts or ([], [])
        return out | {"answer": show(t.answer, 1 - h.leader), "number": t.numbers[0], "answer_number": t.numbers[1],
                      "winner": WHO[t.winner != me], "why": t.why, "parts": parts[0], "answer_parts": parts[1]}

    def _known(self, h: E.House, me: int) -> dict[str, Any]:
        """What each cat of their hand that you can see is worth now at each place: as a lead while they lead, else as an answer."""
        leads = h.phase == E.LEAD and h.leader != me
        return {cat_id(c): {E.PLACES[p]: E.number(h, c, 1 - me, p, leads) for p in range(3)} for c in h.hand[1 - me] if h.seen[me] >> c & 1}

    def _marks(self, h: E.House, me: int) -> dict[str, Any]:
        """For each cat in your hand, what it is worth now. As an answer: both numbers, whether it wins and what
        settles it, with the parts of its number (their half None against a cat you cannot see). As a lead, or as the
        answer to one whose place is a secret: its number at each place."""
        side = E.to_move(h)
        marks: dict[str, Any] = {}
        for cat in h.hand[me]:
            if h.phase == E.ANSWER and side == me:
                t, why = h.trick, []
                if covered(h, me):
                    if h.cats[t.lead].power.hides_place:
                        marks[cat_id(cat)] = {E.PLACES[p]: E.number(h, cat, me, p, False) for p in range(3)}
                        continue
                    n = E.number(h, cat, me, t.place, False, why=why)
                    # What is so whoever lies there is known: two cats sat up for an answer, and both that could lie there beat them (a player, 2026-12-29).
                    met = [E.compare(h, rival, cat, at) for rival, at in E.covers(h, me)]
                    ends, theirs, by = ({one(m) for m in met} for one in (lambda m: not m[0], lambda m: m[1][0], lambda m: m[2]))
                    mine = {m[1][1] for m in met}
                    marks[cat_id(cat)] = {"number": n if len(mine) != 1 else min(mine), "against": min(theirs) if len(theirs) == 1 else None,
                                          "wins": min(ends) if len(ends) == 1 else None, "why": min(by) if len(ends) == 1 == len(by) else None, "parts": why}
                    continue
                leads, (theirs, mine), settled = E.compare(h, t.lead, cat, t.place)
                E.number(h, cat, me, t.place, False, t.lead, why=why)
                marks[cat_id(cat)] = {"number": mine, "against": theirs, "wins": not leads, "why": settled, "parts": why}
            else:
                at = {E.PLACES[p]: E.number(h, cat, me, p, True) for p in range(3)}
                if len(set(at.values())) == 1:  # the 10 on a Sleek cat has its 2 for leading in it, and a player counted 12 (2026-12-29)
                    E.number(h, cat, me, 0, True, why=(why := []))
                    at["parts"] = why
                marks[cat_id(cat)] = at
        return marks


def _changed(was: dict[str, Any], now: dict[str, Any]) -> dict[str, Any]:
    """The values of the board that a beat changed, by path."""
    out = {key: now[key] for key in ("trick", "gone") if now[key] != was[key]}
    out |= {f"{who}.{key}": value for who in WHO for key, value in now[who].items() if value != was[who][key]}
    return out | {f"cards.{cid}": card for cid, card in now["cards"].items() if card != was["cards"].get(cid)}


def _at(h: E.House, side: int) -> Iterator[tuple[int, int, int]]:
    """Every cat that counts at a place of the side's house, with the place and as how many: one may count at two, or in both houses."""
    for owner in (side, 1 - side):
        for cat, place in E.cats_at(h, owner):
            adds = h.cats[cat].power.adds
            if owner == side:
                yield cat, place, adds.counts
                if adds.couch_too:
                    yield cat, E.COUCH, adds.counts
            elif adds.both:
                yield cat, place, 1


def _shares(h: E.House, side: int) -> dict[tuple[int, str], int]:
    """The side's points by the cat that brings them and by where they stand (the keys of ``E.points``). What cats did in earlier rounds is left out: no cat brings that any more."""
    t, out = h.totals[side], Counter()
    each = (t[E.COUCH_EACH], E.sun_each(h, side), E.SICK_POINTS if E.sick(h, side) else E.BOWL_POINTS)
    for cat, place, n in _at(h, side):
        own = h.cats[cat].power.adds.own_points
        out[cat, E.PLACES[place]] += each[place] * n if own is None or place != E.BOWL else own
    for cat, place in E.cats_at(h, side):
        adds = h.cats[cat].power.adds
        if adds.on in (None, place):
            out[cat, "more"] += adds.points
    for cat, place, n in _at(h, 1 - side):
        if place == E.COUCH:
            out[cat, "more"] += t[E.RENT] * n
    return out


def _gains(was: E.House, event: dict[str, Any], side: int) -> list[tuple[str, dict[str, int]]]:
    """Which cats bring the side what it has more after an event, and where it stands; nobody when that is less than ``COUNTED``."""
    now = event["then"]
    if E.score(now, side) - E.score(was, side) < COUNTED:
        return []
    more = _shares(now, side)
    more.subtract(_shares(was, side))
    if event["kind"] == "points" and event["side"] == side:
        t = now.trick
        there = [(cat, n) for cat, place, n in _at(now, side) if place == t.place] if event.get("among") else [(event["cat"], event["points"])]
        for cat, n in there:
            more[cat, "more"] += n
    cats: dict[int, dict[str, int]] = {}
    for (cat, where), n in more.items():
        if n:
            cats.setdefault(cat, {})[where] = n
    return [(cat_id(cat), parts) for cat, parts in cats.items() if sum(parts.values()) > 0]


def _falls(was: E.House, now: E.House, side: int) -> list[tuple[str, dict[str, int]]]:
    """What each cat at the side's bowl costs it, now that they are sick, against what it brought before; nobody where that is no loss."""
    less = Counter({cat: n for (cat, where), n in _shares(now, side).items() if where == "bowl"})
    less.subtract({cat: n for (cat, where), n in _shares(was, side).items() if where == "bowl"})
    return [(cat_id(cat), {"bowl": n}) for cat, n in less.items() if n] if sum(less.values()) < 0 else []


def _at_once(told: list[dict[str, Any]], ends: list[tuple[str, E.House]], before: E.House, me: int) -> list[dict[str, Any]]:
    """The beats of a move, with the score of a house going one way for as long as cats go home or are sent somewhere: where it
    would turn back (a sick bowl is well for as long as the next one needs to leave it too), it waits until the last of them is
    down. The points at the places count along. What came of it all is counted out then on the cats that bring it, as
    ``score``: their places have it already. ``ends``: what each beat tells of, and the match after it."""
    out = [[beat] for beat in told]
    score, i = [E.score(before, side) for side in (0, 1)], 0
    while i < len(told):
        first, traded = i, ends[i][0] == "moves"  # what is traded has gone before the two of the trick lie down
        while i < len(told) and (ends[i][0] == "moves" if traded else ends[i][0] in GOES):
            i += 1
        if i == first:
            i += 1
        for side in (0, 1):
            who, was, turns = WHO[side != me], score[side], []
            for k in range(first, i):
                now = told[k]["set"].get(f"{who}.score", score[side])
                if now != score[side]:
                    turns.append((k, now > score[side]))
                score[side] = now
            if len({up for _, up in turns}) == 2:
                start = ends[first - 1][1] if first else before
                _waits(told, out, range(first, turns[-1][0] + 1), who, score[side] - was, _more(start, ends[turns[-1][0]][1], side))
    return [beat for beats in out for beat in beats]


def _waits(told: list[dict[str, Any]], out: list[list[dict[str, Any]]], beats: range, who: str, by: int, brings: dict[int, int]) -> None:
    """The score of a house changes with the last of these beats, by so much, and not before."""
    end: dict[str, Any] = {}
    for k in beats:
        beat = told[k]
        end |= {key: beat["set"].pop(key) for key in (f"{who}.score", f"cards.{who}_points") if key in beat["set"]}
        if beat.get("gains", {}).pop(who, None) and not beat["gains"]:
            del beat["gains"]
            if beat["kind"] == "counts":  # the places have it with the cat that did it
                told[k - 1]["set"] |= beat["set"]
                out[k] = []
    if by >= COUNTED and min(brings.values(), default=0) > 0 and sum(brings.values()) == by:
        out[k].append({"kind": "counts", "side": who, "gains": {who: [(cat_id(cat), {"score": n}) for cat, n in brings.items()]}, "set": end})
    else:
        told[k if out[k] else k - 1]["set"] |= end


def _without(before: E.House, after: E.House, move: int, me: int) -> dict[str, Any]:
    """By how many points the move would have gone ``me``'s way, played again without one thing at a time: ``cats``, without the
    power of that cat, wherever it changes anything; ``sick``, had the bowl of that house had enough for everybody; ``won``, had
    the other cat won the trick (for the whole round, and nothing more chosen in it)."""
    ahead = lambda h: E.score(h, me) - E.score(h, 1 - me)
    came, t, out = ahead(after) - ahead(before), before.trick, {}
    winner = next((e["winner"] for e in after.events if e["kind"] == "fight"), None)

    def again(h: E.House, move: int = move) -> int:
        return ahead(E.once_more(h, move, winner)) - ahead(h)

    cats = {}
    for cat in {c for c in (t.lead, t.answer, move >> 2 if before.phase == E.ANSWER else None) if c is not None} | {c for h in (before, after) for side in (0, 1) for c, _ in E.cats_at(h, side)}:
        idle = E.powerless(before, cat)
        if cat == t.best:  # the choice was its power
            n = again(idle, t.place) if before.phase == E.PLACE else 0
        else:
            n = again(idle)
        if n != came:
            cats[cat_id(cat)] = n
    out["cats"], out["sick"] = cats, {}
    for side in (0, 1):
        fed = before.copy()
        fed.totals[side][E.ROOM] += 99
        if (n := again(fed)) != came:
            out["sick"][WHO[side != me]] = n
    if winner is not None:
        fed = before.copy()
        fed.library = [[], []]  # whom the other one would have brought along is nobody's to know
        other = E.once_more(fed, move, 1 - winner)
        while other.round == before.round and other.phase != E.OVER:
            E.play(other, other.trick.place if other.phase == E.PLACE else E.PASS)
        out["won"] = ahead(other) - ahead(before)
    return out


def _more(was: E.House, now: E.House, side: int) -> dict[int, int]:
    """What each cat brings the side now over what it brought before, all places together."""
    more: Counter = Counter()
    for shares, sign in ((_shares(now, side), 1), (_shares(was, side), -1)):
        for (cat, _), n in shares.items():
            more[cat] += sign * n
    return {cat: n for cat, n in more.items() if n}


def _as_worth(now: dict[str, Any], was: dict[str, Any], who: str) -> None:
    """Draw a house as if its bowl were still worth what it was."""
    points, bowl = now[who]["points"], was[who]["points"]["bowl"]
    score = now[who]["score"] + bowl - points["bowl"]
    now[who] |= {"points": {**points, "bowl": bowl}, "score": score}
    now["cards"][f"{who}_points"] |= {"number": score}


def _as_well(now: dict[str, Any], was: dict[str, Any], who: str) -> None:
    """Draw a house as if nobody at its bowl felt anything yet."""
    now[who] |= {key: was[who][key] for key in ("sick", "bowl_each")}
    now["cards"][f"{who}_bowl"] = was["cards"][f"{who}_bowl"]


def _abroad(h: E.House) -> dict[tuple[int, int, int], int]:
    """What cats do in the house they do not lie in, by the cat, that house and the place there: how many cats of it that is about."""
    out = {}
    for owner in (0, 1):
        there = h.totals[1 - owner][E.ON_COUCH]
        for cat, place in E.cats_at(h, owner):
            adds = h.cats[cat].power.adds
            if adds.both:
                out[cat, 1 - owner, place] = 1
            if there and (adds.hush or adds.rent):
                out[cat, 1 - owner, E.COUCH] = there
    return out


def _works(was: E.House, now: E.House) -> list[tuple[int, int, int]]:
    """The cats that have just begun to do something in the house across the garden, or do more there: with that house and the place."""
    before = _abroad(was)
    return [key for key, n in _abroad(now).items() if n > before.get(key, 0)]


def _stake(h: E.House, me: int) -> tuple[str, str]:
    """What the signs between the two cats say, in words, for who points at them."""
    if h.phase == E.LEAD:
        return ("You lead", f"Take a cat to one of your places. They answer it, and the winner takes both cats home to that place.{_then(h, me)}"
                ) if h.leader == me else ("They lead", f"They take a cat to a place, and you answer it.{_then(h, me)}")
    if h.phase == E.PLACE:
        return "Any place", "The winner says where both cats lie down."
    hidden, t = covered(h, me), h.trick
    number = "smaller" if not hidden and t.lead is not None and E.low_wins(h, t.lead) else "bigger"
    place = "a place you are not told" if hidden and h.cats[t.lead].power.hides_place or t.place is None else f"the {E.PLACES[t.place]}"
    return f"The {number} number wins", f"The winner takes both cats home to {place}. On a tie the cat that led wins.{_then(h, me)}"


def _then(h: E.House, me: int) -> str:
    """Who leads the next round, as far as it is known (a player looked for it on the page and in the wiki, 2026-12-27)."""
    if h.round >= E.ROUNDS:
        return ""
    lead = h.trick.lead if h.trick.lead is not None and not covered(h, me) else None
    keeps = lead is not None and h.cats[lead].power.again  # when she wins; what comes then her own words say
    after = {E.next_leader(h, winner) for winner in ((1 - h.leader,) if keeps else (0, 1))}
    if len(after) == 2:  # by the head of a house, and it says so: a player took it for the rule of the game (2026-12-28)
        whose = [side for side in (0, 1) if h.heads[side].hits_back]
        if len(whose) == 2:
            return f" By the rule of {h.heads[me].name}, whoever loses leads the next round."
        who, other = ("you", "they") if whose == [me] else ("they", "you")
        return f" By the rule of {h.heads[whose[0]].name}, {who} lead the next round too if {who} lose. If not, {other} do."
    # "They" was taken for whoever wins (a player, 2026-12-29)
    return f" You take turns. {'You lead' if after == {me} else 'They lead'} the next round{f' unless {h.cats[lead].name} wins' if keeps else ''}."


def _signed(n: int) -> str:
    return f"{n}".replace("-", "−")


def _points(n: int) -> str:
    return f"{_signed(n)} point{'s' * (abs(n) != 1)}"


def _says(h: E.House, side: int, me: int) -> list[tuple[str, str]]:
    """What the three places of a house are worth now, and why, for ``me``: the one explanation of a place, its number and
    its cats' share in it. It adds up: each cat brings what the first sentence says, but for those the next ones name."""
    whose, across = ("your", "their") if side == me else ("their", "your")
    p, holds, sun, head = E.points(h, side), E.holds(h, side), E.sun_each(h, side), h.heads[side]
    as_many: dict[int, Counter] = {place: Counter() for place in range(3)}
    for cat, place, n in _at(h, side):
        as_many[place][cat] += n

    def odd(place: int) -> list[str]:
        """The cats that count there otherwise than one lying there."""
        there, out = h.lie[side][place], []
        for what, cats in (("as two", [c for c in there if as_many[place][c] == 2]), ("here too", [c for c in as_many[place] if c not in there])):
            if cats:
                out.append(f"{' and '.join(h.cats[c].name for c in cats)} count{'s' * (len(cats) == 1)} {what}.")
        return out

    def sunbeam() -> str:
        full, t = h.totals[side][E.IN_SUN] >= E.FULL_SUN, h.heads[1 - side]
        why = [(t.name, t.their_sun)] + [(h.cats[c].name, a.sun_each + (a.sun_full if full else 0)) for c in h.lie[side][E.SUNBEAM] for a in (h.cats[c].power.adds,)]
        because = ", ".join(f"{name} makes it {abs(n)} {'more' if n > 0 else 'less'}" for name, n in why if n)
        return " ".join([f"{_points(sun)} for each cat in {whose} sunbeam{': ' + because if because else ''}.", *odd(E.SUNBEAM)])

    def couch() -> tuple[str, str]:
        worth, each = f"{E.couch(h, side):+}".replace("+0", "0"), h.totals[side][E.COUCH_EACH]
        jealous = next((h.cats[c].name for c, _ in E.cats_at(h, 1 - side) if h.cats[c].power.adds.hush), None)
        soft = [f", {h.cats[c].name} {head.couch_gives + more}" for c in h.lie[side][E.COUCH] if (more := h.cats[c].power.adds.couch_better)]
        says = [f"{whose.capitalize()} couch helps nobody while {jealous} lies in {across} house." if jealous
                else f"Each cat on {whose} couch makes {whose} cats {head.couch_gives} better{''.join(soft)}."]
        if each:
            worth, says = f"{worth}, {_points(p['couch'])}", [*says, f"Each is worth {_points(each)} as well."]
        return worth, " ".join(says + (odd(E.COUCH) if each or not jealous else []))

    def bowl() -> str:
        eat = h.totals[side][E.AT_BOWL]
        own = [f"{h.cats[c].name} is worth {n}, sick or not." for c in h.lie[side][E.BOWL] if (n := h.cats[c].power.adds.own_points) is not None]
        return " ".join([f"{eat} eat at {whose} bowl, and it holds {holds}: all are sick, and each costs {_points(-E.SICK_POINTS)}." if E.sick(h, side)
                         else f"{_points(E.BOWL_POINTS)} for each cat at {whose} bowl. It holds {holds}: with more, all are sick, and each costs {_points(-E.SICK_POINTS)}.", *own, *odd(E.BOWL)])

    return [couch(), (_points(p["sunbeam"]), sunbeam()), (_points(p["bowl"]), bowl())]


def _wants(h: E.House, me: int) -> Optional[str]:
    """What the one that won asks of you, for the head of the page."""
    if h.phase not in (E.PLACE, E.CHOOSE) or E.to_move(h) != me:
        return None
    return "Which place?" if h.phase == E.PLACE else h.cats[h.trick.best].power.wants or None


def _trades_at(h: E.House, side: int, me: int) -> list[str]:
    """The places where a cat this house may still play would trade all that lies there (Princess Mayhem): both see it before she is led.
    She counts as long as ``me`` cannot know that she will not come."""
    left = [c for c in h.hand[side] if side == me or h.seen[me] >> c & 1]
    if _comes(h, side) or side != me and len(left) < len(h.hand[side]):
        left += h.library[me] if side == me else E.unknown(h, me)
    return [E.PLACES[p] for p in range(3) if any(0 < h.cats[c].power.needs <= h.totals[side][p] for c in left)]


def _trader(h: E.House, side: int, me: int) -> Optional[tuple[str, str]]:
    """What the two arrows at such a place say: whose cat it is, and what it would do there. (With only her card behind them a player did not
    know whose she was, nor that a couch was in danger, 2026-12-29.) They stand only while she may be in that hand now: another player saw all of
    theirs, and she was not in it."""
    if not _trades_at(h, side, me):
        return None
    held = next((c for c in h.hand[side] if h.cats[c].power.needs and (side == me or h.seen[me] >> c & 1)), None)
    if held is None and (side == me or all(h.seen[me] >> c & 1 for c in h.hand[side])):
        return None
    cat = h.cats[held if held is not None else next(c for c in E.unknown(h, me) if h.cats[c].power.needs)]
    where = "She is in your hand." if side == me else "They have her in their hand." if held is not None else "She may be in their hand."
    return (f"{'Your' if side == me else 'Their'} {cat.name}",
            f"{where} If she wins a round for this place, {{swap}}{'your' if side == me else 'their'} cats here and {'theirs' if side == me else 'yours'} change houses.")


def _comes(h: E.House, side: int) -> int:
    """How many cats of the side's basket still come to its hand."""
    return min(E.MORE, len(h.library[side])) if h.round <= E.HALF else 0


def _stays(h: E.House, side: int) -> list[tuple[str, int]]:
    """Who stays in the side's basket to the end, with its number, by the alphabet and not in the order they lie in it; nobody as long as cats still come out of it."""
    return [] if _comes(h, side) else sorted((h.cats[c].key, h.cats[c].number) for c in h.library[side])


def _basket(h: E.House, me: int) -> tuple[str, str]:
    comes, stay = _comes(h, me), len(h.library[me]) - _comes(h, me)
    if comes:
        return f"Your basket: {comes} to come", f"{_many(comes)} cat{'s come' if comes > 1 else ' comes'} to your hand after round {E.HALF}." + (f" {_many(stay)} stay{'s' * (stay == 1)} in the basket." if stay else "")
    brings = next((h.cats[c].name for c in h.hand[me] if h.phase != E.OVER and h.cats[c].power.brings), None)
    unless = f", unless {brings} brings one" if brings else ""
    return "Your basket", f"{'This one stays' if stay == 1 else f'These {_many(stay).lower()} stay'} in the basket{unless}." if stay else "Your basket is empty."


def _lamp(h: E.House, me: int) -> tuple[str, str]:
    """The lamp of a house burns while it leads, and at the end in the one that has won."""
    if h.phase == E.OVER:
        return "The lamps", "At the end the lamp burns in the house that has won."
    who, whose = ("you", "your") if h.leader == me else ("they", "their")
    return f"{who.capitalize()} lead this round", f"The lamp burns in the house that leads: {who} play first and name the place. On a tie {whose} cat wins."


def _clock(h: E.House) -> tuple[str, str]:
    left, name = E.ROUNDS - h.round, f"Round {min(h.round, E.ROUNDS)} of {E.ROUNDS}"
    return name, f"{name}. " + ("The match is over." if left < 0 else "It is the last one." if not left else f"{_many(left)} more after it.")


def _many(n: int) -> str:
    return ("No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine")[n] if n < 10 else str(n)


def _sum(h: E.House, side: int) -> str:
    """Where a house's points come from, in words that add up to its score (which stands beside them)."""
    p, by = E.points(h, side), []
    lying = [(h.cats[c], place) for c, place in E.cats_at(h, side)]
    for name, n in (("sunbeam", p["sunbeam"]), ("bowl", p["bowl"]), ("couch", p["couch"])):
        if n:
            by.append(f"{n} {dict(couch='on', bowl='at').get(name, 'in')} the {name}")
    for spec, _ in lying:
        n = spec.power.adds.points + spec.power.adds.rent * h.totals[1 - side][E.ON_COUCH]
        if n:
            by.append(f"{n} for {spec.name}")
    if h.bonus[side]:
        by.append(f"{h.bonus[side]} from what cats did in earlier rounds")
    return f"{', '.join(by)}." if by else "None yet."


def _still(h: E.House, unknown: list[int], held: int) -> str:
    """Which cats of theirs are still to come, and how many of them are in the hand behind the hedge."""
    names = ", ".join(h.cats[c].name for c in sorted(unknown, key=lambda c: (-h.cats[c].number, h.cats[c].name)))
    return f"{held} of these {'is' if held == 1 else 'are'} in their hand: {names}." if held else f"Still in their deck: {names}." if names else "You have seen every cat of theirs."


def _bets(h: E.House, me: int) -> dict[str, Any]:
    """What each cat in your hand may meet and bring, where that is not certain (``cat_house/bets.py``): by place while you
    lead, and by itself while a blanket waits for your answer or somebody would have something to choose after it. The cat
    you have led keeps its own until it is answered."""
    if h.phase == E.LEAD and h.leader == me:
        return {cat_id(c): {E.PLACES[p]: bets.bet(h, me, c, p) for p in range(3)} for c in h.hand[me]}
    if h.phase == E.ANSWER and h.leader == me:
        return {cat_id(h.trick.lead): bets.bet(h, me, h.trick.lead, h.trick.place)}
    if h.phase == E.ANSWER:
        return {cat_id(c): bets.bet(h, me, c) for c in h.hand[me] if covered(h, me) or bets.asks(h, me, c)}
    return {}


def _taught(board: dict[str, Any], h: E.House, me: int) -> dict[str, Any]:
    """What the tutorial asks of this hand. While you lead: the biggest ``plain`` cat, and how many more cats the bowl
    takes. While you answer: the cats that win this trick for certain (``both``: after which the two lie in your house, neither fluffy nor sent off), and whether none can."""
    you, cards, marks = board["you"], board["cards"], board["marks"]
    if board["phase"] == "lead" and board["leader"] == "you":
        plain = [c for c in you["hand"] if cards[c]["breed"] not in (E.SCRAPPY, E.SNEAKY)]
        return {"plain": max(plain, key=lambda c: marks[c]["couch"], default=None), "bowl_takes": max(0, you["holds"] - you["counts"]["bowl"])}
    if board["phase"] != "answer" or board["leader"] == "you":
        return {}
    won = {}
    for c in you["hand"]:
        rivals = board["bets"].get(c, {}).get("rivals") if board["trick"]["covered"] else [(None, None, marks[c]["wins"])]
        won[c] = {wins for *_, wins in rivals or [(None, None, None)]}
    takes, both = [c for c in won if won[c] == {True}], []
    if not board["trick"]["covered"]:
        for cat in (cat for cat in h.hand[me] if cat_id(cat) in takes):
            E.play(after := h.copy(), 4 * cat)
            both += [cat_id(cat)] * ({cat, h.trick.lead} <= {c for c, _ in E.cats_at(after, me)})
    return {"takes": takes, "both": both, "loses": all(w == {False} for w in won.values())}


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
    marks = [(cards[c]["name"], m, board["bets"].get(c)) for c, m in board["marks"].items() if c in cards]
    by_place = lambda m: "/".join(say(m[p]) for p in E.PLACES)
    if board["phase"] == "answer" and board["leader"] == "foe":
        yield "Your answers now: " + "; ".join(
            f"{name} {say(m['number']) if 'number' in m else by_place(m)}"
            + {True: " wins", False: " loses"}.get(m["wins"] if m.get("wins") in (True, False) else None, "")
            + (" by its power" if m.get("why") == "power" else "")
            + (f" (beaten by {_beaten(bet)} it may be)" if bet and trick["covered"] is True else "")
            + (f" (then {' or '.join({'you': 'you', 'foe': 'they'}[who] for who in bet['asks'])} may choose more)" if bet and bet["asks"] else "")
            for name, m, bet in marks)
    elif board["phase"] == "lead" and board["leader"] == "you":
        yield "Your cats if they lead, for couch/sunbeam/bowl: " + "; ".join(
            f"{name} {by_place(m)}" + (f" (beaten by {'/'.join(_beaten(bet[p], '') for p in E.PLACES)} of the "
                                       f"{len(bet['couch']['rivals'])} cats they may answer with)" if bet else "") for name, m, bet in marks)
    for who, h in (("You", board["you"]), ("They", board["foe"])):
        n, p = h["counts"], h["points"]
        yield (f"{who}: {say(h['score'])} points. Head of the house: {h['head']['name']} ({h['head']['text']}) "
               f"All cats {say(h['better'])} better" + (f", the next one {say(h['next'])} more" if h["next"] else "") + ".")
        yield f"  couch, {say(n['couch'])} cats, makes the others {say(h['couch_better'])} better: {cats(h['couch'])}"
        yield (f"  sunbeam, {say(n['sunbeam'])} cats at {say(h['sun_each'])}, {say(p['sunbeam'])} points: "
               f"{cats(h['sunbeam'])}")
        yield (f"  bowl, {say(n['bowl'])} cats, holds {say(h['holds'])}{', SICK' if h['sick'] is True else ''}, "
               f"{say(p['bowl'])} points: {cats(h['bowl'])}")
        if h["trades_at"] and isinstance(h["trades_at"], list):
            yield f"  {CATS['mayhem'].name}, if {who.lower()} still have her, could trade all that lies at the {' or the '.join(h['trades_at'])}"
        if p["more"] or p["couch"]:
            yield f"  other points: {say(p['more'])} from powers, {say(p['couch'])} from the couch"
        hand = h["hand"] if isinstance(h["hand"], list) else []
        unknown = h["hand_size"] - len(hand) if isinstance(h["hand_size"], int) else "some"
        held = [cats(hand)] * bool(hand) + [f"{unknown} you cannot see"] * bool(unknown)
        yield f"  hand: {' and '.join(held) or 'nobody'}; {say(h['library'])} more in the deck, {say(h['comes'])} of them still to come"
    if board["gone"]:
        yield f"Ran off, in no house: {cats(board['gone'])}"


def _beaten(bet: dict[str, Any], of: str = " of the ") -> str:
    """How many of the cats it may meet would beat a cat: those that may or may not, by the place, as "2-3"."""
    sure, may = (sum(1 for _, _, beats in bet["rivals"] if beats in which) for which in ((True,), (True, None)))
    return (f"{sure}" if sure == may else f"{sure}-{may}") + (f"{of}{len(bet['rivals'])}" if of else "")


GAME = Cats()
