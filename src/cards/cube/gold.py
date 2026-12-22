"""Two colours: each pair's three cards say what the pair is for."""
from src.cards.cube.blue import adapt, may_draw
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import ANYTIME, TRICK, _creature
from src.cards.cube.red import burn
from src.engine.draft_core import put_card


def _creature_card(card):
    return card.creature


# white blue: come in again
rule("Soulherder", Trigger("exiled", lambda g, me, e: e["o"].id != me.id, lambda c: c.put(c.me if c.src else None)),
     my("end", lambda c: c.blink(c.t()), aim(lambda g, s, src, o: is_creature(o) and o.ctl == s and (src is None or o.id != src.id),
                                             "Another creature of yours leaves and returns", good=True, optional=True)))


def _blazer(c):
    c.gain(2)
    c.draw(2)


rule("Cloudblazer", etb(_blazer))


def _brago(c):
    chosen = []
    while True:
        able = [o.id for o in mine(c.g, c.ctl) if not o.card.land and o.id not in chosen]
        one = c.pick(able, "Leaves and returns", optional=True) if able else None
        if one is None:
            break
        chosen.append(one)
    held = [c.exile(i) for i in chosen]
    for h in held:
        c.back(h)


rule("Brago, King Eternal", connects(_brago))
# blue black: ninjas
rule("Ingenious Infiltrator", Trigger("hits player", lambda g, me, e: e["combat"] and e["o"].ctl == me.ctl
                                      and named(e["o"], "Ninja"), draws(1)))
rule("Baleful Strix", etb(draws(1)))


def _shinobi(c):
    for i in c.g.lib[c.foe][:2]:
        put_card(c.g, i, "exile")
        c.g.free += ((i, c.ctl, c.g.turn),)
        c.g.peeks[0] += 1
        c.g.peeks[1] += 1


rule("Fallen Shinobi", connects(_shinobi))
# black red: sacrifice
rule("Mayhem Devil", Trigger("sacrificed", lambda g, me, e: True, burn(1), (ANY,)))
rule("Judith, the Scourge Diva", Trigger("dies", lambda g, me, e: e["ctl"] == me.ctl and not e["o"].token, burn(1), (ANY,)),
     stat=(team(1, 0, others=True),))
rule("Terminate", **spell(lambda c: c.destroy(c.t(), regenerate=False), CREATURE, stops=ANYTIME))


# red green: power four
def _strong(g, seat):
    return sum(1 for o in creatures(g, seat) if seen(g, o.id).p >= 4)


rule("Leafkin Avenger", acts=(
    Act("", tap=True, mana=lambda g, o: "G" * _strong(g, o.ctl), label="Add {G} for each creature with power 4 or more"),
    Act("{7}{R}", lambda c: c.hurt(c.t(), seen(c.g, c.me).p if c.src else c.item.seen.card.p), specs=(PLAYER,), stops="end",
        label="Damage equal to its power")))
rule("Bloodbraid Elf")
rule("Rhythm of the Wild", makes="riot")
# green white: everyone grows
rule("Good-Fortune Unicorn", arrives(lambda g, me, o: o.ctl == me.ctl, lambda c: c.put(
    c.ev["id"] if on_bf(c.g, c.ev["id"], c.ev["o"].stamp) else None)))
rule("Selesnya Charm", stops=frozenset(ANYTIME.split()), modes=(
    Mode(lambda c: c.pump(c.t(), 2, 2, "trample"), (GOOD,), label="+2/+2 and trample"),
    Mode(lambda c: c.exile(c.t()), (aim(lambda g, s, src, o: is_creature(o) and seen(g, o.id).p >= 5,
                                        "Target creature with power 5 or more"),), label="Exile"),
    Mode(tokens("Knight"), label="Create a Knight")))
rule("Armadillo Cloak", Trigger("deals damage", lambda g, me, e: e["id"] == me.att, lambda c: c.gain(c.ev["n"])),
     aura=GOOD, stat=(attached(2, 2, "trample"),))
# white black: life
rule("Indulging Patrician", my("end", lambda c: c.lose(3), when=lambda g, me: g.gained[me.ctl] >= 3))
rule("Mortify", **spell(lambda c: c.destroy(c.t()), aim(
    lambda g, s, src, o: is_creature(o) or "Enchantment" in o.card.types, "Target creature or enchantment"), stops=ANYTIME))
rule("Ayli, Eternal Pilgrim", acts=(
    Act("{1}", lambda c: c.gain(c.data.t), pay=sac_another, can=has_another, stops=TRICK,
        label="Sacrifice another creature: gain life"),
    Act("{1}{W}{B}", lambda c: c.exile(c.t()), pay=sac_another, stops="end stack",
        specs=(aim(lambda g, s, src, o: not o.card.land, "Target nonland permanent"),),
        can=lambda g, me, seat: g.life[seat] >= 30 and has_another(g, me, seat), label="Sacrifice another creature: exile")))


# blue red: spells
def _drake(g, o):
    own = [i for i in g.exile if g.obj[i].owner == o.ctl] + g.grave[o.ctl]
    return sum(1 for i in own if is_spellcard(g.obj[i].card)), 4


rule("Crackling Drake", etb(draws(1)), pt=_drake)


def _balmor(c):
    for i in c.team():
        c.pump(i, 1, 0, "trample")


rule("Balmor, Battlemage Captain", magecraft(_balmor))
SPARK = Spec(_creature, players=True, label="1 damage to each of two targets")


def _electrolyze(c):
    for t in c.tg:
        c.hurt(t, 2 if len(c.tg) == 1 else 1)
    c.draw(1)


rule("Electrolyze", stops=frozenset(ANYTIME.split()), modes=(
    Mode(_electrolyze, (ANY,), label="2 damage"), Mode(_electrolyze, (SPARK, SPARK), True, label="1 and 1")))
# black green: the graveyard
rule("Rhizome Lurcher", enters=lambda g, o, x: in_grave(g, o.ctl, _creature_card))


def _izoni(c):
    c.gain(1)
    c.draw(1)


rule("Izoni, Thousand-Eyed", etb(lambda c: c.token("Insect", in_grave(c.g, c.ctl, _creature_card))),
     acts=(Act("{B}{G}", _izoni, pay=sac_another, can=has_another, stops=TRICK, label="Sacrifice another creature: draw a card"),))


# red white: all at once
def _heroic(c):
    c.token("Soldier", 2)
    for i in c.team():
        c.pump(i, 1, 1, "haste")


rule("Heroic Reinforcements", **spell(_heroic))


def _helix(c):
    c.hurt(c.t(), 3)
    c.gain(3)


rule("Lightning Helix", **spell(_helix, ANY, stops=ANYTIME))


def _become(level, p, t, *words):
    def grow(c):
        if c.src is not None and (c.src.base or (0,))[0] >= level:
            c.src.base = (p, t, words)
            c.g.vw = None
    return grow


rule("Figure of Destiny", acts=(
    Act("{R/W}", _become(0, 2, 2), can=lambda g, me, seat: me.base is None, stops="blocks end", label="Becomes 2/2"),
    Act("{R/W}{R/W}{R/W}", _become(2, 4, 4), can=lambda g, me, seat: me.base is not None and me.base[0] == 2,
        stops="blocks end", label="Becomes 4/4"),
    Act("{R/W}{R/W}{R/W}{R/W}{R/W}{R/W}", _become(4, 8, 8, "flying", "first strike"),
        can=lambda g, me, seat: me.base is not None and me.base[0] == 4, stops="blocks end",
        label="Becomes 8/8 with flying and first strike")))
# green blue: evolve
rule("Shambleshark", stops=frozenset("attack blocks end".split()))


def _fathom(c):
    for _ in range(c.ev["n"]):
        may_draw(c)


rule("Fathom Mage", Trigger("counters", lambda g, me, e: e["id"] == me.id, _fathom))
rule("Zegana, Utopian Speaker", Trigger("enters", lambda g, me, e: e["id"] == me.id and any(
    o.plus and o.id != me.id for o in creatures(g, me.ctl)), draws(1)),
     acts=(Act("{4}{G}{U}", adapt(4), can=lambda g, me, seat: not me.plus, stops="end", label="Adapt 4"),),
     stat=(team(0, 0, "trample", ok=lambda o: o.plus > 0),))


# the fourth card of each pair
def _reflect(c):
    if c.t() is not None:
        was = c.g.obj[c.t()]
        c.bounce(c.t())
        c.g.barred += ((was.card.name, was.owner, c.g.turn + (2 if c.g.active == c.ctl else 1)),)


rule("Reflector Mage", etb(_reflect, THEIRS))
rule("Silver-Fur Master", makes="ninjutsu-1", stat=(team(1, 1, others=True, ok=lambda o: named(o, "Ninja") or named(o, "Rogue")),))


def _blightning(c):
    if c.t() is not None:
        c.hurt(c.t(), 3)
        c.discard(2, seat_of(c.t()))


rule("Blightning", **spell(_blightning, PLAYER))


def _ambush(c):
    c.put(c.t(0))
    if c.t(0) is not None and c.t(1) is not None:
        v = seen(c.g, c.t(0))
        hurt(c.g, c.g.obj[c.t(0)], v.kw, c.t(1), v.p)


rule("Domri's Ambush", **spell(_ambush, MINE, THEIRS))
rule("Conclave Mentor", dies(lambda c: c.gain(c.ev["p"])), makes="counter+1")


def _celebrate(c):
    c.lose(1)
    c.gain(1)


rule("Cruel Celebrant", Trigger("dies", lambda g, me, e: e["ctl"] == me.ctl, _celebrate))
rule("Sprite Dragon", noncreature(lambda c: c.put(c.me if c.src else None)))
rule("Putrefy", **spell(lambda c: c.destroy(c.t(), regenerate=False), aim(
    lambda g, s, src, o: is_creature(o) or "Artifact" in o.card.types, "Target artifact or creature"), stops=ANYTIME))


def _spores(c):
    c.mill(3)
    lands = [i for i in c.g.grave[c.ctl] if c.g.obj[i].card.land]
    one = c.pick(lands, "A land goes on top of your library", optional=True) if lands else None
    if one is not None:
        put_card(c.g, one, "lib")


rule("Glowspore Shaman", etb(_spores))
rule("Skyknight Legionnaire")
rule("Master Biomancer", makes="strong young")
