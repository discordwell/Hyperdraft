"""The draft cube: what each card prints is ``cards.json`` (``scripts/cube/fetch.py`` writes it), what it does is the
module of its colour, and words any card may have (flying, evolve, equip ...) are read off the printed text here."""
from __future__ import annotations

import json
import re
from pathlib import Path

from src.engine.draft_core import (
    BASIC, CARDS, COLORS, FREE, Act, Card, Cost, Ctx, Mode, Spec, Trigger, creatures, emit, enter, is_creature, is_spellcard,
    leave, mine, on_bf, put_card, seen, set_tapped)
from src.cards.cube.kit import GOOD, MINE, RULES, aim, attacks, discard_self, sac_self

WORDS = ("flying", "reach", "first strike", "double strike", "deathtouch", "lifelink", "trample", "vigilance", "haste",
         "flash", "menace", "indestructible", "shadow", "defender", "prowess", "evolve", "undying",
         "mentor", "changeling", "delve", "cascade", "rebound", "battle cry")
PRINTED = Path(__file__).with_name("cards.json")


def _cost(text: str, word: str) -> Cost | None:
    found = re.search(rf"^{word}[ —]((?:\{{[^}}]+\}})+)", text, re.M)
    return Cost.parse(found.group(1)) if found else None


# ---------------------------------------------------------------- words with rules of their own
def _evolves(g, me, e) -> bool:
    if e["id"] == me.id or e["ctl"] != me.ctl or not is_creature(e["o"]):
        return False
    new, old = seen(g, e["id"]), seen(g, me.id)
    return new.p > old.p or new.t > old.t


def _evolve(c: Ctx) -> None:
    if c.src is None:
        return
    new, old = seen(c.g, c.ev["id"]), seen(c.g, c.me)
    if c.g.obj[c.ev["id"]].zone != "bf" or new.p > old.p or new.t > old.t:
        c.put(c.me)
        emit(c.g, "evolved", {"id": c.me})


def _battle_cry(c: Ctx) -> None:
    for i in list(c.g.att):
        if i != c.me:
            c.pump(i, 1, 0)


def _weaker_attacker(g, seat, src, o) -> bool:
    return o.id in g.att and src is not None and seen(g, o.id).p < seen(g, src.id).p


WORD_TRIGGERS = {
    "prowess": Trigger("cast", lambda g, me, e: e["seat"] == me.ctl and not e["card"].creature,
                       lambda c: c.pump(c.me if c.src else None, 1, 1), label="Prowess"),
    "evolve": Trigger("enters", _evolves, _evolve, label="Evolve"),
    "battle cry": attacks(_battle_cry),
    "mentor": attacks(lambda c: c.put(c.t()), Spec(_weaker_attacker, label="Mentor: an attacker with less power", good=True)),
}


def _attach(c: Ctx) -> None:
    if c.src is not None and c.t() is not None:
        c.src.att = c.t()
        c.g.vw = None


# Who wears it already may be aimed at too by the rules of Magic, which pays for nothing.
_ANOTHER = aim(lambda g, s, src, o: MINE.ok(g, s, src, o) and (src is None or o.id != src.att), MINE.label, good=True)


def _equip(cost: str) -> Act:
    return Act(cost, _attach, specs=(_ANOTHER,), slow=True, label="Equip")


def _crew(n: int) -> Act:
    def crew(c: Ctx) -> None:
        got = 0
        while got < n:
            able = [o.id for o in creatures(c.g, c.ctl) if not o.tapped and o.id != c.me and seen(c.g, o.id).p > 0]
            one = c.pick(able, "Crew: tap a creature")
            got += seen(c.g, one).p
            set_tapped(c.g, one, True)

    def able(g, me, seat) -> bool:
        return "crewed" not in me.marks and sum(
            max(0, seen(g, o.id).p) for o in creatures(g, seat) if not o.tapped and o.id != me.id) >= n

    def wake(c: Ctx) -> None:
        if c.src is not None:
            c.src.marks |= {"crewed"}
            c.g.vw = None
    return Act("", wake, pay=crew, can=able, stops="attack", label="Crew")


def _ninjutsu(cost: str) -> Act:
    unblocked = Spec(lambda g, s, src, o: o.ctl == s and o.id in g.att and "blocked" not in o.marks and g.step == "blocked",
                     label="An unblocked attacker goes back to hand", good=True)

    def swap(c: Ctx) -> None:
        if c.g.obj[c.me].zone == "hand":
            c.enter(c.me, tapped=True, attacking=True)
    return Act(cost, swap, zone="hand", specs=(unblocked,), stops="blocks", label="Ninjutsu", swap=True,
               can=lambda g, me, seat: g.active == seat and g.step == "blocked",
               less=lambda g, seat: sum(1 for o in mine(g, seat) if o.card.makes == "ninjutsu-1"))


def _cycle(c: Ctx) -> None:
    c.draw(1)


def _outlast(cost: str) -> Act:
    return Act(cost, lambda c: c.put(c.me if c.src else None), tap=True, slow=True, label="Outlast")


def _scavenge(cost: str) -> Act:
    def leave_it(c: Ctx) -> None:
        put_card(c.g, c.me, "exile")
    return Act(cost, lambda c: c.put(c.t(), c.item.card.p), zone="grave", specs=(GOOD,), slow=True, pay=leave_it, label="Scavenge")


def build(printed: dict) -> Card:
    """One card, from what it prints and what its colour's module says it does."""
    name, text = printed["name"], printed["text"]
    plain = re.sub(r" ?\([^)]*\)", "", text)
    rules = dict(RULES.get(name, {}))
    kind, _, subs = printed["type"].partition(" — ")
    types = frozenset(w for w in kind.split() if w not in ("Legendary", "Basic", "Token"))
    kw = {w for line in plain.lower().splitlines() for w in WORDS
          if all(p.strip() in WORDS for p in line.split(",")) and w in [p.strip() for p in line.split(",")]}
    if "can't be blocked by creatures with power 2 or less" in plain:
        kw.add("too big for power 2")
    elif "creature can't block and can't be blocked" in plain:
        kw |= {"cannot block", "unblockable"}
    elif "This creature can't be blocked." in plain:
        kw.add("unblockable")
    elif "This creature can't block." in plain:
        kw.add("cannot block")
    if "can't be blocked by Walls" in plain:
        kw.add("past walls")
    if "This creature attacks each combat if able." in plain:
        kw.add("must attack")
    on: dict[str, tuple[Trigger, ...]] = {}
    words = [WORD_TRIGGERS[w] for w in WORDS if w in kw and w in WORD_TRIGGERS]
    own = rules.pop("on", ())
    # The later one resolves first: whoever plays Hero of Bladehold has her Soldiers there before the battle cry.
    for trig in [*words, *own] if "battle cry" in kw else [*own, *words]:
        on[trig.event] = on.get(trig.event, ()) + (trig,)
    acts = list(rules.pop("acts", ()))
    for word, make in (("Equip", _equip), ("Ninjutsu", _ninjutsu), ("Outlast", _outlast), ("Scavenge", _scavenge)):
        found = re.search(rf"^{word} ((?:\{{[^}}]+\}})+)", plain, re.M)
        if found:
            acts.append(make(found.group(1)))
    found = re.search(r"^Cycling ((?:\{[^}]+\})+)", plain, re.M)
    if found:
        acts.append(Act(found.group(1), _cycle, zone="hand", pay=discard_self, label="Cycle", stops="end"))
    crew = re.search(r"^Crew (\d+)", plain, re.M)
    if crew:
        acts.append(_crew(int(crew.group(1))))
    subtypes = frozenset(subs.split())
    if "Aura" in subtypes and "aura" not in rules:
        from src.cards.cube.kit import CREATURE
        rules["aura"] = CREATURE
    taps = rules.pop("taps", "") or "".join(BASIC.get(name, ""))
    number = {k: int(n) if (n := printed.get(k, "0")).isdigit() else 0 for k in ("power", "toughness")}
    cost = Cost.parse(printed["cost"])
    return Card(
        name, cost=cost, mv=cost.value, colors=rules.pop("colors", frozenset(printed["colors"])), types=types, subs=subtypes,
        supers=frozenset(w for w in kind.split() if w in ("Legendary", "Basic")), p=number["power"], t=number["toughness"],
        kw=frozenset(kw), text=text, rarity=printed["rarity"], picture=printed["picture"], artist=printed["artist"],
        token="Token" in kind.split(), on=on, acts=tuple(acts), taps=taps,
        flashback=_cost(plain, "Flashback"), evoke=_cost(plain, "Evoke"),
        kicker=_cost(plain, "Kicker") or (FREE if "kick_pay" in rules else None),
        delve="delve" in kw, cascade="cascade" in kw, rebound="rebound" in kw or None,
        printed_cost=printed["cost"], type_line=printed["type"], **rules)


from src.cards.cube import white, blue, black, red, green, gold, plain, bench  # noqa: E402,F401  they fill RULES

_printed = json.loads(PRINTED.read_text())
TOKENS = [c["name"] for c in _printed if "Token" in c["type"].split()]
for _entry in _printed:
    build(_entry)
CUBE: tuple[str, ...] = tuple(c["name"] for c in _printed if c["name"] not in TOKENS and c["name"] not in BASIC and "bench" not in c)
BENCH: tuple[str, ...] = tuple(c["name"] for c in _printed if c["name"] not in TOKENS and "bench" in c)  # in no pack: bench.py
BASICS = {c: n for n, c in BASIC.items()}


def colour_of(name: str) -> str:
    """The card's colours in WUBRG order, "" for none."""
    return "".join(c for c in COLORS if c in CARDS[name].colors)
