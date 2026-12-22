"""A card's words, made from what it does, so that the two cannot differ."""
from __future__ import annotations

from typing import Any, Callable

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
    "other": "another of your creatures", "mine hurt": "one of your creatures", "bench": "a creature on your bench",
    "foe": "an enemy", "foe bench": "an enemy on the bench", "foe hurt": "any enemy that is hurt", "foe lit": "an enemy",
    "large": "a grown or vast creature of either side", "can grow": "a creature of either side", "ghost": "one of your ghosts",
    "any ghost": "a ghost of either side", "hand": "a card from your hand", "pile": "a card from your used pile",
}
_WHEN = {
    "fed": "Each time it is fed: ", "grown": "When it becomes this: ", "grown up": "When it grows up: ", "fall": "When it falls: ",
    "felled": "When its attack makes an enemy fall: ", "came": "When it comes to the front: ", "foe came": "When an enemy comes to the front across from it: ",
    "dawn": "At the start of your turn: ", "laid": "When you lay it: ", "charm": "Each time you play a charm: ",
    "any fall": "When any creature falls: ", "once": "Once a turn: ",
}
_IF = {
    "foe hurt": "if the enemy in front is hurt", "foe bigger": "if the enemy in front is larger",
    "just came": "if it came to the front this turn", "one fell": "if one of yours fell since your last turn",
    "unlit": "if it is on the bench and holds no light", "bench": "if this one is on the bench", "front": "if this one is in front",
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
    "feeds": "Each side may feed {n} more card a turn.", "ghost light": "A ghost gives {n} more light when it is eaten.",
}
_PLACE_ALWAYS = {"all hide": "Attacks do {n} less damage.", "small claws": "Small creatures' attacks do {n} more damage."}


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


def _do(d: Do, aim: tuple[str, ...], named: str) -> str:
    """One effect as a clause; ``named``: whom this sentence has just spoken of, so that "it" will do."""
    who = "it" if named and d.who == named else _to(d, aim)
    op, n = d.op, d.n
    said = {
        "hurt": lambda: f"it takes {_n(n, 'damage')} itself" if d.who == "self" else f"{_n(n, 'damage')} to {who}",
        "heal": lambda: f"{'it' if d.who == 'self' else who} heals {_n(n) if n != ALL else 'all its damage'}",
        "drain": lambda: "it heals as much as it took",
        "draw": lambda: f"draw {'a card' if n == 1 else _n(n, 'card')}",
        "feeds": lambda: f"you may feed {'one more card' if n == 1 else f'{n} more cards'} this turn",
        "relight": lambda: "one of your candles burns again",
        "refill": lambda: f"draw until you hold {n} cards",
        "feast": lambda: "it eats every ghost on the table",
        "spend ghost": lambda: f"{_AIM[aim[0]]} goes out for good",
        "gather": lambda: "each creature on your bench gives its newest light to your creature in front",
        "gulp": lambda: f"{who} is fed the next {n} cards of your deck, whatever they are",
        "seek": lambda: f"look at the top {n} cards of your deck and take {'a creature' if d.light == KIN else 'one'}; the rest go under it",
        "tuck": lambda: f"put {who} under your deck",
        "regain": lambda: f"take {who} back into your hand",
        "back": lambda: f"{_AIM[aim[0]]} comes back to life on your bench as what it was, holding its ghost's lights",
        "eat ghost": lambda: f"it eats {_AIM[aim[0]]}" if d.who == "self" else f"{_AIM[aim[1]]} eats {_AIM[aim[0]]}",
        "light": lambda: f"{'it' if d.who == 'self' else who} gains {'a' if n == 1 else n} {d.light} light{'' if n == 1 else 's'}",
        "unlight": lambda: f"{'it' if d.who == 'self' else who} loses its {'newest light' if n == 1 else f'{n} newest lights'}",
        "steal": lambda: f"it takes the newest light of {who}",
        "give": lambda: (f"{_AIM[aim[0]]} gives {'its newest light' if n == 1 else 'all its lights' if n > 8 else f'its {n} newest lights'} to {who}" if d.who == "second"
                         else f"it gives its newest light to {who}"),
        "dye": lambda: f"the newest light of {who} becomes another light you choose",
        "sleep": lambda: (f"{who} sleeps: this turn it cannot attack or step back" if d.who == "front" or aim and aim[0].startswith("mine")
                          else f"{who} falls asleep: next turn it cannot attack or step back"),
        "hold": lambda: f"{who} is held: next turn it cannot step back",
        "burn": lambda: f"{who} burns {n}: at the end of its turns it takes that much, one less each time, until it steps back",
        "guard": lambda: f"until your next turn, attacks do {n} less damage to {who}",
        "rage": lambda: f"{who} does {n} more damage this turn",
        "swap": lambda: f"{who} comes to the front",
        "shrink": lambda: f"{who} goes back one size",
        "grow": lambda: f"{who} grows one size now, whatever lights it holds, into the form you choose",
        "fall": lambda: f"{who} falls",
        "swallow": lambda: f"it swallows {who}, lights and all; no candle goes out",
        "home": lambda: "it goes back to your hand, as the small one it was" if d.who == "self" else f"{who} goes back to its owner's hand",
    }[op]()
    return said + (f" {_IF[d.when]}" if d.when else "")


def _sentence(does: tuple[Do, ...], aim: tuple[str, ...]) -> str:
    said, named = [], ""
    for d in does:
        said.append(_do(d, aim, named))
        named = d.who if d.who in ("target", "second", "front") else named
    text = ", and ".join(said) if len(said) < 3 else ", ".join(said[:-1]) + ", and " + said[-1]
    return text[:1].upper() + text[1:] + "."


@_told
def power(p: Power, of: str = KIN) -> str:
    if p.when == "always":
        table = {**_ALWAYS, **_PLACE_ALWAYS} if of == PLACE else _ALWAYS
        return " ".join(table[d.op].format(n=d.n) for d in p.does)
    said = _sentence(p.does, p.aim or ("bench",) * 2)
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
def attack_more(a: Attack) -> str:
    """What an attack does besides its damage."""
    said = []
    for d in a.does:
        said.append(f"{_IF[d.when]} already, it falls" if d.op == "harder" and d.n == ALL else
                    f"{_n(d.n)} more {_IF[d.when]}" if d.op == "harder" else _do(d, (a.aim,), ""))
    if isinstance(a.hit, Per):
        said.insert(0, attack_hit(a))
    elif a.times > 1:
        said.insert(0, f"{a.times} times")
    text = "; ".join(said)
    return text[:1].upper() + text[1:] + "." if text else ""


@_told
def text(card: Card) -> str:
    """All of a card in words: its powers and what its attacks do, or what the charm or place does."""
    if card.kind == KIN:
        parts = [f"{a.name} ({'free' if not a.cost else f'{a.cost} lights' if a.cost > 1 else '1 light'}): "
                 + (f"{a.hit} damage. " if isinstance(a.hit, int) and a.hit and a.times == 1 else f"{a.hit} damage, " if isinstance(a.hit, int) and a.hit else "")
                 + attack_more(a) for a in card.attacks]
        return " ".join([power(p) for p in card.powers] + [p.strip() for p in parts])
    if card.kind == CHARM:
        if not card.does:
            return "Fed to a creature, it gives both lights."
        return _sentence(card.does, card.aim)
    return " ".join(power(p, PLACE) for p in card.powers)


@_told
def haunt(h: Haunt) -> str:
    return " ".join(power(p) for p in h.powers)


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
