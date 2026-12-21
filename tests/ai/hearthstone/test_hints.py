"""Hearthstone's hints (HS-9 step 6; PLAN §1.8): ``src/ai/hearthstone/hints.json``.

The rule: a served card is hard removal when it is played at a single enemy minion and that minion is destroyed
(not by damage), transformed into another minion (its name changes; Aldor Peacekeeper's Attack of 1 is not) or
taken: measured on a fork of the chance census's position
(``chance_census.position``) with its enemy Boulderfist Ogre given 1 damage (a damaged minion with 6 Attack
and 6 Health left, which no served card's damage kills), every listed play of the card at that Ogre applied.
Its hint is ``{"timing": "hold", "role": "hard removal"}``: the bot keeps it for a big minion (``features``).

- every served card the rule finds has an entry, and no other card has one;
- no entry is stale: each holds the sha256 of its card's rules text and stats (``card_hash``);
- each role is what the card's events show on a fork (the rule's own measurement, run here).

``python3 -m tests.ai.hearthstone.test_hints`` writes the file from the rule.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from src.ai.core.fork import fork
from src.ai.hearthstone.port import PORT, opponent, served
from src.engine.types import EventType, ZoneType
from tests.ai.hearthstone.chance_census import _put, enabled, position

HINTS = Path(__file__).resolve().parents[3] / "src" / "ai" / "hearthstone" / "hints.json"
RULE = ("hard removal: played at a single enemy minion, it destroys it (not by damage), transforms it into another "
        "minion or takes it; measured by tests/ai/hearthstone/test_hints.py")
HOLD = {"timing": "hold", "role": "hard removal"}


def card_hash(card) -> str:
    ch = card.characteristics
    stats = [card.text or "", card.mana_cost or "", ch.power, ch.toughness, sorted(t.name for t in ch.types)]
    return hashlib.sha256(json.dumps(stats).encode()).hexdigest()


def removes(label: str, card) -> bool:
    """Whether ``card`` played at the census position's damaged enemy Ogre destroys, transforms or takes it."""
    base, seat = position(label)
    game = fork(base)
    state = game.state
    other = opponent(game, seat)
    ogre = next(state.objects[o] for o in state.zones["battlefield"].objects
                if state.objects[o].controller == other and state.objects[o].name == "Boulderfist Ogre")
    ogre.state.damage = 1
    obj = _put(game, card, seat, ZoneType.HAND)
    for action in enabled(game):
        if action.source != obj.id or action.targets != (ogre.id,):
            continue
        world = fork(game)
        before = len(world.state.event_log)
        assert PORT.apply(world, action).ok
        after = world.state.objects[ogre.id]
        if after.controller == seat or after.name != ogre.name:
            return True
        if any(e.type == EventType.OBJECT_DESTROYED and e.payload.get("object_id") == ogre.id
               and e.payload.get("reason") != "lethal_damage" for e in world.state.event_log[before:]):
            return True
    return False


def hard_removal() -> dict[str, str]:
    """The rule's cards, by name, with their hash."""
    found = {}
    for label, deck in served().items():
        for card in {c.name: c for c in deck.cards}.values():
            if card.name not in found and removes(label, card):
                found[card.name] = card_hash(card)
    return found


def _served_cards() -> dict[str, object]:
    return {c.name: c for deck in served().values() for c in deck.cards}


def test_every_card_the_rule_finds_has_an_entry_and_no_other():
    entries = json.loads(HINTS.read_text())["cards"]
    found = hard_removal()
    assert sorted(entries) == sorted(found)
    assert all({k: v for k, v in entries[name].items() if k != "sha256"} == HOLD for name in found)


def test_no_entry_is_stale():
    entries = json.loads(HINTS.read_text())["cards"]
    cards = _served_cards()
    stale = [name for name, entry in entries.items() if name not in cards or entry["sha256"] != card_hash(cards[name])]
    assert stale == []


def test_a_changed_text_or_stat_makes_an_entry_stale():
    entries = json.loads(HINTS.read_text())["cards"]
    name = sorted(entries)[0]
    card = _served_cards()[name]
    changed = type(card)(**{**card.__dict__, "text": card.text + " "})
    assert card_hash(changed) != entries[name]["sha256"]


def test_each_role_is_what_its_card_does_on_a_fork():
    entries = json.loads(HINTS.read_text())["cards"]
    homes = {}
    for label, deck in served().items():
        for card in deck.cards:
            homes.setdefault(card.name, (label, card))
    assert entries
    assert [name for name in entries if not removes(*homes[name])] == []


if __name__ == "__main__":
    cards = {name: {**HOLD, "sha256": digest} for name, digest in sorted(hard_removal().items())}
    HINTS.write_text(json.dumps({"rule": RULE, "cards": cards}, indent=2) + "\n")
    print(f"{len(cards)} cards: {sorted(cards)}")
