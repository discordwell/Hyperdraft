"""SCP on the table: four sites against four crews of thieves.

``board`` is written for a screen that says little: every number a move turns on is here, worked out by the rules.
"""
from __future__ import annotations

import functools
import random
import time
from collections import Counter
from typing import Any, Optional, Sequence

from src.ai.core.fork import as_world
from src.ai.core.port import Action
from src.ai.scp import quick, registry, value as judge
from src.ai.scp.bot import Budget, choices, play_on, reader, think
from src.ai.scp.port import HAND, PORT, SEATS, card_id, move_of, redeal
from src.ai.scp.read import reading
from src.ai.scp.win import staying, winning
from src.cards.scp.site import CREWS, DECKS, SITES
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, MONSTER, OFFICE, THIEVES
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.sides import told_to
from src.table.telling import value

MOST_LINES, MOST_IN_A_LINE, FEW = 8, 12, 3
LOOK = 1500  # positions looked at for a win nothing can stop, and as many for a loss in plain sight, before every move of a line
FIRST_TRIES, NEXT_TRIES = 3000, 1200  # play-outs that find the first move of a line, and each one after it
AHEAD = 4  # turns played out after this one for a guest's lines, as many as Hard looks
DEALS = 12  # the fewest deals a preview is made in: which of two cards burns comes out alike in all of them once in 2000 times
JUDGE = judge.taught("guest.json")
#: The thieves in the lines of a guest who guards. The quick player's own thieves leave most of the last thefts of a match
#: undone, so guards were told 90 of 100 and robbed; these believe in more monsters, are right more often, burn out less and
#: go for any monster that may win. Guards led by them won 60 of 100 where the others won 50 (480 deals each).
SLY = {**quick.THIEF, "bias": quick.THIEF["bias"] + .6, "risk": quick.THIEF["risk"] + 4, "peek": .3, "last": 1.0}


def art(card: C.Card) -> str:
    return f"scp/{card.art}.png"


@functools.lru_cache(maxsize=None)
def across(text: str, side: int) -> str:
    """The words of a card of ``side`` as the other side reads them, "" where they are the same: who is meant is named, as
    everywhere in this game. "It goes back to your hand" is for the thieves "to the guards' hand"."""
    return told_to(text, "the guards" if side == GUARDS else "the thieves", "the thieves" if side == GUARDS else "the guards")


def worded(text: str, side: int, me: int) -> dict[str, str]:
    """The words of a card of ``side`` for whoever ``me`` is."""
    return {"text": text} | ({"across": turned} if side != me and (turned := across(text, side)) else {})


def face(s: Any, c: int, me: int) -> dict[str, Any]:
    """What is printed on a card, with what this match has changed about it, as ``me`` reads it."""
    card = s.cards[c]
    out = {"name": card.name, "kind": card.kind, "side": SEATS[card.side], "art": art(card), "cost": card.cost,
           **worded(card.on["spent"] if c in s.marks and "spent" in card.on else card.text, card.side, me)}
    if card.kind == MONSTER:
        out.update(need=card.need, worth=s.plus[c] if c in s.plus else card.worth)
    if card.door:  # closing it is all it is ever paid for, and the leader has a say in that
        out.update(door=card.door, strength=card.strength, bite=card.bite, cost=s.price(c, -1), printed=card.cost, cost_by=priced(s, c))
    if card.kind == C.CREW:
        out.update(breaks=list(card.breaks), power=card.power)
    return out


def priced(s: Any, door: int, place: int = -1) -> list[str]:
    """Who makes this door cheaper or dearer to close now."""
    return [s.cards[c].name for c in s.table[GUARDS] if (hook := s.cards[c].on.get("price")) and hook(s, c, door, place)]


def closing(s: Any, place: int) -> dict[int, tuple[int, list[str]]]:
    """What each open door before this place costs to close and who makes it so, as the thieves come to them: each once those before it
    have been closed too. Two doors both said 0 where only the first of a turn is cheaper (2026-12-28)."""
    met = s.run is not None and s.run.place == place
    ahead, out = s.clone(), {}
    ahead.log, ahead.run = None, C.Run(place, s.cells[place].doors[:])
    for at, d in enumerate(ahead.run.path):
        if d in s.shut or met and at < s.run.at:
            continue
        out[d] = ahead.price(d, place), priced(ahead, d, place)
        ahead.run.at = at
        ahead.do(("close",))
    return out


def staked(s: Any, heat: int, found: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Whose doing it is that a lie at this heat takes something else than one card and one for each heat: how many cards
    more or less, or what it pays for each card it saves."""
    out, n = [], C.LIE_BURNS + heat
    for c in s.table[GUARDS] + s.table[THIEVES]:
        if hook := s.cards[c].on.get("stake"):
            by = max(-n, hook(s, c))
            n += by
            out.append({"name": s.cards[c].name, "cards": by})
        elif "bail" in s.cards[c].on and any(x["money"] for x in found):
            out.append({"name": s.cards[c].name, "pays": C.BAIL})
    return [x for x in out if x.get("cards") != 0]


def left(s: Any) -> list[int]:
    """The guards' cards the thieves have not seen, in the deck, the hand and the cells together."""
    return [c for zone in (s.deck[GUARDS], s.hand[GUARDS], [x.card for x in s.cells if x.card >= 0]) for c in zone
            if s.hidden_from(THIEVES, c)]


def passes(s: Any, place: int) -> set[int]:
    """The closed doors before this place that the thieves cannot break now, and that one of them or a thing of theirs gets them past: each does it once."""
    ways, out = [c for c in s.table[THIEVES] if "way" in s.cards[c].on], set()
    for d in s.cells[place].doors:
        if d in s.shut and not any(s.toll(d, x, place) <= s.money[THIEVES] for x in s.breakers(d)):
            by = next((c for c in ways if s.cards[c].on["way"](s, c, d, place)), None)
            if by is not None:
                ways.remove(by)
                out.add(d)
    return out


def _swap(s: Any, a: int, b: int) -> None:
    """Two of the guards' cards the thieves have not seen change places."""
    other = {a: b, b: a}
    way = [] if s.run is None else [s.run.path, s.run.passed_by]
    for zone in (s.deck[GUARDS], s.hand[GUARDS], *(cell.doors for cell in s.cells), *way):
        zone[:] = [other.get(c, c) for c in zone]
    for cell in s.cells:
        cell.card = other.get(cell.card, cell.card)


def carried(s: Any, c: int, place: int = 1) -> dict[str, Any]:
    """What the thieves lose if the monster ``c`` is what they find in this place now: how many cards burn, and how much money
    goes; and ``escapes`` where they do not get it: it "slips" back to the hand, or "stays" (29: "+2" stood over The Mirror, and it went back). The rules let them find it there, in a copy."""
    ahead = s.clone()
    ahead.log, ahead.run = [], C.Run(place, [])
    ahead.flags.pop("ending", None)
    if place == OFFICE:
        ahead.hand[GUARDS] = [c]
    else:
        ahead.cells[place].card = c
    ahead.do(("open",))
    return {"burns": sum(e["n"] for e in ahead.log if e["what"] == "burn"),
            "money": -sum(e["n"] for e in ahead.log if e["what"] == "money" and e["side"] == THIEVES and e["n"] < 0),
            "escapes": next((e["what"] for e in ahead.log if e["what"] in ("slips", "stays")), None)}


def night(s: Any) -> Optional[dict[str, Any]]:
    """The most cards the guards can burn in their own next turn, and with what, as the thieves can count it: every order they have
    not seen, and every monster that burns as it is locked up and may lie in a cell, as far as the actions and the money go.
    (2026-12-27: two of three new players held one card at the end of a turn, and lost by it without having been told of any danger.)"""
    def burns(do: Any) -> int:
        ahead = s.clone()
        ahead.log, ahead.seat = [], GUARDS
        ahead.flags.pop("ending", None)
        do(ahead)
        return sum(e["n"] for e in ahead.log if e["what"] == "burn")

    def played(c: int) -> int:
        def do(ahead: Any) -> None:
            ahead.hand[GUARDS] = [c]
            ahead._do_play(c)
        return burns(do)

    def locked(c: int, place: int) -> int:
        def do(ahead: Any) -> None:
            ahead.cells[place].card = c
            ahead.lock_up(place)
        return burns(do)

    # Each with the actions and the money it takes.
    found: list[tuple[int, int, int, str]] = []
    curtains = sorted((p for p in s.laid() if s.hidden_from(THIEVES, s.cells[p].card)), key=lambda p: -s.cells[p].heat)
    hidden = [c for c in left(s) if curtains and s.cards[c].kind == MONSTER and "won" in s.cards[c].on and locked(c, curtains[0])]
    known = [(s.cells[p].card, p) for p in s.laid() if p not in curtains]
    for c in left(s):
        card = s.cards[c]
        if card.kind == C.ORDER and "play" in card.on and "targets" not in card.on and (n := played(c)):
            found.append((n, 1, card.cost, card.name))
    for c, p in known + list(zip(hidden, curtains)):
        card = s.cards[c]
        if card.kind == MONSTER and "won" in card.on and (n := locked(c, p)):
            found.append((n, 1 + max(0, card.need - s.cells[p].heat), 0, card.name))
    most: tuple[int, list[str]] = (0, [])
    for some in range(1, 1 << len(found)):
        these = [x for i, x in enumerate(found) if some >> i & 1]
        short = max(0, sum(x[2] for x in these) - s.money[GUARDS])
        if sum(x[1] for x in these) + (short + C.GAIN - 1) // C.GAIN <= s.acts_due(GUARDS):
            most = max(most, (sum(x[0] for x in these), sorted({x[3] for x in these})))
    return {"burns": most[0], "by": most[1]} if most[0] else None


def unseen(s: Any, me: int) -> dict[str, Any]:
    """What is ``left`` as the thieves can count it: how many cards, and which of them are monsters, with what each takes from
    them as they carry it out. It says nothing of where any of them lies, nor whether one would get away: of two alike one may have done so already."""
    one = {s.cards[c]: c for c in left(s)}
    count = Counter(s.cards[c] for c in left(s))
    monsters = [m for m in count if m.kind == MONSTER]
    return {"cards": count.total(), "monsters": [
        {"name": m.name, "art": art(m), **worded(m.text, GUARDS, me), "need": m.need, "worth": m.worth, "left": count[m], **{k: n for k, n in carried(s, one[m]).items() if k != "escapes"}}
        for m in sorted(monsters, key=lambda m: (-m.worth, -m.need, m.name))]}


def takes(s: Any, me: int, place: int, heat: int, found: list[dict[str, Any]], monsters: list[dict[str, Any]]) -> dict[str, list[int]]:
    """The least and the most that opening this place now can take from the thieves, over every card that may lie there: a
    monster can take cards too (2026-12-24: "0" stood over The Helpful Knife, and their last card burned). ``found`` are the
    lies, ``monsters`` those unseen, ``heat`` what an office on its guard burns for a card that is no monster."""
    nothing = {"burns": heat, "money": 0}
    here = s.hand[GUARDS] if place == OFFICE else [s.cells[place].card]
    seen = [c for c in here if not s.hidden_from(me, c)]
    may = [carried(s, c, place) for c in seen if s.cards[c].kind == MONSTER]
    if any(s.cards[c].kind != MONSTER for c in seen) or len(seen) < len(here):
        may += found or [nothing]
    if len(seen) < len(here):
        may += monsters
    return {what: [min((x[what] for x in may), default=0), max((x[what] for x in may), default=0)] for what in ("burns", "money")}


def lies(s: Any, heat: int, me: int, known: int = -1) -> list[dict[str, Any]]:
    """What a laid card takes from the thieves at this heat if it is a lie, the worst first: ``known`` alone, or else every
    trap among what is ``left`` and, as one without a name, all the other cards that are no monsters: by their names one
    could tell which are missing, and so what stands open and unseen before a cell."""
    def takes(c: int, n: int, **card: Any) -> dict[str, Any]:
        cards = s.lie_takes(c, heat)
        saved = s.bought_off(cards)
        return {**card, "left": n, "burns": cards - saved, "money": C.BAIL * saved}

    def named(c: int, n: int) -> dict[str, Any]:
        card = s.cards[c]
        also = "crew" if card.key == "folder" and any(s.cards[x].kind == C.CREW for x in s.table[THIEVES]) else "match" if card.key == "curfew" and s.seat == THIEVES and s.acts > (0 if s.run else 1) else None
        return takes(c, n, name=card.name, art=art(card), also=also, **worded(card.text, GUARDS, me))  # what is no card: its picture said 2, and somebody of the crew was gone as well (2026-12-29)

    if known >= 0:
        return [named(known, 1)]
    no_monsters = [c for c in left(s) if s.cards[c].kind != MONSTER]
    traps = {s.cards[c].key: c for c in no_monsters if s.cards[c].kind == C.TRAP}
    count = Counter(s.cards[c].key for c in no_monsters)
    out = [named(c, count[key]) for key, c in traps.items()]
    if rest := len(no_monsters) - sum(x["left"] for x in out):
        out.append(takes(-1, rest))
    return sorted(out, key=lambda x: (-x["burns"], -x["money"], "name" not in x, x.get("name", "")))


def worst(found: list[dict[str, Any]]) -> int:
    return max((x["burns"] for x in found), default=0)


def read_now(game: Any) -> dict[int, float]:
    """Cell -> the chance of a monster in it to somebody who sees what the thieves see, for every laid card."""
    if game.read is None:
        game.read = reading(game.site)
    return game.read


def read_by(game: Any, me: int) -> Optional[dict[int, float]]:
    """What the lines of a guest go by where it cannot see the cells itself."""
    return read_now(game) if me == THIEVES else None


def thieves_in(s: Any, me: int, known: Optional[dict[int, float]]) -> dict[str, Any]:
    """Who plays the thieves when the lines of a guest are played out."""
    return SLY if me == GUARDS else reader(s, known)


class SCP(TableGame):
    id, name, port, hand = "scp", "SCP", PORT, HAND
    passing = {"Site.log": None, "Game.read": None}
    enough = 8000

    def decks(self) -> list[Deck]:
        return [Deck(d.key, d.name, d.line, art=art(d.boss), side="guards" if d.side == GUARDS else "thieves") for d in SITES + CREWS]

    def first_match(self) -> tuple[str, str]:
        return "graves", "blackfiles"  # they lie in nearly every match: The Night Shift had no lie in 15 of 20, and the door and the lesson speak of them (2026-12-24)

    def seat_for(self, deck: str) -> Optional[int]:
        return DECKS[deck].side

    def printed(self) -> dict[str, Any]:
        return C.BOOK

    def turn_name(self, board: dict[str, Any]) -> str:
        return f"Round {board['turn']}"

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def heard(self, game: Any, action: Action) -> str:
        """The other side hears a card go face down into a cell, not which one."""
        s = game.site
        move = next((m for m in s.moves() if PORT.action(s, m).id == action.id), None)
        return action.label if move is None else PORT.action(s, move).label

    def library(self, game: Any, seat: str) -> list[str]:
        s = game.site
        return [s.cards[c].name for c in s.deck[SEATS.index(seat)]]

    def lines(self, game: Any, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        """The best first moves of the search, each played on in one guess at what is hidden, up to the first thing it turns
        up: the best one by thinking again after every move, the others by the quick player."""
        s, me, rng, start = game.site, SEATS.index(seat), random.Random(seed), time.monotonic()
        turn = s.to_move()
        if turn is None or turn[0] != me:
            return []
        known = read_by(game, me)
        thief = thieves_in(s, me, known)

        def sensible(world: Any) -> list[tuple]:
            """The move that surely wins, if there is one, else those that do not lose in plain sight."""
            moves = choices(world)
            win = winning(world, me, LOOK) if len(moves) > 1 else None
            return staying(world, me, moves, LOOK) if win is None and len(moves) > 1 else moves if win is None else [win]

        def ranked(world: Any, moves: list[tuple], tries: int, until: float) -> list[tuple]:
            """The moves of ``world`` worth a look, best first."""
            if len(moves) > 1:
                budget = Budget(tries, (AHEAD, AHEAD), max(.05, until - time.monotonic()))
                best, worth = think(world, me, rng, budget, time.monotonic, known, JUDGE, thief, moves)
                moves = [best] + [move for _value, move in worth if move != best]
            return moves

        first, out = sensible(s), []
        few = len(first) <= FEW  # all of them are weighed
        if not few:
            first = ranked(s, first, FIRST_TRIES, start + seconds / 2)[:MOST_LINES]
        for nth, move in enumerate(first):
            world, line = s.clone(), []
            redeal(world, me, rng, known)
            while len(line) < MOST_IN_A_LINE:
                line.append(self.hand.action(world, move))
                if line[-1].chance or move == ("end",):
                    break
                world.do(move)
                if (turn := world.to_move()) is None or turn[0] != me:
                    break
                move = ranked(world, sensible(world), NEXT_TRIES, start + seconds)[0] if few or nth == 0 else quick.pick(world, rng, quick.GUARD, thief)
            out.append(tuple(line))
        return out

    def try_line(self, game: Any, seat: str, line: Sequence[Action], seed: int) -> float:
        """The line, then the next turns by the quick player on both sides, and what the bots' net makes of where that leads.
        On the rules themselves: the port finds words for every move, which takes longer than playing on."""
        s, me, r = game.site.clone(), SEATS.index(seat), random.Random(seed)
        known = read_by(game, me)
        thief = thieves_in(s, me, known)
        redeal(s, me, r, known)
        until = s.turn + 1 + AHEAD
        for action in line:
            turn, move = s.to_move(), move_of(action.id)
            if turn is None or turn[0] != me or move not in s.moves():
                break
            s.do(move)
        chance = play_on(s, r, until, thief=thief, net=JUDGE)
        return chance if me == GUARDS else 1 - chance

    def worlds(self, game: Any, seat: str) -> list[Any]:
        """Deals that between them put every card it may be behind each closed curtain and into the thieves' fingers at the
        office, and that burn and draw differently."""
        me, deals = SEATS.index(seat), []
        may = list({game.site.cards[c]: c for c in left(game.site)}.values()) if me == THIEVES else []
        for n in range(max(DEALS, len(may))):
            deals.append(as_world(game.copied(), seat))
            s, rng = deals[-1].site, random.Random(n)
            redeal(s, me, rng)
            if not may:
                continue
            at = rng.randrange(len(s.hand[GUARDS]) or 1)
            while s.hand[GUARDS] and s.clone().roll(len(s.hand[GUARDS])) != at:
                s.rng = rng.getrandbits(64)
            if s.hand[GUARDS] and s.hidden_from(THIEVES, s.hand[GUARDS][at]):
                _swap(s, s.hand[GUARDS][at], may[n % len(may)])
            for p in s.laid():
                if s.hidden_from(THIEVES, s.cells[p].card):
                    _swap(s, s.cells[p].card, may[(n + p) % len(may)])
        return deals

    def unseen(self, game: Any, seat: str, foe: str) -> dict[str, Any]:
        """The other side's cards ``seat`` has not seen, those in the cells and before them too."""
        s, me = game.site, SEATS.index(seat)
        hidden = lambda zone: [s.cards[c].name for c in zone if c >= 0 and s.cards[c].side != me and s.hidden_from(me, c)]  # noqa: E731
        held = hidden(s.hand[1 - me])
        laid = hidden([c for cell in s.cells for c in (cell.card, *cell.doors)])
        return {"cards": sorted(held + hidden(s.deck[1 - me]) + laid), "held": len(held)}

    def odds(self, game: Any, seat: str) -> str:
        """How likely each laid card is a monster to somebody who sees what the thieves see; the guards read how their lies look."""
        s = game.site
        said = [f"cell {p} {100 * chance:.0f}%" for p, chance in read_now(game).items() if s.cells[p].card not in s.seen]
        if SEATS.index(seat) == GUARDS:
            return f"What the thieves can see says, of a monster: {', '.join(said)}." if said else ""
        if s.hand[GUARDS] and not s.watch[THIEVES]:
            said.append(f"a card from their hand in the office {100 * quick.pool(s)[0]:.0f}%")
        return f"Chance that it is a monster, by what you can see: {', '.join(said)}. The rest are lies." if said else ""

    # ---------------------------------------------------------------- what a seat sees
    def board(self, game: Any, seat: str) -> dict[str, Any]:
        s, me = game.site, SEATS.index(seat)
        cards: dict[str, Any] = {}
        not_seen = unseen(s, me)

        def show(c: int, face_up: bool = False, **now: Any) -> str:
            """One card, by the id this seat knows it by, with its numbers as they are."""
            key = f"k{c}" if face_up else card_id(s, c, me)
            if not key.startswith("k"):
                cards[key] = {"hidden": True, "side": SEATS[s.cards[c].side], **now}
                return key
            cards[key] = {**face(s, c, me), **now}
            return key

        def door(d: int, place: int, costs: dict[int, tuple[int, list[str]]]) -> str:
            shut = d in s.shut
            if not shut and card_id(s, d, me).startswith("door"):
                return show(d, shut=False)
            before = [x for x in s.cells[place].doors if x in s.shut]
            there = s
            if s.run is None and shut and before.index(d):  # Rook Team Helix is stronger at every closed door after the first of a break-in
                there = s.clone()
                there.run = C.Run(place, [])
                there.run.met = before.index(d) + 1
            ways = [there.toll(d, x, place) for x in s.breakers(d)]
            cost, by = costs.get(d) or (s.price(d, place), priced(s, d, place))
            return show(d, shut=shut, strength=s.strength(d, place), bite=s.bite(d, place), cost=cost, cost_by=by,
                        holds=s.holds(d), break_for=min(ways) if ways else None, **({"past": True} if me == THIEVES and d in passes(s, place) else {}))

        def cell(p: int) -> dict[str, Any]:
            at, costs = s.cells[p], closing(s, p)
            out: dict[str, Any] = {"place": f"cell/{p}", "corridor": f"door/{p}", "heat": at.heat,
                                   "doors": [door(d, p, costs) for d in at.doors], "card": None}
            if at.card >= 0:
                mine_or_known = card_id(s, at.card, me).startswith("k")
                real = s.cards[at.card].kind == MONSTER
                now: dict[str, Any] = {"laid": True, "nights": (s.turn - at.laid) // 2, "known": at.card in s.seen}
                if mine_or_known and real:
                    now.update(need=s.need(at.card, p), can_lock=s.can_lock(p), gets=[s.worth(at.card, who) for who in (GUARDS, THIEVES)], **carried(s, at.card, p))
                out["card"] = show(at.card, **now)
                out["changed"] = at.moved >= s.turn - 1 and at.moved >= 0
                out["lies"] = [] if mine_or_known and real else lies(s, at.heat, me, at.card if mine_or_known else -1)
                out["lie_burns"] = worst(out["lies"])
                out["lies_by"] = staked(s, at.heat, out["lies"]) if out["lies"] else []
            if at.card >= 0 or p == OFFICE:
                out["takes"] = takes(s, me, p, 0, out.get("lies", []), not_seen["monsters"])
                if me == THIEVES and s.run is None and (way := SCP._way(s, p)):
                    out["way"] = way
            return out

        def side(who: int) -> dict[str, Any]:
            own, hand = who == me, s.hand[who]
            known = [c for c in hand if card_id(s, c, me).startswith("k")]
            boss = next(c for c in s.table[who] if s.cards[c].kind == C.BOSS)
            return {"side": SEATS[who], "score": s.score[who], "target": C.TARGET[who], "money": s.money[who],
                    "actions": s.acts if s.seat == who and s.over is None else 0, "actions_each": C.ACTIONS[who],
                    "actions_next": s.acts_due(who) if s.seat != who and s.over is None else 0,
                    "boss": show(boss, used=boss in s.once), "hand": [show(c) for c in known], "hand_size": len(hand),
                    "hand_limit": s.hand_limit(who), "library": len(s.deck[who]), "graveyard": [show(c) for c in s.gone[who]],
                    "won": [show(c) for c in s.won[who]],
                    "table": [show(c, used=c in s.once) for c in s.table[who] if c != boss], "own": own}

        run = s.run
        return {"turn": min((s.turn + 1) // 2, C.MAX_TURNS // 2), "last_turn": C.MAX_TURNS // 2, "active": "you" if s.seat == me else "foe",
                "you": side(me), "foe": side(1 - me),
                "office": {**cell(OFFICE), "open_to_run": "office" not in s.once,
                           # 29: a card they had seen there turned its back, and a new player took that for its being gone: it may lie there yet, or was laid since. The bots go by the same.
                           **({"maybe": sorted(({"name": s.cards[c].name, "art": art(s.cards[c])} for c in (s.unplaced() if s.hand[GUARDS] else ())), key=lambda x: x["name"])} if me == THIEVES and s.over is None else {})},
                "cells": [cell(p) for p in range(1, len(s.cells))], "unseen": not_seen,
                "run": None if run is None else self._run(s, run, me, show, not_seen["monsters"]),
                **({"night": night(s)} if me == THIEVES and s.to_move() == (THIEVES, "main") else {}),
                **({"drops": len(s.hand[me]) - s.hand_limit(me)} if s.to_move() == (me, "drop") else {}),
                "question": self._question(s, me, show), "cards": cards}

    def at_end(self, game: Any, seat: str) -> dict[str, Any]:
        """The match is over and nothing is hidden any more: the doors, what lay behind the curtains, and both hands."""
        s = game.site.clone()
        s.seen.update(s.hand[GUARDS], *([x.card, *x.doors] for x in s.cells))
        s.watch = [True, True]
        out = self.board(type(game)(s), seat)
        for cell in (c for c in s.cells if c.card >= 0):  # 29: "The thieves have seen it" stood at the end over a card that nobody had looked at
            out["cards"][f"k{cell.card}"]["known"] = cell.card in game.site.seen
        return out

    @staticmethod
    def _run(s: Any, run: Any, me: int, show: Any, monsters: list[dict[str, Any]]) -> dict[str, Any]:
        """The break-in under way: which door they stand before, what each way past it takes, and the stake behind it."""
        at = run.path[run.at] if run.at < len(run.path) else None
        here = s.cells[run.place]
        found, opening = SCP._stake(s, me, monsters)
        out = {"place": f"cell/{run.place}", "office": run.place == OFFICE, "at": run.at, "met": run.met,
               "path": [card_id(s, d, me) for d in run.path if d in here.doors], "ahead": [card_id(s, d, me) for d in run.path[run.at + 1:] if d in here.doors],
               "purse": run.purse, "no_way_back": run.trapped,
               "dark": run.dark, "called": run.called, "door": None if at is None else card_id(s, at, me),
               "heat": run.heat if run.place == OFFICE else here.heat,
               "takes": opening, "back": SCP._back(s) if me == THIEVES else 0,
               "lies": found, "lie_burns": worst(found), "lies_by": staked(s, here.heat, found) if found and run.place != OFFICE else [],
               "closed": SCP._closed(s) if me == GUARDS and s.to_move() == (GUARDS, "close") else None,
               "on": None if at is None or at not in s.shut else SCP._on(s, me, at)}
        return out

    @staticmethod
    def _on(s: Any, me: int, door: int) -> Optional[dict[str, Any]]:
        """What opening the place can take once somebody has walked through this closed door, how much heat is there and how many cards they have left then: an alarm puts its heat
        there first, a shot burns some of them. The card may be opened in that very move (The Blindfold Theater), so no later board can say it."""
        kind = s.cards[door].door
        if kind not in (C.ALARM, C.SHOT):
            return None
        ahead = s.clone()
        run, n = ahead.run, ahead.bite(door, ahead.run.place)
        if kind == C.ALARM and run.place == OFFICE:
            run.heat += n
        elif kind == C.ALARM:
            ahead.heat(run.place, n)
        return {"takes": SCP._stake(ahead, me, unseen(ahead, me)["monsters"])[1], "heat": run.heat if run.place == OFFICE else ahead.cells[run.place].heat, "hand": max(0, len(s.hand[THIEVES]) - (n if kind == C.SHOT else 0))}

    @staticmethod
    def _back(s: Any) -> int:
        """What it brings the thieves to turn back where they stand. 29: The Quiet Motorcade paid 3 for it, and the button did not say so."""
        if ("back",) not in s.moves():
            return 0
        ahead = s.clone()
        ahead.do(("back",))
        return max(0, ahead.money[THIEVES] - s.money[THIEVES])

    @staticmethod
    def _way(s: Any, place: int) -> Optional[dict[str, list[int]]]:
        """What going in here and opening it can take, where the thieves have to walk through closed doors: nobody of the crew breaks them, or they have not the money. 29: "0-3" stood
        over a cell with 1 heat behind two alarms that nobody broke, and it was up to 5. None where they can break every door, or do not get in."""
        begun = s.clone()
        begun.break_in(place)
        doors, purse, walks = s.cells[place].doors, s.money[THIEVES] + (begun.run.purse if begun.run else 0), []  # The Getaway Tunnel pays for doors too
        for n, d in enumerate(d for d in doors if d in s.shut):
            if begun.run:
                begun.run.met = n + 1  # Rook Team Helix is stronger at every one after the first
            ways = [begun.toll(d, x, place) for x in begun.breakers(d)]
            if ways and min(ways) <= purse:
                purse -= min(ways)
            elif s.holds(d):
                return None
            else:
                walks.append(d)
        if not walks:
            return None
        ahead, shots = s.clone(), 0
        ahead.run = C.Run(place, doors[:])
        for d in walks:
            n = ahead.bite(d, place)
            if s.cards[d].door == C.SHOT:
                shots += n
            elif place == OFFICE:
                ahead.run.heat += n
            else:
                ahead.heat(place, n)
        opening = SCP._stake(ahead, THIEVES, unseen(ahead, THIEVES)["monsters"])[1]
        return {"burns": [shots + n for n in opening["burns"]], "money": opening["money"]}

    @staticmethod
    def _stake(s: Any, me: int, monsters: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], dict[str, list[int]]]:
        """The lies that may lie behind the break-in under way, and what opening the place can take."""
        run, here = s.run, s.cells[s.run.place]
        if run.place == OFFICE:
            found = [{"left": 1, "burns": run.heat, "money": 0}]
        else:
            seen = not s.hidden_from(me, here.card)
            found = [] if run.called or seen and s.cards[here.card].kind == MONSTER else lies(s, here.heat, me, here.card if seen else -1)
        return found, takes(s, me, run.place, run.heat, found, monsters)

    @staticmethod
    def _closed(s: Any) -> Optional[dict[str, Any]]:
        """What the door the guards are asked about costs the thieves once it is closed: who of the crew breaks it for the least, and for how
        much (2026-12-24: he stood hidden behind two others, and 1 was paid to close it to him for nothing). Worked out behind the
        closed door, for some are stronger there and closing it may set something off."""
        ahead = s.clone()
        ahead.do(("close",))
        run = ahead.run
        if run is None or run.at >= len(run.path):  # closing it has ended the break-in
            return None
        door = run.path[run.at]
        ways = [(ahead.toll(door, c, run.place), c) for c in ahead.breakers(door)]
        return {"by": f"k{min(ways)[1]}", "for": min(ways)[0]} if ways else {"by": None, "for": None}

    @staticmethod
    def _question(s: Any, me: int, show: Any) -> Optional[dict[str, Any]]:
        """What a card asks somebody, and the cards to choose among when the choice is yours."""
        if not s.asks:
            return None
        seat, kind, c, options = s.asks[-1]
        picks = []
        if seat == me and kind not in ("heat", "press"):  # those choose a cell, or between showing and paying (2026-12-24: two cards out of nowhere went with it)
            for x in options:
                x = x[0] if isinstance(x, tuple) else x
                if isinstance(x, int) and x >= 0:
                    picks.append(show(x, face_up=True))  # cards from a deck lie open before the one who chooses
        return {"who": "you" if seat == me else "foe", "kind": kind, "card": show(c), "cards": picks, "left": SCP._answers(s) if seat == me else None}

    @staticmethod
    def _answers(s: Any) -> int:
        """How many times this card asks from here on: the rules answer it until it asks no more."""
        ahead, asked, n = s.clone(), s.asks[-1][:3], 0
        while ahead.over is None and ahead.asks and ahead.asks[-1][:3] == asked:
            ahead.do(next(m for m in ahead.moves() if m != ("pick", ("stop", 0))))
            n += 1
        return n

    def tell(self, board: dict[str, Any]) -> str:
        return _Told(board).all()

    def changes(self, before: dict[str, Any], after: dict[str, Any]) -> list[str]:
        return changes(before, after)

    # ---------------------------------------------------------------- what happened inside a move
    def beats(self, before: Any, after: Any, action: Action, seat: str) -> list[dict[str, Any]]:
        """The rules' own account of the move, in order, with every card this seat may not know left out."""
        s, me = after.site, SEATS.index(seat)
        out = []
        for e in s.log or ():
            if e["what"] == "unasked" and me != GUARDS:  # what closing it costs would say which door it is
                continue
            e = dict(e)
            for key in ("card", "was", "by"):
                if isinstance(e.get(key), int):
                    e[key] = self._told(s, e, e[key], me)
            if "cards" in e:
                # They burned before everybody's eyes, and are hidden again: The Twelve-Minute God goes back to the hand, others were drawn once more.
                back = [c for c in e["cards"] if e["what"] == "burn" and s.hidden_from(me, c)]
                e["cards"] = [f"k{c}" for c in e["cards"]]
                if back:
                    returns = {x["card"] for x in s.log if x["what"] == "fetch"}
                    e["back"] = {f"k{c}": {**face(s, c, me), "returns": c in returns} for c in back}
            if "side" in e:
                e["side"] = "you" if e["side"] == me else "foe"
            if "winner" in e:
                e["winner"] = "you" if e["winner"] == me else "foe"
            if isinstance(e.get("place"), int):
                e["place"] = f"cell/{e['place']}"
            if e["what"] == "over":  # told here and not by ``board``: a preview draws a board of cards it only guessed
                e["behind"] = [{"place": f"cell/{p}", "heat": at.heat, "card": face(s, at.card, me)}
                               for p, at in enumerate(s.cells) if at.card >= 0]
            e.pop("target", None)
            out.append(e)
        return out

    @staticmethod
    def _told(s: Any, e: dict[str, Any], c: int, me: int) -> Optional[str]:
        """The id of a card in an account: public deeds name it, the rest only to the seat that may know it."""
        if c < 0:
            return None
        if e["what"] in PUBLIC or s.cards[c].side == me or not s.hidden_from(me, c):
            return f"k{c}"
        return None


class _Told:
    """A board in words. In a preview any part of it may be unsure, which reads "?"."""

    def __init__(self, board: dict[str, Any]):
        self.board, self.cards = board, board["cards"]
        self.guards = board["you"]["side"] == "guards"

    def name(self, c: Any) -> str:
        known = self.cards.get(c) if isinstance(c, str) else None
        if not isinstance(known, dict) or "name" not in known:
            return "a hidden card"
        return f"{value(known['name'])} [{c}]"

    def door(self, d: Any) -> str:
        known = self.cards.get(d) if isinstance(d, str) else None
        if not isinstance(known, dict) or "name" not in known:
            return "an open door you cannot read"
        now = f"{self.name(d)}, {value(known['door'])}, strength {value(known['strength'])}"
        if known.get("shut") is not True:
            return f"{now}, open" + (f", {value(known['cost'])} to close" if self.guards else "")
        now += ", CLOSED, " + ("nobody in the crew breaks it" if known.get("break_for") is None else f"{value(known['break_for'])} to break")
        if known.get("holds") is False:
            now += f", walking on {'burns' if known['door'] == 'shot' else 'heats'} {value(known['bite'])}"
        return now

    def cell(self, n: int, cell: Any) -> str:
        if _unsure(cell):
            return f"Cell {n}: ?"
        doors = cell["doors"] if isinstance(cell["doors"], list) else []
        said = "; doors from the outside in: " + "; ".join(map(self.door, doors)) if doors else "; no doors"
        c = cell["card"]
        if c is None:
            return f"Cell {n}: empty{said}"
        known = self.cards.get(c) if isinstance(c, str) else None
        now = f"Cell {n}: {self.name(c)}, heat {value(cell['heat'])}"
        if isinstance(known, dict):
            if known.get("kind") == MONSTER:
                now += f", a monster worth {value(known['worth'])}, needs {value(known['need'])} heat{_carries(known)}"
                now += ", can be locked up now" if known.get("can_lock") is True and self.guards else ""
            elif "name" in known:
                now += ", a lie"
            now += f", {value(known.get('nights', '?'))} of the guards' turns old"
            if known.get("known") is True:
                now += ", the thieves know it" if self.guards else ""
        if not (isinstance(known, dict) and known.get("kind") == MONSTER):
            now += f", takes {_taken(cell.get('lies'))}" + ("" if "a lie" in now else " if it is a lie")
        return now + said

    def side(self, who: str) -> str:
        p, mine = self.board[who], who == "you"
        names = lambda zone: ", ".join(map(self.name, p[zone])) if isinstance(p[zone], list) else "?"  # noqa: E731
        piled = lambda zone: ", ".join(f"{n} {name}" if n > 1 else name for name, n in Counter(  # noqa: E731
            self.name(c).split(" [")[0] for c in p[zone]).items()) if isinstance(p[zone], list) else "?"
        said = [f"{'You' if mine else 'They'} are the {p['side']}: {value(p['score'])} of {value(p['target'])} points, "
                f"{value(p['money'])} money, " + (f"{value(p['actions_next'])} actions next turn, " if p.get("actions_next") else
                                                 f"{value(p['actions'])} of {value(p['actions_each'])} actions left, ") +
                f"{value(p['hand_size'])} cards in hand (keeps {value(p['hand_limit'])}), {value(p['library'])} in the deck"]
        if p["hand"]:
            said.append(f"  {'your hand' if mine else 'known in their hand'}: {names('hand')}")
        said.append(f"  leader: {self.name(p['boss'])}" + (f"; on the table: {names('table')}" if p["table"] else ""))
        for zone, word in (("won", "monsters won"), ("graveyard", "thrown away")):
            if p[zone]:
                said.append(f"  {word}: {piled(zone)}")
        return "\n".join(said)

    def run(self, run: Any) -> str:
        if _unsure(run):
            return "A break-in is under way."
        where = "the office" if run["office"] is True else value(run["place"]).replace("/", " ")
        now = f"BREAK-IN into {where}: " + (f"they stand before {self.door(run['door'])}" if run["door"] else "they stand at the last door")
        now += f"; money only for this break-in {value(run['purse'])}" if run["purse"] else ""
        return now + ("; no turning back" if run["no_way_back"] is True else "") + f"; a lie would take {_taken(run['lies'])}"

    def all(self) -> str:
        b = self.board
        said = [f"Round {value(b['turn'])} of {value(b['last_turn'])}, {'your' if b['active'] == 'you' else 'their'} turn."]
        if b["run"]:
            said.append(self.run(b["run"]))
        if b["question"] and not _unsure(b["question"]):
            q = b["question"]
            said.append(f"{self.name(q['card'])} asks {'you' if q['who'] == 'you' else 'them'}" + (
                ": " + ", ".join(map(self.name, q["cards"])) if q["cards"] else ""))
        said += [self.side("you"), self.side("foe")]
        if not _unsure(b["office"]):
            doors = "; ".join(map(self.door, b["office"]["doors"])) if isinstance(b["office"]["doors"], list) else "?"
            said.append(f"Office: {doors}" + ("" if b["office"]["open_to_run"] is True else "; already broken into this turn"))
        cells = b["cells"] if isinstance(b["cells"], list) else []
        return "\n".join(said + [self.cell(n, cell) for n, cell in enumerate(cells, 1)] + self.unseen(b["unseen"]))

    def unseen(self, left: Any) -> list[str]:
        if _unsure(left) or not isinstance(left["monsters"], list):
            return []
        what = ", ".join(f"{value(m['left'])} {value(m['name'])} (needs {value(m['need'])}, worth {value(m['worth'])}{_carries(m)})"
                         for m in left["monsters"] if not _unsure(m))
        return [f"Of the guards' cards in the deck, the hand and the cells, the thieves have not seen {value(left['cards'])}. "
                f"The monsters among those: {what or 'none'}."]


def changes(before: dict[str, Any], after: dict[str, Any]) -> list[str]:
    """What is different between two boards of one side, a line each for the purses and points, the cells, and the cards that
    went somewhere. What a deal has guessed is left out."""
    was, now, said = _Told(before), _Told(after), []
    for key, who in (("you", "you"), ("foe", "they")):
        a, b = before[key], after[key]
        found = [f"{word} {a[k]} -> {value(b[k])}" for k, word in (("score", "points"), ("money", "money"), ("hand_size", "cards in hand"))
                 if a[k] != b[k] and not _unsure(b[k])]
        for zone, word in (("won", "win"), ("graveyard", "throw away"), ("table", "have on the table")) + ((("hand", "draw"),) if key == "you" else ()):
            old, new = (Counter(told.name(c).split(" [")[0] for c in side[zone] if isinstance(c, str)) if isinstance(side[zone], list) else None
                        for told, side in ((was, a), (now, b)))
            if old is not None and new is not None and (more := new - old):
                found.append(f"{word} {', '.join(more.elements())}")
        if found:
            said.append(f"{who}: {', '.join(found)}")
    places = [("the office", before["office"], after["office"])]
    if isinstance(after["cells"], list):
        places += [(f"cell {n}", a, b) for n, (a, b) in enumerate(zip(before["cells"], after["cells"]), 1)]
    for name, a, b in places:
        if not _unsure(b) and (found := _in_a_cell(was, now, a, b)):
            said.append(f"{name}: {', '.join(found)}")
    return said


def _in_a_cell(was: "_Told", now: "_Told", a: dict[str, Any], b: dict[str, Any]) -> list[str]:
    """What changed in one cell and before it."""
    found = []
    if _unsure(b["card"]):
        return found
    if a["card"] != b["card"] or a["card"] and was.cards.get(a["card"], {}).get("known") != now.cards.get(b["card"], {}).get("known"):
        if b["card"] is None:
            found.append(f"{was.name(a['card'])} is gone")
        elif a["card"] is None:
            found.append(f"{now.name(b['card'])} is laid")
        else:
            found.append(f"{now.name(b['card'])}" + (" lies there now" if now.guards and a["card"] != b["card"] else " lies there: the thieves have seen it"))
    if a["heat"] != b["heat"] and b["card"] is not None and not _unsure(b["heat"]):
        found.append(f"heat {a['heat']} -> {b['heat']}")
    if isinstance(b["doors"], list) and all(isinstance(d, str) for d in b["doors"]):
        shut = lambda told, d: told.cards.get(d, {}).get("shut") is True  # noqa: E731
        if len(b["doors"]) != len(a["doors"]):
            found.append(f"{len(b['doors'])} doors instead of {len(a['doors'])}")
        closed = [now.name(d) for d in b["doors"] if shut(now, d) and not shut(was, d)]
        found += [f"{name} is closed" for name in closed]
    return found


def _taken(found: Any) -> str:
    """What the lies in ``found`` take, "1 card", or "1 to 3 cards (The Answer Box 3)" where they are not alike."""
    if not isinstance(found, list) or any(_unsure(x) or _unsure(x["burns"]) or _unsure(x["money"]) for x in found):
        return "?"
    if not found:
        return "nothing"
    cards, money = (sorted({x[k] for x in found}) for k in ("burns", "money"))
    span = lambda n, one, more: f"{n[0]} to {n[-1]} {more}" if len(n) > 1 else f"{n[0]} {one if n[0] == 1 else more}"  # noqa: E731
    said = span(cards, "card", "cards") + (f" and {span(money, 'money', 'money')}" if money[-1] else "")
    return said if len(cards) < 2 else f"{said} ({', '.join(f'{x.get("name", "any other card")} {x["burns"]}' for x in found)})"


def _carries(monster: dict[str, Any]) -> str:
    """What a monster takes from the thieves as they carry it out."""
    cards, money = monster.get("burns", 0), monster.get("money", 0)
    lost = [f"{value(n)} {word}" for n, word in ((cards, "card" if cards == 1 else "cards"), (money, "money")) if _unsure(n) or n]
    return f", stealing it takes {' and '.join(lost)}" if lost else ""


def _unsure(part: Any) -> bool:
    return isinstance(part, dict) and part.get("unsure") is True


PUBLIC = {"play", "use", "close", "break", "take", "open", "lie", "steal", "lock", "wreck", "lost", "drop", "burn", "stays", "rescue"}
GAME = SCP()
