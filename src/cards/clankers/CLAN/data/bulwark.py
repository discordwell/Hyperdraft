"""BULWARK-9: the wall that fires. It stays home, repairs itself, and shoots from where it stands."""
from __future__ import annotations

from src.cards.clankers.CLAN.data.kit import in_reach, maker, sealed, their_robots, weld_from_yard
from src.engine import clankers_core as C

_ = maker("bulwark")
chassis, weapon, armour, gadget, program, machine = (_[k] for k in (
    "chassis", "weapon", "armour", "gadget", "program", "machine"))

WATER = 3  # attacks a Workshop Sprinkler lasts: without an end to it that one card decided every match against Mirth (2026-12-24)


def _stand_guard(s, i, r, p):
    for o in s.seats[i].floor:
        if o.ready and not C.repair(s, o, 2):
            C.hurt(s, 1 - i, 1, "BULWARK-9")


def _fire(s, i, r, p, target):
    j, o = C.find(s, target)
    C.strike(s, j, o, C.power(s, i, r), (i, r))


def _shell(s, i, r, p):
    if r is not None and r.ready:
        C.hurt(s, 1 - i, 2, "Riot Mortar")


def _burst(s, i, r, p, by):
    if by is not None:
        C.strike(s, by[0], by[1], 5)


def _stun(s, i, r, p, other):
    other.stuck = True


def _ram(s, i, r, p):
    return C.body(r) // 2


def _cradle(s, i, r, p):
    C.repair(s, r)


def _give_back(s, i, target):
    C.ask(s, i, "give back", "Repair Subroutine", C.repair(s, C.find(s, target)[1]))


def _give_options(s, q):
    return [(o.id, f"Repair Subroutine: hit their {C.named(s, o.id)} for {q.ctx[0]}") for o in s.seats[1 - q.seat].floor if not sealed(o)]


def _give_do(s, q, pick):
    j, r = C.find(s, pick)
    C.strike(s, j, r, q.ctx[0])


C.ASKS["give back"] = C.Asking("Which robot of theirs is hit?", _give_options, _give_do)


def _recall(s, i, target):
    j, r = C.find(s, target)
    s.off += [(p, j, r, None) for p in reversed(r.parts)]
    for p in r.parts:
        C.note(s, "off", robot=r.id, part=p.id)
    r.parts = []
    s.seats[j].floor.remove(r)
    if r.id in s.sent:
        s.sent.remove(r.id)
    C.to_hand(s, j, C.Piece(r.id, r.card))


def _strip(s, i, target):
    for j, r in C.robots(s):
        if j != i and sealed(r):
            continue
        for p in reversed(r.parts):
            s.off.append((p, j, r, None))
            C.note(s, "off", robot=r.id, part=p.id)
        r.parts = []


CARDS = (
    C.Card("BULWARK-9", C.CORE, "bulwark", text="At the end of your turn, each of your robots that is ready repairs 2. One "
           "with no damage fires instead: their workshop loses 1.", on={"end": _stand_guard}),
    # chassis
    chassis("Embankment", 1, 1, 6, 2, "It cannot attack.", rooted=True),
    chassis("Bastion Frame", 3, 1, 9, 4, "It blocks even when it is exhausted.", on={"always_blocks": True}),
    chassis("Containment Sergeant", 3, 1, 7, 2, "Each time a part comes off any robot, their workshop loses 1.",
            on={"part_off": lambda s, i, r, p, gone: C.hurt(s, 1 - i, 1, "Containment Sergeant")}),
    chassis("Mortar Lieutenant", 4, 3, 7, 2, "",
            acts=(C.Act("Exhaust it: it hits a robot of theirs with all its power, and nothing hits back", _fire, exhaust=True, targets=their_robots),)),
    chassis("Vault Chassis", 4, 1, 10, 3, "While it is ready, their programs cost 1 more. A second one adds nothing.",
            on={"their_prices": lambda s, i, holder, c, r, yard: 1 if c.kind == C.PROGRAM else 0}),
    chassis("Sentinel Crane", 5, 2, 10, 4, "At the start of your turn, weld a part from the yard for nothing.",
            on={"start": lambda s, i, r, p: weld_from_yard(s, i, "Sentinel Crane")}),
    chassis("Counterweight Walker", 6, 0, 12, 3, "+1 power for every 2 body it has left, parts included.",
            on={"power": _ram}),
    # weapons
    weapon("Riot Baton", 1, 2, 2, "+3 power while its robot blocks.",
           on={"blocks": lambda s, i, r, p: setattr(r, "turn", r.turn + 3)}),
    weapon("Stunner Arm", 2, 3, 3, "A robot it trades hits with stays exhausted next turn.", on={"clashes": _stun}),
    weapon("Riot Mortar", 3, 4, 3, "At the end of your turn, if its robot is ready, their workshop loses 2.",
           on={"end": _shell}),
    # armour and gadgets
    armour("Vault Bracer", 1, 0, 4, "It takes no mount: it fits on a robot that is full.", size=0),
    armour("Reactive Shielding", 2, 0, 5, "When a robot knocks it off, that robot is hit for 5.",
           on={"comes_off": _burst}),
    armour("Containment Lining", 3, 0, 7, "Every hit on its robot is 2 smaller.", hard=2),
    armour("Bunker Cradle", 4, 0, 10, "When it comes off, the rest of that hit goes no further.", stops=True),
    gadget("Coolant Cradle", 2, 0, 4, "At the start of your turn, its robot is repaired completely.",
           on={"start": _cradle}),
    # programs and machines
    program("Repair Subroutine", 2, "Repair a robot of yours completely, and hit a robot of theirs for as much.", _give_back,
            lambda s, i: [r.id for r in s.seats[i].floor if r.dmg or any(p.dmg for p in r.parts)], "No robot of yours is damaged"),
    program("Containment Recall", 3, "A robot goes back to its owner's hand. Its parts fall into the yard.", _recall,
            in_reach),
    program("Burnout Protocol", 5, "Every part comes off every robot.", _strip),
    machine("Containment Baffle", 2, "No attacking robot gets more than 5 through to your workshop.", cap=5),
    machine("Workshop Sprinkler", 3, f"Each robot that attacks you is hit for 1 first. After {WATER} attacks it is empty, and gone.", guards=1, water=WATER),
)

DECKS = (
    C.DeckList("bulwark", "Bulwark", "BULWARK-9", "Stay at home and block. As your turn ends, your ready robots repair themselves or fire at their workshop.",
               "Vault Chassis", (
        *["Embankment"] * 3, *["Bastion Frame"] * 2, *["Containment Sergeant"] * 2, *["Mortar Lieutenant"] * 3,
        *["Vault Chassis"] * 3, *["Sentinel Crane"] * 2, *["Counterweight Walker"] * 2, *["Riot Baton"] * 3,
        *["Stunner Arm"] * 1, *["Riot Mortar"] * 3, "Vault Bracer", *["Reactive Shielding"] * 3,
        *["Containment Lining"] * 2, *["Bunker Cradle"] * 2, "Coolant Cradle", *["Repair Subroutine"] * 2,
        "Containment Recall", "Burnout Protocol", "Containment Baffle", *["Workshop Sprinkler"] * 2)),
)
