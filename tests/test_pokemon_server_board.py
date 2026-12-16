"""What the Pokémon server sends a board and how it answers it, through a served match.

- ``mode_state.actions``: at the person's own decision, every legal move (``legal_pokemon_actions``) and each
  move the board draws that is refused now, with the engine's reason as ``disabled_reason``; each attack with the
  damage it does after Weakness; each with the ``request`` that sends it. Nobody else gets any.
- ``mode_state.choice_cards``: the cards of the person's own open choice (a Nest Ball's deck options), as faces.
- A move sent while the person owes their own choice answers "Choose first: <prompt>" (it was "No pending
  action expected") and changes nothing.
- The Energy a retreat discards goes in the request's second target group.
- A Stadium's use, sent as ``PKM_USE_ABILITY`` on the Stadium in play, uses it.
- Artazon's state sends its text once (its ``ability_text`` repeated it).
"""

from __future__ import annotations

import json

from src.cards.pokemon.sv_starter import (
    ARTAZON,
    CHARMANDER,
    FIRE_ENERGY,
    LAPRAS,
    NEST_BALL,
    PIDGEY,
    PROFESSOR_RESEARCH,
    RARE_CANDY,
    SQUIRTLE,
    WATER_ENERGY,
)
from src.engine.pokemon_legal_actions import legal_pokemon_actions
from src.engine.types import ZoneType
from tests.test_pokemon_log import _on_table, _scripted_bot, _until


def _mode(t, viewer="person"):
    """The ``mode_state`` sent to ``viewer``: the person by default, None for a spectator."""
    mode = t.session.get_client_state(t.human if viewer == "person" else viewer).mode_state
    assert {"actions", "choice_cards"} <= set(mode), f"the state sends no offers: mode_state {mode!r}"
    return mode


def _key(payload) -> str:
    return json.dumps(payload, sort_keys=True)


def _snapshot(t) -> str:
    """What a refused move must leave as it was: every zone, and each object's counters, Energy and statuses."""
    state = t.state
    zones = {key: list(zone.objects) for key, zone in state.zones.items()}
    objects = {oid: (o.zone.name, o.state.damage_counters, list(o.state.attached_energy),
                     sorted(o.state.status_conditions)) for oid, o in state.objects.items()}
    players = {pid: (p.energy_attached_this_turn, p.supporter_played_this_turn, p.retreated_this_turn)
               for pid, p in state.players.items()}
    return json.dumps([zones, objects, players], sort_keys=True, default=str)


def _position(t):
    """The person: Lapras Active with 1 Water (Icy Wind payable, Splash Arch not), Squirtle benched; in hand a
    Squirtle, Professor's Research (a Supporter was played this turn: refused), a Fire Energy. The bot: Charmander
    Active (weak to Water)."""
    t.clear(t.human, "hand", "active_spot", "bench")
    t.put(t.human, LAPRAS, ZoneType.ACTIVE_SPOT, water=1)
    t.put(t.human, SQUIRTLE, ZoneType.BENCH)
    for card in (SQUIRTLE, PROFESSOR_RESEARCH, FIRE_ENERGY):
        t.put(t.human, card, ZoneType.HAND)
    t.state.players[t.human].supporter_played_this_turn = True
    t.clear(t.bot, "active_spot")
    return t.put(t.bot, CHARMANDER, ZoneType.ACTIVE_SPOT)


def test_the_offers_are_the_legal_moves_and_the_refused_ones_with_the_engines_reason():
    async def test(t):
        _position(t)
        offers = _mode(t)["actions"]
        legal = legal_pokemon_actions(t.game, t.human)
        enabled = [o for o in offers if o["disabled_reason"] is None]
        assert sorted(_key(o["payload"]) for o in enabled) == sorted(_key(a["payload"]) for a in legal)
        assert offers[-1]["type"] == "PKM_END_TURN"
        disabled = [o for o in offers if o["disabled_reason"] is not None]
        assert {o["type"] for o in disabled} >= {"PKM_PLAY_SUPPORTER", "PKM_ATTACK"}, offers
        for offer in disabled:
            before = _snapshot(t)
            answer = await t.move(**offer["request"])
            assert answer == (False, offer["disabled_reason"]), offer
            assert _snapshot(t) == before, offer

    _on_table(test)


def test_each_attack_does_the_damage_its_offer_shows(monkeypatch):
    _scripted_bot(monkeypatch)  # the bot's turn after it does nothing

    async def test(t):
        charmander = _position(t)
        attack = next(o for o in _mode(t)["actions"] if o["type"] == "PKM_ATTACK" and o["disabled_reason"] is None)
        assert attack["damage"] == 60  # Icy Wind's 30, twice for Charmander's Weakness to Water
        assert await t.move(**attack["request"]) == (True, "")
        assert charmander.state.damage_counters * 10 == attack["damage"]

    _on_table(test)


def test_the_other_seat_and_a_spectator_get_no_offers_and_no_choice_cards():
    async def test(t):
        _position(t)
        assert _mode(t)["actions"]
        assert _mode(t, t.bot) == {"actions": [], "choice_cards": {}}
        assert _mode(t, None) == {"actions": [], "choice_cards": {}}

    _on_table(test)


def _open_nest_ball(t):
    t.clear(t.human, "hand", "library")
    ball = t.put(t.human, NEST_BALL, ZoneType.HAND)
    t.put(t.human, PIDGEY, ZoneType.LIBRARY)
    t.put(t.human, LAPRAS, ZoneType.LIBRARY)
    return ball


def test_a_nest_balls_options_are_sent_as_cards_to_the_searching_seat_only():
    async def test(t):
        ball = _open_nest_ball(t)
        assert await t.move("PKM_PLAY_CARD", card_id=ball.id) == (True, "")
        assert await _until(t.waits_on_choice)
        state = t.session.get_client_state(t.human)
        options = [o["id"] for o in state.pending_choice.options]
        cards = _mode(t)["choice_cards"]
        assert sorted(cards) == sorted(options)
        assert sorted(card.name for card in cards.values()) == ["Lapras", "Pidgey"]
        assert state.mode_state["actions"] == []
        assert _mode(t, t.bot)["choice_cards"] == {}

    _on_table(test)


def test_a_move_sent_during_the_persons_own_choice_answers_choose_first_and_changes_nothing():
    async def test(t):
        ball = _open_nest_ball(t)
        assert await t.move("PKM_PLAY_CARD", card_id=ball.id) == (True, "")
        assert await _until(t.waits_on_choice)
        choice = t.state.pending_choice
        before = _snapshot(t)
        assert await t.move("PKM_END_TURN") == (False, f"Choose first: {choice.prompt}")
        assert t.state.pending_choice is choice and _snapshot(t) == before

    _on_table(test)


def test_the_energy_a_retreat_discards_goes_in_the_second_target_group():
    async def test(t):
        t.clear(t.human, "active_spot", "bench")
        charmander = t.put(t.human, CHARMANDER, ZoneType.ACTIVE_SPOT)
        squirtle = t.put(t.human, SQUIRTLE, ZoneType.BENCH)
        for energy in (FIRE_ENERGY, WATER_ENERGY):
            card = t.put(t.human, energy, ZoneType.BATTLEFIELD)
            charmander.state.attached_energy.append(card.id)
        fire, water = charmander.state.attached_energy
        retreats = [o for o in _mode(t)["actions"] if o["type"] == "PKM_RETREAT"]
        assert [o["request"]["targets"] for o in retreats] == [[[squirtle.id], [fire]], [[squirtle.id], [water]]]
        assert [[e["name"] for e in o["discard"]] for o in retreats] == [["Fire Energy"], ["Water Energy"]]
        assert await t.move("PKM_RETREAT", targets=[[squirtle.id], [water]]) == (True, "")
        assert charmander.state.attached_energy == [fire]

    _on_table(test)


def test_a_stadiums_use_sent_on_the_stadium_uses_it():
    async def test(t):
        artazon = t.put(t.human, ARTAZON, ZoneType.STADIUM_ZONE)
        assert t.state.zones["stadium_zone"].objects == [artazon.id]
        t.clear(t.human, "library")
        t.put(t.human, PIDGEY, ZoneType.LIBRARY)
        stadium = next(o for o in _mode(t)["actions"] if o["type"] == "PKM_USE_STADIUM")
        assert stadium["request"] == {"action_type": "PKM_USE_ABILITY", "card_id": None,
                                      "source_id": artazon.id, "targets": []}
        assert await t.move("PKM_USE_ABILITY", source_id=artazon.id) == (True, "")
        assert t.state.players[t.human].stadium_used_this_turn

    _on_table(test)


def test_artazons_state_sends_its_text_once():
    async def test(t):
        artazon = t.put(t.human, ARTAZON, ZoneType.STADIUM_ZONE)
        assert t.state.zones["stadium_zone"].objects == [artazon.id]
        card = t.session.get_client_state(t.human).stadium_card
        assert (card.name, card.ability_name, card.ability_text) == ("Artazon", "Artazon", None)
        assert card.text == ARTAZON.text

    _on_table(test)


def test_a_state_whose_zone_holds_an_object_sends_no_offers_and_does_not_raise():
    """The recorder's zone edges hold a Benched Pokémon as an object, which the serializer reads
    (``zone_entry``) and the cards do not (Rare Candy's condition raised TypeError)."""
    from tests.server.snapshot_recorder import _pokemon_zone_edges

    async def test(t):
        t.put(t.human, RARE_CANDY, ZoneType.HAND)
        with _pokemon_zone_edges(t.session, t.human, t.bot):
            assert _mode(t)["actions"] == []

    _on_table(test)


def test_what_the_board_is_sent_is_ordered_by_name_and_zone_never_by_id():
    """An object's id is random per game (``new_id``): the offers order two cards of one name as their zone does,
    and a card's types are sorted (the session lists a set, whose order moves with PYTHONHASHSEED)."""
    async def test(t):
        _position(t)
        t.put(t.human, FIRE_ENERGY, ZoneType.HAND)
        fires = [oid for oid in t.zone(t.human, "hand") if t.state.objects[oid].name == "Fire Energy"]
        offered = [o["payload"]["energy_id"] for o in _mode(t)["actions"] if o["type"] == "PKM_ATTACH_ENERGY"]
        assert list(dict.fromkeys(offered)) == fires
        for card in t.session.get_client_state(t.human).hand:
            assert card.types == sorted(card.types) and card.subtypes == sorted(card.subtypes)

    _on_table(test)
