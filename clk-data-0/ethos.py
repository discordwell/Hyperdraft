"""ETHOS-7: the scalpel. Programs set each other off, a needle goes past the parts to the chassis, and what comes off
a robot ends up in ETHOS's own hand."""
from __future__ import annotations

from src.cards.clankers.CLAN.data.kit import every_robot, maker, my_robots, their_robots
from src.engine import clankers_core as C

_ = maker("ethos")
chassis, weapon, armour, gadget, program, machine = (_[k] for k in (
    "chassis", "weapon", "armour", "gadget", "program", "machine"))


def _second_program(s, i, r, p, card):
    if s.seats[i].programs == 2:
        C.draw(s, i, 1)
        s.seats[i].compute += 1


def _back_options(s, q):
    seat, seen, out = s.seats[q.seat], set(), []
    for x in seat.spent:
        c = s.names[x]
        if c.name not in seen:
            seen.add(c.name)
            out.append((x, f"{q.by}: take {c.name} back to your hand"))
    return out


def _back_do(s, q, pick):
    seat = s.seats[q.seat]
    seat.spent.remove(pick)
    seat.hand.append(pick)
    seat.known |= {pick}


C.ASKS["take back"] = C.Asking("Take a program back to your hand", _back_options, _back_do)


def _lock(s, i, target):
    r = C.find(s, target)[1]
    r.ready, r.stuck = False, True


def _collect(s, i, target):
    j, r = C.find(s, target)
    C.to_hand(s, i, C.take_off(s, j, r, r.parts[-1]))


def _may_attack(s, i, target):
    r = C.find(s, target)[1]
    r.quick = r.ready = True
    r.turn += 2


def _salvo(s, i, target):
    j, r = C.find(s, target)
    C.strike(s, j, r, 4)


def _cascade(s, i, target):
    n = s.seats[i].programs
    for r in list(s.seats[1 - i].floor):
        C.strike(s, 1 - i, r, n)


def _loop(s, i, target):
    C.draw(s, i, 3 if s.seats[i].programs >= 3 else 1)


def _this_turn(n):
    def on(s, i, r, p, card):
        r.turn += n
    return on


CARDS = (
    C.Card("ETHOS-7", C.CORE, "ethos", text="When you run your second program in a turn, draw a card and get 1 compute.",
           on={"program": _second_program}),
    # chassis
    chassis("Heuristic Sentry", 1, 1, 2, 1, "When you build it, draw a card.",
            on={"build": lambda s, i, r, p: C.draw(s, i, 1)}),
    chassis("Bulwark Frame", 2, 2, 5, 3, "The first program you run each turn repairs it completely.",
            on={"program": lambda s, i, r, p, card: C.repair(s, r) if s.seats[i].programs == 1 else None}),
    chassis("Subroutine Core", 3, 2, 6, 2, "+2 power this turn each time you run a program.",
            on={"program": _this_turn(2)}),
    chassis("Containment Scribe", 3, 1, 6, 2, "Each time you run a program, their workshop loses 1.",
            on={"program": lambda s, i, r, p, card: C.hurt(s, 1 - i, 1, "Containment Scribe")}),
    chassis("Loop Engine", 4, 3, 7, 2, "At the end of your turn, take a program you ran back to your hand.",
            on={"end": lambda s, i, r, p: C.ask(s, i, "take back", "Loop Engine")}),
    chassis("Recursive Sentinel", 5, 3, 8, 3, "The first program you run each turn runs twice.", on={"twice": True}),
    chassis("Endurance Frame", 9, 6, 9, 3, "Costs 1 less for each program you have run this match.",
            on={"price": lambda s, i: -len(s.seats[i].spent)}),
    # weapons
    weapon("Decoder Spike", 1, 1, 2, "The first program you run each turn: draw a card.",
           on={"program": lambda s, i, r, p, card: C.draw(s, i, 1) if s.seats[i].programs == 1 else None}),
    weapon("Logic Lance", 2, 3, 1, "Its robot hits the chassis, past every part on it.", needle=True),
    weapon("Heuristic Lance", 2, 2, 1, "+1 power for good each time you run a program.",
           on={"program": lambda s, i, r, p, card: setattr(p, "plus", p.plus + 1)}),
    weapon("Cipher Rotor", 3, 4, 2, "What its robot knocks off goes to your hand.", on={"takes_parts": True}),
    # armour and gadgets
    armour("Containment Lattice", 2, 0, 5, "Weld it on a robot of theirs. While it is outermost, that robot cannot "
           "attack or block.", on={"shuts": True}, keeps="gone"),
    armour("Soft-Cycle Ridge", 2, 0, 6, "When it comes off, draw a card.",
           on={"comes_off": lambda s, i, r, p, by: C.draw(s, i, 1)}),
    gadget("Logic Buffer", 3, 0, 4, "The first hit on its robot each turn does nothing.", on={"ignores_first": True}),
    gadget("Cooldown Harness", 1, 0, 3, "You keep up to 3 unused compute for your next turn.",
           on={"end": lambda s, i, r, p: setattr(s.seats[i], "saved", min(3, s.seats[i].compute))}),
    # programs
    program("Heuristic Loop", 1, "Draw a card. If it is your third program this turn, or later, draw 3.", _loop),
    program("Reroute Power", 1, "A robot of yours is ready, has +2 power, and may attack this turn.", _may_attack,
            my_robots),
    program("Scrap Salvo", 2, "Hit a robot for 4, from the outside in.", _salvo, every_robot),
    program("Diagnostic Sweep", 1, "Exhaust a robot of theirs. It stays exhausted next turn.", _lock, their_robots),
    program("Garbage Collector", 2, "Take the outermost part of a robot into your hand.", _collect,
            lambda s, i: [r.id for _, r in C.robots(s) if r.parts]),
    program("Subroutine Cascade", 3, "Hit every robot of theirs for 1, and for 1 more for each program you ran before it "
            "this turn.", _cascade),
)

DECKS = (
    C.DeckList("ethos", "Ethos", "ETHOS-7", "Programs that set each other off, and a needle past the armour.",
               "Subroutine Core", (
        *["Heuristic Sentry"] * 2, *["Bulwark Frame"] * 3, *["Subroutine Core"] * 3, *["Containment Scribe"] * 2,
        *["Loop Engine"] * 2, *["Recursive Sentinel"] * 2, *["Endurance Frame"] * 2, "Decoder Spike",
        *["Logic Lance"] * 2, *["Heuristic Lance"] * 3, *["Cipher Rotor"] * 2, "Containment Lattice",
        "Containment Lattice", *["Soft-Cycle Ridge"] * 1, *["Logic Buffer"] * 2, "Cooldown Harness",
        *["Heuristic Loop"] * 2, *["Reroute Power"] * 1, *["Scrap Salvo"] * 2, "Diagnostic Sweep",
        *["Garbage Collector"] * 2, *["Subroutine Cascade"] * 2)),
)
