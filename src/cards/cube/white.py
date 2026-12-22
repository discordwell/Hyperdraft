"""White: creatures that arrive and arrive again, small teams that attack together, life gained."""
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import ANYTIME, TRICK, _creature
from src.engine.draft_core import destroy, leave


rule("Thraben Inspector", etb(tokens("Clue")))
rule("Soul Warden", arrives(lambda g, me, o: True, lambda c: c.gain(1)))
rule("Boros Elite", Trigger("attacks", lambda g, me, e: e["id"] == me.id and len(e["all"]) >= 3,
                            lambda c: c.pump(c.me if c.src else None, 2, 2), label="Battalion"))
rule("Ajani's Pridemate", gains(lambda c: c.put(c.me if c.src else None)))


def _pay_four(c):
    c.lose(4, c.ctl)


rule("Adanto Vanguard", stat=(lambda g, me, o: (2, 0, ()) if o is me and me.id in g.att else None,),
     acts=(Act("", lambda c: c.pump(c.me if c.src else None, 0, 0, "indestructible"), pay=_pay_four, stops=TRICK,
               can=lambda g, me, seat: g.life[seat] >= 4 and "indestructible" not in seen(g, me.id).kw,
               label="Pay 4 life: indestructible"),))
rule("Kor Skyfisher", etb(lambda c: c.bounce(c.pick([o.id for o in mine(c.g, c.ctl)], "Return a permanent you control"))))


def _save_team(c):
    for i in c.team():
        c.pump(i, 0, 0, "indestructible")


rule("Selfless Spirit", acts=(Act("", _save_team, pay=sac_self, stops=TRICK, label="Sacrifice: your team is indestructible"),))


def _prince(c):
    if c.t() is not None:
        c.later("end", _return, (c.exile(c.t()), c.ctl))
    elif c.item.tg[0] is None:
        if c.choose([("mode", "Scry 2"), ("mode", "Gain 3 life")], "Choose one")[1] == "Scry 2":
            c.scry(2)
        else:
            c.gain(3)


def _return(c):
    held, ctl = c.data
    c.back(held, ctl)


rule("Charming Prince", etb(_prince, aim(
    lambda g, s, src, o: is_creature(o) and o.owner == s and o.ctl == s and (src is None or o.id != src.id),
    "A creature of yours leaves until the end step", good=True, optional="Scry or life instead")))
rule("Flickerwisp", etb(lambda c: c.later("end", _return, (c.exile(c.t()), None)),
                        aim(lambda g, s, src, o: src is None or o.id != src.id, "Another target permanent")))
rule("Blade Splicer", etb(tokens("Phyrexian Golem")), stat=(team(0, 0, "first strike", ok=lambda o: named(o, "Golem")),))


def hold(c):
    """Exile it until this leaves the battlefield."""
    if c.src is not None:
        held = c.exile(c.t())
        if held is not None:
            c.src.link += (held,)


rule("Banisher Priest", etb(hold, THEIRS))
rule("Angel of Vitality", makes="life+1",
     stat=(lambda g, me, o: (2, 2, ()) if o is me and g.life[me.ctl] >= 25 else None,))
rule("Abzan Falconer", stat=(team(0, 0, "flying", ok=lambda o: o.plus > 0),))


def _overseer(c):
    c.gain(1)
    c.draw(1)


rule("Inspiring Overseer", etb(_overseer))
rule("Restoration Angel", etb(lambda c: c.blink(c.t(), c.ctl),
                              aim(lambda g, s, src, o: is_creature(o) and o.ctl == s and not named(o, "Angel"),
                                  "A creature of yours that is no Angel", good=True, optional=True)), stops=ANYTIME)
rule("Hero of Bladehold", attacks(lambda c: c.token("Soldier", 2, tapped=True, attacking=True)))


def _tap_kithkin(c):
    for _ in range(3):
        c.tap(c.pick([o.id for o in mine(c.g, c.ctl) if named(o, "Kithkin") and not o.tapped], "Tap a Kithkin"))


rule("Cloudgoat Ranger", etb(tokens("Kithkin Soldier", 3)),
     acts=(Act("", lambda c: c.pump(c.me if c.src else None, 2, 0, "flying"), pay=_tap_kithkin,
               can=lambda g, me, seat: sum(1 for o in mine(g, seat) if named(o, "Kithkin") and not o.tapped) >= 3,
               label="Tap three Kithkin: +2/+0 and flying"),))


def _thune(c):
    for i in c.team():
        c.put(i)


rule("Archangel of Thune", gains(_thune))


def _condemn(c):
    o, n = c.g.obj[c.t()], seen(c.g, c.t()).t
    seat = o.ctl
    leave(c.g, o.id, "lib", bottom=True, why="tuck")
    from src.engine.draft_core import gain_life
    gain_life(c.g, seat, n)


rule("Condemn", **spell(_condemn, aim(lambda g, s, src, o: o.id in g.att, "Target attacking creature"), stops="attack blocks"))
rule("Ephemerate", **spell(lambda c: c.blink(c.t()), MINE, stops=TRICK))


def _willing(c):
    if c.t() is not None:
        colour = c.choose([("colour", x) for x in "WUBRG"], "Protection from which colour?")[1]
        c.pump(c.t(), 0, 0, f"protection from {colour}")
    c.scry(1)


rule("Gods Willing", **spell(_willing, MINE, stops=TRICK))
rule("Journey to Nowhere", etb(hold, CREATURE))
rule("Raise the Alarm", **spell(tokens("Soldier", 2), stops="attack end"))
rule("Valorous Stance", stops=frozenset(ANYTIME.split()), modes=(
    Mode(lambda c: c.pump(c.t(), 0, 0, "indestructible"), (GOOD,), label="Indestructible"),
    Mode(lambda c: c.destroy(c.t()), (aim(lambda g, s, src, o: is_creature(o) and seen(g, o.id).t >= 4,
                                          "Target creature with toughness 4 or more"),), label="Destroy")))
rule("Glorious Anthem", stat=(team(1, 1),))


def _formation(c):
    for i in c.team():
        c.pump(i, 0, 0, "indestructible")
        if c.item.main:
            c.put(i)
            c.pump(i, 0, 0, "vigilance")


rule("Unbreakable Formation", **spell(_formation, stops=TRICK))


def _fumigate(c):
    c.gain(destroy(c.g, [o.id for s in (0, 1) for o in creatures(c.g, s)]))


rule("Fumigate", **spell(_fumigate))
