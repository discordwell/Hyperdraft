"""The three Magic end-to-end checks wave 4 left to its integration (PLAN
§4.11, §4.12 item 36), each on the path a game takes.

- Badgermole Cub's "Whenever you tap a creature for mana, add an additional
  {G}" with a Llanowar Elves tapped by auto-pay as a spell is cast through the
  priority system (MTG-19's `TAP {object_id, for_mana: True}`), and with the
  Elves' mana ability activated by hand (MTG-6b's tap).
- Sunspine Lynx's "Damage can't be prevented." against Anti-Venom's
  prevention, with the damage dealt through the pipeline (MTG-19's PREVENT
  step, MTG-18's `cant_be_prevented`).
- A Spree spell cast by a person through a server session, the modes answered
  with the ids the client's ChoiceModal sends (its half is
  frontend/src/components/actions/ChoiceModal.spree.test.tsx).

Each is a guard: it passed at the wave-5 base, where the merged waves already
carried it out; no source change was needed for it.

Beside them, the search a Spree mode of Insatiable Avarice runs ("Search your
library for a card, then shuffle and put that card on top"), driven directly
(`library_search._execute_library_search`); it failed at the base, where the
card went on top before the shuffle.
"""

import asyncio
import contextlib

from mtg_small_cards import CARDS
from src.engine import ActionType, Event, EventType, Game, PlayerAction
from src.engine.mana import ManaType
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType
from src.server.models import PlayerActionRequest
from src.server.session import GameSession


def _table():
    game = Game(mode="mtg")
    you, opp = game.add_player("You"), game.add_player("Opponent")
    tm = game.turn_manager
    tm.turn_order = [you.id, opp.id]
    tm.turn_state.active_player_id, tm.turn_state.phase, tm.turn_state.step = you.id, Phase.PRECOMBAT_MAIN, Step.MAIN
    game.state.active_player = you.id
    game.state.turn_start_timestamp = game.state.next_timestamp()
    return game, you, opp


def _put(game, owner_id, name, zone=ZoneType.BATTLEFIELD):
    card_def = CARDS[name]
    obj = game.create_object(name=card_def.name, owner_id=owner_id, zone=zone,
                             characteristics=card_def.characteristics, card_def=card_def)
    obj.entered_zone_at = -1  # here since before this turn
    obj.state.summoning_sickness = False
    return obj


def _take(game, player_id, legal):
    action = PlayerAction(type=legal.type, player_id=player_id, card_id=legal.card_id,
                          source_id=legal.source_id, ability_id=legal.ability_id)
    return asyncio.run(game.priority_system._execute_action(action))


def _green(game, player_id):
    return game.mana_system.get_pool(player_id).get_count(ManaType.GREEN)


# ---------------------------------------------------------------------------
# Badgermole Cub
# ---------------------------------------------------------------------------

def _cub_table():
    game, you, opp = _table()
    _put(game, you.id, "Badgermole Cub")
    elves = _put(game, you.id, "Llanowar Elves")
    _put(game, you.id, "Forest")
    return game, you, elves


def test_an_auto_paid_llanowar_elves_with_badgermole_cub_pays_with_the_extra_green():
    game, you, elves = _cub_table()
    bear = _put(game, you.id, "Grizzly Bears", ZoneType.HAND)
    cast = [la for la in game.priority_system.get_legal_actions(you.id)
            if la.type == ActionType.CAST_SPELL and la.card_id == bear.id]
    assert [la.description for la in cast] == ["Cast Grizzly Bears"]
    _take(game, you.id, cast[0])
    assert bear.zone == ZoneType.STACK and elves.state.tapped
    taps = [e.payload for e in game.state.event_log
            if e.type == EventType.TAP and e.payload.get("object_id") == elves.id]
    assert taps == [{"object_id": elves.id, "for_mana": True}]
    # The Elves' {G} and the Cub's pay {1}{G}: nothing floats, and the Forest is still there to tap.
    assert _green(game, you.id) == 0
    assert not next(o for o in game.state.objects.values() if o.name == "Forest").state.tapped


def test_a_hand_tapped_llanowar_elves_with_badgermole_cub_adds_two_green():
    game, you, elves = _cub_table()
    mana = [la for la in game.priority_system.get_legal_actions(you.id)
            if la.type == ActionType.ACTIVATE_ABILITY and la.source_id == elves.id]
    assert [la.ability_id for la in mana] == ["mana:0"]
    _take(game, you.id, mana[0])
    assert elves.state.tapped and _green(game, you.id) == 2


# ---------------------------------------------------------------------------
# Sunspine Lynx
# ---------------------------------------------------------------------------

def _damage_anti_venom(with_lynx: bool):
    game, you, opp = _table()
    if with_lynx:
        _put(game, you.id, "Sunspine Lynx")
    source = _put(game, you.id, "Grizzly Bears")
    anti_venom = _put(game, opp.id, "Anti-Venom, Horrifying Healer")
    game.emit(Event(type=EventType.DAMAGE, payload={"target": anti_venom.id, "amount": 3, "source": source.id,
                                                    "is_combat": False}, source=source.id))
    return anti_venom


def test_damage_dealt_while_sunspine_lynx_is_out_gets_past_anti_venoms_prevention():
    anti_venom = _damage_anti_venom(with_lynx=True)
    assert anti_venom.state.damage == 3
    assert not anti_venom.state.counters.get("+1/+1")


def test_without_sunspine_lynx_anti_venom_turns_the_damage_into_counters():
    anti_venom = _damage_anti_venom(with_lynx=False)
    assert anti_venom.state.damage == 0
    assert anti_venom.state.counters.get("+1/+1") == 3


# ---------------------------------------------------------------------------
# Spree through a server session
# ---------------------------------------------------------------------------

async def _waiting_on(session, player, task, timeout=5.0):
    """"action", "choice", or None when the engine task ended first."""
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


def test_a_person_casts_three_steps_ahead_with_the_mode_ids_the_modal_sends():
    """The person casts Shock, then, holding priority, Three Steps Ahead with
    modes "0" (counter target spell) and "2" (draw two, then discard one):
    the ids `ChoiceModal` submits for those rows. The counter mode's target is
    asked, the spell goes on the stack and resolves as printed: the Shock is
    countered, two cards are drawn and one discarded."""
    async def run():
        game = Game(mode="mtg")
        session = GameSession(id="mtg-w5-spree", game=game, mode="human_vs_bot")
        human = session.add_player("Human", is_ai=False)
        bot = session.add_player("Bot", is_ai=True)
        game.turn_manager.turn_order = [human, bot]
        ts = game.turn_manager.turn_state
        ts.active_player_id, ts.phase, ts.step = human, Phase.PRECOMBAT_MAIN, Step.MAIN
        game.state.turn_start_timestamp = game.state.next_timestamp()
        shock = _put(game, human, "Shock", ZoneType.HAND)
        tsa = _put(game, human, "Three Steps Ahead", ZoneType.HAND)
        for name in ["Mountain"] + ["Island"] * 5:
            _put(game, human, name)
        drawn = [_put(game, human, "Plains", ZoneType.LIBRARY) for _ in range(3)]
        task = asyncio.ensure_future(game.priority_system.run_priority_loop())
        try:
            assert await _waiting_on(session, human, task) == "action"
            ok, message = await session.handle_action(PlayerActionRequest(
                action_type="CAST_SPELL", player_id=human, card_id=shock.id, targets=[[bot]]))
            assert ok, message
            assert await _waiting_on(session, human, task) == "action"
            assert shock.zone == ZoneType.STACK
            ok, message = await session.handle_action(PlayerActionRequest(
                action_type="CAST_SPELL", player_id=human, card_id=tsa.id))
            assert ok, message
            asked = []
            while (waiting := await _waiting_on(session, human, task)) is not None:
                if waiting == "action":
                    assert (await session.handle_action(PlayerActionRequest(action_type="PASS", player_id=human)))[0]
                    continue
                choice = game.get_pending_choice()
                asked.append(choice.choice_type)
                if choice.choice_type == "spree":
                    assert {o["id"] for o in choice.options} >= {"0", "2"}
                    answer = ["0", "2"]
                elif choice.choice_type == "target":
                    assert [o["id"] for o in choice.options] == [shock.id]
                    answer = [shock.id]
                else:  # the draw mode's discard, as it resolves
                    answer = [choice.options[0]["id"] if isinstance(choice.options[0], dict) else choice.options[0]]
                ok, message, _ = await session.handle_choice(choice.id, human, answer)
                assert ok, message
                if not game.priority_system.stack.get_items():
                    break
        finally:
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task
        assert asked[:2] == ["spree", "target"]
        assert shock.zone == ZoneType.GRAVEYARD and game.state.players[bot].life == 20
        assert tsa.zone == ZoneType.GRAVEYARD
        assert sum(card.zone == ZoneType.HAND for card in drawn) == 1  # drew two, discarded one
        assert sum(card.zone == ZoneType.GRAVEYARD for card in drawn) == 1

    asyncio.run(run())


# ---------------------------------------------------------------------------
# A search that shuffles, then puts the card found on top
# ---------------------------------------------------------------------------

def test_a_library_search_to_the_top_with_a_shuffle_leaves_the_card_found_on_top():
    from src.engine.library_search import _execute_library_search
    from src.engine.types import PendingChoice
    for seed in (1, 7, 20261214):
        game, you, _ = _table()
        game.state.rng_seed = seed
        library = [_put(game, you.id, name, ZoneType.LIBRARY)
                   for name in ("Island", "Plains", "Forest", "Mountain", "Swamp", "Wastes")]
        wanted = library[2]
        choice = PendingChoice(choice_type="library_search", player=you.id, prompt="Search",
                               options=[c.id for c in library], source_id="spell", min_choices=0, max_choices=1,
                               callback_data={"destination": "library_top", "shuffle_after": True})
        _execute_library_search(choice, [wanted.id], game.state)
        order = game.state.zones[f"library_{you.id}"].objects
        assert order[0] == wanted.id, seed
        assert sorted(order) == sorted(c.id for c in library)
