"""
Yu-Gi-Oh! Classic Set — Yugi vs Kaiba

Iconic cards from the original Duel Monsters era.
All with working effects where applicable.

Two 40-card decks: YUGI_DECK and KAIBA_DECK
"""

from functools import partial

from src.cards.yugioh.ygo_starter import (
    DARK_HOLE, GIANT_SOLDIER, MIRROR_FORCE, MONSTER_REBORN, MYSTICAL_SPACE_TYPHOON,
    SUMMONED_SKULL, SWORDS_OF_REVEALING_LIGHT, YgoActivation, activation_picks, at_next_end_phase,
    leave_zone, opponents_attack_position_monster, put_in_monster_zone, take_control_until_end_phase,
)
from src.engine.game import make_ygo_monster, make_ygo_spell, make_ygo_trap
from src.engine.types import (
    Event, EventType, ZoneType,
    Interceptor, InterceptorAction, InterceptorPriority, InterceptorResult, new_id,
)
from src.engine.yugioh_helpers import emit_lp_change
from src.engine.yugioh_turn import YgoTarget


# =============================================================================
# Yugi's Monsters
# =============================================================================

DARK_MAGICIAN = make_ygo_monster(
    "Dark Magician", atk=2500, def_val=2100, level=7,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Spellcaster"}, text="The ultimate wizard in terms of attack and defense.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/46986414.jpg",
)

DARK_MAGICIAN_GIRL = make_ygo_monster(
    "Dark Magician Girl", atk=2000, def_val=1700, level=6,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Spellcaster"},
    text="Gains 300 ATK for each 'Dark Magician' in either GY.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/38033121.jpg",
)

KURIBOH = make_ygo_monster(
    "Kuriboh", atk=300, def_val=200, level=1,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Fiend"}, text="Discard: Reduce battle damage to 0 this turn.",
    spell_speed=2,  # Hand trap (Quick Effect)
    image_url="https://images.ygoprodeck.com/images/cards_cropped/40640057.jpg",
)

CELTIC_GUARDIAN = make_ygo_monster(
    "Celtic Guardian", atk=1400, def_val=1200, level=4,
    attribute="EARTH", ygo_monster_type="Normal",
    subtypes={"Warrior"}, text="An elf who learned to wield a sword.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/91152256.jpg",
)

FERAL_IMP = make_ygo_monster(
    "Feral Imp", atk=1300, def_val=1400, level=4,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Fiend"}, text="A playful little fiend.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/41392891.jpg",
)

BUSTER_BLADER = make_ygo_monster(
    "Buster Blader", atk=2600, def_val=2300, level=7,
    attribute="EARTH", ygo_monster_type="Effect",
    subtypes={"Warrior"},
    text="Gains 500 ATK for each Dragon in your opponent's GY and on their field.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/78193831.jpg",
)

def _battle_indestructible_setup(obj, state):
    """Prevent YGO_DESTROY events targeting this monster with reason='battle'.

    Used by Spirit Reaper, Marshmallon, etc.
    """
    def _filter(event, state):
        if event.type != EventType.YGO_DESTROY:
            return False
        if event.payload.get('reason') != 'battle':
            return False
        target_ids = event.payload.get('target_ids') or []
        if target_ids and obj.id in target_ids:
            return True
        return not target_ids and event.payload.get('card_id') == obj.id

    def _handler(event, state):
        # Filter this card out of the target list (TRANSFORM). If it was the
        # sole target, PREVENT the destroy.
        target_ids = event.payload.get('target_ids') or []
        if target_ids:
            new_targets = [t for t in target_ids if t != obj.id]
            if not new_targets:
                return InterceptorResult(action=InterceptorAction.PREVENT)
            event.payload['target_ids'] = new_targets
            return InterceptorResult(action=InterceptorAction.TRANSFORM,
                                     transformed_event=event)
        return InterceptorResult(action=InterceptorAction.PREVENT)

    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.PREVENT, filter=_filter, handler=_handler,
        duration='until_leaves',
    )]


def _marshmallon_setup(obj, state):
    """Cannot be destroyed by battle; when an attack flips it face-up, the attacking player
    loses 1000 LP. A Flip Summon is not an attack, so it burns nobody: this is no FLIP effect."""
    def _filter(event, state):
        return (event.type == EventType.YGO_FLIP
                and event.payload.get('card_id') == obj.id
                and event.payload.get('cause') == 'attack')

    def _handler(event, state):
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=emit_lp_change(event.payload.get('attacker_player'), -1000, "Marshmallon"),
        )

    return _battle_indestructible_setup(obj, state) + [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT, filter=_filter, handler=_handler,
        duration='until_leaves',
    )]


MARSHMALLON = make_ygo_monster(
    "Marshmallon", atk=300, def_val=500, level=3,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Fairy"},
    text="Cannot be destroyed by battle. When flipped face-up by attack: Inflict 1000 damage to opponent.",
    setup_interceptors=_marshmallon_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/31305911.jpg",
)

GAMMA_THE_MAGNET_WARRIOR = make_ygo_monster(
    "Gamma The Magnet Warrior", atk=1500, def_val=1800, level=4,
    attribute="EARTH", ygo_monster_type="Normal",
    subtypes={"Rock"}, text="One of the three Magnet Warriors.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/11549357.jpg",
)

BETA_THE_MAGNET_WARRIOR = make_ygo_monster(
    "Beta The Magnet Warrior", atk=1700, def_val=1600, level=4,
    attribute="EARTH", ygo_monster_type="Normal",
    subtypes={"Rock"}, text="The second of the Magnet Warriors.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/39256679.jpg",
)

# =============================================================================
# Kaiba's Monsters
# =============================================================================

BLUE_EYES_WHITE_DRAGON = make_ygo_monster(
    "Blue-Eyes White Dragon", atk=3000, def_val=2500, level=8,
    attribute="LIGHT", ygo_monster_type="Normal",
    subtypes={"Dragon"},
    text="This legendary dragon is a powerful engine of destruction.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/89631139.jpg",
)

LORD_OF_D = make_ygo_monster(
    "Lord of D.", atk=1200, def_val=1100, level=4,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Spellcaster"},
    text="Dragon-type monsters cannot be targeted by card effects.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/17985575.jpg",
)

SAGGI_THE_DARK_CLOWN = make_ygo_monster(
    "Saggi the Dark Clown", atk=600, def_val=1500, level=3,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Spellcaster"}, text="A clown loyal to the dark side.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/66602787.jpg",
)

LA_JINN = make_ygo_monster(
    "La Jinn the Mystical Genie", atk=1800, def_val=1000, level=4,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Fiend"}, text="A genie summoned from a lamp.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/97590747.jpg",
)

JUDGE_MAN = make_ygo_monster(
    "Judge Man", atk=2200, def_val=1500, level=6,
    attribute="EARTH", ygo_monster_type="Normal",
    subtypes={"Warrior"}, text="A powerful judge who delivers swift punishment.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/30113682.jpg",
)

KAISER_SEA_HORSE = make_ygo_monster(
    "Kaiser Sea Horse", atk=1700, def_val=1650, level=4,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Sea Serpent"},
    text="Can count as 2 tributes for a LIGHT monster Tribute Summon.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/17444133.jpg",
)

BLADE_KNIGHT = make_ygo_monster(
    "Blade Knight", atk=1600, def_val=1000, level=4,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Warrior"},
    text="If you have 1 or fewer cards in hand, gains 400 ATK.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/39507162.jpg",
)

X_HEAD_CANNON = make_ygo_monster(
    "X-Head Cannon", atk=1800, def_val=1500, level=4,
    attribute="LIGHT", ygo_monster_type="Normal",
    subtypes={"Machine"}, text="A head-shaped cannon.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/62651957.jpg",
)

Y_DRAGON_HEAD = make_ygo_monster(
    "Y-Dragon Head", atk=1500, def_val=1600, level=4,
    attribute="LIGHT", ygo_monster_type="Normal",  # Union in original, Normal here
    subtypes={"Machine", "Dragon"}, text="A mechanical dragon head.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/65622692.jpg",
)

Z_METAL_TANK = make_ygo_monster(
    "Z-Metal Tank", atk=1500, def_val=1300, level=4,
    attribute="LIGHT", ygo_monster_type="Normal",
    subtypes={"Machine"}, text="A mechanical tank.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/64500000.jpg",
)

# =============================================================================
# Yugi's Spells
# =============================================================================

def _face_up_monster_on_field(state, player_id, obj) -> bool:
    return obj.zone == ZoneType.MONSTER_ZONE and not obj.state.face_down


def _book_of_moon_resolve(event, state):
    """Turn the target face-down in Defense Position."""
    target = state.objects.get((event.payload.get('targets') or [None])[0] or '')
    if target is None or not _face_up_monster_on_field(state, event.payload.get('player'), target):
        return []
    before = target.state.ygo_position
    target.state.ygo_position = 'face_down_def'
    target.state.face_down = True
    target.state.turns_set = 0
    return [Event(type=EventType.YGO_POSITION_CHANGE,
                  payload={'card_id': target.id, 'old_position': before, 'new_position': 'face_down_def'},
                  source=event.payload.get('card_id'), controller=event.payload.get('player'))]


BOOK_OF_MOON = make_ygo_spell(
    "Book of Moon", ygo_spell_type="Quick-Play",
    text="Target 1 face-up monster; change it to face-down Defense Position.",
    resolve=_book_of_moon_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/14087893.jpg",
)
BOOK_OF_MOON.target_requirements = [YgoTarget("a face-up monster on the field", _face_up_monster_on_field)]

# =============================================================================
# Yugi's Traps
# =============================================================================

def _magic_cylinder_resolve(event, state):
    """Negate attack, inflict ATK as damage to opponent."""
    events = []
    target_id = (event.payload.get('targets') or [None])[0]
    controller = event.payload.get('player', '')
    if target_id:
        obj = state.objects.get(target_id)
        if obj and obj.card_def:
            atk = getattr(obj.card_def, 'atk', 0) or 0
            for pid in state.players:
                if pid != controller:
                    player = state.players.get(pid)
                    if player:
                        player.lp = max(0, player.lp - atk)
                        events.append(Event(
                            type=EventType.YGO_LP_CHANGE,
                            payload={'player': pid, 'amount': -atk, 'source': 'Magic Cylinder'}
                        ))
    return events

MAGIC_CYLINDER = make_ygo_trap(
    "Magic Cylinder", ygo_trap_type="Normal",
    text="Negate an attack, inflict ATK as damage to opponent.",
    resolve=_magic_cylinder_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/62279055.jpg",
)
MAGIC_CYLINDER.target_requirements = [
    YgoTarget("a face-up Attack Position monster your opponent controls", opponents_attack_position_monster)]

# =============================================================================
# Kaiba's Spells
# =============================================================================

POLYMERIZATION = make_ygo_spell(
    "Polymerization", ygo_spell_type="Normal",
    text="Fusion Summon 1 Fusion Monster using monsters from hand or field.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/24094653.jpg",
)

def _flute_resolve(event, state):
    """Special Summon up to 2 Dragons from hand while Lord of D. is on field."""
    controller = event.payload.get('player')
    if not controller:
        return []
    # Verify Lord of D. is on field for controller
    monster_zone = state.zones.get(f"monster_zone_{controller}")
    if not monster_zone:
        return []
    has_lord_of_d = False
    for oid in monster_zone.objects:
        if not oid:
            continue
        obj = state.objects.get(oid)
        if obj and obj.name == "Lord of D.":
            has_lord_of_d = True
            break
    if not has_lord_of_d:
        return []

    # Find up to 2 Dragons in hand, SS them
    hand = state.zones.get(f"hand_{controller}")
    if not hand:
        return []
    summoned = 0
    events = []
    for cid in list(hand.objects):
        if summoned >= 2:
            break
        obj = state.objects.get(cid)
        if not obj or not obj.card_def:
            continue
        subtypes = obj.card_def.characteristics.subtypes or set()
        if "Dragon" not in subtypes:
            continue
        # Find empty monster slot
        slot = None
        for i in range(5):
            if i >= len(monster_zone.objects) or monster_zone.objects[i] is None:
                slot = i
                break
        if slot is None:
            break
        while len(monster_zone.objects) <= slot:
            monster_zone.objects.append(None)
        hand.objects.remove(cid)
        monster_zone.objects[slot] = cid
        obj.zone = ZoneType.MONSTER_ZONE
        obj.state.face_down = False
        obj.state.ygo_position = 'face_up_atk'
        events.append(Event(type=EventType.YGO_SPECIAL_SUMMON,
                            payload={'player': controller, 'card_id': cid,
                                     'card_name': obj.name,
                                     'summon_type': 'flute'}))
        summoned += 1
    return events

FLUTE_OF_SUMMONING_DRAGON = make_ygo_spell(
    "Flute of Summoning Dragon", ygo_spell_type="Normal",
    text="While you control 'Lord of D.': Special Summon up to 2 Dragons from hand.",
    resolve=_flute_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/43973174.jpg",
)

def _monsters_by_name(state, player_id, keep) -> list[tuple[str, int, str]]:
    """``(name, slot, id)`` of each monster in ``player_id``'s Monster Zone that ``keep`` takes."""
    zone = state.zones.get(f"monster_zone_{player_id}")
    found = []
    for slot, oid in enumerate(zone.objects if zone else []):
        obj = state.objects.get(oid) if oid else None
        if obj is not None and obj.controller == player_id and keep(obj):
            found.append((obj.name, slot, oid))
    return sorted(found)


def _enemy_controller_options(state, player_id, card) -> list[list[str]]:
    """Its first mode, ``[their face-up monster]``, for each; then its second,
    ``[your monster to tribute, their face-up monster]``, for each pair."""
    theirs = [oid for pid in state.players if pid != player_id
              for _name, _slot, oid in _monsters_by_name(state, pid, lambda o: not o.state.face_down)]
    yours = [oid for _name, _slot, oid in _monsters_by_name(state, player_id, lambda o: True)]
    return [[t] for t in theirs] + [[y, t] for y in yours for t in theirs]


def _enemy_controller_refusal(state, player_id, card, targets) -> str | None:
    options = _enemy_controller_options(state, player_id, card)
    if not options:
        return "Enemy Controller needs a face-up monster your opponent controls."
    if not targets or list(targets) in options:
        return None
    if len(targets) == 2:
        return "Enemy Controller tributes 1 of yours to take 1 of theirs."
    return "Enemy Controller targets a face-up monster your opponent controls."


def _enemy_controller_resolve(event, state):
    """One pick: change that monster's battle position. Two: tribute the first (yours) and take
    control of the second (theirs) until the End Phase."""
    card = state.objects.get(event.payload.get('card_id') or '')
    player_id = event.payload.get('player')
    picks = activation_picks(state, player_id, card, event.payload.get('targets')) if card else None
    if not picks:
        return []
    if len(picks) == 1:
        target = state.objects[picks[0]]
        before = target.state.ygo_position
        target.state.ygo_position = 'face_up_def' if before == 'face_up_atk' else 'face_up_atk'
        return [Event(type=EventType.YGO_POSITION_CHANGE,
                      payload={'card_id': target.id, 'old_position': before,
                               'new_position': target.state.ygo_position},
                      source=card.id, controller=player_id)]
    tribute, taken = picks
    pipeline = state._pipeline
    events = pipeline.emit(Event(
        type=EventType.YGO_SEND_TO_GY,
        payload={'card_id': tribute, 'player': player_id, 'reason': 'tribute',
                 'from_zone': f"monster_zone_{player_id}"},
        source=card.id, controller=player_id))
    take_control_until_end_phase(state, card.id, taken, player_id)
    return events


ENEMY_CONTROLLER = make_ygo_spell(
    "Enemy Controller", ygo_spell_type="Quick-Play",
    text="Change 1 monster's battle position, OR tribute 1 monster to take control of 1 opponent's monster until the End Phase.",
    resolve=_enemy_controller_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/98045062.jpg",
)
ENEMY_CONTROLLER.ygo_activation = YgoActivation(_enemy_controller_options, _enemy_controller_refusal)

COST_DOWN = make_ygo_spell(
    "Cost Down", ygo_spell_type="Normal",
    text="Discard 1 card; reduce Levels of all monsters in hand by 2 until End Phase.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/23265313.jpg",
)

# =============================================================================
# Kaiba's Traps
# =============================================================================

def _negate_attack_resolve(event, state):
    """Negate an attack and end the Battle Phase."""
    return [Event(type=EventType.YGO_CHAIN_LINK,
                  payload={'effect': 'negate_attack_end_battle',
                           'controller': event.payload.get('player')})]

NEGATE_ATTACK = make_ygo_trap(
    "Negate Attack", ygo_trap_type="Counter",
    text="Negate an attack and end the Battle Phase.",
    resolve=_negate_attack_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/14315573.jpg",
)

def _ring_of_destruction_resolve(event, state):
    """Destroy 1 face-up monster. Both players take damage equal to its ATK."""
    events = []
    target_id = (event.payload.get('targets') or [None])[0]
    if target_id:
        obj = state.objects.get(target_id)
        if obj and obj.card_def:
            atk = getattr(obj.card_def, 'atk', 0) or 0
            # Destroy the monster
            for zone in state.zones.values():
                if target_id in zone.objects:
                    for i, oid in enumerate(zone.objects):
                        if oid == target_id:
                            zone.objects[i] = None
                            break
                    while target_id in zone.objects:
                        zone.objects.remove(target_id)
                    break
            gy = state.zones.get(f"graveyard_{obj.owner}")
            if gy:
                gy.objects.append(target_id)
            obj.zone = ZoneType.GRAVEYARD
            obj.state.face_down = False
            events.append(Event(type=EventType.YGO_DESTROY,
                                payload={'card_id': target_id, 'card_name': obj.name}))
            # Both players take damage
            for pid, player in state.players.items():
                player.lp = max(0, player.lp - atk)
                events.append(Event(type=EventType.YGO_LP_CHANGE,
                                    payload={'player': pid, 'amount': -atk}))
    return events

RING_OF_DESTRUCTION = make_ygo_trap(
    "Ring of Destruction", ygo_trap_type="Normal",
    text="Destroy 1 face-up monster; both players take damage equal to its ATK.",
    resolve=_ring_of_destruction_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/83555666.jpg",
)



RING_OF_DESTRUCTION.target_requirements = [YgoTarget("a face-up monster on the field", _face_up_monster_on_field)]

def _crush_card_resolve(event, state):
    """Tribute cost is paid via TARGET selection (cost-card_id), then destroy all opp 1500+ ATK monsters.

    Resolution simplification: if a target list contains a DARK monster with
    <=1000 ATK we control, send it to GY as the cost, then emit a single
    YGO_DESTROY targeting every opponent monster with ATK >= 1500.
    """
    from src.engine.types import CardType
    events: list[Event] = []
    controller = event.payload.get('player')
    if not controller:
        return events
    # Find cost: first DARK monster we control with ATK <= 1000
    cost_id: str | None = None
    zone = state.zones.get(f"monster_zone_{controller}")
    if zone:
        for oid in zone.objects:
            if oid is None:
                continue
            o = state.objects.get(oid)
            if not o or not o.card_def:
                continue
            if CardType.YGO_MONSTER not in o.card_def.characteristics.types:
                continue
            if getattr(o.card_def, 'attribute', None) == 'DARK' and (getattr(o.card_def, 'atk', 0) or 0) <= 1000:
                cost_id = oid
                break
    if cost_id is None:
        return events  # Cost cannot be paid — effect fizzles
    # Pay cost via the pipeline.
    events.append(Event(
        type=EventType.YGO_SEND_TO_GY,
        payload={'card_id': cost_id, 'from_zone': f"monster_zone_{controller}",
                 'reason': 'cost'},
    ))
    # Find all opponent monsters with ATK >= 1500.
    targets: list[str] = []
    for pid in state.players:
        if pid == controller:
            continue
        opp_zone = state.zones.get(f"monster_zone_{pid}")
        if not opp_zone:
            continue
        for oid in opp_zone.objects:
            if oid is None:
                continue
            o = state.objects.get(oid)
            if not o or not o.card_def:
                continue
            if (getattr(o.card_def, 'atk', 0) or 0) >= 1500:
                targets.append(oid)
    if targets:
        events.append(Event(
            type=EventType.YGO_DESTROY,
            payload={'target_ids': targets, 'source_id': event.source,
                     'reason': 'effect'},
        ))
    return events


CRUSH_CARD_VIRUS = make_ygo_trap(
    "Crush Card Virus", ygo_trap_type="Normal",
    text="Tribute 1 DARK monster with 1000 or less ATK: Opponent destroys all 1500+ ATK monsters.",
    resolve=_crush_card_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/57728570.jpg",
)

def _own_face_up_monster(state, player_id, obj) -> bool:
    return (obj.zone == ZoneType.MONSTER_ZONE and obj.controller == player_id
            and not obj.state.face_down)


def _return_from_banishment(monster_id: str, to_player: str, event, state) -> list[Event]:
    """At the End Phase the banished monster comes back to a free slot of ``to_player``'s Monster
    Zone (its owner's: a monster taken from them does not stay taken) in its earlier position, or
    goes to its owner's Graveyard when none is free."""
    monster = state.objects.get(monster_id)
    banished = state.zones.get(f"banished_{monster.owner}") if monster else None
    if not banished or monster_id not in banished.objects:
        return []
    if put_in_monster_zone(state, monster_id, to_player):
        return []
    return [Event(type=EventType.YGO_SEND_TO_GY,
                  payload={'card_id': monster_id, 'player': to_player, 'reason': 'no_room',
                           'from_zone': f"banished_{monster.owner}"})]


def _interdimensional_matter_transporter_resolve(event, state):
    """Banish the target until the End Phase (``_return_from_banishment``)."""
    target = state.objects.get((event.payload.get('targets') or [None])[0] or '')
    player_id = event.payload.get('player')
    if target is None or not _own_face_up_monster(state, player_id, target):
        return []
    leave_zone(state, target.id)
    state.zones[f"banished_{target.owner}"].objects.append(target.id)
    target.zone = ZoneType.EXILE
    at_next_end_phase(state, event.payload.get('card_id'), player_id,
                      partial(_return_from_banishment, target.id, target.owner))
    return [Event(type=EventType.YGO_BANISH,
                  payload={'card_id': target.id, 'card_name': target.name, 'player': player_id,
                           'until': 'end_phase'},
                  source=event.payload.get('card_id'), controller=player_id)]


INTERDIMENSIONAL_MATTER_TRANSPORTER = make_ygo_trap(
    "Interdimensional Matter Transporter", ygo_trap_type="Normal",
    text="Banish 1 face-up monster you control until the End Phase.",
    resolve=_interdimensional_matter_transporter_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/36261276.jpg",
)
INTERDIMENSIONAL_MATTER_TRANSPORTER.target_requirements = [
    YgoTarget("a face-up monster you control", _own_face_up_monster)]


# =============================================================================
# Card Registry
# =============================================================================

YGO_CLASSIC_CARDS = {card.name: card for card in [
    # Yugi's monsters
    DARK_MAGICIAN, DARK_MAGICIAN_GIRL, KURIBOH, CELTIC_GUARDIAN, FERAL_IMP,
    GIANT_SOLDIER, SUMMONED_SKULL, BUSTER_BLADER,
    MARSHMALLON, GAMMA_THE_MAGNET_WARRIOR, BETA_THE_MAGNET_WARRIOR,
    # Kaiba's monsters
    BLUE_EYES_WHITE_DRAGON, LORD_OF_D,
    SAGGI_THE_DARK_CLOWN, LA_JINN, JUDGE_MAN, KAISER_SEA_HORSE,
    BLADE_KNIGHT, X_HEAD_CANNON, Y_DRAGON_HEAD, Z_METAL_TANK,
    # Yugi's spells
    SWORDS_OF_REVEALING_LIGHT, DARK_HOLE, MONSTER_REBORN,
    MYSTICAL_SPACE_TYPHOON, BOOK_OF_MOON,
    # Yugi's traps
    MIRROR_FORCE, MAGIC_CYLINDER,
    # Kaiba's spells
    POLYMERIZATION, FLUTE_OF_SUMMONING_DRAGON, ENEMY_CONTROLLER, COST_DOWN,
    # Kaiba's traps
    NEGATE_ATTACK, RING_OF_DESTRUCTION, CRUSH_CARD_VIRUS,
    INTERDIMENSIONAL_MATTER_TRANSPORTER,
]}


# =============================================================================
# Pre-built Decks (40 cards each)
# =============================================================================

YUGI_DECK = (
    [DARK_MAGICIAN] * 2 + [DARK_MAGICIAN_GIRL] * 2 + [KURIBOH] * 3 +
    [SUMMONED_SKULL] * 2 + [CELTIC_GUARDIAN] * 3 + [FERAL_IMP] * 3 +
    [GIANT_SOLDIER] * 3 + [BUSTER_BLADER] * 1 + [MARSHMALLON] * 3 +
    [GAMMA_THE_MAGNET_WARRIOR] * 3 + [BETA_THE_MAGNET_WARRIOR] * 3 +
    [SWORDS_OF_REVEALING_LIGHT] * 1 + [DARK_HOLE] * 1 + [MONSTER_REBORN] * 1 +
    [MYSTICAL_SPACE_TYPHOON] * 3 + [BOOK_OF_MOON] * 2 +
    [MIRROR_FORCE] * 2 + [MAGIC_CYLINDER] * 2
)

# Nothing in play can summon from the Extra Deck.
YUGI_EXTRA_DECK = []

KAIBA_DECK = (
    [BLUE_EYES_WHITE_DRAGON] * 3 + [LORD_OF_D] * 2 + [LA_JINN] * 3 +
    [SAGGI_THE_DARK_CLOWN] * 3 + [JUDGE_MAN] * 2 + [KAISER_SEA_HORSE] * 3 +
    [BLADE_KNIGHT] * 3 + [X_HEAD_CANNON] * 3 + [Y_DRAGON_HEAD] * 3 +
    [Z_METAL_TANK] * 3 +
    [POLYMERIZATION] * 2 + [FLUTE_OF_SUMMONING_DRAGON] * 1 +
    [ENEMY_CONTROLLER] * 2 + [COST_DOWN] * 1 +
    [NEGATE_ATTACK] * 2 + [RING_OF_DESTRUCTION] * 2 +
    [CRUSH_CARD_VIRUS] * 1 + [INTERDIMENSIONAL_MATTER_TRANSPORTER] * 1
)

KAIBA_EXTRA_DECK = []
