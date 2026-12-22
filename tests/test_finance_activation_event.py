"""An activation writes its own engine event (PLAN §4.14 item 38, FIN-8's break).

``finance_actions._take`` emits ``EventType.ACTIVATE`` before the turn manager taps the source and runs the
ability, for a person (a ``FIN_ACTIVATE_ABILITY`` request through the session) and a bot (``apply``) alike. It
names the source, the ability's index, the seat and the targets, so a log line can come from the engine and not
from the request. A refused activation emits nothing.
"""
from __future__ import annotations

import random

from src.cards.finance import FINANCE_CARDS
from src.engine import finance_actions as A
from src.engine.types import EventStatus, EventType, ZoneType
from src.server.models import PlayerActionRequest
from tests.test_finance_actions import started
from tests.test_finance_human_prompts import Scripted, _my_turn_prompt, _play, _put, _until


def _skimmer(game, seat):
    cd = FINANCE_CARDS["Capital Skimmer"]
    obj = game.create_object(name=cd.name, owner_id=seat, zone=ZoneType.BATTLEFIELD,
                             characteristics=cd.characteristics, card_def=cd)
    obj.state.summoning_sickness = False
    return obj


def _named(events, source_id):
    """The activation events among ``events``, with where each sits and where the source's tap and the
    ability's damage sit."""
    types = [e.type for e in events]
    activations = [i for i, e in enumerate(events) if e.type == EventType.ACTIVATE]
    tap = next(i for i, e in enumerate(events) if e.type == EventType.TAP and e.payload.get("object_id") == source_id)
    damage = types.index(EventType.DAMAGE)
    return activations, tap, damage


def _check(event, source_id, seat, target):
    assert event.status == EventStatus.RESOLVED
    assert (event.source, event.controller) == (source_id, seat)
    assert event.payload == {"source_id": source_id, "ability_index": 0, "controller": seat,
                             "targets": [target], "is_finance": True}


def test_a_persons_activation_logs_one_event_before_its_tap_and_damage():
    board: dict = {}

    def setup(session, human, bot):
        session.game.turn_manager.set_ai_handler(bot, Scripted())
        board["skimmer"] = _put(session, human, FINANCE_CARDS["Capital Skimmer"])

    async def body(session, human, bot, loop_task):
        await _until(loop_task, lambda: _my_turn_prompt(session, human), "the human's turn")
        skimmer = board["skimmer"]
        log = session.game.state.event_log
        begin = len(log)
        request = PlayerActionRequest(action_type="FIN_ACTIVATE_ABILITY", player_id=human,
                                      source_id=skimmer.id, targets=[[bot]])
        assert await session.handle_action(request) == (True, "")
        events = log[begin:]
        activations, tap, damage = _named(events, skimmer.id)
        assert len(activations) == 1 and activations[0] < tap < damage
        _check(events[activations[0]], skimmer.id, human, bot)

    _play(setup, body)


def test_a_random_legal_seats_activation_logs_the_same_event():
    game = started()
    me, them = game.turn_manager.turn_order
    skimmer = _skimmer(game, me)
    uses = [a for a in A.legal_actions(game, me) if a.kind == "activate" and a.targets == (them,)]
    result = A.apply(game, random.Random(3).choice(uses))
    assert result.ok
    activations, tap, damage = _named(list(result.events), skimmer.id)
    assert len(activations) == 1 and activations[0] < tap < damage
    _check(result.events[activations[0]], skimmer.id, me, them)
    assert result.events[activations[0]] is game.state.event_log[len(game.state.event_log) - len(result.events)
                                                                  + activations[0]]


def test_a_refused_activation_logs_no_event():
    game = started()
    me, them = game.turn_manager.turn_order
    skimmer = _skimmer(game, me)
    skimmer.state.tapped = True
    begin = len(game.state.event_log)
    result = A.apply(game, A.FinAction("activate", me, card=skimmer.id, targets=(them,)))
    assert (result.ok, result.reason, result.events) == (False, "Capital Skimmer is tapped", ())
    assert not [e for e in game.state.event_log[begin:] if e.type == EventType.ACTIVATE]
