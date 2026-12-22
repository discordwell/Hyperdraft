"""A keyword printed in a card's rules text counts.

Real-set cards carry their keywords only in ``text`` ("Flying\\nWhen Aang
enters, ..."). ``has_ability`` reads them there through
``queries.printed_keywords``, so printed flying, trample, menace and the rest
of the engine's static keywords work.

Regression tests (each failed while has_ability read only keyword abilities
and grants): a ground Hired Claw could block a flying Aang, the Last
Airbender; a real-set trampler and a real-set menace creature behaved as if
they had neither (MTG-2's cases, with real cards).
"""
import copy

import pytest

from src.engine import AttackDeclaration, BlockDeclaration, Game
from src.engine.queries import has_ability
from src.engine.types import CardDefinition, CardType, Characteristics, EventType, ZoneType


def _card(name):
    from src.cards import ALL_CARDS
    from src.cards.set_registry import get_cards_in_set, get_sets_for_card
    if name in ALL_CARDS:
        return ALL_CARDS[name]
    (set_code,) = get_sets_for_card(name)
    return get_cards_in_set(set_code)[name]


def _game():
    game = Game()
    attacker_player, defender = game.add_player("Attacker"), game.add_player("Defender")
    game.turn_manager.turn_state.active_player_id = attacker_player.id
    return game, attacker_player, defender


def _put(game, owner_id, card_def):
    obj = game.create_object(
        name=card_def.name, owner_id=owner_id, zone=ZoneType.BATTLEFIELD,
        characteristics=copy.deepcopy(card_def.characteristics), card_def=card_def,
    )
    obj.entered_zone_at = -1  # not summoning sick
    return obj


def _vanilla(game, owner_id, power, toughness):
    obj = game.create_object(
        name="Vanilla", owner_id=owner_id, zone=ZoneType.BATTLEFIELD,
        characteristics=Characteristics(types={CardType.CREATURE}, power=power, toughness=toughness),
    )
    obj.entered_zone_at = -1
    return obj


async def _fight(game, attacker_player, defender, attacker, blockers):
    """The test_mtg_combat_rules fight: ``attacker`` attacks, each of ``blockers`` blocks it."""
    game.set_attack_handler(lambda pid, legal: [AttackDeclaration(attacker.id, defender.id)])
    game.set_block_handler(
        lambda pid, attacks, legal: [BlockDeclaration(b.id, attacker.id) for b in blockers]
    )
    return await game.combat_manager.run_combat()


def _damage_to(events, target_id):
    return sum(
        e.payload['amount'] for e in events
        if e.type == EventType.DAMAGE and e.payload['target'] == target_id
    )


# --- Combat with real cards --------------------------------------------------

def test_hired_claw_cannot_block_aang_the_last_airbender():
    game, a, d = _game()
    aang = _put(game, a.id, _card("Aang, the Last Airbender"))
    claw = _put(game, d.id, _card("Hired Claw"))

    accepted, refused = game.combat_manager.check_blocks(d.id, [BlockDeclaration(claw.id, aang.id)])

    assert accepted == []
    assert [reason for _, reason in refused] == [
        "Aang, the Last Airbender has flying: only a creature with flying or reach can block it"
    ]


async def test_a_real_set_trampler_blocked_by_a_1_1_deals_its_power_minus_1_to_the_player():
    game, a, d = _game()
    colossadactyl = _put(game, a.id, _card("Colossadactyl"))  # 4/5, "Reach, trample"
    chump = _vanilla(game, d.id, 1, 1)

    events = await _fight(game, a, d, colossadactyl, [chump])

    assert _damage_to(events, chump.id) == 1
    assert _damage_to(events, d.id) == 3


async def test_a_lone_blocker_of_a_real_set_menace_creature_is_refused():
    game, a, d = _game()
    raider = _put(game, a.id, _card("Ravine Raider"))  # 1/1, "Menace (...)"
    blocker = _vanilla(game, d.id, 2, 2)

    accepted, refused = game.combat_manager.check_blocks(d.id, [BlockDeclaration(blocker.id, raider.id)])

    assert accepted == []
    assert [reason for _, reason in refused] == [
        "Ravine Raider has menace: block it with two or more creatures"
    ]
    events = await _fight(game, a, d, raider, [blocker])
    assert _damage_to(events, d.id) == 1


# --- The parse ---------------------------------------------------------------

def test_aang_has_flying_and_temporal_champion_has_vigilance_and_flying():
    game, a, _ = _game()
    aang = _put(game, a.id, _card("Aang, the Last Airbender"))
    champion = _put(game, a.id, _card("Temporal Champion"))  # "Vigilance, flying. Whenever ..."

    assert has_ability(aang, 'flying', game.state)
    assert not has_ability(aang, 'lifelink', game.state)  # granted only on casting a Lesson
    assert has_ability(champion, 'vigilance', game.state)
    assert has_ability(champion, 'flying', game.state)


def test_a_face_down_flying_card_has_no_flying():
    from src.engine.face_down import make_face_down_object
    game, a, _ = _game()
    face_down = make_face_down_object(game.state, controller=a.id, card_def=_card("Aang, the Last Airbender"))

    assert not has_ability(face_down, 'flying', game.state)


def _with_text(game, owner_id, text):
    card_def = CardDefinition(
        name="Text Card", mana_cost="{1}", text=text,
        characteristics=Characteristics(types={CardType.CREATURE}, power=1, toughness=1),
    )
    return _put(game, owner_id, card_def)


@pytest.mark.parametrize("text", [
    "Equipped creature has flying.\nEquip {2}",
    "When this creature enters, create a 1/1 white Bird creature token with flying.",
])
def test_a_line_that_mentions_flying_gives_no_flying(text):
    game, a, _ = _game()

    assert not has_ability(_with_text(game, a.id, text), 'flying', game.state)


@pytest.mark.parametrize("keyword,printed", [
    ('flying', "Flying"), ('reach', "Reach"), ('trample', "Trample"), ('menace', "Menace"),
    ('deathtouch', "Deathtouch"), ('lifelink', "Lifelink"), ('vigilance', "Vigilance"),
    ('haste', "Haste"), ('defender', "Defender"), ('first_strike', "First strike"),
    ('double_strike', "Double strike"), ('hexproof', "Hexproof"), ('shroud', "Shroud"),
    ('indestructible', "Indestructible"), ('flash', "Flash"),
])
def test_each_table_keyword_is_answered_from_text(keyword, printed):
    game, a, _ = _game()
    obj = _with_text(game, a.id, f"{printed} (reminder text, flying)\nWhen this enters, draw a card.")

    assert has_ability(obj, keyword, game.state)
    assert has_ability(obj, keyword.replace('_', ' '), game.state)
    others = {'flying', 'reach', 'trample', 'menace', 'deathtouch', 'lifelink', 'vigilance', 'haste',
              'defender', 'first_strike', 'double_strike', 'hexproof', 'shroud', 'indestructible',
              'flash'} - {keyword}
    assert not any(has_ability(obj, other, game.state) for other in others)


# --- Keywords inside a sentence, and abilities taken away -------------------

def test_a_keyword_listed_in_a_sentence_gives_none():
    """Sephiroth, Avatar of the Calamity: "Flying. Limit Break 10 — Sephiroth has
    haste, double strike, and indestructible as long as you have 10 or less life."
    At 20 life it has flying only."""
    game, a, _ = _game()
    sephiroth = _put(game, a.id, _card("Sephiroth, Avatar of the Calamity"))

    assert has_ability(sephiroth, 'flying', game.state)
    assert not has_ability(sephiroth, 'double_strike', game.state)
    assert not has_ability(sephiroth, 'indestructible', game.state)
    assert not has_ability(_with_text(game, a.id, "Demons you control have menace, lifelink, and haste."),
                           'lifelink', game.state)


def test_a_keyword_line_may_list_keywords_outside_the_table():
    game, a, _ = _game()
    kylox_line = _with_text(game, a.id, "Menace, ward {2}, haste")

    assert has_ability(kylox_line, 'menace', game.state)
    assert has_ability(kylox_line, 'haste', game.state)


def _abilities_query(game, source, affects, handler):
    from src.engine.types import Interceptor, InterceptorPriority, new_id
    interceptor = Interceptor(
        id=new_id(), source=source.id, controller=source.controller,
        priority=InterceptorPriority.QUERY,
        filter=lambda e, s: e.type == EventType.QUERY_ABILITIES and e.payload.get('object_id') == affects.id,
        handler=handler, duration='while_on_battlefield',
    )
    game.register_interceptor(interceptor, source)


def test_a_creature_that_loses_all_abilities_loses_its_printed_flying():
    from src.engine.types import InterceptorAction, InterceptorResult

    def lose_all(event, state):
        new_event = event.copy()
        new_event.payload['granted'] = []
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=new_event)

    game, a, d = _game()
    aang = _put(game, a.id, _card("Aang, the Last Airbender"))
    aura = _vanilla(game, d.id, 0, 1)
    _abilities_query(game, aura, aang, lose_all)

    assert not has_ability(aang, 'flying', game.state)


def test_a_granted_keyword_keeps_the_printed_one():
    from src.cards.interceptor_helpers import make_keyword_grant
    game, a, _ = _game()
    aang = _put(game, a.id, _card("Aang, the Last Airbender"))
    lord = _vanilla(game, a.id, 1, 1)
    game.register_interceptor(make_keyword_grant(lord, ['vigilance'], lambda t, s: t.id == aang.id), lord)

    assert has_ability(aang, 'flying', game.state)
    assert has_ability(aang, 'vigilance', game.state)
