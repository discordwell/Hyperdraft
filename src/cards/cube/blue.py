"""Blue: flyers and ninjas that get through, spells that count, creatures that come back to do it again."""
from src.cards.cube.kit import *  # noqa: F403
from src.cards.cube.kit import ANYTIME, TRICK
from src.engine.draft_core import counters, take_control


def spells_in_grave(g, seat):
    return in_grave(g, seat, is_spellcard)


def adapt(n):
    def grow(c):
        if c.src is not None and not c.src.plus:
            c.put(c.me, n)
    return grow


rule("Faerie Seer", etb(lambda c: c.scry(2)))
rule("Pteramander", acts=(Act("{7}{U}", adapt(4), less=spells_in_grave, stops="end blocks", label="Adapt 4",
                              can=lambda g, me, seat: not me.plus),))


def _loot(c):
    c.draw(1)
    c.discard(1)


rule("Looter il-Kor", Trigger("hits player", lambda g, me, e: e["id"] == me.id and e["seat"] != me.ctl, _loot))


def _proliferate(c):
    left = [o.id for i in c.g.bf if (o := c.g.obj[i]).plus > 0]
    # Counters only help the creature they are on, so everything of yours grows and nothing of theirs does.
    for i in left:
        if c.g.obj[i].ctl == c.ctl:
            counters(c.g, i, 1)


rule("Thrummingbird", connects(_proliferate))


def look_for(n, ok, prompt, rest):
    """Look at the top ``n``; one that is ``ok`` may go to hand; the rest go to "grave" or to the "bottom"."""
    def look(c):
        g, seat = c.g, c.ctl
        top = g.lib[seat][:n]
        if not top:
            return
        g.peeks[seat] += 1
        shown = rest == "grave"
        if shown:
            g.peeks[1 - seat] += 1
        g.known = tuple(k | set(top) if s == seat or shown else k for s, k in enumerate(g.known))
        found = c.choose([i for i in top if ok(g.obj[i].card)] + [None], prompt)
        if found is not None:
            c.to_hand(found)
        for i in [i for i in top if i != found]:
            put_card(g, i, "grave" if shown else "lib", bottom=True, shown=shown)
            if shown:
                note(g, "mill", seat, i)
    return look


rule("Augur of Bolas", etb(look_for(3, is_spellcard, "Take an instant or sorcery", "bottom")))


def may_draw(c):
    if c.may_draw():
        c.draw(1)


rule("Ninja of the Deep Hours", connects(may_draw))
rule("Prosperous Thief", Trigger("combat hits", lambda g, me, e: e["seat"] != me.ctl and any(
    on_bf(g, i) and (named(g.obj[i], "Ninja") or named(g.obj[i], "Rogue")) for i in e["ids"]), tokens("Treasure")))
rule("Man-o'-War", etb(lambda c: c.bounce(c.t()), CREATURE))


def _pestermite(c):
    if c.t() is not None:
        c.tap(c.t(), not c.g.obj[c.t()].tapped)


rule("Pestermite", etb(_pestermite, aim(lambda g, s, src, o: True, "Tap or untap a permanent", optional=True)), stops=ANYTIME)
rule("Archaeomancer", etb(lambda c: c.to_hand(c.t()), grave(is_spellcard, "target instant or sorcery card from your graveyard")))
rule("Murmuring Mystic", magecraft(tokens("Bird Illusion")))
rule("Phantasmal Dragon", Trigger("targeted", lambda g, me, e: e["id"] == me.id, lambda c: sac_self(c) if c.src else None))


def _sower(c):
    if c.src is not None:
        c.steal(c.t(), c.me)


rule("Sower of Temptation", etb(_sower, CREATURE))
rule("Mulldrifter", etb(draws(2)))
rule("Keiga, the Tide Star", dies(lambda c: c.steal(c.t(), "for good"), CREATURE))


def _hybrid(c):
    seat = c.g.obj[c.t()].ctl
    c.destroy(c.t(), regenerate=False)
    c.token("Frog Lizard", ctl=seat)


rule("Rapid Hybridization", **spell(_hybrid, CREATURE, stops=ANYTIME))


def _leak(c):
    it = next(i for i in c.g.stack if i.id == c.t())
    unless_paid(c, it.id, it.ctl, 3)


rule("Mana Leak", **spell(_leak, SPELL, stops="stack"))


def _roil(c):
    c.bounce(c.t())
    if c.kick:
        c.draw(1)


rule("Into the Roil", **spell(_roil, aim(lambda g, s, src, o: not o.card.land, "Target nonland permanent"), stops=ANYTIME))


def _exclude(c):
    c.counter(c.t())
    c.draw(1)


rule("Exclude", **spell(_exclude, CREATURE_SPELL, stops="stack"))
rule("Claustrophobia", etb(lambda c: c.tap(c.src.att if c.src else None)), makes="holds")


def _course(c):
    c.draw(2)
    if not c.g.attacked:
        c.discard(1)


rule("Chart a Course", **spell(_course))
rule("Curiosity", Trigger("hits player", lambda g, me, e: e["id"] == me.att and e["seat"] != me.ctl, may_draw), aura=GOOD)
rule("Cloudkin Seer", etb(draws(1)))
rule("Spectral Sailor", acts=(Act("{3}{U}", draws(1), stops="end", label="Draw a card"),), stops="attack blocks end")


def _hack(c):
    new = c.src is not None and c.src.since == c.g.turn
    if c.may_draw() if new else c.may("Draw a card, then discard one?"):
        c.draw(1)
        if not new:
            c.discard(1)


rule("Moon-Circuit Hacker", connects(_hack))
rule("Moonsnare Specialist", etb(lambda c: c.bounce(c.t()), aim(lambda g, s, src, o: is_creature(o), "Return a creature to hand",
                                                               optional=True)))
rule("Slither Blade")


def _artifacts(g, seat):
    return [o.id for o in mine(g, seat) if "Artifact" in o.card.types and not o.tapped]


def _tap_two(c):
    for one in c.picks(_artifacts(c.g, c.ctl), "Tap two artifacts", 2):
        c.tap(one)


rule("Whirler Rogue", etb(tokens("Thopter", 2)),
     acts=(Act("", lambda c: c.pump(c.t(), 0, 0, "unblockable"), specs=(GOOD,), pay=_tap_two,
               can=lambda g, me, seat: len(_artifacts(g, seat)) >= 2, label="Tap two artifacts: cannot be blocked"),))


def _mine_now(g, o, x):
    take_control(g, o.att, o.ctl, o.id)
    return 0


rule("Control Magic", enters=_mine_now)
rule("Serendib Efreet", my("upkeep", lambda c: c.hurt(("p1", "p2")[c.ctl], 1)))


def _freeze(c):
    if c.t() is not None:
        c.tap(c.t())
        c.g.obj[c.t()].marks |= {"stays tapped"}


rule("Frost Lynx", etb(_freeze, THEIRS))
rule("Mist-Syndicate Naga", connects(tokens("Mist-Syndicate Naga")))
rule("Cloudreader Sphinx", etb(lambda c: c.scry(2)))
rule("Treasure Cruise", **spell(draws(3)))
rule("Tetsuko Umezawa, Fugitive", makes="small slip by")
