"""Whether a side can win in this turn whatever the other side holds: a search over the orders of everything it may do, the
most promising first.

It sees what a seat sees. A card still to be drawn is a blank. A face-down card of the other side, or a card of its hand,
answers with anything its public deck may still hold, each time with whatever hurts most; so a line counts only when no
card there could be stops it. ``winning`` looks at the turn of the side to move. ``losing`` asks the same of the other
side's next turn with the cards that lie open, and the defender's own answers known.
"""
from __future__ import annotations

import random
from heapq import heappop, heappush
from typing import Any, Optional

from src.ai.yugioh import sense
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import ATK, CARDS, DEF, MONSTER, PASS, SET, SPELL, TRAP, Duel, Mon, Move

# What stands for a card nobody knows: one that can do nothing where it is.
DRAWN = "Waboku"  # in a hand
DOWN = "Pot of Greed"  # face-down among the spells and traps: it answers nothing
BODY = "Black Luster Soldier - Envoy of the Beginning"  # a face-down monster: never raised, no DARK one

Line = tuple[Move, ...]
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


def winning(d: Duel, nodes: int) -> Optional[Line]:
    """A line of the side to move that surely wins this turn, up to the first answer or hidden card on which it depends how
    it goes on. ``nodes`` moves are tried. None: there is none, or it was not found."""
    me = d.ask.seat
    world, hidden, pool = veiled(d, me)
    search = Search(me, me, d.turn, nodes, hidden, pool)
    return search.line(world) if reach(world, me, hidden) >= world.lp[1 - me] else None


def handed_over(world: Duel) -> Optional[Duel]:
    """The other side's first decision when the side to move ends its turn here and nothing hidden answers. None: it is
    over by then, and won."""
    n, rng = world.copy(), random.Random(1)
    n.plain = True
    Y.take(n, ("end", "", ()))
    while n.over is None and not (n.turn > world.turn and n.ask.kind == "main"):
        Y.take(n, sense.quick(n, rng))
    return n if n.over is None or n.over[0] == n.active else None


def losing(n: Duel, hidden: frozenset, nodes: int) -> bool:
    """Whether the side to move, at the first decision of its turn, wins in that turn with what lies open, whatever the
    other side answers. ``n`` comes from ``handed_over``. A search that runs out finds nothing."""
    if n.over is not None:
        return True
    foe = n.ask.seat
    if reach(n, foe, hidden) < n.lp[1 - foe]:
        return False
    return Search(foe, 1 - foe, n.turn, nodes, hidden, []).line(n) is not None


def saving(d: Duel, tries: int, nodes: int) -> Optional[Line]:
    """Moves after which the side to move can end its turn without having lost to what lies open, the shortest way that is
    found among ``tries`` positions. None when there is none."""
    me = d.ask.seat
    world, hidden, pool = veiled(d, me)
    search = Search(me, me, d.turn, 1 << 30, hidden, pool)
    world.plain = True
    rng = random.Random(1)
    waiting: list[tuple[float, int, Duel, Line, Optional[Duel]]] = []
    met, n = {key(world)}, 0

    def put(here: Duel, line: Line) -> None:
        nonlocal n
        n += 1
        after = handed_over(here) if here.ask.kind == "main" else None
        danger = 0.0
        if after is not None:
            danger = 5.0 if after.over is not None else max(0, reach(after, 1 - me, hidden) - after.lp[me]) / 1000
        heappush(waiting, (danger + 0.5 * len(line), n, here, line, after))

    put(world, ())
    while waiting and tries > 0:
        _, _, here, line, after = heappop(waiting)
        tries -= 1
        if here.ask.kind == "main" and (after is None or not losing(after, hidden, nodes)):
            return line
        for m in Y.moves(here):
            if m[0] in ("end", "guess") or m[1] in search.hidden or len(search.bared(here, m)) > 1:
                continue
            to = search.made(here, m)[0]
            while to.over is None and to.turn == d.turn and to.ask.seat != me:
                Y.take(to, sense.quick(to, rng))
            if to.over is not None and to.over[0] == me:
                return (*line, m)
            if to.over is None and to.turn == d.turn:
                k = key(to)
                if k not in met:
                    met.add(k)
                    put(to, (*line, m))
    return None


class Search:
    def __init__(self, me: int, eyes: int, turn: int, nodes: int, hidden: frozenset, pool: list[str]):
        self.me, self.eyes, self.turn, self.nodes, self.hidden = me, eyes, turn, nodes, hidden
        names = sorted(set(pool)) if me == eyes else []
        self.traps = [n for n in names if CARDS[n].answers and CARDS[n].kind != MONSTER]
        self.hands = [n for n in names if CARDS[n].from_hand]
        # the first turn of a monster is seen: one of level 5 cannot lie there without a tribute
        self.faces = [n for n in names if CARDS[n].kind == MONSTER and "no_normal" not in CARDS[n].tags and CARDS[n].level < 5]
        self.won: set = set()
        self.lost: set = set()
        self.cut = False

    def line(self, st: Duel) -> Optional[Line]:
        """How ``me`` wins from here, where it is to move."""
        waiting: list[tuple[float, int, Duel, Line]] = [(0.0, 0, st, ())]
        met, n = {key(st)}, 0
        while waiting:
            _, _, here, line = heappop(waiting)
            for m in self.able(here):
                if self.nodes <= 0:
                    self.cut = True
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

    def beats_all(self, outs: list[Duel]) -> bool:
        """Whether it wins from every one of these. The hardest is tried first."""
        foe = 1 - self.me
        outs.sort(key=lambda o: reach(o, self.me, self.hidden) - o.lp[foe])
        for o in outs:
            k = key(o)
            if k in self.won:
                continue
            if k in self.lost:
                return False
            whole, was = self.nodes, self.cut
            self.nodes, self.cut = max(whole // 3, min(whole, 60)), False
            mine = self.nodes
            found = self.line(o)
            self.nodes = whole - (mine - self.nodes)
            if found is None:
                if not self.cut:
                    self.lost.add(k)
                self.cut = was or self.cut
                return False
            self.cut = was
            self.won.add(k)
        return True

    def after(self, here: Duel, m: Move) -> Optional[list[Duel]]:
        """Where a move can lead, each time until ``me`` has something to decide; without those in which it has won. None
        when it does not win in one of them."""
        outs: list[Duel] = []
        met = set()
        for bare in self.bared(here, m):
            for n in self.made(bare, m):
                got = self.settled(n)
                if got is None:
                    return None
                for o in got:
                    k = key(o)
                    if k not in met:
                        met.add(k)
                        outs.append(o)
        return outs

    def settled(self, d: Duel) -> Optional[list[Duel]]:
        on, out = [d], []
        foe = 1 - self.me
        while on:
            here = on.pop()
            if here.over is not None:
                if here.over[0] != self.me:
                    return None
                continue
            if here.turn != self.turn or reach(here, self.me, self.hidden) < here.lp[foe]:
                return None
            ask = here.ask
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
        """Everything the other side may do about it."""
        ask = d.ask
        out: list[Duel] = []
        for m in ask.moves if ask.moves is not None else Y.moves(d):
            out += self.made(d, m)
        if ask.kind != "respond" or self.me != self.eyes:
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
        return [named(d, aimed, one) for one in self.faces if Y.unseen(d, foe, one) > 0]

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
            if verb == "end" and not any([x is not None and x.pos != SET and x.card.name == "Solar Flare Dragon" for x in d.field[me]]):
                continue
            if verb == "guess" and not self.certain(d, cid, picks[0]):
                continue
            like = (verb, alike(d, me, cid), tuple([alike(d, me, p) for p in picks]))
            if like not in met:
                met.add(like)
                (blows if verb == "attack" else rest).append(m)
        return blows + rest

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


STEALS = ("Snatch Steal", "Brain Control", "Enemy Controller")
RAISES = ("Monster Reborn", "Premature Burial", "Call of the Haunted")
HEIRS = {"Mystic Tomato": "Mystic Tomato", "Masked Dragon": "Masked Dragon", "Warrior Lady of the Wasteland": "Warrior Lady of the Wasteland"}
ENVOY, STONE, BLUE = "Black Luster Soldier - Envoy of the Beginning", "The White Stone of Legend", "Blue-Eyes White Dragon"


def reach(d: Duel, me: int, hidden: frozenset) -> int:
    """More than ``me`` can take from the other side's life in what is left of this turn: every blow lands, and every card
    does its best. Below their life there is nothing to look for."""
    if d.over is not None:
        return 0
    foe, turn = 1 - me, d.turn
    hand = [d.name[c] for c in d.hand[me]]
    ready = [n for n in hand if CARDS[n].kind != TRAP]
    for b in d.back[me]:
        if b is not None and not b.up and b.id not in hidden and (b.born < turn or b.card.kind == SPELL and b.card.sub != "quick"):
            ready.append(b.card.name)
    deck = [d.name[c] for c in d.deck[me]]
    fights = turn > 1 and d.phase != "after" and not d.flag("no_battle", me)
    theirs, walls = 0, 0
    top = 0  # the strongest monster that may be raised
    for m in d.field[foe]:
        if m is not None:
            walls += 1
            if m.id not in hidden:
                theirs = max(theirs, Y.attack_of(d, m), m.card.atk)
    top = theirs
    for grave in d.grave:
        for c in grave:
            card = CARDS[d.name[c]]
            if card.kind == MONSTER and card.atk > top and "no_special" not in card.tags:
                top = card.atk
    for n in hand:
        if CARDS[n].kind == MONSTER and "no_special" not in CARDS[n].tags:
            top = max(top, CARDS[n].atk)
    fire, blows, bodies = 0, 0, 0
    mine: list[str] = []
    boost = 0
    if not d.summoned and "Command Knight" in deck + hand:
        boost += 400
    boost += 1000 * ready.count("The A. Forces")
    boost += 200 * sum([b is not None and b.up and b.card.name == "The A. Forces" for b in d.back[me]]) * 2
    for m in d.field[me]:
        if m is None:
            continue
        bodies += 1
        if m.id in hidden:
            continue
        card = m.card
        mine.append(card.name)
        top = max(top, card.atk)
        fresh = m.moved < turn and m.tired < turn
        if m.pos == SET and fresh and card.name == "Magician of Faith":
            ready += [d.name[c] for c in d.grave[me] if d.card(c).kind == SPELL]
        if card.name == "Stealth Bird" and m.pos == SET and fresh:
            fire += 1000
        elif card.name == "Des Koala" and m.pos == SET and fresh:
            fire += 400 * len(d.hand[foe])
        times = 2 if "twice" in card.tags or "again" in card.tags else 1
        times = times - m.hits if m.pos == ATK else times if fresh else 0
        if times <= 0 or d.flags.get(("held", m.id), -1) >= turn:
            continue
        a = card.atk if m.pos == SET else Y.attack_of(d, m)
        if card.name == "Thousand-Eyes Restrict" or "turns_pain" in card.tags:
            a = max(a, theirs)
        blows += times * (a + (boost if card.race == "Warrior" else 0))
    if STONE in hand + mine and BLUE in deck:
        hand = hand + [BLUE]
        top = max(top, 3000)
    may_summon = not d.summoned and not d.flag("no_summon", me)
    small: list[int] = []
    for n in hand + ([x for x in deck if CARDS[x].race == "Warrior" and CARDS[x].level <= 4] if "Reinforcement of the Army" in ready or "Elemental HERO Stratos" in hand + mine else []):
        card = CARDS[n]
        if card.kind == MONSTER and "no_normal" not in card.tags and (card.level < 7 or bodies):
            small.append(card.atk + (boost if card.race == "Warrior" else 0))
    if "Sangan" in mine:
        small.append(1500)
    small.sort(reverse=True)
    if may_summon:
        blows += sum(small[:2 if "Marauding Captain" in hand + deck else 1])
        if "Caius the Shadow Monarch" in hand:
            fire += 1000
        if "Thestalos the Firestorm Monarch" in hand:
            fire += 900
    came = 0
    for n in ready:
        if n in STEALS:
            blows += theirs
            came += 1
        elif n in RAISES:
            blows += top
            came += 1
        elif n == "Metamorphosis":
            blows += max(theirs, 2000)
        elif n == "Ancient Rules" and BLUE in hand:
            blows += 3000
            came += 1
        elif n == "Dragon's Mirror":
            blows += 5000
        elif n == "Cyber Dragon":
            blows += 2100
            came += 1
        elif n == ENVOY:
            blows += 6000
            came += 1
        elif n == "Chaos Sorcerer":
            blows += 2300
            came += 1
        elif n == "Scapegoat":
            came += 4
        elif n == "Ring of Destruction":
            fire += top
        elif n == "Poison of the Old Man":
            fire += 800
        elif n == "Chain Strike":
            fire += 1600
        elif n == "Stamping Destruction":
            fire += 500
        elif n == "Just Desserts":
            fire += 500 * (walls + 3 * ready.count("Ojama Trio"))
        elif n == "Secret Barrel":
            fire += 200 * (len(d.hand[foe]) + walls + sum([b is not None for b in d.back[foe]]) + 3 * ready.count("Ojama Trio"))
        elif n == "Ceasefire":
            fire += 500 * (walls + bodies + 1)
    owned = mine + (hand if may_summon or "Marauding Captain" in mine else [])
    if "Kaibaman" in owned and BLUE in hand:
        blows += 3000
    for n in HEIRS:
        if n in owned:
            blows += 1500 * (1 + deck.count(n))
    if "Giant Germ" in owned:
        fire += 500 * (mine.count("Giant Germ") + 1 + deck.count("Giant Germ"))
        blows += 1000 * deck.count("Giant Germ")
    fire += 500 * (mine.count("Solar Flare Dragon") + (1 if "Solar Flare Dragon" in owned else 0))
    if "Cannon Soldier" in owned or any([n in RAISES for n in ready]) and any(["Cannon Soldier" in [d.name[c] for c in g] for g in d.grave]):
        fire += 500 * (bodies + came + 1)
    for b in d.back[me]:
        if b is not None and b.up and b.card.name == "Wave-Motion Cannon":
            fire += 1000 * b.mark
    return fire + (blows if fights else 0)
