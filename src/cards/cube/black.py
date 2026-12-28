"""Black: creatures worth more dead, a graveyard to draw on, small teeth that gain life."""
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import ANYTIME, TRICK
from src.engine.draft_core import legal_targets

GRAVE_CREATURE = grave(lambda card: card.creature, "A creature card in your graveyard")

rule("Carrion Feeder", acts=(Act("", lambda c: c.put(c.me if c.src else None), pay=sac_creature, stops=TRICK,
                                 label="Sacrifice a creature: +1/+1 counter"),))
rule("Changeling Outcast")


def _artist(c):
    if c.t() is not None:
        c.lose(1, seat_of(c.t()))
    c.gain(1)


rule("Blood Artist", Trigger("dies", lambda g, me, e: True, _artist, (PLAYER,)))


def _ghast(c):
    if c.item.tg[0] is None:
        c.token("Treasure")
    else:
        c.pump(c.t(), -1, -1)


rule("Shambling Ghast", dies(_ghast, aim(lambda g, s, src, o: is_creature(o) and o.ctl != s, "-1/-1 on a creature of theirs",
                                        optional="a Treasure instead")))


def _rise(c):
    if c.g.obj[c.me].zone == "grave":
        c.enter(c.me, c.g.obj[c.me].owner, tapped=True)


rule("Reassembling Skeleton", acts=(Act("{1}{B}", _rise, zone="grave", stops="end", label="Return it to the battlefield tapped"),))


def _forget(c):
    hand = c.g.hand[1 - c.ctl]
    if hand:
        one = rng(c.g).choice(hand)
        put_card(c.g, one, "grave")
        note(c.g, "discard", 1 - c.ctl, one)
        c.g.peeks[c.ctl] += 1   # picked by chance out of a hidden hand


rule("Hypnotic Specter", Trigger("hits player", lambda g, me, e: e["id"] == me.id, _forget))


def _vulture(c):
    c.gain(sum(1 for i in c.mill(4) if c.g.obj[i].card.creature))


rule("Gorging Vulture", etb(_vulture))


def _reaper(c):
    c.hurt(("p1", "p2")[c.ctl], 1)
    c.draw(1)


rule("Midnight Reaper", Trigger("dies", lambda g, me, e: e["ctl"] == me.ctl and not e["o"].token, _reaper))


def _rager(c):
    c.draw(1)
    c.lose(1, c.ctl)


rule("Phyrexian Rager", etb(_rager))


def _raise(c):
    if c.t() is not None:
        put_card(c.g, c.t(), "exile")
        c.token("Zombie")


rule("Cemetery Reaper", stat=(team(1, 1, others=True, ok=lambda o: named(o, "Zombie")),), acts=(
    Act("{2}{B}", _raise, tap=True, stops="attack end", label="Exile a creature card: a Zombie",
        specs=(Spec(lambda g, s, src, o: o.card.creature, where="grave", label="A creature card in a graveyard"),)),))
rule("Ravenous Chupacabra", etb(lambda c: c.destroy(c.t()), THEIRS))


def _toll(c):
    if c.t() is not None:
        seat = seat_of(c.t())
        one = c.pick([o.id for o in creatures(c.g, seat)], "Sacrifice a creature", seat=seat)
        if one is not None:
            sacrifice(c.g, one)


def _could_be_me(g, seat):
    """Whether a death on one's own side is something to want: somebody gains by it, comes back, or was only borrowed."""
    return any(o.ctl == seat and ("dies" in o.card.on or o.owner != seat or is_creature(o) and "undying" in seen(g, o.id).kw)
               for o in (g.obj[i] for i in g.bf))


rule("Gatekeeper of Malakir", Trigger("enters", lambda g, me, e: e["id"] == me.id and me.kicked, _toll,
                                      (Spec(players=_could_be_me, label="Target player"),)))


def _gary(c):
    n = sum(1 for o in mine(c.g, c.ctl) for pip in o.card.cost.pips if "B" in pip)
    c.lose(n)
    c.gain(n)


rule("Gray Merchant of Asphodel", etb(_gary))
rule("Okiba-Gang Shinobi", connects(lambda c: c.discard(2, c.foe)))
rule("Throat Slitter", connects(lambda c: c.destroy(c.t()), aim(
    lambda g, s, src, o: is_creature(o) and o.ctl != s and "B" not in o.card.colors, "target nonblack creature that player controls")))
rule("Gurmag Angler")
rule("Grave Titan", etb(tokens("Zombie", 2)), attacks(tokens("Zombie", 2)))


def _push(c):
    most = 4 if c.g.left[c.ctl] else 2
    if mv(c.g.obj[c.t()]) <= most:
        c.destroy(c.t())


rule("Fatal Push", **spell(_push, aim(lambda g, s, src, o: is_creature(o) and mv(o) <= (4 if g.left[s] else 2),
                                      "Target creature that costs 2 or less (4 if something of yours left)"), stops=ANYTIME))


def _slip(c):
    n = -13 if c.g.died else -1
    c.pump(c.t(), n, n)


rule("Tragic Slip", **spell(_slip, CREATURE, stops=ANYTIME))
rule("Village Rites", **spell(draws(2), stops=TRICK, pay=sac_creature, can=has_creature))
rule("Doom Blade", **spell(lambda c: c.destroy(c.t()), aim(
    lambda g, s, src, o: is_creature(o) and "B" not in o.card.colors, "Target nonblack creature"), stops=ANYTIME))


def _offering(c):
    n = -5 if c.kick else -2
    c.pump(c.t(), n, n)


rule("Vicious Offering", **spell(_offering, CREATURE, stops=ANYTIME, kick_pay=sac_creature, kick_can=has_creature))
rule("Unearth", **spell(lambda c: c.enter(c.t()), grave(lambda card: card.creature and card.mv <= 3,
                                                       "A creature card that costs 3 or less in your graveyard")))


def _whisper(c):
    c.draw(2)
    c.lose(2, c.ctl)


rule("Night's Whisper", **spell(_whisper))


def _victimize(c):
    if c.sacrifice(is_creature, "Sacrifice a creature") is not None:
        for i in c.tg:
            if i is not None:
                c.enter(i, tapped=True)


rule("Victimize", **spell(_victimize, GRAVE_CREATURE, GRAVE_CREATURE, distinct=True))


def _contempt(c):
    c.exile(c.t())
    c.gain(2)


rule("Vraska's Contempt", **spell(_contempt, CREATURE, stops=ANYTIME))
rule("Dauthi Marauder")


def _silence(c):
    able = [i for i in c.g.hand[c.ctl] if c.g.obj[i].card.creature]
    gone = c.pick(able, "Discard a creature card to destroy a creature of theirs?", optional=True) if able else None
    if gone is not None:
        put_card(c.g, gone, "grave")
        note(c.g, "discard", c.ctl, gone)
        c.destroy(c.pick(legal_targets(c.g, THEIRS, c.ctl, c.src, c.card), "Destroy"))


rule("Dokuchi Silencer", connects(_silence))
rule("Typhoid Rats")
rule("Stitcher's Supplier", etb(lambda c: c.mill(3)), dies(lambda c: c.mill(3)))
rule("Ophiomancer", Trigger("upkeep", lambda g, me, e: not any(named(o, "Snake") for o in mine(g, me.ctl)), tokens("Snake")))
rule("Liliana's Specter", etb(lambda c: c.discard(1, c.foe)))


def _reanimate(c):
    n = mv(c.g.obj[c.t()])
    c.enter(c.t())
    c.lose(n, c.ctl)


rule("Reanimate", **spell(_reanimate, Spec(lambda g, s, src, o: o.card.creature, where="grave", good=True,
                                          label="A creature card in a graveyard")))
rule("Bone Splinters", **spell(lambda c: c.destroy(c.t()), CREATURE, pay=sac_creature, can=has_creature))


def _kokusho(c):
    c.lose(5)
    c.gain(5)


rule("Kokusho, the Evening Star", dies(_kokusho))
