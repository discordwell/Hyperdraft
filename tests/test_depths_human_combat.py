"""A person fights in Depths, chooses their discards and reads true numbers (DEP-5).

Regressions:

- The 0-power Flagship was a legal attacker and a legal interceptor, so a
  declaration could tap it for nothing (PUZ-dep). It is now refused with a
  reason.
- A person could not attack: the board's DEPTHS_DECLARE_ATTACKERS reached the
  turn manager in Maneuver and came back "Unknown Depths action", and
  ENGAGEMENT asked only bot seats (``depths.play.md`` break 1). A person's
  volley, sent from Maneuver, is now this turn's attack.
"""

from __future__ import annotations

import asyncio
import copy

from src.engine import depths
from src.engine.depths_combat import (
    AttackerSpec,
    DepthsCombatManager,
    can_intercept,
    mark_detected,
)
from src.engine.types import ZoneType
from src.server.models import PlayerActionRequest

from tests.test_depths_turn_server import _card_def, _end, _prompt, _run, _running

PERISCOPE = depths.DepthBand.PERISCOPE


# ---------------------------------------------------------------------------
# An engine game, no server
# ---------------------------------------------------------------------------

def _engine_game(library: str = "U-Boat Wolf-cub", cards: int = 10):
    """A Depths game with both seats set up, each library holding ``cards`` copies of ``library``."""
    from src.cards.depths.submarine_fleet.decks import make_subs_flagship
    from src.engine.game import Game

    game = Game(mode="depths")
    seats = [game.add_player("Human"), game.add_player("Bot")]
    for player in seats:
        deck = [_card_def(library) for _ in range(cards)]
        depths.setup_depths_player(game, player, deck, make_subs_flagship(f"{player.name} Flagship"))
        player.has_lost = False
    return game, seats[0].id, seats[1].id


def _vessel(game, owner_id: str, name: str, band=PERISCOPE, *, ready: bool = True):
    card_def = _card_def(name)
    obj = game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=copy.deepcopy(card_def.characteristics),
        card_def=card_def,
    )
    obj.state.depth_band = band
    obj.state.summoning_sickness = not ready
    return obj


# ---------------------------------------------------------------------------
# Step 1: the Flagship is no attacker and no interceptor
# ---------------------------------------------------------------------------

def test_the_flagship_is_refused_as_an_attacker():
    game, a, b = _engine_game()
    state = game.state
    flagship, enemy = depths.get_flagship(a, state), depths.get_flagship(b, state)
    flagship.state.summoning_sickness = False
    state.active_player = a

    verdict = DepthsCombatManager()._validate_attacker(state, AttackerSpec(flagship.id, enemy.id, PERISCOPE))

    assert verdict == (False, "The Flagship does not attack")


def test_the_flagship_cannot_intercept():
    game, a, b = _engine_game()
    state = game.state
    flagship = depths.get_flagship(a, state)
    flagship.state.summoning_sickness = False
    raider = _vessel(game, b, "Coastal Raider")
    mark_detected(raider, state)

    assert can_intercept(flagship, AttackerSpec(raider.id, flagship.id, PERISCOPE), state) is False


def test_a_volley_naming_the_flagship_takes_only_the_vessel():
    game, a, b = _engine_game()
    state = game.state
    flagship, enemy = depths.get_flagship(a, state), depths.get_flagship(b, state)
    flagship.state.summoning_sickness = False
    raider = _vessel(game, a, "Coastal Raider")
    state.active_player = a

    ok, _message, accepted = DepthsCombatManager().declare_attackers(state, [
        AttackerSpec(flagship.id, enemy.id, PERISCOPE),
        AttackerSpec(raider.id, enemy.id, PERISCOPE),
    ])

    assert ok and [spec.vessel_id for spec in accepted] == [raider.id]
    assert (flagship.state.tapped, raider.state.tapped) == (False, True)


# ---------------------------------------------------------------------------
# Step 3: a person attacks
# ---------------------------------------------------------------------------

class _IdleBot:
    """A bot seat that plays nothing, attacks with nothing and never defends."""

    def choose_maneuver_action(self, state, player_id):
        return None

    def choose_regroup_action(self, state, player_id):
        return None

    def choose_attackers(self, state, player_id):
        return []

    def choose_detections(self, state, defender_id, attackers):
        return {}

    def choose_interceptors(self, state, defender_id, attackers):
        return []


def _seated(game, human: str, bot: str, answers: list[dict], bot_handler=None):
    """Seat ``bot`` as a bot and ``human`` as a person answering ``answers`` in
    order, then End. Returns the turn manager and the list of the engine's
    answers to the person's moves, in order."""
    tm = game.turn_manager
    tm.set_ai_handler(bot_handler or _IdleBot(), bot)
    tm.set_ai_player(bot)
    tm.set_turn_order([human, bot])
    answers = list(answers)
    results: list = []

    async def ask(player_id, state):
        if tm.human_action_result is not None:
            results.append(tm.human_action_result)
            tm.human_action_result = None
        return answers.pop(0) if answers else {"action_type": "DEPTHS_END_TURN"}

    tm.human_action_handler = ask
    return tm, results


def _declare(*entries):
    return {"action_type": "DEPTHS_DECLARE_ATTACKERS", "attackers": list(entries)}


def _human_turn(tm, human, results):
    asyncio.run(tm.run_turn(human))
    if tm.human_action_result is not None:
        results.append(tm.human_action_result)


def test_a_person_attacks_from_maneuver_in_process():
    game, human, bot = _engine_game()
    raider = _vessel(game, human, "Coastal Raider", depths.DepthBand.DEEP)
    tm, results = _seated(game, human, bot, [_declare({"attacker_id": raider.id, "target_id": bot})])
    enemy = depths.get_flagship(bot, game.state)

    _human_turn(tm, human, results)

    # No band named: the DEEP Raider fires from the Flagship's PERISCOPE and loses nothing.
    assert results[0] == (True, "1 attacking")
    assert (enemy.state.damage, raider.state.tapped) == (3, True)


def test_two_pack_runners_declared_together_each_see_the_other():
    game, human, bot = _engine_game()
    runners = [_vessel(game, human, "Pack Runner") for _ in range(2)]
    tm, results = _seated(game, human, bot, [
        _declare(*({"attacker_id": r.id, "target_id": bot, "firing_band": "PERISCOPE"} for r in runners)),
    ])
    enemy = depths.get_flagship(bot, game.state)

    _human_turn(tm, human, results)

    # Pack Runner is 2 power, +1 when another Submarine attacks with it: 3 + 3.
    assert results[0] == (True, "2 attacking")
    assert enemy.state.damage == 6


def test_a_volley_naming_the_flagship_is_refused_and_taps_nothing():
    game, human, bot = _engine_game()
    flagship = depths.get_flagship(human, game.state)
    raider = _vessel(game, human, "Coastal Raider")
    tm, results = _seated(game, human, bot, [_declare(
        {"attacker_id": raider.id, "target_id": bot},
        {"attacker_id": flagship.id, "target_id": bot},
    )])
    enemy = depths.get_flagship(bot, game.state)

    _human_turn(tm, human, results)

    assert results[0] == (False, f"{flagship.name}: The Flagship does not attack")
    assert (raider.state.tapped, flagship.state.tapped, enemy.state.damage) == (False, False, 0)


def test_a_firing_band_deeper_than_the_vessel_is_refused():
    game, human, bot = _engine_game()
    raider = _vessel(game, human, "Coastal Raider", depths.DepthBand.SURFACE)
    tm, results = _seated(game, human, bot, [
        _declare({"attacker_id": raider.id, "target_id": bot, "firing_band": "MID"}),
    ])

    _human_turn(tm, human, results)

    assert results[0] == (False, "Coastal Raider: firing depth deeper than vessel depth")
    assert raider.state.tapped is False


def test_a_missing_band_fires_from_the_vessel_when_the_target_is_deeper():
    game, human, bot = _engine_game()
    raider = _vessel(game, human, "Coastal Raider", depths.DepthBand.SURFACE)
    tm, results = _seated(game, human, bot, [_declare({"attacker_id": raider.id, "target_id": bot})])
    enemy = depths.get_flagship(bot, game.state)

    _human_turn(tm, human, results)

    # From SURFACE at the PERISCOPE Flagship: one band, 3 - 1.
    assert results[0] == (True, "1 attacking")
    assert enemy.state.damage == 2


def test_an_attack_in_regroup_is_refused():
    game, human, bot = _engine_game()
    raider = _vessel(game, human, "Coastal Raider")
    tm, results = _seated(game, human, bot, [
        {"action_type": "DEPTHS_END_MANEUVER"},
        _declare({"attacker_id": raider.id, "target_id": bot}),
    ])

    _human_turn(tm, human, results)

    assert results[1] == (False, "This turn's attack is over")
    assert raider.state.tapped is False


def test_an_end_in_maneuver_is_no_attack():
    game, human, bot = _engine_game()
    raider = _vessel(game, human, "Coastal Raider")
    tm, results = _seated(game, human, bot, [])
    enemy = depths.get_flagship(bot, game.state)

    _human_turn(tm, human, results)

    assert results == [(True, "Turn ended")]
    assert (raider.state.tapped, enemy.state.damage) == (False, 0)


async def _attack_through_the_session():
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        assert game.turn_manager.turn_state.phase.name == "PRECOMBAT_MAIN"
        raider = _vessel(game, human, "Coastal Raider", depths.DepthBand.DEEP)
        enemy = depths.get_flagship(bot, game.state)
        before = enemy.state.damage

        answer = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_DECLARE_ATTACKERS", player_id=human,
            attackers=[{"attacker_id": raider.id, "target_id": bot}],
        ))
        sent = session.get_client_state(human)
        hull = next(card for card in sent.battlefield if card.id == enemy.id)
        mine = next(card for card in sent.battlefield if card.id == raider.id)
        return answer, hull.damage - before, mine.tapped


def test_a_person_attacks_through_the_session():
    answer, damage, tapped = _run(_attack_through_the_session())

    assert answer == (True, "1 attacking")
    assert (damage, tapped) == (3, True)
