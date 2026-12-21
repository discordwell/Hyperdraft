"""A person plays every Depths card type, uses abilities and reads true costs (DEP-7).

Regressions, each through ``session.handle_action`` with the server's game
loop running:

- A hand-made attack whose ``attacker_id`` was a list reached the turn
  manager, which used it as a dictionary key and raised ``TypeError`` inside
  the game loop, so the game stopped. The server now refuses an id that is not
  a string, and the game goes on.
- The board's Play sends ``DEPTHS_PLAY_CARD``, which the server mapped to
  "deploy a Vessel" for every card, so an Action, a Doctrine, a Crew, a Weapon
  or a Mine was refused "Card is not a Vessel" (``depths.play.md`` break 6).
  The server now plays the card by its type.

And the fields the board reads (DEP-9):

- A move's log line now comes from the engine's events (``tests/test_depths_log_lines.py``
  holds the whole-match checks), so each line says what the engine did.
- The end screen named no cause, so a deck-out read as a sunk Flagship
  (``depths.play.md`` break 4): ``mode_state.depths_end`` names the winner,
  the loser and the cause once the game is over.
- The drop target showed no price, though a band below a Vessel's own costs
  1 Sonar a band (PLAN §4.12 item 64): each hand Vessel carries ``band_costs``.
- A person's X never reached the engine: the cast now carries it as ``"x"``.
"""

from __future__ import annotations

import copy
from types import SimpleNamespace
from typing import Optional

import pytest

from src.engine import depths
from src.engine.types import EventType, ZoneType
from src.server.models import PlayerActionRequest

from tests.test_depths_human_combat import _vessel
from tests.test_depths_turn_server import _end, _prompt, _run, _running


def _log(session, viewer: str) -> list:
    """The whole log as of now: building the viewer's state writes the lines of
    the engine's events since the last one (``session._drain_event_log``)."""
    session.get_client_state(viewer)
    return session._game_log


def _put(game, owner_id: str, name: str, zone: ZoneType = ZoneType.HAND):
    """A card from the whole Depths pool, served decks or not."""
    from src.cards.depths import DEPTHS_CARDS

    card_def = DEPTHS_CARDS[name]
    return game.create_object(
        name=card_def.name,
        owner_id=owner_id,
        zone=zone,
        characteristics=copy.deepcopy(card_def.characteristics),
        card_def=card_def,
    )


# ---------------------------------------------------------------------------
# Step 1: ids that are not strings are refused
# ---------------------------------------------------------------------------

async def _list_attacker_then_end():
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        tm = session.game.turn_manager
        turn = tm.turn_number
        raider = _vessel(session.game, human, "Coastal Raider", depths.DepthBand.DEEP)
        enemy = depths.get_flagship(bot, session.game.state)
        lines = len(_log(session, human))

        refused = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_DECLARE_ATTACKERS", player_id=human,
            attackers=[{"attacker_id": [raider.id], "target_id": enemy.id}],
        ))
        running = not loop_task.done()
        logged = len(_log(session, human)) - lines

        ended = await session.handle_action(_end(human))
        back = await _prompt(session, human, loop_task)
        return refused, running, logged, ended, back, tm.turn_number - turn


def test_a_list_attacker_id_is_refused_and_the_game_goes_on():
    refused, running, logged, ended, back, turns = _run(_list_attacker_then_end())

    assert refused == (False, "attacker_id must be an object id")
    assert running and logged == 0
    # The End is taken, the bot plays its turn and the person is asked again.
    assert ended == (True, "Turn ended")
    assert back and turns == 2


async def _answer(request_fields: dict):
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        answer = await session.handle_action(PlayerActionRequest(player_id=human, **request_fields))
        return answer, not loop_task.done()


def test_each_answer_id_and_band_must_be_a_string():
    cases = [
        ({"action_type": "DEPTHS_DECLARE_ATTACKERS", "attackers": [{"attacker_id": "x", "target_id": {"id": "y"}}]},
         "target_id must be an object id"),
        ({"action_type": "DEPTHS_DECLARE_ATTACKERS", "attackers": [{"attacker_id": "x", "firing_band": 3}]},
         "firing_band must be a band name"),
        ({"action_type": "DEPTHS_DECLARE_INTERCEPTORS", "interceptors": [{"attacker_id": "x", "interceptor_id": 7}]},
         "interceptor_id must be an object id"),
        ({"action_type": "DEPTHS_DETECT", "attackers": [{"attacker_id": ["x"]}]},
         "attacker_id must be an object id"),
    ]
    for fields, reason in cases:
        assert _run(_answer(fields)) == ((False, reason), True), fields


# ---------------------------------------------------------------------------
# Step 2: Play plays a card by its type
# ---------------------------------------------------------------------------

async def _play_from_hand(name: str, *, band: Optional[str] = None, aim: Optional[str] = None,
                          pools: tuple[int, int] = (10, 10)):
    """At the person's Maneuver, put ``name`` in their hand with ``pools`` and
    send ``DEPTHS_PLAY_CARD`` for it, with ``depth_band`` ``band`` and, when
    ``aim`` is "mine" or "theirs", ``targets`` naming a Coastal Raider of
    that seat."""
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        card = _put(game, human, name)
        aimed = {"mine": human, "theirs": bot}.get(aim)
        host = _vessel(game, aimed, "Coastal Raider") if aimed else None
        player = game.state.players[human]
        player.tc, player.sc = pools
        lines, events = len(_log(session, human)), len(game.state.event_log)
        abilities = len(host.state.activated_abilities) if host else 0

        answer = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_PLAY_CARD", player_id=human, card_id=card.id,
            depth_band=band, targets=[[host.id]] if host else [],
        ))
        casts = [ev.payload for ev in game.state.event_log[events:]
                 if ev.type == EventType.SPELL_CAST and ev.payload.get("object_id") == card.id]
        return SimpleNamespace(
            answer=answer,
            running=not loop_task.done(),
            zone=card.zone,
            band=getattr(card.state.depth_band, "name", None),
            attached_to=card.state.attached_to,
            paid=(pools[0] - player.tc, pools[1] - player.sc),
            lines=[entry.text for entry in _log(session, human)[lines:]],
            casts=casts,
            host=host,
            host_abilities=(abilities, len(host.state.activated_abilities) if host else 0),
        )


def test_a_vessel_deploys_at_its_default_band_or_the_band_sent():
    default = _run(_play_from_hand("Coastal Raider"))
    # Above its own DEEP, so the printed cost is the whole price (DEP-6 prices a deeper band).
    chosen = _run(_play_from_hand("Salvage Diver", band="PERISCOPE"))

    assert default.answer == (True, "Vessel deployed") and default.running
    assert (default.zone, default.band, default.paid) == (ZoneType.BATTLEFIELD, "SURFACE", (2, 0))
    assert default.lines == ["Human deployed Coastal Raider."]
    assert (chosen.answer[0], chosen.band, chosen.paid) == (True, "PERISCOPE", (0, 2))


def test_a_mine_is_laid_at_the_band_sent_or_its_own():
    sent = _run(_play_from_hand("Magnetic Mine", band="MID"))
    printed = _run(_play_from_hand("Magnetic Mine"))

    assert sent.answer == (True, "Mine laid")
    assert (sent.zone, sent.band, sent.paid) == (ZoneType.BATTLEFIELD, "MID", (1, 1))
    assert sent.lines == ["Human laid Magnetic Mine at Mid."]
    assert (printed.answer[0], printed.band) == (True, "PERISCOPE")


def test_an_action_with_no_target_is_cast():
    played = _run(_play_from_hand("Saturation Strike"))

    assert played.answer == (True, "Spell cast")
    assert (played.zone, played.paid) == (ZoneType.GRAVEYARD, (2, 0))
    assert played.lines == ["Human cast Saturation Strike."]
    assert [cast["targets"] for cast in played.casts] == [[]]


def test_a_targeted_action_is_cast_with_its_target():
    played = _run(_play_from_hand("Crush-Depth Charges", aim="theirs"))

    assert played.answer == (True, "Spell cast")
    assert (played.zone, played.paid) == (ZoneType.GRAVEYARD, (2, 2))
    assert [cast["targets"] for cast in played.casts] == [[played.host.id]]
    # The cast, then what it did to the bot's Coastal Raider (3/1).
    assert played.lines == ["Human cast Crush-Depth Charges.", "AI Opponent's Coastal Raider took damage.",
                            "AI Opponent's Coastal Raider sank."]


def test_a_doctrine_is_cast_onto_the_battlefield():
    played = _run(_play_from_hand("Battery Reroute"))

    assert played.answer == (True, "Spell cast")
    assert (played.zone, played.paid) == (ZoneType.BATTLEFIELD, (0, 1))
    assert played.lines == ["Human cast Battery Reroute."]


def test_a_crew_is_attached_to_the_vessel_sent():
    played = _run(_play_from_hand("Veteran Squadron Lead", aim="mine"))

    assert played.answer == (True, "Attached") and played.running
    assert (played.zone, played.attached_to, played.paid) == (ZoneType.BATTLEFIELD, played.host.id, (2, 1))
    assert played.lines == ["Human attached Veteran Squadron Lead to Coastal Raider."]


def test_a_weapon_attached_gives_its_host_an_ability():
    """Forward Torpedo Tube ({1T}) played on the person's Coastal Raider: it is
    attached, its cost is paid, one log line says so, and the host gains the
    Tube's ability."""
    played = _run(_play_from_hand("Forward Torpedo Tube", aim="mine"))

    assert played.answer == (True, "Attached") and played.running
    assert (played.zone, played.attached_to, played.paid) == (ZoneType.BATTLEFIELD, played.host.id, (1, 0))
    assert played.lines == ["Human attached Forward Torpedo Tube to Coastal Raider."]
    assert played.host_abilities == (0, 1)


def test_a_crew_with_no_vessel_named_is_refused_and_costs_nothing():
    played = _run(_play_from_hand("Veteran Squadron Lead"))

    assert played.answer == (False, "Choose a Vessel for Veteran Squadron Lead")
    assert (played.zone, played.paid, played.lines, played.running) == (ZoneType.HAND, (0, 0), [], True)


@pytest.mark.parametrize("name, aim, shortfall", [
    ("Coastal Raider", None, "Needs 2T, you have 1T"),
    ("Magnetic Mine", None, "Needs 1T 1S, you have 1T 0S"),
    ("Saturation Strike", None, "Needs 2T, you have 1T"),
    ("Battery Reroute", None, "Needs 1S, you have 0S"),
    ("Veteran Squadron Lead", "mine", "Needs 2T 1S, you have 1T 0S"),
])
def test_a_card_the_person_cannot_pay_for_is_refused_with_the_shortfall(name, aim, shortfall):
    played = _run(_play_from_hand(name, aim=aim, pools=(1, 0)))

    assert played.answer == (False, shortfall)
    assert (played.zone, played.paid, played.lines) == (ZoneType.HAND, (0, 0), [])


async def _play_another_seats_card():
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        theirs = _put(session.game, bot, "Coastal Raider")
        return await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_PLAY_CARD", player_id=human, card_id=theirs.id,
        )), theirs.id


def test_a_card_outside_your_hand_is_refused_without_its_name():
    answer, card_id = _run(_play_another_seats_card())

    # The other seat's hand is hidden, so the refusal names the id, not the card.
    assert answer == (False, f"{card_id}: not in your hand")


# ---------------------------------------------------------------------------
# Step 3: the client state carries real costs and what each card can do
# ---------------------------------------------------------------------------

def _play(human: str, card_id: str, host_id: Optional[str] = None) -> PlayerActionRequest:
    return PlayerActionRequest(action_type="DEPTHS_PLAY_CARD", player_id=human, card_id=card_id,
                               targets=[[host_id]] if host_id else [])


async def _what_the_client_reads():
    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        game = session.game
        raider = _put(game, human, "Coastal Raider")
        lead = _put(game, human, "Veteran Squadron Lead")
        mine = _put(game, human, "Magnetic Mine")
        strike = _put(game, human, "Crush-Depth Charges")
        reroute = _put(game, human, "Battery Reroute")
        crew = _put(game, human, "Air-Sea Coordinator")
        tube = _put(game, human, "Forward Torpedo Tube")
        host = _vessel(game, human, "Coastal Raider")
        player = game.state.players[human]
        player.tc, player.sc = 10, 10

        sent = session.get_client_state(human)
        bots_view = session.get_client_state(bot)
        played = [await session.handle_action(_play(human, card_id, host_id))
                  for card_id, host_id in ((reroute.id, None), (crew.id, host.id), (tube.id, host.id))]
        in_play = session.get_client_state(human)
        used = await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_ACTIVATE_ABILITY", player_id=human, source_id=reroute.id, ability_index=0,
        ))
        after = session.get_client_state(human)
        ids = SimpleNamespace(raider=raider.id, lead=lead.id, mine=mine.id, strike=strike.id,
                              reroute=reroute.id, crew=crew.id, tube=tube.id, host=host.id)
        return ids, sent, bots_view, played, in_play, used, after


def test_the_client_reads_real_costs_and_how_each_card_plays():
    ids, sent, bots_view, *_ = _run(_what_the_client_reads())
    hand = {card.id: card for card in sent.hand}

    assert hand[ids.raider].depths_cost == {"tc": 2, "sc": 0}
    assert hand[ids.lead].depths_cost == {"tc": 2, "sc": 1}
    cards = sent.mode_state["depths_cards"]
    assert {k: v for k, v in cards[ids.raider].items() if k != "band_costs"} == {
        "play": "deploy", "default_band": "SURFACE", "target": None}
    assert cards[ids.mine] == {"play": "mine", "default_band": "PERISCOPE", "target": None}
    assert cards[ids.lead]["play"] == "attach" and cards[ids.strike]["play"] == "cast"
    # Each permanent's cost too, the Flagships' nothing.
    assert {card.id: card.depths_cost for card in sent.battlefield}[ids.host] == {"tc": 2, "sc": 0}
    # The other seat's view holds no hand card of the person's.
    assert not set(bots_view.mode_state["depths_cards"]) & set(hand)
    assert not set(card.id for card in bots_view.hand) & set(hand)


def test_the_client_reads_abilities_attachments_and_charges():
    ids, _sent, _bots_view, played, in_play, used, after = _run(_what_the_client_reads())
    cards = in_play.mode_state["depths_cards"]

    assert [answer[0] for answer in played] == [True, True, True]

    assert [(a["index"], a["cost"], a["targets"], a["used"]) for a in cards[ids.reroute]["abilities"]] == [
        (0, {"tc": 2, "sc": 0}, 0, False),
        (1, {"tc": 0, "sc": 2}, 0, False),
    ]
    assert cards[ids.crew] == {"attached_to": ids.host}
    assert cards[ids.tube] == {"attached_to": ids.host, "charges": 3}
    # The Tube's ability is the host's to use: one target, 1 Torpedo.
    assert [(a["cost"], a["targets"]) for a in cards[ids.host]["abilities"]] == [({"tc": 1, "sc": 0}, 1)]

    assert used == (True, "Ability activated")
    assert [a["used"] for a in after.mode_state["depths_cards"][ids.reroute]["abilities"]] == [True, False]


async def _target_sent(monkeypatch):
    from src.cards.depths import DEPTHS_CARDS

    monkeypatch.setattr(DEPTHS_CARDS["Crush-Depth Charges"], "depths_target",
                        {"side": "opp", "flagship": False, "count": 1, "subtype": None}, raising=False)
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        strike = _put(session.game, human, "Crush-Depth Charges")
        return session.get_client_state(human).mode_state["depths_cards"][strike.id]["target"]


def test_a_card_with_a_target_sends_it(monkeypatch):
    # DEP-6 sets depths_target on each targeted Action; the server passes it on whole.
    assert _run(_target_sent(monkeypatch)) == {"side": "opp", "flagship": False, "count": 1, "subtype": None}


# ---------------------------------------------------------------------------
# DEP-9: the price of each band, how the game ended, and X
# ---------------------------------------------------------------------------

def test_a_hand_vessel_carries_its_price_at_each_band():
    ids, sent, *_ = _run(_what_the_client_reads())
    cards = sent.mode_state["depths_cards"]

    # Coastal Raider ({2T}) belongs at SURFACE; each band below costs 1 Sonar more.
    assert cards[ids.raider]["band_costs"] == {
        "SURFACE": {"tc": 2, "sc": 0}, "PERISCOPE": {"tc": 2, "sc": 1}, "MID": {"tc": 2, "sc": 2},
        "DEEP": {"tc": 2, "sc": 3}, "CRUSH": {"tc": 2, "sc": 4},
    }
    # A Mine costs its printed cost at any band, and a card that is not deployed has no band price.
    assert "band_costs" not in cards[ids.mine] and "band_costs" not in cards[ids.strike]


def _to_graveyard(state, obj) -> None:
    for zone in state.zones.values():
        if obj.id in zone.objects:
            zone.objects.remove(obj.id)
    state.zones[f"graveyard_{obj.owner}"].objects.append(obj.id)
    obj.zone = ZoneType.GRAVEYARD


async def _the_end(cause: str):
    """End the match the way ``cause`` names: three by the state the engine
    reads, the Concede by its route. Returns the person's ``depths_end``
    before and after, and the seats."""
    from src.server.routes.match import concede_match

    async with _running() as (session, human, bot, loop_task):
        assert await _prompt(session, human, loop_task)
        state = session.game.state
        before = session.get_client_state(human).mode_state.get("depths_end", "absent")
        if cause == "conceded":
            await concede_match(session.id, human)
        else:
            if cause == "flagship_sunk":
                flagship = depths.get_flagship(human, state)
                flagship.state.damage = flagship.characteristics.toughness
            elif cause == "fleet_wiped":
                for obj in list(depths.all_vessels(human, state)):
                    if "Flagship" not in obj.characteristics.subtypes:
                        _to_graveyard(state, obj)
            elif cause == "empty_deck":
                _vessel(session.game, human, "Coastal Raider")
                for oid in list(state.zones[f"library_{human}"].objects):
                    _to_graveyard(state, state.objects[oid])
            state.players[human].has_lost = True
            session.finish_match()
        after = session.get_client_state(human).mode_state.get("depths_end")
        return before, after, human, bot


@pytest.mark.parametrize("cause", ["flagship_sunk", "fleet_wiped", "empty_deck", "conceded"])
def test_the_end_names_the_winner_the_loser_and_the_cause(cause):
    before, after, human, bot = _run(_the_end(cause))

    assert before == "absent"
    assert after == {"winner": bot, "loser": human, "cause": cause}


async def _cast_with_x(monkeypatch):
    from src.server.modes.depths_mode import DepthsModeAdapter

    handed = []
    submit = DepthsModeAdapter.submit_human_action

    async def spy(self, session, request, action_dict, *args, **kwargs):
        handed.append(dict(action_dict))
        return await submit(self, session, request, action_dict, *args, **kwargs)

    monkeypatch.setattr(DepthsModeAdapter, "submit_human_action", spy)
    async with _running() as (session, human, _bot, loop_task):
        assert await _prompt(session, human, loop_task)
        plan = _put(session.game, human, "Contingency Plan")
        assert plan.characteristics.mana_cost == "{X(T/S)}"
        player = session.game.state.players[human]
        player.tc, player.sc = 5, 5
        await session.handle_action(PlayerActionRequest(
            action_type="DEPTHS_PLAY_CARD", player_id=human, card_id=plan.id, x_value=2,
        ))
        return handed, plan.id


def test_a_persons_x_reaches_the_turn_manager(monkeypatch):
    handed, plan_id = _run(_cast_with_x(monkeypatch))

    # DEP-8 passes the dict's "x" to cast_spell.
    assert handed == [{"action_type": "DEPTHS_CAST_SPELL", "card_id": plan_id, "targets": [], "x": 2}]
