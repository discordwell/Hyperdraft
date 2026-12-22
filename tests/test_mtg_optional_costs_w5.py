"""An optional cost is a cast of its own (CR 601.2b), for a person and a bot.

Six served cards print one: kicker (Burst Lightning, Firebending Lesson,
Consult the Star Charts), "you may collect evidence N" (Analyze the Pollen,
Deadly Cover-Up) and "you may blight N" (Requiting Hex). Beside each plain
cast, `PrioritySystem.get_legal_actions` offers a cast that names the cost
when it can be paid now. Taking it pays the cost with the spell's: the
kicker's mana, or the graveyard cards or the creature the caster picks, asked
before the targets and paid with the rest (CR 601.2h). Every cast marks the
spell paid or not for its resolve. The plain cast asks nothing.

At the wave-5 base each card asked for its cost after the spell was cast
(a CAST listener per card), and no cast named the cost.
"""

from __future__ import annotations

import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

import pytest

sys.path.insert(0, str(Path(__file__).parent / "cards" / "mtg"))
from mtg_card_kit import Table  # noqa: E402

from src.engine import ActionType, PlayerAction  # noqa: E402
from src.engine.mana import ManaCost  # noqa: E402
from src.engine.targeting import Target  # noqa: E402
from src.engine.types import ZoneType  # noqa: E402

FDN, TLA, EOE = "src.cards.foundations", "src.cards.avatar_tla", "src.cards.edge_of_eternities"
MKM, ECL = "src.cards.murders_karlov_manor", "src.cards.lorwyn_eclipsed"


def _ids(choice) -> list:
    return [o["id"] if isinstance(o, dict) else o for o in choice.options]


def _first(t, choice) -> list:
    return _ids(choice)[:max(choice.min_choices, 1)]


@dataclass
class Case:
    """One card: how to build a table where its optional cost can (or cannot)
    be paid, the cast's targets, and what its resolve does paid and unpaid."""
    module: str
    name: str
    ability_id: str
    words: str
    build: Callable  # (t, payable) -> (card, targets)
    paid: Callable  # (t) -> bool, after it resolved with its cost paid
    unpaid: Callable  # (t) -> bool, after it resolved unpaid
    pick: Callable | None = None  # (t) -> the ids a person picks to pay it
    answer: Callable = _first  # (t, choice) -> what the caster answers as it resolves


def _burst(t, payable):
    t.lands("Mountain", 5 if payable else 1)
    return t.card(FDN, "Burst Lightning", ZoneType.HAND), [[Target(id=t.opp.id, is_player=True)]]


def _lesson(t, payable):
    t.lands("Mountain", 5 if payable else 1)
    t.giant = t.any_card("Fire Elemental", owner=t.opp)  # a 5/4
    return t.card(TLA, "Firebending Lesson", ZoneType.HAND), [[t.giant.id]]


def _charts(t, payable):
    for name in ("Forest", "Swamp", "Mountain", "Plains", "Wastes"):
        t.any_card(name, ZoneType.LIBRARY)
    t.lands("Island", 4 if payable else 2)
    return t.card(EOE, "Consult the Star Charts", ZoneType.HAND), []


def _pollen(t, payable):
    t.evidence = [t.any_card("Craterhoof Behemoth" if payable else "Grizzly Bears", ZoneType.GRAVEYARD)]
    t.bear = t.card(FDN, "Bear Cub", ZoneType.LIBRARY)
    t.forest = t.any_card("Forest", ZoneType.LIBRARY)
    t.lands("Forest", 1)
    return t.card(MKM, "Analyze the Pollen", ZoneType.HAND), []


def _the_bear_if_offered(t, choice):
    return [t.bear.id] if t.bear.id in _ids(choice) else _ids(choice)[:1]


def _cover_up(t, payable):
    t.evidence = [t.any_card("Craterhoof Behemoth" if payable else "Grizzly Bears", ZoneType.GRAVEYARD)]
    t.named = t.any_card("Shock", ZoneType.GRAVEYARD, t.opp)
    t.lands("Swamp", 5)
    return t.card(MKM, "Deadly Cover-Up", ZoneType.HAND), []


def _hex(t, payable):
    if payable:
        t.mine, t.other = t.any_card("Grizzly Bears"), t.any_card("Serra Angel")
    t.target = t.card(FDN, "Bear Cub", owner=t.opp)
    t.lands("Swamp", 1)
    return t.card(ECL, "Requiting Hex", ZoneType.HAND), [[t.target.id]]


CASES = [
    Case(FDN, "Burst Lightning", "hand:kicker", "kicker {4}", _burst,
         paid=lambda t: t.life(t.opp) == 16, unpaid=lambda t: t.life(t.opp) == 18),
    Case(TLA, "Firebending Lesson", "hand:kicker", "kicker {4}", _lesson,
         paid=lambda t: t.giant.zone == ZoneType.GRAVEYARD,
         unpaid=lambda t: (t.giant.zone, t.giant.state.damage) == (ZoneType.BATTLEFIELD, 2)),
    Case(EOE, "Consult the Star Charts", "hand:kicker", "kicker {1}{U}", _charts,
         paid=lambda t: len(t.hand()) == 2, unpaid=lambda t: len(t.hand()) == 1),
    Case(MKM, "Analyze the Pollen", "hand:additional", "collect evidence 8", _pollen,
         paid=lambda t: t.bear.zone == ZoneType.HAND, unpaid=lambda t: t.forest.zone == ZoneType.HAND,
         pick=lambda t: [c.id for c in t.evidence], answer=_the_bear_if_offered),
    Case(MKM, "Deadly Cover-Up", "hand:additional", "collect evidence 6", _cover_up,
         paid=lambda t: t.named.zone == ZoneType.EXILE, unpaid=lambda t: t.named.zone == ZoneType.GRAVEYARD,
         pick=lambda t: [c.id for c in t.evidence]),
    Case(ECL, "Requiting Hex", "hand:additional", "blight 1", _hex,
         paid=lambda t: t.life() == 22 and t.target.zone == ZoneType.GRAVEYARD,
         unpaid=lambda t: t.life() == 20 and t.target.zone == ZoneType.GRAVEYARD,
         pick=lambda t: [t.other.id]),
]
IDS = [case.name for case in CASES]


def _resolve(t: Table, case: Case) -> None:
    """Both players pass until the stack is empty; each choice the spell asks
    as it resolves takes ``case.answer``."""
    def answer():
        choice = t.state.pending_choice
        ok, error, _ = t.game.submit_choice(choice.id, choice.player, case.answer(t, choice))
        assert ok, error

    async def act(player_id, legal):
        if t.state.pending_choice is not None:
            answer()
        return PlayerAction(type=ActionType.PASS, player_id=player_id)

    t.game.priority_system.get_human_action = act
    t._run(t.game.priority_system.run_priority_loop())
    while t.state.pending_choice is not None:
        answer()
        t._run(t.game.priority_system.run_priority_loop())


def _casts(t, card):
    return [la for la in t.offered(card) if la.type == ActionType.CAST_SPELL]


# ---------------------------------------------------------------------------
# Offered
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("case", CASES, ids=IDS)
def test_the_optional_cost_is_offered_by_name_beside_the_plain_cast_when_it_can_be_paid(case):
    t = Table()
    card, _ = case.build(t, payable=True)
    assert [(la.ability_id, la.description) for la in _casts(t, card)] == [
        (None, f"Cast {case.name}"), (case.ability_id, f"Cast {case.name} ({case.words})")]

    t = Table()
    card, _ = case.build(t, payable=False)
    assert [(la.ability_id, la.description) for la in _casts(t, card)] == [(None, f"Cast {case.name}")]


def test_a_spell_with_no_legal_target_is_offered_neither_way():
    """A guard (it passes at the base too): the target rule is the plain cast's."""
    t = Table()
    lesson = t.card(TLA, "Firebending Lesson", ZoneType.HAND)
    t.lands("Mountain", 5)
    assert _casts(t, lesson) == []  # no creature anywhere


# ---------------------------------------------------------------------------
# The plain cast
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("case", CASES, ids=IDS)
def test_the_plain_cast_asks_nothing_and_resolves_unpaid(case):
    t = Table()
    card, targets = case.build(t, payable=True)
    t.cast(card, *targets)
    assert t.state.pending_choice is None and card.zone == ZoneType.STACK
    _resolve(t, case)
    assert case.unpaid(t)


# ---------------------------------------------------------------------------
# A person takes the optional cast
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("case", CASES, ids=IDS)
def test_a_person_who_takes_the_optional_cast_pays_it_and_the_spell_resolves_paid(case):
    t = Table()
    card, targets = case.build(t, payable=True)
    untapped = sum(not land.state.tapped for land in t.battlefield(t.you))
    t.cast(card, *targets, ability_id=case.ability_id)
    if case.pick is not None:
        choice = t.state.pending_choice
        assert choice is not None and card.zone == ZoneType.HAND, "the pick is asked before the spell is cast"
        assert sum(not land.state.tapped for land in t.battlefield(t.you)) == untapped, "nothing paid yet"
        t.answer(case.pick(t))
    assert t.state.pending_choice is None and card.zone == ZoneType.STACK
    if case.name in ("Analyze the Pollen", "Deadly Cover-Up"):
        assert all(c.zone == ZoneType.EXILE for c in t.evidence)
    if case.name == "Requiting Hex":
        assert (t.other.state.counters.get("-1/-1"), t.mine.state.counters.get("-1/-1")) == (1, None)
    _resolve(t, case)
    assert case.paid(t)


@pytest.mark.parametrize("case", [c for c in CASES if c.ability_id == "hand:kicker"], ids=lambda c: c.name)
def test_a_kicked_cast_pays_the_kicker_with_the_spell(case):
    t = Table()
    card, targets = case.build(t, payable=True)
    t.cast(card, *targets, ability_id=case.ability_id)
    spell, kicker = (ManaCost.parse(c).mana_value for c in (card.characteristics.mana_cost, case.words.split()[1]))
    assert sum(land.state.tapped for land in t.battlefield(t.you)) == spell + kicker


# ---------------------------------------------------------------------------
# A bot seat takes the optional cast
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("case", CASES, ids=IDS)
def test_a_bot_seat_that_takes_the_optional_cast_pays_it_with_no_question(case):
    t = Table()
    card, targets = case.build(t, payable=True)
    ps = t.game.priority_system
    ps.ai_players.add(t.you.id)
    taken, after = [], []

    def bot(player_id, state, legal):
        if taken and not after:  # its next priority: the cast is done, nothing left to answer
            after.append((card.zone, state.pending_choice))
        offer = next((la for la in legal if la.card_id == card.id and la.ability_id == case.ability_id), None)
        if player_id == t.you.id and offer is not None and not taken:
            taken.append(offer)
            return PlayerAction(type=ActionType.CAST_SPELL, player_id=player_id, card_id=card.id,
                                ability_id=offer.ability_id, targets=[list(x) for x in targets])
        return PlayerAction(type=ActionType.PASS, player_id=player_id)

    ps.get_ai_action = bot
    t._run(ps.run_priority_loop())
    assert taken and after == [(ZoneType.STACK, None)]
    if case.name in ("Analyze the Pollen", "Deadly Cover-Up"):
        assert all(c.zone == ZoneType.EXILE for c in t.evidence)  # collect_evidence's greedy pick
    if case.name == "Requiting Hex":
        assert t.other.state.counters.get("-1/-1") == 1  # _bot_cost_pick: the toughest creature
    assert t.state.pending_choice is None  # what it asks as it resolves, the bot answers too
    assert case.paid(t)


# ---------------------------------------------------------------------------
# Announced before the targets
# ---------------------------------------------------------------------------

def test_a_kicked_burst_lightning_asks_its_target_after_the_kick_and_before_any_payment():
    t = Table()
    burst = t.card(FDN, "Burst Lightning", ZoneType.HAND)
    t.lands("Mountain", 5)
    t.cast(burst, ability_id="hand:kicker")
    choice = t.state.pending_choice
    assert choice is not None and choice.choice_type == "target" and burst.zone == ZoneType.HAND
    assert not any(land.state.tapped for land in t.battlefield(t.you))
    t.answer([t.opp.id])
    assert burst.zone == ZoneType.STACK and all(land.state.tapped for land in t.battlefield(t.you))
    t.resolve()
    assert t.life(t.opp) == 16


def test_requiting_hex_asks_the_blight_then_the_target_and_pays_after_both():
    t = Table()
    mine = t.any_card("Grizzly Bears")
    t.any_card("Serra Angel")  # a second creature, so the blight is asked
    bear = t.card(FDN, "Bear Cub", owner=t.opp)
    hex_ = t.card(ECL, "Requiting Hex", ZoneType.HAND)
    swamp, = t.lands("Swamp", 1)
    t.cast(hex_, ability_id="hand:additional")
    assert t.state.pending_choice.choice_type == "blight"
    t.answer([mine.id])
    assert t.state.pending_choice.choice_type == "target"
    assert not swamp.state.tapped and not mine.state.counters.get("-1/-1")  # nothing paid yet
    t.answer([bear.id])
    assert swamp.state.tapped and mine.state.counters.get("-1/-1") == 1 and hex_.zone == ZoneType.STACK
    t.resolve()
    assert (bear.zone, t.life()) == (ZoneType.GRAVEYARD, 22)


def test_collect_evidence_refuses_cards_short_of_its_total():
    t = Table()
    small = t.any_card("Grizzly Bears", ZoneType.GRAVEYARD)  # mana value 2
    big = t.any_card("Craterhoof Behemoth", ZoneType.GRAVEYARD)  # mana value 8
    pollen = t.card(MKM, "Analyze the Pollen", ZoneType.HAND)
    t.lands("Forest", 1)
    t.cast(pollen, ability_id="hand:additional")
    choice = t.state.pending_choice
    ok, error, _ = t.game.submit_choice(choice.id, choice.player, [small.id])
    assert not ok and "8 or more" in error and pollen.zone == ZoneType.HAND
    t.answer([big.id])
    assert big.zone == ZoneType.EXILE and small.zone == ZoneType.GRAVEYARD and pollen.zone == ZoneType.STACK


# ---------------------------------------------------------------------------
# The mark
# ---------------------------------------------------------------------------

def test_a_kicked_spell_recast_plainly_is_not_kicked():
    from src.engine import Event, EventType
    t = Table()
    burst = t.card(FDN, "Burst Lightning", ZoneType.HAND)
    t.lands("Mountain", 6)
    opp = Target(id=t.opp.id, is_player=True)
    t.cast(burst, [opp], ability_id="hand:kicker")
    t.resolve()
    assert t.life(t.opp) == 16 and burst.zone == ZoneType.GRAVEYARD
    t.game.emit(Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": burst.id, "from_zone_type": ZoneType.GRAVEYARD, "to_zone_type": ZoneType.HAND}))
    t.cast(burst, [opp])
    t.resolve()
    assert t.life(t.opp) == 14
