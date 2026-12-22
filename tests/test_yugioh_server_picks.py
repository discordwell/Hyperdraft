"""What the Yu-Gi-Oh! server sends the client so a person can pick: ``mode_state["ygo_cards"]``,
and the request table every move goes through.

Each test plays a real match up to the person's first decision
(``tests/test_yugioh_server_path.py``'s ``_persons_turn``), puts cards where it needs them and
reads ``session.get_client_state``, the state a browser is sent.
"""
from __future__ import annotations

from types import SimpleNamespace

from src.cards.yugioh.decks import YGO_DECKS
from src.cards.yugioh.ygo_optimized import LAVA_GOLEM, SANGAN, TRIBE_INFECTING_VIRUS
from src.cards.yugioh.ygo_starter import (
    LUSTER_DRAGON, MIRROR_FORCE, MONSTER_REBORN, MYSTICAL_SPACE_TYPHOON,
)
from src.engine.game import make_ygo_spell
from src.engine.types import CardType, ZoneType
from src.engine.yugioh_turn import ygo_targets
from src.server import session as session_module
from src.server.models import PlayerActionRequest
from src.server.modes import ygo as ygo_mode
from tests.test_yugioh_battle import _place
from tests.test_yugioh_server_path import _persons_turn, _run, _set_card


def _targeted_cards():
    """Every card of the served decks that declares ``YgoTarget``s, once each."""
    cards = {}
    for deck in YGO_DECKS.values():
        for card in deck.main:
            if ygo_targets(card):
                cards.setdefault(card.name, card)
    return sorted(cards.values(), key=lambda card: card.name)


def _board(g, human, bot):
    """A board with a legal target for each kind of declaration the served cards make, on both
    seats: face-up and face-down monsters, set Spells and Traps, monsters in both Graveyards, and a
    face-up Dragon of the person's, which Stamping Destruction needs before it may target."""
    return [
        _place(g, human, SANGAN, ZoneType.MONSTER_ZONE),  # face-up, DARK, 1000 ATK
        _place(g, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_down_def"),
        _place(g, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE),  # face-up Dragon, 1900 ATK
        _set_card(g, human, MIRROR_FORCE),
        _place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE),  # face-up Attack Position, 1900 ATK
        _place(g, bot, LUSTER_DRAGON, ZoneType.MONSTER_ZONE, position="face_up_def"),
        _place(g, bot, SANGAN, ZoneType.MONSTER_ZONE, position="face_down_def"),
        _set_card(g, bot, MYSTICAL_SPACE_TYPHOON),
        _place(g, human, LUSTER_DRAGON, ZoneType.GRAVEYARD),
        _place(g, bot, SANGAN, ZoneType.GRAVEYARD),
    ]


def _shown_ids(state, viewer):
    """The ids of every card the client state shows ``viewer``."""
    ids = {card.id for card in state.hand}
    for zones in (state.monster_zones, state.spell_trap_zones):
        ids |= {card.id for slots in zones.values() for card in slots if card}
    ids |= {card.id for card in state.field_spells.values() if card}
    for piles in (state.graveyard, state.banished):
        ids |= {card.id for pile in piles.values() for card in pile}
    return ids


def test_each_targeted_card_in_a_served_deck_is_sent_with_its_targets():
    cards = _targeted_cards()

    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            board = _board(g, human, bot)
            held = [_place(g, human, card_def, ZoneType.HAND) for card_def in cards]
            state = session.get_client_state(human)
            sent = state.mode_state["ygo_cards"]
            rows = []
            for card in held:
                legal = [[o.id for o in board if t.legal(g.state, human, o)] for t in ygo_targets(card.card_def)]
                every = [[o for o in g.state.objects.values() if o.id != card.id and t.legal(g.state, human, o)]
                         for t in ygo_targets(card.card_def)]
                rows.append((card.name, [(t.what, t.count) for t in ygo_targets(card.card_def)], legal,
                             [{o.id for o in objs} for objs in every], sent.get(card.id)))
            return rows, _shown_ids(state, human)

    rows, shown = _run(run())
    assert len(rows) >= 12
    for name, declared, legal, every, entry in rows:
        assert entry is not None and "targets" in entry, name
        assert [(t["what"], t["count"]) for t in entry["targets"]] == declared, name
        for declaration, placed, accepted in zip(entry["targets"], legal, every):
            assert placed, f"the board holds no legal target for {name}"
            assert set(placed) <= set(declaration["ids"]), name  # each legal target on the board is sent
            assert set(declaration["ids"]) <= accepted & shown, name  # only legal ids the board shows
            assert len(declaration["ids"]) == len(set(declaration["ids"])), name


def test_monster_reborn_lists_the_graveyard_monsters_and_lava_golem_the_opponents():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            mine = _place(g, human, LUSTER_DRAGON, ZoneType.GRAVEYARD)
            theirs = _place(g, bot, SANGAN, ZoneType.GRAVEYARD)
            reborn = _place(g, human, MONSTER_REBORN, ZoneType.HAND)
            golem = _place(g, human, LAVA_GOLEM, ZoneType.HAND)
            # By zone, then position: the person's Graveyard first.
            dead = [o for pid in (human, bot) for o in g.state.zones[f"graveyard_{pid}"].objects
                    if CardType.YGO_MONSTER in g.state.objects[o].characteristics.types]
            opposing = [o for o in g.state.zones[f"monster_zone_{bot}"].objects if o]
            sent = session.get_client_state(human).mode_state["ygo_cards"]
            return sent[reborn.id], sent[golem.id], mine.id, theirs.id, dead, opposing

    reborn, golem, mine, theirs, dead, opposing = _run(run())
    assert reborn == {"targets": [{"what": MONSTER_REBORN.target_requirements[0].what, "count": 1,
                                   "ids": dead}]}
    assert dead.index(mine) < dead.index(theirs)
    assert golem == {"targets": [{"what": LAVA_GOLEM.target_requirements[0].what, "count": 2, "ids": opposing}]}
    assert opposing


def test_a_monster_in_the_hand_is_sent_with_its_tribute_count():
    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            from src.cards.yugioh.ygo_classic import BLUE_EYES_WHITE_DRAGON
            from src.cards.yugioh.ygo_optimized import ZABORG_THE_THUNDER_MONARCH
            g = session.game
            cards = {name: _place(g, human, card_def, ZoneType.HAND) for name, card_def in
                     (("luster", LUSTER_DRAGON), ("zaborg", ZABORG_THE_THUNDER_MONARCH),
                      ("blue_eyes", BLUE_EYES_WHITE_DRAGON))}
            sent = session.get_client_state(human).mode_state["ygo_cards"]
            return {name: sent[card.id] for name, card in cards.items()}

    assert _run(run()) == {"luster": {"tributes": 0}, "zaborg": {"tributes": 1}, "blue_eyes": {"tributes": 2}}


def _stub_options(state, player_id, card):
    """Two picks: the opponent's face-down monster; or the player's own face-up one and it."""
    opposing = [o for o in state.objects.values() if o.zone == ZoneType.MONSTER_ZONE
                and o.controller != player_id and o.state.face_down]
    own = [o for o in state.objects.values() if o.zone == ZoneType.MONSTER_ZONE
           and o.controller == player_id and not o.state.face_down]
    return [[opposing[0].id], [own[0].id, opposing[0].id]]


def test_a_card_with_an_activation_rule_is_sent_with_its_options_and_their_names():
    """YGO-14's ``ygo_activation``, read by name: a test card stands in for Enemy Controller."""
    stub = make_ygo_spell("Test Controller", ygo_spell_type="Quick-Play")
    stub.ygo_activation = SimpleNamespace(options=_stub_options, refusal=lambda *args: None)

    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            mine = _place(g, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            for oid in [o for o in g.state.zones[f"monster_zone_{bot}"].objects if o]:
                g.turn_manager._send_to_graveyard(oid, g.state.objects[oid].owner)
            theirs = _place(g, bot, SANGAN, ZoneType.MONSTER_ZONE, position="face_down_def")
            card = _place(g, human, stub, ZoneType.HAND)
            return session.get_client_state(human).mode_state["ygo_cards"][card.id], mine.id, theirs.id

    entry, mine, theirs = _run(run())
    assert entry == {"options": [[{"id": theirs, "name": "Set card"}],
                                 [{"id": mine, "name": "Luster Dragon"}, {"id": theirs, "name": "Set card"}]]}


def test_a_face_up_monster_whose_effect_can_be_used_says_so():
    async def run():
        async with _persons_turn() as (session, human, bot, _loop):
            g = session.game
            virus = _place(g, human, TRIBE_INFECTING_VIRUS, ZoneType.MONSTER_ZONE)
            luster = _place(g, human, LUSTER_DRAGON, ZoneType.MONSTER_ZONE)
            mine = session.get_client_state(human).mode_state["ygo_cards"]
            theirs = session.get_client_state(bot).mode_state["ygo_cards"]
            return mine, theirs, virus.id, luster.id, list(g.state.zones[f"hand_{human}"].objects)

    mine, theirs, virus, luster, hand = _run(run())
    assert mine[virus]["effect"] is True
    assert "effect" not in mine[luster]
    assert set(mine) >= {virus, luster, *hand}
    assert not set(theirs) & set(mine), "the opponent's view holds the person's cards"


def test_every_request_type_the_session_routes_is_a_move_of_this_game():
    assert set(ygo_mode._MOVES) | ygo_mode._NOTHING_TO_RESPOND == session_module._YGO_ACTION_TYPES
    assert not set(ygo_mode._MOVES) & ygo_mode._NOTHING_TO_RESPOND


def test_no_request_type_is_refused_as_not_part_of_this_game():
    """A guard: each type reaches the engine (or the chain's answer), whatever it says. The two
    that move the turn on go last."""
    last = ["YGO_END_PHASE", "YGO_END_TURN"]
    types = sorted(session_module._YGO_ACTION_TYPES - set(last)) + last

    async def run():
        async with _persons_turn() as (session, human, _bot, _loop):
            return [(action_type, await session.handle_action(
                PlayerActionRequest(player_id=human, action_type=action_type))) for action_type in types]

    answers = _run(run())
    assert len(answers) == 12
    assert [(t, a) for t, a in answers if a[1] == "That move is not part of this game."] == []
