"""Red: goblins that pay with their lives, spells that leave something behind, big things that hit now."""
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import ANYTIME, TRICK, _creature


def burn(n):
    return lambda c: c.hurt(c.t(), n)


rule("Monastery Swiftspear")
rule("Mogg Fanatic", acts=(Act("", burn(1), specs=(ANY,), pay=sac_self, stops=TRICK, label="Sacrifice: 1 damage"),))


def _bushwhack(c):
    for i in c.team():
        c.pump(i, 1, 0, "haste")


rule("Goblin Bushwhacker", Trigger("enters", lambda g, me, e: e["id"] == me.id and me.kicked, _bushwhack))
rule("Young Pyromancer", magecraft(tokens("Elemental")))
rule("Electrostatic Infantry", magecraft(lambda c: c.put(c.me if c.src else None)))


def _gone(c):
    if c.g.obj[c.data].zone == "bf":
        c.exile(c.data)


def _ragavan(c):
    for i in c.token("Ragavan", tapped=True, attacking=True):
        c.later("end of combat", _gone, i)


rule("Kari Zev, Skyship Raider", attacks(_ragavan))
rule("Bloodrage Brawler", etb(lambda c: c.discard(1)))
rule("Viashino Pyromancer", etb(burn(2), PLAYER))


def _warboss(c):
    for i in c.token("Goblin"):
        c.pump(i, 0, 0, "haste")
        c.g.obj[i].marks |= {"must attack"}


rule("Legion Warboss", my("combat", _warboss))
rule("Guttersnipe", magecraft(lambda c: c.hurt(("p1", "p2")[c.foe], 2)))


def _raider(c):
    got = c.pick(c.g.hand[c.ctl], "Discard a card to draw one?", optional=True)
    if got is not None:
        from src.engine.draft_core import note, put_card
        put_card(c.g, got, "grave")
        note(c.g, "discard", c.ctl, got)
        c.draw(1)


rule("Keldon Raider", etb(_raider))
rule("Flametongue Kavu", etb(burn(4), CREATURE))
rule("Beetleback Chief", etb(tokens("Goblin", 2)))


def _a_goblin(c):
    c.sacrifice(lambda o: named(o, "Goblin"), "Sacrifice a Goblin")


rule("Siege-Gang Commander", etb(tokens("Goblin", 3)),
     acts=(Act("{1}{R}", burn(2), specs=(ANY,), pay=_a_goblin, stops=TRICK, label="Sacrifice a Goblin: 2 damage",
               can=lambda g, me, seat: any(named(o, "Goblin") for o in mine(g, seat))),))
rule("Charging Monstrosaur")


def borrow(c):
    c.steal(c.t())
    c.tap(c.t(), False)
    c.pump(c.t(), 0, 0, "haste")


rule("Zealous Conscripts", etb(borrow, aim(lambda g, s, src, o: True, "Target permanent")))


rule("Glorybringer", attacks(burn(4), aim(lambda g, s, src, o: is_creature(o) and o.ctl != s and not named(o, "Dragon"),
                                        "Exert: 4 damage to a creature of theirs", optional=True)), makes="exert")
rule("Burst Lightning", **spell(lambda c: c.hurt(c.t(), 4 if c.kick else 2), ANY, stops=ANYTIME))
rule("Flame Slash", **spell(burn(4), CREATURE))


def _arc(c):
    c.hurt(c.t(0), 2)
    c.hurt(c.t(1), 1)


rule("Arc Trail", **spell(_arc, Spec(_creature, players=True, label="2 damage to"),
                          Spec(_creature, players=True, label="1 damage to"), distinct=True))
rule("Fling", **spell(lambda c: c.hurt(c.t(), c.data.p), ANY, stops=TRICK, pay=sac_creature, can=has_creature))
rule("Claim the Firstborn", **spell(borrow, aim(lambda g, s, src, o: is_creature(o) and mv(o) <= 3,
                                                "Target creature that costs 3 or less")))
rule("Hordeling Outburst", **spell(tokens("Goblin", 3)))


def _looting(c):
    c.draw(2)
    c.discard(2)


rule("Faithless Looting", **spell(_looting))
rule("Goblin Bombardment", acts=(Act("", burn(1), specs=(ANY,), pay=sac_creature, stops=TRICK, can=has_creature,
                                     label="Sacrifice a creature: 1 damage"),))


def _rage(c):
    c.pump(c.t(), 0, 0, "double strike")
    if any(seen(c.g, i).p >= 4 for i in c.team()):
        c.pump(c.t(), 0, 0, "trample")


rule("Temur Battle Rage", **spell(_rage, GOOD, stops="blocks"))
rule("Banefire", **spell(lambda c: c.hurt(c.t(), c.x), ANY, uncounterable=lambda it: it.x >= 5))
rule("Impact Tremors", arrives(lambda g, me, o: o.ctl == me.ctl, lambda c: c.hurt(("p1", "p2")[c.foe], 1)))
rule("Goblin Instigator", etb(tokens("Goblin")))
rule("Thermo-Alchemist", magecraft(lambda c: c.tap(c.me if c.src else None, False)),
     acts=(Act("", lambda c: c.hurt(("p1", "p2")[c.foe], 1), tap=True, stops="end", label="1 damage to them"),))
rule("Lightning Bolt", **spell(burn(3), ANY, stops=ANYTIME))


def _cannonade(c):
    for i in [o.id for seat in (0, 1) for o in creatures(c.g, seat) if not named(o, "Pirate")]:
        c.hurt(i, 2)


rule("Fiery Cannonade", **spell(_cannonade, stops="attack blocks end"))


def _an_artifact(c):
    c.sacrifice(lambda o: "Artifact" in o.card.types, "Sacrifice an artifact")


def _artifact_to_spare(g, me, seat):
    """A Treasure that has to make some of the mana is gone, and is no artifact to sacrifice for the rest."""
    cost = me.card.acts[0].cost
    return any("Artifact" in o.card.types and (o.card.makes != "once" or can_pay(g, seat, cost, without=(o.id,)))
               for o in mine(g, seat))


rule("Pia and Kiran Nalaar", etb(tokens("Thopter", 2)),
     acts=(Act("{2}{R}", burn(2), specs=(ANY,), pay=_an_artifact, stops=TRICK, label="Sacrifice an artifact: 2 damage",
               can=_artifact_to_spare),))
rule("Hellrider", Trigger("attacks", lambda g, me, e: g.obj[e["id"]].ctl == me.ctl, lambda c: c.hurt(("p1", "p2")[c.foe], 1)))
rule("Kiln Fiend", magecraft(lambda c: c.pump(c.me if c.src else None, 3, 0)))


def _sun(c):
    c.hurt(c.t(0), 3)
    c.hurt(c.t(1), 3)


rule("Burning Sun's Avatar", etb(_sun, OPPONENT, aim(_creature, "3 damage to a creature too", optional=True)))
