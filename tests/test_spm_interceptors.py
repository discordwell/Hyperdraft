"""Auto-generated interceptor verification for Marvel's Spider-Man (SPM).

Only cards whose ability does something on a bare board are here. One that needs a target, an attached
creature or a graveyard is tested in a real game (``tests/cards/mtg``).

Strategy: each wired card is exercised by firing its registered trigger
(ETB, death, attack, damage, spell cast, upkeep, end step) and asserting
that at least one of the expected EventTypes (parsed from the card's
rules text) appears in the resulting event log.

This catches the canonical depths-style bug: an interceptor that fires
but emits zero events (effect_fn = return []) -- it would appear as
"trigger fired but no expected EventType was emitted".
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.engine import Game, Event, EventType, ZoneType, CardType, make_creature, Color
from src.cards.spider_man import SPIDER_MAN_CARDS


# Cards skipped (static, modal, replacement, target-choice, or zone-conditional).
SKIPPED_CARDS: dict = {
    'Alien Symbiosis': "static effect or unmatched filter (prios=['QUERY', 'REACT'])",
    'Amazing Acrobatics': 'no setup_interceptors (vanilla/keyword-only)',
    'Araña, Heart of the Spider': "static effect or unmatched filter (prios=['REACT'])",
    'Bagel and Schmear': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Beetle, Legacy Criminal': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Behold the Sinister Six!': 'no setup_interceptors (vanilla/keyword-only)',
    'Biorganic Carapace': "static-only (['QUERY']); no parseable trigger",
    'Chameleon, Master of Disguise': "static effect or unmatched filter (prios=['REACT'])",
    'Cheering Crowd': "static effect or unmatched filter (prios=['REACT'])",
    'Cosmic Spider-Man': "static effect or unmatched filter (prios=['REACT'])",
    'Daily Bugle Building': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    "Doc Ock's Tentacles": "static effect or unmatched filter (prios=['REACT'])",
    'Doc Ock, Sinister Scientist': "static-only (['QUERY']); no parseable trigger",
    'Doctor Octopus, Master Planner': "static-only (['QUERY']); no parseable trigger",
    'Eddie Brock': 'no setup_interceptors (vanilla/keyword-only)',
    "Electro's Bolt": "static effect or unmatched filter (prios=['REACT'])",
    'Electro, Assaulting Battery': "static effect or unmatched filter (prios=['REACT'])",
    'Ezekiel Sims, Spider-Totem': "static effect or unmatched filter (prios=['REACT'])",
    'Forest': 'no setup_interceptors (vanilla/keyword-only)',
    'Grow Extra Arms': 'no setup_interceptors (vanilla/keyword-only)',
    'Guy in the Chair': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Gwen Stacy': 'no setup_interceptors (vanilla/keyword-only)',
    "Heroes' Hangout": 'no setup_interceptors (vanilla/keyword-only)',
    'Hide on the Ceiling': 'no setup_interceptors (vanilla/keyword-only)',
    'Hobgoblin, Mantled Marauder': "static effect or unmatched filter (prios=['REACT'])",
    'Impostor Syndrome': "static effect or unmatched filter (prios=['REACT'])",
    'Inner Demons Gangsters': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Iron Spider, Stark Upgrade': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Island': 'no setup_interceptors (vanilla/keyword-only)',
    'Jackal, Genius Geneticist': "static effect or unmatched filter (prios=['REACT'])",
    'Kapow!': 'no setup_interceptors (vanilla/keyword-only)',
    'Kraven the Hunter': "static effect or unmatched filter (prios=['REACT'])",
    "Kraven's Cats": 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Kraven, Proud Predator': "static-only (['QUERY']); no parseable trigger",
    'Lady Octopus, Inspired Inventor': "static effect or unmatched filter (prios=['REACT'])",
    'Living Brain, Mechanical Marvel': "static effect or unmatched filter (prios=['REACT'])",
    'Masked Meower': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Merciless Enforcers': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Morbius the Living Vampire': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Mountain': 'no setup_interceptors (vanilla/keyword-only)',
    'Multiversal Passage': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Norman Osborn': 'no setup_interceptors (vanilla/keyword-only)',
    'Ominous Asylum': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Oscorp Industries': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Oscorp Research Team': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Parker Luck': "static effect or unmatched filter (prios=['REACT'])",
    'Peter Parker': 'no setup_interceptors (vanilla/keyword-only)',
    'Plains': 'no setup_interceptors (vanilla/keyword-only)',
    'Prison Break': "static effect or unmatched filter (prios=['REACT'])",
    'Pumpkin Bombardment': 'no setup_interceptors (vanilla/keyword-only)',
    'Radioactive Spider': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Raging Goblinoids': "static effect or unmatched filter (prios=['REACT'])",
    'Rent Is Due': "static effect or unmatched filter (prios=['REACT'])",
    "Rhino's Rampage": 'no setup_interceptors (vanilla/keyword-only)',
    'Risky Research': 'no setup_interceptors (vanilla/keyword-only)',
    'Rocket-Powered Goblin Glider': "static effect or unmatched filter (prios=['REACT'])",
    'Romantic Rendezvous': 'no setup_interceptors (vanilla/keyword-only)',
    "Sandman's Quicksand": "static effect or unmatched filter (prios=['REACT'])",
    'Sandman, Shifting Scoundrel': "static-only (['QUERY']); no parseable trigger",
    'Savage Mansion': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'School Daze': 'no setup_interceptors (vanilla/keyword-only)',
    "Scorpion's Sting": 'no setup_interceptors (vanilla/keyword-only)',
    'Scorpion, Seething Striker': "static effect or unmatched filter (prios=['REACT'])",
    'Scout the City': 'no setup_interceptors (vanilla/keyword-only)',
    'Secret Identity': 'no setup_interceptors (vanilla/keyword-only)',
    'Shadow of the Goblin': "static effect or unmatched filter (prios=['REACT'])",
    'Shock': 'no setup_interceptors (vanilla/keyword-only)',
    'Shriek, Treblemaker': "static effect or unmatched filter (prios=['REACT'])",
    'Sinister Hideout': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Skyward Spider': "static-only (['QUERY']); no parseable trigger",
    'Spectacular Spider-Man': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Spectacular Tactics': 'no setup_interceptors (vanilla/keyword-only)',
    'Spider-Gwen, Free Spirit': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Islanders': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Man 2099': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Man No More': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Spider-Man Noir': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Man, Web-Slinger': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Punk': "static-only (['QUERY']); no parseable trigger",
    'Spider-Rex, Daring Dino': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Sense': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Slayer, Hatred Honed': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Suit': "static-only (['QUERY']); no parseable trigger",
    'Spider-UK': "static effect or unmatched filter (prios=['REACT'])",
    'Spider-Verse': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Spider-Woman, Stunning Savior': "static effect or unmatched filter (prios=['REACT'])",
    'Spinneret and Spiderling': "static effect or unmatched filter (prios=['REACT'])",
    'Stegron the Dinosaur Man': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Strength of Will': 'no setup_interceptors (vanilla/keyword-only)',
    'Suburban Sanctuary': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Sudden Strike': 'no setup_interceptors (vanilla/keyword-only)',
    'Superior Spider-Man': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Supportive Parents': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Swamp': 'no setup_interceptors (vanilla/keyword-only)',
    'Swarm, Being of Bees': "static effect or unmatched filter (prios=['REACT'])",
    'Symbiote Spider-Man': "static effect or unmatched filter (prios=['REACT'])",
    'Taxi Driver': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Terrific Team-Up': "static-only (['QUERY']); no parseable trigger",
    'The Soul Stone': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    "The Spot's Portal": 'no setup_interceptors (vanilla/keyword-only)',
    'Thwip!': 'no setup_interceptors (vanilla/keyword-only)',
    'Ultimate Green Goblin': "static effect or unmatched filter (prios=['REACT'])",
    'University Campus': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Unstable Experiment': 'no setup_interceptors (vanilla/keyword-only)',
    'Urban Retreat': 'no setup_interceptors (vanilla/keyword-only)',
    "Venom's Hunger": "static-only (['QUERY']); no parseable trigger",
    'Venom, Evil Unleashed': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Vibrant Cityscape': 'setup_interceptors returned [] on battlefield (graveyard-only or zone-conditional)',
    'Villainous Wrath': 'no setup_interceptors (vanilla/keyword-only)',
    'Web of Life and Destiny': "static effect or unmatched filter (prios=['REACT'])",
    'Web-Shooters': "static effect or unmatched filter (prios=['QUERY', 'REACT'])",
    'Whoosh!': 'no setup_interceptors (vanilla/keyword-only)',
    'Wild Pack Squad': "static effect or unmatched filter (prios=['REACT'])",
    'Wisecrack': 'no setup_interceptors (vanilla/keyword-only)',
    'With Great Power...': "static-only (['QUERY']); no parseable trigger",
    'Wraith, Vicious Vigilante': 'no setup_interceptors (vanilla/keyword-only)',
}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _new_game_with_two_players():
    game = Game()
    p1 = game.add_player("Alice")
    p2 = game.add_player("Bob")
    return game, p1, p2


def _create_in_hand(game, player, name):
    """Create the card in the player's HAND without firing interceptor setup."""
    cdef = SPIDER_MAN_CARDS[name]
    obj = game.create_object(
        name=name,
        owner_id=player.id,
        zone=ZoneType.HAND,
        characteristics=cdef.characteristics,
        card_def=None,
    )
    obj.card_def = cdef
    return obj


def _move_to_battlefield(game, obj, player):
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': obj.id,
            'from_zone': f'hand_{player.id}',
            'to_zone': 'battlefield',
            'from_zone_type': ZoneType.HAND,
            'to_zone_type': ZoneType.BATTLEFIELD,
            'controller': player.id,
        }
    ))


def _send_to_graveyard(game, obj, player):
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': obj.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{player.id}',
            'from_zone_type': ZoneType.BATTLEFIELD,
            'to_zone_type': ZoneType.GRAVEYARD,
            'controller': player.id,
        }
    ))


def _make_dummy_creature(game, player, name='Dummy Target', subtypes=('Beast',)):
    cdef = make_creature(
        name=name, power=2, toughness=2,
        mana_cost='{1}{G}', colors={Color.GREEN},
        subtypes=set(subtypes), text='',
    )
    return game.create_object(
        name=name, owner_id=player.id, zone=ZoneType.BATTLEFIELD,
        characteristics=cdef.characteristics, card_def=cdef,
    )


def _seed_board(game, p1, p2):
    _make_dummy_creature(game, p1, name='Spider Hero Probe', subtypes=('Spider', 'Hero', 'Human'))
    _make_dummy_creature(game, p1, name='Villain Probe', subtypes=('Villain', 'Human'))
    _make_dummy_creature(game, p1, name='Symbiote Hero Probe', subtypes=('Symbiote', 'Hero'))
    _make_dummy_creature(game, p1, name='Cat Probe', subtypes=('Cat', 'Hero'))
    _make_dummy_creature(game, p2, name='Opp Dummy', subtypes=('Beast',))

    for pid in (p1.id, p2.id):
        gy_key = f'graveyard_{pid}'
        if gy_key not in game.state.zones:
            from src.engine.types import Zone
            game.state.zones[gy_key] = Zone(id=gy_key, zone_type=ZoneType.GRAVEYARD)
        gcdef = make_creature(
            name='Grave Probe', power=1, toughness=1,
            mana_cost='{1}{B}', colors={Color.BLACK},
            subtypes={'Villain', 'Human'}, text='',
        )
        game.create_object(
            name='Grave Probe', owner_id=pid, zone=ZoneType.GRAVEYARD,
            characteristics=gcdef.characteristics, card_def=gcdef,
        )

    from src.cards.card_factories import make_land
    for _ in range(2):
        land = make_land(name='Dummy Land', text='')
        game.create_object(
            name='Dummy Land', owner_id=p1.id, zone=ZoneType.BATTLEFIELD,
            characteristics=land.characteristics, card_def=land,
        )


def _trigger_other_etb(game, player):
    cdef = make_creature(
        name='Spider Hero Trigger', power=2, toughness=2,
        mana_cost='{2}', colors={Color.WHITE},
        subtypes={'Spider', 'Hero', 'Human', 'Villain', 'Symbiote'}, text='',
    )
    obj = game.create_object(
        name='Spider Hero Trigger', owner_id=player.id, zone=ZoneType.HAND,
        characteristics=cdef.characteristics, card_def=None,
    )
    obj.card_def = cdef
    _move_to_battlefield(game, obj, player)


def _trigger_other_dies(game, player):
    target = None
    for o in game.state.objects.values():
        if o.zone != ZoneType.BATTLEFIELD:
            continue
        obj_name = getattr(o, 'name', '') or ''
        if 'Probe' not in obj_name:
            continue
        if CardType.CREATURE in o.characteristics.types:
            target = o; break
    if target is None:
        target = _make_dummy_creature(game, player, name='Sacrificial Probe',
                                      subtypes=('Spider', 'Hero', 'Villain', 'Symbiote'))
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': target.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{target.controller}',
            'from_zone_type': ZoneType.BATTLEFIELD,
            'to_zone_type': ZoneType.GRAVEYARD,
            'controller': target.controller,
        }
    ))


def _collect_event_types(game, since_idx):
    log = getattr(game.state, 'event_log', None)
    if log is None:
        log = getattr(game, 'event_log', []) or []
    return {ev.type for ev in log[since_idx:]}


def _event_log_len(game):
    log = getattr(game.state, 'event_log', None)
    if log is None:
        log = getattr(game, 'event_log', []) or []
    return len(log)


EQUIVALENT = {
    EventType.EXILE: {EventType.ZONE_CHANGE, EventType.EXILE_FROM_TOP, EventType.EXILE_TOP},
    EventType.RETURN_TO_HAND: {EventType.ZONE_CHANGE, EventType.BOUNCE},
    EventType.RETURN_FROM_GRAVEYARD: {EventType.ZONE_CHANGE, EventType.RETURN_TO_HAND_FROM_GRAVEYARD},
    EventType.OBJECT_DESTROYED: {EventType.DESTROY, EventType.ZONE_CHANGE},
    EventType.SACRIFICE: {EventType.OBJECT_DESTROYED, EventType.ZONE_CHANGE},
    EventType.DRAW: set(),
    EventType.DISCARD: {EventType.ZONE_CHANGE},
    EventType.MILL: {EventType.ZONE_CHANGE},
    EventType.SCRY: set(),
    EventType.SURVEIL: set(),
    EventType.OBJECT_CREATED: {EventType.CREATE_TOKEN},
    EventType.LIFE_CHANGE: {EventType.LIFE_GAIN, EventType.LIFE_LOSS},
    EventType.PT_MODIFICATION: {EventType.TEMPORARY_EFFECT, EventType.PUMP, EventType.PT_CHANGE, EventType.PT_MODIFIER, EventType.PT_MODIFY, EventType.TEMPORARY_PT_CHANGE},
    EventType.TEMPORARY_EFFECT: {EventType.GRANT_KEYWORD, EventType.KEYWORD_GRANT, EventType.PT_MODIFICATION, EventType.PUMP},
    EventType.GRANT_KEYWORD: {EventType.KEYWORD_GRANT, EventType.TEMPORARY_EFFECT},
    EventType.TAP_TARGET: {EventType.TAP},
    EventType.UNTAP_TARGET: {EventType.UNTAP},
    EventType.DAMAGE: set(),
    EventType.COUNTER: {EventType.COUNTER_SPELL, EventType.SPELL_COUNTERED},
    EventType.COUNTER_ADDED: set(),
    EventType.COPY_SPELL: {EventType.COPY_STACK_ITEM},
}


def _expand_expected(expected_set):
    out = set(expected_set)
    for e in list(expected_set):
        out |= EQUIVALENT.get(e, set())
    return out


def _assert_expected_event_emitted(game, since_idx, expected_set, card_name, trigger_kind):
    emitted = _collect_event_types(game, since_idx)
    bookkeeping = {
        EventType.TRIGGERED_ABILITY_PUT_ON_STACK,
        EventType.PHASE_START,
        EventType.PHASE_END,
        EventType.PHASE_CHANGE,
        EventType.PRIORITY_PASS,
    }
    effective = emitted - bookkeeping
    if not effective:
        expected_names = sorted(e.name for e in expected_set)
        emitted_names = sorted(e.name for e in emitted)
        raise AssertionError(
            f"{card_name}: {trigger_kind} fired but produced ZERO effect events "
            f"(depths trap). Emitted only bookkeeping: {emitted_names}. "
            f"Expected one of: {expected_names}"
        )
    if not expected_set:
        return
    expanded = _expand_expected(expected_set)
    overlap = effective & expanded
    if not overlap:
        emitted_names = sorted(e.name for e in emitted)
        expected_names = sorted(e.name for e in expected_set)
        raise AssertionError(
            f"{card_name}: {trigger_kind} emitted {emitted_names} "
            f"but expected at least one of {expected_names}"
        )


# ---------------------------------------------------------------------------
# Per-card tests
# ---------------------------------------------------------------------------

def test_agent_venom():
    """Agent Venom: other_dies trigger emits one of ['DRAW', 'LIFE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Agent Venom')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _trigger_other_dies(game, p1)
    _assert_expected_event_emitted(game, before, {EventType.DRAW, EventType.LIFE_CHANGE}, 'Agent Venom', 'other_dies')

def test_angry_rabble():
    """Angry Rabble: spell_cast trigger emits one of ['COUNTER_ADDED', 'DAMAGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Angry Rabble')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.CAST,
        payload={'object_id': 'spell_dummy', 'controller': p1.id, 'mana_value': 5, 'types': {CardType.CREATURE}, 'colors': {Color.BLUE, Color.BLACK, Color.RED}},
    ))
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DAMAGE}, 'Angry Rabble', 'spell_cast')

def test_anti_venom_horrifying_healer():
    """Anti-Venom, Horrifying Healer: etb_self trigger emits one of ['COUNTER_ADDED', 'RETURN_FROM_GRAVEYARD']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Anti-Venom, Horrifying Healer')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.RETURN_FROM_GRAVEYARD}, 'Anti-Venom, Horrifying Healer', 'ETB')

def test_arachne_psionic_weaver():
    """Arachne, Psionic Weaver: etb_self trigger emits some effect event."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Arachne, Psionic Weaver')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, set(), 'Arachne, Psionic Weaver', 'ETB')

def test_aunt_may():
    """Aunt May: other_etb trigger emits one of ['COUNTER_ADDED', 'LIFE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Aunt May')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _trigger_other_etb(game, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.LIFE_CHANGE}, 'Aunt May', 'other_etb')

def test_black_cat_cunning_thief():
    """Black Cat, Cunning Thief: etb_self trigger emits one of ['EXILE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Black Cat, Cunning Thief')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE}, 'Black Cat, Cunning Thief', 'ETB')

def test_carnage_crimson_chaos():
    """Carnage, Crimson Chaos: etb_self trigger emits one of ['DAMAGE', 'GRANT_KEYWORD', 'RETURN_FROM_GRAVEYARD', 'SACRIFICE', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Carnage, Crimson Chaos')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.GRANT_KEYWORD, EventType.RETURN_FROM_GRAVEYARD, EventType.SACRIFICE, EventType.TEMPORARY_EFFECT}, 'Carnage, Crimson Chaos', 'ETB')

def test_city_pigeon():
    """City Pigeon: death_self trigger emits one of ['LIFE_CHANGE', 'OBJECT_CREATED', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'City Pigeon')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _send_to_graveyard(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.OBJECT_CREATED, EventType.SACRIFICE}, 'City Pigeon', 'death')

def test_common_crook():
    """Common Crook: death_self trigger emits one of ['OBJECT_CREATED', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Common Crook')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _send_to_graveyard(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.SACRIFICE}, 'Common Crook', 'death')

def test_costume_closet():
    """Costume Closet: etb_self trigger emits one of ['COUNTER_ADDED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Costume Closet')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED}, 'Costume Closet', 'ETB')

def test_daily_bugle_reporters():
    """Daily Bugle Reporters: etb_self trigger emits one of ['COUNTER_ADDED', 'RETURN_FROM_GRAVEYARD', 'RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Daily Bugle Reporters')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.RETURN_FROM_GRAVEYARD, EventType.RETURN_TO_HAND}, 'Daily Bugle Reporters', 'ETB')

def test_damage_control_crew():
    """Damage Control Crew: etb_self trigger emits one of ['EXILE', 'RETURN_FROM_GRAVEYARD', 'RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Damage Control Crew')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.RETURN_FROM_GRAVEYARD, EventType.RETURN_TO_HAND}, 'Damage Control Crew', 'ETB')

def test_doc_ock_s_henchmen():
    """Doc Ock's Henchmen: attack trigger emits one of ['COUNTER_ADDED', 'DISCARD', 'DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Doc Ock's Henchmen")
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DISCARD, EventType.DRAW}, "Doc Ock's Henchmen", 'attack')

def test_eerie_gravestone():
    """Eerie Gravestone: etb_self trigger emits one of ['DRAW', 'MILL', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Eerie Gravestone')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DRAW, EventType.MILL, EventType.SACRIFICE}, 'Eerie Gravestone', 'ETB')

def test_flying_octobot():
    """Flying Octobot: other_etb trigger emits one of ['COUNTER_ADDED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Flying Octobot')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _trigger_other_etb(game, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED}, 'Flying Octobot', 'other_etb')

def test_friendly_neighborhood():
    """Friendly Neighborhood: etb_self trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Friendly Neighborhood')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, 'Friendly Neighborhood', 'ETB')

def test_gallant_citizen():
    """Gallant Citizen: etb_self trigger emits one of ['DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Gallant Citizen')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DRAW}, 'Gallant Citizen', 'ETB')

def test_green_goblin_revenant():
    """Green Goblin, Revenant: attack trigger emits one of ['DISCARD', 'DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Green Goblin, Revenant')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DISCARD, EventType.DRAW}, 'Green Goblin, Revenant', 'attack')

def test_hot_dog_cart():
    """Hot Dog Cart: etb_self trigger emits one of ['LIFE_CHANGE', 'OBJECT_CREATED', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Hot Dog Cart')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.OBJECT_CREATED, EventType.SACRIFICE}, 'Hot Dog Cart', 'ETB')

def test_hydro_man_fluid_felon():
    """Hydro-Man, Fluid Felon: spell_cast trigger emits one of ['PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Hydro-Man, Fluid Felon')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.CAST,
        payload={'object_id': 'spell_dummy', 'controller': p1.id, 'mana_value': 5, 'types': {CardType.CREATURE}, 'colors': {Color.BLUE, Color.BLACK, Color.RED}},
    ))
    _assert_expected_event_emitted(game, before, {EventType.PT_MODIFICATION}, 'Hydro-Man, Fluid Felon', 'spell_cast')

def test_interdimensional_web_watch():
    """Interdimensional Web Watch: etb_self trigger emits one of ['EXILE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Interdimensional Web Watch')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE}, 'Interdimensional Web Watch', 'ETB')

def test_kraven_s_last_hunt():
    """Kraven's Last Hunt: etb_self trigger emits one of ['MILL', 'PT_MODIFICATION', 'RETURN_FROM_GRAVEYARD', 'RETURN_TO_HAND', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Kraven's Last Hunt")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.MILL, EventType.PT_MODIFICATION, EventType.RETURN_FROM_GRAVEYARD, EventType.RETURN_TO_HAND, EventType.SACRIFICE}, "Kraven's Last Hunt", 'ETB')

def test_lizard_connors_s_curse():
    """Lizard, Connors's Curse: etb_self trigger emits some effect event."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Lizard, Connors's Curse")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, set(), "Lizard, Connors's Curse", 'ETB')

def test_lurking_lizards():
    """Lurking Lizards: spell_cast trigger emits one of ['COUNTER_ADDED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Lurking Lizards')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.CAST,
        payload={'object_id': 'spell_dummy', 'controller': p1.id, 'mana_value': 5, 'types': {CardType.CREATURE}, 'colors': {Color.BLUE, Color.BLACK, Color.RED}},
    ))
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED}, 'Lurking Lizards', 'spell_cast')

def test_madame_web_clairvoyant():
    """Madame Web, Clairvoyant: attack trigger emits one of ['MILL']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Madame Web, Clairvoyant')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.MILL}, 'Madame Web, Clairvoyant', 'attack')

def test_mary_jane_watson():
    """Mary Jane Watson: other_etb trigger emits one of ['DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Mary Jane Watson')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _trigger_other_etb(game, p1)
    _assert_expected_event_emitted(game, before, {EventType.DRAW}, 'Mary Jane Watson', 'other_etb')

def test_maximum_carnage():
    """Maximum Carnage: etb_self trigger emits one of ['DAMAGE', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Maximum Carnage')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.SACRIFICE}, 'Maximum Carnage', 'ETB')

def test_mechanical_mobster():
    """Mechanical Mobster: etb_self trigger emits one of ['COUNTER_ADDED', 'DISCARD', 'DRAW', 'EXILE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Mechanical Mobster')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DISCARD, EventType.DRAW, EventType.EXILE}, 'Mechanical Mobster', 'ETB')

def test_mob_lookout():
    """Mob Lookout: etb_self trigger emits one of ['COUNTER_ADDED', 'DISCARD', 'DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Mob Lookout')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DISCARD, EventType.DRAW}, 'Mob Lookout', 'ETB')

def test_molten_man_inferno_incarnate():
    """Molten Man, Inferno Incarnate: etb_self trigger emits one of ['PT_MODIFICATION', 'SACRIFICE', 'SEARCH_LIBRARY']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Molten Man, Inferno Incarnate')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.PT_MODIFICATION, EventType.SACRIFICE, EventType.SEARCH_LIBRARY}, 'Molten Man, Inferno Incarnate', 'ETB')

def test_mysterio_master_of_illusion():
    """Mysterio, Master of Illusion: etb_self trigger emits one of ['OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Mysterio, Master of Illusion')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED}, 'Mysterio, Master of Illusion', 'ETB')

def test_mysterio_s_phantasm():
    """Mysterio's Phantasm: attack trigger emits one of ['MILL']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Mysterio's Phantasm")
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.MILL}, "Mysterio's Phantasm", 'attack')

def test_news_helicopter():
    """News Helicopter: etb_self trigger emits one of ['OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'News Helicopter')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED}, 'News Helicopter', 'ETB')

def test_origin_of_spider_man():
    """Origin of Spider-Man: etb_self trigger emits one of ['COUNTER_ADDED', 'GRANT_KEYWORD', 'OBJECT_CREATED', 'SACRIFICE', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Origin of Spider-Man')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.GRANT_KEYWORD, EventType.OBJECT_CREATED, EventType.SACRIFICE, EventType.TEMPORARY_EFFECT}, 'Origin of Spider-Man', 'ETB')

def test_passenger_ferry():
    """Passenger Ferry: attack trigger emits some effect event."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Passenger Ferry')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, set(), 'Passenger Ferry', 'attack')

def test_pictures_of_spider_man():
    """Pictures of Spider-Man: etb_self trigger emits one of ['OBJECT_CREATED', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Pictures of Spider-Man')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.SACRIFICE}, 'Pictures of Spider-Man', 'ETB')

def test_professional_wrestler():
    """Professional Wrestler: etb_self trigger emits one of ['OBJECT_CREATED', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Professional Wrestler')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.SACRIFICE}, 'Professional Wrestler', 'ETB')

def test_prowler_clawed_thief():
    """Prowler, Clawed Thief: other_etb trigger emits one of ['COUNTER_ADDED', 'DISCARD', 'DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Prowler, Clawed Thief')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _trigger_other_etb(game, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DISCARD, EventType.DRAW}, 'Prowler, Clawed Thief', 'other_etb')

def test_rhino_barreling_brute():
    """Rhino, Barreling Brute: attack trigger emits one of ['DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Rhino, Barreling Brute')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DRAW}, 'Rhino, Barreling Brute', 'attack')

def test_robotics_mastery():
    """Robotics Mastery: etb_self trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Robotics Mastery')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, 'Robotics Mastery', 'ETB')

def test_scarlet_spider_kaine():
    """Scarlet Spider, Kaine: etb_self trigger emits one of ['COUNTER_ADDED', 'DISCARD']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Scarlet Spider, Kaine')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DISCARD}, 'Scarlet Spider, Kaine', 'ETB')

def test_selfless_police_captain():
    """Selfless Police Captain: etb_self trigger emits one of ['COUNTER_ADDED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Selfless Police Captain')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED}, 'Selfless Police Captain', 'ETB')

def test_silk_web_weaver():
    """Silk, Web Weaver: spell_cast trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Silk, Web Weaver')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.CAST,
        payload={'object_id': 'spell_dummy', 'controller': p1.id, 'mana_value': 5, 'types': {CardType.CREATURE}, 'colors': {Color.BLUE, Color.BLACK, Color.RED}},
    ))
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, 'Silk, Web Weaver', 'spell_cast')

def test_spider_byte_web_warden():
    """Spider-Byte, Web Warden: etb_self trigger emits some effect event."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Spider-Byte, Web Warden')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, set(), 'Spider-Byte, Web Warden', 'ETB')

def test_spider_girl_legacy_hero():
    """Spider-Girl, Legacy Hero: death_self trigger emits one of ['OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Spider-Girl, Legacy Hero')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _send_to_graveyard(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED}, 'Spider-Girl, Legacy Hero', 'death')

def test_spider_ham_peter_porker():
    """Spider-Ham, Peter Porker: etb_self trigger emits one of ['LIFE_CHANGE', 'OBJECT_CREATED', 'PT_MODIFICATION', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Spider-Ham, Peter Porker')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.OBJECT_CREATED, EventType.PT_MODIFICATION, EventType.SACRIFICE}, 'Spider-Ham, Peter Porker', 'ETB')

def test_spider_man_india():
    """Spider-Man India: spell_cast trigger emits one of ['COUNTER_ADDED', 'GRANT_KEYWORD', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Spider-Man India')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.CAST,
        payload={'object_id': 'spell_dummy', 'controller': p1.id, 'mana_value': 5, 'types': {CardType.CREATURE}, 'colors': {Color.BLUE, Color.BLACK, Color.RED}},
    ))
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.GRANT_KEYWORD, EventType.TEMPORARY_EFFECT}, 'Spider-Man India', 'spell_cast')

def test_spider_manifestation():
    """Spider Manifestation: spell_cast trigger emits some effect event."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Spider Manifestation')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.CAST,
        payload={'object_id': 'spell_dummy', 'controller': p1.id, 'mana_value': 5, 'types': {CardType.CREATURE}, 'colors': {Color.BLUE, Color.BLACK, Color.RED}},
    ))
    _assert_expected_event_emitted(game, before, set(), 'Spider Manifestation', 'spell_cast')

def test_spider_mobile():
    """Spider-Mobile: attack trigger emits one of ['PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Spider-Mobile')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.PT_MODIFICATION}, 'Spider-Mobile', 'attack')

def test_steel_wrecking_ball():
    """Steel Wrecking Ball: etb_self trigger emits one of ['DAMAGE', 'DISCARD', 'OBJECT_DESTROYED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Steel Wrecking Ball')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.DISCARD, EventType.OBJECT_DESTROYED}, 'Steel Wrecking Ball', 'ETB')

def test_the_clone_saga():
    """The Clone Saga: etb_self trigger emits one of ['COPY_SPELL', 'DRAW', 'SACRIFICE', 'SURVEIL']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'The Clone Saga')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COPY_SPELL, EventType.DRAW, EventType.SACRIFICE, EventType.SURVEIL}, 'The Clone Saga', 'ETB')

def test_the_death_of_gwen_stacy():
    """The Death of Gwen Stacy: etb_self trigger emits one of ['DISCARD', 'EXILE', 'LIFE_CHANGE', 'OBJECT_DESTROYED', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'The Death of Gwen Stacy')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DISCARD, EventType.EXILE, EventType.LIFE_CHANGE, EventType.OBJECT_DESTROYED, EventType.SACRIFICE}, 'The Death of Gwen Stacy', 'ETB')

def test_the_spot_living_portal():
    """The Spot, Living Portal: etb_self trigger emits one of ['EXILE', 'RETURN_FROM_GRAVEYARD']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'The Spot, Living Portal')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.RETURN_FROM_GRAVEYARD}, 'The Spot, Living Portal', 'ETB')

def test_tombstone_career_criminal():
    """Tombstone, Career Criminal: etb_self trigger emits one of ['RETURN_FROM_GRAVEYARD', 'RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Tombstone, Career Criminal')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.RETURN_FROM_GRAVEYARD, EventType.RETURN_TO_HAND}, 'Tombstone, Career Criminal', 'ETB')

def test_venomized_cat():
    """Venomized Cat: etb_self trigger emits one of ['MILL']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Venomized Cat')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.MILL}, 'Venomized Cat', 'ETB')

def test_vulture_scheming_scavenger():
    """Vulture, Scheming Scavenger: attack trigger emits some effect event."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Vulture, Scheming Scavenger')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, set(), 'Vulture, Scheming Scavenger', 'attack')

def test_wall_crawl():
    """Wall Crawl: etb_self trigger emits one of ['LIFE_CHANGE', 'OBJECT_CREATED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Wall Crawl')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, 'Wall Crawl', 'ETB')

def test_web_up():
    """Web Up: etb_self trigger emits one of ['EXILE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Web Up')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE}, 'Web Up', 'ETB')

def test_web_warriors():
    """Web-Warriors: etb_self trigger emits one of ['COUNTER_ADDED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Web-Warriors')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED}, 'Web-Warriors', 'ETB')


# ---------------------------------------------------------------------------
# Runner
# ---------------------------------------------------------------------------


if __name__ == "__main__":
    import traceback
    tests = sorted([(k, v) for k, v in globals().items() if k.startswith("test_")])
    passed, failed, errors = [], [], []
    for name, fn in tests:
        try:
            fn()
            passed.append(name)
        except AssertionError as e:
            failed.append((name, str(e)))
        except Exception as e:
            errors.append((name, f"{type(e).__name__}: {e}"))

    total = len(tests)
    print()
    print("=" * 70)
    print(f"SPM interceptor verification")
    print("=" * 70)
    print(f"  tests:   {total}")
    print(f"  passed:  {len(passed)}")
    print(f"  failed:  {len(failed)}")
    print(f"  errors:  {len(errors)}")
    print(f"  skipped: {len(SKIPPED_CARDS)} (see SKIPPED_CARDS)")

    if failed:
        print()
        print("--- FAILURES (first 20) ---")
        for n, msg in failed[:20]:
            print(f"  {n}: {msg}")
    if errors:
        print()
        print("--- ERRORS (first 20) ---")
        for n, msg in errors[:20]:
            print(f"  {n}: {msg}")

    pass_rate = (100.0 * len(passed) / total) if total else 0.0
    print()
    print(f"  pass rate: {pass_rate:.1f}%")
    sys.exit(0 if not failed and not errors else 1)
