"""Whether a side can win in this turn whatever the other side holds: a search over the orders of everything it may do, the
most promising first.

It sees what a seat sees. A card still to be drawn is a blank. A face-down card of the other side, or a card of its hand,
answers with anything its public deck may still hold, each time with whatever hurts most; so a line counts only when no
card there could be stops it. ``winning`` looks at the turn of the side to move. ``escape`` and ``leaves_out`` ask the same
of the other side's next turn, with the cards that lie open and the defender's own answers known.

One attack into five face-down cards can lead to a hundred thousand positions, so every loop here asks ``Search.spent``.
What is not proven when the moves or the table's seconds run out counts as not proven, never as won.
"""
from __future__ import annotations

import random
from heapq import heappop, heappush
from typing import Any, Callable, Optional

from src.ai.yugioh import sense
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import ATK, CARDS, MONSTER, SET, SPELL, TRAP, Duel, Move

# What stands for a card nobody knows: one that can do nothing where it is.
DRAWN = "Seven Tools of the Bandit"  # in a hand
DOWN = "Pot of Greed"  # face-down among the spells and traps: it answers nothing
BODY = "Black Luster Soldier - Envoy of the Beginning"  # a face-down monster: never raised, no DARK one

Line = tuple[Move, ...]
Late = Optional[Callable[[], bool]]  # whether the table's seconds are up; None: nobody waits
SEEDS = (3, 7, 11, 19, 23, 31)  # what is thrown at random must do with each of them


def veiled(d: Duel, eyes: int) -> tuple[Duel, frozenset, list[str]]:
    """``d`` as ``eyes`` sees it, the ids of the cards it does not know, and what those may be."""
    n = d.copy()
    n.plain, n.silent, n.seed = False, frozenset((eyes,)), 1
    name, owner = dict(d.name), dict(d.owner)
    foe = 1 - eyes
    hidden: list[str] = []
    pool: list[str] = []
    for c in n.hand[foe]:
        if c not in d.known:
            hidden.append(c)
            pool.append(name[c])
            name[c] = DRAWN
    for b in n.back[foe]:
        if b is not None and not b.up and b.id not in d.known:
            hidden.append(b.id)
            pool.append(name[b.id])
            name[b.id], b.card = DOWN, CARDS[DOWN]
    for m in n.field[foe]:
        if m is not None and m.pos == SET and m.owner == foe and m.id not in d.known:
            hidden.append(m.id)
            pool.append(name[m.id])
            name[m.id], m.card = BODY, CARDS[BODY]
    pool = sorted(pool + [name[c] for c in n.deck[foe]])
    for seat in (0, 1):
        rest = sorted(n.deck[seat])
        if seat == foe:
            rest = [f"~{i}" for i in range(len(pool))]
            for c, one in zip(rest, pool):
                name[c], owner[c] = one, foe
        blanks = [f"?{seat}{i}" for i in range(min(9, len(n.deck[seat])))]
        for c in blanks:
            name[c], owner[c] = DRAWN, seat
        n.deck[seat] = rest + blanks if blanks else []
    n.name, n.owner = name, owner
    return n, frozenset(hidden), pool


def winning(d: Duel, nodes: int, late: Late = None) -> tuple[Optional[Line], int]:
    """A line of the side to move that surely wins this turn, up to the first answer or hidden card on which it depends how
    it goes on; None when there is none, or it was not found in ``nodes`` moves. And how many moves were tried."""
    me = d.ask.seat
    world, hidden, pool = veiled(d, me)
    if d.ask.kind == "main" and reach(world, me, hidden) < world.lp[1 - me]:
        return None, 0
    search = Search(me, me, d.turn, nodes, hidden, pool, late=late)
    world.plain = not search.traps_lie(world)
    return search.line(world), nodes - search.nodes


def handed_over(world: Duel) -> Optional[Duel]:
    """The other side's first decision when the side to move ends its turn here and nothing hidden answers. None: it is
    over by then, and won."""
    n, rng = world.copy(), random.Random(1)
    n.plain = True
    Y.take(n, ("end", "", ()))
    while n.over is None and not (n.turn > world.turn and n.ask.kind == "main"):
        Y.take(n, sense.quick(n, rng))
    return n if n.over is None or n.over[0] == n.active else None


def escape(d: Duel, nodes: int, late: Late = None) -> Optional[Line]:
    """Moves after which the side to move can end its turn without having lost to what lies open, as long as nothing hidden
    answers. ``nodes`` moves are tried, theirs too. None: there are none, or they were not found."""
    me = d.ask.seat
    world, hidden, pool = veiled(d, me)
    world.plain = True
    return Search(me, me, d.turn, nodes, hidden, pool, late=late).way_out(world)


def leaves_out(d: Duel, m: Move, nodes: int, late: Late = None) -> bool:
    """Whether such a way is found after this move, or a win when nothing hidden answers."""
    me = d.ask.seat
    world, hidden, pool = veiled(d, me)
    world.plain = True
    search = Search(me, me, d.turn, nodes, hidden, pool, late=late)
    if m[0] == "end":
        return not search.lost(world)
    after = search.unanswered(world, m)
    if after is None:
        return False
    if after.over is not None or after.ask.kind == "main" and not search.lost(after):
        return True
    race = Search(me, me, d.turn, nodes, hidden, pool, quiet=True, late=late)
    return race.line(after) is not None or search.way_out(after) is not None


class Search:
    def __init__(self, me: int, eyes: int, turn: int, nodes: int, hidden: frozenset, pool: list[str], quiet: bool = False,
                 late: Late = None):
        self.quiet = quiet  # nothing hidden answers, and a face-down monster is what it is most likely to be
        self.me, self.eyes, self.turn, self.nodes, self.hidden = me, eyes, turn, nodes, hidden
        self.late = late
        self.tried = 0  # moves made, all in all
        names = sorted(set(pool)) if me == eyes else []
        self.traps = [n for n in names if CARDS[n].answers and CARDS[n].kind != MONSTER]
        self.hands = [n for n in names if CARDS[n].from_hand]
        # one of level 5 does not lie there without a tribute, which is seen; the likeliest comes first
        self.faces = sorted([n for n in names if CARDS[n].kind == MONSTER and "no_normal" not in CARDS[n].tags and CARDS[n].level < 5],
                            key=lambda n: (-pool.count(n), n))
        self.wins: set = set()  # positions looked through
        self.fails: set = set()
        self.cut = False

    def spent(self) -> bool:
        """Whether the moves it may try, or the seconds, are used up."""
        if self.nodes > 0 and self.late is not None and self.late():
            self.nodes = 0
        if self.nodes > 0:
            return False
        self.cut = True
        return True

    def line(self, st: Duel) -> Optional[Line]:
        """How ``me`` wins from here, where it is to move."""
        waiting: list[tuple[float, int, Duel, Line]] = [(0.0, 0, st, ())]
        met, n = {key(st)}, 0
        while waiting:
            _, _, here, line = heappop(waiting)
            for m in self.able(here):
                if self.spent():
                    return None
                outs = self.after(here, m)
                if outs is None:
                    continue
                if not outs:
                    return (*line, m)
                if len(outs) == 1:
                    k = key(outs[0])
                    if k not in met:
                        met.add(k)
                        n += 1
                        heappush(waiting, (far(outs[0], self.me) + 0.3 * len(line), n, outs[0], (*line, m)))
                elif self.beats_all(outs):
                    return (*line, m)
        return None

    def way_out(self, st: Duel) -> Optional[Line]:
        waiting: list[tuple[float, int, Duel, Line]] = [(0.0, 0, st, ())]
        met, n = {key(st)}, 0
        while waiting and not self.spent():
            _, _, here, line = heappop(waiting)
            if here.ask.kind == "main" and not self.lost(here):
                return line if self.nodes > 0 else None
            for m in Y.moves(here):
                if self.spent():
                    return None
                if m[0] in ("end", "guess") or m[1] in self.hidden or m[1][:1] == "?" or len(self.bared(here, m)) > 1:
                    continue
                after = self.unanswered(here, m)
                if after is None:
                    continue
                if after.over is not None:
                    return (*line, m)
                k = key(after)
                if k not in met:
                    met.add(k)
                    n += 1
                    heappush(waiting, (self.danger(after) + 0.5 * len(line), n, after, (*line, m)))
        return None

    def unanswered(self, here: Duel, m: Move) -> Optional[Duel]:
        """Where the move leads when nothing hidden answers it and what it bares is the likeliest; None when that is no
        longer this turn, and not won."""
        n = self.made(self.bared(here, m)[0], m)[0]
        while n.over is None and n.turn == self.turn and n.ask.seat != self.me:
            Y.take(n, sense.quick(n, random.Random(1)))
        won = n.over is not None and n.over[0] == self.me
        return n if won or n.over is None and n.turn == self.turn else None

    def danger(self, d: Duel) -> float:
        """What to look at last: much of theirs that strikes or burns, little of mine that stands in the way."""
        foe, n = 1 - self.me, 0.0
        for m in d.field[foe]:
            if m is not None and m.pos != SET:
                n += Y.attack_of(d, m) / 2000 + (0.5 if m.card.name == "Solar Flare Dragon" else 0.0)
        for b in d.back[foe]:
            if b is not None and b.up:
                n += 0.5 * b.mark
        for m in d.field[self.me]:
            if m is not None:
                n += 1.0 if m.card.name == "Lava Golem" else -0.5
        return n - d.lp[self.me] / 4000

    def lost(self, here: Duel) -> bool:
        """Whether the other side wins next turn with what lies open, whatever ``me`` answers, when ``me`` ends its turn
        here. A search that runs out finds nothing."""
        n = handed_over(here)
        self.nodes -= 3
        if n is None or n.over is not None:
            return n is not None
        foe = 1 - self.me
        if reach(n, foe, self.hidden) < n.lp[self.me]:
            return False
        theirs = Search(foe, self.me, n.turn, max(self.nodes, 1), self.hidden, [], late=self.late)
        found = theirs.line(n)
        self.nodes, self.tried = theirs.nodes, self.tried + theirs.tried
        return found is not None

    def traps_lie(self, d: Duel) -> bool:
        """Whether a card the other side holds, or has lying there since an earlier turn, may be one that answers."""
        foe = 1 - self.me
        held = [c for c in d.hand[foe] if c in self.hidden] if self.hands else []
        down = [b for b in d.backs(foe) if not b.up and b.born < d.turn and b.id in self.hidden] if self.traps else []
        return bool(held or down)

    def beats_all(self, outs: list[Duel]) -> bool:
        """Whether it wins from every one of these. The hardest is tried first."""
        foe = 1 - self.me
        outs.sort(key=lambda o: reach(o, self.me, self.hidden) - o.lp[foe])
        for o in outs:
            k = key(o)
            if k in self.wins:
                continue
            if k in self.fails:
                return False
            whole, was = self.nodes, self.cut
            self.nodes, self.cut = max(whole // 3, min(whole, 60)), False
            mine = self.nodes
            found = self.line(o)
            self.nodes = whole - (mine - self.nodes)
            if found is None:
                if not self.cut:
                    self.fails.add(k)
                self.cut = was or self.cut
                return False
            self.cut = was
            self.wins.add(k)
        return True

    def after(self, here: Duel, m: Move) -> Optional[list[Duel]]:
        """Where a move can lead, each time until ``me`` has something to decide; without those in which it has won. None
        when it does not win in one of them, or they are too many to look at."""
        outs: list[Duel] = []
        for bare in self.bared(here, m):
            for n in self.made(bare, m):
                got = self.settled(n)
                if got is None:
                    return None
                outs += got
        return outs if len(outs) < 2 else list({key(o): o for o in outs}.values())

    def settled(self, d: Duel) -> Optional[list[Duel]]:
        on, out = [d], []
        foe = 1 - self.me
        while on:
            if self.spent():
                return None
            here = on.pop()
            if here.over is not None:
                if here.over[0] != self.me:
                    return None
                continue
            ask = here.ask
            if here.turn != self.turn or ask.kind == "main" and reach(here, self.me, self.hidden) < here.lp[foe]:
                return None
            if ask.seat != self.me:
                on += self.theirs(here)
            elif ask.moves is not None and len(ask.moves) == 1:
                on += self.made(here, ask.moves[0])
            else:
                self.cover(here)
                out.append(here)
        return out

    def made(self, d: Duel, m: Move) -> list[Duel]:
        """The move made: once, or with some throws of the dice when they matter."""
        out: list[Duel] = []
        for seed in (d.seed, *SEEDS):
            self.nodes -= 1
            self.tried += 1
            n = d.copy()
            n.seed = seed
            Y.take(n, m, self.me)
            out.append(n)
            if n.seed == seed:
                break
            for s in (0, 1):  # the blanks stay on top of a shuffled deck
                n.deck[s].sort(key=lambda c: (c[0] == "?", c))
            thrown = n.shown
            n.seed = 1
            if not thrown:
                break
        return out

    def theirs(self, d: Duel) -> list[Duel]:
        """Everything the other side may do about it; not all of it once the moves have run out, and then ``settled`` gives up."""
        ask = d.ask
        out: list[Duel] = []
        for m in ask.moves if ask.moves is not None else Y.moves(d):
            if self.spent():
                return out
            out += self.made(d, m)
        if ask.kind != "respond" or self.me != self.eyes or self.quiet:
            return out
        seat = ask.seat
        met = set()
        for b in d.back[seat]:
            if b is None or b.up or b.born >= d.turn or b.id not in self.hidden:
                continue
            like = (any([l[1] != seat and l[4] and b.id in l[5] for l in d.chain]), tuple([s for s in b.seen if s[0] == Y.NOT]))
            if like in met:
                continue
            met.add(like)
            for name in self.traps:
                if Y.may_be(CARDS[name], b) and Y.fits(d, seat, b.id, CARDS[name]) and Y.unseen(d, seat, name) > 0:
                    out += self.answered(d, seat, b.id, name)
        held = next((c for c in d.hand[seat] if c in self.hidden), "")
        if held:
            for name in self.hands:
                if Y.fits(d, seat, held, CARDS[name]) and Y.unseen(d, seat, name) > 0:
                    out += self.answered(d, seat, held, name)
        return out

    def answered(self, d: Duel, seat: int, cid: str, name: str) -> list[Duel]:
        """``cid`` turns out to be ``name``, and is played."""
        n = named(d, [cid], name)
        out: list[Duel] = []
        for picks in Y.playable(n, seat, cid, CARDS[name]):
            if self.spent():
                return out
            out += self.made(n, ("answer", cid, picks))
        return out

    def bared(self, d: Duel, m: Move) -> list[Duel]:
        """``d``, once for each thing a face-down monster of theirs may be when the move depends on it."""
        verb, cid, picks = m
        if self.me != self.eyes or not self.hidden:
            return [d]
        foe = 1 - self.me
        downs = [x.id for x in d.field[foe] if x is not None and x.pos == SET and x.id in self.hidden]
        if not downs:
            return [d]
        name = d.name.get(cid, "")
        if verb == "play" and name in ("Swords of Revealing Light", "Ceasefire"):
            aimed = downs
        elif verb == "attack" or name in ("Thousand-Eyes Restrict", "Caius the Shadow Monarch"):
            aimed = [c for c in downs if c in picks]
        else:
            return [d]
        if not aimed:
            return [d]
        faces = [one for one in self.faces if Y.unseen(d, foe, one) > 0]
        return [named(d, aimed, one) for one in (faces[:1] if self.quiet else faces)] or [d]

    def cover(self, d: Duel) -> None:
        """A face-down monster that stayed down is as unknown as before."""
        if self.me != self.eyes:
            return
        for m in d.field[1 - self.me]:
            if m is not None and m.pos == SET and m.id in self.hidden and m.card.name != BODY:
                d.name = {**d.name, m.id: BODY}
                m.card = CARDS[BODY]

    def able(self, d: Duel) -> list[Move]:
        """Its moves that can matter this turn, the blows first, one of several that come to the same."""
        listed = d.ask.moves
        if listed is not None:
            return listed
        me = self.me
        blows: list[Move] = []
        rest: list[Move] = []
        met = set()
        for m in Y.moves(d):
            verb, cid, picks = m
            if cid in self.hidden and verb != "guess":
                continue
            if verb == "set" or verb == "turn" and d.mon(cid).pos == ATK:
                continue
            if verb == "end" and not self.burns_on(d):
                continue
            if verb == "guess" and not self.certain(d, cid, picks[0]):
                continue
            like = (verb, alike(d, me, cid), tuple([alike(d, me, p) for p in picks]))
            if like not in met:
                met.add(like)
                (blows if verb == "attack" else rest).append(m)
        return blows + rest

    def burns_on(self, d: Duel) -> bool:
        """Whether something hurts the other side between this turn and its next move."""
        return any([m is not None and m.pos != SET and m.card.name == name for seat, name in ((self.me, "Solar Flare Dragon"), (1 - self.me, "Lava Golem"))
                    for m in d.field[seat]])

    def certain(self, d: Duel, cid: str, what: str) -> bool:
        """Whether a guess at this card must be right."""
        if self.me != self.eyes:
            return False
        b, foe = d.spell(cid), 1 - self.me
        return all([Y.guessed_right(CARDS[n], what) for n in Y.could_hide(d, foe) if Y.may_be(CARDS[n], b)])


def named(d: Duel, cids: list[str], name: str) -> Duel:
    """``d`` with these face-down cards being ``name``."""
    n = d.copy()
    n.name = {**d.name, **{c: name for c in cids}}
    for row in n.field:
        for m in row:
            if m is not None and m.id in cids:
                m.card = CARDS[name]
    for backs in n.back:
        for b in backs:
            if b is not None and b.id in cids:
                b.card = CARDS[name]
    return n


def alike(d: Duel, seat: int, cid: str) -> Any:
    """What a card is as far as ``seat`` can tell: two with the same answer are one choice, like the four Sheep."""
    m = d.mon(cid)
    if m is None:
        return d.name[cid] if cid in d.hand[seat] else cid
    if any([b is not None and b.on == cid for row in d.back for b in row]):
        return cid
    side = d.side(cid)
    if m.pos == SET and side != seat and cid not in d.known:
        return side, m.born, m.seen
    return side, m.card.name, m.owner, m.pos, m.plus, m.temp, m.hits, m.moved == d.turn, m.used == d.turn, m.mark, m.home, m.tired, m.base


def key(d: Duel) -> tuple:
    """The same for two positions that differ in nothing that matters this turn."""
    names, turn, flags = d.name, d.turn, d.flags
    parts: list[Any] = [d.phase, d.summoned, d.lp[0], d.lp[1]]
    for seat in (0, 1):
        parts.append(tuple(sorted([names[c] for c in d.hand[seat]])))
        parts.append(tuple(sorted([names[c] for c in d.grave[seat]])))
        parts.append(len(d.deck[seat]))
        parts.append(tuple(sorted([(m.card.name, m.pos, m.owner, m.moved == turn, m.hits, m.plus, m.temp, m.used == turn, m.mark, m.home, m.tired,
                                    m.base or (-1, -1), flags.get(("held", m.id), 0) >= turn) for m in d.field[seat] if m is not None])))
        parts.append(tuple(sorted([(b.card.name, b.up, b.born == turn, b.mark, names.get(b.on, ""), len(b.seen)) for b in d.back[seat] if b is not None])))
    parts.append(tuple(sorted([(k[0], k[1]) for k, v in flags.items() if v == turn and isinstance(k[1], int)])))
    ask = d.ask
    if ask is not None and ask.moves is not None:
        parts += [ask.seat, ask.kind, tuple([(m[0], names.get(m[1], ""), tuple([names.get(p, p) for p in m[2]])) for m in ask.moves]),
                  tuple([(names[l[0]], l[1], l[4]) for l in d.chain]), None if d.attack is None else (*d.attack[2:], names[d.attack[0]], names.get(d.attack[1], ""))]
    return tuple(parts)


def far(d: Duel, me: int) -> float:
    """About how many moves are missing to the end."""
    foe = 1 - me
    ready = 0
    for m in d.field[me]:
        if m is not None and m.pos == ATK and m.hits == 0 and d.phase != "after":
            ready += Y.attack_of(d, m)
    walls = sum([m is not None for m in d.field[foe]])
    downs = sum([b is not None and not b.up for b in d.back[foe]])
    return 0.8 * walls + 0.4 * downs + max(0, d.lp[foe] - ready) / 800


ENVOY, STONE, BLUE = "Black Luster Soldier - Envoy of the Beginning", "The White Stone of Legend", "Blue-Eyes White Dragon"
STEALS = ("Snatch Steal", "Brain Control", "Enemy Controller")
RAISES = ("Monster Reborn", "Premature Burial", "Call of the Haunted")
HEIRS = ("Mystic Tomato", "Masked Dragon", "Warrior Lady of the Wasteland")  # another comes when it falls
STRIKES = {"Dragon's Mirror": 5000, "Cyber Dragon": 2100, ENVOY: 6000, "Chaos Sorcerer": 2300, "Ancient Rules": 3000, "Kaibaman": 3000}
BURNS = {"Poison of the Old Man": 800, "Chain Strike": 1600, "Stamping Destruction": 500, "Caius the Shadow Monarch": 1000,
         "Thestalos the Firestorm Monarch": 900}


def reach(d: Duel, me: int, hidden: frozenset) -> int:
    """More than ``me`` can take from the other side's life in what is left of this turn: every blow lands, and every card
    does its best. Below their life there is nothing to look for. It knows the cards of the served decks by name: what a new
    card adds to a turn's damage belongs here."""
    if d.over is not None:
        return 0
    foe, turn = 1 - me, d.turn
    hand, deck = [d.name[c] for c in d.hand[me]], [d.name[c] for c in d.deck[me]]
    ready = [n for n in hand if CARDS[n].kind != TRAP]  # what it can play this turn
    banners, charge = 0, 0
    for b in d.back[me]:
        if b is None or b.id in hidden:
            continue
        if b.up:
            banners += b.card.name == "The A. Forces"
            charge += b.mark if b.card.name == "Wave-Motion Cannon" else 0
        elif b.born < turn or b.card.kind == SPELL and b.card.sub != "quick":
            ready.append(b.card.name)
    mine = [m for m in d.field[me] if m is not None and m.id not in hidden]
    bodies = sum([m is not None for m in d.field[me]])
    names = [m.card.name for m in mine]
    fresh = [m for m in mine if m.pos != ATK and m.moved < turn and m.tired < turn]  # these may still stand up
    downs = [m.card.name for m in fresh if m.pos == SET]
    if "Magician of Faith" in downs:
        ready += [d.name[c] for c in d.grave[me] if d.card(c).kind == SPELL]
    may_summon = not d.summoned and not d.flag("no_summon", me)
    captain = may_summon and "Marauding Captain" in hand + deck
    calls = may_summon or "Marauding Captain" in names  # a monster of the hand may still come
    walls, theirs = 0, 0
    for m in d.field[foe]:
        if m is not None:
            walls += 1
            if m.id not in hidden:
                theirs = max(theirs, Y.attack_of(d, m), m.card.atk)
    if BLUE in deck and STONE in hand + names:
        hand = [*hand, BLUE]
    dead = [d.name[c] for grave in d.grave for c in grave]
    top = max([theirs, *[m.card.atk for m in mine], *[CARDS[n].atk for n in hand + dead if "no_special" not in CARDS[n].tags]])

    knight = 400 if not d.summoned and "Command Knight" in deck + hand else 0
    grows = knight + 1000 * ready.count("The A. Forces") + 400 * banners  # what a Warrior may still gain
    lent = grows + 1000 * banners + (400 if "Command Knight" in names else 0)  # and one that only stands up or comes now

    fire = 1000 * charge + 1000 * downs.count("Stealth Bird") + 400 * len(d.hand[foe]) * downs.count("Des Koala")
    fire += 1000 * sum([m is not None and m.pos != SET and m.card.name == "Lava Golem" for m in d.field[foe]])
    came, strikes = 0, 0  # monsters beside the one a turn, and the blows of what is played
    for n in ready:
        fire += BURNS.get(n, 0)
        if n != "Ancient Rules" and n != "Kaibaman" or BLUE in hand:
            strikes += STRIKES.get(n, 0)
        if n in STEALS or n in RAISES:
            strikes += lent + (theirs if n in STEALS else top)
        elif n == "Metamorphosis":
            strikes += max(theirs, 2000)
        elif n == "Ring of Destruction":
            fire += top
        elif n == "Just Desserts":
            fire += 500 * (walls + 3 * ready.count("Ojama Trio"))
        elif n == "Secret Barrel":
            fire += 200 * (len(d.hand[foe]) + walls + 3 * ready.count("Ojama Trio") + sum([b is not None for b in d.back[foe]]))
        elif n == "Ceasefire":
            fire += 500 * (walls + bodies + 1)
        came += 4 if n == "Scapegoat" else n in STEALS or n in RAISES or n in STRIKES
    if "Kaibaman" in names and BLUE in hand:
        strikes += 3000
    owned = names + (hand if calls else [])
    fire += 500 * (names.count("Solar Flare Dragon") + ("Solar Flare Dragon" in owned))
    if "Giant Germ" in owned:
        fire += 500 * (names.count("Giant Germ") + 1 + deck.count("Giant Germ"))
        strikes += 1000 * deck.count("Giant Germ")
    if "Cannon Soldier" in owned or "Cannon Soldier" in dead and any([n in RAISES for n in ready]):
        fire += 500 * (bodies + came + 1)
    if turn == 1 or d.phase == "after" or d.flag("no_battle", me):
        return fire

    for n in HEIRS:
        if n in owned:
            strikes += (1500 + lent) * (1 + deck.count(n))
    for m in mine:
        times = (2 if "twice" in m.card.tags or "again" in m.card.tags else 1) - m.hits if m.pos == ATK or m in fresh else 0
        if times > 0 and d.flags.get(("held", m.id), -1) < turn:
            blow = m.card.atk if m.pos == SET else Y.attack_of(d, m)
            if m.card.name == "Thousand-Eyes Restrict" or "turns_pain" in m.card.tags:
                blow = max(blow, theirs)
            strikes += times * (blow + (0 if m.card.race != "Warrior" else lent if m.pos == SET else grows))
    if calls:
        fetched = [n for n in deck if CARDS[n].race == "Warrior" and CARDS[n].level <= 4] \
            if "Reinforcement of the Army" in ready or "Elemental HERO Stratos" in hand + names else []
        come = [CARDS[n].atk + (lent if CARDS[n].race == "Warrior" else 0) for n in hand + fetched
                if CARDS[n].kind == MONSTER and "no_normal" not in CARDS[n].tags and (CARDS[n].level < 7 or bodies)]
        if "Sangan" in names:
            come.append(1500)
        come.sort(reverse=True)
        strikes += sum(come[:2 if captain else 1])
    return fire + strikes
