"""Magic rules a player meets, fixed in wave 5 (MTG-9).

- A counter or "can't be countered" effect finds the spell it names even when
  a triggered ability sits on the stack (``game.py``'s counter glue read
  ``card_id`` from a ``TriggeredStackItem``, which has none: the error ended
  the game loop and hung the match).
- The cleanup step discards down to the maximum hand size (CR 514.1).
- A person whose own choice is open is sent no priority list.

Each test builds a real ``Game`` (or a server session) and reads what a player
or a caller meets.
"""
import asyncio

import pytest

from src.cards import ALL_CARDS
from src.engine import ActionType, Event, EventType, Game, PlayerAction
from src.engine.stack import StackItem, StackItemType, TriggeredStackItem
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType


def _game():
    game = Game(mode="mtg")
    a, b = game.add_player("A"), game.add_player("B")
    game.turn_manager.set_turn_order([a.id, b.id])
    return game, a, b


def _begin_turn(game, player):
    """``TurnManager.run_turn``'s turn-start lines, then its first main phase."""
    tm, state = game.turn_manager, game.state
    tm.turn_state.active_player_id = state.active_player = player.id
    tm.current_player_index = tm.turn_order.index(player.id)
    tm.turn_state.turn_number += 1
    state.turn_number = tm.turn_state.turn_number
    state.turn_start_timestamp = state.next_timestamp()
    tm._clear_summoning_sickness(player.id)
    tm.turn_state.phase, tm.turn_state.step = Phase.PRECOMBAT_MAIN, Step.MAIN


def _put(game, player, name, zone=ZoneType.BATTLEFIELD):
    card_def = ALL_CARDS[name]
    obj = game.create_object(name=card_def.name, owner_id=player.id, zone=zone,
                             characteristics=card_def.characteristics, card_def=card_def)
    if zone == ZoneType.BATTLEFIELD:
        obj.entered_zone_at = -1
        obj.state.summoning_sickness = False
    return obj


def _trigger(game, controller, source_id, gain=0):
    """A triggered ability of ``source_id`` put on the stack; it gains its controller ``gain`` life."""
    def effect(event, state):
        if not gain:
            return []
        return [Event(type=EventType.LIFE_CHANGE, payload={"player": controller.id, "amount": gain})]

    item = TriggeredStackItem(id="", controller=controller.id, source_id=source_id, source_card_name="Watcher",
                              trigger_event=Event(type=EventType.TURN_START, payload={}), effect_fn=effect)
    game.stack.push_triggered_ability(item)
    return item


def _spell(game, player, name="Shock"):
    """``name`` cast by ``player``: its card on the stack under a spell item."""
    card = _put(game, player, name, zone=ZoneType.HAND)
    item = StackItem(id="", type=StackItemType.SPELL, source_id=card.id, controller_id=player.id, card_id=card.id)
    game.stack.push(item)
    return card, item


# ---------------------------------------------------------------------------
# Step 1: a counter finds its spell
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("event_type", [EventType.COUNTER_SPELL, EventType.COUNTER])
def test_a_counter_naming_a_spell_cast_over_a_trigger_counters_the_spell(event_type):
    """The It'll Quench Ya! hang: a spell cast in response to a trigger, then countered."""
    game, a, b = _game()
    watcher = _put(game, a, "Grizzly Bears")
    trigger = _trigger(game, a, watcher.id)
    card, spell = _spell(game, a)

    game.emit(Event(type=event_type, payload={"spell_id": card.id}))

    assert game.stack.items == [trigger]
    assert card.zone == ZoneType.GRAVEYARD


def test_a_counter_with_a_trigger_above_the_spell_counters_the_spell():
    """A guard: with the trigger above the spell the old loop met the spell first and passed too."""
    game, a, b = _game()
    card, spell = _spell(game, a)
    trigger = _trigger(game, b, _put(game, b, "Grizzly Bears").id)

    game.emit(Event(type=EventType.COUNTER_SPELL, payload={"spell_id": card.id}))

    assert game.stack.items == [trigger]
    assert card.zone == ZoneType.GRAVEYARD


def test_a_trigger_whose_source_is_the_spell_is_not_countered_in_its_place():
    """"Counter target spell" names a spell: the spell's own triggers (one below it, a cast
    trigger above it) stay on the stack, and only the spell is countered."""
    game, a, b = _game()
    card = _put(game, a, "Shock", zone=ZoneType.HAND)
    below = _trigger(game, a, card.id)
    spell = StackItem(id="", type=StackItemType.SPELL, source_id=card.id, controller_id=a.id, card_id=card.id)
    game.stack.push(spell)
    above = _trigger(game, a, card.id)

    game.emit(Event(type=EventType.COUNTER_SPELL, payload={"spell_id": card.id}))

    assert game.stack.items == [below, above]
    assert card.zone == ZoneType.GRAVEYARD


def test_a_counter_naming_a_card_whose_only_stack_item_is_its_trigger_counters_nothing():
    """A creature that resolved left its enters trigger on the stack; a counter that names the
    creature finds no spell, and the trigger is not countered in its place."""
    game, a, b = _game()
    creature = _put(game, a, "Grizzly Bears")
    trigger = _trigger(game, a, creature.id)

    game.emit(Event(type=EventType.COUNTER_SPELL, payload={"spell_id": creature.id}))

    assert game.stack.items == [trigger]
    assert creature.zone == ZoneType.BATTLEFIELD


def test_a_spell_made_uncounterable_over_a_trigger_is_the_one_marked():
    game, a, b = _game()
    watcher = _put(game, a, "Grizzly Bears")
    trigger = _trigger(game, a, watcher.id)
    card, spell = _spell(game, a)

    game.emit(Event(type=EventType.MAKE_UNCOUNTERABLE, payload={"spell_id": card.id}))
    game.emit(Event(type=EventType.COUNTER_SPELL, payload={"spell_id": card.id}))

    assert spell.can_be_countered is False and trigger.can_be_countered is True
    assert game.stack.items == [trigger, spell]


def test_it_will_quench_ya_cast_while_a_trigger_waits_counters_its_target_and_play_goes_on():
    """Through the priority loop, as a game plays it: a trigger waits on the stack, A casts
    Shock over it, B answers with It'll Quench Ya!. A cannot pay {2}, so Shock is countered;
    then the trigger resolves (A gains 1 life) and the loop ends the step with an empty stack."""
    game, a, b = _game()
    _begin_turn(game, a)
    _put(game, a, "Mountain")
    _put(game, b, "Island")
    _put(game, b, "Island")
    shock = _put(game, a, "Shock", zone=ZoneType.HAND)
    quench = _put(game, b, "It'll Quench Ya!", zone=ZoneType.HAND)
    _trigger(game, a, _put(game, a, "Grizzly Bears").id, gain=1)
    game.set_ai_player(a.id)
    game.set_ai_player(b.id)
    asked = []

    def act(pid, state, legal):
        asked.append(pid)
        stack = game.state.zones["stack"].objects
        for la in legal:
            mine = (pid == a.id and la.card_id == shock.id) or (pid == b.id and la.card_id == quench.id and stack)
            if la.type == ActionType.CAST_SPELL and mine:
                return PlayerAction(type=ActionType.CAST_SPELL, player_id=pid, card_id=la.card_id)
        return PlayerAction(type=ActionType.PASS, player_id=pid)

    game.set_ai_action_handler(act)

    asyncio.run(asyncio.wait_for(game.priority_system.run_priority_loop(), timeout=10))

    assert shock.zone == ZoneType.GRAVEYARD and quench.zone == ZoneType.GRAVEYARD
    assert [game.state.players[p].life for p in (a.id, b.id)] == [21, 20]
    assert game.stack.items == [] and not game.is_game_over()
    countered = [e for e in game.state.event_log if e.type == EventType.COUNTER_SPELL]
    assert [e.payload["spell_id"] for e in countered] == [shock.id]


# ---------------------------------------------------------------------------
# Step 2: the maximum hand size (CR 514.1)
# ---------------------------------------------------------------------------

def _session_game():
    """A person (seat 0, first to play) against a bot, as the server seats them, turn 0."""
    from src.server.session import GameSession

    game = Game(mode="mtg")
    session = GameSession(id="mtg-w5", game=game, mode="human_vs_bot")
    human = session.add_player("Human", is_ai=False)
    bot = session.add_player("Bot", is_ai=True)
    game.turn_manager.set_turn_order([human, bot])
    for pid in (human, bot):
        for _ in range(5):
            game.create_object(name="Mountain", owner_id=pid, zone=ZoneType.LIBRARY,
                               characteristics=ALL_CARDS["Mountain"].characteristics,
                               card_def=ALL_CARDS["Mountain"])
    return session, game, human, bot


async def _asked(session, player, task, timeout=10.0):
    """"action", "choice", or None once ``task`` ended: what the server waits on ``player`` for."""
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


def _hand_card(game, pid, name):
    card_def = ALL_CARDS[name]
    return game.create_object(name=name, owner_id=pid, zone=ZoneType.HAND,
                              characteristics=card_def.characteristics, card_def=card_def)


def test_a_person_with_nine_cards_at_cleanup_chooses_two_to_discard_and_the_next_turn_begins():
    from src.server.models import PlayerActionRequest

    async def run():
        session, game, human, bot = _session_game()
        names = ["Mountain", "Shock", "Grizzly Bears", "Forest", "Island", "Shock", "Mountain", "Duress", "Forest"]
        hand = [_hand_card(game, human, n) for n in names]

        async def turns():  # the server's loop: one turn after another
            while True:
                await game.turn_manager.run_turn()

        task = asyncio.ensure_future(turns())  # turn 1: the first player draws nothing
        choices = []
        while game.state.turn_number < 2:
            if await _asked(session, human, task) == "choice":
                choice = game.get_pending_choice()
                choices.append((choice.choice_type, choice.min_choices, choice.max_choices, len(choice.options)))
                ok, message, _ = await session.handle_choice(choice.id, human, [hand[2].id, hand[7].id])
                assert ok, message
            else:
                assert (await session.handle_action(PlayerActionRequest(action_type="PASS", player_id=human)))[0]

        assert choices == [("discard", 2, 2, 9)]
        assert [c.id for c in game.get_hand(human)] == [c.id for i, c in enumerate(hand) if i not in (2, 7)]
        assert game.state.zones[f"graveyard_{human}"].objects == [hand[2].id, hand[7].id]
        assert game.state.active_player == bot  # the next turn began: the bot's
        task.cancel()
    asyncio.run(run())


def test_a_bot_seat_with_nine_cards_discards_two_at_once_by_its_pick_rule():
    """MTG-19's pick rule with no land in play: the highest mana value first, ties in hand order."""
    game, a, b = _game()
    game.set_ai_player(a.id)
    game.set_ai_player(b.id)
    names = ["Mountain", "Shock", "Grizzly Bears", "Mountain", "Shock", "Llanowar Elves", "Mountain", "Forest", "Island"]
    hand = [_put(game, a, n, zone=ZoneType.HAND) for n in names]

    asyncio.run(game.turn_manager.run_turn())

    assert game.state.zones[f"graveyard_{a.id}"].objects == [hand[2].id, hand[1].id]
    assert len(game.get_hand(a.id)) == 7 and game.state.pending_choice is None
    cleanup = [e.payload for e in game.state.event_log if e.type == EventType.DISCARD and "count" in e.payload]
    assert cleanup == [{"player": a.id, "count": 2, "reason": "cleanup"}]


def test_seven_cards_at_cleanup_ask_nothing():
    """A guard: seven is the most a hand keeps, so no DISCARD is emitted (as at the base)."""
    game, a, b = _game()
    _begin_turn(game, a)
    calls = []

    async def person(pid, legal):
        calls.append(pid)
        return PlayerAction(type=ActionType.PASS, player_id=pid)

    game.priority_system.get_human_action = person
    for _ in range(7):
        _put(game, a, "Mountain", zone=ZoneType.HAND)

    asyncio.run(game.turn_manager._do_cleanup_step())

    assert calls == [] and game.state.pending_choice is None and len(game.get_hand(a.id)) == 7
    assert not [e for e in game.state.event_log if e.type == EventType.DISCARD]


def test_a_minecraft_cleanup_discards_nothing_even_over_its_hand_size():
    """A guard (it passes at the base too): only a Magic game discards to hand size here, and
    Minecraft's turn manager runs this step."""
    game = Game(mode="minecraft")
    a = game.add_player("A")
    game.add_player("B")
    game.turn_manager.turn_state.active_player_id = a.id
    game.state.max_hand_size = 7
    for i in range(9):
        game.create_object(name=f"Card {i}", owner_id=a.id, zone=ZoneType.HAND)

    asyncio.run(game.turn_manager._do_cleanup_step())

    assert len(game.get_hand(a.id)) == 9 and game.state.pending_choice is None
    assert not [e for e in game.state.event_log if e.type == EventType.DISCARD]


# ---------------------------------------------------------------------------
# Step 4: no priority list while the person's own choice is open
# ---------------------------------------------------------------------------

def test_a_person_whose_own_choice_is_open_is_sent_the_choice_and_no_action():
    """At the base the person was sent Pass and their casts, and each was refused "Choose first"."""
    session, game, human, bot = _session_game()
    _begin_turn(game, game.state.players[human])
    _put(game, game.state.players[human], "Mountain")
    shock = _hand_card(game, human, "Shock")
    game.priority_system.priority_player = human
    before = session.get_client_state(human)
    assert [(a.type, a.card_id) for a in before.legal_actions] == [("PASS", None), ("CAST_SPELL", shock.id)]

    choice = game.create_choice(choice_type="discard", player_id=human, prompt="Discard a card",
                                options=[shock.id], source_id=human, min_choices=1, max_choices=1)
    sent = session.get_client_state(human)

    assert sent.legal_actions == []
    assert sent.pending_choice is not None and sent.pending_choice.id == choice.id


def test_the_bot_holding_priority_while_the_persons_choice_is_open_is_unchanged():
    """A guard: only the chooser's own list is withheld; the other seat's list is as before."""
    session, game, human, bot = _session_game()
    _begin_turn(game, game.state.players[bot])
    game.priority_system.priority_player = bot
    game.create_choice(choice_type="discard", player_id=human, prompt="Discard a card",
                       options=["x"], source_id=human, min_choices=1, max_choices=1)
    assert [a.type for a in session.get_client_state(bot).legal_actions] == ["PASS"]
    assert session.get_client_state(human).legal_actions == []
