"""Cards that lie in no pack any more: each made room for one with a better job (2026-12-22). They are kept whole, for
only the owner takes a card away. Back into the packs: take ``bench`` off its entry in ``cards.json`` and ``bench:`` off
its line in ``scripts/cube/names.txt``."""
from src.cards.cube.blue import look_for, may_draw
from src.cards.cube.gold import _creature_card
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import ANYTIME, TRICK

# black
rule("Marauding Blight-Priest", gains(lambda c: c.lose(1)))
rule("Gravedigger", etb(lambda c: c.to_hand(c.t()), grave(lambda card: card.creature, "A creature card in your graveyard",
                                                          optional=True)))


def _bolas(c):
    was = c.sacrifice(lambda o: is_creature(o) and o.id != c.me, "Sacrifice another creature")
    if was is not None:
        n = c.data.p
        c.gain(n)
        c.draw(max(0, n))


rule("Disciple of Bolas", etb(_bolas))


def _bones(c):
    c.scry(2)
    c.draw(2)
    c.lose(2, c.ctl)


rule("Read the Bones", **spell(_bones))

# green
rule("Satyr Wayfinder", etb(look_for(4, lambda card: card.land, "Take a land", "grave")))
rule("Reclamation Sage", etb(lambda c: c.destroy(c.t()), aim(
    lambda g, s, src, o: "Artifact" in o.card.types or "Enchantment" in o.card.types,
    "Destroy an artifact or enchantment", optional=True)))
rule("Briarpack Alpha", etb(lambda c: c.pump(c.t(), 2, 2), GOOD), stops="attack blocks end")


def _strong(g, seat):
    return any(seen(g, o.id).p >= 4 for o in creatures(g, seat))


rule("Garruk's Uprising", Trigger("enters", lambda g, me, e: e["id"] == me.id and _strong(g, me.ctl), draws(1)),
     arrives(lambda g, me, o: o.ctl == me.ctl and seen(g, o.id).p >= 4, draws(1)), stat=(team(0, 0, "trample"),))
rule("Hardened Scales", makes="counter+1")


def _monstrous(c):
    if c.src is not None and "monstrous" not in c.src.marks:
        c.src.marks |= {"monstrous"}
        c.put(c.me, 4)


rule("Nessian Asp", acts=(Act("{6}{G}", _monstrous, stops="end blocks", label="Monstrosity 4",
                              can=lambda g, me, seat: "monstrous" not in me.marks),))


def _beast(c):
    seat = c.g.obj[c.t()].ctl
    c.destroy(c.t())
    c.token("Beast", ctl=seat)


rule("Beast Within", **spell(_beast, aim(lambda g, s, src, o: True, "Target permanent"), stops=ANYTIME))

# two colours
rule("Rhythm of the Wild", makes="riot")
rule("Rhizome Lurcher", enters=lambda g, o, x: in_grave(g, o.ctl, _creature_card))


def _izoni(c):
    c.gain(1)
    c.draw(1)


rule("Izoni, Thousand-Eyed", etb(lambda c: c.token("Insect", in_grave(c.g, c.ctl, _creature_card))),
     acts=(Act("{B}{G}", _izoni, pay=sac_another, can=has_another, stops=TRICK, label="Sacrifice another creature: draw a card"),))


def _fathom(c):
    for _ in range(c.ev["n"]):
        may_draw(c)


rule("Fathom Mage", Trigger("counters", lambda g, me, e: e["id"] == me.id, _fathom))


def _blightning(c):
    if c.t() is not None:
        c.hurt(c.t(), 3)
        c.discard(2, seat_of(c.t()))


rule("Blightning", **spell(_blightning, PLAYER))


def _spores(c):
    c.mill(3)
    lands = [i for i in c.g.grave[c.ctl] if c.g.obj[i].card.land]
    one = c.pick(lands, "A land goes on top of your library", optional=True) if lands else None
    if one is not None:
        put_card(c.g, one, "lib")


rule("Glowspore Shaman", etb(_spores))
rule("Skyknight Legionnaire")
