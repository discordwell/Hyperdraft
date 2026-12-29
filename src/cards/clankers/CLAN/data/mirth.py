"""MIRTHBOT-1: the parade. Many small robots, and drones: parts that stand on their own, climb onto a robot and off it."""
from __future__ import annotations

from src.cards.clankers.CLAN.data.kit import maker, my_robots
from src.engine import clankers_core as C

_ = maker("mirth")
chassis, weapon, armour, gadget, program, machine = (_[k] for k in (
    "chassis", "weapon", "armour", "gadget", "program", "machine"))


def _climbs_out(s, i, r, p, gone):
    if gone.card.name != "Tinkerling":
        C.build(s, i, C.card("Tinkerling"), out_of=gone)


def _loose_options(s, q):
    new = q.ctx[0]
    if not C.has(s, new):
        return []
    r = C.find(s, new)[1]
    out = [(p.id, f"Mass-Production Line: the new Tinkerling gets {C.named(s, p.id)} from the yard") for p in s.yard
           if p.card.size <= C.free_mounts(r)]
    return out + [("no", "Mass-Production Line: the new Tinkerling gets nothing")] if out else []


def _loose_do(s, q, pick):
    if pick != "no":
        p = next(p for p in s.yard if p.id == pick)
        s.yard.remove(p)
        C.weld(s, q.seat, C.find(s, q.ctx[0])[1], p)


C.ASKS["fit out"] = C.Asking("Which part from the yard does the new Tinkerling get?", _loose_options, _loose_do)


def _line(s, i, r, p):
    C.ask(s, i, "fit out", "Mass-Production Line", C.build(s, i, C.card("Tinkerling")).id)


def _tinker(n):
    def on(s, i, r=None, p=None):
        for _k in range(n):
            C.build(s, i, C.card("Tinkerling"))
    return on


def _hum(s, i, holder, r):
    return (r is not holder) + bool(r.parts)


def _crowd(s, i, r, p):
    r.turn += len(s.sent) - 1


def _all_ready(s, i, target):
    for r in s.seats[i].floor:
        r.ready = True
    s.fought = False


def _joybomb(s, i, target):
    r = C.find(s, target)[1]
    r.dmg = r.card.body + r.extra
    for o in s.seats[i].floor:
        if o is not r:
            o.turn += 2


def _wake(s, i, r, p, new):
    new.quick = True


def _party(s, i, r, p, gone):
    C.hurt(s, 1 - i, 1, "Joyful Walker", fires=r.id)


def _cheer(s, i, r, p, new):
    for o in s.seats[i].floor:
        if o is not r:
            o.turn += 1


def _scouted(s, i, r, p, n):
    if r.card.kind == C.CHASSIS:
        s.seats[i].bonus += 1


def _climbed(s, i, r, p):
    r.ready = True


def _wake_one(s, i, r, p):
    tired = _tired(s, i, r.id)
    if len(tired) == 1:
        C.find(s, tired[0])[1].ready = True
    elif tired:
        C.ask(s, i, "wake one", "Sparkbot", r.id)


def _tired(s, i, new):
    return [o.id for o in s.seats[i].floor if not o.ready and o.id != new]


def _wake_do(s, q, pick):
    C.find(s, pick)[1].ready = True


C.ASKS["wake one"] = C.Asking("Which robot is ready again?", lambda s, q: [
    (x, f"Sparkbot: {C.named(s, x)} is ready again") for x in _tired(s, q.seat, q.ctx[0])], _wake_do)


# Three new players spent their last compute on a Module or a Sparkbot to attack with a robot just built, or a second time (2026-12-29).
RESTS = "One built this turn still rests."
BLOCKS = "It gives no second attack, and one built this turn still rests."
DRONE = "Drone: a part that can be built alone for 1 more and then attack at once, and climb on and off a robot once a turn."  # last: what only this one does comes first

CARDS = (
    C.Card("MIRTHBOT-1", C.CORE, "mirth", text="A Tinkerling climbs out of each robot of yours that breaks, "
           "unless it was one itself.", on={"ally_breaks": _climbs_out}),
    # chassis
    chassis("Tinkerling", 1, 1, 1, 1),
    chassis("Sparkbot", 1, 2, 2, 1, "When you build it, another robot of yours is ready again. " + BLOCKS, on={"build": _wake_one}),
    chassis("Whirring Initiate", 1, 1, 1, 1, "When you build it, draw a card if you have another robot.",
            on={"build": lambda s, i, r, p: C.draw(s, i, 1) if len(s.seats[i].floor) > 1 else None}),
    chassis("Linked Crawler", 2, 0, 2, 1, "+1 power for each other robot of yours.",
            on={"power": lambda s, i, r, p: len(s.seats[i].floor) - 1}),
    chassis("Magenta Buzzer", 2, 3, 1, 1, "Only a robot with no parts can block it.",
            on={"dodges": lambda s, a, b: bool(b.parts)}),
    chassis("Affection-Bot", 2, 1, 4, 2, "When a part is welded on it, or a drone climbs onto it, your other robots have "
            "+1 power this turn.", on={"welded_here": _cheer}),
    chassis("Skitterswarm", 3, 1, 2, 1, "When you build it, build two Tinkerlings.", on={"build": _tinker(2)}),
    chassis("Crowd Marcher", 3, 3, 4, 1, "When it attacks, +1 power for each robot attacking beside it.",
            on={"attacks": _crowd}),
    chassis("Joyful Walker", 3, 2, 5, 1, "When another robot of yours breaks, their workshop loses 1.",
            on={"ally_breaks": _party}),
    chassis("Quickforge Drudge", 3, 2, 5, 1, "Robots you build may attack at once.", on={"built": _wake}),
    chassis("Hum-Swarm Alpha", 4, 2, 6, 2, "Your other robots have +1 power. Any robot of yours that carries a part has +1 power.",
            on={"aura": _hum}),
    # drones
    weapon("Joybuzzer", 1, 2, 1, DRONE, drone=True),
    weapon("Scout Drone", 1, 1, 2, "When a robot it rides on gets through to the workshop, you have "
           "1 more compute next turn. " + DRONE, drone=True, on={"through": _scouted}),
    weapon("Tickle-Saw", 2, 3, 1, "Before its robot fights another, it cuts the outermost part off it. " + DRONE,
           drone=True, on={"cuts": True}),
    gadget("Affection Module", 1, 1, 2, "When it is welded on a robot, that robot is ready again. " + BLOCKS + " " + DRONE, drone=True,
           on={"weld": _climbed}),
    # programs and machines
    program("Joybomb", 2, "Break a robot of yours. Your other robots have +2 power this turn.", _joybomb, my_robots),
    program("Swarm Surge", 3, "Your robots are ready again, and you may attack again this turn. " + RESTS, _all_ready),
    machine("Mass-Production Line", 2, "When you set it up, and at the start of each turn of yours, build a Tinkerling, "
            "with a part from the yard on it if you like.", **{"set up": _line, "start": _line}),
)

DECKS = (
    C.DeckList("mirth", "Mirth", "MIRTHBOT-1", "Builds many small robots that make each other stronger, and attacks with all of them at once.",
               "Hum-Swarm Alpha", (
        *["Sparkbot"] * 3, *["Whirring Initiate"] * 3, *["Linked Crawler"] * 2, *["Magenta Buzzer"] * 3,
        *["Affection-Bot"] * 2, *["Skitterswarm"] * 3, *["Crowd Marcher"] * 2, *["Joyful Walker"] * 2,
        *["Quickforge Drudge"] * 2, *["Hum-Swarm Alpha"] * 3, *["Joybuzzer"] * 3, *["Scout Drone"] * 2,
        *["Tickle-Saw"] * 2, *["Affection Module"] * 2, *["Joybomb"] * 2, *["Swarm Surge"] * 2,
        *["Mass-Production Line"] * 2)),
)
