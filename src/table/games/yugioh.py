"""Yu-Gi-Oh! on the table: five decks, and everything a duel's screen shows."""
from __future__ import annotations

import random
import re
import time
from collections import Counter
from functools import cache
from math import comb
from typing import Any, Optional, Sequence

from src.ai.core.fork import as_world, fork_for_seat
from src.ai.core.port import Action, Decision, Result
from src.ai.yugioh import guide, judge, registry, sense
from src.ai.yugioh.port import HAND, PORT, SEATS, DuelGame, heard, move_id
from src.ai.yugioh.win import named
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import CARDS, SET, Card, Duel, Mon
from src.engine.yugioh_strike import strike
from src.table import telling
from src.table.dearest import Bounds
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.keep import names_of


LINES = 8  # looked at for one glance
TRIED = 100  # answers made on copies before a question is taken to be a real one: five that must go are found so (80), and it takes 15 ms at the most

# What a card answers, in words: the board says them (`signs.tsx`), the wiki, and what a visiting AI reads.
MOMENTS = {
    "attack": "an attack", "summon": "a summon", "end": "the end of a turn", "chain": "another card being played", "spell": "a spell", "trap": "a trap",
    "stays": "a Continuous or Equip card", "hit": "a card that would remove it", "saves": "your monsters about to be destroyed",
}


def _move_of(id_: str) -> tuple[str, str, tuple[str, ...]]:
    verb, card, picks = id_.split(":")
    return verb, card, tuple(p for p in picks.split("+") if p)


def _likeliest(may: dict[str, float]) -> str:
    total = sum(may.values()) or 1.0
    return ", ".join(f"{name} {max(1, round(100 * v / total))}%" for name, v in sorted(may.items(), key=lambda x: (-x[1], x[0]))[:5])


def _own_chain(d: Duel, me: int) -> bool:
    """Whether ``me`` is asked for one more card on a chain that holds one of its own."""
    return d.over is None and d.ask is not None and d.ask.kind == "respond" and d.ask.seat == me and any(link[1] == me for link in d.chain)


def _pays_first(d: Duel, me: int) -> bool:
    """Whether ``me`` is asked which card it throws away for something that is done after that, whichever it is."""
    return d.over is None and d.ask is not None and d.ask.seat == me and d.ask.kind == "choice" and d.ask.about[2] in ("virus_spreads", "armed_strikes", "pay_card")


def _let_be(d: Duel, me: int, chain: bool = False) -> bool:
    """The other side lets everything happen, and with ``chain`` ``me`` adds nothing to its own. Whether the other side was not asked."""
    sure, shown = True, d.shown
    while d.over is None and d.ask is not None and d.ask.kind == "respond" and (d.ask.seat != me or chain and _own_chain(d, me)):
        sure = sure and d.ask.seat == me
        Y.take(d, Y.PASS, me)
        shown = shown or d.shown
    d.shown = shown
    return sure


def _seen_from(d: Duel, me: int) -> tuple[Any, ...]:
    """All that the match goes on from, as ``me`` can tell it: two copies of a card in the same state are one (and both sides know of both,
    or of neither), a card ``me`` does not know is itself. A question answered by this tells nothing that is hidden."""
    foe, stand = 1 - me, {x.id: x for s in (0, 1) for x in (*d.mons(s), *d.backs(s))}
    secret = {c for c in (*d.hand[foe], *d.deck[foe], *(m.id for m in d.mons(foe) if m.pos == SET), *(b.id for b in d.backs(foe) if not b.up)) if c not in d.known}

    def called(cid: str) -> Any:
        return cid if cid in secret else (d.name[cid], cid in d.known)

    def what(v: Any) -> Any:
        if isinstance(v, str):
            x = stand.get(v)
            if x is None:
                return called(v) if v in d.name else v
            on = tuple(sorted(str(called(b.id)) for s in (0, 1) for b in d.backs(s) if b.on == v))
            marks = tuple(sorted((k[0], n) for k, n in d.flags.items() if k[1] == v))
            state = [n for n in names_of(type(x)) if n not in ("id", "card", "on")]
            return (d.side(v), called(v), on, called(x.on) if isinstance(x, Y.Back) and x.on in stand else "", marks, *(getattr(x, n) for n in state))
        return tuple([what(x) for x in v]) if isinstance(v, (list, tuple)) else v

    def pile(row: Any) -> tuple[Any, ...]:
        return tuple(sorted((what(c) for c in row), key=repr))

    return (d.turn, d.active, d.phase, d.summoned, d.over, tuple(d.lp), d.seed, pile(stand), *(pile(z[s]) for z in (d.hand, d.grave, d.gone, d.extra) for s in (0, 1)),
            what(d.deck), what(d.todo), what(d.chain), what(d.waiting), what(d.moment), what(d.attack), pile(d.spent), what(d.standing),
            tuple(sorted(((k[0], what(k[1]), n) for k, n in d.flags.items()), key=repr)),
            d.ask and (d.ask.seat, d.ask.kind, what(d.ask.about)))


def _all_one(d: Duel) -> Optional[Y.Move]:
    """An answer to what a card asks, where the same comes of every answer: nobody has to give it. None where two differ, or it takes too long to tell."""
    ask = d.ask
    if d.over is not None or ask is None or ask.kind != "choice":
        return None
    seen: dict[Any, frozenset] = {}
    left = TRIED

    def ends(before: Duel, move: Y.Move) -> frozenset:
        """What can come of this answer by the time the card asks no more."""
        nonlocal left
        left -= 1
        if left < 0:
            raise OverflowError
        now = before.copy()
        Y.take(now, move)
        a, here = now.ask, _seen_from(now, ask.seat)
        if here not in seen:
            goes_on = now.over is None and a is not None and a.kind == "choice" and (a.seat, a.about[0]) == (ask.seat, ask.about[0])
            seen[here] = frozenset().union(*(ends(now, m) for m in Y.moves(now))) if goes_on else frozenset([here])
        return seen[here]

    one, *others = Y.moves(d)
    try:
        same = ends(d, one)
        return one if all(ends(d, m) == same for m in others) else None
    except OverflowError:
        return None


def _goes_no_further(d: Duel) -> Optional[Y.Move]:
    """A card may destroy up to so many, and only cards of whoever is asked are left: it stops there (the owner's critic, 2026-12-24)."""
    ask = d.ask
    if d.over is not None or ask is None or ask.kind != "choice" or ask.about[1] not in ("destroy", "hero") or ask.about[2] == "aimed":
        return None
    none = next((m for m in ask.moves if not m[2]), None)
    return none if none is not None and Y._own_only(d, ask.seat, [m for m in ask.moves if m[2]]) else None


def _by_itself(d: Duel) -> Optional[Y.Move]:
    """The answer to what a card asks that nobody has to give."""
    return _goes_no_further(d) or _all_one(d)


# What is left of a monster that another holds in its place: none of its own words work any more.
SWALLOWED = "Swallowed by {it}, which has its ATK and DEF now. When a battle would destroy that one, this card goes instead."


def picture(card: Card) -> str:
    """Its painting, as a path under ``/api/pic/``."""
    return f"ygo/{card.art}.jpg"


# A card speaks to whoever plays it: "you" is its own side. One of theirs is told to who reads it, so that "you" is always the reader
# (27 December 2026: "They gain 1000" on their Snatch Steal, and it was the reader who gained). What it orders ("Draw 3 cards") they do.
_THEY_DO = re.compile(r"(^|[.:,] |\bOr |\bturn )(draw|take|summon|discard|gain|pay|give|tribute)\b", re.I)
_OTHERS = {"you": "they", "your": "their", "yours": "theirs", "they": "you", "their": "your", "theirs": "yours", "them": "you", "hurt you": "hurt them"}
_WHO = re.compile(r"Whoever [^.]*|\b(?:hurt you|yours?|you|theirs?|they|them(?! both))\b", re.I)


@cache
def told_across(text: str) -> str:
    """The words of a card as the other side reads them."""
    def turned(m: re.Match[str]) -> str:
        new = _OTHERS.get(m[0].lower(), m[0])  # "Whoever controls it ... their turn" is the same from both chairs
        return new[0].upper() + new[1:] if m[0][0].isupper() else new

    def done(m: re.Match[str]) -> str:
        return f"{m[1]}{'They' if m[2][0].isupper() else 'they'} {m[2].lower()}"

    return "\n".join(_THEY_DO.sub(done, _WHO.sub(turned, line)) for line in text.split("\n"))


def _printed(d: Duel, cid: str, me: int, side: Optional[int] = None) -> dict[str, Any]:
    """A card as it lies open before ``me``, wherever it is. On the field it speaks for the ``side`` it is on, elsewhere for its owner's: where that is
    the other one, ``told`` is what ``text`` says to ``me``. One that is given to the other side speaks for whoever gave it, wherever it stands."""
    c = CARDS[d.name[cid]]
    given = "to give it to them" in c.text
    if given:
        side = None
    out = {"name": c.name, "kind": c.kind, "sub": c.sub, "text": c.text, "art": picture(c), "answers": sorted(c.answers), "yours": d.owner[cid] == me}
    if me != (d.owner[cid] if side is None else side) and told_across(c.text) != c.text:
        out["told"] = told_across(c.text)
    if given:
        out["given"] = True
    if c.kind == Y.MONSTER:
        out |= {"level": c.level, "attribute": c.attribute, "race": c.race, "atk": c.atk, "def": c.df, "tributes": 0 if c.sub == "fusion" else Y.tributes(c), "flips": c.sub == "flip"}
        if "no_normal" in c.tags:
            out["own_way"] = True
    return out


class Yugioh(TableGame):
    id, name, port, hand = "yugioh", "Yu-Gi-Oh!", PORT, HAND
    lets = frozenset({"pass"})
    enough = 3000
    tells = True
    passing = {"Duel.log": None}
    dearest = {deck: Bounds() for deck in ("burn", "dragon", "goat", "monarch", "warrior")}  # counted by the other lead: 188 lost matches, a turn named in 52, right within 5 of 100 in 49 (29 December 2026)

    def decks(self) -> list[Deck]:
        return [Deck(d.id, d.name, d.line, art=picture(CARDS[d.face])) for d in DECKS.values()]

    def turn_name(self, board: dict[str, Any]) -> str:
        return f"{'Your' if board['active'] == 'you' else 'Their'} turn {board['own_turn']}"

    def seen_better(self, own: dict[str, Any], better: dict[str, Any]) -> bool:
        """In life, in what stands on the field (attack and defence; one of theirs that lies face-down is only there) or in cards in hand, each against theirs, or it wins."""
        def counts(board: dict[str, Any], who: str) -> tuple[int, ...]:
            side, cards = board[who], board["cards"]
            stands = [(cards[m].get("atk") or 0) + (cards[m].get("def") or 0) or 1 for m in side["monsters"] if m]
            return side["life"], sum(stands), side["hand_size"]

        ahead = lambda board: [mine - theirs for mine, theirs in zip(counts(board, "you"), counts(board, "foe"))]
        return better["foe"]["life"] <= 0 or any(b > o for b, o in zip(ahead(better), ahead(own)))

    def first_match(self) -> tuple[str, str]:
        return "warrior", "dragon"  # 25 of 40 won on Regular; of Goat Control's 28 the critic saw only a 0 that swallows his monster (2026-12-24)

    def printed(self) -> dict[str, Any]:
        return CARDS

    def deal(self, setup: Setup) -> Dealt:
        dealt = deal_from(registry, setup)
        seats = [s for s in (setup.you, setup.guest) if s is not None]
        dealt.game.duel.spared = frozenset(seats)
        if len(seats) == 1:  # against our bot, which draws nothing from it, nobody is asked what they cannot answer
            dealt.game.duel.silent = frozenset(seats)
        return dealt

    def heard(self, game: Any, action: Action) -> str:
        return heard(game.duel, action.id)

    def foresee(self, game: Any, action: Action, seat: str) -> tuple[Result, bool]:
        """The move, and what comes of it when nothing more follows: not sure where the other side is asked. A second card that
        ``seat`` may put on its chain stays open to a line that goes on with it; the board shows the chain without one."""
        d, me = game.duel, SEATS.index(seat)
        result, sure = self.hand.apply(game, action), _let_be(d, me)
        game.settled = None
        if _own_chain(d, me):
            game.settled = d.copy()
            game.settled.shown = d.shown
            sure = _let_be(game.settled, me, chain=True) and sure
        elif _pays_first(d, me):
            game.settled, held = d.copy(), list(d.hand[me])
            paid = Y.moves(game.settled)[0]
            Y.take(game.settled, paid, me)
            sure = _let_be(game.settled, me, chain=True) and sure
            if paid[2][0] in game.settled.grave[me]:  # which one goes is still to be said: none is shown to
                game.settled.grave[me].remove(paid[2][0])
                game.settled.hand[me] = held + [c for c in game.settled.hand[me] if c not in held]
        return result, sure

    def forced(self, game: Any, decision: Decision, moves: list[Action]) -> Optional[Action]:
        """What a card asks for and nobody has to say: both of two that must go, one of two alike, more of one's own. The rules ask all the same."""
        one = _by_itself(game.duel)
        return None if one is None else next(m for m in moves if m.id == move_id(one))

    def tries(self, game: Any, seat: str) -> list[Any]:
        """Every spell and trap a face-down card may be, every monster one that lies face down may be, and in the hand every monster that answers from there."""
        d, me, deals = game.duel, SEATS.index(seat), []
        foe, held = 1 - me, [c for c in d.hand[1 - me] if c not in d.known]
        monsters = [n for n in dict.fromkeys(d.lists[foe]) if CARDS[n].kind == Y.MONSTER and Y.unseen(d, foe, n) > 0]
        rows = [(b.id, [n for n in Y.could_hide(d, foe) if Y.may_be(CARDS[n], b)]) for b in d.back[foe] if b is not None and not b.up and b.id not in d.known]
        rows += [(m.id, monsters) for m in d.field[foe] if m is not None and m.pos == SET and m.id not in d.known]
        rows += [(c, [n for n in monsters if CARDS[n].answers]) for c in held[:1]]
        for n in range(max([2, *(len(names) for _, names in rows)])):
            world = as_world(game.copied(), seat)
            Y.redeal(world.duel, me, random.Random(n), sense.guess)
            for cid, names in rows:
                if names:
                    world.duel = named(world.duel, [cid], names[n % len(names)])
            deals.append(world)
        return deals

    def shows(self, before: Any, after: Any, seat: str, action: Action) -> bool:
        return (after.settled or after.duel).shown

    def library(self, game: Any, seat: str) -> list[str]:
        d = game.duel
        return [d.name[c] for c in d.deck[SEATS.index(seat)]]

    # ---- help for a visiting AI

    def lines(self, game: Any, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        """Whole turns, each up to the first card that it turns up, as if the other side let everything happen."""
        rng, until = random.Random(seed), time.monotonic() + seconds
        found = guide.turns(game.duel, SEATS.index(seat), rng, LINES, lambda: time.monotonic() >= until)
        return self._spelled(game, seat, found, seed)

    def _spelled(self, game: Any, seat: str, lines: Sequence[guide.Line], seed: int) -> list[tuple[Action, ...]]:
        """The lines as the moves of a person, in a deal of what is hidden: without the answers that the table gives by itself."""
        me, out = SEATS.index(seat), []
        for line in lines:
            world, said = fork_for_seat(game, seat, PORT, random.Random(seed)), []
            for move in line:
                action = next((a for a in HAND.legal(world, HAND.decision(world)) if a.id == move_id(move)), None) if world.duel.over is None else None
                nobodys = action is not None and _by_itself(world.duel) is not None
                if action is None or not HAND.apply(world, action).ok:
                    break
                if not nobodys:
                    said.append(action)
                guide.waved(world.duel, me, random.Random(seed))
            if said:
                out.append(tuple(said))
        return out

    def try_line(self, game: Any, seat: str, line: Sequence[Action], seed: int) -> float:
        """On the core, some turns on and then by the judge; where the other side lets a move happen the line goes on."""
        return guide.fares(game.duel, SEATS.index(seat), tuple([_move_of(a.id) for a in line]), seed, given=_by_itself)

    def play_out(self, game: Any, seat: str, seed: int) -> float:
        """``game``, a dealt copy, played on some turns at once by both sides: how good ``seat``'s chance is then."""
        d = game.duel
        d.plain = True
        sense.play_out(d, random.Random(seed), d.turn + 3)
        return judge.chance(d, SEATS.index(seat))

    def sure(self, game: Any, seat: str, seconds: float, seed: int) -> tuple[Action, ...]:
        found = guide.sure(game.duel, SEATS.index(seat))
        return next(iter(self._spelled(game, seat, [found], seed)), ()) if found else ()

    def guessed(self, game: Any, action: Action) -> str:
        return "" if action.kind == "pass" else action.label

    def goes_on(self, before: dict[str, Any], after: dict[str, Any]) -> bool:
        """Not where a face-down card has been turned up, or one was drawn."""
        was, now = before["cards"], after["cards"]
        return not (set(after["you"]["hand"]) - set(was) or any(c.get("hidden") and not now.get(id_, c).get("hidden") for id_, c in was.items()))

    def changes(self, before: dict[str, Any], after: dict[str, Any]) -> list[str]:
        return _changed(before, after)

    def listed(self, moves: Sequence[Action]) -> str:
        """An attacker's targets on one line."""
        said: dict[Any, list[str]] = {}
        for m in moves:
            if m.disabled_reason:
                continue
            up = " (turns something up)" if m.chance else ""
            name, attacks, target = m.label.partition(" attacks ")
            if m.kind == "attack" and attacks:
                said.setdefault((m.kind, m.source), [f"{name} attacks: "]).append(f"{telling.short(m.id)} {target}{up}")
            else:
                said[m.id] = [f"{telling.short(m.id)}  {m.label}{up}"]
        return "\n".join(line[0] + "; ".join(line[1:]) for line in said.values())

    def unseen(self, game: Any, seat: str, foe: str) -> dict[str, Any]:
        d, them = game.duel, SEATS.index(foe)
        held = [c for c in d.hand[them] if c not in d.known]
        down = [x.id for x in (*d.mons(them), *d.backs(them)) if x.id not in d.known and (x.pos == SET if isinstance(x, Mon) else not x.up)]
        cards = held + [c for c in d.deck[them] if c not in d.known] + [c for c in down if d.owner[c] == them]
        return {"cards": sorted(d.name[c] for c in cards), "held": len(held)}

    def hidden(self, game: Any, seat: str, foe: str) -> str:
        """What each face-down card of theirs may be, by what it has let pass and what our own bots lay down, and what their hand is drawn
        from. Made from what both sides may know: it reads the same in every deal of the hidden cards."""
        d, me, them, said = game.duel, SEATS.index(seat), SEATS.index(foe), []
        for b in d.backs(them):
            if not b.up and b.id not in d.known:
                may = {n: sense.guess(d, CARDS[n], b) * Y.unseen(d, them, n) for n in Y.could_hide(d, them) if Y.may_be(CARDS[n], b)}
                p = sense.odds(d, me, b)
                said.append(f"[{telling.short(b.id)}] answers an attack {100 * p['attack']:.0f}%, a summon {100 * p['summon']:.0f}%, neither "
                            f"{100 * p['neither']:.0f}%; likeliest {_likeliest(may)}")
        for m in d.mons(them):
            if m.pos == SET and m.id not in d.known and m.owner == them:
                may = {n: sense.guess(d, CARDS[n], m) * Y.unseen(d, them, n) for n in dict.fromkeys(d.lists[them])
                       if CARDS[n].kind == Y.MONSTER and Y.unseen(d, them, n) > 0 and Y.tributes(CARDS[n]) == 0}
                said.append(f"[{telling.short(m.id)}] face-down monster, likeliest {_likeliest(may)}")
        unseen = self.unseen(game, seat, foe)
        cards, held = Counter(unseen["cards"]), unseen["held"]
        total = sum(cards.values())
        if not held:
            return "\n".join([*said, "They hold no card you cannot name."])
        odds = {n: round(100 * (1 - comb(total - n, min(held, total)) / comb(total, min(held, total)))) for n in sorted(set(cards.values()))}
        said.append(f"They hold {held} cards you have not seen, out of these {total} ("
                    + ", ".join(f"{'a card' if n == 1 else f'one of {n} copies'} is in hand {p}%" for n, p in odds.items()) + "): "
                    + ", ".join(f"{name}{f' x{n}' if n > 1 else ''}" for name, n in sorted(cards.items())))
        return "\n".join(said)

    def tell(self, board: dict[str, Any]) -> str:
        return _told(board)

    # ---- what the screen shows

    def at_end(self, game: Any, seat: str) -> dict[str, Any]:
        """What still lies face-down is seen for what it was. ``guess`` stays: by where a board's lists say the cards lie, a match
        that is over is found again after an update (``_lying``), those that ended before there was this too."""
        d = (game.settled or game.duel).copy()
        d.known |= {x.id for s in (0, 1) for x in (*d.mons(s), *d.backs(s)) if (x.pos == SET if isinstance(x, Mon) else not x.up)}
        return {**self.board(DuelGame(d), seat), "guess": self.board(game, seat)["guess"]}

    def board(self, game: Any, seat: str) -> dict[str, Any]:
        d, me = game.settled or game.duel, SEATS.index(seat)
        foe = 1 - me
        cards: dict[str, Any] = {}
        busy = {m[1] for m in Y.moves(d, every=True)} if d.over is None and d.ask is not None and (d.ask.kind, d.ask.seat) == ("main", me) else None

        def idle(cid: str, side: int) -> bool:
            """It can do nothing on its side's turn: the table lists it with the reason (`why_not` in `port.py`)."""
            return side == me and busy is not None and cid not in busy

        def face(cid: str, side: Optional[int] = None, **now: Any) -> str:
            cards[cid] = _printed(d, cid, me, side)
            if ("risen", cid) in d.flags:
                cards[cid]["used_up"] = True  # what it does once a match
            cards[cid] |= now
            return cid

        def monster(m: Optional[Mon], side: int) -> Optional[str]:
            if m is None:
                return None
            known = side == me or m.pos != SET or m.id in d.known
            now: dict[str, Any] = {"stands": m.pos, "since": m.born}
            if m.pos == SET:
                now["down"] = True
            if m.tired >= d.turn and d.flags.get(("held", m.id), -1) >= d.turn:
                now["frozen"] = True
            if not known:
                cards[m.id] = {"name": "Face-down monster", "hidden": True, "kind": Y.MONSTER, **now}
                return m.id
            now |= {"atk": Y.attack_of(d, m), "def": Y.defence_of(d, m), "printed": [m.card.atk, m.card.df],
                    "held_by": [b.id for s in (0, 1) for b in d.backs(s) if b.on == m.id], "raised_by": Y.raised_by(d, m),
                    "charge": max(m.mark, 0) if m.card.use is not None else 0, "used": m.card.use is not None and m.card.each_turn and m.used == d.turn, "home": None if m.home < 0 else "you" if m.home == me else "foe"}
            if m.pos == SET and side == me:
                then = d.copy()
                Y.turn_up(then, then.mon(m.id), Y.ATK)
                now["turned_up"] = Y.attack_of(then, then.mon(m.id))
            if side == d.active and m.pos != SET:
                no = Y.why_no_attack(d, m)
                now["ready"], now["why_not"], now["idle"] = no is None, no, idle(m.id, side)
            return face(m.id, side, **now)

        def back(b: Optional[Y.Back], side: int) -> Optional[str]:
            if b is None:
                return None
            now: dict[str, Any] = {"up": b.up, "since": b.born, "holds": b.on or None}
            if b.up and (b.card.kind == Y.MONSTER or b.card.sub in Y.STAYS):  # it waits for nothing any more
                now |= {"answers": [], "tributes": 0, "charge" if b.card.use is not None else "count": b.mark}  # to be given up, or turns that are left
                if b.on:
                    held = SWALLOWED if b.card.kind == Y.MONSTER else b.card.held or b.card.text
                    now["says"] = (held if side == me else told_across(held)).replace("{it}", d.card(b.on).name)
            if not b.up:
                now |= {"down": True, "live": b.born < d.turn, "idle": idle(b.id, side), "let_pass": [[kind, size] for kind, size in b.seen if kind != Y.NOT],
                        "ruled_out": [what for kind, what in b.seen if kind == Y.NOT]}
                if side != me and b.id not in d.known:
                    cards[b.id] = {"name": "Face-down card", "hidden": True, "kind": "back", **now}
                    return b.id
            return face(b.id, side, **now)

        fallen, stands = _fallen(d), d
        if fallen:  # she blocks nobody any more while she asks: the number over a life was hers too (29 December 2026)
            stands = d.copy()
            for row in stands.field:
                row[:] = [None if m is not None and m.id in fallen else m for m in row]

        def side(s: int) -> dict[str, Any]:
            row = [back(b, s) for b in d.back[s]]
            known = d.hand[s] if s == me else [c for c in d.hand[s] if c in d.known]
            return {"life": d.lp[s], "can_lose": strike(stands, 1 - s, me) if s == me or d.active == me else 0,
                    "next": {"monsters": Y.next_places(d.field[s]), "backs": Y.next_places(d.back[s][:Y.SLOTS])}, "hand": [face(c) for c in known], "hand_size": len(d.hand[s]), "deck": len(d.deck[s]),
                    "grave": [face(c) for c in d.grave[s]] + [face(c) for c in fallen if d.owner.get(c) == s and d.card(c).sub != "token"], "banished": [face(c) for c in d.gone[s]],
                    "extra": [face(c) for c in d.extra[s]] if s == me else len(d.extra[s]),
                    "monsters": [monster(m, s) if m is None or m.id not in fallen else None for m in d.field[s]], "backs": row[:Y.SLOTS], "field": row[Y.FIELD_SPELL],
                    "summoned": d.summoned and s == d.active, "guessed": d.flag("guessed", s), "safe": d.flag("safe", s), "unhurt": d.flag("unhurt", s)}

        you, them = side(me), side(foe)
        clashes = self._clashes(d, me)
        self._worth(d, me, you, them, clashes)
        return {"turn": d.turn, "own_turn": (d.turn + 1) // 2, "active": "you" if d.active == me else "foe",
                "phase": {"main": "main", "battle": "battle"}.get(d.phase, "after"), "you": you, "foe": them,
                "moment": self._moment(d, me), "chain": [
                    {"card": face(l[0]) if l[0] not in cards or "hidden" in cards[l[0]] else l[0],
                     "by": "you" if l[1] == me else "foe", "targets": [p for p in l[3] if p in d.name], "undone": not l[4]}
                    for l in d.chain],
                "guess": {"at": Y.guessable(d, foe), "cost": Y.GUESS_COST, "done": you["guessed"]},
                "asks": self._asks(d, me, face), "clashes": clashes, "ends_battle": self._ends_battle(d, me), "no_attack": self._no_attack(d, me),
                "unseen": self._unseen(d, foe),
                "cards": cards}

    @staticmethod
    def _clash(d: Duel, me: int, a: Mon, t: Optional[Mon], c: Optional[Y.Clash]) -> dict[str, Any]:
        """An attack's numbers; ``against`` is None for a card this seat cannot see."""
        if t is not None and t.pos == SET and d.side(t.id) != me and t.id not in d.known:
            return {"attack": Y.attack_of(d, a), "against": None}
        c = c or Y.clash_of(d, a, t)
        return {"attack": c.attack, "against": c.against, "attacker_falls": c.attacker_falls,
                "target_falls": c.target_falls, "to_attacker": c.to_attacker, "to_target": c.to_defender}

    def _clashes(self, d: Duel, me: int) -> dict[str, dict[str, Any]]:
        """What each attack open to the active side would come to: attacker -> target (or "face") -> numbers."""
        out: dict[str, dict[str, Any]] = {}
        if d.over is not None or d.ask is None or d.ask.kind != "main" or d.active != me:
            return out
        targets = Y.targets_of(d, 1 - me)
        for m in d.up(me):
            if m.pos == Y.ATK and Y.why_no_attack(d, m) is None:
                out[m.id] = {t: self._clash(d, me, m, d.mon(t), None) for t in targets}
                if not d.mons(1 - me) and "no_direct" not in m.card.tags:
                    out[m.id]["face"] = self._clash(d, me, m, None, None)
        return out

    @staticmethod
    def _worth(d: Duel, me: int, you: dict[str, Any], them: dict[str, Any], clashes: dict[str, dict[str, Any]]) -> None:
        """What this side can still do in its turn that is worth it, for the first lesson (``lesson.json``), which tells nothing that is
        not so: whether a monster can be summoned, the traps that can be laid, the strongest that can attack without falling and
        those it can attack so, and whether nothing is left but to end the turn. A face-down monster may be attacked: nobody knows."""
        mine = d.over is None and d.ask is not None and d.ask.kind == "main" and d.active == me
        moves = Y.moves(d, every=True) if mine else []
        you["can_summon"] = any(m[0] == "summon" for m in moves)
        you["can_lay"] = [m[1] for m in moves if m[0] == "set" and d.card(m[1]).kind == Y.TRAP]
        good = {a: [t for t, c in at.items() if not c.get("attacker_falls") and not c.get("to_attacker")] for a, at in clashes.items()}
        best = max((a for a in good if good[a]), key=lambda a: Y.attack_of(d, d.mon(a)), default=None)
        you["striker"], them["prey"] = best, [t for t in good.get(best, ()) if t != "face"]
        you["done"] = bool(moves) and best is None and not you["can_lay"] and all(m[0] in ("end", "set", "turn", "attack") for m in moves)

    @staticmethod
    def _ends_battle(d: Duel, me: int) -> list[str]:
        """The moves that close the battle while another monster could still attack, or one could that such a move sets free."""
        if d.phase != "battle" or d.active != me or d.over is not None or d.ask is None or d.ask.kind != "main":
            return []

        def ready(d: Duel) -> set[str]:
            return {m.id for m in d.up(me) if m.pos == Y.ATK and Y.why_no_attack(d, m) is None}

        def frees(move: Y.Move) -> bool:
            """Breaker broke the card that held a monster of theirs, and it came back too late (27 December 2026). A monster out of the hand says so itself (`no_attack`)."""
            if move[0] in ("summon", "set", "call"):
                return False
            then = d.copy()
            then.plain = True
            Y.take(then, move, me)
            _let_be(then, me)
            if then.over is not None or then.shown:
                return False
            then.phase = "battle"
            return bool(ready(then))

        left = ready(d)
        return [move_id(m) for m in Y.moves(d, every=True) if Y.ends_battle(d, m) and (left - {m[1]} or frees(m))]

    @staticmethod
    def _no_attack(d: Duel, me: int) -> dict[str, str]:
        """The monsters of this hand that would not attack this turn, came they now, each with the reason."""
        if d.active != me or d.over is not None or d.ask is None or d.ask.kind != "main":
            return {}
        out = {}
        for cid in d.hand[me]:
            if d.card(cid).kind == Y.MONSTER:
                then = d.copy()
                then.phase = "main" if d.phase == "main" else "after"
                row = then.field[me]
                row[row.index(None) if None in row else 0] = m = Mon(cid, d.card(cid), me, Y.ATK, d.turn)
                if d.phase == "battle":
                    out[cid] = "It comes too late to attack this turn"
                elif (no := "It has to stand in defence" if Y.held_down(then, m) else Y.why_no_attack(then, m)) is not None:
                    out[cid] = no
        return out

    def _moment(self, d: Duel, me: int) -> Optional[dict[str, Any]]:
        """What just happened and may be answered now."""
        if d.over is not None or d.ask is None or d.ask.kind != "respond":
            return None
        out: dict[str, Any] = {"asked": "you" if d.ask.seat == me else "foe"}
        if d.moment is not None:
            kind, actor, cids, target = d.moment
            out |= {"kind": kind, "by": "you" if actor == me else "foe", "cards": list(cids), "target": target or None}
            if kind == "attack" and (c := Y.coming(d)) is not None:
                t = d.mon(target) if target else None
                out["clash"] = self._clash(d, me, d.mon(cids[0]), t, c)
        if d.chain:
            top = d.chain[-1]
            out |= {"played": top[0], "hits": [c for c in top[5] if c in d.name]}
            out.setdefault("kind", "play")
            out.setdefault("by", "you" if top[1] == me else "foe")
        return out

    @staticmethod
    def _asks(d: Duel, me: int, face: Any) -> Optional[dict[str, Any]]:
        """A card that wants something picked: which card, for what, and where the choices lie."""
        if d.over is not None or d.ask is None or d.ask.kind != "choice" or _by_itself(d) is not None:
            return None
        cid, what = d.ask.about[:2]
        if d.ask.seat != me:
            return {"asked": "foe", "card": cid or None, "what": what}
        for _, _, picks in d.ask.moves:
            if picks and picks[0] in d.deck[me]:
                face(picks[0])
        chosen = [a for a in d.ask.about[3] if isinstance(a, str) and a != cid and d.side(a) >= 0]
        left = d.ask.about[3][2] + 1 if d.ask.about[2] == "five_heads" else 1  # one after another: how many it still wants, with this one
        return {"asked": "you", "card": cid or None, "what": what, "may": any(not m[2] for m in d.ask.moves), "chosen": chosen, **({"left": left} if left > 1 else {})}

    @staticmethod
    def _unseen(d: Duel, foe: int) -> list[dict[str, Any]]:
        """The other deck's cards that have not been seen yet: what a face-down card or a hand may still be."""
        out = []
        for name in dict.fromkeys(d.lists[foe]):
            n = Y.unseen(d, foe, name)
            if n > 0:
                c = CARDS[name]
                out.append({"name": name, "kind": c.kind, "sub": c.sub, "art": picture(c), "text": told_across(c.text),
                            "answers": sorted(c.answers), "left": n, "of": d.lists[foe].count(name)})
        return out

    # ---- what happened inside a move

    def beats(self, before: Any, after: Any, action: Action, seat: str) -> list[dict[str, Any]]:
        """``bare`` comes before cards that leave the field together: those of them that lay face-down, which both sides see now. ``burn`` comes
        before life that a card takes or gives, and no attack: it flies from the card to that life, to both where ``both`` says so."""
        me = SEATS.index(seat)
        out: list[dict[str, Any]] = []
        was = before.duel
        down = {m.id for s in (0, 1) for m in was.mons(s) if m.pos == SET} | {b.id for s in (0, 1) for b in was.backs(s) if not b.up}
        blows: list[tuple[int, str]] = []  # what the attack told last takes: how much, and by whom
        told = _fallen(was)  # as the question was asked
        for kind, *what in _falls_first(after.duel, told):
            beat = _BEATS[kind](*what) if kind in _BEATS else {}
            if "seat" in beat:
                beat["who"] = "you" if beat.pop("seat") == me else "foe"
            if kind == "draw" and beat["who"] == "foe":
                beat.pop("card")
            if kind == "land" and beat["how"] == "special" and beat["stands"] != SET:
                out.append({"what": "comes", "who": beat["who"], "card": beat["card"], "from": self._came_from(before.duel, beat["card"])})
            if kind == "clash":
                a, t, _, _, to_a, to_t = what
                blows = [(to_a, t or a), (to_t, a)]
            elif kind == "hurt" and (blow := (beat["n"], beat["card"])) in blows:
                blows.remove(blow)
            elif kind in ("hurt", "heal") and beat["card"]:
                if len(out) > 1 and out[-1] == {"what": kind, **beat, "who": "foe" if beat["who"] == "you" else "you"} and out[-2]["what"] == "burn":
                    out[-2]["both"] = True
                else:
                    out.append({"what": "burn", **beat, **({"good": True} if kind == "heal" else {})})
            out.append({"what": kind, **beat})
            cid = beat.get("card")
            if kind in ("lay", "down") or beat.get("stands") == SET:
                down.add(cid)
            elif kind in ("up", "play", "answer") or beat.get("right"):
                down.discard(cid)
            elif cid in down and (kind in ("destroy", "banish") or beat.get("to") == "deck"):
                down.discard(cid)
                first = len(out) - 1
                while first and out[first - 1]["what"] == kind:
                    first -= 1
                if not first or out[first - 1]["what"] != "bare":
                    out.insert(first, {"what": "bare", "cards": {}})
                    first += 1
                out[first - 1]["cards"][cid] = _printed(after.duel, cid, me)
        return out

    @staticmethod
    def _came_from(d: Duel, cid: str) -> Optional[str]:
        """The pile of its owner that a monster comes out of; None for one that a card has made."""
        if cid not in d.owner:
            return None
        zones = {"hand": d.hand, "deck": d.deck, "extra": d.extra}
        return next((name for name, zone in zones.items() if any(cid in own for own in zone)), "grave")


def _fallen(d: Duel) -> tuple[str, ...]:
    """Who has lost a fight and is only carried off once a card has been asked what it wants for its blow ("What do they lose?"). For whoever
    looks on they fell with the blow: a beaten monster stood there unhurt until the question was answered, and then burst by itself, as if the
    answer had killed it (three pairs of eyes, 2026-12-29). The rules carry it off when they did, so a Warrior Lady still takes it with her."""
    if d.ask is None or d.over is not None:
        return ()
    for name, args in d.todo:
        if name == "after_battle":
            a, t, a_falls, t_falls, _ = args
            return tuple(cid for cid, down in ((a, a_falls), (t, t_falls)) if down and d.side(cid) >= 0 and not Y.holds_one(d, cid))
    return ()


def _falls_first(d: Duel, told: tuple[str, ...]) -> list[tuple]:
    """What happened, with whoever lost a fight falling on the blow, whatever the blow sets off; and nobody falls twice."""
    log = [e for e in d.log or () if not (e[0] == "destroy" and e[2] in told and e[3] == "battle")]
    at = next((i for i in range(len(log) - 1, -1, -1) if log[i][0] == "clash"), None)
    if at is None:
        return log
    end = at + 1
    while end < len(log) and log[end][0] == "hurt":
        end += 1
    fell = [e for e in log[end:] if e[0] == "destroy" and e[3] == "battle"]
    return log[:end] + fell + [("destroy", d.side(c), c, "battle") for c in _fallen(d)] + [e for e in log[end:] if e not in fell]


# ---- the board in words. A value a preview cannot know is {"unsure": True}, which ``telling.value`` writes "?"

def _known(v: Any, kind: type) -> Any:
    """``v`` where it is certain and of this kind, else an empty one."""
    return v if isinstance(v, kind) and "unsure" not in v else kind()


def _card_told(cards: dict[str, Any], cid: Any) -> str:
    c = _known(cards.get(cid) if isinstance(cid, str) else None, dict)
    if not c:
        return "?"
    say, known = telling.value, not c.get("hidden")
    name = say(c["name"]) if known else "a face-down monster" if c["kind"] == Y.MONSTER else "a face-down card"
    said = [f"[{telling.short(cid)}] {name}"]
    if known and c.get("kind") == Y.MONSTER:
        said.append(f"level {say(c['level'])} {say(c['attribute'])} {say(c['race'])}, {say(c['atk'])}/{say(c['def'])}")
        if c.get("tributes") and "stands" not in c:
            said.append("needs 1 tribute" if c["tributes"] == 1 else "needs 2 tributes")
    elif known:
        said.append(f"{say(c['sub'])} {say(c['kind'])}")
    if "stands" in c:
        said.append({"atk": "in attack", "def": "in defence", "set": "face-down in defence"}.get(say(c["stands"]), "stands ?"))
        said += [say(c["why_not"])] if c.get("why_not") else ["can attack"] if c.get("ready") is True else []
        said += ["has used what it does this turn"] if c.get("used") is True else []
        said += ["frozen: it can neither attack nor turn through its side's next turn"] if c.get("frozen") is True else []
        said += [f"held by {' and '.join(f'[{telling.short(h)}]' if isinstance(h, str) else '?' for h in _known(c['held_by'], list))}"] if c.get("held_by") else []
    elif c.get("down"):
        said.append("face-down" + ("" if c.get("live") else ", works from the next turn on"))
        if passed := _known(c.get("let_pass"), list):
            kinds: dict[str, list[int]] = {}
            for p in passed:
                kinds.setdefault(p[0] if isinstance(p, list) else "?", []).append(p[1] if isinstance(p, list) else 0)
            said.append("let pass: " + ", ".join(MOMENTS.get(kind, kind) + (f" of {', '.join(map(str, sorted(set(sizes))))}" if any(sizes) else "")
                                                 for kind, sizes in kinds.items()))
    if c.get("used_up") is True:
        said.append("used up")
    if out := _known(c.get("ruled_out"), list):
        said.append(f"guessed at: it does not answer {say(out)}")
    if c.get("answers"):
        said.append("answers " + say(c["answers"]))
    return ", ".join(said)


def _side_told(title: str, side: dict[str, Any], cards: dict[str, Any], when: str) -> list[str]:
    say = telling.value
    out = [f"{title}: {say(side['life'])} life points, {say(side['hand_size'])} in hand, {say(side['deck'])} in deck"
           + (f", can lose {say(side['can_lose'])} in battle {when} to what stands there now" if side.get("can_lose") else "")
           + (", has summoned this turn" if side.get("summoned") is True else "")
           + (", has guessed this turn" if side.get("guessed") is True else "")
           + (", cannot be hurt in battle this turn" if side.get("unhurt") is True else "")]
    for zone in ("hand", "monsters", "backs"):
        row = [c for c in _known(side.get(zone), list) if c]
        out += [f" {'spells and traps' if zone == 'backs' else zone}:", *(f"  {_card_told(cards, c)}" for c in row)] if row else []
    if side.get("field"):
        out.append(f" field spell: {_card_told(cards, side['field'])}")
    for zone in ("grave", "banished", "extra"):
        row = _known(side.get(zone), list)
        if row:
            out.append(f" {'graveyard' if zone == 'grave' else zone}: "
                       + ", ".join(say(_known(cards.get(c), dict).get("name", "?")) for c in row if isinstance(c, str)))
    return out


def _lying(b: dict[str, Any]) -> dict[str, str]:
    """Where each card in sight lies."""
    zones = {"hand": "hand", "monsters": "field", "backs": "field", "grave": "graveyard", "banished": "banished", "extra": "extra deck"}
    where = {c: f"{whose} {word}" for side, whose in (("you", "your"), ("foe", "their")) for zone, word in zones.items()
             for c in _known(b[side].get(zone), list) if isinstance(c, str)}
    return where | {b[side]["field"]: f"{whose} field" for side, whose in (("you", "your"), ("foe", "their")) if isinstance(b[side].get("field"), str)}


def _changed(before: dict[str, Any], after: dict[str, Any]) -> list[str]:
    """What is different between two boards of one side: life and hands, the cards that went somewhere, the monsters that are not what
    they were. Not what the move itself says: that a card has left the hand of whoever reads this."""
    say, said = telling.value, []
    for side, who in (("you", "you"), ("foe", "they")):
        was, now = before[side], after[side]
        found = [f"{word} {say(was[key])} -> {say(now[key])}" for key, word in (("life", "life"), ("hand_size", "cards in hand"), ("can_lose", "can lose in battle"))
                 if was[key] != now[key]]
        said += [f"{who}: {', '.join(found)}"] if found else []
    old, new, went = _lying(before), _lying(after), {}
    unsure = any(isinstance(after[side].get(zone), dict) for side in ("you", "foe") for zone in ("hand", "monsters", "backs", "grave"))
    for c in {**old, **new}:
        a, b = _known(before["cards"].get(c), dict), _known(after["cards"].get(c), dict)
        here, there = old.get(c, "new"), new.get(c, "" if unsure else "gone")
        name = say((b or a).get("name", "?"))
        if here != there:
            if here != "your hand" and there:  # what the deals do not agree on is not told card by card
                went.setdefault((name, here, there), []).append(telling.short(c))
        elif b and a:
            found = [f"{word}{say(a.get(key))} -> {say(b.get(key))}" for key, word in (("name", ""), ("atk", "ATK "), ("def", "DEF "), ("stands", ""), ("count", "turns left "), ("charge", "charges "), ("held_by", "held by "))
                     if a.get(key) != b.get(key) and not (key in ("atk", "def") and a.get("hidden")) and (a.get(key) or b.get(key))]
            said += [f"[{telling.short(c)}] {name}: {', '.join(found)}"] if found else []
    return said + [f"{' '.join(f'[{c}]' for c in cards)} {name}: {there if here == 'new' else f'{here} -> {there}'}" for (name, here, there), cards in went.items()]


def _clash_told(clash: dict[str, Any]) -> str:
    say, said = telling.value, []
    if clash.get("against") is None and "to_target" not in clash:
        return f"{say(clash['attack'])} against a face-down monster"
    said += ["the attacker falls"] if clash.get("attacker_falls") is True else []
    said += ["the target falls"] if clash.get("target_falls") is True else []
    said += [f"{who} take {say(clash[key])}" for key, who in (("to_attacker", "the attacker's side"), ("to_target", "the other side"))
             if clash.get(key)]
    return f"{say(clash['attack'])} against {say(clash['against'])}: " + (", ".join(said) or "nothing")


def _told(b: dict[str, Any]) -> str:
    say, cards = telling.value, _known(b.get("cards"), dict)
    phase = {"main": "before the battle", "battle": "in battle", "after": "after the battle"}.get(say(b["phase"]), "")
    out = [f"{'Your' if b['active'] == 'you' else 'Their'} turn {say(b['own_turn'])}, {phase}"]
    out += _side_told("You", b["you"], cards, "on their next turn" if b["active"] == "you" else "this turn") + _side_told(
        "They", b["foe"], cards, "this turn")
    moment = _known(b.get("moment"), dict)
    if moment.get("asked") == "you":
        what = ", ".join(_card_told(cards, c) for c in _known(moment.get("cards"), list))
        out.append(f"Now ({say(moment.get('kind', '?'))} by {say(moment.get('by', '?'))}): {what}" + (
            f" -> {_card_told(cards, moment['target'])}" if moment.get("target") else ""))
        if clash := _known(moment.get("clash"), dict):
            out.append(f" as it stands: {_clash_told(clash)}")
        if moment.get("played"):
            out.append(f" being played: {_card_told(cards, moment['played'])}")
    for a, targets in _known(b.get("clashes"), dict).items():
        alike: dict[str, list[str]] = {}
        for t, clash in _known(targets, dict).items():
            if _known(clash, dict):
                alike.setdefault(_clash_told(clash), []).append("directly" if t == "face" else f"[{telling.short(t)}]")
        out += [f"Attack [{telling.short(a)}] -> {' or '.join(at)}: {what}" for what, at in alike.items()]
    ends = dict.fromkeys(tuple(m.split(":")[:2]) for m in _known(b.get("ends_battle"), list) if isinstance(m, str))
    if ends:
        out.append("No more attacks this turn after any of these: " + ", ".join(
            f"{verb} {say(_known(cards.get(c), dict).get('name', '?'))}" for verb, c in ends))
    if late := dict.fromkeys(say(_known(cards.get(c), dict).get("name", "?")) for c in _known(b.get("no_attack"), dict)):
        out.append(f"Summoned now, no attack this turn: {', '.join(late)}")
    if b["active"] == "you" and (at := _known(_known(b.get("guess"), dict).get("at"), list)) and b["guess"].get("done") is not True:
        out.append(f"You may guess at {', '.join('[' + telling.short(c) + ']' for c in at if isinstance(c, str))}: wrong costs "
                   f"{say(b['guess']['cost'])}")
    return "\n".join(out)


_BEATS: dict[str, Any] = {
    "turn_begins": lambda seat, turn: {"seat": seat, "turn": turn},
    "draw": lambda seat, cid: {"seat": seat, "card": cid},
    "land": lambda seat, cid, pos, how: {"seat": seat, "card": cid, "stands": pos, "how": how},
    "lay": lambda seat, cid: {"seat": seat, "card": cid},
    "play": lambda seat, cid, picks: {"seat": seat, "card": cid, "targets": list(picks)},
    "answer": lambda seat, cid, picks: {"seat": seat, "card": cid, "targets": list(picks)},
    "use": lambda seat, cid, picks: {"seat": seat, "card": cid, "targets": list(picks)},
    "aim": lambda seat, cid, *picks: {"seat": seat, "card": cid, "targets": list(picks)},
    "works": lambda seat, cid: {"seat": seat, "card": cid},
    "nothing": lambda seat, cid: {"seat": seat, "card": cid},
    "negate": lambda seat, cid: {"seat": seat, "card": cid},
    "attack": lambda seat, cid, target: {"seat": seat, "card": cid, "target": target or None},
    "clash": lambda a, t, atk, against, to_a, to_t: {"card": a, "target": t or None, "attack": atk, "against": against,
                                                    "to_attacker": to_a, "to_target": to_t},
    "destroy": lambda seat, cid, by: {"seat": seat, "card": cid, "by": by},
    "banish": lambda seat, cid: {"card": cid},
    "tribute": lambda seat, cid: {"seat": seat, "card": cid},
    "bounce": lambda seat, cid, to: {"seat": seat, "card": cid, "to": to},
    "cross": lambda seat, cid: {"seat": seat, "card": cid},
    "turn": lambda seat, cid, pos: {"seat": seat, "card": cid, "stands": pos},
    "down": lambda seat, cid: {"seat": seat, "card": cid},
    "up": lambda seat, cid, pos: {"seat": seat, "card": cid, "stands": pos},
    "hurt": lambda seat, n, by: {"seat": seat, "n": n, "card": by or None},
    "heal": lambda seat, n, by: {"seat": seat, "n": n, "card": by or None},
    "pay": lambda seat, n, by: {"seat": seat, "n": n, "card": by or None},
    "take": lambda seat, cid: {"seat": seat, "card": cid},
    "discard": lambda seat, cid: {"seat": seat, "card": cid},
    "mill": lambda seat, cid: {"seat": seat, "card": cid},
    "swallow": lambda seat, cid, prey: {"seat": seat, "card": cid, "target": prey},
    "guess": lambda seat, cid, what, right: {"seat": seat, "card": cid, "said": what, "right": right},
}

GAME = Yugioh()
