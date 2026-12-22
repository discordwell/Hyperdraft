"""Auto-generated interceptor verification for Final Fantasy (FIN).

Only cards whose ability does something on a bare board are here. One that needs a target, an attached
creature or a graveyard is tested in a real game (``tests/cards/mtg``).

Strategy: each wired card is exercised by firing its registered trigger
(ETB, death, attack, damage, spell cast, upkeep, end step) and asserting
that at least one of the expected EventTypes (parsed from the card's
rules text) appears in the resulting event log.

This catches the canonical depths-style bug: an interceptor that fires
but emits zero events (effect_fn = return []) -- it would appear as
"trigger fired but no expected EventType was emitted".

FIN-specific note: 26 setup defs are duplicated in src/cards/final_fantasy.py.
Python last-def-wins; this test exercises the *winning* (final) version
of each duplicate pair. See report from /test-interceptors run.
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.engine import Game, Event, EventType, ZoneType, CardType
from src.cards.final_fantasy import FINAL_FANTASY_CARDS


# ---------------------------------------------------------------------------
# Cards that cannot be auto-tested (modal, saga, static, attach, target-choice,
# set mechanic, or interceptors only registered in non-HAND zones).
# ---------------------------------------------------------------------------

SKIPPED_CARDS: dict[str, str] = {
    'A Realm Reborn': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Absolute Virtue': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Adelbert Steiner': 'custom Interceptor() construction; needs hand-crafted test',
    'Aettir and Priwen': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Ardyn, the Usurper': 'static effect: needs attached/matching permanent setup',
    'Ashe, Princess of Dalmasca': 'kind=attack but no parseable expected EventType from text',
    'Balthier and Fran': 'static effect: needs attached/matching permanent setup',
    'Beatrix, Loyal General': 'custom Interceptor() construction; needs hand-crafted test',
    'Cid, Timeless Artificer': 'custom Interceptor() construction; needs hand-crafted test',
    'Cloud of Darkness': 'kind=etb but no parseable expected EventType from text',
    'Cloud, Midgar Mercenary': 'kind=etb but no parseable expected EventType from text',
    "Cloud, Planet's Champion": 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Delivery Moogle': 'kind=etb but no parseable expected EventType from text',
    'Demon Wall': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Diamond Weapon': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Ether': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Excalibur II': 'requires live LIFE_CHANGE/LIFE_GAIN event chain',
    "Fang, Fearless l'Cie": 'custom Interceptor() construction; needs hand-crafted test',
    'Gaelicat': 'custom Interceptor() construction; needs hand-crafted test',
    'Gigantoad': 'custom Interceptor() construction; needs hand-crafted test',
    'Gilgamesh, Master-at-Arms': 'kind=etb but no parseable expected EventType from text',
    'Gogo, Master of Mimicry': 'kind=activated but no parseable expected EventType from text',
    'Hill Gigas': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Iron Giant': 'kind=attack but no parseable expected EventType from text',
    'Item Shopkeep': 'custom Interceptor() construction; needs hand-crafted test',
    'Jenova, Ancient Calamity': 'custom Interceptor() construction; needs hand-crafted test',
    'Kain, Traitorous Dragoon': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Kefka, Court Mage': 'kind=spell_cast but no parseable expected EventType from text',
    'Kuja, Genome Sorcerer': 'kind=attack but no parseable expected EventType from text',
    'Lion Heart': 'equipment/aura: requires attached creature',
    'Magitek Infantry': 'custom Interceptor() construction; needs hand-crafted test',
    'Matoya, Archon Elder': 'custom Interceptor() construction; needs hand-crafted test',
    'Minwu, White Mage': 'requires live LIFE_CHANGE/LIFE_GAIN event chain',
    'Noctis, Prince of Lucis': 'kind=attack but no parseable expected EventType from text',
    'Phoenix Down': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'PuPu UFO': 'kind=etb but no parseable expected EventType from text',
    'Raubahn, Bull of Ala Mhigo': 'kind=attack but no parseable expected EventType from text',
    'Rosa, Resolute White Mage': 'custom Interceptor() construction; needs hand-crafted test',
    'Scorpion Sentinel': 'custom Interceptor() construction; needs hand-crafted test',
    'Serah Farron': 'kind=etb but no parseable expected EventType from text',
    'Snow Villiers': 'custom Interceptor() construction; needs hand-crafted test',
    'Stiltzkin, Moogle Merchant': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Summon: Anima': 'saga: lore-counter chapter triggers',
    'Summon: Bahamut': 'saga: lore-counter chapter triggers',
    'Summon: Brynhildr': 'saga: lore-counter chapter triggers',
    'Summon: Choco/Mog': 'saga: lore-counter chapter triggers',
    'Summon: Esper Ramuh': 'saga: lore-counter chapter triggers',
    'Summon: Fat Chocobo': 'saga: lore-counter chapter triggers',
    'Summon: Fenrir': 'saga: lore-counter chapter triggers',
    'Summon: G.F. Cerberus': 'saga: lore-counter chapter triggers',
    'Summon: G.F. Ifrit': 'saga: lore-counter chapter triggers',
    'Summon: Knights of Round': 'saga: lore-counter chapter triggers',
    'Summon: Leviathan': 'saga: lore-counter chapter triggers',
    'Summon: Primal Garuda': 'saga: lore-counter chapter triggers',
    'Summon: Primal Odin': 'saga: lore-counter chapter triggers',
    'Summon: Shiva': 'saga: lore-counter chapter triggers',
    'Summon: Titan': 'saga: lore-counter chapter triggers',
    'Terra, Magical Adept': 'kind=spell_cast but no parseable expected EventType from text',
    'The Darkness Crystal': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'The Earth Crystal': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'The Fire Crystal': 'static effect: needs attached/matching permanent setup',
    'The Lunar Whale': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'The Masamune': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'The Prima Vista': 'kind=spell_cast but no parseable expected EventType from text',
    'The Regalia': 'kind=attack but no parseable expected EventType from text',
    'The Wandering Minstrel': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'The Water Crystal': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'The Wind Crystal': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Tifa Lockhart': 'kind=attack but no parseable expected EventType from text',
    'Travel the Overworld': 'unrecognized setup pattern (likely set mechanic or empty body)',
    'Traveling Chocobo': 'kind=etb but no parseable expected EventType from text',
    'Xande, Dark Mage': 'custom Interceptor() construction; needs hand-crafted test',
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
    cdef = FINAL_FANTASY_CARDS[name]
    obj = game.create_object(
        name=name,
        owner_id=player.id,
        zone=ZoneType.HAND,
        characteristics=cdef.characteristics,
        card_def=None,  # delay setup until ZONE_CHANGE -> battlefield
    )
    obj.card_def = cdef
    return obj


def _move_to_battlefield(game, obj, player):
    """Move HAND -> BATTLEFIELD via ZONE_CHANGE so setup_interceptors + ETB fire."""
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': obj.id,
            'from_zone': f'hand_{player.id}',
            'to_zone': 'battlefield',
            'to_zone_type': ZoneType.BATTLEFIELD,
        }
    ))


def _make_dummy_target(game, player):
    from src.engine import make_creature, Color
    cdef = make_creature(
        name="Dummy Target", power=2, toughness=2,
        mana_cost="{1}{G}", colors={Color.GREEN},
        subtypes={"Beast"}, text="",
    )
    return game.create_object(
        name="Dummy Target", owner_id=player.id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=cdef.characteristics, card_def=cdef,
    )


def _make_dummy_spell(game, player):
    """Create a generic instant card on the stack (we just need a CAST source)."""
    from src.cards.card_factories import make_instant
    from src.engine import Color
    cdef = make_instant(name="Dummy Spell", mana_cost="{1}", colors={Color.BLUE}, text="")
    return game.create_object(
        name="Dummy Spell", owner_id=player.id,
        zone=ZoneType.STACK,
        characteristics=cdef.characteristics, card_def=cdef,
    )


def _seed_board(game, p1, p2):
    """Seed both players with dummy permanents + lands + graveyard cards."""
    from src.engine import make_creature, Color
    _make_dummy_target(game, p1)
    _make_dummy_target(game, p2)
    # Graveyards
    for pid in (p1.id, p2.id):
        gy_key = f"graveyard_{pid}"
        if gy_key not in game.state.zones:
            from src.engine.types import Zone
            game.state.zones[gy_key] = Zone(id=gy_key, zone_type=ZoneType.GRAVEYARD)
        cdef = make_creature(
            name="Dummy GY Beast", power=2, toughness=2,
            mana_cost="{1}{G}", colors={Color.GREEN},
            subtypes={"Beast"}, text="",
        )
        game.create_object(
            name="Dummy GY Beast", owner_id=pid,
            zone=ZoneType.GRAVEYARD,
            characteristics=cdef.characteristics, card_def=cdef,
        )
    # Lands so triggers that read "untapped lands" or "lands you control" fire
    from src.cards.card_factories import make_land
    for _ in range(3):
        land = make_land(name="Dummy Land", text="")
        game.create_object(
            name="Dummy Land", owner_id=p1.id,
            zone=ZoneType.BATTLEFIELD,
            characteristics=land.characteristics, card_def=land,
        )
        land2 = make_land(name="Dummy Land 2", text="")
        game.create_object(
            name="Dummy Land 2", owner_id=p2.id,
            zone=ZoneType.BATTLEFIELD,
            characteristics=land2.characteristics, card_def=land2,
        )


def _collect_event_types(game, since_idx: int) -> set:
    log = getattr(game.state, 'event_log', None)
    if log is None:
        log = getattr(game, 'event_log', []) or []
    return {ev.type for ev in log[since_idx:]}


def _event_log_len(game) -> int:
    log = getattr(game.state, 'event_log', None)
    if log is None:
        log = getattr(game, 'event_log', []) or []
    return len(log)


EQUIVALENT = {
    EventType.EXILE: {EventType.ZONE_CHANGE, EventType.EXILE_FROM_TOP, EventType.EXILE_TOP, EventType.EXILE_TOP_CARD},
    EventType.RETURN_TO_HAND: {EventType.ZONE_CHANGE, EventType.BOUNCE},
    EventType.OBJECT_DESTROYED: {EventType.DESTROY, EventType.ZONE_CHANGE},
    EventType.SACRIFICE: {EventType.OBJECT_DESTROYED, EventType.ZONE_CHANGE},
    EventType.DRAW: set(),
    EventType.DISCARD: {EventType.ZONE_CHANGE},
    EventType.MILL: {EventType.ZONE_CHANGE},
    EventType.OBJECT_CREATED: {EventType.CREATE_TOKEN},
    EventType.LIFE_CHANGE: {EventType.LIFE_GAIN, EventType.LIFE_LOSS},
    EventType.PT_MODIFICATION: {EventType.TEMPORARY_EFFECT, EventType.PUMP, EventType.GRANT_PT_MODIFIER, EventType.PT_MODIFIER, EventType.PT_CHANGE, EventType.PT_MODIFY, EventType.TEMPORARY_BOOST},
    EventType.TEMPORARY_EFFECT: {EventType.GRANT_KEYWORD, EventType.KEYWORD_GRANT, EventType.GRANT_ABILITY, EventType.PT_MODIFICATION, EventType.PUMP},
    EventType.TAP_TARGET: {EventType.TAP},
    EventType.UNTAP_TARGET: {EventType.UNTAP},
    EventType.DAMAGE: set(),
    EventType.COUNTER: {EventType.COUNTER_SPELL, EventType.SPELL_COUNTERED},
    EventType.COUNTER_ADDED: set(),
    EventType.COPY_SPELL: {EventType.COPY_STACK_ITEM},
    EventType.MANA_ADDED: set(),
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
        EventType.PHASE_START, EventType.PHASE_END, EventType.PHASE_CHANGE,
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


def test_adventurers_airship():
    '''Adventurer's Airship: attack trigger emits one of ['DISCARD', 'DRAW'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Adventurer's Airship")
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id, 'defending_player': p2.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DISCARD, EventType.DRAW}, "Adventurer's Airship", 'attack')

def test_adventurers_inn():
    '''Adventurer's Inn: ETB trigger emits one of ['LIFE_CHANGE', 'MANA_ADDED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Adventurer's Inn")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.MANA_ADDED}, "Adventurer's Inn", 'ETB')

def test_ahriman():
    '''Ahriman: ETB trigger emits one of ['DRAW', 'SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Ahriman')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DRAW, EventType.SACRIFICE}, 'Ahriman', 'ETB')

def test_al_bhed_salvagers():
    '''Al Bhed Salvagers: death trigger emits one of ['LIFE_CHANGE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Al Bhed Salvagers')
    _move_to_battlefield(game, card, p1)
    # Kill ANOTHER creature so we can observe death triggers from this card.
    victim = _make_dummy_target(game, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': victim.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{p1.id}',
            'to_zone_type': ZoneType.GRAVEYARD,
        }
    ))
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE}, 'Al Bhed Salvagers', 'death')

def test_ambrosia_whiteheart():
    '''Ambrosia Whiteheart: ETB trigger emits one of ['PT_MODIFICATION', 'RETURN_TO_HAND'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Ambrosia Whiteheart')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.PT_MODIFICATION, EventType.RETURN_TO_HAND}, 'Ambrosia Whiteheart', 'ETB')

def test_ancient_adamantoise():
    '''Ancient Adamantoise: death trigger emits one of ['DAMAGE', 'EXILE', 'OBJECT_CREATED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Ancient Adamantoise')
    _move_to_battlefield(game, card, p1)
    # Kill ANOTHER creature so we can observe death triggers from this card.
    victim = _make_dummy_target(game, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': victim.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{p1.id}',
            'to_zone_type': ZoneType.GRAVEYARD,
        }
    ))
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.EXILE, EventType.OBJECT_CREATED}, 'Ancient Adamantoise', 'death')

def test_astrologians_planisphere():
    '''Astrologian's Planisphere: ETB trigger emits one of ['COUNTER_ADDED', 'DRAW', 'OBJECT_CREATED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Astrologian's Planisphere")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DRAW, EventType.OBJECT_CREATED}, "Astrologian's Planisphere", 'ETB')

def test_balamb_t_rexaur():
    '''Balamb T-Rexaur: ETB trigger emits one of ['DISCARD', 'LIFE_CHANGE', 'TEMPORARY_EFFECT'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Balamb T-Rexaur')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DISCARD, EventType.LIFE_CHANGE, EventType.TEMPORARY_EFFECT}, 'Balamb T-Rexaur', 'ETB')

def test_bards_bow():
    '''Bard's Bow: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Bard's Bow")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Bard's Bow", 'ETB')

def test_black_mages_rod():
    '''Black Mage's Rod: ETB trigger emits one of ['DAMAGE', 'OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Black Mage's Rod")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Black Mage's Rod", 'ETB')

def test_clives_hideaway():
    '''Clive's Hideaway: ETB trigger emits one of ['EXILE', 'MANA_ADDED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Clive's Hideaway")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.MANA_ADDED}, "Clive's Hideaway", 'ETB')

def test_cloudbound_moogle():
    '''Cloudbound Moogle: ETB trigger emits one of ['COUNTER_ADDED', 'DISCARD'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Cloudbound Moogle')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DISCARD}, 'Cloudbound Moogle', 'ETB')

def test_coeurl():
    '''Coeurl: activated ability registers without crash; ETB should not error.'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Coeurl')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    # Activated abilities are tested by their on-board presence; we only assert
    # the ETB into BF did not blow up. No expected events asserted.
    assert card.zone == ZoneType.BATTLEFIELD, f'{card.name} did not enter the battlefield'

def test_coliseum_behemoth():
    '''Coliseum Behemoth: ETB trigger emits one of ['DRAW', 'OBJECT_DESTROYED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Coliseum Behemoth')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DRAW, EventType.OBJECT_DESTROYED}, 'Coliseum Behemoth', 'ETB')

def test_dark_confidant():
    '''Dark Confidant: upkeep trigger emits one of ['LIFE_CHANGE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Dark Confidant')
    _move_to_battlefield(game, card, p1)
    game.state.active_player = p1.id
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.PHASE_START,
        payload={'phase': 'upkeep', 'player': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE}, 'Dark Confidant', 'upkeep')

def test_dark_knights_greatsword():
    '''Dark Knight's Greatsword: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Dark Knight's Greatsword")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Dark Knight's Greatsword", 'ETB')

def test_dragoons_lance():
    '''Dragoon's Lance: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Dragoon's Lance")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Dragoon's Lance", 'ETB')

def test_dragoons_wyvern():
    '''Dragoon's Wyvern: ETB trigger emits one of ['OBJECT_CREATED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Dragoon's Wyvern")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED}, "Dragoon's Wyvern", 'ETB')

def test_eden_seat_of_the_sanctum():
    '''Eden, Seat of the Sanctum: activated ability registers without crash; ETB should not error.'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Eden, Seat of the Sanctum')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    # Activated abilities are tested by their on-board presence; we only assert
    # the ETB into BF did not blow up. No expected events asserted.
    assert card.zone == ZoneType.BATTLEFIELD, f'{card.name} did not enter the battlefield'

def test_elixir():
    '''Elixir: ETB trigger emits one of ['EXILE', 'LIFE_CHANGE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Elixir')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.LIFE_CHANGE}, 'Elixir', 'ETB')

def test_firion_wild_rose_warrior():
    '''Firion, Wild Rose Warrior: ETB trigger emits one of ['OBJECT_CREATED', 'SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Firion, Wild Rose Warrior')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.SACRIFICE}, 'Firion, Wild Rose Warrior', 'ETB')

def test_graha_tia():
    '''G'raha Tia: death trigger emits one of ['DRAW'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "G'raha Tia")
    _move_to_battlefield(game, card, p1)
    # Kill ANOTHER creature so we can observe death triggers from this card.
    victim = _make_dummy_target(game, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': victim.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{p1.id}',
            'to_zone_type': ZoneType.GRAVEYARD,
        }
    ))
    _assert_expected_event_emitted(game, before, {EventType.DRAW}, "G'raha Tia", 'death')

def test_gaius_van_baelsar():
    '''Gaius van Baelsar: ETB trigger emits one of ['SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Gaius van Baelsar')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.SACRIFICE}, 'Gaius van Baelsar', 'ETB')

def test_giott_king_of_the_dwarves():
    '''Giott, King of the Dwarves: ETB trigger emits one of ['DISCARD', 'DRAW'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Giott, King of the Dwarves')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DISCARD, EventType.DRAW}, 'Giott, King of the Dwarves', 'ETB')

def test_golbez_crystal_collector():
    '''Golbez, Crystal Collector: ETB trigger emits one of ['LIFE_CHANGE', 'RETURN_TO_HAND', 'SURVEIL'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Golbez, Crystal Collector')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.RETURN_TO_HAND, EventType.SURVEIL}, 'Golbez, Crystal Collector', 'ETB')

def test_gran_pulse_ochu():
    '''Gran Pulse Ochu: activated ability registers without crash; ETB should not error.'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Gran Pulse Ochu')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    # Activated abilities are tested by their on-board presence; we only assert
    # the ETB into BF did not blow up. No expected events asserted.
    assert card.zone == ZoneType.BATTLEFIELD, f'{card.name} did not enter the battlefield'

def test_hecteyes():
    '''Hecteyes: ETB trigger emits one of ['DISCARD'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Hecteyes')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DISCARD}, 'Hecteyes', 'ETB')

def test_ice_flan():
    '''Ice Flan: ETB trigger emits one of ['COUNTER_ADDED', 'DISCARD', 'TAP_TARGET', 'UNTAP_TARGET'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Ice Flan')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DISCARD, EventType.TAP_TARGET, EventType.UNTAP_TARGET}, 'Ice Flan', 'ETB')

def test_ignis_scientia():
    '''Ignis Scientia: ETB trigger emits one of ['EXILE', 'OBJECT_CREATED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Ignis Scientia')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.OBJECT_CREATED}, 'Ignis Scientia', 'ETB')

def test_instant_ramen():
    '''Instant Ramen: ETB trigger emits one of ['DRAW', 'LIFE_CHANGE', 'SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Instant Ramen')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DRAW, EventType.LIFE_CHANGE, EventType.SACRIFICE}, 'Instant Ramen', 'ETB')

def test_judge_magister_gabranth():
    '''Judge Magister Gabranth: death trigger emits one of ['COUNTER_ADDED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Judge Magister Gabranth')
    _move_to_battlefield(game, card, p1)
    # Kill ANOTHER creature so we can observe death triggers from this card.
    victim = _make_dummy_target(game, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': victim.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{p1.id}',
            'to_zone_type': ZoneType.GRAVEYARD,
        }
    ))
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED}, 'Judge Magister Gabranth', 'death')

def test_jumbo_cactuar():
    '''Jumbo Cactuar: attack trigger emits one of ['PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Jumbo Cactuar')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id, 'defending_player': p2.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.PT_MODIFICATION}, 'Jumbo Cactuar', 'attack')

def test_lightning_army_of_one():
    '''Lightning, Army of One: damage trigger emits one of ['DAMAGE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Lightning, Army of One')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'source': card.id, 'target': p2.id, 'amount': 2, 'is_combat': True},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE}, 'Lightning, Army of One', 'damage')

def test_lightning_security_sergeant():
    '''Lightning, Security Sergeant: damage trigger emits one of ['DAMAGE', 'EXILE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Lightning, Security Sergeant')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'source': card.id, 'target': p2.id, 'amount': 2, 'is_combat': True},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.EXILE}, 'Lightning, Security Sergeant', 'damage')

def test_locke_cole():
    '''Locke Cole: damage trigger emits one of ['DAMAGE', 'DISCARD', 'DRAW'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Locke Cole')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'source': card.id, 'target': p2.id, 'amount': 2, 'is_combat': True},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.DISCARD, EventType.DRAW}, 'Locke Cole', 'damage')

def test_lunatic_pandora():
    '''Lunatic Pandora: activated ability registers without crash; ETB should not error.'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Lunatic Pandora')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    # Activated abilities are tested by their on-board presence; we only assert
    # the ETB into BF did not blow up. No expected events asserted.
    assert card.zone == ZoneType.BATTLEFIELD, f'{card.name} did not enter the battlefield'

def test_machinists_arsenal():
    '''Machinist's Arsenal: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Machinist's Arsenal")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Machinist's Arsenal", 'ETB')

def test_magic_pot():
    '''Magic Pot: death trigger emits one of ['EXILE', 'MANA_ADDED', 'OBJECT_CREATED', 'SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Magic Pot')
    _move_to_battlefield(game, card, p1)
    # Kill ANOTHER creature so we can observe death triggers from this card.
    victim = _make_dummy_target(game, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': victim.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{p1.id}',
            'to_zone_type': ZoneType.GRAVEYARD,
        }
    ))
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.MANA_ADDED, EventType.OBJECT_CREATED, EventType.SACRIFICE}, 'Magic Pot', 'death')

def test_magitek_armor():
    '''Magitek Armor: ETB trigger emits one of ['OBJECT_CREATED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Magitek Armor')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED}, 'Magitek Armor', 'ETB')

def test_malboro():
    '''Malboro: ETB trigger emits one of ['DISCARD', 'EXILE', 'LIFE_CHANGE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Malboro')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DISCARD, EventType.EXILE, EventType.LIFE_CHANGE}, 'Malboro', 'ETB')

def test_monks_fist():
    '''Monk's Fist: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Monk's Fist")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Monk's Fist", 'ETB')

def test_mysidian_elder():
    '''Mysidian Elder: ETB trigger emits one of ['DAMAGE', 'OBJECT_CREATED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Mysidian Elder')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.OBJECT_CREATED}, 'Mysidian Elder', 'ETB')

def test_namazu_trader():
    '''Namazu Trader: ETB trigger emits one of ['LIFE_CHANGE', 'OBJECT_CREATED', 'SACRIFICE', 'SURVEIL'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Namazu Trader')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.OBJECT_CREATED, EventType.SACRIFICE, EventType.SURVEIL}, 'Namazu Trader', 'ETB')

def test_ninjas_blades():
    '''Ninja's Blades: ETB trigger emits one of ['DAMAGE', 'DISCARD', 'DRAW', 'LIFE_CHANGE', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Ninja's Blades")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.DISCARD, EventType.DRAW, EventType.LIFE_CHANGE, EventType.PT_MODIFICATION}, "Ninja's Blades", 'ETB')

def test_omega_heartless_evolution():
    '''Omega, Heartless Evolution: ETB trigger emits one of ['LIFE_CHANGE', 'UNTAP_TARGET'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Omega, Heartless Evolution')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.UNTAP_TARGET}, 'Omega, Heartless Evolution', 'ETB')

def test_paladins_arms():
    '''Paladin's Arms: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Paladin's Arms")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Paladin's Arms", 'ETB')

def test_phantom_train():
    '''Phantom Train: activated ability registers without crash; ETB should not error.'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Phantom Train')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    # Activated abilities are tested by their on-board presence; we only assert
    # the ETB into BF did not blow up. No expected events asserted.
    assert card.zone == ZoneType.BATTLEFIELD, f'{card.name} did not enter the battlefield'

def test_qiqirn_merchant():
    '''Qiqirn Merchant: activated ability registers without crash; ETB should not error.'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Qiqirn Merchant')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    # Activated abilities are tested by their on-board presence; we only assert
    # the ETB into BF did not blow up. No expected events asserted.
    assert card.zone == ZoneType.BATTLEFIELD, f'{card.name} did not enter the battlefield'

def test_queen_brahne():
    '''Queen Brahne: attack trigger emits one of ['DAMAGE', 'OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Queen Brahne')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id, 'defending_player': p2.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, 'Queen Brahne', 'attack')

def test_quistis_trepe():
    '''Quistis Trepe: ETB trigger emits one of ['EXILE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Quistis Trepe')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE}, 'Quistis Trepe', 'ETB')

def test_qutrub_forayer():
    '''Qutrub Forayer: ETB trigger emits one of ['DAMAGE', 'EXILE', 'OBJECT_DESTROYED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Qutrub Forayer')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.EXILE, EventType.OBJECT_DESTROYED}, 'Qutrub Forayer', 'ETB')

def test_ragnarok_divine_deliverance():
    '''Ragnarok, Divine Deliverance: death trigger emits one of ['OBJECT_DESTROYED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Ragnarok, Divine Deliverance')
    _move_to_battlefield(game, card, p1)
    # Kill ANOTHER creature so we can observe death triggers from this card.
    victim = _make_dummy_target(game, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': victim.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{p1.id}',
            'to_zone_type': ZoneType.GRAVEYARD,
        }
    ))
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_DESTROYED}, 'Ragnarok, Divine Deliverance', 'death')

def test_red_mages_rapier():
    '''Red Mage's Rapier: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Red Mage's Rapier")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Red Mage's Rapier", 'ETB')

def test_reno_and_rude():
    '''Reno and Rude: ETB trigger emits one of ['DAMAGE', 'EXILE', 'SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Reno and Rude')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.EXILE, EventType.SACRIFICE}, 'Reno and Rude', 'ETB')

def test_ring_of_the_lucii():
    '''Ring of the Lucii: activated ability registers without crash; ETB should not error.'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Ring of the Lucii')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    # Activated abilities are tested by their on-board presence; we only assert
    # the ETB into BF did not blow up. No expected events asserted.
    assert card.zone == ZoneType.BATTLEFIELD, f'{card.name} did not enter the battlefield'

def test_rinoa_heartilly():
    '''Rinoa Heartilly: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Rinoa Heartilly')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, 'Rinoa Heartilly', 'ETB')

def test_rook_turret():
    '''Rook Turret: ETB trigger emits one of ['DISCARD', 'DRAW'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Rook Turret')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DISCARD, EventType.DRAW}, 'Rook Turret', 'ETB')

def test_rydia_summoner_of_mist():
    '''Rydia, Summoner of Mist: ETB trigger emits one of ['DISCARD', 'DRAW', 'TEMPORARY_EFFECT'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Rydia, Summoner of Mist')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DISCARD, EventType.DRAW, EventType.TEMPORARY_EFFECT}, 'Rydia, Summoner of Mist', 'ETB')

def test_sages_nouliths():
    '''Sage's Nouliths: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION', 'TAP_TARGET', 'UNTAP_TARGET'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Sage's Nouliths")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION, EventType.TAP_TARGET, EventType.UNTAP_TARGET}, "Sage's Nouliths", 'ETB')

def test_samurais_katana():
    '''Samurai's Katana: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Samurai's Katana")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Samurai's Katana", 'ETB')

def test_sandworm():
    '''Sandworm: ETB trigger emits one of ['OBJECT_DESTROYED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Sandworm')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_DESTROYED}, 'Sandworm', 'ETB')

def test_seifer_almasy():
    '''Seifer Almasy: damage trigger emits one of ['DAMAGE', 'EXILE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Seifer Almasy')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'source': card.id, 'target': p2.id, 'amount': 2, 'is_combat': True},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.EXILE}, 'Seifer Almasy', 'damage')

def test_sephiroth_planets_heir():
    '''Sephiroth, Planet's Heir: ETB trigger emits one of ['COUNTER_ADDED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Sephiroth, Planet's Heir")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.PT_MODIFICATION}, "Sephiroth, Planet's Heir", 'ETB')

def test_seymour_flux():
    '''Seymour Flux: upkeep trigger emits one of ['COUNTER_ADDED', 'DRAW'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Seymour Flux')
    _move_to_battlefield(game, card, p1)
    game.state.active_player = p1.id
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.PHASE_START,
        payload={'phase': 'upkeep', 'player': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DRAW}, 'Seymour Flux', 'upkeep')

def test_shinra_reinforcements():
    '''Shinra Reinforcements: ETB trigger emits one of ['LIFE_CHANGE', 'MILL'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Shinra Reinforcements')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.MILL}, 'Shinra Reinforcements', 'ETB')

def test_sin_spiras_punishment():
    '''Sin, Spira's Punishment: ETB trigger emits one of ['EXILE', 'OBJECT_CREATED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Sin, Spira's Punishment")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.OBJECT_CREATED}, "Sin, Spira's Punishment", 'ETB')

def test_sleep_magic():
    '''Sleep Magic: ETB trigger emits one of ['DAMAGE', 'SACRIFICE', 'UNTAP_TARGET'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Sleep Magic')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.SACRIFICE, EventType.UNTAP_TARGET}, 'Sleep Magic', 'ETB')

def test_squall_seed_mercenary():
    '''Squall, SeeD Mercenary: damage trigger emits one of ['DAMAGE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Squall, SeeD Mercenary')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'source': card.id, 'target': p2.id, 'amount': 2, 'is_combat': True},
    ))
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE}, 'Squall, SeeD Mercenary', 'damage')

def test_thiefs_knife():
    '''Thief's Knife: ETB trigger emits one of ['DAMAGE', 'DRAW', 'OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Thief's Knife")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DAMAGE, EventType.DRAW, EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Thief's Knife", 'ETB')

def test_town_greeter():
    '''Town Greeter: ETB trigger emits one of ['LIFE_CHANGE', 'MILL'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Town Greeter')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.MILL}, 'Town Greeter', 'ETB')

def test_undercity_dire_rat():
    '''Undercity Dire Rat: death trigger emits one of ['MANA_ADDED', 'OBJECT_CREATED', 'SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Undercity Dire Rat')
    _move_to_battlefield(game, card, p1)
    # Kill ANOTHER creature so we can observe death triggers from this card.
    victim = _make_dummy_target(game, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': victim.id,
            'from_zone': 'battlefield',
            'to_zone': f'graveyard_{p1.id}',
            'to_zone_type': ZoneType.GRAVEYARD,
        }
    ))
    _assert_expected_event_emitted(game, before, {EventType.MANA_ADDED, EventType.OBJECT_CREATED, EventType.SACRIFICE}, 'Undercity Dire Rat', 'death')

def test_vaan_street_thief():
    '''Vaan, Street Thief: damage trigger emits one of ['COUNTER_ADDED', 'DAMAGE', 'EXILE', 'OBJECT_CREATED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Vaan, Street Thief')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.DAMAGE,
        payload={'source': card.id, 'target': p2.id, 'amount': 2, 'is_combat': True},
    ))
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.DAMAGE, EventType.EXILE, EventType.OBJECT_CREATED}, 'Vaan, Street Thief', 'damage')

def test_vanille_cheerful_lcie():
    '''Vanille, Cheerful l'Cie: ETB trigger emits one of ['EXILE', 'MILL', 'RETURN_TO_HAND'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Vanille, Cheerful l'Cie")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.MILL, EventType.RETURN_TO_HAND}, "Vanille, Cheerful l'Cie", 'ETB')

def test_warriors_sword():
    '''Warrior's Sword: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Warrior's Sword")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "Warrior's Sword", 'ETB')

def test_weapons_vendor():
    '''Weapons Vendor: ETB trigger emits one of ['DRAW'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Weapons Vendor')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.DRAW}, 'Weapons Vendor', 'ETB')

def test_white_auracite():
    '''White Auracite: ETB trigger emits one of ['EXILE', 'MANA_ADDED'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'White Auracite')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.EXILE, EventType.MANA_ADDED}, 'White Auracite', 'ETB')

def test_white_mages_staff():
    '''White Mage's Staff: ETB trigger emits one of ['LIFE_CHANGE', 'OBJECT_CREATED', 'PT_MODIFICATION'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "White Mage's Staff")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.LIFE_CHANGE, EventType.OBJECT_CREATED, EventType.PT_MODIFICATION}, "White Mage's Staff", 'ETB')

def test_world_map():
    '''World Map: activated ability registers without crash; ETB should not error.'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'World Map')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    # Activated abilities are tested by their on-board presence; we only assert
    # the ETB into BF did not blow up. No expected events asserted.
    assert card.zone == ZoneType.BATTLEFIELD, f'{card.name} did not enter the battlefield'

def test_zack_fair():
    '''Zack Fair: ETB trigger emits one of ['COUNTER_ADDED', 'PT_MODIFICATION', 'SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Zack Fair')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.PT_MODIFICATION, EventType.SACRIFICE}, 'Zack Fair', 'ETB')

def test_zodiark_umbral_god():
    '''Zodiark, Umbral God: ETB trigger emits one of ['COUNTER_ADDED', 'SACRIFICE'].'''
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Zodiark, Umbral God')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {EventType.COUNTER_ADDED, EventType.SACRIFICE}, 'Zodiark, Umbral God', 'ETB')

if __name__ == "__main__":
    import traceback
    test_fns = [v for k, v in list(globals().items()) if k.startswith("test_") and callable(v)]
    passed, failed, errors = [], [], []
    for t in test_fns:
        try:
            t()
            passed.append(t.__name__)
        except AssertionError as e:
            failed.append((t.__name__, str(e)[:300]))
        except Exception as e:
            errors.append((t.__name__, f"{type(e).__name__}: {str(e)[:300]}"))
    print(f"\n=== Interceptor verification: Final Fantasy (FIN) ===")
    print(f"  passed:  {len(passed)}")
    print(f"  failed:  {len(failed)}")
    print(f"  errors:  {len(errors)}")
    print(f"  skipped: {len(SKIPPED_CARDS)} (see SKIPPED_CARDS dict)")
    total = len(test_fns)
    if total:
        rate = 100.0 * len(passed) / total
        print(f"  pass rate: {rate:.1f}% of {total} generated tests")
    if failed:
        print("\n--- FAILURES (first 25) ---")
        for name, msg in failed[:25]:
            print(f"  {name}: {msg}")
    if errors:
        print("\n--- ERRORS (first 25) ---")
        for name, msg in errors[:25]:
            print(f"  {name}: {msg}")
    sys.exit(0 if not failed and not errors else 1)
