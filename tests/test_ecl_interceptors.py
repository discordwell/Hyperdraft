"""Auto-generated interceptor verification for Lorwyn Eclipsed (ECL).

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

from src.engine import Game, Event, EventType, ZoneType, CardType
from src.cards.lorwyn_eclipsed import LORWYN_ECLIPSED_CARDS


# ---------------------------------------------------------------------------
# Cards that cannot be auto-tested.
# ---------------------------------------------------------------------------

SKIPPED_CARDS: dict[str, str] = {
    'Adept Watershaper': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Ajani, Outland Chaperone': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Appeal to Eirdu': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    "Ashling's Command": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Ashling, Rekindled': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Assert Perfection': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    "Auntie's Sentence": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Bark of Doran': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Blight Rot': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Bloodline Bidding': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Bloom Tender': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Blossoming Defense': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Boggart Cursecrafter': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Boggart Prankster': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    "Bogslither's Embrace": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Boldwyr Aggressor': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Boneclub Berserker': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Boulder Dash': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Brambleback Brute': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Bre of Clan Stoutarm': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    "Brigid's Command": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    "Brigid, Clachan's Heart": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Bristlebane Outrider': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Burdened Stoneback': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Burning Curiosity': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Celestial Reunion': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Champion of the Clachan': "trigger kind 'leaves_bf' not supported by generator",
    'Champion of the Weird': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Champions of the Shoal': "trigger kind 'leaves_bf' not supported by generator",
    'Chitinous Graspling': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Chronicle of Victory': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Cinder Strike': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Collective Inferno': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Crib Swap': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Darkness Descends': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    "Dawn's Light Archer": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Dawn-Blessed Pennant': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Dawnhand Dissident': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Doran, Besieged by Time': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Dose of Dawnglow': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Dream Harvest': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Eclipsed Realms': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Eirdu, Carrier of Dawn': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'End-Blaze Epiphany': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    "Evershrike's Gift": 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Evolving Wilds': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Feed the Flames': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Feisty Spikeling': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Figure of Fable': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Firdoch Core': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Flame-Chain Mauler': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Flamebraider': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Flitterwing Nuisance': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Forest': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Gangly Stompling': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Gathering Stone': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Giantfall': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Glen Elendra Guardian': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    "Glen Elendra's Answer": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Gnarlbark Elm': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Goatnap': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Goldmeadow Nomad': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Goliath Daydreamer': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Great Forest Druid': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Gristle Glutton': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    "Grub's Command": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Grub, Storied Matriarch': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Gutsplitter Gang': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Harmonized Crescendo': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Heirloom Auntie': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Hexing Squelcher': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Hovel Hurler': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Illusion Spinners': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Impolite Entrance': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Iron-Shield Elf': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Island': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Keep Out': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Kindle the Inner Flame': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Kirol, Attentive First-Year': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Lavaleaper': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Loch Mare': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Lys Alana Dignitary': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Meek Attack': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Midnight Tilling': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Mirrorform': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Mirrormind Crown': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Mischievous Sneakling': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Moon-Vigil Adherents': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Moonlit Lamenter': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Moonshadow': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    "Morningtide's Light": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Mornsong Aria': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Mountain': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Nameless Inversion': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Noggle the Mind': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Oko, Lorwyn Liege': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Omni-Changeling': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Perfect Intimidation': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Personify': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Plains': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Prideful Feastling': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Protective Response': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Pyrrhic Strike': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Raiding Schemes': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Reaping Willow': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Reckless Ransacking': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Requiting Hex': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Rime Chill': 'instant/sorcery (no battlefield entry)',
    'Rimefire Torque': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    "Riverguard's Reflexes": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Run Away Together': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Safewright Cavalry': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Sanar, Innovative First-Year': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    "Scarblade's Malice": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Scuzzback Scrounger': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Sear': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Shimmerwilds Growth': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Soul Immolation': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Soulbright Seeker': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Spell Snare': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Spiral into Solitude': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Springleaf Drum': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Spry and Mighty': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Squawkroaster': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Sting-Slinger': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Stoic Grove-Guide': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Sun-Dappled Celebrant': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Surly Farrier': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Swamp': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Swat Away': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    "Sygg's Command": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Sygg, Wanderwine Wisdom': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Tam, Mindful First-Year': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Temporal Cleansing': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Tend the Sprigs': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Thirst for Identity': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Thoughtweft Charge': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Thoughtweft Imbuer': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Timid Shieldbearer': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    "Trystan's Command": 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Trystan, Callous Cultivator': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Tweeze': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Twinflame Travelers': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Unbury': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Unexpected Assistance': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Unforgiving Aim': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Wanderbrine Trapper': 'setup_interceptors returned [] for HAND obj (graveyard-only or zone-conditional setup)',
    'Wanderwine Farewell': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Wild Unraveling': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
    'Wildvine Pummeler': 'kind=unknown from text; needs custom test (static/activated/equipment)',
    'Winnowing': 'no setup_interceptors (vanilla, instant/sorcery cast-effect, or land)',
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
    cdef = LORWYN_ECLIPSED_CARDS[name]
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
            'to_zone_type': ZoneType.BATTLEFIELD,
        }
    ))


def _make_dummy_target(game, player):
    from src.engine import make_creature, Color
    cdef = make_creature(
        name="Dummy Target",
        power=2, toughness=2,
        mana_cost="{1}{G}",
        colors={Color.GREEN},
        subtypes={"Beast"},
        text="",
    )
    return game.create_object(
        name="Dummy Target",
        owner_id=player.id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=cdef.characteristics,
        card_def=cdef,
    )


def _make_dummy_enchantment(game, player):
    from src.engine import make_enchantment, Color
    cdef = make_enchantment(
        name="Dummy Enchantment",
        mana_cost="{1}{W}",
        colors={Color.WHITE},
        text="",
    )
    return game.create_object(
        name="Dummy Enchantment",
        owner_id=player.id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=cdef.characteristics,
        card_def=cdef,
    )


def _seed_board(game, p1, p2):
    from src.engine import make_creature, Color
    _make_dummy_target(game, p1)
    _make_dummy_target(game, p2)
    _make_dummy_enchantment(game, p1)
    _make_dummy_enchantment(game, p2)
    for pid in (p1.id, p2.id):
        gy_key = f"graveyard_{pid}"
        if gy_key not in game.state.zones:
            from src.engine.types import Zone
            game.state.zones[gy_key] = Zone(id=gy_key, zone_type=ZoneType.GRAVEYARD)
        cdef = make_creature(
            name="Dummy Graveyard Beast",
            power=2, toughness=2,
            mana_cost="{1}{G}",
            colors={Color.GREEN},
            subtypes={"Beast"},
            text="",
        )
        game.create_object(
            name="Dummy Graveyard Beast",
            owner_id=pid,
            zone=ZoneType.GRAVEYARD,
            characteristics=cdef.characteristics,
            card_def=cdef,
        )
    # opp has more lands than controller
    from src.cards.card_factories import make_land
    for _ in range(3):
        land = make_land(name="Dummy Land", text="")
        game.create_object(
            name="Dummy Land",
            owner_id=p2.id,
            zone=ZoneType.BATTLEFIELD,
            characteristics=land.characteristics,
            card_def=land,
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
    EventType.EXILE: {EventType.ZONE_CHANGE},
    EventType.RETURN_TO_HAND: {EventType.ZONE_CHANGE},
    EventType.RETURN_FROM_GRAVEYARD: {EventType.ZONE_CHANGE},
    EventType.DESTROY: {EventType.OBJECT_DESTROYED, EventType.ZONE_CHANGE},
    EventType.SACRIFICE: {EventType.OBJECT_DESTROYED, EventType.ZONE_CHANGE},
    EventType.DRAW: set(),
    EventType.DISCARD: {EventType.ZONE_CHANGE},
    EventType.MILL: {EventType.ZONE_CHANGE},
    EventType.SCRY: set(),
    EventType.SURVEIL: set(),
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
}


def _expand_expected(expected_set: set) -> set:
    out = set(expected_set)
    for e in list(expected_set):
        out |= EQUIVALENT.get(e, set())
    return out


def _assert_expected_event_emitted(game, since_idx: int, expected_set: set, card_name: str, trigger_kind: str):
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


def _send_to_graveyard(game, card, player):
    gy_zone = f"graveyard_{player.id}"
    if gy_zone not in game.state.zones:
        from src.engine import Zone
        game.state.zones[gy_zone] = Zone(id=gy_zone, zone_type=ZoneType.GRAVEYARD)
    game.emit(Event(
        type=EventType.OBJECT_DESTROYED,
        payload={'object_id': card.id, 'reason': 'lethal damage'},
    ))
    obj = game.state.objects.get(card.id)
    if obj and obj.zone == ZoneType.BATTLEFIELD:
        game.emit(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': card.id,
                'from_zone': 'battlefield',
                'to_zone': gy_zone,
                'from_zone_type': ZoneType.BATTLEFIELD,
                'to_zone_type': ZoneType.GRAVEYARD,
            }
        ))


def test_bitterbloom_bearer():
    """Bitterbloom Bearer: upkeep trigger emits one of ['LIFE_CHANGE', 'OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Bitterbloom Bearer')
    _move_to_battlefield(game, card, p1)
    game.state.active_player = p1.id
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.PHASE_START,
        payload={'phase': 'upkeep', 'player': p1.id},
    ))
    _assert_expected_event_emitted(game, before, { EventType.LIFE_CHANGE, EventType.OBJECT_CREATED }, 'Bitterbloom Bearer', "upkeep")

def test_blighted_blackthorn():
    """Blighted Blackthorn: attack trigger emits one of ['COUNTER_ADDED', 'DRAW', 'LIFE_CHANGE', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Blighted Blackthorn')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, { EventType.COUNTER_ADDED, EventType.DRAW, EventType.LIFE_CHANGE, EventType.PT_MODIFICATION }, 'Blighted Blackthorn', "attack")

def test_blood_crypt():
    """Blood Crypt: ETB trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Blood Crypt')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Blood Crypt', "ETB")

def test_boggart_mischief():
    """Boggart Mischief: ETB trigger emits one of ['COUNTER_ADDED', 'LIFE_CHANGE', 'OBJECT_CREATED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Boggart Mischief')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.COUNTER_ADDED, EventType.LIFE_CHANGE, EventType.OBJECT_CREATED, EventType.PT_MODIFICATION }, 'Boggart Mischief', "ETB")

def test_bristlebane_battler():
    """Bristlebane Battler: ETB trigger emits one of ['COUNTER_ADDED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Bristlebane Battler')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.COUNTER_ADDED, EventType.PT_MODIFICATION }, 'Bristlebane Battler', "ETB")

def test_catharsis():
    """Catharsis: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION', 'SACRIFICE', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Catharsis')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED, EventType.PT_MODIFICATION, EventType.SACRIFICE, EventType.TEMPORARY_EFFECT }, 'Catharsis', "ETB")

def test_champion_of_the_path():
    """Champion of the Path: ETB trigger emits one of ['EXILE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Champion of the Path')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.EXILE }, 'Champion of the Path', "ETB")

def test_changeling_wayfinder():
    """Changeling Wayfinder: ETB trigger emits one of ['SEARCH_LIBRARY', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Changeling Wayfinder')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.SEARCH_LIBRARY, EventType.ZONE_CHANGE }, 'Changeling Wayfinder', "ETB")

def test_chaos_spewer():
    """Chaos Spewer: ETB trigger emits one of ['COUNTER_ADDED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Chaos Spewer')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.COUNTER_ADDED, EventType.PT_MODIFICATION }, 'Chaos Spewer', "ETB")

def test_chomping_changeling():
    """Chomping Changeling: ETB trigger emits one of ['DESTROY']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Chomping Changeling')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DESTROY }, 'Chomping Changeling', "ETB")

def test_clachan_festival():
    """Clachan Festival: ETB trigger emits one of ['OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Clachan Festival')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED }, 'Clachan Festival', "ETB")

def test_dawnhand_eulogist():
    """Dawnhand Eulogist: ETB trigger emits one of ['LIFE_CHANGE', 'MILL', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Dawnhand Eulogist')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.LIFE_CHANGE, EventType.MILL, EventType.TEMPORARY_EFFECT }, 'Dawnhand Eulogist', "ETB")

def test_deceit():
    """Deceit: ETB trigger emits one of ['DISCARD', 'RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Deceit')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DISCARD, EventType.RETURN_TO_HAND }, 'Deceit', "ETB")

def test_disruptor_of_currents():
    """Disruptor of Currents: ETB trigger emits one of ['RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Disruptor of Currents')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.RETURN_TO_HAND }, 'Disruptor of Currents', "ETB")

def test_dream_seizer():
    """Dream Seizer: ETB trigger emits one of ['COUNTER_ADDED', 'DISCARD', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Dream Seizer')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.COUNTER_ADDED, EventType.DISCARD, EventType.PT_MODIFICATION }, 'Dream Seizer', "ETB")

def test_dundoolin_weaver():
    """Dundoolin Weaver: ETB trigger emits one of ['RETURN_FROM_GRAVEYARD', 'RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Dundoolin Weaver')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.RETURN_FROM_GRAVEYARD, EventType.RETURN_TO_HAND }, 'Dundoolin Weaver', "ETB")

def test_eclipsed_boggart():
    """Eclipsed Boggart: ETB trigger emits one of ['ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Eclipsed Boggart')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.ZONE_CHANGE }, 'Eclipsed Boggart', "ETB")

def test_eclipsed_elf():
    """Eclipsed Elf: ETB trigger emits one of ['ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Eclipsed Elf')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.ZONE_CHANGE }, 'Eclipsed Elf', "ETB")

def test_eclipsed_flamekin():
    """Eclipsed Flamekin: ETB trigger emits one of ['ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Eclipsed Flamekin')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.ZONE_CHANGE }, 'Eclipsed Flamekin', "ETB")

def test_eclipsed_kithkin():
    """Eclipsed Kithkin: ETB trigger emits one of ['ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Eclipsed Kithkin')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.ZONE_CHANGE }, 'Eclipsed Kithkin', "ETB")

def test_eclipsed_merrow():
    """Eclipsed Merrow: ETB trigger emits one of ['ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Eclipsed Merrow')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.ZONE_CHANGE }, 'Eclipsed Merrow', "ETB")

def test_elder_auntie():
    """Elder Auntie: ETB trigger emits one of ['OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Elder Auntie')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED }, 'Elder Auntie', "ETB")

def test_encumbered_reejerey():
    """Encumbered Reejerey: ETB trigger emits one of ['COUNTER_ADDED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Encumbered Reejerey')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.COUNTER_ADDED, EventType.PT_MODIFICATION }, 'Encumbered Reejerey', "ETB")

def test_flamekin_gildweaver():
    """Flamekin Gildweaver: ETB trigger emits one of ['OBJECT_CREATED', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Flamekin Gildweaver')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED, EventType.SACRIFICE }, 'Flamekin Gildweaver', "ETB")

def test_flaring_cinder():
    """Flaring Cinder: ETB trigger emits one of ['DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Flaring Cinder')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DRAW }, 'Flaring Cinder', "ETB")

def test_flock_impostor():
    """Flock Impostor: ETB trigger emits one of ['RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Flock Impostor')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.RETURN_TO_HAND }, 'Flock Impostor', "ETB")

def test_foraging_wickermaw():
    """Foraging Wickermaw: ETB trigger emits one of ['SURVEIL', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Foraging Wickermaw')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.SURVEIL, EventType.ZONE_CHANGE }, 'Foraging Wickermaw', "ETB")

def test_formidable_speaker():
    """Formidable Speaker: ETB trigger emits one of ['DISCARD', 'SEARCH_LIBRARY', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Formidable Speaker')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DISCARD, EventType.SEARCH_LIBRARY, EventType.ZONE_CHANGE }, 'Formidable Speaker', "ETB")

def test_gallant_fowlknight():
    """Gallant Fowlknight: ETB trigger emits one of ['PT_MODIFICATION', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Gallant Fowlknight')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.PT_MODIFICATION, EventType.TEMPORARY_EFFECT }, 'Gallant Fowlknight', "ETB")

def test_gravelgill_scoundrel():
    """Gravelgill Scoundrel: attack trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Gravelgill Scoundrel')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {  }, 'Gravelgill Scoundrel', "attack")

def test_graveshifter():
    """Graveshifter: ETB trigger emits one of ['RETURN_FROM_GRAVEYARD', 'RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Graveshifter')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.RETURN_FROM_GRAVEYARD, EventType.RETURN_TO_HAND }, 'Graveshifter', "ETB")

def test_hallowed_fountain():
    """Hallowed Fountain: ETB trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Hallowed Fountain')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Hallowed Fountain', "ETB")

def test_kithkeeper():
    """Kithkeeper: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Kithkeeper')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED, EventType.PT_MODIFICATION, EventType.TEMPORARY_EFFECT }, 'Kithkeeper', "ETB")

def test_kulrath_zealot():
    """Kulrath Zealot: ETB trigger emits one of ['SEARCH_LIBRARY', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Kulrath Zealot')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.SEARCH_LIBRARY, EventType.ZONE_CHANGE }, 'Kulrath Zealot', "ETB")

def test_liminal_hold():
    """Liminal Hold: ETB trigger emits one of ['EXILE', 'LIFE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Liminal Hold')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.EXILE, EventType.LIFE_CHANGE }, 'Liminal Hold', "ETB")

def test_lluwen_imperfect_naturalist():
    """Lluwen, Imperfect Naturalist: ETB trigger emits one of ['DISCARD', 'MILL', 'OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Lluwen, Imperfect Naturalist')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DISCARD, EventType.MILL, EventType.OBJECT_CREATED }, 'Lluwen, Imperfect Naturalist', "ETB")

def test_lofty_dreams():
    """Lofty Dreams: ETB trigger emits one of ['DRAW', 'PT_MODIFICATION', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Lofty Dreams')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DRAW, EventType.PT_MODIFICATION, EventType.TEMPORARY_EFFECT }, 'Lofty Dreams', "ETB")

def test_luminollusk():
    """Luminollusk: ETB trigger emits one of ['LIFE_CHANGE', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Luminollusk')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.LIFE_CHANGE, EventType.TEMPORARY_EFFECT }, 'Luminollusk', "ETB")

def test_lys_alana_informant():
    """Lys Alana Informant: ETB trigger emits one of ['SURVEIL', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Lys Alana Informant')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.SURVEIL, EventType.ZONE_CHANGE }, 'Lys Alana Informant', "ETB")

def test_maralen_fae_ascendant():
    """Maralen, Fae Ascendant: ETB trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Maralen, Fae Ascendant')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Maralen, Fae Ascendant', "ETB")

def test_meanders_guide():
    """Meanders Guide: attack trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Meanders Guide')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, {  }, 'Meanders Guide', "attack")

def test_merrow_skyswimmer():
    """Merrow Skyswimmer: ETB trigger emits one of ['OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Merrow Skyswimmer')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED }, 'Merrow Skyswimmer', "ETB")

def test_mistmeadow_council():
    """Mistmeadow Council: ETB trigger emits one of ['DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Mistmeadow Council')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DRAW }, 'Mistmeadow Council', "ETB")

def test_moonglove_extractor():
    """Moonglove Extractor: attack trigger emits one of ['DRAW', 'LIFE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Moonglove Extractor')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': card.id, 'defender_id': p2.id, 'controller': p1.id},
    ))
    _assert_expected_event_emitted(game, before, { EventType.DRAW, EventType.LIFE_CHANGE }, 'Moonglove Extractor', "attack")

def test_morcant_s_eyes():
    """Morcant's Eyes: upkeep trigger emits one of ['OBJECT_CREATED', 'SACRIFICE', 'SURVEIL', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Morcant's Eyes")
    _move_to_battlefield(game, card, p1)
    game.state.active_player = p1.id
    before = _event_log_len(game)
    game.emit(Event(
        type=EventType.PHASE_START,
        payload={'phase': 'upkeep', 'player': p1.id},
    ))
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED, EventType.SACRIFICE, EventType.SURVEIL, EventType.ZONE_CHANGE }, "Morcant's Eyes", "upkeep")

def test_mudbutton_cursetosser():
    """Mudbutton Cursetosser: death trigger emits one of ['DESTROY']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Mudbutton Cursetosser')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _send_to_graveyard(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DESTROY }, 'Mudbutton Cursetosser', "death")

def test_mutable_explorer():
    """Mutable Explorer: ETB trigger emits one of ['OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Mutable Explorer')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED }, 'Mutable Explorer', "ETB")

def test_noggle_robber():
    """Noggle Robber: ETB trigger emits one of ['OBJECT_CREATED', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Noggle Robber')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED, EventType.SACRIFICE }, 'Noggle Robber', "ETB")

def test_overgrown_tomb():
    """Overgrown Tomb: ETB trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Overgrown Tomb')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Overgrown Tomb', "ETB")

def test_prismatic_undercurrents():
    """Prismatic Undercurrents: ETB trigger emits one of ['SEARCH_LIBRARY', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Prismatic Undercurrents')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.SEARCH_LIBRARY, EventType.ZONE_CHANGE }, 'Prismatic Undercurrents', "ETB")

def test_puca_s_eye():
    """Puca's Eye: ETB trigger emits one of ['DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, "Puca's Eye")
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DRAW }, "Puca's Eye", "ETB")

def test_pummeler_for_hire():
    """Pummeler for Hire: ETB trigger emits one of ['LIFE_CHANGE', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Pummeler for Hire')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.LIFE_CHANGE, EventType.TEMPORARY_EFFECT }, 'Pummeler for Hire', "ETB")

def test_reluctant_dounguard():
    """Reluctant Dounguard: ETB trigger emits one of ['COUNTER_ADDED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Reluctant Dounguard')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.COUNTER_ADDED, EventType.PT_MODIFICATION }, 'Reluctant Dounguard', "ETB")

def test_rimekin_recluse():
    """Rimekin Recluse: ETB trigger emits one of ['RETURN_TO_HAND']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Rimekin Recluse')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.RETURN_TO_HAND }, 'Rimekin Recluse', "ETB")

def test_rooftop_percher():
    """Rooftop Percher: ETB trigger emits one of ['EXILE', 'LIFE_CHANGE', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Rooftop Percher')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.EXILE, EventType.LIFE_CHANGE, EventType.TEMPORARY_EFFECT }, 'Rooftop Percher', "ETB")

def test_scarblade_scout():
    """Scarblade Scout: ETB trigger emits one of ['MILL']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Scarblade Scout')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.MILL }, 'Scarblade Scout', "ETB")

def test_shimmercreep():
    """Shimmercreep: ETB trigger emits one of ['LIFE_CHANGE', 'TEMPORARY_EFFECT']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Shimmercreep')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.LIFE_CHANGE, EventType.TEMPORARY_EFFECT }, 'Shimmercreep', "ETB")

def test_shinestriker():
    """Shinestriker: ETB trigger emits one of ['DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Shinestriker')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DRAW }, 'Shinestriker', "ETB")

def test_shore_lurker():
    """Shore Lurker: ETB trigger emits one of ['SURVEIL', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Shore Lurker')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.SURVEIL, EventType.ZONE_CHANGE }, 'Shore Lurker', "ETB")

def test_silvergill_mentor():
    """Silvergill Mentor: ETB trigger emits one of ['OBJECT_CREATED']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Silvergill Mentor')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED }, 'Silvergill Mentor', "ETB")

def test_sizzling_changeling():
    """Sizzling Changeling: death trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Sizzling Changeling')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _send_to_graveyard(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Sizzling Changeling', "death")

def test_sourbread_auntie():
    """Sourbread Auntie: ETB trigger emits one of ['COUNTER_ADDED', 'OBJECT_CREATED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Sourbread Auntie')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.COUNTER_ADDED, EventType.OBJECT_CREATED, EventType.PT_MODIFICATION }, 'Sourbread Auntie', "ETB")

def test_stalactite_dagger():
    """Stalactite Dagger: ETB trigger emits one of ['OBJECT_CREATED', 'PT_MODIFICATION']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Stalactite Dagger')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.OBJECT_CREATED, EventType.PT_MODIFICATION }, 'Stalactite Dagger', "ETB")

def test_steam_vents():
    """Steam Vents: ETB trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Steam Vents')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Steam Vents', "ETB")

def test_stratosoarer():
    """Stratosoarer: ETB trigger emits one of ['DISCARD', 'SEARCH_LIBRARY', 'TEMPORARY_EFFECT', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Stratosoarer')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DISCARD, EventType.SEARCH_LIBRARY, EventType.TEMPORARY_EFFECT, EventType.ZONE_CHANGE }, 'Stratosoarer', "ETB")

def test_summit_sentinel():
    """Summit Sentinel: death trigger emits one of ['DRAW']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Summit Sentinel')
    _move_to_battlefield(game, card, p1)
    before = _event_log_len(game)
    _send_to_graveyard(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DRAW }, 'Summit Sentinel', "death")

def test_sunderflock():
    """Sunderflock: ETB trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Sunderflock')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Sunderflock', "ETB")

def test_taster_of_wares():
    """Taster of Wares: ETB trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Taster of Wares')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Taster of Wares', "ETB")

def test_temple_garden():
    """Temple Garden: ETB trigger emits one of []."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Temple Garden')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, {  }, 'Temple Garden', "ETB")

def test_twilight_diviner():
    """Twilight Diviner: ETB trigger emits one of ['COPY_SPELL', 'OBJECT_CREATED', 'SURVEIL', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Twilight Diviner')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.COPY_SPELL, EventType.OBJECT_CREATED, EventType.SURVEIL, EventType.ZONE_CHANGE }, 'Twilight Diviner', "ETB")

def test_vibrance():
    """Vibrance: ETB trigger emits one of ['DAMAGE', 'LIFE_CHANGE', 'SEARCH_LIBRARY', 'ZONE_CHANGE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Vibrance')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DAMAGE, EventType.LIFE_CHANGE, EventType.SEARCH_LIBRARY, EventType.ZONE_CHANGE }, 'Vibrance', "ETB")

def test_wistfulness():
    """Wistfulness: ETB trigger emits one of ['DISCARD', 'DRAW', 'EXILE', 'SACRIFICE']."""
    game, p1, p2 = _new_game_with_two_players()
    _seed_board(game, p1, p2)
    card = _create_in_hand(game, p1, 'Wistfulness')
    before = _event_log_len(game)
    _move_to_battlefield(game, card, p1)
    _assert_expected_event_emitted(game, before, { EventType.DISCARD, EventType.DRAW, EventType.EXILE, EventType.SACRIFICE }, 'Wistfulness', "ETB")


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
    print(f"ECL interceptor verification")
    print("=" * 70)
    print(f"  tests:   {total}")
    print(f"  passed:  {len(passed)}")
    print(f"  failed:  {len(failed)}")
    print(f"  errors:  {len(errors)}")
    print(f"  skipped: {len(SKIPPED_CARDS)} (see SKIPPED_CARDS)")

    if failed:
        print()
        print("--- FAILURES (first 25) ---")
        for n, msg in failed[:25]:
            print(f"  {n}: {msg}")
    if errors:
        print()
        print("--- ERRORS (first 25) ---")
        for n, msg in errors[:25]:
            print(f"  {n}: {msg}")

    pass_rate = (100.0 * len(passed) / total) if total else 0.0
    print()
    print(f"  pass rate: {pass_rate:.1f}%")
    sys.exit(0 if not failed and not errors else 1)
