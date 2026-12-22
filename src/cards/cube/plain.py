"""No colour: equipment, small machines, and the tokens."""
from src.cards.cube.green import fetch_land
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import TRICK

rule("Bonesplitter", stat=(attached(2, 0),))
rule("Skullclamp", Trigger("dies", lambda g, me, e: any(w.id == me.id for w in e["attached"]), draws(2)),
     stat=(attached(1, -1),))
rule("Loxodon Warhammer", stat=(attached(3, 0, "trample", "lifelink"),))
rule("Bottle Gnomes", acts=(Act("", lambda c: c.gain(3), pay=sac_self, stops=TRICK, label="Sacrifice: gain 3 life"),))
rule("Perilous Myr", dies(lambda c: c.hurt(c.t(), 2), ANY))


def _land(c):
    if c.may("Search for a basic land?"):
        fetch_land(c)


def _card(c):
    if c.may("Draw a card?"):
        c.draw(1)


rule("Solemn Simulacrum", etb(_land), dies(_card))
rule("Hangarback Walker", Trigger("dies", lambda g, me, e: e["o"].id == me.id and me.plus > 0,
                                  lambda c: c.token("Thopter", c.ev["o"].plus)),
     enters=lambda g, o, x: x,
     acts=(Act("{1}", lambda c: c.put(c.me if c.src else None), tap=True, stops="end", label="+1/+1 counter"),))


def _one_counter(c):
    c.g.obj[c.me].plus -= 1
    c.g.vw = None


PING = Act("", lambda c: c.hurt(c.t(), 1), specs=(ANY,), pay=_one_counter, stops=TRICK,
           can=lambda g, me, seat: me.plus > 0, label="Remove a counter: 1 damage")
rule("Triskelion", enters=lambda g, o, x: 3, acts=(PING,))
rule("Walking Ballista", enters=lambda g, o, x: x,
     acts=(PING, Act("{4}", lambda c: c.put(c.me if c.src else None), stops="end", label="+1/+1 counter")))


def _loot(c):
    if c.may("Draw a card, then discard one?"):
        c.draw(1)
        c.discard(1)


rule("Smuggler's Copter", attacks(_loot), Trigger("blocks", lambda g, me, e: e["id"] == me.id, _loot))
rule("Ornithopter")


def _eye(c):
    if c.may("Search for a basic land?"):
        c.search_basic("hand")
        c.shuffle()


rule("Pilgrim's Eye", etb(_eye))
rule("Filigree Familiar", etb(lambda c: c.gain(2)), dies(draws(1)))
rule("Alloy Myr", taps="WUBRG")
rule("Vulshok Morningstar", stat=(attached(2, 2),))
rule("Sylvok Lifestaff", Trigger("dies", lambda g, me, e: any(w.id == me.id for w in e["attached"]), lambda c: c.gain(3)),
     stat=(attached(1, 0),))
rule("Juggernaut")


def _two_lands(c):
    if c.search_basic("bf") is not None:
        c.search_basic("bf", "Find a second one")
    c.shuffle()


rule("Burnished Hart", acts=(Act("{3}", _two_lands, pay=sac_self, stops="end blocks", label="Sacrifice: find two basic lands"),))


def _sphere(c):
    able = [o.id for o in mine(c.g, c.ctl) if named(o, "Myr") and not o.tapped]
    n = int(c.choose([("mode", f"{k} Myr tapped") for k in range(len(able), -1, -1)], "Tap how many Myr?")[1].split()[0]) if able else 0
    for i in able[:n]:
        c.tap(i)
    if n:
        c.pump(c.me if c.src else None, n, 0)
        c.hurt(("p1", "p2")[c.foe], n)


rule("Myr Battlesphere", etb(tokens("Myr", 4)), attacks(_sphere))
rule("Meteor Golem", etb(lambda c: c.destroy(c.t()), aim(lambda g, s, src, o: o.ctl != s and not o.card.land,
                                                         "Target nonland permanent of theirs")))

# tokens
rule("Clue", acts=(Act("{2}", draws(1), pay=sac_self, stops="end", label="Sacrifice: draw a card"),))
rule("Treasure", taps="WUBRG", makes="once")
