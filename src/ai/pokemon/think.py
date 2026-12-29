"""How the bot thinks: the moves a good player would consider, each played on over the next turns on many deals.

``run_on`` plays a dealt game on for both seats, each move the one ``Policy`` likes best. ``weigh`` takes the few first
moves the policy finds worth a look, plays each on in the same deals of what is hidden, drops the worse half again and
again, and says how often each wins; where a play-on stops before the end, ``Value`` says who stands better.
"""
from __future__ import annotations

import math
import random
from dataclasses import dataclass, field
from typing import Callable, Optional

from src.ai.core.fork import fork_for_seat
from src.ai.pokemon.facts import LORE, Dues, Stores, damage_now, given, known, lack, might
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.port import PORT, SEATS, Move
from src.ai.pokemon.value import Value
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Game, Mon


@dataclass
class Effort:
    wide: int  # first moves looked at
    deals: int  # deals each of the best ones is played on in
    ahead: int  # turns played on after this one
    sure: float = 0.98  # a move the policy is this sure of is made without a thought
    doubt: float = 0.004  # a move it finds less likely than this is not looked at
    win: int = 0  # positions looked at for a line that surely wins this turn
    most: int = 99  # the moves such a line may have
    safe: int = 0  # positions looked at in a turn for an end of it that does not lie open to a win in sight
    plans: int = 0  # how many of ours that could go forward in place of the Active are weighed beside the likely moves; 0: no plans at all
    front: bool = False  # it fights whoever stands in front, and pulls nobody up but for the win
    ease: float = 0.0  # moves that win at most so much less often than the best are as good to it, and it takes one of them by lot
    last: int = 0  # with so many Prize cards left to either side such a plan is played on to the end of the match as well


# ---------------------------------------------------------------- moves worth a look
_Z = [random.Random(7).getrandbits(61) for _ in range(400)]


def mon_key(g: Game, m: Mon) -> int:
    k = known(g, m)
    if k.key == -1:
        cards = g.cards
        k.key = hash((k.card.n, sum([_Z[cards[e].n] for e in m.energy]), cards[m.tool].n if m.tool else 0, m.damage,
                      m.status, m.came if m.came == g.turn else 0, m.grew if m.grew == g.turn else 0,
                      m.used if m.used == g.turn else 0, len(m.cards), m.marks))
    return k.key


def wanted(g: Game, me: int, m: Mon, letter: str) -> bool:
    """Whether an Energy of this kind does anything for it."""
    card = g.face(m)
    have = "".join(g.letters(m))
    if card.name == "Chien-Pao ex" and letter == "W":
        return True
    if card.name == "Munkidori" and letter == "D":
        return "D" not in have
    if Dues(g, me, m).nearer(have, letter):
        return True
    return m is g.seats[me].active and len(have) < g.retreat_cost(m)


def throwing(g: Game, listed: list[Move]) -> list[Move]:
    """Hail Blade's Energy: as many as it takes to Knock Out and no more, those that are missed least first."""
    me = g.asked.seat
    mons, target = g.seats[me].mons(), g.seats[1 - me].active
    thrown = g.asked.data[0]
    left = g.left(target)
    enough = thrown and g.dealt(me, mons[0], target, 60 * thrown) >= left
    if enough:
        return [("stop",)]
    least = max((m for m in listed if m[0] == "pick"),
                key=lambda m: next(len(x.energy) - 3 * (x is mons[0]) for x in mons if m[1] in x.energy))
    if thrown and g.dealt(me, mons[0], target, 60 * (thrown + sum(g.letters(x).count("W") for x in mons))) < left:
        return [least, ("stop",)]
    return [least]


def machine_works(g: Game, me: int, m: Mon, card: C.Card) -> bool:
    """Whether ``m`` can attack with a Technical Machine this turn, which is all it is there for: it goes at the end of it."""
    s = g.seats[me]
    if C.why_still(g, me, m) or (m is not s.active and s.retreated):
        return False
    if lack("".join(g.letters(m)), card.attacks[0].cost) > (0 if s.attached else 1):
        return False
    unseen = {g.cards[c].evolves_from for c in (s.deck if s.looked else s.deck + s.prizes)}
    return any(g.face(x).name in unseen for x in (s.bench if m is s.active else s.mons()) if x is not m)


GOT = frozenset(("find", "bench", "evolve", "attach", "recover", "place", "switch", "damage", "counters", "heal", "boost"))


def finds_nothing(g: Game, me: int, move: Move, rng: random.Random, looks: int = 4) -> bool:
    """Whether a move only looks through a pile that holds nothing it may take, by what ``me`` knows: once it has seen its deck, all of it.
    Not one that does something besides (Charizard ex evolves, whether there is Fire Energy left or not) or goes on to ask (Arven's Tool)."""
    for _ in range(1 if g.seats[me].looked else looks):
        world = fork_for_seat(g, SEATS[me], PORT, random.Random(rng.getrandbits(64)))
        world.quiet = False
        C.make(world, move)
        did = [beat["do"] for beat in world.beats]
        if "nothing" not in did or not GOT.isdisjoint(did) or (world.asked is not None and world.asked.seat == me):
            return False
    return True


def stands(g: Game, me: int) -> tuple:
    """Everything a card played by ``me`` can have changed, but what lies in the discard pile."""
    return (sorted(g.seats[me].hand), len(g.seats[1 - me].hand), g.stadium, len(g.seats[me].deck),
            [[(m.id, mon_key(g, m)) for m in s.mons()] + [s.boost] for s in g.seats])


def comes_to(g: Game, me: int, move: Move, policy: Policy, rng: random.Random, looks: int = 4) -> tuple[bool, float]:
    """Whether a card that is played now does anything at all, and how often an attack follows it in this turn: for a
    Technical Machine, its own."""
    does, attacks = False, 0
    machine = [a.name for a in g.cards[move[1]].attacks]
    for _ in range(looks):
        world = fork_for_seat(g, SEATS[me], PORT, random.Random(rng.getrandbits(64)))
        was = stands(world, me)
        was[0].remove(move[1])
        C.make(world, move)
        settled = False
        while not world.over and world.turn == g.turn:
            if world.asked is None and not settled:
                settled, does = True, does or stands(world, me) != was
            moves = options(world)
            made = moves[0] if len(moves) == 1 else policy.best(world, C.mover(world), moves)
            if made[0] == "attack":
                attacks += not machine or world.attacks(world.seats[me].active)[int(made[1])].name in machine
                break
            C.make(world, made)
        does = does or not settled
    return does, attacks / looks


def adds_nothing(g: Game, me: int, card: C.Card) -> bool:
    """Whether it is only there for an Ability that one of ours in play gives already, as often as we like."""
    return card.ability is not None and not card.ability.once and not LORE.main[card.n] and any(
        g.has(m, card.ability.name) for m in g.seats[me].mons())


def idle(g: Game, me: int, move: Move) -> bool:
    """A move the rules allow and that does nothing as things stand."""
    s, foe = g.seats[me], g.seats[1 - me].active
    a = g.asked
    if a is not None and move[0] == "pick":
        if a.kind == "target" and g.phase == "attack":  # an attack that would be held off there
            target = g.mon(move[1])
            return target is not None and g.owner(target.id) != me and g.guard(me, s.active, target) is not None
        return a.kind == "search" and move[1] in g.cards and adds_nothing(g, me, g.cards[move[1]])
    if move[0] == "attack":
        name = g.attacks(s.active)[int(move[1])].name
        if name == "Blazing Destruction":
            return not g.stadium
        return name == "Come and Get You" and (len(s.bench) >= C.BENCH or not any(g.cards[c].name == "Duskull" for c in s.discard))
    if move[0] == "ability" and len(move) == 2 and g.face(g.mon(move[1])).name == "Iron Bundle":  # spent on nobody's attack
        stores, spare = Stores(g, me), 0 if s.attached else 1
        return not any(might(g, me, m, foe, known(g, m).have, spare, stores) for m in s.mons()) and not damage_now(
            g, 1 - me, foe, s.active, known(g, foe).have, 1)
    if move[0] == "play" and len(move) > 2 and g.cards[move[1]].kind == C.TOOL:
        tool, to = g.cards[move[1]], g.face(g.mon(move[2]))
        if tool.attacks:
            return not machine_works(g, me, g.mon(move[2]), tool)
        return (tool.name == "Sparkling Crystal" and not LORE.tera[to.n]) or (tool.name == "Bravery Charm" and to.stage > 0)
    harder = move[0] == "play" and g.cards[move[1]].name == "Black Belt's Training" or move == ("pick", "harder")
    return harder and foe is not None and "ex" not in g.face(foe).tags


def options(g: Game) -> list[Move]:
    """The moves that may matter: of targets that are alike only the first, and no Energy where it does nothing."""
    a = g.asked
    if a is not None and a.source == "Hail Blade":
        return throwing(g, C.moves(g))
    listed = PORT.moves(g)
    me = g.mover if a is None else a.seat
    kept = [m for m in listed if not idle(g, me, m)]
    if not kept and a is not None and ("stop",) in C.moves(g):
        return [("stop",)]
    listed = kept or listed
    if a is not None and a.kind == "attach":
        letter = given(g, a)
        useful = [m for m in listed if m[0] == "pick" and wanted(g, me, g.mon(m[1]), letter)]
        listed = useful + [m for m in listed if m[0] != "pick"] if useful else listed
    if a is not None:
        if a.where != "play" or len(listed) < 3:
            return listed
        seen: set = set()
        out = []
        for move in listed:
            if move[0] == "pick":
                m = g.mon(move[1])
                alike = (mon_key(g, m), m is g.seats[g.owner(m.id)].active, g.owner(m.id))
                if alike in seen:
                    continue
                seen.add(alike)
            out.append(move)
        return out
    s = g.seats[me]
    seen = set()
    out = []
    k: tuple
    for move in listed:
        what = move[0]
        if what in ("energy", "evolve", "play", "ability") and len(move) > 2:
            m = g.mon(move[2])
            if what == "energy" and not wanted(g, me, m, g.cards[move[1]].type):
                continue
            if what == "ability":
                name = g.face(g.mon(move[1])).ability.name
                if name == "Super Cold":
                    if not wanted(g, me, m, "W"):
                        continue
                elif name == "Psychic Embrace":
                    if g.face(m).name not in ("Drifloon", "Scream Tail") and not wanted(g, me, m, "P"):
                        continue
                k = (what, name, mon_key(g, m), m is s.active or m is g.seats[1 - me].active)
            else:
                k = (what, g.cards[move[1]].n, mon_key(g, m), m is s.active or m is g.seats[1 - me].active)
            if k in seen:
                continue
            seen.add(k)
        elif what == "ability":
            m = g.mon(move[1])
            k = (what, mon_key(g, m), m is s.active)
            if k in seen:
                continue
            seen.add(k)
        elif what == "retreat":
            m = g.mon(move[1])
            k = (what, mon_key(g, m), tuple(sorted(g.cards[e].n for e in move[2:])))
            if k in seen:
                continue
            seen.add(k)
        out.append(move)
    return out


# ---------------------------------------------------------------- playing on
def run_on(g: Game, policy: Policy, until: int) -> Game:
    """``g`` itself played on until turn ``until`` begins, or to its end."""
    while not g.over and (g.turn < until or g.asked is not None):
        moves = options(g)
        C.make(g, moves[0] if len(moves) == 1 else policy.best(g, C.mover(g), moves))
    return g


def line(world: Game, me: int, move: Move, policy: Policy) -> list[Move]:
    """``move`` and what ``me`` does after it in this turn, until it is shown a card or a coin."""
    g, made = world.copied(), [move]
    C.make(g, move)
    while not g.shown >> me & 1 and not g.over and C.mover(g) == me and g.turn == world.turn:
        moves = options(g)
        made.append(moves[0] if len(moves) == 1 else policy.best(g, me, moves))
        C.make(g, made[-1])
    return made


def chance(g: Game, me: int, value: Value) -> float:
    """How likely ``me`` wins from here."""
    if g.over:
        return 0.5 if g.winner is None else float(g.winner == me)
    return value(g, me)


@dataclass
class Tried:
    move: Move
    prior: float
    strikes: bool = False  # played on with an attack straight after it
    keeps: str = ""  # the Pokémon in the hand that stays there for the rest of the turn
    won: list[float] = field(default_factory=list)

    @property
    def mean(self) -> float:
        return sum(self.won) / len(self.won) if self.won else 0.0

    @property
    def worth(self) -> float:
        """How well it did; of two that did about as well, the one the policy likes better."""
        return self.mean + 0.008 * math.log(self.prior + 0.01) if self.won else -1.0


def likely(policy: Policy, g: Game, me: int, moves: list[Move]) -> list[Tried]:
    """The moves with how likely the policy makes them, best first."""
    scores = policy.scores(g, me, moves)
    top = max(scores)
    e = [math.exp(x - top) for x in scores]
    total = sum(e)
    return sorted((Tried(m, x / total) for m, x in zip(moves, e)), key=lambda t: -t.prior)


def pulls(g: Game, me: int, move: Move) -> Optional[Mon]:
    """The one of theirs that a card brings up."""
    return g.mon(move[2]) if move[0] == "play" and len(move) > 2 and g.owner(move[2]) != me else None


def falls(g: Game, me: int, m: Mon) -> bool:
    """Whether one of theirs, were it Active, is Knocked Out by what our Active can do as it stands."""
    front = g.seats[me].active
    return front is not None and damage_now(g, me, front, m, known(g, front).have, 0) >= g.left(m)


def in_doubt(g: Game, me: int, move: Move, last: int) -> bool:
    """What is thought over however sure the policy is of it, for it gives something away: a Pokémon laid on the Bench that is worth two
    Prize cards to a side that has few left, and a card that pulls up one of theirs who survives it."""
    if move[0] == "bench":
        return g.cards[move[1]].prizes > 1 and len(g.seats[1 - me].prizes) <= last
    m = pulls(g, me, move)
    return m is not None and not falls(g, me, m)


def kept_back(g: Game, tried: list[Tried], doubt: float) -> list[Tried]:
    """The turn without the Pokémon that the likeliest move lays on the Bench: what the policy would do then, the two likeliest."""
    card, *others = tried
    rest = sum([t.prior for t in others]) or 1.0
    return [Tried(t.move, t.prior / rest, keeps=card.move[1]) for t in others[:2] if t.prior / rest >= doubt]


def plans(g: Game, me: int, tried: list[Tried], fresh: int) -> list[Tried]:
    """What is weighed before an attack ends the turn, however seldom the policy thinks of it: an Energy laid down first; another that
    strikes in place of one that would fall to what they can do next turn; one of theirs pulled up that can be Knocked Out now."""
    attack = max((t.prior for t in tried if t.move[0] == "attack"), default=0.0)
    s, foe = g.seats[me], g.seats[1 - me]
    front, target = s.active, foe.active
    if not attack or front is None or target is None:
        return []
    out = [Tried(t.move, max(t.prior, attack), True) for t in tried if t.move[0] == "energy"][:1]

    def threat(to: Mon) -> int:
        return max([damage_now(g, 1 - me, m, to, known(g, m).have, 1) for m in foe.mons()])

    if threat(front) >= g.left(front):
        others = []
        for t in tried:
            if t.move[0] == "retreat":
                m = g.mon(t.move[1])
                done = damage_now(g, me, m, target, known(g, m).have, 0)
                if done > 0:
                    others.append(((threat(m) < g.left(m), done >= g.left(target), done), t))
        others.sort(key=lambda x: x[0], reverse=True)
        out += [Tried(t.move, t.prior, True) for _, t in others[:fresh]]
    pulled = []
    for t in tried:
        if (m := pulls(g, me, t.move)) is not None:
            if falls(g, me, m):
                pulled.append(((g.face(m).prizes, damage_now(g, 1 - me, m, front, known(g, m).have, 1)), t))
    pulled.sort(key=lambda x: x[0], reverse=True)
    return out + [Tried(t.move, t.prior, True) for _, t in pulled[:1]]


def strike(g: Game, me: int, policy: Policy) -> None:
    """The attack that ends the turn, with what is asked before it."""
    while not g.over and g.phase == "main" and C.mover(g) == me:
        moves = options(g)
        if g.asked is None:
            moves = [m for m in moves if m[0] == "attack"]
            if not moves:
                return
        C.make(g, moves[0] if len(moves) == 1 else policy.best(g, me, moves))


def without(moves: list[Move], keeps: str) -> list[Move]:
    return [m for m in moves if m != ("bench", keeps)] if keeps else moves


def hold(g: Game, me: int, policy: Policy, keeps: str) -> None:
    """The rest of the turn, with that Pokémon kept in the hand."""
    turn = g.turn
    while not g.over and g.turn == turn:
        moves = without(options(g), keeps) if g.asked is None else options(g)
        C.make(g, moves[0] if len(moves) == 1 else policy.best(g, C.mover(g), moves))


TO_THE_END = 200  # turns
FEWEST, STEP = 6, 3  # deals before a move may drop out, and between two looks at who may


def behind(t: Tried, best: Tried, same: bool = True, errors: float = 2.2) -> bool:
    """Whether ``t`` is surely worse than ``best``, by the deals both were played on in, or with ``same`` as good as the same."""
    n = min(len(t.won), len(best.won))
    gaps = [b - a for a, b in zip(t.won, best.won)]
    mean = sum(gaps) / n
    if n < 2:  # no time for a second deal
        return mean > 0
    error = math.sqrt((sum((x - mean) ** 2 for x in gaps) + 0.01) / (n * (n - 1)))
    return mean > errors * error or (same and mean >= 0 and mean + error < 0.006)


def weigh(game: Game, me: int, policy: Policy, value: Value, effort: Effort, rng: random.Random,
          late: Optional[Callable[[], bool]] = None, keeps: str = "") -> tuple[list[Tried], int]:
    """The moves of ``game`` (as ``me`` sees it), best first; and how many play-ons that took. ``keeps``: a Pokémon in the hand that
    was found to be better off there for this turn."""
    tried = likely(policy, game, me, without(options(game), keeps))
    if len(tried) == 1:
        return tried, 0
    top = tried[0]
    sure = top.prior >= effort.sure
    more: list[Tried] = []
    rivals: list[Tried] = []  # what a move in doubt has to be better than, in every deal
    if effort.plans and game.asked is None and game.phase == "main":
        doubted = in_doubt(game, me, top.move, effort.last)
        if not sure or top.move[0] == "attack" or doubted:
            more = plans(game, me, tried, effort.plans)
        if doubted and top.move[0] == "bench":
            rivals = kept_back(game, tried, effort.doubt)
        elif doubted:  # whoever would fall is weighed as the one the policy likes
            rivals = [Tried(t.move, max(t.prior, top.prior), True) for t in more if pulls(game, me, t.move)]
            more = [t for t in more if not pulls(game, me, t.move)]
        more = rivals + ([] if sure and doubted else more)
    if sure and not more:
        return tried, 0
    alive = [t for t in tried[:effort.wide] if t.prior >= effort.doubt]
    likely_ones = [t.move for t in alive if t.move[0] == "energy"]
    alive = [t for t in more if t.keeps or t.move not in likely_ones] + alive
    weighed = list(alive)
    until = game.turn + 1 + effort.ahead
    if game.phase == "setup":  # who begins shows late, and so does what one begins with
        until += 40 if game.asked.kind == "first" else 4
    fork = any(t.keeps or t.move[0] != "energy" for t in more)
    ends = fork and min(len(s.prizes) for s in game.seats) <= effort.last
    deals = effort.deals // 3 if sure and not fork else effort.deals  # only whether an Energy does harm
    seat, plays = SEATS[me], 0
    for deal in range(1, deals + 1):
        world = fork_for_seat(game, seat, PORT, random.Random(rng.getrandbits(64)))
        for t in alive:
            g = world.copied()
            C.make(g, t.move)
            if t.strikes:
                strike(g, me, policy)
            if t.keeps or keeps:
                hold(g, me, policy, t.keeps or keeps)
            won = chance(run_on(g, policy, until), me, value)
            if ends and not g.over:
                won = (won + chance(run_on(g, policy, TO_THE_END), me, value)) / 2
            t.won.append(won)
        plays += len(alive)
        if deal >= FEWEST and deal % STEP == 0:
            best = max(alive, key=lambda t: t.worth)
            alive = [t for t in alive if t is best or t in rivals or not behind(t, best)]
            if len(alive) == 1:
                break
        if late is not None and late():
            break
    alive.sort(key=lambda t: -t.worth)
    rather: list[Tried] = []
    if more and alive[0].move[0] == "attack":  # an Energy that is no worse goes first: the attack is still there after it
        rather = [t for t in weighed if t.move[0] == "energy" and t.keeps == alive[0].keeps and not behind(t, alive[0], same=False)]
    elif alive[0].move == top.move and not alive[0].keeps:
        rather = [t for t in rivals if not behind(t, alive[0], same=False, errors=1)]
    if rather:
        first = max(rather, key=lambda t: t.worth)
        alive = [first] + [t for t in alive if t is not first]
    return alive + sorted((t for t in tried if t not in alive), key=lambda t: (-t.worth, -t.prior)), plays
