"""How a bot and a person sit down to Pokémon: the core's moves as ``Action``s, with the words that say what each does.

``PORT`` is the bots'. ``HAND`` is a person's: the same moves under the same ids, the ones that cannot be made now with
the reason, and ``chance`` worked out exactly (does this move show me a card or a coin?) instead of by the card's kind.
"""
from __future__ import annotations

import random
from collections import Counter
from typing import Any, Iterable, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Ask, Game, Mon

SEATS = ("p1", "p2")
_TARGETS = {"target", "counter", "attach", "switch", "promote"}
Move = tuple[str, ...]


# ---------------------------------------------------------------- words
def spot(g: Game, m: Mon, me: int) -> str:
    """A Pokémon by name and place, as ``me`` would say it: "Pidgey (Bench 2)", "their Pidgey (Active)"."""
    whose = g.owner(m.id)
    s = g.seats[whose]
    where = "Active" if m is s.active else f"Bench {s.bench.index(m) + 1}"
    return f"{'' if whose == me else 'their '}{g.face(m).name} ({where})"


def option_words(g: Game, a: Ask, option: str) -> str:
    """One option of a question, in words."""
    if a.where == "words":
        return a.words[a.options.index(option)]
    if a.where == "play":
        return a.label.format(spot(g, g.mon(option), a.seat))
    name = g.cards[option].name
    if a.where == "energy":
        name += " from " + spot(g, next(m for s in g.seats for m in s.mons() if option in m.energy), a.seat)
    return a.label.format(name)


def attack_words(g: Game, me: int, index: int) -> str:
    """An attack with what it does to the other Active: "Burning Darkness: 240 to Miraidon ex (220 → 0)"."""
    m, target = g.seats[me].active, g.seats[1 - me].active
    a = g.attacks(m)[index]
    if target is None:
        return a.name
    name = g.face(target).name
    if a.most is not None:
        most = a.most(g, me, m)
        if a.run is not None and a.amount is None and a.damage == 0 and a.name not in ("Genome Hacking",):
            return f"{a.name}: {most} damage to a Pokémon of your choice"
        return f"{a.name}: up to {g.dealt(me, m, target, most)} damage to {name}"
    n = g.forecast(me, m, a)
    if a.damage == 0 and a.amount is None:
        return f"{a.name}: {a.text}" if a.text else a.name
    left = g.left(target)
    again = ", then it may attack again" if g.attacks_twice(me, m) else ""
    return f"{a.name}: {n} damage to {name} ({left} → {max(0, left - n)}){again}"


def counters_put(g: Game, me: int, last: str) -> str:
    """Every damage counter of one spread, told once its ``last`` one lies: the others were no news by themselves."""
    put = Counter((*g.asked.data[1], last))
    each = ", ".join(f"{n} on {spot(g, m, me)}" for m in g.seats[1 - me].bench if (n := put[m.id]))
    return f"Puts {sum(put.values())} damage counter{'s' if sum(put.values()) > 1 else ''}: {each}"


def words(g: Game, me: int, move: Move) -> str:
    """What a move does, complete in itself: whoever reads it sees no board."""
    what, args = move[0], move[1:]
    cards = g.cards
    if what == "pick":
        return option_words(g, g.asked, args[0])
    if what == "stop":
        return g.asked.stop
    if what == "end":
        return "End your turn" if not g.again else "End your turn without the second attack"
    if what == "attack":
        return attack_words(g, me, int(args[0]))
    if what == "stadium":
        return f"Use {g.stadium_name()}"
    if what == "retreat":
        if not args:
            return "Retreat"
        paid = args[1:]
        names = [cards[e].name.removesuffix(" Energy") for e in paid]
        cost = f" for {' and '.join(names)} Energy" if paid else " for free"
        return f"Retreat {spot(g, g.seats[me].active, me)}, send in {spot(g, g.mon(args[0]), me)}{cost}"
    if what == "ability":
        m = g.mon(args[0])
        name = f"{g.face(m).ability.name}, {spot(g, m, me)}"
        return f"Use {name}" + (f": on {spot(g, g.mon(args[1]), me)}" if len(args) > 1 else "")
    card = cards[args[0]]
    aim = g.mon(args[1]) if len(args) > 1 else None
    if what == "bench":
        return f"Put {card.name} on your Bench"
    if what == "evolve":
        return f"Evolve {spot(g, aim, me)} into {card.name}" if aim else f"Evolve into {card.name}"
    if what == "energy":
        return f"Attach {card.name} to {spot(g, aim, me)}" if aim else f"Attach {card.name}"
    if aim is None:
        return f"Play {card.name}"
    if card.kind == C.TOOL:
        return f"Give {card.name} to {spot(g, aim, me)}"
    if g.owner(aim.id) != me:
        return f"Play {card.name}: pull up {spot(g, aim, me)}"
    return f"Play {card.name}: {'send in' if card.name == 'Switch' else 'on'} {spot(g, aim, me)}"


def _only_part(g: Game, a: Ask, pick: str) -> bool:
    """Whether an answer is no news by itself: another one to the same question follows ("discard 2", six damage
    counters), or the other side is not told what it was."""
    if a.kind == "counter":
        return a.data[0] > 1 and not g.spent(a.seat, pick)
    if a.kind in ("opening", "opening_bench"):
        return False
    if a.secret:
        return True
    if a.then is not C._pick_more:
        return False
    got, pool, _low, high = a.data[:4]
    return len(got) + 1 < high and len(pool) > 1


def _action(g: Game, me: int, move: Move, **more: Any) -> Action:
    """A move as the table reads it: what is taken up (``source``), then where it goes. An attack is aimed at the other
    Active, so it is made by going at it; an answer to a question is the thing itself. The Active's Ability has a place
    of its own to be taken up by, because taking up the Active means attacking or retreating. Who is sent in goes to the Active Spot itself."""
    what, args = move[0], move[1:]
    a = g.asked
    active, foe = g.seats[me].active, g.seats[1 - me].active
    kind, source, targets, placement = what, args[0] if args else None, (), None
    if what in ("attack", "retreat"):
        source = active.id if active else None
        targets = (foe.id,) if what == "attack" and foe is not None else args[:1] if what == "retreat" else ()
    elif what == "stadium":
        source = g.stadium[0] if g.stadium else None
    elif what == "bench":
        placement = "bench"
    elif what in ("evolve", "energy", "play", "ability"):
        targets = args[1:2]
        if what == "ability" and active is not None and args[0] == active.id:
            source = f"{active.id}:ability"
    elif what == "pick":
        kind = "part" if _only_part(g, a, args[0]) else "pick"
        if a.kind in ("opening", "opening_bench"):
            placement = "active" if a.kind == "opening" else "bench"
        elif a.kind in ("promote", "switch"):
            kind, placement = "promote", "active"
        else:
            source, targets = None, () if a.where == "words" else (args[0],)
    return Action("|".join(move), words(g, me, move), kind, source=source, targets=tuple(targets), placement=placement,
                  **more)


def may_show(g: Game, me: int, move: Move) -> bool:
    """Whether this kind of move draws, searches, flips or takes a Prize card, by what the card says."""
    what = move[0]
    if what in ("end", "attack"):
        return True
    if what == "play":
        return g.cards[move[1]].chance
    if what == "evolve":
        a = g.cards[move[1]].ability
        return a is not None and a.entry is not None
    if what == "ability":
        return g.face(g.mon(move[1])).ability.chance
    return what == "stadium"


# ---------------------------------------------------------------- the ports
class Port:
    """The bots' seat."""

    def decision(self, game: Game) -> Optional[Decision]:
        seat = C.mover(game)
        if seat is None:
            return None
        a = game.asked
        kind = "main" if a is None else "target" if a.kind in _TARGETS else "choice"
        return Decision(SEATS[seat], kind)

    def moves(self, game: Game) -> list[Move]:
        """The moves worth a bot's look: a set of cards is named in one order only, and no search is given up."""
        listed = C.moves(game)
        a = game.asked
        if a is None or not (a.floor or a.idle):
            return listed
        kept = listed[a.floor:len(a.options)] + ([] if a.idle or a.stop is None else [("stop",)])
        return kept or listed

    def legal(self, game: Game, d: Decision) -> list[Action]:
        me = SEATS.index(d.seat)
        return [self.action(game, me, move) for move in self.moves(game)]

    def named(self, game: Game, move_id: str) -> Optional[Action]:
        """The move of this id, for one that ``moves`` leaves out: a set of cards picked in another order."""
        move, me = tuple(move_id.split("|")), C.mover(game)
        return self.action(game, me, move) if me is not None and move in C.moves(game) else None

    def action(self, game: Game, me: int, move: Move) -> Action:
        return _action(game, me, move, chance=may_show(game, me, move))

    def apply(self, game: Game, a: Action) -> Result:
        move = tuple(a.id.split("|"))
        if move not in C.moves(game):
            return Result(False, a.disabled_reason or "You can't do that now")
        C.make(game, move)
        return Result(True, events=tuple(b["do"] for b in game.beats))

    def view(self, game: Game, seat: str) -> View:
        return View.of(seat, seen(game, SEATS.index(seat)))

    def outcome(self, game: Game) -> Optional[Outcome]:
        if not game.over:
            return None
        return Outcome(None if game.winner is None else SEATS[game.winner], game.cause, game.turn)

    def known_lists(self, game: Game) -> dict[str, list[str]]:
        return {seat: [card.name for cid, card in game.cards.items() if cid[0] == "ab"[i]]
                for i, seat in enumerate(SEATS)}

    def redeal(self, fork: Game, seat: str, rng: random.Random) -> None:
        redeal(fork, SEATS.index(seat), rng)

    def facts(self, game: Game) -> dict[str, Any]:
        """The whole position, hidden cards too, by name."""
        a = game.asked
        order = {m.id: [i, n] for i, s in enumerate(game.seats) for n, m in enumerate(s.mons())}
        return {**{f"seat{i}": {**_open_side(game, i), "hand": _names(game, game.seats[i].hand),
                                "deck": _names(game, game.seats[i].deck), "prizes": _names(game, game.seats[i].prizes)}
                   for i in (0, 1)},
                "stadium": game.stadium_name(), "turn": game.turn, "mover": C.mover(game), "phase": game.phase,
                "again": game.again, "rng": game.rng, "over": [game.over, game.winner, game.cause],
                "asked": a and [a.kind, a.prompt, [order.get(o) or (game.cards[o].name if o in game.cards else o)
                                                   for o in a.options]]}


class Hand(Port):
    """A person's seat."""

    moves = staticmethod(C.moves)  # type: ignore[assignment]

    def legal(self, game: Game, d: Decision) -> list[Action]:
        me = SEATS.index(d.seat)
        out = []
        for move in C.moves(game):
            look = game.copied()
            look.quiet = True
            C.make(look, move)
            out.append(_action(game, me, move, chance=bool(look.shown >> me & 1)))
        return out + [_action(game, me, move, disabled_reason=why) for move, why in refused(game, me, out)]


def refused(g: Game, me: int, made: Iterable[Action]) -> list[tuple[Move, str]]:
    """What the seat holds and cannot use now, and why. Nothing while it owes an answer."""
    if g.asked is not None:
        return []
    s = g.seats[me]
    if g.again:
        return []
    usable = {a.id.split("|")[1] for a in made if a.kind not in ("attack", "retreat", "stadium", "end")}
    out: list[tuple[Move, str]] = []
    for cid in g.names(s.hand):
        if cid in usable:
            continue
        card = g.cards[cid]
        if card.kind == C.POKEMON and card.stage == 0:
            out.append((("bench", cid), C.why_bench(g, me, cid)))
        elif card.kind == C.POKEMON:
            whys = [C.why_evolve(g, me, cid, m) for m in s.mons() if g.face(m).name == card.evolves_from]
            out.append((("evolve", cid), whys[0] if whys else f"Needs {card.evolves_from} in play"))
        elif card.kind == C.ENERGY:
            out.append((("energy", cid), C.why_energy(g, me)))
        else:
            out.append((("play", cid), C.why_play(g, me, cid) or "Nothing to play it on"))
    for m in s.mons():
        a = g.face(m).ability
        if a is not None and a.use is not None and m.id not in usable:
            out.append((("ability", m.id), C.why_ability(g, me, m) or "Nothing to use it on"))
    if g.stadium and g.cards[g.stadium[0]].ability is not None and (why := C.why_stadium(g, me)):
        out.append((("stadium",), why))
    if why := C.why_retreat(g, me):
        out.append((("retreat",), why))
    out += [(("attack", str(i)), why) for i in range(len(g.attacks(s.active))) if (why := C.why_attack(g, me, i))]
    return out


# ---------------------------------------------------------------- what is hidden
def _names(g: Game, pile: Iterable[str]) -> list[str]:
    return [g.cards[c].name for c in pile]


def _open_side(g: Game, i: int) -> dict[str, Any]:
    """A seat's face-up things, by name."""
    s = g.seats[i]
    return {"discard": _names(g, s.discard),
            "in_play": [[_names(g, m.cards), _names(g, m.energy), g.tool(m), m.damage, list(m.status), m.came, m.grew,
                         m.used, [list(x) for x in m.marks]] for m in s.mons()],
            "active": s.active is not None,
            "turn": [s.attached, s.supporter, s.stadium, s.stadium_used, s.retreated, list(s.once), s.fell, s.boost]}


def face_down(g: Game, seat: int) -> bool:
    """While the first Pokémon are chosen, each seat's lie face down."""
    return g.phase == "setup" and g.seats[seat].active is not None


def seen(g: Game, me: int) -> dict[str, Any]:
    """What ``me`` knows, by name."""
    foe = g.seats[1 - me]
    them = {"placed": len(foe.mons())} if face_down(g, 1 - me) else _open_side(g, 1 - me)
    a = g.asked if g.asked is not None and g.asked.seat == me else None
    return {"me": {**_open_side(g, me), "hand": sorted(_names(g, g.seats[me].hand))},
            "foe": {**them, "hand": len(foe.hand), "shown": sorted(_names(g, _shown(foe)))},
            "decks": [len(s.deck) for s in g.seats], "prizes": [len(s.prizes) for s in g.seats],
            "looked": sorted(_names(g, g.seats[me].prizes)) if g.seats[me].looked else None,
            "stadium": g.stadium_name(), "turn": g.turn, "mover": C.mover(g),
            "asked": a and [a.kind, a.prompt, sorted(g.cards[o].name if o in g.cards else o for o in a.options),
                            _names(g, a.look)]}


def _shown(s: C.Seat) -> list[str]:
    return [c for c in s.hand if c in s.seen]


def _mentioned(value: Any, out: set[str]) -> set[str]:
    if isinstance(value, str):
        out.add(value)
    elif isinstance(value, (tuple, list)):
        for v in value:
            _mentioned(v, out)
    return out


def redeal(g: Game, me: int, rng: random.Random) -> None:
    """Deal again, in place, every card ``me`` cannot see, and the coins to come."""
    s, foe = g.seats[me], g.seats[1 - me]
    a = g.asked
    pinned: set[str] = set(a.look) if a is not None and a.seat == me else set()
    if s.looked:
        _mix(g, rng, pinned, s.deck)
        _mix(g, rng, pinned, s.prizes)
    else:
        _mix(g, rng, pinned, s.deck, s.prizes)
    pinned = set(_shown(foe))
    if a is not None and a.seat != me:
        _mentioned((a.options, a.look, a.data, [args for _, args in g.todo]), pinned)
    if face_down(g, 1 - me):
        _turn_over(g, foe, rng)
    _mix(g, rng, pinned, foe.hand, foe.deck, foe.prizes)
    if g.phase == "setup" and foe.active is None and foe.hand and not any(_basic(g, c) for c in foe.hand):
        i = next(i for i, c in enumerate(foe.deck) if _basic(g, c))  # a hand without a Basic was dealt again
        foe.hand[0], foe.deck[i] = foe.deck[i], foe.hand[0]
    g.rng = rng.getrandbits(64)
    g.order = {c: rng.random() for c in g.cards}
    g.quiet = True


def _basic(g: Game, cid: str) -> bool:
    return g.cards[cid].kind == C.POKEMON and g.cards[cid].stage == 0


def _mix(g: Game, rng: random.Random, pinned: set[str], *piles: list[str]) -> None:
    slots = [(pile, i) for pile in piles for i, c in enumerate(pile) if c not in pinned]
    cards = sorted(pile[i] for pile, i in slots)  # so the deal depends on which cards are hidden, not on where they lie
    rng.shuffle(cards)
    for (pile, i), c in zip(slots, cards):
        pile[i] = c


def _turn_over(g: Game, foe: C.Seat, rng: random.Random) -> None:
    """Their face-down Pokémon become others they may have chosen."""
    placed = foe.mons()
    cards = sorted([*foe.hand, *foe.deck, *foe.prizes, *(m.id for m in placed)])
    basics = [c for c in cards if _basic(g, c)]
    chosen = rng.sample(basics, len(placed))
    rest = [c for c in cards if c not in chosen]
    for pile in (foe.hand, foe.deck, foe.prizes):
        pile[:] = [rest.pop() for _ in pile]
    foe.active, *foe.bench = [Mon(c, 0) for c in chosen]


PORT = Port()
HAND = Hand()
