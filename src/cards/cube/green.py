"""Green: creatures that grow, a graveyard that fills, power four and what it earns."""
from collections import Counter

from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import ANYTIME, TRICK

rule("Llanowar Elves", taps="G")


def _two_counters(c):
    c.g.obj[c.me].plus -= 2
    c.g.vw = None


rule("Experiment One", acts=(Act("", regenerate, pay=_two_counters, stops=TRICK, label="Remove two counters: regenerate",
                                 can=lambda g, me, seat: me.plus >= 2 and not me.regen),))


def fetch_land(c):
    c.search_basic("bf")
    c.shuffle()


rule("Sakura-Tribe Elder", acts=(Act("", fetch_land, pay=sac_self, stops="blocks end stack", label="Sacrifice: find a basic land"),))
rule("Imperious Perfect", acts=(Act("{G}", tokens("Elf Warrior"), tap=True, stops="end", label="Create an Elf Warrior"),),
     stat=(team(1, 1, others=True, ok=lambda o: named(o, "Elf")),))
rule("Elvish Visionary", etb(draws(1)))


def _ooze(c):
    if c.t() is None:
        return
    was_creature = c.g.obj[c.t()].card.creature
    from src.engine.draft_core import put_card
    put_card(c.g, c.t(), "exile")
    if was_creature:
        c.put(c.me if c.src else None)
        c.gain(1)


rule("Scavenging Ooze", acts=(Act("{G}", _ooze, specs=(Spec(lambda g, s, src, o: True, where="grave",
                                                            label="Exile a card from a graveyard"),), label="Exile a card",
                                       stops="stack blocks end"),))
rule("Strangleroot Geist")
rule("Eternal Witness", etb(lambda c: c.to_hand(c.t()), grave(lambda card: True, "A card in your graveyard", optional=True)))
rule("Thrashing Brontodon", acts=(Act("{1}", lambda c: c.destroy(c.t()), pay=sac_self, stops="stack blocks end", specs=(aim(
    lambda g, s, src, o: "Artifact" in o.card.types or "Enchantment" in o.card.types, "Target artifact or enchantment"),),
    label="Sacrifice: destroy an artifact or enchantment"),))

UP_TO = aim(lambda g, s, src, o: is_creature(o), "+1/+1 counter on up to two creatures", good=True, optional=True)


def _two_grow(c):
    for i in c.tg:
        c.put(i)


rule("Rishkar, Peema Renegade", etb(_two_grow, UP_TO, UP_TO), makes="counters")


def _fright(g, o):
    n = in_grave(g, o.owner if o.zone != "bf" else o.ctl, lambda card: card.creature)
    return n, n


rule("Splinterfright", my("upkeep", lambda c: c.mill(2)), pt=_fright)
rule("Steel Leaf Champion")
rule("Penumbra Spider", dies(tokens("Spider")))
rule("Briarhorn", etb(lambda c: c.pump(c.t(), 3, 3), GOOD), stops="attack blocks end")
rule("Armorcraft Judge", etb(lambda c: c.draw(sum(1 for o in creatures(c.g, c.ctl) if o.plus))))


def _wolves(c):
    c.token("Wolf", in_grave(c.g, c.ctl, lambda card: card.creature), tapped=True, attacking=True)


rule("Kessig Cagebreakers", attacks(_wolves))
rule("Thragtusk", etb(lambda c: c.gain(5)), Trigger("leaves", lambda g, me, e: e["o"].id == me.id, tokens("Beast")))


def _spread(c):
    goes = Counter()
    for n in range(4):
        one = c.pick(c.team(), f"Counter {n + 1} of 4 goes on")
        if one is not None:
            goes[one] += 1
            c.g.obj[one].plus += 1      # seen at once; they are put there together, once it is known how many each gets
            c.g.vw = None
    for one, n in goes.items():
        c.g.obj[one].plus -= n
        c.put(one, n)


rule("Verdurous Gearhulk", etb(_spread))


def _home(c):
    if c.g.obj[c.me].zone == "grave":
        c.to_hand(c.me)


rule("Rancor", Trigger("leaves", lambda g, me, e: e["o"].id == me.id and e["to"] == "grave", _home),
     aura=GOOD, stat=(attached(2, 0, "trample"),))


def fight(c, a, b):
    if a is None or b is None:
        return
    g = c.g
    first, second = g.obj[a], g.obj[b]
    va, vb = seen(g, a), seen(g, b)
    hurt(g, first, va.kw, b, va.p)
    hurt(g, second, vb.kw, a, vb.p)


rule("Prey Upon", **spell(lambda c: fight(c, c.t(0), c.t(1)), MINE, THEIRS))


def _ram(c):
    a, b = c.t(0), c.t(1)
    if a is None or b is None:
        return
    g = c.g
    v, victim = seen(g, a), g.obj[b]
    lethal = 1 if "deathtouch" in v.kw else max(0, seen(g, b).t - victim.dmg)
    over = max(0, v.p - lethal) if "trample" in v.kw else 0
    hurt(g, g.obj[a], v.kw, b, v.p - over)
    hurt(g, g.obj[a], v.kw, ("p1", "p2")[victim.ctl], over)


rule("Ram Through", **spell(_ram, MINE, THEIRS, stops=ANYTIME))
rule("Travel Preparations", **spell(_two_grow, UP_TO, UP_TO))


def _overrun(c):
    for i in c.team():
        c.pump(i, 3, 3, "trample")


rule("Overrun", **spell(_overrun))


def _beasts(g, *who):
    return any(named(o, "Beast") for o in creatures(g, who[-1]))


rule("Ravenous Baloth", acts=(Act("", lambda c: c.gain(4), pay=lambda c: c.sacrifice(lambda o: named(o, "Beast")), can=_beasts,
                                  stops=TRICK, label="Sacrifice a Beast: gain 4 life"),))
rule("Managorger Hydra", Trigger("cast", lambda g, me, e: True, lambda c: c.put(c.me if c.src else None)))
rule("Call of the Herd", **spell(tokens("Elephant")))
rule("Thornweald Archer")
rule("Merfolk Branchwalker", etb(explore))


def _explore_twice(c):
    explore(c)
    explore(c)


rule("Jadelight Ranger", etb(_explore_twice))


rule("Deadbridge Goliath")


def _others_grow(c):
    for o in creatures(c.g, c.ctl):
        if o.plus and o.id != c.me:
            c.put(o.id)


rule("Renegade Krasis", Trigger("evolved", lambda g, me, e: e["id"] == me.id, _others_grow))
rule("Crocanura")
rule("Elephant Guide", Trigger("dies", lambda g, me, e: any(w.id == me.id for w in e["attached"]), tokens("Elephant")),
     aura=GOOD, stat=(attached(3, 3),))


def _confront(c):
    c.pump(c.t(0), 1, 2)
    fight(c, c.t(0), c.t(1))


rule("Epic Confrontation", **spell(_confront, MINE, THEIRS))
rule("Tireless Tracker", Trigger("enters", lambda g, me, e: e["o"].card.land and e["ctl"] == me.ctl, tokens("Clue")),
     Trigger("sacrificed", lambda g, me, e: e["seat"] == me.ctl and e["o"].card.name == "Clue",
             lambda c: c.put(c.me if c.src else None)))
rule("Affectionate Indrik", etb(lambda c: fight(c, c.me if c.src else None, c.t()), aim(
    lambda g, s, src, o: is_creature(o) and o.ctl != s, "It fights a creature of theirs", optional=True)))
