"""Depths' rules path (DEP-8): the combat rules a person and a bot meet.

Regressions:

- A game held two combat managers: ``game.combat_manager`` and the turn
  manager's own, which ran every combat (DEP-4, DEP-5). The turn now fights in
  the game's.
- ``_validate_attacker`` took a Vessel the attacking seat does not control,
  and ``can_intercept`` one on the attacker's own side: only the person's
  paths checked who owns a Vessel, so the bots and the puzzle loader, which
  call the two checks directly, met another rule (DEP-5).
- An attack or an interception was refused in the engine's words ("vessel is
  tapped", "summoning sick") (DEP-5).
- A person defending against a Vessel Iron Discipline protects was offered a
  detection of it at a price, and a detection of it answered "1 detected"
  while nothing was detected and nothing spent (DEP-6).
- The turn's dispatch dropped a sent X, so an X card cast through it was
  refused "Choose X" (DEP-6).
- A seeded game was not a function of its seed: ``setup_game`` shuffled each
  library a second time from the global ``random``; the medium bot broke a
  tie between two targets by their raw ids, so one seed played two games under
  two id streams; and an adapter given no RNG seeded one from the OS (DEP-13).
"""

from __future__ import annotations

import asyncio
import copy

import pytest

from src.engine import depths, depths_combat
from src.engine.depths import DepthBand
from src.engine.depths_combat import AttackerSpec, DepthsCombatManager, can_intercept, mark_detected
from src.engine.types import EventType, ZoneType

from tests.test_depths_human_combat import _Attacker, _detect, _engine_game, _seated, _vessel

PERISCOPE, DEEP = DepthBand.PERISCOPE, DepthBand.DEEP


# ---------------------------------------------------------------------------
# One combat manager
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("built_apart", [False, True], ids=["game's turn manager", "turn manager set after"])
def test_the_turn_fights_in_the_games_combat_manager(built_apart):
    game, human, bot = _engine_game()
    if built_apart:
        from src.engine.depths_turn import DepthsTurnManager

        game.turn_manager = DepthsTurnManager(game.state)
    raider = _vessel(game, bot, "Coastal Raider")
    tm, _results = _seated(game, human, bot, [], bot_handler=_Attacker([raider.id]))
    declared = []
    real = game.combat_manager.declare_attackers

    def spy(state, specs):
        declared.extend(spec.vessel_id for spec in specs)
        return real(state, specs)

    game.combat_manager.declare_attackers = spy
    asyncio.run(tm.run_turn(bot))

    assert declared == [raider.id]
    assert depths.get_flagship(human, game.state).state.damage == 3


# ---------------------------------------------------------------------------
# Who may attack and intercept
# ---------------------------------------------------------------------------

def test_a_vessel_the_attacking_seat_does_not_control_cannot_attack():
    game, a, b = _engine_game()
    theirs = _vessel(game, b, "Coastal Raider")
    target = _vessel(game, a, "Coastal Raider")
    spec = AttackerSpec(theirs.id, target.id, PERISCOPE)

    game.state.active_player = a
    assert DepthsCombatManager()._validate_attacker(game.state, spec) == (False, "Not your Vessel")
    game.state.active_player = None
    assert DepthsCombatManager()._validate_attacker(game.state, spec) == (False, "Not your Vessel")
    game.state.active_player = b
    assert DepthsCombatManager()._validate_attacker(game.state, spec) == (True, "ok")


def test_a_vessel_on_the_attackers_side_cannot_intercept():
    game, a, b = _engine_game()
    attacker = _vessel(game, b, "Coastal Raider")
    target = _vessel(game, a, "Coastal Raider")
    ally = _vessel(game, b, "Surface Skirmisher")
    guard = _vessel(game, a, "Surface Skirmisher")
    mark_detected(attacker, game.state)
    spec = AttackerSpec(attacker.id, target.id, PERISCOPE)

    assert can_intercept(ally, spec, game.state) is False
    assert depths_combat.intercept_refusal(ally, spec, game.state) == "Not your Vessel"
    assert can_intercept(guard, spec, game.state) is True


# ---------------------------------------------------------------------------
# Reasons in a player's words
# ---------------------------------------------------------------------------

def _attack(change):
    """The reason ``_validate_attacker`` gives for a ready Coastal Raider of the
    active seat at PERISCOPE firing at the other seat's Flagship, once ``change``
    has edited the attack (game, attacker, spec) -> spec."""
    game, a, b = _engine_game()
    game.state.active_player = a
    raider = _vessel(game, a, "Coastal Raider")
    spec = AttackerSpec(raider.id, depths.get_flagship(b, game.state).id, PERISCOPE)
    spec = change(game, raider, spec) or spec
    return DepthsCombatManager()._validate_attacker(game.state, spec)


def _gone(game, obj):
    game.state.zones["battlefield"].objects.remove(obj.id)
    obj.zone = ZoneType.GRAVEYARD


def _spec(spec, **changes):
    return AttackerSpec(changes.get("vessel_id", spec.vessel_id), changes.get("target_id", spec.target_id),
                        changes.get("firing_depth_band", spec.firing_depth_band))


ATTACK_REASONS = {
    "No such Vessel": lambda g, r, s: _spec(s, vessel_id="nobody"),
    "Not in play": lambda g, r, s: _gone(g, r),
    "Not a Vessel": lambda g, r, s: setattr(r.characteristics, "types", set()),
    "Not your Vessel": lambda g, r, s: setattr(g.state, "active_player", None),
    "The Flagship does not attack": lambda g, r, s: _spec(
        s, vessel_id=depths.get_flagship(r.controller, g.state).id),
    "Tapped": lambda g, r, s: setattr(r.state, "tapped", True),
    "Deployed this turn": lambda g, r, s: setattr(r.state, "summoning_sickness", True),
    "Defender: can't attack": lambda g, r, s: r.characteristics.abilities.append({"keyword": "defender"}),
    "Has no band": lambda g, r, s: setattr(r.state, "depth_band", None),
    "No such band": lambda g, r, s: _spec(s, firing_depth_band=None),
    "Can't fire from deeper": lambda g, r, s: _spec(s, firing_depth_band=DEEP),
    "No such target": lambda g, r, s: _spec(s, target_id="nothing"),
    "Your own Vessel": lambda g, r, s: _spec(s, target_id=depths.get_flagship(r.controller, g.state).id),
    "Target is not a Vessel": lambda g, r, s: setattr(g.state.objects[s.target_id].characteristics, "types", set()),
    "Target has no band": lambda g, r, s: setattr(g.state.objects[s.target_id].state, "depth_band", None),
}


@pytest.mark.parametrize("reason", list(ATTACK_REASONS))
def test_each_attack_refusal_is_in_a_players_words(reason):
    assert _attack(ATTACK_REASONS[reason]) == (False, reason)
    assert len(reason.split()) <= 5


def _intercept(change):
    """The reason ``intercept_refusal`` gives for a ready Surface Skirmisher of
    the defender at PERISCOPE guarding its Flagship from a detected Coastal
    Raider, once ``change`` has edited it (game, interceptor, attacker, spec) ->
    interceptor or None."""
    game, a, b = _engine_game()
    game.state.active_player = b
    attacker = _vessel(game, b, "Coastal Raider")
    mark_detected(attacker, game.state)
    guard = _vessel(game, a, "Surface Skirmisher")
    spec = AttackerSpec(attacker.id, depths.get_flagship(a, game.state).id, PERISCOPE)
    interceptor = change(game, guard, attacker, spec)
    return depths_combat.intercept_refusal(guard if interceptor is None else interceptor, spec, game.state)


INTERCEPT_REASONS = {
    "Not in play": lambda g, i, a, s: _gone(g, i),
    "Not a Vessel": lambda g, i, a, s: setattr(i.characteristics, "types", set()),
    "Not your Vessel": lambda g, i, a, s: _vessel(g, a.controller, "Surface Skirmisher"),
    "The Flagship does not intercept": lambda g, i, a, s: depths.get_flagship(i.controller, g.state),
    "Intercepts once": lambda g, i, a, s: setattr(i.state, "depths_intercepted", True),
    "Tapped": lambda g, i, a, s: setattr(i.state, "tapped", True),
    "Deployed this turn": lambda g, i, a, s: setattr(i.state, "summoning_sickness", True),
    "Not detected": lambda g, i, a, s: setattr(a.state, "detected", False),
    "Out of range": lambda g, i, a, s: setattr(i.state, "depth_band", DEEP),
}


@pytest.mark.parametrize("reason", list(INTERCEPT_REASONS))
def test_each_interception_refusal_is_in_a_players_words(reason):
    assert _intercept(INTERCEPT_REASONS[reason]) == reason
    assert len(reason.split()) <= 5


def test_no_interceptor_is_no_such_vessel():
    game, a, b = _engine_game()
    attacker = _vessel(game, b, "Coastal Raider")
    spec = AttackerSpec(attacker.id, depths.get_flagship(a, game.state).id, PERISCOPE)

    assert depths_combat.intercept_refusal(None, spec, game.state) == "No such Vessel"


def test_a_reach_vessel_two_bands_away_intercepts_and_three_is_out_of_range():
    def reach(band):
        def change(game, guard, attacker, spec):
            guard.characteristics.abilities.append({"keyword": "reach"})
            guard.state.depth_band = band
        return change

    assert _intercept(reach(DEEP)) is None
    assert _intercept(reach(DepthBand.CRUSH)) == "Out of range"


# ---------------------------------------------------------------------------
# What cannot be detected is not offered
# ---------------------------------------------------------------------------

def _iron_discipline_attack(answers, *, with_raider: bool):
    """The bot (seat 2) holds Iron Discipline and attacks the person's Flagship
    with a Bottom-Crawler Probe at DEEP (and, ``with_raider``, a Coastal Raider
    at PERISCOPE). The person holds 5 Sonar and a ready Surface Skirmisher in
    range, answers ``answers`` in order, then End.

    Returns the game, the person, the Probe, the engine's answers and each
    prompt's combat context."""
    game, human, bot = _engine_game()
    _vessel(game, bot, "Iron Discipline")
    probe = _vessel(game, bot, "Bottom-Crawler Probe", DEEP)
    attackers = [probe] + ([_vessel(game, bot, "Coastal Raider")] if with_raider else [])
    _vessel(game, human, "Surface Skirmisher")
    tm, results = _seated(game, human, bot, [], bot_handler=_Attacker([v.id for v in attackers]))
    tm.defence_prompt_seats = {human}
    game.state.players[human].sc = 5
    answers = list(answers(probe))
    contexts = []

    async def ask(player_id, state):
        if tm.human_action_result is not None:
            results.append(tm.human_action_result)
            tm.human_action_result = None
        contexts.append(dict(state.depths_combat_context))
        return answers.pop(0) if answers else {"action_type": "DEPTHS_END_TURN"}

    tm.human_action_handler = ask
    asyncio.run(tm.run_turn(bot))
    if tm.human_action_result is not None:
        results.append(tm.human_action_result)
    return game, human, probe, results, contexts


def test_no_detection_prompt_opens_for_an_attacker_that_cannot_be_detected():
    game, human, probe, _results, contexts = _iron_discipline_attack(lambda probe: [], with_raider=False)

    assert contexts == []
    assert game.state.players[human].sc == 5


def test_the_context_marks_an_undetectable_attacker_and_a_detection_of_it_is_refused():
    game, human, probe, results, contexts = _iron_discipline_attack(
        lambda probe: [_detect(probe.id)], with_raider=True)

    rows = {row["attacker_id"]: row for row in contexts[0]["attackers"]}
    assert (rows[probe.id]["detectable"], rows[probe.id]["cost"]) == (False, 4)
    assert [row["detectable"] for aid, row in rows.items() if aid != probe.id] == [True]
    assert results[0] == (False, "Bottom-Crawler Probe can't be detected")
    assert (probe.state.detected, game.state.players[human].sc) == (False, 5)


def test_the_detection_probe_is_the_event_combat_emits():
    game, human, bot = _engine_game()
    game.state.active_player = bot
    raider = _vessel(game, bot, "Coastal Raider")
    game.state.players[human].sc = 5
    combat = DepthsCombatManager()
    combat.declare_attackers(game.state, [AttackerSpec(raider.id, depths.get_flagship(human, game.state).id, PERISCOPE)])
    emitted = []
    real = game.emit

    def spy(event):
        emitted.append(event)
        return real(event)

    game.emit = spy
    probe = depths_combat._detection_probe(raider.id, human, depths_combat.detection_cost(raider, game.state))
    combat.resolve_detection(game.state, human, {raider.id: 2})

    detect = next(e for e in emitted if e.type == EventType.DEPTHS_DETECT)
    assert (detect.payload, detect.source, detect.controller) == (probe.payload, probe.source, probe.controller)


# ---------------------------------------------------------------------------
# X reaches the card
# ---------------------------------------------------------------------------

def test_an_x_card_cast_through_the_turns_dispatch_gets_its_x():
    from src.cards.depths import DEPTHS_CARDS

    game, me, _opp = _engine_game()
    card = DEPTHS_CARDS["Contingency Plan"]
    plan = game.create_object(name=card.name, owner_id=me, zone=ZoneType.HAND,
                              characteristics=copy.deepcopy(card.characteristics), card_def=card)
    player = game.state.players[me]
    player.tc = player.sc = 4

    ok, message, _events = asyncio.run(game.turn_manager.execute_action(
        me, {"action_type": "DEPTHS_CAST_SPELL", "card_id": plan.id, "x": 2}))

    # X = 2 paid 1 from each pool, then 2 gained, 1 to each.
    assert (ok, message) == (True, "Spell cast")
    assert ((player.tc, player.sc), plan.zone) == ((4, 4), ZoneType.GRAVEYARD)


# ---------------------------------------------------------------------------
# A seeded game is a function of its seed
# ---------------------------------------------------------------------------

def _deal(global_seed: int):
    """Seat 0's top five library cards and first seat of a game set up with
    ``rng_seed`` 7 after the global ``random`` was seeded ``global_seed``."""
    import random

    from src.cards.depths.submarine_fleet.decks import SUBS_STARTER_DECKS, make_subs_flagship
    from src.engine.game import Game

    random.seed(global_seed)
    game = Game(mode="depths")
    a, _b = game.add_player("A"), game.add_player("B")
    game.state.rng_seed = 7
    asyncio.run(game.turn_manager.setup_game(
        game, SUBS_STARTER_DECKS["SUBS_wolfpack"](), SUBS_STARTER_DECKS["SUBS_carrier"](),
        make_subs_flagship("A Flagship"), make_subs_flagship("B Flagship")))
    top = [game.state.objects[oid].name for oid in game.state.zones[f"library_{a.id}"].objects[:5]]
    return top, game.turn_manager.turn_order.index(a.id)


def test_the_deal_and_the_first_seat_come_from_the_games_seed_alone():
    assert _deal(1) == _deal(2)


# The event-log game (``tests/test_depths_event_log_unchanged.py``) with the
# game's ids drawn from another stream: ``seed_ids`` runs before ``src`` is
# imported, and the recorder's own call is skipped.
_OTHER_ID_STREAM = """
import sys
from pathlib import Path
from tests.server.snapshot_recorder import seed_ids
seed_ids({stream})
import tests.test_depths_event_log_unchanged as log
log.seed_ids = lambda seed: None
log._dump(log.record(), Path(sys.argv[2]))
"""


def test_one_seed_plays_one_game_whatever_the_id_values(tmp_path):
    from tests.test_depths_event_log_unchanged import record_in_child

    one, two = (record_in_child(tmp_path / f"ids_{stream}.json.gz", ["-c", _OTHER_ID_STREAM.format(stream=stream)])
                for stream in (1, 2))

    assert one == two


def test_an_adapter_given_no_rng_draws_a_fixed_stream():
    from src.ai.depths_adapter import DepthsAIAdapter

    first, second = DepthsAIAdapter("easy"), DepthsAIAdapter("easy")
    assert [first.rng.random() for _ in range(3)] == [second.rng.random() for _ in range(3)]
