"""The Magic session as a person's client meets it (MTG-7): the game log, the
legal actions the client is sent, the labels of a choice's options, the
answer to /choice, and combat answered with the ids the board sends.

Each test builds a real ``GameSession`` on an MTG ``Game`` with a person and a
bot, sets the board by hand and runs the engine's own priority loop or combat
step, answering through ``session.handle_action`` and ``session.handle_choice``
as the ``/action`` and ``/choice`` routes do, and reading
``session.get_client_state`` as every route and push does.
"""

import asyncio
import contextlib
import json
import re

from src.engine import Event, EventType, Game
from src.engine.turn import Phase, Step
from src.engine.types import (
    CardType, Characteristics, EventStatus, Interceptor, InterceptorAction,
    InterceptorPriority, InterceptorResult, ZoneType,
)
from src.server.models import PlayerActionRequest
from src.server.modes.base import fits_log_line
from src.server.session import GameSession


# ---------------------------------------------------------------------------
# Harness (the shape of tests/test_mtg_seat_choices.py's)
# ---------------------------------------------------------------------------


def _session(phase=Phase.PRECOMBAT_MAIN, step=Step.MAIN):
    """A person (active) against a bot, in ``phase``, a turn already begun."""
    game = Game(mode="mtg")
    session = GameSession(id="mtg-w4", game=game, mode="human_vs_bot")
    human = session.add_player("Human", is_ai=False)
    bot = session.add_player("Bot", is_ai=True)
    game.turn_manager.turn_order = [human, bot]
    ts = game.turn_manager.turn_state
    ts.active_player_id, ts.phase, ts.step = human, phase, step
    game.state.turn_start_timestamp = game.state.next_timestamp()
    return session, game, human, bot


def _put(game, owner, name, zone=ZoneType.BATTLEFIELD, *, power=2, toughness=2, card_def=None):
    """A creature (or ``card_def``) in ``zone`` that has been there since before this turn."""
    ch = card_def.characteristics if card_def is not None else Characteristics(
        types={CardType.CREATURE}, power=power, toughness=toughness)
    obj = game.create_object(name=name, owner_id=owner, zone=zone, characteristics=ch, card_def=card_def)
    obj.entered_zone_at = -1
    obj.state.summoning_sickness = False
    return obj


def _land(game, owner, name, zone=ZoneType.BATTLEFIELD):
    obj = game.create_object(name=name, owner_id=owner, zone=zone,
                             characteristics=Characteristics(types={CardType.LAND}, subtypes={name}))
    obj.entered_zone_at = -1
    return obj


async def _asked(session, player, task, timeout=5.0):
    """Wait until the server waits on ``player``: "action", "choice", or None
    when the engine task ended first."""
    loop = asyncio.get_running_loop()
    end = loop.time() + timeout
    while loop.time() < end:
        if task.done():
            task.result()
            return None
        f = session._pending_choice_future
        if f is not None and not f.done() and session._pending_choice_player_id == player:
            return "choice"
        f = session._pending_action_future
        if f is not None and not f.done() and session._pending_player_id == player:
            return "action"
        await asyncio.sleep(0.005)
    raise AssertionError("the engine never asked the player")


async def _stop(task):
    task.cancel()
    with contextlib.suppress(asyncio.CancelledError):
        await task


def _act(player, action_type, **fields):
    return PlayerActionRequest(action_type=action_type, player_id=player, **fields)


async def _priority_loop(session, game, human):
    task = asyncio.ensure_future(game.priority_system.run_priority_loop())
    assert await _asked(session, human, task) == "action"
    return task


async def _drive(session, human, task, on_choice):
    """Run ``task`` to its end: pass every priority the person gets, and
    answer each pending choice with ``on_choice(choice)`` (a list of option ids)."""
    while True:
        asked = await _asked(session, human, task)
        if asked is None:
            return
        if asked == "choice":
            choice = session.game.get_pending_choice()
            ok, message, _ = await session.handle_choice(choice.id, human, on_choice(choice))
            assert ok, message
        else:
            ok, message = await session.handle_action(_act(human, "PASS"))
            assert ok, message


def _log(session, viewer):
    return [entry.text for entry in session.get_client_state(viewer).game_log]


def _numbers(text):
    return re.findall(r"\d+", text)


# ---------------------------------------------------------------------------
# The game log
# ---------------------------------------------------------------------------


def test_a_shock_at_the_bot_logs_the_cast_and_the_damage_in_order():
    """The person casts Shock at the bot. The log holds "Human cast Shock."
    then "Bot took 2 damage.", the 2 once and in the text only (PLAN 3.2
    rule 7). The Mountain auto-pay taps writes no line."""
    from src.cards.mtg.red import SHOCK

    async def run():
        session, game, human, bot = _session()
        _land(game, human, "Mountain")
        shock = _put(game, human, "Shock", ZoneType.HAND, card_def=SHOCK)
        task = await _priority_loop(session, game, human)
        assert await session.handle_action(_act(human, "CAST_SPELL", card_id=shock.id)) == (True, "")
        assert await _asked(session, human, task) == "choice"
        choice = game.get_pending_choice()
        ok, message, _ = await session.handle_choice(choice.id, human, [bot])
        assert ok, message
        while game.state.players[bot].life == 20:
            assert await _asked(session, human, task) == "action"
            assert (await session.handle_action(_act(human, "PASS")))[0]
        entries = session.get_client_state(human).game_log
        assert [e.text for e in entries] == ["Human cast Shock.", "Bot took 2 damage."]
        assert [e.icon for e in entries] == ["cast", "damage"]
        assert all(e.amount is None for e in entries)
        assert _numbers(entries[1].text) == ["2"]
        assert entries[0].card_ids == [shock.id] and entries[0].player == human
        await _stop(task)
    asyncio.run(run())


def test_a_block_logs_the_attack_the_block_the_damage_and_the_death():
    """The bot's 3/3 Brute attacks; the person blocks with a 2/2 Guard."""
    async def run():
        from src.engine import AttackDeclaration

        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        game.turn_manager.turn_state.active_player_id = bot
        brute = _put(game, bot, "Brute", power=3, toughness=3)
        guard = _put(game, human, "Guard", power=2, toughness=2)
        engine = session._get_or_create_ai_engine(bot)
        engine.get_attack_declarations = lambda pid, state, legal: [AttackDeclaration(brute.id, human)]
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        await _drive(session, human, task, lambda c: [f"{guard.id}>{brute.id}"] if c.choice_type == "declare_blockers" else [])

        texts = _log(session, human)
        assert texts == [
            "Brute attacked Human.",
            "Guard blocked Brute.",
            "Guard took 3 damage.",
            "Brute took 2 damage.",
            "Guard died.",
        ]
        assert all(fits_log_line(t) for t in texts)
        entries = session.get_client_state(bot).game_log
        assert [e.icon for e in entries] == ["attack", "block", "damage", "damage", "death"]
        assert entries[1].card_ids == [guard.id, brute.id]
    asyncio.run(run())


def test_life_gained_and_lost_are_logged_with_their_number_in_the_text():
    session, game, human, bot = _session()
    game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": human, "amount": 3}))
    game.emit(Event(type=EventType.LIFE_CHANGE, payload={"player": bot, "amount": -2}))
    entries = session.get_client_state(human).game_log
    assert [(e.text, e.icon, e.amount) for e in entries] == [
        ("Human gained 3 life.", "heal", None),
        ("Bot lost 2 life.", "damage", None),
    ]


def test_a_prevented_damage_event_writes_no_line():
    """A guard: the base writes no Magic line at all, so this passes there too.
    A prevented event did not happen (``EventStatus.PREVENTED``)."""
    session, game, human, bot = _session()
    game.register_interceptor(Interceptor(
        id="shield", source="shield", controller=human, priority=InterceptorPriority.PREVENT,
        filter=lambda e, s: e.type == EventType.DAMAGE and e.payload.get("target") == human,
        handler=lambda e, s: InterceptorResult(action=InterceptorAction.PREVENT),
        duration="forever",
    ))
    game.emit(Event(type=EventType.DAMAGE, payload={"target": human, "amount": 4, "is_combat": False}))
    assert game.state.event_log[-1].status == EventStatus.PREVENTED
    assert game.state.players[human].life == 20
    assert _log(session, human) == []


def test_a_land_played_is_logged_and_its_mana_writes_nothing():
    """Playing a land writes "Human played Forest."; tapping it for mana,
    by hand, writes no line."""
    async def run():
        session, game, human, bot = _session()
        forest = _land(game, human, "Forest", ZoneType.HAND)
        task = await _priority_loop(session, game, human)
        assert await session.handle_action(_act(human, "PLAY_LAND", card_id=forest.id)) == (True, "")
        mana = next(a for a in game.priority_system.get_legal_actions(human)
                    if a.source_id == forest.id and (a.ability_id or "").startswith("mana:"))
        assert await _asked(session, human, task) == "action"
        assert (await session.handle_action(_act(human, "ACTIVATE_ABILITY", source_id=forest.id,
                                                  ability_id=mana.ability_id)))[0]
        assert forest.state.tapped
        assert _log(session, human) == ["Human played Forest."]
        await _stop(task)
    asyncio.run(run())


def test_a_face_down_creature_is_not_named():
    from src.engine.face_down import make_face_down_object

    session, game, human, bot = _session()
    hidden = make_face_down_object(game.state, controller=human, name="Secret Dragon")
    game.emit(Event(type=EventType.DAMAGE, payload={"target": hidden.id, "amount": 1, "is_combat": False}))
    game.emit(Event(type=EventType.OBJECT_DESTROYED, payload={"object_id": hidden.id}))
    texts = _log(session, bot)
    assert texts == ["A face-down card took 1 damage.", "A face-down card died."]
    assert not any("Secret Dragon" in t for t in texts)


# ---------------------------------------------------------------------------
# Mana actions leave the client's list
# ---------------------------------------------------------------------------


def _mana_actions(actions):
    return [a.ability_id for a in actions if (a.ability_id or "").startswith("mana:")]


def test_an_untapped_mountain_and_llanowar_elves_send_no_mana_action():
    """The person's list holds Pass and no ``mana:`` action; the engine's own
    list still offers both (auto-pay taps them when a cost needs it)."""
    from src.cards.mtg.green import LLANOWAR_ELVES
    from src.cards.mtg.lands import MOUNTAIN

    async def run():
        session, game, human, bot = _session()
        mountain = _put(game, human, "Mountain", card_def=MOUNTAIN)
        elves = _put(game, human, "Llanowar Elves", card_def=LLANOWAR_ELVES)
        task = await _priority_loop(session, game, human)
        engine = game.priority_system.get_legal_actions(human)
        assert {a.source_id for a in engine if (a.ability_id or "").startswith("mana:")} == {mountain.id, elves.id}
        sent = session.get_client_state(human).legal_actions
        assert _mana_actions(sent) == []
        assert [a.type for a in sent] == ["PASS"]
        await _stop(task)
    asyncio.run(run())


def test_a_mana_action_sent_to_action_is_still_taken():
    """A guard (it passes at the base): off the client's list, a ``mana:``
    action is still the engine's; sent to /action it taps the Forest and adds {G}."""
    from src.engine.mana import ManaType

    async def run():
        session, game, human, bot = _session()
        forest = _land(game, human, "Forest")
        task = await _priority_loop(session, game, human)
        mana = next(a for a in game.priority_system.get_legal_actions(human) if a.source_id == forest.id)
        answer = await session.handle_action(_act(human, "ACTIVATE_ABILITY", source_id=forest.id,
                                                  ability_id=mana.ability_id))
        assert answer == (True, "")
        assert forest.state.tapped
        assert game.mana_system.get_pool(human).get_count(ManaType.GREEN) == 1
        await _stop(task)
    asyncio.run(run())


def test_shock_is_cast_by_auto_pay_with_the_mountain_off_the_list():
    """A guard: the client's list has no Mountain button, and Shock is still
    cast and paid by auto-pay tapping the Mountain (it passes at the base)."""
    from src.cards.mtg.lands import MOUNTAIN
    from src.cards.mtg.red import SHOCK

    async def run():
        session, game, human, bot = _session()
        mountain = _put(game, human, "Mountain", card_def=MOUNTAIN)
        shock = _put(game, human, "Shock", ZoneType.HAND, card_def=SHOCK)
        task = await _priority_loop(session, game, human)
        assert await session.handle_action(_act(human, "CAST_SPELL", card_id=shock.id)) == (True, "")
        assert await _asked(session, human, task) == "choice"
        ok, message, _ = await session.handle_choice(game.get_pending_choice().id, human, [bot])
        assert ok, message
        assert mountain.state.tapped and shock.zone == ZoneType.STACK
        await _stop(task)
    asyncio.run(run())


# ---------------------------------------------------------------------------
# Every choice names its cards
# ---------------------------------------------------------------------------


def _sent_choice(session, viewer):
    """The pending choice as the client receives it (through JSON)."""
    return json.loads(json.dumps(session.get_client_state(viewer).model_dump()))["pending_choice"]


def test_a_surveil_of_a_served_land_is_sent_with_the_cards_name():
    """Meticulous Archive (Azorius) surveils 1 as it enters. The top card is
    in the library, where the client holds no card, so the option is sent with
    its name; the id the board sends back is the card id, as before."""
    from src.cards.mtg.red import SHOCK
    from src.cards.mtg.lands import METICULOUS_ARCHIVE

    async def run():
        session, game, human, bot = _session()
        archive = _put(game, human, "Meticulous Archive", ZoneType.HAND, card_def=METICULOUS_ARCHIVE)
        top = _put(game, human, "Shock", ZoneType.LIBRARY, card_def=SHOCK)
        task = await _priority_loop(session, game, human)
        assert await session.handle_action(_act(human, "PLAY_LAND", card_id=archive.id)) == (True, "")
        while (asked := await _asked(session, human, task)) == "action":
            assert (await session.handle_action(_act(human, "PASS")))[0]
        assert asked == "choice"
        sent = _sent_choice(session, human)
        assert sent["choice_type"] == "surveil"
        assert sent["options"] == [{"id": top.id, "label": "Shock"}]
        ok, message, _ = await session.handle_choice(sent["id"], human, [sent["options"][0]["id"]])
        assert ok, message
        assert top.zone == ZoneType.GRAVEYARD
        await _stop(task)
    asyncio.run(run())


def test_multiversal_passage_sends_its_land_types_and_yes_no_and_takes_the_ids_back():
    """Multiversal Passage (a served land) asks a basic land type (options
    ``{"index", "text"}``, no id and no label at the base) and then whether to
    pay 2 life (options ``True``/``False``). Each is sent with a label and an
    id, and the ids the board sends back are the ones the card reads."""
    from src.cards.mtg.lands import MULTIVERSAL_PASSAGE

    async def run():
        session, game, human, bot = _session()
        passage = _put(game, human, "Multiversal Passage", ZoneType.HAND, card_def=MULTIVERSAL_PASSAGE)
        task = await _priority_loop(session, game, human)
        assert await session.handle_action(_act(human, "PLAY_LAND", card_id=passage.id)) == (True, "")
        while (asked := await _asked(session, human, task)) == "action":
            assert (await session.handle_action(_act(human, "PASS")))[0]
        kind = _sent_choice(session, human)
        assert [(o["id"], o["label"]) for o in kind["options"]] == [
            (0, "Plains"), (1, "Island"), (2, "Swamp"), (3, "Mountain"), (4, "Forest")]
        island = kind["options"][1]["id"]
        ok, message, _ = await session.handle_choice(kind["id"], human, [island])
        assert ok, message
        pay = _sent_choice(session, human)
        assert pay["choice_type"] == "shockland"
        assert pay["options"] == [{"id": True, "label": "Yes"}, {"id": False, "label": "No"}]
        ok, message, _ = await session.handle_choice(pay["id"], human, [pay["options"][0]["id"]])
        assert ok, message
        assert "Island" in passage.characteristics.subtypes
        assert not passage.state.tapped and game.state.players[human].life == 18
        await _stop(task)
    asyncio.run(run())


def test_a_spree_choice_with_text_and_no_label_is_sent_with_labels():
    """Spree's mode options at the base carry ``index``, ``text`` and
    ``mode_cost`` and no label (``spree.py``, ``open_spree_choice``); the
    modal printed blank rows (mtg.play.md break 6). Each is sent with its text
    as the label and its index as the id; the engine's choice is unchanged."""
    session, game, human, bot = _session()
    raw = [
        {"index": 0, "text": "+ {1} — Target creature gets +1/+1.", "mode_cost": "{1}"},
        {"index": 1, "text": "+ {2} — Draw two cards.", "mode_cost": "{2}"},
    ]
    choice = game.create_choice(choice_type="spree", player_id=human, prompt="Spree", options=raw,
                                source_id=human, min_choices=1, max_choices=2)
    sent = _sent_choice(session, human)
    assert [(o["id"], o["label"], o["mode_cost"]) for o in sent["options"]] == [
        (0, "+ {1} — Target creature gets +1/+1.", "{1}"), (1, "+ {2} — Draw two cards.", "{2}")]
    assert choice.options == raw and "label" not in choice.options[0]
    assert _sent_choice(session, bot) is None


def test_a_player_and_an_unlabelled_card_dict_are_sent_with_names():
    session, game, human, bot = _session()
    bear = _put(game, bot, "Grizzly Bears")
    game.create_choice(choice_type="target", player_id=human, prompt="Choose", options=[bot, {"id": bear.id}],
                       source_id=human)
    assert _sent_choice(session, human)["options"] == [
        {"id": bot, "label": "Bot"}, {"id": bear.id, "label": "Grizzly Bears"}]


def test_a_labelled_option_is_sent_as_it_is():
    """A guard: the options MTG-5 labels (combat, costs) keep their label."""
    session, game, human, bot = _session()
    bear = _put(game, human, "Bear")
    option = {"id": f"{bear.id}>{bot}", "attacker_id": bear.id, "defender_id": bot, "label": "Bear → Bot"}
    game.create_choice(choice_type="declare_attackers", player_id=human, prompt="Choose your attackers",
                       options=[option], source_id=human, min_choices=0)
    assert _sent_choice(session, human)["options"] == [option]


# ---------------------------------------------------------------------------
# The /choice answer is not older than what the session asks next
# ---------------------------------------------------------------------------


async def _answer_as_the_route_does(session, choice_id, player, selected):
    """``routes/match.py``'s /choice: ``handle_choice``, then the state at once."""
    ok, message, _ = await session.handle_choice(choice_id, player, selected)
    assert ok, message
    return json.loads(json.dumps(session.get_client_state(player).model_dump()))


def test_the_attack_choice_answer_holds_the_persons_next_priority():
    """After the person declares Hired Claw as an attacker, the session's next
    ask is the person's priority in the declare-attackers step, with Claw
    tapped; it pushes that state. The /choice answer holds the same. At the
    base the answer was made before the loop ran: no priority, no action and
    Claw untapped; a client that applied it after the push waited on nothing
    (mtg.play.md break 4)."""
    async def run():
        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        claw = _put(game, human, "Hired Claw", power=1, toughness=2)
        pushed = []

        async def push(pid, state):
            pushed.append(state)
        session.on_state_change = push
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        while (asked := await _asked(session, human, task)) == "action":
            assert (await session.handle_action(_act(human, "PASS")))[0]
        assert asked == "choice"
        choice = _sent_choice(session, human)
        pushed.clear()
        answer = await _answer_as_the_route_does(session, choice["id"], human, [f"{claw.id}>{bot}"])

        assert await _asked(session, human, task) == "action"
        assert answer["priority_player"] == human
        assert [a["type"] for a in answer["legal_actions"]] == ["PASS"]
        assert [c["tapped"] for c in answer["battlefield"] if c["id"] == claw.id] == [True]
        assert answer["pending_choice"] is None
        last_push = pushed[-1]
        for key in ("priority_player", "legal_actions", "battlefield", "step", "pending_choice"):
            assert answer[key] == json.loads(json.dumps(last_push[key], default=str)), key
        await _stop(task)
    asyncio.run(run())


def test_two_cost_choices_in_a_row_the_second_is_in_the_first_answer():
    """A guard (it passes at the base, step 0's reproduction): an ability that
    costs "Sacrifice another creature, Tap another untapped creature you
    control" asks which to sacrifice, then which to tap; the /choice answer to
    the first already holds the second, and the push says the same."""
    from src.engine.activated import register_activated_ability

    async def run():
        session, game, human, bot = _session()
        host = _put(game, human, "Host")
        register_activated_ability(
            host, "Sacrifice another creature, Tap another untapped creature you control",
            lambda o, st, t: [Event(type=EventType.LIFE_CHANGE, payload={"player": o.controller, "amount": 2})],
            description="You gain 2 life.")
        fodder = [_put(game, human, f"Fodder {n}") for n in "ABC"]
        pushed = []

        async def push(pid, state):
            pushed.append((state.get("pending_choice") or {}).get("choice_type"))
        session.on_state_change = push
        task = await _priority_loop(session, game, human)
        ability = next(a for a in game.priority_system.get_legal_actions(human) if a.source_id == host.id)
        assert (await session.handle_action(_act(human, "ACTIVATE_ABILITY", source_id=host.id,
                                                  ability_id=ability.ability_id)))[0]
        assert await _asked(session, human, task) == "choice"
        first = _sent_choice(session, human)
        assert first["choice_type"] == "sacrifice"
        pushed.clear()
        answer = await _answer_as_the_route_does(session, first["id"], human, [fodder[0].id])
        assert answer["pending_choice"]["choice_type"] == "tap"
        assert await _asked(session, human, task) == "choice"
        assert pushed == ["tap"]
        second = answer["pending_choice"]
        answer = await _answer_as_the_route_does(session, second["id"], human, [fodder[1].id])
        assert answer["pending_choice"] is None and answer["priority_player"] == human
        assert fodder[0].zone == ZoneType.GRAVEYARD and fodder[1].state.tapped
        await _stop(task)
    asyncio.run(run())


def test_a_choice_in_another_game_is_answered_at_once():
    """A guard (it passes at the base): outside Magic, handle_choice does not
    wait for a next ask. A Pokémon session's choice (PKM-4 chains them through
    handle_choice) answers at once even with no loop running to ask again."""
    async def run():
        game = Game(mode="pokemon")
        session = GameSession(id="pkm-choice", game=game, mode="human_vs_bot")
        human = session.add_player("Human", is_ai=False)
        session.add_player("Bot", is_ai=True)
        choice = game.create_choice(choice_type="modal", player_id=human, prompt="Pick",
                                    options=[{"id": "a", "label": "A"}], source_id=human)
        session._pending_choice_future = asyncio.get_running_loop().create_future()
        session._pending_choice_player_id = human
        session._pending_choice_id = choice.id
        loop = asyncio.get_running_loop()
        began = loop.time()
        ok, message, _ = await session.handle_choice(choice.id, human, ["a"])
        assert ok, message
        assert loop.time() - began < 1.0
    asyncio.run(run())


# ---------------------------------------------------------------------------
# Combat answered with the ids the board sends
# ---------------------------------------------------------------------------


def test_two_attackers_picked_on_the_board_attack():
    """A guard of the server contract the board relies on (it passes at the
    base): the board sends, for each creature clicked, the option whose
    attacker is that creature and whose defender is the opposing player
    (gameStore.toggleAttacker). Two of three creatures attack the bot."""
    async def run():
        session, game, human, bot = _session(Phase.COMBAT, Step.BEGINNING_OF_COMBAT)
        claw = _put(game, human, "Hired Claw", power=1, toughness=2)
        watcher = _put(game, human, "Watcher", power=2, toughness=2)
        stay = _put(game, human, "Stay Home", power=3, toughness=3)
        task = asyncio.ensure_future(game.combat_manager.run_combat())
        while (asked := await _asked(session, human, task)) == "action":
            assert (await session.handle_action(_act(human, "PASS")))[0]
        sent = _sent_choice(session, human)
        players = set(session.get_client_state(human).players)
        clicked = [claw.id, watcher.id]
        board_ids = [o["id"] for a in clicked for o in sent["options"]
                     if o["attacker_id"] == a and o["defender_id"] in players]
        assert board_ids == [f"{claw.id}>{bot}", f"{watcher.id}>{bot}"]
        ok, message, _ = await session.handle_choice(sent["id"], human, board_ids)
        assert ok, message
        await _drive(session, human, task, lambda c: [])
        attackers = game.combat_manager.combat_state.attackers
        assert sorted(d.attacker_id for d in attackers) == sorted(clicked)
        assert not stay.state.tapped
        assert game.state.players[bot].life == 20 - 1 - 2
    asyncio.run(run())
