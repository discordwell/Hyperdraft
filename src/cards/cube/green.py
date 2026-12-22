"""Green: creatures that grow, a graveyard that fills, power four and what it earns."""
from src.cards.cube.blue import look_for
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import ANYTIME, TRICK

rule("Llanowar Elves", taps="G")


def _two_counters(c):
    c.g.obj[c.me].plus -= 2
    c.g.vw = None


def _shield(c):
    if c.src is not None:
        c.src.regen += 1


rule("Experiment One", acts=(Act("", _shield, pay=_two_counters, stops=TRICK, label="Remove two counters: regenerate",
                                 can=lambda g, me, seat: me.plus >= 2 and not me.regen),))


def fetch_land(c):
    c.search_basic("bf")
    c.shuffle()


rule("Sakura-Tribe Elder", acts=(Act("", fetch_land, pay=sac_self, stops="blocks end stack", label="Sacrifice: find a basic land"),))
rule("Satyr Wayfinder", etb(look_for(4, lambda card: card.land, "Take a land", "grave")))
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
                                                            label="Exile a card from a graveyard"),), label="Exile a card"),))
rule("Strangleroot Geist")
rule("Eternal Witness", etb(lambda c: c.to_hand(c.t()), grave(lambda card: True, "A card in your graveyard", optional=True)))
rule("Reclamation Sage", etb(lambda c: c.destroy(c.t()), aim(
    lambda g, s, src, o: "Artifact" in o.card.types or "Enchantment" in o.card.types,
    "Destroy an artifact or enchantment", optional=True)))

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
rule("Briarpack Alpha", etb(lambda c: c.pump(c.t(), 2, 2), GOOD), stops="attack blocks end")
rule("Armorcraft Judge", etb(lambda c: c.draw(sum(1 for o in creatures(c.g, c.ctl) if o.plus))))


def _wolves(c):
    c.token("Wolf", in_grave(c.g, c.ctl, lambda card: card.creature), tapped=True, attacking=True)


rule("Kessig Cagebreakers", attacks(_wolves))
rule("Thragtusk", etb(lambda c: c.gain(5)), Trigger("leaves", lambda g, me, e: e["o"].id == me.id, tokens("Beast")))


def _spread(c):
    for n in range(4):
        c.put(c.pick(c.team(), f"Counter {n + 1} of 4 goes on"))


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
rule("Blossoming Defense", **spell(lambda c: c.pump(c.t(), 2, 2, "hexproof"), MINE, stops=TRICK))
rule("Travel Preparations", **spell(_two_grow, UP_TO, UP_TO))


def _cultivate(c):
    if c.search_basic("bf", "One comes onto the battlefield tapped") is not None:
        c.search_basic("hand", "The other goes to your hand")
    c.shuffle()


rule("Cultivate", **spell(_cultivate))


def _overrun(c):
    for i in c.team():
        c.pump(i, 3, 3, "trample")


rule("Overrun", **spell(_overrun))


def _strong(g, seat):
    return any(seen(g, o.id).p >= 4 for o in creatures(g, seat))


rule("Garruk's Uprising", Trigger("enters", lambda g, me, e: e["id"] == me.id and _strong(g, me.ctl), draws(1)),
     arrives(lambda g, me, o: o.ctl == me.ctl and seen(g, o.id).p >= 4, draws(1)), stat=(team(0, 0, "trample"),))
rule("Hardened Scales", makes="counter+1")
rule("Call of the Herd", **spell(tokens("Elephant")))
