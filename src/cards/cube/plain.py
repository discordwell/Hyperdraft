"""No colour: equipment, small machines, and the tokens."""
from src.cards.cube.green import fetch_land
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import TRICK

rule("Bonesplitter", stat=(attached(2, 0),))
rule("Skullclamp", Trigger("dies", lambda g, me, e: any(w.id == me.id for w in e["attached"]), draws(2)),
     stat=(attached(1, -1),))
rule("Loxodon Warhammer", stat=(attached(3, 0, "trample", "lifelink"),))
rule("Mind Stone", taps="C", acts=(Act("{1}", draws(1), tap=True, pay=sac_self, label="Sacrifice: draw a card"),))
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


rule("Triskelion", enters=lambda g, o, x: 3,
     acts=(Act("", lambda c: c.hurt(c.t(), 1), specs=(ANY,), pay=_one_counter, stops=TRICK,
               can=lambda g, me, seat: me.plus > 0, label="Remove a counter: 1 damage"),))


def _loot(c):
    if c.may("Draw a card, then discard one?"):
        c.draw(1)
        c.discard(1)


rule("Smuggler's Copter", attacks(_loot), Trigger("blocks", lambda g, me, e: e["id"] == me.id, _loot))

# tokens
rule("Clue", acts=(Act("{2}", draws(1), pay=sac_self, stops="end", label="Sacrifice: draw a card"),))
rule("Treasure", taps="WUBRG", makes="once")
