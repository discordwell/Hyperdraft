"""How an ABYS rule is said, and a card's printed text made from its rules.

Each builder in ``_mechanics`` makes its sentence from the arguments its code
runs with, out of the phrases here, and carries it as ``depths_text`` on the
callable it returns (``said``). ``render_text`` joins a card's keywords and
its rules' sentences into the card's text, so the text and the effect cannot
drift apart. Keyword and mechanic names come from ``keywords.py``; bands are
named as the board names them.
"""

from __future__ import annotations

from collections.abc import Iterable

from src.cards.depths.keywords import KEYWORDS

UNTIL_END_OF_TURN = "until end of turn"
ENEMY_FLAGSHIP = "the enemy Flagship"
# _lowest_hull over the opposing Vessels, which include the Flagship.
LEAST_HULL = "the opposing Vessel with the least hull left, the Flagship included"
DEEP_OR_CRUSH = "DEEP or CRUSH"


def said(rule, text: str):
    """``rule`` (a setup or an effect) carrying its sentence."""
    rule.depths_text = text
    return rule


def sentence(text: str) -> str:
    return text[:1].upper() + text[1:] + "."


def join(clauses: Iterable[str | None]) -> str:
    """``a``, ``a and b``, ``a, b and c``; with a serial comma when a clause has its own "and"."""
    parts = [clause for clause in clauses if clause]
    if len(parts) <= 1:
        return "".join(parts)
    last = ", and " if any(" and " in part for part in parts) else " and "
    return ", ".join(parts[:-1]) + last + parts[-1]


def keyword_names(keywords: Iterable[str]) -> list[str]:
    """Display names, in ``KEYWORDS``' order."""
    keywords = set(keywords)
    return [name for key, name in KEYWORDS.items() if key in keywords]


def stats(power: int, hull: int) -> str:
    return f"+{power}/+{hull}"


def gain(tc: int, sc: int) -> str | None:
    pools = join([f"{tc} TC" if tc else None, f"{sc} SC" if sc else None])
    return f"gain {pools}" if pools else None


def draw(count: int) -> str | None:
    return f"draw {count}" if count else None


def pump(power: int, who: str = "") -> str | None:
    """``+P/+0 until end of turn``; with ``who``, ``<who> gets +P/+0 until end of turn``."""
    if not power:
        return None
    bonus = f"{stats(power, 0)} {UNTIL_END_OF_TURN}"
    return f"{who} gets {bonus}" if who else bonus


def deal(amount: int, to: str) -> str | None:
    return f"deal {amount} damage to {to}" if amount else None


def drones(count: int) -> str | None:
    """``_mechanics._drone``: an Abyss Drone token, 1/1 with Homing, at SURFACE."""
    if not count:
        return None
    made = "an Abyss Drone" if count == 1 else f"{count} Abyss Drones"
    return f"create {made} (1/1, {KEYWORDS['homing']}) at SURFACE"


def longest_in_play(count: int) -> str:
    """The first ``count`` opposing Vessels on the battlefield, the Flagship left out."""
    return "the opposing Vessel longest in play" if count == 1 else f"the {count} opposing Vessels longest in play"


def flagship_first(count: int) -> str:
    """The first ``count`` opposing Vessels on the battlefield: the Flagship is always the first."""
    if count == 1:
        return ENEMY_FLAGSHIP
    return f"{ENEMY_FLAGSHIP} and {longest_in_play(count - 1)}"


def render_text(card) -> str:
    """A card's printed text: its keywords, a Mine's rule, then its setup's and
    its cast effect's sentences."""
    parts = [f"{name}." for name in keyword_names(getattr(card, "depths_keywords", None) or ())]
    damage = getattr(card, "depths_mine_damage", None)
    if damage:
        hit = f"deals {damage} damage to the enemy Vessel that sets it off"
        if getattr(card, "depths_mine_detects", None):
            hit += " and detects it"
        band = card.depths_default_depth.name
        parts += [sentence(hit), f"Laid at {band} unless you choose another band."]
    for rule in (card.setup_interceptors, getattr(card, "cast_effect_fn", None)):
        if rule is None:
            continue
        text = getattr(rule, "depths_text", None)
        if text is None:
            raise ValueError(f"{card.name}: a rule with no sentence ({rule!r})")
        parts.append(text)
    return " ".join(parts)


__all__ = ["render_text"]
