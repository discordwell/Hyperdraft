"""The words the cube's cards are written in: who can be aimed at, when a card speaks up, and the common things it does."""
from __future__ import annotations

from typing import Any, Callable

from src.engine.draft_core import (  # noqa: F401  the cards write in these words
    Act, Card, Cost, Ctx, Mode, Obj, Spec, Trigger, can_pay, creatures, hurt, in_grave, is_creature, is_player,
    is_spellcard, mine, note, on_bf, put_card, rng, sacrifice, seat_of, seen, unless_paid, view)

ANYTIME = "stack attack blocks end"     # an answer: every moment worth stopping for
TRICK = "stack blocks"                  # a combat trick, or saving a creature
DRAWS = "end"                           # what waits for the end of their turn

RULES: dict[str, dict[str, Any]] = {}


def rule(name: str, *on: Trigger, **given: Any) -> None:
    """The rules of one card. What can be read off its text (flying, ward, equip ...) is not repeated here."""
    if name in RULES:
        raise ValueError(f"{name} is written twice")
    RULES[name] = {"on": on, **given}


# ---------------------------------------------------------------- aiming
def _creature(g, s, src, o):
    return is_creature(o)


def aim(ok: Callable[[Any, int, Any, Obj], bool], label: str, **how: Any) -> Spec:
    return Spec(ok, label=label, **how)


CREATURE = Spec(_creature, label="Target creature")
# "Any target" and "target player" are the other side: all that is aimed so in the cube does harm, and nobody wants it for
# themselves (the critic, 2026-12-24: "asks whether his 2 go to them or to me").
ANY = Spec(_creature, players="foe", label="Any target")
PLAYER = Spec(players="foe", label="Target player")
OPPONENT = Spec(players="foe", label="Target opponent")
THEIRS = aim(lambda g, s, src, o: is_creature(o) and o.ctl != s, "Target creature an opponent controls")
MINE = aim(lambda g, s, src, o: is_creature(o) and o.ctl == s, "Target creature you control", good=True)
OTHER_MINE = aim(lambda g, s, src, o: is_creature(o) and o.ctl == s and (src is None or o.id != src.id),
                 "Another target creature you control", good=True)
GOOD = aim(_creature, "Target creature", good=True)
SPELL = Spec(lambda g, s, src, it: it.ctl != s, where="stack", label="Target spell")
CREATURE_SPELL = Spec(lambda g, s, src, it: it.ctl != s and it.card.creature, where="stack", label="Target creature spell")


def grave(ok: Callable[[Card], bool], label: str, **how: Any) -> Spec:
    """A card in your own graveyard."""
    return Spec(lambda g, s, src, o: o.owner == s and ok(o.card), where="grave", label=label, good=True, **how)


# ---------------------------------------------------------------- speaking up
def etb(do: Callable[[Ctx], Any], *specs: Spec, label: str = "") -> Trigger:
    return Trigger("enters", lambda g, me, e: e["id"] == me.id, do, specs, label)


def arrives(ok: Callable, do: Callable[[Ctx], Any], *specs: Spec) -> Trigger:
    """Another creature enters: ``ok(g, me, o)``."""
    return Trigger("enters", lambda g, me, e: e["id"] != me.id and is_creature(e["o"]) and ok(g, me, e["o"]), do, specs)


def dies(do: Callable[[Ctx], Any], *specs: Spec) -> Trigger:
    return Trigger("dies", lambda g, me, e: e["o"].id == me.id, do, specs)


def attacks(do: Callable[[Ctx], Any], *specs: Spec) -> Trigger:
    return Trigger("attacks", lambda g, me, e: e["id"] == me.id, do, specs)


def connects(do: Callable[[Ctx], Any], *specs: Spec) -> Trigger:
    """This creature deals combat damage to a player."""
    return Trigger("hits player", lambda g, me, e: e["id"] == me.id and e["combat"], do, specs)


def magecraft(do: Callable[[Ctx], Any]) -> Trigger:
    """You cast an instant or sorcery."""
    return Trigger("cast", lambda g, me, e: e["seat"] == me.ctl and is_spellcard(e["card"]), do)


def gains(do: Callable[[Ctx], Any]) -> Trigger:
    return Trigger("gain", lambda g, me, e: e["seat"] == me.ctl, do)


def my(event: str, do: Callable[[Ctx], Any], *specs: Spec, when: Callable = None) -> Trigger:
    """At a step of your own turn: "combat", "end", "upkeep"."""
    return Trigger(event, lambda g, me, e: e["seat"] == me.ctl and (when is None or when(g, me)), do, specs)


# ---------------------------------------------------------------- doing
def spell(do: Callable[[Ctx], Any], *specs: Spec, stops: str = "", distinct: bool = False, **more: Any) -> dict:
    return {"modes": (Mode(do, specs, distinct),), "stops": frozenset(stops.split()), **more}


def draws(n: int) -> Callable[[Ctx], Any]:
    return lambda c: c.draw(n)


def tokens(name: str, n: int = 1) -> Callable[[Ctx], Any]:
    return lambda c: c.token(name, n)


def attached(p: int, t: int, *words: str) -> Callable:
    """What an Aura or Equipment gives what it is on."""
    return lambda g, me, o: (p, t, words) if me.att == o.id else None


def team(p: int, t: int, *words: str, others: bool = False, ok: Callable[[Obj], bool] = None) -> Callable:
    return lambda g, me, o: (p, t, words) if o.ctl == me.ctl and not (others and o.id == me.id) and (
        ok is None or ok(o)) else None


def explore(c: Ctx) -> None:
    """The source explores: a land goes to hand; anything else is a counter, and may go to the graveyard."""
    g, seat = c.g, c.ctl
    top = g.lib[seat][0] if g.lib[seat] else None
    if top is not None:
        g.peeks[0] += 1
        g.peeks[1] += 1
        g.known = tuple(k | {top} for k in g.known)
        note(g, "reveal", seat, top)
        if g.obj[top].card.land:
            c.to_hand(top)
            return
    c.put(c.me if c.src else None)
    if top is not None and c.choose((("top", top), ("grave", top)), "Explore", source=top)[0] == "grave":
        put_card(g, top, "grave")
        note(g, "mill", seat, top)


def noncreature(do: Callable[[Ctx], Any]) -> Trigger:
    """You cast a noncreature spell."""
    return Trigger("cast", lambda g, me, e: e["seat"] == me.ctl and not e["card"].creature, do)


def discard_self(c: Ctx) -> None:
    put_card(c.g, c.me, "grave")


def sac_self(c: Ctx) -> None:
    sacrifice(c.g, c.me)


def regenerate(c: Ctx) -> None:
    if c.src is not None:
        c.src.regen += 1


def sac_creature(c: Ctx) -> None:
    c.sacrifice(is_creature)


def sac_another(c: Ctx) -> None:
    c.sacrifice(lambda o: is_creature(o) and o.id != c.me)


def has_creature(g, *who) -> bool:
    return bool(creatures(g, who[-1]))


def has_another(g, me, seat) -> bool:
    return any(o.id != me.id for o in creatures(g, seat))


def mv(o: Obj) -> int:
    return o.card.mv


def named(o: Obj, sub: str) -> bool:
    return sub in o.card.subs or "changeling" in o.card.kw
