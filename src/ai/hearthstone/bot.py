"""The bots of Hearthstone, called Nine Fires: they look for whole turns, and Hard tries the best of them out.

``plans`` searches the seat's own turn in a world dealt from what the seat may see (``redeal``): a beam over the moves,
positions reached twice kept once, each judged by what ``judge`` has learned. A move that turns something up (a draw, a
roll) ends a line there: nobody plans with a card they have not drawn. ``carried_on`` plays a dealt world on with a quick
player on both sides for a few turns and asks the judge who stands better: far less left to luck than the end of a whole
match, and quicker. ``Bot`` spreads its tries over the plans, most on those that are close.

Hard looks for a sure win first (``win``), leaves out the plans after which the other side has one in sight, and tries the
rest out; Regular looks at few and takes the one that looks best as the turn ends.
"""
from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Any, Callable, Optional

from src.ai.hearthstone.judge import Judge, judge
from src.ai.hearthstone.win import Eyes, Search, Sight
from src.engine.hearthstone_core import CARDS, STEALTH, Game, Illegal, Minion, Move

END = Move("end")
OPEN = 0.12  # what mana still unspent after a surprise is worth, each, up to three
ENOUGH = 0.01  # a move has to better the position by this much
ALIKE = 2  # of the lines tried out, how many may use the same cards
MORE = 3  # so many times the plans tried out are looked through for those that do not lose at once
FEW = 3  # with fewer plans than this that do not lose at once, more are looked for
NEAR, FAR = 4, 10  # how much life may be left by what ``Search.far`` counts for a win to be looked for: in every turn played on; once
A_TRY = 75  # so many positions looked at for a win take as long as playing one world on


def _twin(m: Minion) -> tuple:
    return (m.key, m.atk, m.hp, m.kw, m.temp, m.sick, m.swings, m.frozen)


def moves(g: Game) -> list[Move]:
    """The legal moves without those that repeat another, and without hurting oneself or helping the enemy."""
    listed = g.legal()
    if g.ask is not None or g.phase != "main":
        if g.ask is not None and g.ask.cards and len(listed) > 3:
            seen, out = set(), []
            for mv in listed:
                c = next((c for c in g.ask.cards if c.id == mv.src), None)
                key = (c.key, c.less) if c is not None else None
                if key not in seen:
                    seen.add(key)
                    out.append(mv)
            return out
        return listed
    me = g.active
    s, foe = g.sides[me], g.sides[1 - me]
    sig: dict[int, Any] = {foe.hero_id: "foe", s.hero_id: "own"}
    mine = {s.hero_id}
    for m in foe.board:
        sig[m.id] = ("foe",) + _twin(m)
    for m in s.board:
        sig[m.id] = ("own",) + _twin(m)
        mine.add(m.id)
    card = {c.id: (c.key, c.less, c.atk, c.hp) for c in s.hand}
    key_of = {c.id: c.key for c in s.hand}
    seen, out = set(), []
    for mv in listed:
        kind = mv.kind
        if kind == "play" or kind == "burn":
            src: Any = card[mv.src]
            if mv.target:
                d = CARDS[key_of[mv.src]]
                aim = d.aim if kind == "play" else d.ember_aim
                if aim == "foe" and mv.target in mine or aim == "own" and mv.target in sig and mv.target not in mine:
                    continue
        elif kind == "attack":
            src = sig[mv.src]
        elif kind == "power":
            src = 0
            aim = CARDS[s.cls].aim
            if mv.target and (aim == "foe" and mv.target in mine or aim == "own" and mv.target not in mine):
                continue
        else:
            src = mv.src
        key = (kind, src, sig.get(mv.target, mv.target), mv.option)
        if key not in seen:
            seen.add(key)
            out.append(mv)
    return out


def digest(g: Game) -> tuple:
    """Equal for two positions of one turn that are the same but for the order of the moves that led there."""
    out = []
    for s in g.sides:
        out.append((s.life, s.armor, s.mana, s.power_used, s.tended, s.extra_burns, s.swings, s.hero_atk, *s.blade, s.dim,
                    s.dimmed, len(s.deck), s.played, s.melted, tuple([c.id for c in s.hand]), tuple(s.hearth),
                    tuple([(m.id, m.key, m.atk, m.hp, m.kw, m.temp, m.sick, m.swings, m.frozen) for m in s.board])))
    ask = g.ask
    out.append((g.active, ask and (ask.source, ask.note, ask.ids)))
    return tuple(out)


def toss(game: Game, me: int) -> list[int]:
    """The mulligan: keep cheap cards and one thing to burn, put back what is far away."""
    s = game.sides[me]
    keep_big = 1  # the first stones have to come from somewhere
    out = []
    for c in sorted(s.hand, key=lambda c: c.d.cost):
        d = c.d
        if d.is_trap or d.cost <= 3 or d.ember is not None and d.cost <= 4:
            continue
        if keep_big:
            keep_big -= 1
            continue
        out.append(c.id)
    return out


class _Line:
    __slots__ = ("game", "moves", "score")

    def __init__(self, game: Game, moves: tuple[Move, ...], score: float):
        self.game, self.moves, self.score = game, moves, score


def worth(g: Game, me: int, weigh: Judge, known: Optional[frozenset] = None) -> float:
    """The judge's word. A card that asks something is worth what its best answer makes of it: halfway through it has
    only cost something, and would never be played."""
    if g.ask is None or g.over or g.seat != me:
        return weigh.value(g, me, known)
    best = -1e9
    for mv in moves(g):
        after = g.clone()
        after.do(mv)
        best = max(best, worth(after, me, weigh, known))
    return best


def _steps(g: Game) -> list[tuple[tuple[Move, ...], Game]]:
    """What may be done next, each with the position it leads to; a stone taken back also goes on to be
    played, or the search would drop it for the poorer position in between."""
    out = []
    for mv in moves(g):
        if mv.kind == "end":
            continue
        after = g.clone()
        after.do(mv)
        out.append(((mv,), after))
        if mv.kind == "take" and after.ask is None and not after.over:
            for play in moves(after):
                if play.kind == "play" and play.src == mv.src:
                    then = after.clone()
                    then.do(play)
                    out.append(((mv, play), then))
    return out


def plans(root: Game, me: int, weigh: Judge, width: int, nodes: int, known: Optional[frozenset],
          late: Callable[[], bool] = lambda: False) -> list[_Line]:
    """Ways to play ``me``'s turn on from ``root``, best first, each up to the first thing it turns up."""
    front = [_Line(root, (), weigh.value(root, me, known))]
    done = [front[0]] if root.ask is None else []
    seen, left = {digest(root)}, nodes
    while front and left > 0:
        found = []
        for line in front:
            if left <= 0 or late():
                left = 0
                break
            for did, g in _steps(line.game):
                left -= 1
                key = digest(g)
                if key in seen:
                    continue
                seen.add(key)
                next_ = _Line(g, line.moves + did, worth(g, me, weigh, known))
                if g.over:
                    if g.winner == me:
                        return [next_]
                    done.append(next_)
                elif g.blind:
                    if g.active == me:
                        next_.score += OPEN * min(3, g.sides[me].mana)
                    done.append(next_)
                else:
                    if g.ask is None:
                        done.append(next_)
                    if g.seat == me:
                        found.append(next_)
        found.sort(key=lambda x: -x.score)
        front = found[:width]
    done.sort(key=lambda x: -x.score)
    return done


def _apart(found: list[_Line], most: int) -> list[_Line]:
    """The best ``most``, at most ``ALIKE`` of them using the same cards: how they are aimed is a smaller question than
    which are used."""
    met: dict[frozenset, int] = {}
    out = []
    for line in found:
        used = frozenset((m.kind, m.src) for m in line.moves if m.kind != "attack")
        met[used] = met.get(used, 0) + 1
        if met[used] <= ALIKE:
            out.append(line)
            if len(out) == most:
                break
    return out


def _free_blows(g: Game, me: int) -> tuple[tuple[Move, ...], bool]:
    """The minions, and the weapon, that could still hit the enemy hero do so: two lines that differ only in that look
    alike to the tries, and nobody forgives a bot that forgets. A weapon saved for a later minion won no more matches
    than one that always strikes (341, Warrior and Rogue). And whether that turned something up or won."""
    foe, out = g.sides[1 - me], []
    if any(s.down for s in foe.hearth):
        return (), False
    for id in [m.id for m in g.sides[me].board if not m.kw & STEALTH] + [g.sides[me].hero_id]:
        blow = Move("attack", id, foe.hero_id)
        if blow in g.legal():
            g = g.clone()
            g.do(blow)
            out.append(blow)
            if g.over or g.blind:
                return tuple(out), True
    return tuple(out), False


def turns(world: Game, me: int, weigh: Judge, most: int, width: int, nodes: int,
          late: Callable[[], bool] = lambda: False) -> list[tuple[Move, ...]]:
    """The best few ways to play ``me``'s turn in ``world``, a deal of what is hidden, best first, each with the turn's
    end unless it turns something up first, which may change what follows."""
    s = world.sides[me]
    known = frozenset(c.id for c in s.hand) | frozenset(x.card.id for x in s.hearth)
    out = []
    for line in _apart(plans(world, me, weigh, width, nodes, known, late), most):
        g = line.game
        if g.over or line.moves and g.blind or g.active != me or g.ask is not None:
            out.append(line.moves)
        else:
            blows, goes_on = _free_blows(g, me)
            out.append(line.moves + blows + (() if goes_on else (END,)))
    return out


def standing(eyes: Eyes, lines: list[tuple[Move, ...]], most: int, nodes: int) -> list[tuple[Move, ...]]:
    """The first ``most`` of the ``lines`` after which the other side has no win in sight, and others like that where they are few."""
    held, until = [], eyes.looked + 2 * nodes
    for line in lines:
        if eyes.holds(line, nodes // 4):
            held.append(line)
        if len(held) == most or eyes.looked > until:
            break
    if len(held) < min(FEW, len(lines)):
        held += [line for line in eyes.ways_out(eyes.world, nodes, FEW) if line not in held]
    return held


def keeps(game: Game, me: int) -> list[tuple[Move, ...]]:
    """Ways to answer the mulligan: the usual one, that with one card more or less put back, and the whole hand kept."""
    usual = frozenset(toss(game, me))
    wanted = [usual, *(usual ^ {c.id} for c in game.sides[me].hand), frozenset()]
    now = frozenset(game.tossed)
    return [tuple(Move("toss", id) for id in sorted(back ^ now)) + (Move("done"),) for back in dict.fromkeys(wanted)]


def reached(game: Game, me: int, line: tuple[Move, ...], seed: int) -> Game:
    """Where ``line`` leads in the deal ``seed`` makes of what is hidden, up to where the deal has no such move."""
    from src.ai.hearthstone.port import redeal
    g = game.clone()
    redeal(g, me, random.Random(seed))
    for mv in line:
        if g.over or g.seat != me:
            break
        try:
            g.do(mv)
        except Illegal:
            break
    return g


def tried(game: Game, me: int, line: tuple[Move, ...], weigh: Judge, ahead: int, seed: int, eager: int = 0, wide: int = 0, deep: int = 0) -> float:
    """``me``'s chance after ``line`` in the deal ``seed`` makes of what is hidden, ``ahead`` turns on. Where the deal has
    no such move, the quick player goes on from there."""
    g = reached(game, me, line, seed)
    if g.turn != game.turn:
        ahead -= 1
    return weigh.chance(g, me) if g.over else carried_on(g, me, weigh, ahead, eager, NEAR, wide, deep)


def slain(g: Game, me: int, weigh: Judge, eager: int, nodes: int) -> Optional[bool]:
    """Whether the other side has a win in the turn after this one of ``me``'s, which the quick player finishes where it is not
    over. None: ``carried_on`` sees that win too. Uses ``g`` up."""
    if not g.over and g.active == me:
        g = quick_turn(g, weigh)
        if not g.over:
            g.end_turn()
    if g.over or g.active == me or g.phase == "mulligan":
        return None
    if wins_now(g, eager, NEAR):
        return None
    end = quick_turn(g.clone(), weigh)
    return None if end.over and end.winner != me else wins_now(g, nodes, FAR)


def quick_turn(g: Game, weigh: Judge) -> Game:
    """The seat to act plays its turn, or answers what it is asked, up to where it would end the turn."""
    me = g.active
    while not g.over and g.active == me:
        seat = g.seat
        asked = g.ask is not None
        best, top = None, -1e9 if asked else weigh.value(g, seat) + ENOUGH
        for mv in moves(g):
            if mv.kind == "end":
                continue
            after = g.clone()
            after.do(mv)
            now = worth(after, seat, weigh)
            if now > top:
                best, top = after, now
        if best is None:
            break
        g = best
    return g


def full_turn(g: Game, weigh: Judge, width: int, nodes: int) -> Game:
    """The seat to act plays the turn that looks best to a search, up to where it would end it."""
    me = g.active
    while not g.over and g.active == me:
        best = plans(g, me, weigh, width, nodes, None)[0]
        if not best.moves:
            break
        g = best.game
        if not g.blind:
            break
        g = g.clone()
        g.blind = False
    return g


def wins_now(g: Game, nodes: int, near: int) -> bool:
    """Whether the seat to act is seen to win in this turn of a dealt world, where nothing is hidden."""
    search = Search(g.active, ((), ()), nodes)
    return search.far(g) <= near and search.line(Sight(g, ((),))) is not None


def carried_on(g: Game, me: int, weigh: Judge, turns: int, eager: int = 0, near: int = NEAR, width: int = 0, nodes: int = 0, full: int = 99) -> float:
    """``me``'s chance after ``turns`` more turns of either side, the one running included. Uses ``g`` up."""
    while g.phase == "mulligan":
        for id in toss(g, g.active):
            g.do(Move("toss", id))
        g.do(Move("done"))
    while True:
        if eager and g.ask is None and wins_now(g, eager, near):
            return float(g.active == me)
        g = full_turn(g, weigh, width, nodes) if width and full > 0 else quick_turn(g, weigh)
        turns -= 1
        full -= 1
        if g.over or turns <= 0:
            mover = g.active
            chance = weigh.chance(g, mover)
            return chance if mover == me else 1.0 - chance
        g.end_turn()
        if g.over:
            return weigh.chance(g, me)


@dataclass(frozen=True)
class Level:
    width: int  # lines kept at each step
    nodes: int  # positions looked at in one search
    lines: int = 1  # plans tried out
    tries: int = 0  # worlds played on, over all plans; 0: the plan that looks best is taken
    ahead: int = 4  # turns of either side each of them is played on
    seconds: float = 2.0  # when a person waits
    sure: int = 0  # positions looked at for a win this turn, and as many again for a way not to lose in the next; 0: it looks for neither
    eager: int = 0  # positions looked at for a win in each turn played on
    wide: int = 0  # how wide each of these turns is searched, at most so many positions; 0: move by move
    deep: int = 0
    twice: int = 0  # deals in which the best plans are looked at once more, for a win the other side has after them


LEVELS = {
    "hard": Level(width=14, nodes=1000, lines=8, tries=90, sure=6000),
    "regular": Level(width=2, nodes=300, seconds=1.0),
}


class Bot:
    """``decide(game, decision, port) -> Action`` for one seat. ``clock`` is set when a person is waiting."""

    def __init__(self, seat: int, level: str | Level, rng: random.Random, weigh: Optional[Judge] = None):
        self.seat = seat
        self.level = LEVELS[level] if isinstance(level, str) else level
        self.rng = rng
        self.weigh = weigh or judge()
        self.clock: Optional[Callable[[], float]] = None
        self.queue: list[Move] = []
        self.turn = -1
        self.sound = False  # whether the queue wins, or leaves the other side no win in sight
        self.news = False  # whether the last move turned something up

    def pick(self, game: Game) -> tuple[Move, ...]:
        """How to play on from here, up to the first thing that is turned up."""
        from src.ai.hearthstone.port import redeal
        me, e, late = self.seat, self.level, lambda: False
        if self.clock is not None:
            clock, until = self.clock, self.clock() + e.seconds
            late = lambda: clock() >= until
        eyes = Eyes(game, late) if e.sure and game.phase == "main" else None
        self.sound = True
        if eyes is not None and (won := eyes.winning(e.sure)) is not None:
            return won
        world = game.clone()
        redeal(world, me, self.rng)
        most = e.lines if eyes is None else MORE * e.lines
        lines = keeps(game, me) if game.phase == "mulligan" else turns(world, me, self.weigh, most, e.width, e.nodes, late)
        tries = e.tries
        if eyes is not None:
            held = standing(eyes, lines, e.lines, e.sure)
            self.sound, lines = bool(held), held or lines[:e.lines]
            tries = max(tries // 3, tries - eyes.looked // A_TRY)
        if len(lines) < 2 or not tries:
            return lines[0] if lines else ()
        total, count, alive = [0.0] * len(lines), [0] * len(lines), list(range(len(lines)))
        rounds = (len(lines) - 1).bit_length()
        for r in range(rounds):
            for _ in range(max(1, tries // rounds // len(alive))):
                if late():
                    break
                deal = self.rng.getrandbits(40)
                for i in alive:
                    total[i] += tried(game, me, lines[i], self.weigh, e.ahead, deal, e.eager, e.wide, e.deep)
                    count[i] += 1
            alive.sort(key=lambda i: -total[i] / max(1, count[i]))
            if r < rounds - 1:
                alive = alive[:(len(alive) + 1) // 2]
        if e.twice and game.phase == "main":
            first = sorted(range(len(lines)), key=lambda i: (-count[i], -total[i] / max(1, count[i])))[:4]
            mean = [total[i] / max(1, count[i]) for i in first]
            seeds = [self.rng.getrandbits(40) for _ in range(e.twice)]
            for k, i in enumerate(first):
                mean[k] *= 1 - sum([bool(slain(reached(game, me, lines[i], deal), me, self.weigh, e.eager, 1500)) for deal in seeds]) / e.twice
            return lines[first[mean.index(max(mean))]]
        return lines[alive[0]]

    def move(self, game: Game) -> Move:
        """The next move, for the core."""
        legal = game.legal()
        if len(legal) == 1:
            if self.queue and self.queue[0] == legal[0]:
                self.queue.pop(0)
            return legal[0]
        if self.turn != game.turn:
            self.queue, self.turn, self.news = [], game.turn, False
        if self.news and self.queue:
            rest, sound = self.queue, self.sound
            self.queue = list(self.pick(game))
            if sound and not self.sound:
                self.queue = rest
        if not self.queue or self.queue[0] not in legal:
            self.queue = list(self.pick(game))
        move = self.queue.pop(0) if self.queue else END if game.ask is None else legal[0]
        move = move if move in legal else END if END in legal else legal[0]
        if self.level.sure and self.queue:
            after = game.clone()
            after.do(move)
            self.news = after.blind
        return move

    def decide(self, game: Any, decision: Any, port: Any) -> Any:
        return port.action(game, self.move(game.core))
