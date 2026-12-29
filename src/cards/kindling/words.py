"""A card's words, made from what it does, so that the two cannot differ.

``mine``: as it is printed, for whoever plays it. Not ``mine``: as the one across the table reads it, for whom "you" and "the
enemy" are the other way round (``frontend/src/table/kit/sides.ts``)."""
from __future__ import annotations

import re
from typing import Any, Callable, Iterable

from src.engine import faults
from src.engine.kindling_core import ALL, ANY, CHARM, KIN, MIRROR, PLACE, SIZES, Attack, Card, Do, Haunt, Per, Power

_EACH = {
    "lights": "light it holds", "haunts": "haunt it carries", "kinds": "different light it holds", "hurt": "damage on it",
    "fed": "card you have fed this turn", "bench": "creature on your bench", "ghosts": "ghost of yours",
    "all ghosts": "ghost on either side", "hand": "card in your hand", "small": "other small creature of yours",
    "foe size": "size of the enemy in front (small 1, grown 2, vast 3)", "foe out": "enemy candle that is out",
    "out": "candle of yours that is out", "biggest": "size of your largest creature (small 1, grown 2, vast 3)",
}
_WHO = {
    "self": "itself", "foe": "the enemy in front", "front": "your creature in front", "foe bench": "each enemy on the bench",
    "bench": "each creature on your bench", "bench unlit": "each creature on your bench that holds no light", "mine": "each of your creatures", "everyone else": "every other creature, yours too",
}
_AIM = {
    "mine": "one of your creatures", "mine too": "another of your creatures", "mine lit": "one of your creatures",
    "other": "another of your creatures", "mine hurt": "one of your creatures that is hurt", "bench": "a creature on your bench",
    "foe": "an enemy", "foe bench": "an enemy on the bench", "foe hurt": "any enemy that is hurt", "foe lit": "an enemy",
    "large": "a grown or vast creature of either side", "can grow": "a creature of either side", "ghost": "one of your ghosts",
    "any ghost": "a ghost of either side", "hand": "a card from your hand", "pile": "a card from your used pile",
}
_WHEN = {
    "fed": "Each time it is fed: ", "grown": "When it becomes this: ", "grown up": "When it grows up: ", "fall": "When it falls: ",
    "felled": "When its attack makes an enemy fall: ", "came": "When it comes to the front: ", "foe came": "When an enemy comes to the front across from it: ",
    "dawn": "At the start of your turn: ", "laid": "When you lay it: ", "charm": "After each charm you play: ",
    "any fall": "When any creature falls: ", "once": "Once a turn: ",
}
_IF = {
    "foe hurt": "if the enemy in front is hurt", "foe bigger": "if the enemy in front is larger",
    "just came": "if it came to the front this turn", "one fell": "if one of yours fell since your last turn",
    "unlit": "if it is on the bench and holds no light", "bench": "if this one is on the bench", "front": "if this one is in front by then",
}
_ALWAYS = {
    "claws": "Its attacks do {n} more damage.", "free step": "It steps back for free.", "health": "It has {n} more health.",
    "hide": "Attacks do {n} less damage to it.", "sting": "Whoever attacks it takes {n} damage.",
    "drink": "It heals {n} each time its attack does damage.", "claws when hurt": "Its attacks do {n} more damage while it is hurt.",
    "claws when new": "Its attacks do {n} more damage in the turn it comes to the front.",
    "small claws": "Small creatures' attacks do {n} more damage.", "all claws": "Your creatures' attacks do {n} more damage.",
    "all claws when new": "Whoever comes to the front does {n} more damage that turn.",
    "all hide": "Attacks do {n} less damage to your creatures.", "all free step": "Your creatures step back for free, and nothing holds them.",
    "no free blow": "No attack is free: a small creature, too, needs a light to strike.", "hold foes": "The enemy in front cannot step back.",
    "rooted": "The enemy cannot pull it off the front.", "leaves lights": "When it falls, the next one to come to the front gets its lights.",
    "dim": "When it falls, {n} candle fewer goes out.", "bench safe": "While it is in front, the enemy cannot hurt your bench.",
    "comes home": "When it falls, its card comes back to your hand and it leaves no ghost.",
    "feeds": "Each side may feed {n} more card a turn.", "ghost light": "A ghost gives {n} more light when it is fed to a creature.",
}
_PLACE_ALWAYS = {"all hide": "Attacks do {n} less damage.", "small claws": "Small creatures' attacks do {n} more damage."}


#: What names a side, and what it is called across the table.
_ACROSS = {
    "the enemy in front": "your creature in front", "each enemy on the bench": "each creature on your bench", "an enemy on the bench": "a creature on your bench",
    "any enemy that is hurt": "any creature of yours that is hurt", "each enemy candle": "each candle of yours", "an enemy": "a creature of yours",
    "the enemy": "you", "of theirs": "of yours", "your": "their", "yours": "theirs", "you": "they",
}
_SIDE = re.compile(rf"\b({'|'.join(sorted(_ACROSS, key=len, reverse=True))})\b", re.I)


def _read(said: str, mine: bool) -> str:
    """These words, which name no card, as they are read on this side."""
    def across(m: re.Match[str]) -> str:
        word = _ACROSS[m[0].lower()]
        return word[0].upper() + word[1:] if m[0][0].isupper() else word

    return said if mine else _SIDE.sub(across, said)


def _told(words: Callable[..., str]) -> Callable[..., str]:
    """A card whose words cannot be made shows none: its board is drawn all the same."""
    return faults.skips(words, lambda thing, *_: getattr(thing, "name", ""), "")


@_told
def lights(xs: tuple[str, ...]) -> str:
    """"2 ember, 1 rain"."""
    parts = [f"{xs.count(x)} {x if x != ANY else 'of any'}" for x in dict.fromkeys(xs)]
    return ", ".join(parts)


def _n(n: Any, unit: str = "") -> str:
    if isinstance(n, int):
        return f"{n}{' ' + unit if unit else ''}{'s' if unit and n != 1 and unit != 'damage' else ''}"
    unit = f" {unit}" if unit else ""
    if n.base:
        return f"{n.base}{unit}, and {n.k} more for each {_EACH[n.what]}"
    return f"{n.k}{unit} for each {_EACH[n.what]}"


def _to(d: Do, aim: tuple[str, ...]) -> str:
    if d.who in ("target", "second"):
        i = 0 if d.who == "target" else 1
        return _AIM[aim[i]] if i < len(aim) else "it"
    return _WHO[d.who]


def _do(d: Do, aim: tuple[str, ...], named: str, mine: bool) -> str:
    """One effect as a clause; ``named``: whom this sentence has just spoken of, so that "it" will do. What a card tells its
    owner to do has the name of a side before it only across the table: "draw a card", "they draw a card"."""
    they = "" if mine else "they "
    who = "it" if named and d.who == named else _to(d, aim)
    op, n = d.op, d.n
    said = {
        "hurt": lambda: f"it takes {_n(n, 'damage')} itself" if d.who == "self" else f"{_n(n, 'damage')} to {who}",
        "heal": lambda: f"{'it' if d.who == 'self' else who} heals {_n(n) if n != ALL else 'all its damage'}",
        "drain": lambda: "it heals as much as it took",
        "draw": lambda: f"{they}draw {'a card' if n == 1 else _n(n, 'card')}",
        "feeds": lambda: f"you may feed {'one more card' if n == 1 else f'{n} more cards'} this turn",
        "relight": lambda: "one of your candles burns again",
        "refill": lambda: f"{they}draw until you hold {n} cards",
        "feast": lambda: "it is fed every ghost on the table",
        "spend ghost": lambda: f"{_AIM[aim[0]]} goes out for good",
        "gather": lambda: "each creature on your bench gives its newest light to your creature in front",
        "gulp": lambda: f"{who} is fed the next {n} cards of your deck, whatever they are",
        "seek": lambda: f"{they}look at the top {n} cards of your deck and take {'a creature' if d.light == KIN else 'one'}; the rest go under it",
        "tuck": lambda: f"{they}put {who} under your deck",
        "regain": lambda: f"{they}take {who} back into your hand",
        "back": lambda: f"{_AIM[aim[0]]} comes back to life on your bench as what it was, holding its ghost's lights",
        "eat ghost": lambda: f"{'it' if d.who == 'self' else _AIM[aim[1]]} is fed {_AIM[aim[0]]}",
        "light": lambda: f"{'it' if d.who == 'self' else who} gains {'a' if n == 1 else n} {d.light} light{'' if n == 1 else 's'}",
        "unlight": lambda: f"{'it' if d.who == 'self' else who} loses its {'newest light' if n == 1 else f'{n} newest lights'}",
        "steal": lambda: f"it takes the newest light of {who}",
        "give": lambda: (f"{_AIM[aim[0]]} gives {'its newest light' if n == 1 else 'all its lights' if n > 8 else f'its {n} newest lights'} to {who}" if d.who == "second"
                         else f"it gives its newest light to {who}"),
        "dye": lambda: f"the newest light of {who} becomes another light you choose",
        "sleep": lambda: (f"{who} sleeps: this turn it cannot attack or step back" if d.who == "front" or aim and aim[0].startswith("mine")
                          else f"{who} falls asleep: next turn it cannot attack or step back"),
        "hold": lambda: f"{who} is held: next turn it cannot step back",
        "burn": lambda: f"{who} burns {n}: at the end of its turns it takes that much, one less each time, until it leaves the front",
        "guard": lambda: f"{who} takes {n} less damage from each attack until your next turn, wherever it stands",
        "rage": lambda: f"{who} does {n} more damage this turn",
        "swap": lambda: f"{who} comes to the front",
        "shrink": lambda: f"{who} goes back one size",
        "grow": lambda: f"{who} grows one size now, whatever lights it holds, into the form you choose",
        "fall": lambda: f"{who} falls",
        "swallow": lambda: f"it swallows {who}, lights and all; no candle goes out",
        "home": lambda: "it goes back to your hand, as the small one it was" if d.who == "self" else f"{who} goes back to its owner's hand",
    }[op]()
    return said + (f" {_IF[d.when]}" if d.when else "")


def _sentence(does: tuple[Do, ...], aim: tuple[str, ...], mine: bool) -> str:
    said, named = [], ""
    for d in does:
        said.append(_do(d, aim, named, mine))
        named = d.who if d.who in ("target", "second", "front") else named
    text = ", and ".join(said) if len(said) < 3 else ", ".join(said[:-1]) + ", and " + said[-1]
    return text[:1].upper() + text[1:] + "."


@_told
def power(p: Power, of: str = KIN, mine: bool = True) -> str:
    return _read(_power(p, of, mine), mine)


def _power(p: Power, of: str, mine: bool) -> str:
    if p.when == "always":
        table = {**_ALWAYS, **_PLACE_ALWAYS} if of == PLACE else _ALWAYS
        return " ".join(table[d.op].format(n=d.n) for d in p.does)
    said = _sentence(p.does, p.aim, mine)
    said = said[:1].lower() + said[1:]
    if of == PLACE:
        return ("When a creature is laid: " if p.when == "laid" else _WHEN[p.when]) + said.replace("your bench", "the bench of whose turn it is")
    if p.when == "foe came":
        said = said.replace("the enemy in front", "that one")
    return _WHEN[p.when] + said


def attack_hit(a: Attack) -> str:
    """The damage in words, for an attack whose number is counted."""
    if a.hit == MIRROR:
        return "As hard as the hardest of theirs could hit, in front or on the bench"
    said = _n(a.hit, "damage")
    return f"{said}, {a.times} times" if a.times > 1 else said


@_told
def attack_more(a: Attack, mine: bool = True) -> str:
    """What an attack does besides its damage."""
    said = []
    for d in a.does:
        said.append(f"{_IF[d.when]} already, it falls" if d.op == "harder" and d.n == ALL else
                    f"{_n(d.n)} more {_IF[d.when]}" if d.op == "harder" else _do(d, (a.aim,), "", mine))
    if isinstance(a.hit, Per):
        said.insert(0, attack_hit(a))
    elif a.times > 1:
        said.insert(0, f"{a.times} times")
    text = "; ".join(said)
    return _read(text[:1].upper() + text[1:] + ".", mine) if text else ""


@_told
def text(card: Card, mine: bool = True) -> str:
    """All of a card in words: its powers and what its attacks do, or what the charm or place does."""
    return " ".join(lines(card, mine))


@_told
def across(card: Card) -> str:
    """The card as it is read across the table, or "" where that is how it is printed: each power and each attack on a line of its own."""
    return "" if text(card, False) == text(card) else "\n".join(lines(card, False))


def lines(card: Card, mine: bool) -> list[str]:
    """What it says, each power and each attack by itself."""
    if card.kind == KIN:
        parts = [f"{a.name} ({'free' if not a.cost else f'{a.cost} lights' if a.cost > 1 else '1 light'}): "
                 + (f"{a.hit} damage. " if isinstance(a.hit, int) and a.hit and a.times == 1 else f"{a.hit} damage, " if isinstance(a.hit, int) and a.hit else "")
                 + attack_more(a, mine) for a in card.attacks]
        return [power(p, KIN, mine) for p in card.powers] + [p.strip() for p in parts]
    if card.kind == CHARM:
        return [_read(_sentence(card.does, card.aim, mine), mine) if card.does else "Fed to a creature, it gives both lights."]
    return [power(p, PLACE, mine) for p in card.powers]


@_told
def haunt(h: Haunt, mine: bool = True, in_all: int = 0) -> str:
    """What it does for the creature that carries it. What happens when it grows happens each time: it has this for good. ``in_all``: how much of the
    same it has with this, if it has more of it: its own 2 and a haunt's 1 were read as two answers to one question (a new player, 2026-12-29)."""
    said = " ".join(power(p, KIN, mine) for p in h.powers).replace(_WHEN["grown"], "Each time it grows: ")
    return said + (f" That is {in_all} in all." if in_all else "")


#: A haunt while its ghost is still to be fed, to whom nobody knows: it speaks of whoever that will be, and of no side.
_FED_TO = {
    "claws": "whoever it is fed to does {n} more damage with its attacks", "free step": "whoever it is fed to steps back for free", "health": "whoever it is fed to has {n} more health",
    "hide": "attacks do {n} less damage to whoever it is fed to", "sting": "whoever attacks the one it is fed to takes {n} damage",
    "drink": "whoever it is fed to heals {n} each time its attack does damage", "claws when hurt": "whoever it is fed to does {n} more damage while it is hurt",
    "claws when new": "whoever it is fed to does {n} more damage in the turn it comes to the front",
    "dawn heal": "whoever it is fed to heals {n} at the start of each of its turns", "felled draw": "whoever it is fed to draws {n} when its attack makes an enemy fall",
    "fall hurt": "when the one it is fed to falls, the one across from it takes {n} damage", "grown draw": "whoever it is fed to draws {n} each time it grows",
}


@_told
def ghost(h: Haunt) -> str:
    said = [_FED_TO[d.op if p.when == "always" else f"{p.when} {d.op}"].format(n=(_n(d.n, "card") if d.n != 1 else "a card") if d.op == "draw" else d.n)
            for p in h.powers for d in p.does]
    return f"{h.name}: {', and '.join(said)}."


#: What an attack whose damage is counted has counted: one of them, several of them.
_COUNTED = {
    "lights": ("light it holds", "lights it holds"), "haunts": ("haunt it carries", "haunts it carries"),
    "kinds": ("light it holds", "different lights it holds"), "hurt": ("damage on it",) * 2,
    "fed": ("card you have fed this turn", "cards you have fed this turn"), "bench": ("creature on your bench", "creatures on your bench"),
    "ghosts": ("ghost of yours", "ghosts of yours"), "hand": ("card in your hand", "cards in your hand"),
    "small": ("other small creature of yours", "other small creatures of yours"),
    "foe out": ("candle of theirs that is out", "candles of theirs that are out"), "out": ("candle of yours that is out", "candles of yours that are out"),
}
_BECAUSE = {
    "foe hurt": "because the enemy in front is hurt", "foe bigger": "because the enemy in front is larger",
    "just came": "because it came to the front this turn", "one fell": "because one of yours fell",
}


@_told
def strikes(a: Attack, blows: tuple[int, ...], own: int, count: int, more: Iterable[tuple[str, int]] = (), whom: str = "", less: int = 0,
            cost: int = 0, has: int = 0, mine: bool = True, grown: bool = False, picked: str = "") -> str:
    """The number of an attack, and what it is made of: "Its attack does 6: Take Root 5, and 1 from Claw. It asks for 3 lights and has 5."

    ``blows``: each of them, and what follows is of the first; ``own``: what of it is the attack's; ``count``: how many it has counted for that; ``more``: what else adds to it,
    by the name of a card or a haunt, or by the condition it asks for; ``less``: what ``whom``, whom it strikes, takes off, or ``picked``,
    where the attack picks whom it hurts."""
    does = f"{'would do' if grown or has < cost else 'does'} {sum(blows)}"
    it = f"{'Grown, its' if grown else 'Its'} attack"
    asks = f" It asks for {_n(cost, 'light') if cost else 'no light'}" + (f" and has {has or 'none'}." if cost else ".")
    if not whom:
        asks += " Nobody stands across from it: that puts out one candle instead."
    if any(d.op == "harder" and d.n == ALL for d in a.does) and "falls" in dict(more):
        return f"{it}, {a.name}, {does}: {whom} is hurt already, so it falls.{asks}"
    struck = [d for d in a.does if d.op == "hurt" and d.who == "target"] if a.hit == 0 else []
    if struck:
        at = _read(_AIM[a.aim], mine)
        vain = [why for why, _ in more]  # only the blow at the one in front grows by these: with two Ringmistresses behind it the paw stayed at 3 (a new player, 2026-12-28)
        said = f" {', '.join(vain[:-1])}{' and ' if vain[1:] else ''}{vain[-1]} add{'s' * (len(vain) == 1)} nothing to that." if vain else ""
        if picked and less:
            return f"{it} {does}: {a.name} {struck[0].n} to {at}, and {picked} takes {less} less.{said}{asks}"
        return f"{it}, {a.name}, {does} to {at}.{said}{asks}" if blows[0] else f"{it} {does}: {a.name} does {struck[0].n} to {at}, and there is none.{asks}"
    if isinstance(a.hit, Per) and a.hit != MIRROR:
        if not own:
            return f"{it} {does}: {a.name} does {_read(_n(a.hit), mine)}.{asks}"
        counted = f"{a.hit.k * count} for " + (f"{count} {_read(_COUNTED[a.hit.what][count != 1], mine)}" if a.hit.what != "hurt" else "the damage on it")
        parts = [f"{a.name} {a.hit.base}"] * bool(a.hit.base) + [counted if a.hit.base else f"{a.name} {counted}"] * bool(count)
    else:
        parts = [f"{a.name} {own}" + (_read(", as hard as the hardest of theirs could hit", mine) if a.hit == MIRROR else "")]
    parts += [f"{m} {_read(_BECAUSE[why], mine) if why in _BECAUSE else f'from {why}'}" for why, m in more]
    parts += [f"{whom} takes {less} less"] * bool(less)
    if len(blows) > 1:
        does += f", {blows[0]} with each of its {len(blows)} blows" if len({*blows}) == 1 else ", " + " and then ".join(map(str, blows))
    if parts == [f"{a.name} {own}"]:
        return f"{it}, {a.name}, {does}.{asks}"
    return f"{it} {does}: {', '.join(parts[:-1])}{', and ' if parts[1:] else ''}{parts[-1]}.{asks}"


def mark(of: str, n: int, now: bool) -> str:
    """What is the matter with a creature in play, and until when. ``now``: it is its own side's turn."""
    turn = "this turn" if now else "on its next turn"
    return {
        "asleep": f"{turn.capitalize()} it cannot attack, step back or use a power, unless it grows.",
        "held": f"{turn.capitalize()} it cannot step back.",
        "burns": f"At the end of {'this turn' if now else 'its next turn'} it takes {n} damage, and one less each turn after that, until it leaves the front.",
        "guard": f"Until its next turn, attacks do {n} less damage to it.",
        "damage_up": f"This turn its attacks do {n} more damage.",
    }[of]


@_told
def size(card: Card) -> str:
    return SIZES[card.size]


@_told
def becomes(card: Card, forms: tuple[Card, ...]) -> str:
    """What it can grow into, and with which lights."""
    return f"Grows into {', or into '.join(f'{f.name} with {lights(f.needs)}' for f in forms)}." if forms else ""
