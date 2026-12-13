"""A person fights in Depths, chooses their discards and reads true numbers (DEP-5).

Regressions:

- The 0-power Flagship was a legal attacker and a legal interceptor, so a
  declaration could tap it for nothing (PUZ-dep). It is now refused with a
  reason.
- A person could not attack: the board's DEPTHS_DECLARE_ATTACKERS reached the
  turn manager in Maneuver and came back "Unknown Depths action", and
  ENGAGEMENT asked only bot seats (``depths.play.md`` break 1). A person's
  volley, sent from Maneuver, is now this turn's attack.
- A person was never asked to defend, and nothing set the combat context the
  board's Detection Window and Declare Interceptors panels read (SRV-1). A
  person who could block is now asked which attackers to detect and which
  Vessel intercepts which, and the context describes the open prompt.
- A person over the hand limit at Surface lost their newest cards with no
  prompt (DEP-3). They now pick the cards that go.
- The server sent a Vessel's printed toughness, whatever changed its hull,
  and charge caps of 10 on every turn (SRV-2). It now sends the current hull
  and this turn's cap.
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

from tests.test_depths_turn_server import _card_def, _end, _prompt, _put, _run, _running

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


# ---------------------------------------------------------------------------
# Step 4: a person defends
# ---------------------------------------------------------------------------

class _Attacker(_IdleBot):
    """A bot seat that attacks the other seat's Flagship with ``vessel_ids``."""

    def __init__(self, vessel_ids):
        self.vessel_ids = list(vessel_ids)

    def choose_attackers(self, state, player_id):
        target = next(p for p in state.players if p != player_id)
        flagship = depths.get_flagship(target, state)
        return [AttackerSpec(vid, flagship.id, state.objects[vid].state.depth_band) for vid in self.vessel_ids]


def _defence(answer, *, sonar: int, raiders=(PERISCOPE,), blocker: bool = True, asked: bool = True):
    """The bot attacks the person's Flagship with a Coastal Raider (3/1) per
    band in ``raiders``; the person holds ``sonar`` Sonar and, when
    ``blocker``, a ready Surface Skirmisher (3/2) at PERISCOPE. Runs the
    bot's turn; the person answers ``answer(game, raiders, skirmisher)`` in order,
    then End.

    Returns the game, the person's seat, the raiders, the Skirmisher, the
    engine's answers and, per prompt, the combat context and the person's Sonar."""
    game, human, bot = _engine_game()
    raider_objs = [_vessel(game, bot, "Coastal Raider", band) for band in raiders]
    skirmisher = _vessel(game, human, "Surface Skirmisher") if blocker else None
    tm, results = _seated(game, human, bot, [], bot_handler=_Attacker([r.id for r in raider_objs]))
    if asked:
        tm.defence_prompt_seats = {human}
    game.state.players[human].sc = sonar
    answers = list(answer(game, raider_objs, skirmisher))
    prompts: list = []

    async def ask(player_id, state):
        if tm.human_action_result is not None:
            results.append(tm.human_action_result)
            tm.human_action_result = None
        prompts.append((copy.deepcopy(getattr(state, "depths_combat_context", None)), state.players[human].sc))
        return answers.pop(0) if answers else {"action_type": "DEPTHS_END_TURN"}

    tm.human_action_handler = ask
    asyncio.run(tm.run_turn(bot))
    if tm.human_action_result is not None:
        results.append(tm.human_action_result)
    return game, human, raider_objs, skirmisher, results, prompts


def _detect(*ids):
    return {"action_type": "DEPTHS_DETECT", "detect_targets": list(ids)}


def _intercept(*pairs):
    return {"action_type": "DEPTHS_DECLARE_INTERCEPTORS",
            "interceptors": [{"attacker_id": a, "interceptor_id": i} for a, i in pairs]}


def test_a_person_detects_and_intercepts_in_process():
    game, human, (raider,), skirmisher, results, prompts = _defence(
        lambda game, raiders, blocker: [_detect(raiders[0].id), _intercept((raiders[0].id, blocker.id))],
        sonar=2,
    )

    detection, interception = prompts[0][0], prompts[1][0]
    assert detection["phase"] == "detection_resolution"
    assert [(a["attacker_id"], a["cost"], a["detected"], a["interceptors"]) for a in detection["attackers"]] == [
        (raider.id, 2, False, [skirmisher.id])]
    assert interception["phase"] == "declare_interceptors"
    assert [(a["cost"], a["detected"], a["interceptors"]) for a in interception["attackers"]] == [
        (0, True, [skirmisher.id])]
    assert results == [(True, "1 detected"), (True, "1 intercepting")]

    assert depths.get_flagship(human, game.state).state.damage == 0
    # The two trade 3 damage each, and both sink.
    assert (raider.zone, skirmisher.zone) == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD)
    assert game.state.players[human].sc == 0
    assert game.state.depths_combat_context == {}


def test_a_detection_past_the_sonar_is_refused_and_spends_nothing():
    game, human, raiders, _skirmisher, results, prompts = _defence(
        lambda game, raiders, blocker: [_detect(*(r.id for r in raiders))],
        sonar=2, raiders=(depths.DepthBand.SURFACE, PERISCOPE),
    )

    # 1 Sonar at SURFACE, 2 at PERISCOPE; asked again after the refusal, then End.
    assert results[0] == (False, "Needs 3S, you have 2S")
    assert prompts[1][0]["phase"] == "detection_resolution" and prompts[1][1] == 2
    assert results[1] == (True, "No detection")
    assert game.state.players[human].sc == 2


def test_no_prompt_opens_with_no_vessel_that_could_intercept():
    game, human, (raider,), _skirmisher, results, prompts = _defence(
        lambda game, raiders, blocker: [], sonar=5, blocker=False,
    )

    assert prompts == []
    assert depths.get_flagship(human, game.state).state.damage == 3


def test_no_prompt_opens_without_the_sonar_to_detect():
    game, human, _raiders, _skirmisher, _results, prompts = _defence(lambda game, raiders, blocker: [], sonar=1)

    assert prompts == []
    assert depths.get_flagship(human, game.state).state.damage == 3


def test_a_seat_outside_the_prompt_set_is_not_asked():
    game, human, _raiders, _skirmisher, _results, prompts = _defence(
        lambda game, raiders, blocker: [], sonar=5, asked=False,
    )

    assert prompts == []
    assert depths.get_flagship(human, game.state).state.damage == 3


def test_an_interception_that_cannot_be_made_is_refused():
    game, human, (raider,), skirmisher, results, prompts = _defence(
        lambda game, raiders, blocker: [
            _detect(raiders[0].id),
            _intercept((raiders[0].id, depths.get_flagship(blocker.controller, game.state).id)),
            _intercept((raiders[0].id, blocker.id), (raiders[0].id, blocker.id)),
            _detect(),
        ],
        sonar=2,
    )

    flagship = depths.get_flagship(human, game.state)
    assert results == [
        (True, "1 detected"),
        (False, f"{flagship.name}: cannot intercept Coastal Raider"),
        (False, "Surface Skirmisher: named twice"),
        (False, "Choose your interceptors first"),
        (True, "No interception"),
    ]
    assert flagship.state.damage == 3


async def _defend_through_the_session():
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        raider = _vessel(game, bot, "Coastal Raider", PERISCOPE)
        skirmisher = _vessel(game, human, "Surface Skirmisher")
        game.state.players[human].sc = 2
        # The bot attacks with the Raider and plays nothing else.
        game.turn_manager.set_ai_handler(_Attacker([raider.id]), bot)
        flagship = depths.get_flagship(human, game.state)
        before = flagship.state.damage

        ended = await session.handle_action(_end(human))
        at_detection = session.get_client_state(human).depths_combat
        detected = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_DETECT", player_id=human, detect_targets=[raider.id],
        ))
        at_interception = session.get_client_state(human).depths_combat
        intercepted = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_DECLARE_INTERCEPTORS", player_id=human,
            interceptors=[{"attacker_id": raider.id, "interceptor_id": skirmisher.id}],
        ))
        after = session.get_client_state(human)
        return {
            "answers": [ended, detected, intercepted],
            "at_detection": at_detection,
            "at_interception": at_interception,
            "hull_lost": flagship.state.damage - before,
            "zones": (raider.zone, skirmisher.zone),
            "context_after": after.depths_combat,
            "ids": (raider.id, skirmisher.id),
        }


def test_a_person_defends_through_the_session():
    seen = _run(_defend_through_the_session())
    raider_id, skirmisher_id = seen["ids"]

    detection = seen["at_detection"]
    assert detection.get("phase") == "detection_resolution", f"no detection prompt: {seen}"
    assert [(a["attacker_id"], a["cost"]) for a in detection["attackers"]] == [(raider_id, 2)]
    interception = seen["at_interception"]
    assert interception.get("phase") == "declare_interceptors"
    assert [a["interceptors"] for a in interception["attackers"]] == [[skirmisher_id]]
    assert seen["answers"] == [(True, "Turn ended"), (True, "1 detected"), (True, "1 intercepting")]
    assert seen["hull_lost"] == 0
    assert seen["zones"] == (ZoneType.GRAVEYARD, ZoneType.GRAVEYARD)
    assert seen["context_after"] == {}


async def _seats_asked_to_defend(monkeypatch, difficulty: str):
    from fastapi import BackgroundTasks

    from src.server.models import CreateMatchRequest
    from src.server.routes import match as match_routes
    from src.server.session import session_manager

    async def no_agent(**kwargs):
        return None

    monkeypatch.setattr(match_routes, "_spawn_ultra_subprocess", no_agent)
    response = await match_routes.create_match(
        request=CreateMatchRequest(mode="human_vs_bot", game_mode="depths", player_name="Human",
                                   ai_difficulty=difficulty),
        background_tasks=BackgroundTasks(),
    )
    session = session_manager.get_session(response.match_id)
    try:
        await session.start_game()
        seats = getattr(session.game.turn_manager, "defence_prompt_seats", None)
        return seats, response.player_id, response.opponent_id
    finally:
        await session_manager.remove_session(response.match_id)


def test_the_server_asks_only_people_to_defend(monkeypatch):
    seats, human, ultra = _run(_seats_asked_to_defend(monkeypatch, "ultra"))

    assert seats == {human}
    assert ultra not in seats


# ---------------------------------------------------------------------------
# Step 5: a person chooses the discards
# ---------------------------------------------------------------------------

def _fill_hand(game, player_id: str, size: int) -> list[str]:
    """Grow ``player_id``'s hand to ``size`` cards; returns the hand's ids, oldest first."""
    hand = game.state.zones[f"hand_{player_id}"]
    while len(hand.objects) < size:
        _put(game, player_id, "U-Boat Wolf-cub", ZoneType.HAND)
    return list(hand.objects)


async def _settled_discard(session, ids: list[str], loop_task) -> None:
    """Wait until the engine has moved ``ids`` to the graveyard (or the loop ended)."""
    while not loop_task.done():
        if all(session.game.state.objects[cid].zone == ZoneType.GRAVEYARD for cid in ids):
            return
        await asyncio.sleep(0.002)


async def _discard_through_the_session():
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        hand = _fill_hand(game, human, 10)

        loop = asyncio.get_running_loop()
        start = loop.time()
        ended = await session.handle_action(_end(human))
        seconds = loop.time() - start
        choice = session.get_client_state(human).pending_choice

        # The two oldest: not the cards the engine discarded on its own.
        picked = hand[:2]
        answer = None
        if choice is not None:
            answer = await session.handle_choice(choice.id, human, picked)
        await _settled_discard(session, hand[-2:] if choice is None else picked, loop_task)
        zones = {cid: game.state.objects[cid].zone for cid in hand}
        return ended, seconds, choice, answer, hand, zones


def test_a_person_chooses_the_discards():
    ended, seconds, choice, answer, hand, zones = _run(_discard_through_the_session())
    print(f"End Turn returned {ended} in {seconds:.2f} s")

    gone = [hand.index(c) for c, z in zones.items() if z == ZoneType.GRAVEYARD]
    assert choice is not None, f"no choice; the engine discarded hand positions {gone} of 0-9"
    assert ended == (True, "Turn ended")
    assert seconds < 1, f"End Turn took {seconds:.2f} s"
    assert (choice.choice_type, choice.min_choices, choice.max_choices) == ("discard", 2, 2)
    assert sorted(opt["id"] for opt in choice.options) == sorted(hand)
    assert answer[0] is True, answer
    assert [cid for cid in hand if zones[cid] == ZoneType.GRAVEYARD] == hand[:2]
    assert all(zones[cid] == ZoneType.HAND for cid in hand[2:])


async def _discard_unanswered(monkeypatch):
    from src.server.modes import depths_mode

    monkeypatch.setattr(depths_mode, "HUMAN_ACTION_TIMEOUT_S", 0.05)
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        hand = _fill_hand(game, human, 10)
        await session.handle_action(_end(human))
        await _settled_discard(session, hand[-2:], loop_task)
        return hand, {cid: game.state.objects[cid].zone for cid in hand}, session._pending_choice_future


def test_an_unanswered_discard_takes_the_newest_cards(monkeypatch):
    hand, zones, waiting = _run(_discard_unanswered(monkeypatch))

    assert [cid for cid in hand if zones[cid] == ZoneType.GRAVEYARD] == hand[-2:]
    assert waiting is None


async def _game_ends_during_the_discard():
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        hand = _fill_hand(game, human, 10)
        await session.handle_action(_end(human))
        assert session._pending_choice_future is not None
        session.finish_match()
        await asyncio.wait_for(loop_task, timeout=10)
        return loop_task.exception(), session._pending_choice_future, game.state.pending_choice, \
            [cid for cid in hand if game.state.objects[cid].zone == ZoneType.GRAVEYARD]


def test_a_game_that_ends_during_the_discard_leaves_the_wait_quietly():
    error, waiting, pending, discarded = _run(_game_ends_during_the_discard())

    assert (error, waiting, pending) == (None, None, None)
    assert len(discarded) == 2


# ---------------------------------------------------------------------------
# Step 6: true numbers in the client state
# ---------------------------------------------------------------------------

async def _numbers_through_the_session():
    from src.engine.types import Event, EventType

    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        first_turn = session.game.turn_manager.turn_number
        await session.handle_action(_end(human))
        assert await _prompt(session, human, loop_task)
        game = session.game
        raider = _vessel(game, human, "Coastal Raider")
        game.emit(Event(type=EventType.PT_MODIFICATION, payload={
            "object_id": raider.id, "power_mod": 0, "toughness_mod": 1, "duration": "end_of_turn",
        }))
        sent = session.get_client_state(human)
        card = next(c for c in sent.battlefield if c.id == raider.id)
        caps = {pid: (sent.players[pid].tc_max, sent.players[pid].sc_max) for pid in (human, bot)}
        return first_turn, sent.turn_number, card.toughness, raider.characteristics.toughness, caps


def test_the_client_state_sends_current_hull_and_this_turns_caps():
    first_turn, turn, toughness, printed, caps = _run(_numbers_through_the_session())

    print(f"turn {turn}: toughness {toughness} (printed {printed}), caps {caps}")
    assert turn == first_turn + 2 and turn in (3, 4)
    assert (printed, toughness) == (1, 2)
    assert set(caps.values()) == {(turn, turn)}
