"""ETHOS-7: the scalpel. Programs set each other off, a needle goes past the parts to the chassis, and what comes off
a robot ends up in ETHOS's own hand."""
from __future__ import annotations

from src.cards.clankers.CLAN.data.kit import in_reach, maker, my_robots, sealed
from src.engine import clankers_core as C

_ = maker("ethos")
chassis, weapon, armour, gadget, program, machine = (_[k] for k in (
    "chassis", "weapon", "armour", "gadget", "program", "machine"))


def _chain(s, i, holder, c, r, yard):
    return -s.seats[i].programs if c.kind == C.PROGRAM else 0


def _old_programs(s, i, r, p):
    """One of each program run this match that can be paid for and has something to run on."""
    seat, seen = s.seats[i], {}
    for x in seat.spent:
        c = s.names[x]
        if c.name not in seen and _old_price(s, i, x) <= seat.compute and (c.needs is None or c.needs(s, i)):
            seen[c.name] = x
    return list(seen.values())


def _no_old(s, i, r, p):
    """Why there is none: nothing was run yet, or all of it costs too much, or finds nothing to run on."""
    seat = s.seats[i]
    if not seat.spent:
        return "You have run no program in this match"
    least = min(_old_price(s, i, x) for x in seat.spent)
    return f"The cheapest costs {least}, you have {seat.compute}" if least > seat.compute else "None you can pay for finds anything to run on"


def _old_price(s, i, x):
    return C.price(s, i, s.names[x])


def _once_more(s, i, r, p, target):
    if s.names[target].needs is None:
        C.run(s, i, target, None, old=True)
    else:
        C.ask(s, i, "once more", "Loop Engine", target)


def _more_options(s, q):
    x = q.ctx[0]
    return [(t, f"Loop Engine: run {s.names[x].name} on {C.named(s, t, q.seat)}") for t in s.names[x].needs(s, q.seat)]


C.ASKS["once more"] = C.Asking("What does the old program run on?", _more_options,
                               lambda s, q, pick: C.run(s, q.seat, q.ctx[0], pick, old=True))


def _lock(s, i, target):
    r = C.find(s, target)[1]
    r.ready, r.stuck = False, True


def _collect(s, i, target):
    j, r = C.find(s, target)
    p = C.take_off(s, j, r, r.parts[-1])
    C.to_hand(s, j if "keeps_parts" in r.card.on else i, p)


def _may_attack(s, i, target):
    r = C.find(s, target)[1]
    r.quick = r.ready = True
    r.turn += 2


def _salvo(s, i, target):
    j, r = C.find(s, target)
    C.strike(s, j, r, 5)


def _cascades(ran):
    return ran


def _cascade(s, i, target):
    n = _cascades(s.seats[i].programs)
    for r in list(s.seats[1 - i].floor):
        if not sealed(r):
            C.strike(s, 1 - i, r, n)


def _loops(ran):
    return 3 if ran >= 3 else 1


def _loop(s, i, target):
    C.draw(s, i, _loops(s.seats[i].programs))


def _this_turn(n):
    def on(s, i, r, p, card):
        r.turn += n
    return on


BUILT = "Not yet in the turn you build it."

CARDS = (
    C.Card("ETHOS-7", C.CORE, "ethos", text="Each program costs 1 less for every program you ran before it this turn.",
           on={"prices": _chain}),
    # chassis
    chassis("Heuristic Sentry", 1, 1, 3, 1, "When you build it, draw a card.",
            on={"build": lambda s, i, r, p: C.draw(s, i, 1)}),
    chassis("Maintenance Frame", 2, 2, 6, 3, "The first program you run each turn repairs it completely.",
            on={"program": lambda s, i, r, p, card: C.repair(s, r) if s.seats[i].programs == 1 else None}),
    chassis("Subroutine Core", 3, 3, 7, 2, "+2 power this turn each time you run a program. " + BUILT,
            on={"program": _this_turn(2), "waits": True}),
    chassis("Containment Scribe", 3, 1, 6, 2, "Each time you run a program, their workshop loses 2. " + BUILT,
            on={"program": lambda s, i, r, p, card: C.hurt(s, 1 - i, 2, "Containment Scribe", fires=r.id), "waits": True}),
    chassis("Loop Engine", 4, 3, 8, 2, "", acts=(
        C.Act("Run a program again that you ran before in this match", _once_more, targets=_old_programs, price=_old_price, lacks=_no_old),)),
    chassis("Recursive Sentinel", 5, 4, 10, 3, "The first program you run each turn does its work twice, and counts as one.", on={"twice": True}),
    chassis("Endurance Frame", 9, 5, 12, 3, "Costs 1 less for each program you have run from your hand this match.",
            on={"price": lambda s, i: -len(s.seats[i].spent)}),
    # weapons
    weapon("Decoder Spike", 1, 2, 2, "The first program you run each turn: draw a card.",
           on={"program": lambda s, i, r, p, card: C.draw(s, i, 1) if s.seats[i].programs == 1 else None}),
    weapon("Logic Lance", 2, 4, 1, "In a fight its robot hits the chassis, past every part on it.", needle=True),
    weapon("Heuristic Lance", 2, 3, 1, "+1 power for good each time you run a program. Not yet in the turn you weld it on.",
           on={"program": lambda s, i, r, p, card: setattr(p, "plus", p.plus + 1), "waits": True}),
    weapon("Cipher Rotor", 3, 5, 2, "What its robot knocks off goes to your hand, if this part stays on.", on={"takes_parts": True}),
    # armour and gadgets
    armour("Containment Lattice", 2, 0, 5, "Weld it on a robot of theirs. While it is outermost, that robot cannot "
           "attack or block. It can still shoot. When it comes off it is gone.", on={"shuts": True}, keeps="gone"),
    armour("Soft-Cycle Ridge", 2, 0, 6, "When it comes off, draw a card.",
           on={"comes_off": lambda s, i, r, p, by: C.draw(s, i, 1)}),
    gadget("Logic Buffer", 2, 0, 4, "The first hit on its robot each turn does nothing.", on={"ignores_first": True}),
    # programs
    program("Heuristic Loop", 1, "Draw a card. If it is your third program this turn, or later, draw 3.", _loop, number=_loops),
    program("Reroute Power", 1, "This turn a robot of yours is ready, has +2 power, and may attack even if you just built it. It gives "
            "no second attack.", _may_attack,
            my_robots),
    program("Scrap Salvo", 2, "Hit a robot for 5, from the outside in.", _salvo, in_reach),
    program("Diagnostic Sweep", 1, "Exhaust a robot of theirs. It stays exhausted next turn.", _lock,
            lambda s, i: [r.id for r in s.seats[1 - i].floor if not sealed(r)], "They have no robot to use it on", whose="theirs"),
    program("Garbage Collector", 2, "Take the outermost part of a robot into your hand.", _collect,
            lambda s, i: [x for x in in_reach(s, i) if C.find(s, x)[1].parts], "There is no part to take", without="It has no part"),
    program("Subroutine Cascade", 3, "Hit every robot of theirs for 1, and for 1 more for each program you ran before it "
            "this turn.", _cascade, number=_cascades),
)

DECKS = (
    C.DeckList("ethos", "Ethos", "ETHOS-7", "Runs several programs in one turn: each makes the next one cheaper and its robots stronger. Then it attacks.",
               "Subroutine Core", (
        *["Heuristic Sentry"] * 2, *["Maintenance Frame"] * 3, *["Subroutine Core"] * 3, *["Containment Scribe"] * 2,
        *["Loop Engine"] * 2, *["Recursive Sentinel"] * 2, *["Endurance Frame"] * 2, "Decoder Spike",
        *["Logic Lance"] * 2, *["Heuristic Lance"] * 3, *["Cipher Rotor"] * 2, "Containment Lattice",
        "Containment Lattice", *["Soft-Cycle Ridge"] * 1, "Logic Buffer",
        *["Heuristic Loop"] * 2, *["Reroute Power"] * 2, *["Scrap Salvo"] * 3, "Diagnostic Sweep",
        *["Garbage Collector"] * 2, *["Subroutine Cascade"] * 2)),
)
