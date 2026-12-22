"""FORGE-Δ: one tall robot. Many mounts, many guns, and what a hit does not need goes on into the workshop."""
from __future__ import annotations

from src.cards.clankers.CLAN.data.kit import in_yard, maker, my_parts, my_robots, sealed
from src.engine import clankers_core as C

_ = maker("forge")
chassis, weapon, armour, gadget, program, machine = (_[k] for k in (
    "chassis", "weapon", "armour", "gadget", "program", "machine"))


def _third_part(s, i, holder, c, r, yard):
    return -1 if c.kind in C.PARTS and r is not None and len(r.parts) >= 2 else 0


def _tallest(s, i, holder, r):
    most = max((len(o.parts) for o in s.seats[i].floor), default=0)
    return 3 if most and r is next(o for o in s.seats[i].floor if len(o.parts) == most) else 0


def _first_weld(s, i, holder, c, r, yard):
    return -2 if c.kind in C.PARTS and s.seats[i].welded == 0 else 0


def _grow(s, i, r, p, new):
    r.plus += 1
    r.extra += 1


def _again(s, i, r, p, target):
    r.ready = True
    s.fought = False


def _swing(s, i, target):
    mine = C.find(s, target)[1]
    C.ask(s, i, "swing", "Big Swing", mine.id)


def _swing_options(s, q):
    rid = q.ctx[0]
    if not C.has(s, rid):
        return []
    return [(o.id, f"Big Swing: {C.named(s, rid)} hits their {C.named(s, o.id)}") for o in s.seats[1 - q.seat].floor
            if not sealed(o)] + [
        (C.SEATS[1 - q.seat], f"Big Swing: {C.named(s, rid)} hits their workshop")]


def _swing_do(s, q, pick):
    i, r = C.find(s, q.ctx[0])
    n = C.power(s, i, r)
    if pick in C.SEATS:
        C.hurt(s, 1 - i, n, r.card.name)
    else:
        C.hurt(s, 1 - i, C.strike(s, 1 - i, C.find(s, pick)[1], n, (i, r)), r.card.name)


C.ASKS["swing"] = C.Asking("What does it hit?", _swing_options, _swing_do)


def _melt(s, i, target):
    s.yard = [p for p in s.yard if p.id != target]
    s.seats[i].compute += 2


def _to_the_outside(s, i, target):
    r, p = C._holder(s, i, target)
    r.parts.remove(p)
    r.parts.append(p)
    p.dmg = 0
    r.turn += 2
    C.note(s, "moved out", robot=r.id, part=p.id)


def _other_mounts(s, i, r, p):
    return [o.id for o in s.seats[i].floor if o is not r and o.card.kind == C.CHASSIS and C.free_mounts(o) >= p.card.size]


def _move_over(s, i, r, p, target):
    C.lift(s, i, r, p)
    had = p.dmg
    C.weld(s, i, C.find(s, target)[1], p)
    p.dmg = had


def _over_options(s, q):
    new = q.ctx[0]
    if not C.has(s, new):
        return []
    room = C.free_mounts(C.find(s, new)[1])
    out = [(o.id, f"Heavy Assembly: take over the parts of {C.named(s, o.id)}") for o in s.seats[q.seat].floor
           if o.id != new and o.parts and sum(p.card.size for p in o.parts) <= room]
    return out + [("no", "Heavy Assembly: take over nothing")] if out else []


def _over_do(s, q, pick):
    if pick == "no":
        return
    old, new = C.find(s, pick)[1], C.find(s, q.ctx[0])[1]
    for p in list(old.parts):
        _move_over(s, q.seat, old, p, new.id)
    new.quick = True


C.ASKS["take over"] = C.Asking("Whose parts does it take over?", _over_options, _over_do)


def _more_next_turn(s, i, r, p, by):
    s.seats[i].bonus += 2


def _next_weapon(s, i, r, p):
    lib = s.seats[i].lib
    x = next((x for x in reversed(lib) if s.names[x].kind == C.WEAPON), None)
    if x is not None:
        lib.remove(x)
        s.seen[i] += 1
        C.weld(s, i, r, C.Piece(x, s.names[x]))


def _recoil(s, i, r, p):
    """What else is outermost comes off; the gun itself stays."""
    other = next((x for x in reversed(r.parts) if x is not p), None)
    if other is not None:
        r.parts.remove(other)
        s.off.append((other, i, r, None))
        C.note(s, "off", robot=r.id, part=other.id)


CARDS = (
    C.Card("FORGE-Δ", C.CORE, "forge", text="From the third part on a robot, each part costs 1 less.",
           on={"prices": _third_part}),
    # chassis
    chassis("Carbon-Steel Drudge", 2, 1, 6, 4, "A part that comes off it goes back to your hand, whoever took it off.",
            on={"keeps_parts": True}),
    chassis("Salvager-7", 2, 1, 4, 2, "Parts from the yard cost you nothing.",
            on={"prices": lambda s, i, holder, c, r, yard: -C.YARD_PRICE if yard else 0}),
    chassis("Smelter Frame", 3, 1, 6, 3, "When you weld a part on it, its chassis gets +1/+1 for good.",
            on={"welded_here": _grow}),
    chassis("Ironclad Foreman", 4, 2, 8, 2, "The first part you weld each turn costs 2 less.",
            on={"prices": _first_weld}),
    chassis("Foundryman", 4, 2, 8, 3, "When you build it, the next weapon in your deck is welded on it.",
            on={"build": _next_weapon}),
    chassis("Heavy Assembly", 5, 3, 11, 5, "When you build it, it may take over every part of one robot of yours, and "
            "then attack at once.", on={"build": lambda s, i, r, p: C.ask(s, i, "take over", "Heavy Assembly", r.id)}),
    chassis("Tungsten Walker", 7, 5, 12, 4, "Costs 1 less for each part in the yard.",
            on={"price": lambda s, i: -len(s.yard)}),
    chassis("Apex Hulk", 6, 5, 9, 3, "It may attack the turn you build it.", quick=True),
    # weapons
    weapon("Buzzsaw Arm", 1, 2, 1, "When its robot breaks another in a fight, it is ready again.",
           on={"wins": lambda s, i, r, p: setattr(r, "ready", True)}),
    weapon("BUZZSAW MK-III", 3, 5, 2, "Before its robot hits another, it cuts the outermost part off it.",
           on={"cuts": True}),
    weapon("Modular Railgun", 2, 3, 2, "", acts=(
        C.Act("Move it to another robot of yours", _move_over, targets=_other_mounts),)),
    weapon("Anvil Drone", 3, 4, 2, "Each time its robot attacks, +2 power for good.",
           on={"attacks": lambda s, i, r, p: setattr(p, "plus", p.plus + 2)}),
    weapon("Forge-Cannon", 4, 11, 3, "Each time its robot attacks, the outermost other part on it comes off.", size=2,
           on={"attacks": _recoil}),
    weapon("Apex Coilgun", 5, 6, 3, "What its robot gets through to the workshop is doubled.", size=2,
           on={"doubles": 2}),
    # armour and gadgets
    armour("Sacrificial Plating", 1, 0, 3, "When it comes off, you have 2 more compute next turn.",
           on={"comes_off": _more_next_turn}),
    armour("Tungsten Carapace", 3, 1, 8, "Their programs do nothing to its robot.", on={"sealed": True}),
    gadget("Lugnut Cradle", 1, 0, 3, "Its robot has two more mounts.", on={"mounts": 2}),
    gadget("Reactor Shell", 3, 2, 3, "", acts=(C.Act("Ready it, and you may attack again", _again, cost=3),)),
    # programs and machines
    program("Forge Stoke", 0, "Melt a part in the yard: 2 more compute this turn.", _melt, in_yard),
    program("Hammer-On", 1, "Take a part of a robot of yours to the outside. It is whole again, and the robot has +2 power "
            "this turn.", _to_the_outside, my_parts),
    program("Big Swing", 4, "A robot of yours hits a robot or the workshop with all its power. Nothing hits back.",
            _swing, my_robots),
    machine("Compounding Buttress", 3, "Your robot with the most parts has +3 power.", aura=_tallest),
)

DECKS = (
    C.DeckList("forge", "Forge", "FORGE-Δ", "One tall robot with every gun you own on it.", "Heavy Assembly", (
        *["Carbon-Steel Drudge"] * 2, *["Salvager-7"] * 3, *["Smelter Frame"] * 3, *["Ironclad Foreman"] * 2,
        *["Foundryman"] * 2, *["Heavy Assembly"] * 2, "Tungsten Walker", "Tungsten Walker", "Apex Hulk",
        "Apex Hulk", "Buzzsaw Arm", *["BUZZSAW MK-III"] * 2, *["Modular Railgun"] * 3, *["Anvil Drone"] * 2,
        *["Forge-Cannon"] * 2, *["Apex Coilgun"] * 2, *["Sacrificial Plating"] * 2, "Tungsten Carapace",
        "Tungsten Carapace", "Lugnut Cradle", "Reactor Shell", "Forge Stoke", "Hammer-On", "Big Swing",
        "Compounding Buttress")),
)
