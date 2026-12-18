"""Magic's card hints (``src/ai/mtg/hints.json``, PLAN §1.8; MTG-11 step 6).

The file holds one entry per served card (``src/decks/served.py``), keyed by name, whose ``sha`` is
``features.card_sha`` of the card's rules text and stats now. Each ``role`` claim is checked by playing the card
on MTG-9's chance-census table (``test_port.census_position``: seat 0's main phase, five basics and two Grizzly
Bears a side, eight of each mana) through the port, aimed at the other seat where it can be, and reading what
happened:

- ``removal``: a creature or planeswalker destroyed, exiled from the battlefield or dealt damage;
- ``burn``: damage dealt to a player or a creature;
- ``counter``: the other seat's Shock, Lightning Strike or The Unagi of Kyoshi Island, cast in reply to the
  seat's pass, is countered by it (it leaves the stack without dealing damage or entering);
- ``draw``: a card drawn, or put from the seat's library into its hand (a zone change into the hand that names
  the library or no zone it came from);
- ``threat``: the card, or a creature or planeswalker it made, is on the battlefield once the stack is empty.

No served card is ``bot_can_play: false`` (PLAN §1.8 item 3: a served deck may hold none).
"""
from __future__ import annotations

import copy
import json

import pytest

from src.ai.core.fork import fork
from src.ai.mtg.features import HINTS, card_sha
from src.ai.mtg.port import PORT, selection
from src.cards import ALL_CARDS
from src.decks import load_deck
from src.decks.served import ALL_DECKS
from src.engine.queries import is_creature
from src.engine.types import EventType, ZoneType
from tests.ai.mtg.test_port import _fund, census_position

ROLES = ("removal", "burn", "counter", "draw", "threat")
TIMINGS = (None, "hold", "main2", "opp_end")
DOC = json.loads(HINTS.read_text())
SERVED = sorted({cd.name for deck in ALL_DECKS.values() for cd in load_deck(ALL_CARDS, deck)})
THEIR_SPELLS = ("Shock", "Lightning Strike", "The Unagi of Kyoshi Island")


def check_entries(cards: dict) -> None:
    missing = [n for n in SERVED if n not in cards]
    assert not missing, f"served cards with no hint: {missing}"
    assert not sorted(set(cards) - set(SERVED)), "hints for cards no deck serves"
    stale = [n for n in SERVED if cards[n]["sha"] != card_sha(ALL_CARDS[n])]
    assert not stale, f"hints older than their card's text or stats: {stale}"
    for name in SERVED:
        entry = cards[name]
        assert set(entry) <= {"sha", "timing", "bot_can_play", "role", "reach"}, name
        assert entry["timing"] in TIMINGS and (entry["role"] is None or entry["role"] in ROLES), name
        assert entry["bot_can_play"] is True, name
        assert entry.get("reach") is None or entry["role"] == "burn", name


def test_every_served_card_has_a_hint_and_none_is_stale():
    check_entries(DOC["cards"])


def test_a_missing_or_stale_hint_fails():
    dropped = copy.deepcopy(DOC["cards"])
    dropped.pop("Shock")
    with pytest.raises(AssertionError, match="no hint: \\['Shock'\\]"):
        check_entries(dropped)
    stale = copy.deepcopy(DOC["cards"])
    stale["No More Lies"]["sha"] = "0" * 64
    with pytest.raises(AssertionError, match="older than their card"):
        check_entries(stale)


def _put(game, owner, name, zone):
    cd = ALL_CARDS[name]
    obj = game.create_object(name=name, owner_id=owner, zone=zone, characteristics=cd.characteristics, card_def=cd)
    if zone == ZoneType.BATTLEFIELD:
        obj.entered_zone_at = -1
        obj.state.summoning_sickness = False
    return obj


def _aimed(game, seat, actions):
    """The first action aimed only at the other seat's objects or the other seat, else the first."""
    def theirs(t):
        obj = game.state.objects.get(t)
        return (obj.controller if obj is not None else t) != seat
    return next((a for a in actions if a.targets and all(theirs(t) for t in a.targets)), actions[0])


def _answer(game, seat, d, legal):
    if d.kind in ("main", "respond"):
        return next(a for a in legal if a.id == "pass")
    if d.seat != seat:
        return legal[-1]          # the other seat declines (No More Lies' "pay {3}?")
    for a in legal:
        picked = selection(a.id)
        if any(isinstance(o, str) and o in game.state.objects and game.state.objects[o].controller != seat
               for o in picked):
            return a
    return legal[-1]


def _play_out(game, seat):
    for _ in range(200):
        d = PORT.decision(game)
        if d is None or (d.kind in ("main", "respond") and game.stack.is_empty() and d.seat == seat):
            return
        legal = [a for a in PORT.legal(game, d) if a.disabled_reason is None]
        assert PORT.apply(game, _answer(game, seat, d, legal)).ok


def _cast(game, seat, card):
    actions = [a for a in PORT.legal(game, PORT.decision(game)) if a.source == card.id and a.kind == "cast"]
    if not actions:
        return False
    assert PORT.apply(game, _aimed(game, seat, actions)).ok
    return True


def _shows(name, role):
    position, seat = census_position()
    opp = next(p for p in position.state.players if p != seat)
    if role == "counter":
        return any(_counters(position, seat, opp, name, theirs) for theirs in THEIR_SPELLS)
    game = fork(position)
    card = _put(game, seat, name, ZoneType.HAND)
    _fund(game, seat)
    PORT.adopt(game, "main")
    before = len(game.state.event_log)
    if not _cast(game, seat, card):
        return False
    _play_out(game, seat)
    events = game.state.event_log[before:]
    state = game.state

    def is_unit(oid):
        obj = state.objects.get(oid)
        return obj is not None and (is_creature(obj, state) or "PLANESWALKER" in {t.name for t in obj.characteristics.types})

    if role == "removal":
        return any((e.type == EventType.OBJECT_DESTROYED and is_unit(e.payload.get("object_id")))
                   or (e.type == EventType.ZONE_CHANGE and e.payload.get("from_zone_type") == ZoneType.BATTLEFIELD
                       and e.payload.get("to_zone_type") == ZoneType.EXILE)
                   or (e.type == EventType.DAMAGE and is_unit(e.payload.get("target"))) for e in events)
    if role == "burn":
        return any(e.type == EventType.DAMAGE and (e.payload.get("target") in state.players
                                                   or is_unit(e.payload.get("target"))) for e in events)
    if role == "draw":
        # A look-and-take spell moves its card to the hand with a zone change that names no zone it came from.
        return any(e.type == EventType.DRAW or (
            e.type == EventType.ZONE_CHANGE and e.payload.get("from_zone_type") in (ZoneType.LIBRARY, None)
            and e.payload.get("to_zone_type") == ZoneType.HAND) for e in events)
    if role == "threat":
        mine = [state.objects[o] for o in state.zones["battlefield"].objects if state.objects[o].controller == seat]
        return card.zone == ZoneType.BATTLEFIELD or any(
            is_unit(o.id) and o.name not in ("Grizzly Bears",) for o in mine)
    raise AssertionError(role)


def _counters(position, seat, opp, name, theirs_name):
    game = fork(position)
    card = _put(game, seat, name, ZoneType.HAND)
    theirs = _put(game, opp, theirs_name, ZoneType.HAND)
    _fund(game, seat)
    _fund(game, opp)
    PORT.adopt(game, "main")
    assert PORT.apply(game, next(a for a in PORT.legal(game, PORT.decision(game)) if a.id == "pass")).ok
    d = PORT.decision(game)
    if d is None or d.seat != opp:
        return False
    cast = [a for a in PORT.legal(game, d) if a.source == theirs.id and a.kind == "cast"]
    if not cast:
        return False
    assert PORT.apply(game, _aimed(game, opp, cast)).ok
    d = PORT.decision(game)
    if d is not None and d.seat == opp:   # the caster holds priority first, and passes it
        assert PORT.apply(game, next(a for a in PORT.legal(game, d) if a.id == "pass")).ok
        d = PORT.decision(game)
    if d is None or d.seat != seat:
        return False
    answers = [a for a in PORT.legal(game, d) if a.source == card.id and theirs.id in a.targets]
    if not answers:
        return False
    before = len(game.state.event_log)
    assert PORT.apply(game, answers[0]).ok
    _play_out(game, seat)
    events = game.state.event_log[before:]
    dealt = any(e.type == EventType.DAMAGE and (e.source == theirs.id or e.payload.get("source") == theirs.id)
                for e in events)
    return theirs.zone in (ZoneType.GRAVEYARD, ZoneType.EXILE) and not dealt


_CLAIMS = [(n, e["role"]) for n, e in sorted(DOC["cards"].items()) if e["role"]]


@pytest.mark.parametrize("name,role", _CLAIMS, ids=[f"{n}-{r}" for n, r in _CLAIMS])
def test_a_role_claim_shows_in_the_cards_play(name, role):
    assert _shows(name, role), f"{name} played on the census table shows no {role}"
