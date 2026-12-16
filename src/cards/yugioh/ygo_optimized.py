"""
Yu-Gi-Oh! Optimized Decks

Four competitive archetypes built from classic YGO formats:
- Goat Control (2005 meta: flip effects, heavy removal, BLS)
- Monarch Control (tribute summon value engines)
- Chain Burn (direct damage spells/traps, stall walls)
- Dragon Beatdown (dragon beaters with type support)

Each deck includes AI_STRATEGY hints for the YugiohAIAdapter.
"""

# A card the Starter or Classic set also holds is defined there once; its name
# is bound here by import.
from src.cards.yugioh.ygo_classic import (
    BLUE_EYES_WHITE_DRAGON, BOOK_OF_MOON, ENEMY_CONTROLLER, MAGIC_CYLINDER, MARSHMALLON,
    RING_OF_DESTRUCTION, _battle_indestructible_setup,
)
from src.cards.yugioh.ygo_starter import (
    BREAKER_THE_MAGICAL_WARRIOR, CALL_OF_THE_HAUNTED, DARK_HOLE, LUSTER_DRAGON, MAGICIAN_OF_FAITH,
    MAN_EATER_BUG, MIRROR_FORCE, MONSTER_REBORN, MYSTICAL_SPACE_TYPHOON, SAKURETSU_ARMOR,
    SOLEMN_JUDGMENT, SPEAR_DRAGON, SWORDS_OF_REVEALING_LIGHT, MOUNTAIN_FIELD as MOUNTAIN,
    YgoActivation, discard_for_cost, equip_link, give_back, hand_options, has_monster_room,
    opponents_attack_position_monster, own_graveyard_monster_with_room, picked_ignition_effect,
    put_in_monster_zone, sent_from_field_to_graveyard, spell_or_trap_on_field,
)
from src.engine.game import make_ygo_monster, make_ygo_spell, make_ygo_trap
from src.engine.types import (
    CardType, Event, EventType, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, ZoneType, new_id,
)
from src.engine.yugioh_helpers import (
    destroy_all_monsters,
    revive_from_graveyard, destroy_spell_trap,
    make_ygo_summon_trigger,
    make_ygo_standby_trigger, make_ygo_battle_damage_trigger,
    emit_lp_change,
    get_ygo_atk,
)
from src.engine.yugioh_turn import YgoTarget


# =============================================================================
# Helpers for YGO_DESTROY / YGO_SEND_TO_GY effect-family wiring
# =============================================================================

def _opp_monster_ids(state, controller: str) -> list[str]:
    """All opponent monster object IDs (skips empty slots)."""
    ids = []
    for pid in state.players:
        if pid == controller:
            continue
        zone = state.zones.get(f"monster_zone_{pid}")
        if not zone:
            continue
        for oid in zone.objects:
            if oid is not None:
                ids.append(oid)
    return ids


def _opp_spell_trap_ids(state, controller: str) -> list[str]:
    """All opponent spell/trap object IDs (skips empty slots, includes field spell)."""
    ids = []
    for pid in state.players:
        if pid == controller:
            continue
        for key in (f"spell_trap_zone_{pid}", f"field_spell_zone_{pid}"):
            zone = state.zones.get(key)
            if not zone:
                continue
            for oid in zone.objects:
                if oid is not None:
                    ids.append(oid)
    return ids


def _all_field_monsters(state) -> list[str]:
    ids = []
    for pid in state.players:
        zone = state.zones.get(f"monster_zone_{pid}")
        if not zone:
            continue
        for oid in zone.objects:
            if oid is not None:
                ids.append(oid)
    return ids


def _all_field_spell_traps(state) -> list[str]:
    ids = []
    for pid in state.players:
        for key in (f"spell_trap_zone_{pid}", f"field_spell_zone_{pid}"):
            zone = state.zones.get(key)
            if not zone:
                continue
            for oid in zone.objects:
                if oid is not None:
                    ids.append(oid)
    return ids


# =============================================================================
# Shared Staples (used across multiple decks)
# =============================================================================

def _pot_of_greed_resolve(event, state):
    """Draw 2 cards."""
    from src.engine.yugioh_helpers import draw_cards
    pid = event.payload.get('player')
    if not pid:
        return []
    return draw_cards(state, pid, 2)

POT_OF_GREED = make_ygo_spell(
    "Pot of Greed", ygo_spell_type="Normal",
    text="Draw 2 cards.",
    resolve=_pot_of_greed_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/55144522.jpg",
)

def _graceful_charity_resolve(event, state):
    """Draw 3 cards, then discard 2.

    Phase 4: after the draw 3, controller picks WHICH 2 cards in hand to
    discard. Humans get a PendingChoice over their full hand (the discard
    choice is the strategic moment in Graceful Charity — pitch threats vs
    answers); AI heuristic preserves the old "last 2 drawn" behavior.
    """
    from src.engine.pending_choice_helpers import create_choice_and_resolve
    from src.engine.yugioh_helpers import draw_cards

    events = []
    pid = event.payload.get('player')
    if not pid:
        return events
    deck = state.zones.get(f"library_{pid}")
    hand = state.zones.get(f"hand_{pid}")
    if not deck or not hand:
        return events
    # Draw 3 — emits YGO_DRAW per card so triggers fire
    draw_events = draw_cards(state, pid, 3)
    events.extend(draw_events)

    # Discard 2 — true player choice. Hand may be smaller than 2 after draws
    # (small decks / mid-game), so cap.
    if not hand.objects:
        return events
    want = min(2, len(hand.objects))

    options = []
    for cid in hand.objects:
        cobj = state.objects.get(cid)
        if cobj is None or cobj.card_def is None:
            continue
        cdef = cobj.card_def
        atk = getattr(cdef, 'atk', None)
        df = getattr(cdef, 'def_', None) if hasattr(cdef, 'def_') else getattr(cdef, 'defense', None)
        spell_type = getattr(cdef, 'ygo_spell_type', None)
        trap_type = getattr(cdef, 'ygo_trap_type', None)
        if atk is not None and df is not None:
            desc = f"Monster · {atk}/{df}"
        elif spell_type:
            desc = f"Spell · {spell_type}"
        elif trap_type:
            desc = f"Trap · {trap_type}"
        else:
            desc = ""
        options.append({"id": cid, "label": cobj.name, "description": desc})

    if not options:
        return events

    source_id = event.payload.get('card_id') or ''
    # Old behavior: discard the last 2 in hand (typically the 2 last drawn).
    top_ids = list(hand.objects[-want:])

    def _resolve_handler(choice, selected, st):
        picked: list[str] = []
        for entry in selected or []:
            if isinstance(entry, dict):
                eid = entry.get("id")
                if eid is not None:
                    picked.append(eid)
            else:
                picked.append(entry)
        picked = picked[:want]

        hd = st.zones.get(f"hand_{pid}")
        graveyard = st.zones.get(f"graveyard_{pid}")
        if hd is None or graveyard is None:
            return []
        out: list[Event] = []
        for cid in picked:
            if cid not in hd.objects:
                continue
            hd.objects.remove(cid)
            graveyard.objects.append(cid)
            obj = st.objects.get(cid)
            if obj is not None:
                obj.zone = ZoneType.GRAVEYARD
            out.append(Event(type=EventType.DISCARD,
                             payload={'player': pid, 'card_id': cid}))
        return out

    events.extend(create_choice_and_resolve(
        state,
        choice_type="target",
        player_id=pid,
        prompt=f"Discard {want} card(s) from your hand.",
        options=options,
        source_id=source_id,
        min_choices=want,
        max_choices=want,
        handler=_resolve_handler,
        heuristic_pick=top_ids,
    ))
    return events

GRACEFUL_CHARITY = make_ygo_spell(
    "Graceful Charity", ygo_spell_type="Normal",
    text="Draw 3 cards, then discard 2.",
    resolve=_graceful_charity_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/79571449.jpg",
)

def _heavy_storm_resolve(event, state):
    """Destroy all Spell/Trap Cards on the field (event-API)."""
    targets = _all_field_spell_traps(state)
    # Heavy Storm itself is mid-resolution and lives outside the field, so the
    # source_id is the card id from the event payload (already resolving).
    if not targets:
        return []
    return [Event(
        type=EventType.YGO_DESTROY,
        payload={'target_ids': targets, 'source_id': event.payload.get('card_id'),
                 'reason': 'effect'},
    )]

HEAVY_STORM = make_ygo_spell(
    "Heavy Storm", ygo_spell_type="Normal",
    text="Destroy all Spell and Trap Cards on the field.",
    resolve=_heavy_storm_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/19613556.jpg",
)

def _raigeki_resolve(event, state):
    """Destroy all monsters your opponent controls (event-API)."""
    pid = event.payload.get('player')
    if not pid:
        return []
    targets = _opp_monster_ids(state, pid)
    if not targets:
        return []
    return [Event(
        type=EventType.YGO_DESTROY,
        payload={'target_ids': targets, 'source_id': event.payload.get('card_id'),
                 'reason': 'effect'},
    )]

RAIGEKI = make_ygo_spell(
    "Raigeki", ygo_spell_type="Normal",
    text="Destroy all monsters your opponent controls.",
    resolve=_raigeki_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/12580477.jpg",
)

def _premature_burial_resolve(event, state):
    """Pay 800 LP; Special Summon 1 monster from your GY."""
    events = []
    pid = event.payload.get('player')
    targets = event.payload.get('targets', [])
    if not pid or not targets:
        return events
    player = state.players.get(pid)
    if player:
        player.lp = max(0, player.lp - 800)
        if player.lp <= 0:
            player.has_lost = True
        events.append(Event(type=EventType.YGO_LP_CHANGE,
                            payload={'player': pid, 'amount': -800, 'source': 'Premature Burial'}))
    events.extend(revive_from_graveyard(state, pid, targets[0]))
    return events

PREMATURE_BURIAL = make_ygo_spell(
    "Premature Burial", ygo_spell_type="Equip",
    text="Pay 800 LP; Special Summon 1 monster from your GY in ATK Position.",
    resolve=_premature_burial_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/70828912.jpg",
)

PREMATURE_BURIAL.target_requirements = [
    YgoTarget("a monster in your Graveyard, with room", own_graveyard_monster_with_room)]

def _nobleman_resolve(event, state):
    """Destroy the targeted face-down monster and banish it."""
    events = []
    for obj_id in (event.payload.get('targets') or [])[:1]:
        obj = state.objects.get(obj_id)
        if not obj or not obj.state.face_down:
            continue
        # Remove from current zone (slotted)
        for zone in state.zones.values():
            if obj_id in zone.objects:
                for i, oid in enumerate(zone.objects):
                    if oid == obj_id:
                        zone.objects[i] = None
                        break
                break
        banished = state.zones.get(f"banished_{obj.owner}")
        if banished:
            banished.objects.append(obj_id)
        else:
            gy = state.zones.get(f"graveyard_{obj.owner}")
            if gy:
                gy.objects.append(obj_id)
        obj.zone = ZoneType.EXILE
        obj.state.face_down = False
        events.append(Event(type=EventType.YGO_DESTROY,
                            payload={'card_id': obj_id, 'card_name': obj.name}))
    return events

NOBLEMAN_OF_CROSSOUT = make_ygo_spell(
    "Nobleman of Crossout", ygo_spell_type="Normal",
    text="Destroy 1 face-down monster and banish it.",
    resolve=_nobleman_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/71044499.jpg",
)


def _face_down_monster_on_field(state, player_id, obj) -> bool:
    return obj.zone == ZoneType.MONSTER_ZONE and obj.state.face_down


NOBLEMAN_OF_CROSSOUT.target_requirements = [YgoTarget("a face-down monster on the field", _face_down_monster_on_field)]

def _torrential_resolve(event, state):
    """Destroy all monsters on the field."""
    return destroy_all_monsters(state)

TORRENTIAL_TRIBUTE = make_ygo_trap(
    "Torrential Tribute", ygo_trap_type="Normal",
    text="When a monster is Summoned: Destroy all monsters on the field.",
    resolve=_torrential_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/53582587.jpg",
)

def _bottomless_resolve(event, state):
    """Destroy and banish the attacking/summoned monster with 1500+ ATK."""
    events = []
    target_id = (event.payload.get('targets') or [None])[0]
    if target_id:
        obj = state.objects.get(target_id)
        if obj:
            # Remove from slotted zone (monster_zone) — set slot to None
            for zone in state.zones.values():
                if target_id in zone.objects:
                    for i, oid in enumerate(zone.objects):
                        if oid == target_id:
                            zone.objects[i] = None
                            break
                    break
            banished = state.zones.get(f"banished_{obj.owner}")
            if banished:
                banished.objects.append(target_id)
            else:
                gy = state.zones.get(f"graveyard_{obj.owner}")
                if gy:
                    gy.objects.append(target_id)
            obj.zone = ZoneType.EXILE
            obj.state.face_down = False
            events.append(Event(type=EventType.YGO_DESTROY,
                                payload={'card_id': target_id, 'card_name': obj.name}))
    return events

BOTTOMLESS_TRAP_HOLE = make_ygo_trap(
    "Bottomless Trap Hole", ygo_trap_type="Normal",
    text="When a monster with 1500+ ATK is Summoned: Destroy and banish it.",
    resolve=_bottomless_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/29401950.jpg",
)


def _face_up_monster_with_1500_atk(state, player_id, obj) -> bool:
    return (obj.zone == ZoneType.MONSTER_ZONE and not obj.state.face_down
            and get_ygo_atk(obj, state) >= 1500)


BOTTOMLESS_TRAP_HOLE.target_requirements = [
    YgoTarget("a face-up monster with 1500 or more ATK", _face_up_monster_with_1500_atk)]

def _dimensional_prison_resolve(event, state):
    """Banish the attacking monster."""
    return _bottomless_resolve(event, state)

DIMENSIONAL_PRISON = make_ygo_trap(
    "Dimensional Prison", ygo_trap_type="Normal",
    text="When an opponent's monster declares an attack: Banish it.",
    resolve=_dimensional_prison_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/70342110.jpg",
)
DIMENSIONAL_PRISON.target_requirements = [
    YgoTarget("a face-up Attack Position monster your opponent controls", opponents_attack_position_monster)]


# =============================================================================
# DECK 1: Goat Control
# =============================================================================

BLACK_LUSTER_SOLDIER = make_ygo_monster(
    "Black Luster Soldier - Envoy of the Beginning", atk=3000, def_val=2500, level=8,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Warrior"},
    text="Must be Special Summoned by banishing 1 LIGHT and 1 DARK from your GY. Banish 1 monster, or attack twice if it destroys a monster.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/72989439.jpg",
)

def _airknight_setup(obj, state):
    """When this card inflicts battle damage: Draw 1 card."""
    def effect_fn(o, event, state):
        deck = state.zones.get(f"library_{o.controller}")
        hand = state.zones.get(f"hand_{o.controller}")
        if not deck or not hand or not deck.objects:
            return []
        card_id = deck.objects.pop(0)
        hand.objects.append(card_id)
        cobj = state.objects.get(card_id)
        if cobj:
            cobj.zone = ZoneType.HAND
        return [Event(type=EventType.YGO_DRAW,
                      payload={'player': o.controller, 'count': 1,
                               'source': 'Airknight Parshath'})]
    return [make_ygo_battle_damage_trigger(obj, effect_fn)]


AIRKNIGHT_PARSHATH = make_ygo_monster(
    "Airknight Parshath", atk=1900, def_val=1400, level=5,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Fairy"},
    text="Piercing battle damage. When this card inflicts battle damage: Draw 1 card.",
    setup_interceptors=_airknight_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/18036057.jpg",
)

def _virus_options(state, player_id, card) -> list[list[str]]:
    """Tribe-Infecting Virus discards any card in its controller's hand."""
    return hand_options(state, player_id, card)


def _virus_refusal(state, player_id, card, targets) -> str | None:
    options = _virus_options(state, player_id, card)
    if not options:
        return "Tribe-Infecting Virus needs a card in your hand."
    if targets and list(targets) not in options:
        return "Tribe-Infecting Virus discards a card from your hand."
    return None


def _virus_effect(o, st, player_id, picks) -> list[Event]:
    """Discard the picked card; declare the Type the opponent's face-up monsters hold most (ties
    by name; the card's own pick); destroy every face-up monster of that Type, on both sides."""
    events = [discard_for_cost(st, player_id, picks[0])]
    counts: dict[str, int] = {}
    for mid in _opp_monster_ids(st, player_id):
        mobj = st.objects.get(mid)
        if not mobj or mobj.state.face_down or not mobj.card_def:
            continue
        for sub in (mobj.card_def.characteristics.subtypes or set()):
            counts[sub] = counts.get(sub, 0) + 1
    if not counts:
        return events
    declared = min(counts, key=lambda sub: (-counts[sub], sub))
    targets: list[str] = []
    for mid in _all_field_monsters(st):
        mobj = st.objects.get(mid)
        if not mobj or mobj.state.face_down or not mobj.card_def:
            continue
        if declared in (mobj.card_def.characteristics.subtypes or set()):
            targets.append(mid)
    if targets:
        events.append(Event(
            type=EventType.YGO_DESTROY,
            payload={'target_ids': targets, 'source_id': o.id,
                     'reason': 'effect', 'declared_type': declared},
        ))
    return events


def _tribe_infecting_virus_setup(obj, state):
    return [picked_ignition_effect(obj, _virus_effect)]


TRIBE_INFECTING_VIRUS = make_ygo_monster(
    "Tribe-Infecting Virus", atk=1600, def_val=1000, level=4,
    attribute="WATER", ygo_monster_type="Effect",
    subtypes={"Aqua"},
    text="Discard 1 card, declare a Type: Destroy all face-up monsters of that Type.",
    setup_interceptors=_tribe_infecting_virus_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/33184167.jpg",
)
TRIBE_INFECTING_VIRUS.ygo_activation = YgoActivation(_virus_options, _virus_refusal)

SINISTER_SERPENT = make_ygo_monster(
    "Sinister Serpent", atk=300, def_val=250, level=1,
    attribute="WATER", ygo_monster_type="Effect",
    subtypes={"Reptile"},
    text="During your Standby Phase, if this card is in your GY: Add it to your hand.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/8131171.jpg",
)

DD_WARRIOR_LADY = make_ygo_monster(
    "D.D. Warrior Lady", atk=1500, def_val=1600, level=4,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Warrior"},
    text="After damage calculation with an opponent's monster: Banish both this card and that monster.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/7572887.jpg",
)

def _search_atk_at_most(state, controller: str, atk_threshold: int) -> list[Event]:
    """Search the controller's library for a monster with ATK <= threshold, add to hand."""
    library = state.zones.get(f"library_{controller}")
    hand = state.zones.get(f"hand_{controller}")
    if not library or not hand:
        return []
    for cid in list(library.objects):
        obj = state.objects.get(cid)
        if not obj or not obj.card_def:
            continue
        if CardType.YGO_MONSTER not in obj.card_def.characteristics.types:
            continue
        if (getattr(obj.card_def, 'atk', 0) or 0) <= atk_threshold:
            library.objects.remove(cid)
            hand.objects.append(cid)
            obj.zone = ZoneType.HAND
            return [Event(type=EventType.YGO_DRAW,
                          payload={'player': controller, 'card_id': cid,
                                   'card_name': obj.name, 'source': 'search'})]
    return []


def _sangan_setup(obj, state):
    """When sent from the field to the GY: search a monster with ATK <= 1500."""
    def effect_fn(o, st):
        # Only fire when send-from-field; the trigger filter below restricts to
        # YGO_SENT_TO_GY events whose ``from_zone`` is the monster zone.
        return _search_atk_at_most(st, o.controller, 1500)

    def _filter(event, state):
        if event.type not in (EventType.YGO_SENT_TO_GY, EventType.YGO_SEND_TO_GY,
                              EventType.YGO_DESTROYED, EventType.YGO_DESTROY):
            return False
        # Must be this card going to GY
        return sent_from_field_to_graveyard(obj, event, state)

    from src.engine.types import (
        Interceptor, InterceptorPriority, InterceptorAction,
        InterceptorResult, new_id,
    )

    def _handler(event, state):
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=effect_fn(obj, state),
        )

    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT, filter=_filter, handler=_handler,
        duration='forever', uses_remaining=1,
    )]


SANGAN = make_ygo_monster(
    "Sangan", atk=1000, def_val=600, level=3,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Fiend"},
    text="If this card is sent from the field to the GY: Add 1 monster with 1500 or less ATK from your Deck to your hand.",
    setup_interceptors=_sangan_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/26202165.jpg",
)

def _ss_attribute_from_deck(state, controller: str, attribute: str, atk_threshold: int,
                            subtype: str | None = None) -> list[Event]:
    """SS the first matching monster from controller's library (face-up ATK)."""
    library = state.zones.get(f"library_{controller}")
    if not library:
        return []
    target_cid = None
    for cid in list(library.objects):
        obj = state.objects.get(cid)
        if not obj or not obj.card_def:
            continue
        if CardType.YGO_MONSTER not in obj.card_def.characteristics.types:
            continue
        cd = obj.card_def
        if getattr(cd, 'attribute', None) != attribute:
            continue
        if (getattr(cd, 'atk', 0) or 0) > atk_threshold:
            continue
        if subtype is not None and subtype not in (cd.characteristics.subtypes or set()):
            continue
        target_cid = cid
        break
    if target_cid is None:
        return []
    # Find empty monster slot
    zone = state.zones.get(f"monster_zone_{controller}")
    if not zone:
        return []
    slot = None
    for i in range(5):
        if i >= len(zone.objects) or zone.objects[i] is None:
            slot = i
            break
    if slot is None and len(zone.objects) < 5:
        slot = len(zone.objects)
    if slot is None:
        return []
    # Remove from library and place
    library.objects.remove(target_cid)
    while len(zone.objects) <= slot:
        zone.objects.append(None)
    zone.objects[slot] = target_cid
    obj = state.objects.get(target_cid)
    if obj is not None:
        obj.zone = ZoneType.MONSTER_ZONE
        obj.controller = controller
        obj.state.ygo_position = 'face_up_atk'
        obj.state.face_down = False
    return [Event(type=EventType.YGO_SPECIAL_SUMMON,
                  payload={'player': controller, 'card_id': target_cid,
                           'card_name': obj.name if obj else '',
                           'summon_type': 'recruiter'})]


def _ss_subtype_from_deck(state, controller: str, subtype: str, atk_threshold: int) -> list[Event]:
    """SS the first matching subtype from controller's library."""
    library = state.zones.get(f"library_{controller}")
    if not library:
        return []
    target_cid = None
    for cid in list(library.objects):
        obj = state.objects.get(cid)
        if not obj or not obj.card_def:
            continue
        if CardType.YGO_MONSTER not in obj.card_def.characteristics.types:
            continue
        cd = obj.card_def
        if subtype not in (cd.characteristics.subtypes or set()):
            continue
        if (getattr(cd, 'atk', 0) or 0) > atk_threshold:
            continue
        target_cid = cid
        break
    if target_cid is None:
        return []
    zone = state.zones.get(f"monster_zone_{controller}")
    if not zone:
        return []
    slot = None
    for i in range(5):
        if i >= len(zone.objects) or zone.objects[i] is None:
            slot = i
            break
    if slot is None and len(zone.objects) < 5:
        slot = len(zone.objects)
    if slot is None:
        return []
    library.objects.remove(target_cid)
    while len(zone.objects) <= slot:
        zone.objects.append(None)
    zone.objects[slot] = target_cid
    obj = state.objects.get(target_cid)
    if obj is not None:
        obj.zone = ZoneType.MONSTER_ZONE
        obj.controller = controller
        obj.state.ygo_position = 'face_up_atk'
        obj.state.face_down = False
    return [Event(type=EventType.YGO_SPECIAL_SUMMON,
                  payload={'player': controller, 'card_id': target_cid,
                           'card_name': obj.name if obj else '',
                           'summon_type': 'recruiter'})]


def _battle_destroyed_filter(obj, event, state):
    """Match if obj was destroyed by battle in this event."""
    if event.type not in (EventType.YGO_DESTROY, EventType.YGO_DESTROYED):
        return False
    target_ids = event.payload.get('target_ids') or []
    if target_ids and obj.id not in target_ids:
        return False
    if not target_ids and event.payload.get('card_id') != obj.id:
        return False
    # The combat manager destroys by battle with reason='battle'; a destroy with
    # no reason is an effect's (Dark Hole's notification carries none).
    return event.payload.get('reason') == 'battle'


def _mystic_tomato_setup(obj, state):
    """When destroyed by battle: SS 1 DARK monster with 1500 or less ATK from Deck."""
    def effect_fn(o, st):
        return _ss_attribute_from_deck(st, o.controller, 'DARK', 1500)

    from src.engine.types import (
        Interceptor, InterceptorPriority, InterceptorAction,
        InterceptorResult, new_id,
    )

    def _handler(event, state):
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=effect_fn(obj, state),
        )

    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=lambda e, s: _battle_destroyed_filter(obj, e, s),
        handler=_handler, duration='forever', uses_remaining=1,
    )]


MYSTIC_TOMATO = make_ygo_monster(
    "Mystic Tomato", atk=1400, def_val=1100, level=4,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Plant"},
    text="When destroyed by battle: Special Summon 1 DARK monster with 1500 or less ATK from your Deck.",
    setup_interceptors=_mystic_tomato_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/83011278.jpg",
)

def _dekoichi_flip(obj, state):
    """FLIP: Draw 1 card."""
    events = []
    pid = obj.controller
    deck = state.zones.get(f"library_{pid}")
    hand = state.zones.get(f"hand_{pid}")
    if deck and hand and deck.objects:
        card_id = deck.objects.pop(0)
        hand.objects.append(card_id)
        c = state.objects.get(card_id)
        if c:
            c.zone = ZoneType.HAND
        events.append(Event(type=EventType.DRAW,
                            payload={'player': pid, 'card_id': card_id}))
    return events

DEKOICHI = make_ygo_monster(
    "Dekoichi the Battlechanted Locomotive", atk=1400, def_val=1000, level=4,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Machine"},
    text="FLIP: Draw 1 card.",
    flip_effect=_dekoichi_flip,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/87621407.jpg",
)

def _spirit_reaper_setup(obj, state):
    """When this card inflicts battle damage: opponent discards 1 random card."""
    def effect_fn(o, event, state):
        events = []
        # Identify defender (the player who took damage).
        defender = event.payload.get('defender_player') or event.payload.get('target_player')
        if not defender:
            for pid in state.players:
                if pid != o.controller:
                    defender = pid
                    break
        if not defender:
            return events
        hand = state.zones.get(f"hand_{defender}")
        gy = state.zones.get(f"graveyard_{defender}")
        if not hand or not gy or not hand.objects:
            return events
        cid = hand.objects.pop()
        gy.objects.append(cid)
        cobj = state.objects.get(cid)
        if cobj:
            cobj.zone = ZoneType.GRAVEYARD
        events.append(Event(type=EventType.YGO_SEND_TO_GY,
                            payload={'card_id': cid, 'reason': 'spirit_reaper_discard',
                                     'player': defender, 'source': 'Spirit Reaper',
                                     'from_zone': f"hand_{defender}"}))
        return events
    return [make_ygo_battle_damage_trigger(obj, effect_fn)]


SPIRIT_REAPER = make_ygo_monster(
    "Spirit Reaper", atk=300, def_val=200, level=3,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Zombie"},
    text="Cannot be destroyed by battle. When this card inflicts battle damage: Opponent discards 1 random card.",
    # Merged during recovery: Spirit Reaper needs BOTH the discard-on-battle-damage
    # effect and battle-indestructibility (two YGO commits each wired one half).
    setup_interceptors=lambda obj, state: (
        _spirit_reaper_setup(obj, state) + _battle_indestructible_setup(obj, state)
    ),
    image_url="https://images.ygoprodeck.com/images/cards_cropped/23205979.jpg",
)

def _opponents_face_up_monster_with_room(state, player_id, obj) -> bool:
    """A face-up monster ``player_id``'s opponent controls, while ``player_id`` has a free Monster
    Zone slot to take it to (Brain Control, Snatch Steal)."""
    return (obj.zone == ZoneType.MONSTER_ZONE and obj.controller != player_id and not obj.state.face_down
            and has_monster_room(state, player_id))


def _snatch_steal_resolve(event, state):
    """Take control of the target; the turn manager then equips Snatch Steal to it
    (``equipped_to``), and Snatch Steal remembers who controlled it (``control_from``)."""
    target = state.objects.get((event.payload.get('targets') or [None])[0] or '')
    player_id = event.payload.get('player')
    snatch = state.objects.get(event.payload.get('card_id') or '')
    if not (target and snatch) or not _opponents_face_up_monster_with_room(state, player_id, target):
        return []
    snatch.state.control_from = target.controller
    put_in_monster_zone(state, target.id, player_id)
    return []


def _snatch_steal_ends(snatch, state, monster_id) -> list[Event]:
    """Snatch Steal left the field: the monster goes back to the player it was taken from."""
    before = getattr(snatch.state, 'control_from', None)
    snatch.state.control_from = None
    return give_back(state, monster_id, snatch.controller, before) if before else []


def _snatch_steal_setup(obj, state):
    """While Snatch Steal equips the monster it took: its owner gains 1000 LP in each of their
    Standby Phases; the link (``equip_link``) gives the monster back when Snatch Steal leaves the
    field, and sends Snatch Steal to the Graveyard when the monster leaves it."""
    def _filter(event, state):
        if event.type != EventType.PHASE_CHANGE or event.payload.get('phase') != 'standby':
            return False
        target = state.objects.get(getattr(obj.state, 'equipped_to', None) or '')
        return (obj.zone == ZoneType.SPELL_TRAP_ZONE and target is not None
                and target.zone == ZoneType.MONSTER_ZONE and event.payload.get('player') == target.owner)

    def _handler(event, state):
        owner = state.objects[obj.state.equipped_to].owner
        return InterceptorResult(action=InterceptorAction.REACT,
                                 new_events=emit_lp_change(owner, +1000, "Snatch Steal"))

    return [
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.REACT, filter=_filter, handler=_handler,
                    duration='forever'),
        equip_link(obj, _snatch_steal_ends),
    ]


SNATCH_STEAL = make_ygo_spell(
    "Snatch Steal", ygo_spell_type="Equip",
    text="Take control of 1 opponent's face-up monster. Its owner gains 1000 LP each of their Standby Phases.",
    resolve=_snatch_steal_resolve,
    setup_interceptors=_snatch_steal_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/45986603.jpg",
)
SNATCH_STEAL.target_requirements = [
    YgoTarget("a face-up monster your opponent controls, with room", _opponents_face_up_monster_with_room)]

GOAT_CONTROL_DECK = (
    [BLACK_LUSTER_SOLDIER] * 1 +
    [AIRKNIGHT_PARSHATH] * 1 +
    [TRIBE_INFECTING_VIRUS] * 1 +
    [DD_WARRIOR_LADY] * 1 +
    [BREAKER_THE_MAGICAL_WARRIOR] * 1 +
    [MYSTIC_TOMATO] * 2 +
    [SANGAN] * 1 +
    [SINISTER_SERPENT] * 1 +
    [SPIRIT_REAPER] * 1 +
    [MAGICIAN_OF_FAITH] * 1 +
    [DEKOICHI] * 2 +
    [MAN_EATER_BUG] * 1 +
    # Spells (15)
    [POT_OF_GREED] * 1 +
    [GRACEFUL_CHARITY] * 1 +
    [HEAVY_STORM] * 1 +
    [DARK_HOLE] * 1 +
    [MONSTER_REBORN] * 1 +
    [PREMATURE_BURIAL] * 1 +
    [SNATCH_STEAL] * 1 +
    [NOBLEMAN_OF_CROSSOUT] * 1 +
    [MYSTICAL_SPACE_TYPHOON] * 1 +
    [BOOK_OF_MOON] * 2 +
    [SWORDS_OF_REVEALING_LIGHT] * 1 +
    [RAIGEKI] * 1 +
    # Traps (11)
    [MIRROR_FORCE] * 1 +
    [TORRENTIAL_TRIBUTE] * 1 +
    [RING_OF_DESTRUCTION] * 1 +
    [SAKURETSU_ARMOR] * 2 +
    [CALL_OF_THE_HAUNTED] * 1 +
    [BOTTOMLESS_TRAP_HOLE] * 1 +
    [SOLEMN_JUDGMENT] * 1 +
    [MAGIC_CYLINDER] * 1 +
    [DIMENSIONAL_PRISON] * 2 +
    # Extra monsters to fill 40
    [MYSTIC_TOMATO] * 1 +
    [DD_WARRIOR_LADY] * 1
)
GOAT_CONTROL_EXTRA = []

GOAT_CONTROL_STRATEGY = {
    'name': 'Goat Control',
    'archetype': 'Control',
    'description': 'The legendary 2005 Goat Format deck. Grind opponents out with flip effects, heavy removal, and card advantage. BLS is your finisher.',
    'priorities': [
        'Set flip monsters (Dekoichi, Man-Eater Bug, Magician of Faith) for card advantage',
        'Save Raigeki/Dark Hole for when opponent overextends with multiple monsters',
        'Use Book of Moon defensively to stop big attackers',
        'BLS is the finisher — protect it and summon when you have board control',
        'Heavy Storm when opponent has 2+ backrow',
        'Nobleman of Crossout face-down monsters to deny flip effects',
        'Spirit Reaper can stall indefinitely against big monsters',
    ],
    'summon_priority': ['Black Luster Soldier - Envoy of the Beginning', 'Airknight Parshath',
                        'Tribe-Infecting Virus', 'D.D. Warrior Lady', 'Breaker the Magical Warrior',
                        'Mystic Tomato'],
    'set_priority': ['Dekoichi the Battlechanted Locomotive', 'Man-Eater Bug', 'Magician of Faith',
                     'Sangan', 'Sinister Serpent'],
}


# =============================================================================
# DECK 2: Monarch Control
# =============================================================================

def _mobius_setup(obj, state):
    """When Tribute Summoned: Destroy up to 2 Spell/Trap Cards on the field."""
    def effect_fn(o, st):
        # Prefer opponent's S/T; fall back to ours if none.
        targets = _opp_spell_trap_ids(st, o.controller)[:2]
        if not targets:
            targets = [tid for tid in _all_field_spell_traps(st)
                       if tid != o.id][:2]
        if not targets:
            return []
        return [Event(type=EventType.YGO_DESTROY,
                      payload={'target_ids': targets, 'source_id': o.id,
                               'reason': 'effect'})]

    def _filter(event, state):
        return (event.type == EventType.YGO_TRIBUTE_SUMMON
                and event.payload.get('card_id') == obj.id)

    from src.engine.types import (
        Interceptor, InterceptorPriority, InterceptorAction,
        InterceptorResult, new_id,
    )

    def _handler(event, state):
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=effect_fn(obj, state),
        )

    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT, filter=_filter, handler=_handler,
        duration='until_leaves',
    )]


MOBIUS_THE_FROST_MONARCH = make_ygo_monster(
    "Mobius the Frost Monarch", atk=2400, def_val=1000, level=6,
    attribute="WATER", ygo_monster_type="Effect",
    subtypes={"Aqua"},
    text="When Tribute Summoned: Destroy up to 2 Spell/Trap Cards on the field.",
    setup_interceptors=_mobius_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/4929256.jpg",
)

def _thestalos_setup(obj, state):
    """When Tribute Summoned: discard 1 random card from opp hand. If it was
    a monster, burn 100 × level."""
    def effect_fn(o, state):
        events = []
        # Only fire on Tribute Summon (level 6 Monarch — tribute on summon).
        opp = None
        for pid in state.players:
            if pid != o.controller:
                opp = pid
                break
        if not opp:
            return events
        hand = state.zones.get(f"hand_{opp}")
        gy = state.zones.get(f"graveyard_{opp}")
        if not hand or not gy or not hand.objects:
            return events
        cid = hand.objects.pop()
        gy.objects.append(cid)
        discarded = state.objects.get(cid)
        if discarded:
            discarded.zone = ZoneType.GRAVEYARD
        events.append(Event(type=EventType.YGO_SEND_TO_GY,
                            payload={'card_id': cid, 'reason': 'thestalos_discard',
                                     'player': opp, 'source': 'Thestalos', 'from_zone': f"hand_{opp}"}))
        # If it was a monster, burn 100 × level
        if discarded and discarded.card_def:
            is_monster = CardType.YGO_MONSTER in discarded.card_def.characteristics.types
            if is_monster:
                lvl = getattr(discarded.card_def, 'level', 0) or 0
                damage = 100 * lvl
                if damage > 0:
                    events.extend(emit_lp_change(opp, -damage, "Thestalos the Firestorm Monarch"))
        return events
    return [make_ygo_summon_trigger(obj, effect_fn)]


THESTALOS_THE_FIRESTORM_MONARCH = make_ygo_monster(
    "Thestalos the Firestorm Monarch", atk=2400, def_val=1000, level=6,
    attribute="FIRE", ygo_monster_type="Effect",
    subtypes={"Pyro"},
    text="When Tribute Summoned: Discard 1 random card from opponent's hand. If it was a Monster, inflict 100 x its Level as damage.",
    setup_interceptors=_thestalos_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/26205777.jpg",
)

def _zaborg_setup(obj, state):
    """When Tribute Summoned: Destroy 1 monster on the field (prefer opponent's highest ATK)."""
    def effect_fn(o, st):
        candidates = _opp_monster_ids(st, o.controller)
        # Highest-ATK opponent monster first
        def _atk(cid):
            mo = st.objects.get(cid)
            return getattr(mo.card_def, 'atk', 0) if mo and mo.card_def else 0
        candidates.sort(key=_atk, reverse=True)
        if not candidates:
            return []
        return [Event(type=EventType.YGO_DESTROY,
                      payload={'target_ids': candidates[:1], 'source_id': o.id,
                               'reason': 'effect'})]

    def _filter(event, state):
        return (event.type == EventType.YGO_TRIBUTE_SUMMON
                and event.payload.get('card_id') == obj.id)

    from src.engine.types import (
        Interceptor, InterceptorPriority, InterceptorAction,
        InterceptorResult, new_id,
    )

    def _handler(event, state):
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=effect_fn(obj, state),
        )

    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT, filter=_filter, handler=_handler,
        duration='until_leaves',
    )]


ZABORG_THE_THUNDER_MONARCH = make_ygo_monster(
    "Zaborg the Thunder Monarch", atk=2400, def_val=1000, level=5,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Thunder"},
    text="When Tribute Summoned: Destroy 1 monster on the field.",
    setup_interceptors=_zaborg_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/51945556.jpg",
)

def _caius_setup(obj, state):
    """When Tribute Summoned: Banish 1 card on the field. If it was a DARK
    monster, inflict 1000 damage to opponent.

    Auto-selects the highest-ATK opponent monster as the target (heuristic).
    """
    def effect_fn(o, state):
        events = []
        opp = None
        for pid in state.players:
            if pid != o.controller:
                opp = pid
                break
        if not opp:
            return events
        # Pick highest-ATK monster on opponent's field
        zone = state.zones.get(f"monster_zone_{opp}")
        if not zone:
            return events
        best_id = None
        best_atk = -1
        best_dark = False
        for i, oid in enumerate(zone.objects):
            if not oid:
                continue
            cobj = state.objects.get(oid)
            if not cobj or cobj.state.face_down:
                continue
            atk = getattr(cobj.card_def, 'atk', 0) or 0
            if atk > best_atk:
                best_atk = atk
                best_id = oid
                attr = getattr(cobj.card_def, 'attribute', '') if cobj.card_def else ''
                best_dark = (attr == 'DARK')
        if not best_id:
            return events
        # Banish target
        target = state.objects.get(best_id)
        if not target:
            return events
        for i, oid in enumerate(zone.objects):
            if oid == best_id:
                zone.objects[i] = None
                break
        banished = state.zones.get(f"banished_{target.owner}") or state.zones.get(f"graveyard_{target.owner}")
        if banished is not None:
            banished.objects.append(best_id)
        target.zone = ZoneType.EXILE if hasattr(ZoneType, 'EXILE') else ZoneType.GRAVEYARD
        target.state.ygo_position = None
        events.append(Event(type=EventType.YGO_BANISH,
                            payload={'card_id': best_id, 'card_name': target.name,
                                     'source': 'Caius'}))
        if best_dark:
            events.extend(emit_lp_change(opp, -1000, "Caius the Shadow Monarch"))
        return events
    return [make_ygo_summon_trigger(obj, effect_fn)]


CAIUS_THE_SHADOW_MONARCH = make_ygo_monster(
    "Caius the Shadow Monarch", atk=2400, def_val=1000, level=6,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Fiend"},
    text="When Tribute Summoned: Banish 1 card on the field. If it was a DARK monster, inflict 1000 damage.",
    setup_interceptors=_caius_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/9748752.jpg",
)

TREEBORN_FROG = make_ygo_monster(
    "Treeborn Frog", atk=100, def_val=100, level=1,
    attribute="WATER", ygo_monster_type="Effect",
    subtypes={"Aqua"},
    text="During your Standby Phase, if this card is in your GY and you control no Spell/Trap Cards: Special Summon this card.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/12538374.jpg",
)

SOUL_EXCHANGE = make_ygo_spell(
    "Soul Exchange", ygo_spell_type="Normal",
    text="Tribute 1 opponent's monster instead of your own for a Tribute Summon. You cannot conduct your Battle Phase this turn.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/68005187.jpg",
)

def _brain_control_resolve(event, state):
    """Pay 800 LP; take control of the targeted face-up monster the opponent controls.

    The control swap is approximated by setting ``obj.controller``; it does not end at the
    End Phase (left to future work)."""
    events = []
    pid = event.payload.get('player')
    if not pid:
        return events
    # Pay 800 LP first.
    events.extend(emit_lp_change(pid, -800, "Brain Control"))
    target_id = (event.payload.get('targets') or [None])[0]
    target = state.objects.get(target_id) if target_id else None
    if not target:
        return events
    # Move monster to controller's monster zone.
    src_zone = state.zones.get(f"monster_zone_{target.controller}")
    dst_zone = state.zones.get(f"monster_zone_{pid}")
    if src_zone and dst_zone:
        for i, oid in enumerate(src_zone.objects):
            if oid == target_id:
                src_zone.objects[i] = None
                break
        slot = None
        for k in range(5):
            if k >= len(dst_zone.objects) or dst_zone.objects[k] is None:
                slot = k
                break
        if slot is None and len(dst_zone.objects) < 5:
            slot = len(dst_zone.objects)
        if slot is not None:
            while len(dst_zone.objects) <= slot:
                dst_zone.objects.append(None)
            dst_zone.objects[slot] = target_id
            target.controller = pid
    return events


BRAIN_CONTROL = make_ygo_spell(
    "Brain Control", ygo_spell_type="Normal",
    text="Pay 800 LP; take control of 1 opponent's face-up monster until the End Phase.",
    resolve=_brain_control_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/87910978.jpg",
)


def _opponents_face_up_monster(state, player_id, obj) -> bool:
    return obj.zone == ZoneType.MONSTER_ZONE and obj.controller != player_id and not obj.state.face_down


BRAIN_CONTROL.target_requirements = [
    YgoTarget("a face-up monster your opponent controls", _opponents_face_up_monster)]

# Tribute fodder
CYBER_DRAGON = make_ygo_monster(
    "Cyber Dragon", atk=2100, def_val=1600, level=5,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Machine"},
    text="If your opponent controls a monster and you control no monsters: Special Summon this card from your hand.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/70095154.jpg",
)

GRAVEKEEPER_SPY = make_ygo_monster(
    "Gravekeeper's Spy", atk=1200, def_val=2000, level=4,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Spellcaster"},
    text="FLIP: Special Summon 1 'Gravekeeper's' monster with 1500 or less ATK from your Deck.",
    flip_effect=_dekoichi_flip,  # Simplified: draw 1 instead of SS
    image_url="https://images.ygoprodeck.com/images/cards_cropped/63695531.jpg",
)

MONARCH_DECK = (
    # Monarchs (8)
    [MOBIUS_THE_FROST_MONARCH] * 2 +
    [THESTALOS_THE_FIRESTORM_MONARCH] * 2 +
    [ZABORG_THE_THUNDER_MONARCH] * 2 +
    [CAIUS_THE_SHADOW_MONARCH] * 2 +
    # Tribute fodder / utility (12)
    [TREEBORN_FROG] * 2 +
    [CYBER_DRAGON] * 2 +
    [GRAVEKEEPER_SPY] * 2 +
    [SANGAN] * 1 +
    [SPIRIT_REAPER] * 1 +
    [MYSTIC_TOMATO] * 2 +
    [DD_WARRIOR_LADY] * 1 +
    [SINISTER_SERPENT] * 1 +
    # Spells (12)
    [SOUL_EXCHANGE] * 2 +
    [BRAIN_CONTROL] * 1 +
    [ENEMY_CONTROLLER] * 2 +
    [POT_OF_GREED] * 1 +
    [HEAVY_STORM] * 1 +
    [DARK_HOLE] * 1 +
    [MONSTER_REBORN] * 1 +
    [PREMATURE_BURIAL] * 1 +
    [MYSTICAL_SPACE_TYPHOON] * 1 +
    [NOBLEMAN_OF_CROSSOUT] * 1 +
    # Traps (8)
    [TORRENTIAL_TRIBUTE] * 1 +
    [MIRROR_FORCE] * 1 +
    [SAKURETSU_ARMOR] * 2 +
    [BOTTOMLESS_TRAP_HOLE] * 1 +
    [RING_OF_DESTRUCTION] * 1 +
    [SOLEMN_JUDGMENT] * 1 +
    [CALL_OF_THE_HAUNTED] * 1
)
MONARCH_EXTRA = []

MONARCH_STRATEGY = {
    'name': 'Monarch Control',
    'archetype': 'Tribute Control',
    'description': 'Tribute Summon powerful Monarchs that destroy cards on entry. Use Treeborn Frog and floaters as tribute fodder. Each Monarch removes a threat when summoned.',
    'priorities': [
        'Protect Treeborn Frog in the GY — it is free tribute fodder every turn',
        'Set Gravekeeper\'s Spy face-down for a flip + tribute chain',
        'Tribute Summon Monarchs aggressively — their effects clear the way',
        'Zaborg destroys monsters, Mobius destroys backrow, Caius banishes anything',
        'Thestalos disrupts opponent\'s hand — best when their hand is large',
        'Soul Exchange lets you tribute opponent\'s monsters for your Monarchs',
        'Cyber Dragon provides free ATK presence and tribute fodder',
        'Brain Control: take their monster, tribute it for a Monarch',
    ],
    'summon_priority': ['Caius the Shadow Monarch', 'Mobius the Frost Monarch',
                        'Zaborg the Thunder Monarch', 'Thestalos the Firestorm Monarch',
                        'Cyber Dragon'],
    'set_priority': ['Gravekeeper\'s Spy', 'Treeborn Frog', 'Sangan', 'Mystic Tomato'],
}


# =============================================================================
# DECK 3: Chain Burn
# =============================================================================

def _lava_golem_setup(obj, state):
    """During each of its controller's Standby Phases: burn that controller
    for 1000 LP. (The 'give to opponent' clause is its summon procedure, which
    the turn manager runs from ``target_requirements`` below.)"""
    def effect_fn(o, state):
        return emit_lp_change(o.controller, -1000, "Lava Golem")
    return [make_ygo_standby_trigger(obj, effect_fn)]


LAVA_GOLEM = make_ygo_monster(
    "Lava Golem", atk=3000, def_val=2500, level=8,
    attribute="FIRE", ygo_monster_type="Effect",
    subtypes={"Fiend"},
    text="Give to opponent by tributing 2 of their monsters. Inflicts 1000 damage to its controller each Standby Phase.",
    setup_interceptors=_lava_golem_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/102380.jpg",
)


def _opponents_monster(state, player_id, obj) -> bool:
    zone = state.zones.get(f"monster_zone_{obj.controller}")
    return (obj.controller != player_id and obj.zone == ZoneType.MONSTER_ZONE
            and bool(zone) and obj.id in zone.objects)


# Its summon procedure: the turn manager tributes these two and gives it to their controller.
LAVA_GOLEM.target_requirements = [YgoTarget("2 monsters your opponent controls", _opponents_monster, count=2)]

def _stealth_bird_flip(obj, state):
    """FLIP: Inflict 1000 damage to opponent."""
    events = []
    for pid in state.players:
        if pid != obj.controller:
            player = state.players.get(pid)
            if player:
                player.lp = max(0, player.lp - 1000)
                events.append(Event(type=EventType.YGO_LP_CHANGE,
                                    payload={'player': pid, 'amount': -1000,
                                             'source': 'Stealth Bird'}))
                if player.lp <= 0:
                    player.has_lost = True
    return events

STEALTH_BIRD = make_ygo_monster(
    "Stealth Bird", atk=700, def_val=1700, level=3,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Winged Beast"},
    text="FLIP: Inflict 1000 damage to your opponent.",
    flip_effect=_stealth_bird_flip,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/3510565.jpg",
)

def _des_koala_flip(obj, state):
    """FLIP: Inflict 400 damage per card in opponent's hand."""
    events = []
    for pid in state.players:
        if pid != obj.controller:
            hand = state.zones.get(f"hand_{pid}")
            cards = len(hand.objects) if hand else 0
            damage = cards * 400
            if damage > 0:
                player = state.players.get(pid)
                if player:
                    player.lp = max(0, player.lp - damage)
                    events.append(Event(type=EventType.YGO_LP_CHANGE,
                                        payload={'player': pid, 'amount': -damage,
                                                 'source': f'Des Koala ({cards} cards)'}))
                    if player.lp <= 0:
                        player.has_lost = True
    return events

DES_KOALA = make_ygo_monster(
    "Des Koala", atk=1100, def_val=1800, level=3,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Beast"},
    text="FLIP: Inflict 400 damage to your opponent for each card in their hand.",
    flip_effect=_des_koala_flip,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/69579761.jpg",
)

def _giant_germ_setup(obj, state):
    """When destroyed by battle: burn opponent 500. (SS-2-copies clause
    omitted — engine doesn't expose deck search by name yet.)"""
    from src.engine.types import (
        Interceptor, InterceptorPriority, InterceptorAction,
        InterceptorResult, new_id,
    )

    def _handler(event, state):
        events = []
        for pid in state.players:
            if pid != obj.controller:
                events.extend(emit_lp_change(pid, -500, "Giant Germ"))
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=lambda e, s: _battle_destroyed_filter(obj, e, s),
        handler=_handler, duration='forever', uses_remaining=1,
    )]


GIANT_GERM = make_ygo_monster(
    "Giant Germ", atk=1000, def_val=100, level=2,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Fiend"},
    text="When destroyed by battle: Inflict 500 damage to opponent, then Special Summon up to 2 copies from Deck.",
    setup_interceptors=_giant_germ_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/95178994.jpg",
)

def _ookazi_resolve(event, state):
    """Inflict 800 damage to opponent."""
    events = []
    pid = event.payload.get('player')
    if not pid:
        return events
    for opp_id in state.players:
        if opp_id != pid:
            player = state.players.get(opp_id)
            if player:
                player.lp = max(0, player.lp - 800)
                events.append(Event(type=EventType.YGO_LP_CHANGE,
                                    payload={'player': opp_id, 'amount': -800,
                                             'source': 'Ookazi'}))
                if player.lp <= 0:
                    player.has_lost = True
    return events

OOKAZI = make_ygo_spell(
    "Ookazi", ygo_spell_type="Normal",
    text="Inflict 800 damage to your opponent.",
    resolve=_ookazi_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/19523799.jpg",
)

def _wave_motion_setup(obj, state):
    """Standby simplification: each controller standby phase burns opponent
    1000. (Faithful version: accumulate counters, discard-on-ignition for
    counter×1000 burn. The simplified version still pressures opponent in the
    same direction — chip damage scaling with time-on-field.)"""
    def effect_fn(o, state):
        events = []
        for pid in state.players:
            if pid != o.controller:
                events.extend(emit_lp_change(pid, -1000, "Wave-Motion Cannon"))
        return events
    return [make_ygo_standby_trigger(obj, effect_fn)]


WAVE_MOTION_CANNON = make_ygo_spell(
    "Wave-Motion Cannon", ygo_spell_type="Continuous",
    text="During your Main Phase: Send this face-up card to the GY; inflict 1000 damage per Standby Phase this was on the field.",
    setup_interceptors=_wave_motion_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/38992735.jpg",
)

def _messenger_of_peace_setup(obj, state):
    """Pay 100 LP each controller standby phase to keep this active. (Auto-pay:
    controllers always elect to pay; if LP < 100, self-destruct.)"""
    def effect_fn(o, state):
        events = []
        player = state.players.get(o.controller)
        if not player:
            return events
        if player.lp <= 100:
            # Can't pay — destroy self.
            for zone in state.zones.values():
                if o.id in zone.objects:
                    for i, oid in enumerate(zone.objects):
                        if oid == o.id:
                            zone.objects[i] = None
                            break
                    while o.id in zone.objects:
                        zone.objects.remove(o.id)
                    break
            gy = state.zones.get(f"graveyard_{o.owner}")
            if gy is not None:
                gy.objects.append(o.id)
            o.zone = ZoneType.GRAVEYARD
            events.append(Event(type=EventType.YGO_DESTROY,
                                payload={'card_id': o.id, 'card_name': o.name,
                                         'reason': 'messenger_unpaid'}))
        else:
            events.extend(emit_lp_change(o.controller, -100, "Messenger of Peace upkeep"))
        return events
    return [make_ygo_standby_trigger(obj, effect_fn)]


MESSENGER_OF_PEACE = make_ygo_spell(
    "Messenger of Peace", ygo_spell_type="Continuous",
    text="Monsters with 1500+ ATK cannot attack. Pay 100 LP each Standby Phase or destroy this card.",
    setup_interceptors=_messenger_of_peace_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/44656491.jpg",
)

LEVEL_LIMIT_AREA_B = make_ygo_spell(
    "Level Limit - Area B", ygo_spell_type="Continuous",
    text="All face-up Level 4+ monsters are changed to Defense Position.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/3136426.jpg",
)

GRAVITY_BIND = make_ygo_trap(
    "Gravity Bind", ygo_trap_type="Continuous",
    text="Level 4+ monsters cannot attack.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/85742772.jpg",
)

def _just_desserts_resolve(event, state):
    """Inflict 500 damage per monster opponent controls."""
    events = []
    pid = event.payload.get('player')
    if not pid:
        return events
    for opp_id in state.players:
        if opp_id != pid:
            zone = state.zones.get(f"monster_zone_{opp_id}")
            count = 0
            if zone:
                count = sum(1 for oid in zone.objects if oid is not None)
            damage = count * 500
            if damage > 0:
                player = state.players.get(opp_id)
                if player:
                    player.lp = max(0, player.lp - damage)
                    events.append(Event(type=EventType.YGO_LP_CHANGE,
                                        payload={'player': opp_id, 'amount': -damage,
                                                 'source': f'Just Desserts ({count} monsters)'}))
                    if player.lp <= 0:
                        player.has_lost = True
    return events

JUST_DESSERTS = make_ygo_trap(
    "Just Desserts", ygo_trap_type="Normal",
    text="Inflict 500 damage to your opponent for each monster they control.",
    resolve=_just_desserts_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/24068492.jpg",
)

def _secret_barrel_resolve(event, state):
    """Inflict 200 damage per card opponent controls + in hand."""
    events = []
    pid = event.payload.get('player')
    if not pid:
        return events
    for opp_id in state.players:
        if opp_id != pid:
            count = 0
            for zone_name in [f"monster_zone_{opp_id}", f"spell_trap_zone_{opp_id}", f"hand_{opp_id}"]:
                zone = state.zones.get(zone_name)
                if zone:
                    count += sum(1 for oid in zone.objects if oid is not None)
            damage = count * 200
            if damage > 0:
                player = state.players.get(opp_id)
                if player:
                    player.lp = max(0, player.lp - damage)
                    events.append(Event(type=EventType.YGO_LP_CHANGE,
                                        payload={'player': opp_id, 'amount': -damage,
                                                 'source': f'Secret Barrel ({count} cards)'}))
                    if player.lp <= 0:
                        player.has_lost = True
    return events

SECRET_BARREL = make_ygo_trap(
    "Secret Barrel", ygo_trap_type="Normal",
    text="Inflict 200 damage for each card your opponent controls and in their hand.",
    resolve=_secret_barrel_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/27053506.jpg",
)

CHAIN_BURN_DECK = (
    # Monsters (12) — walls and flip burn
    [STEALTH_BIRD] * 3 +
    [DES_KOALA] * 2 +
    [MARSHMALLON] * 2 +
    [GIANT_GERM] * 3 +
    [LAVA_GOLEM] * 2 +
    # Spells (12) — burn and stall
    [OOKAZI] * 3 +
    [POT_OF_GREED] * 1 +
    [GRACEFUL_CHARITY] * 1 +
    [HEAVY_STORM] * 1 +
    [WAVE_MOTION_CANNON] * 2 +
    [MESSENGER_OF_PEACE] * 2 +
    [LEVEL_LIMIT_AREA_B] * 1 +
    [SWORDS_OF_REVEALING_LIGHT] * 1 +
    # Traps (16) — burn and protection
    [JUST_DESSERTS] * 3 +
    [SECRET_BARREL] * 3 +
    [GRAVITY_BIND] * 2 +
    [MAGIC_CYLINDER] * 2 +
    [MIRROR_FORCE] * 2 +
    [SAKURETSU_ARMOR] * 2 +
    [RING_OF_DESTRUCTION] * 1 +
    [TORRENTIAL_TRIBUTE] * 1
)
CHAIN_BURN_EXTRA = []

CHAIN_BURN_STRATEGY = {
    'name': 'Chain Burn',
    'archetype': 'Burn / Stall',
    'description': 'Win by direct damage without attacking. Stall with walls and Gravity Bind while burn spells and traps chip away LP. Lava Golem removes 2 threats and burns 1000/turn.',
    'priorities': [
        'Set Stealth Bird and flip it repeatedly for 1000 burn each time',
        'Des Koala punishes large hands — flip when opponent has 4+ cards',
        'Gravity Bind + Messenger of Peace lock out attacks while you burn',
        'Just Desserts and Secret Barrel deal more damage as opponent builds board',
        'Lava Golem: give to opponent to remove 2 monsters AND burn 1000/turn',
        'Magic Cylinder reflects attack damage — devastating vs high ATK monsters',
        'Ring of Destruction on opponent\'s biggest monster for instant burn damage',
        'DO NOT summon big monsters — your win condition is burn, not battle',
        'Set Marshmallon as an indestructible wall that burns 1000 when flipped',
    ],
    'summon_priority': [],  # Don't Normal Summon aggressively
    'set_priority': ['Stealth Bird', 'Des Koala', 'Marshmallon', 'Giant Germ'],
}


# =============================================================================
# DECK 4: Dragon Beatdown
# =============================================================================

RED_EYES_BLACK_DRAGON = make_ygo_monster(
    "Red-Eyes Black Dragon", atk=2400, def_val=2000, level=7,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Dragon"},
    text="A ferocious dragon with a deadly attack.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/74677422.jpg",
)


def _armed_dragon_options(state, player_id, card) -> list[list[str]]:
    """Armed Dragon LV5 and LV7 discard a monster from their controller's hand."""
    return hand_options(state, player_id, card, CardType.YGO_MONSTER)


def _armed_dragon_refusal(state, player_id, card, targets) -> str | None:
    options = _armed_dragon_options(state, player_id, card)
    if not options:
        return f"{card.name} needs a monster in your hand."
    if targets and list(targets) not in options:
        return f"{card.name} discards a monster from your hand."
    return None


def _destroyable_by_discard(st, player_id, picks) -> tuple[list[Event], list[str]]:
    """Discard the picked monster; return that cost and the face-up monsters ``player_id``'s
    opponent controls whose ATK now is at most the discarded monster's, strongest first."""
    discarded = st.objects[picks[0]]
    limit = getattr(discarded.card_def, 'atk', 0) or 0
    hit = []
    for pid in st.players:
        if pid == player_id:
            continue
        for slot, mid in enumerate(st.zones[f"monster_zone_{pid}"].objects):
            mobj = st.objects.get(mid) if mid else None
            if not mobj or mobj.state.face_down or not mobj.card_def:
                continue
            atk = get_ygo_atk(mobj, st)
            if atk <= limit:
                hit.append((-atk, mobj.name, slot, mid))
    return [discard_for_cost(st, player_id, picks[0])], [mid for *_key, mid in sorted(hit)]


def _armed_dragon_lv5_effect(o, st, player_id, picks) -> list[Event]:
    """Discard the picked monster; destroy the strongest face-up monster the opponent controls
    whose ATK is at most the discarded monster's (the card's own pick)."""
    events, hit = _destroyable_by_discard(st, player_id, picks)
    if hit:
        events.append(Event(type=EventType.YGO_DESTROY,
                            payload={'target_ids': hit[:1], 'source_id': o.id, 'reason': 'effect'}))
    return events


def _armed_dragon_lv7_effect(o, st, player_id, picks) -> list[Event]:
    """Discard the picked monster; destroy every face-up monster the opponent controls whose
    ATK is at most the discarded monster's."""
    events, hit = _destroyable_by_discard(st, player_id, picks)
    if hit:
        events.append(Event(type=EventType.YGO_DESTROY,
                            payload={'target_ids': hit, 'source_id': o.id, 'reason': 'effect'}))
    return events


def _armed_dragon_lv5_setup(obj, state):
    return [picked_ignition_effect(obj, _armed_dragon_lv5_effect)]


def _armed_dragon_lv7_setup(obj, state):
    return [picked_ignition_effect(obj, _armed_dragon_lv7_effect)]


ARMED_DRAGON_LV5 = make_ygo_monster(
    "Armed Dragon LV5", atk=2400, def_val=1700, level=5,
    attribute="WIND", ygo_monster_type="Effect",
    subtypes={"Dragon"},
    text="Discard 1 monster; destroy 1 face-up monster your opponent controls with ATK <= discarded monster's ATK.",
    setup_interceptors=_armed_dragon_lv5_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/46384672.jpg",
)
ARMED_DRAGON_LV5.ygo_activation = YgoActivation(_armed_dragon_options, _armed_dragon_refusal)


ARMED_DRAGON_LV7 = make_ygo_monster(
    "Armed Dragon LV7", atk=2800, def_val=1000, level=7,
    attribute="WIND", ygo_monster_type="Effect",
    subtypes={"Dragon"},
    text="Discard 1 monster; destroy all face-up monsters your opponent controls with ATK <= discarded monster's ATK.",
    setup_interceptors=_armed_dragon_lv7_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/73879377.jpg",
)
ARMED_DRAGON_LV7.ygo_activation = YgoActivation(_armed_dragon_options, _armed_dragon_refusal)

def _masked_dragon_setup(obj, state):
    """When destroyed by battle: SS 1 Dragon with 1500 or less ATK from Deck."""
    def effect_fn(o, st):
        return _ss_subtype_from_deck(st, o.controller, 'Dragon', 1500)

    from src.engine.types import (
        Interceptor, InterceptorPriority, InterceptorAction,
        InterceptorResult, new_id,
    )

    def _handler(event, state):
        return InterceptorResult(
            action=InterceptorAction.REACT,
            new_events=effect_fn(obj, state),
        )

    return [Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=lambda e, s: _battle_destroyed_filter(obj, e, s),
        handler=_handler, duration='forever', uses_remaining=1,
    )]


MASKED_DRAGON = make_ygo_monster(
    "Masked Dragon", atk=1400, def_val=1100, level=3,
    attribute="FIRE", ygo_monster_type="Effect",
    subtypes={"Dragon"},
    text="When destroyed by battle: Special Summon 1 Dragon with 1500 or less ATK from your Deck.",
    setup_interceptors=_masked_dragon_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/39191307.jpg",
)

CAVE_DRAGON = make_ygo_monster(
    "Cave Dragon", atk=2000, def_val=100, level=4,
    attribute="WIND", ygo_monster_type="Effect",
    subtypes={"Dragon"},
    text="Cannot attack unless you control another Dragon.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/93220472.jpg",
)

def _stamping_destruction_resolve(event, state):
    """Destroy 1 S/T and inflict 500 damage (if you control a Dragon)."""
    events = []
    target_id = (event.payload.get('targets') or [None])[0]
    pid = event.payload.get('player')
    if target_id:
        events.extend(destroy_spell_trap(state, target_id))
    if pid:
        for opp_id in state.players:
            if opp_id != pid:
                player = state.players.get(opp_id)
                if player:
                    player.lp = max(0, player.lp - 500)
                    events.append(Event(type=EventType.YGO_LP_CHANGE,
                                        payload={'player': opp_id, 'amount': -500,
                                                 'source': 'Stamping Destruction'}))
                    if player.lp <= 0:
                        player.has_lost = True
    return events

STAMPING_DESTRUCTION = make_ygo_spell(
    "Stamping Destruction", ygo_spell_type="Normal",
    text="If you control a Dragon: Destroy 1 Spell/Trap and inflict 500 damage.",
    resolve=_stamping_destruction_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/81385346.jpg",
)
STAMPING_DESTRUCTION.target_requirements = [YgoTarget("a Spell or Trap on the field", spell_or_trap_on_field)]

DRAGON_BEATDOWN_DECK = (
    # Dragons (20)
    [BLUE_EYES_WHITE_DRAGON] * 2 +
    [RED_EYES_BLACK_DRAGON] * 2 +
    [ARMED_DRAGON_LV7] * 1 +
    [ARMED_DRAGON_LV5] * 2 +
    [LUSTER_DRAGON] * 3 +
    [SPEAR_DRAGON] * 2 +
    [CAVE_DRAGON] * 2 +
    [MASKED_DRAGON] * 3 +
    [SANGAN] * 1 +
    [MAN_EATER_BUG] * 1 +
    [DD_WARRIOR_LADY] * 1 +
    # Spells (12)
    [STAMPING_DESTRUCTION] * 2 +
    [MOUNTAIN] * 1 +
    [POT_OF_GREED] * 1 +
    [HEAVY_STORM] * 1 +
    [DARK_HOLE] * 1 +
    [MONSTER_REBORN] * 1 +
    [PREMATURE_BURIAL] * 1 +
    [MYSTICAL_SPACE_TYPHOON] * 1 +
    [RAIGEKI] * 1 +
    [SWORDS_OF_REVEALING_LIGHT] * 1 +
    [NOBLEMAN_OF_CROSSOUT] * 1 +
    # Traps (8)
    [MIRROR_FORCE] * 1 +
    [TORRENTIAL_TRIBUTE] * 1 +
    [SAKURETSU_ARMOR] * 2 +
    [CALL_OF_THE_HAUNTED] * 1 +
    [BOTTOMLESS_TRAP_HOLE] * 1 +
    [RING_OF_DESTRUCTION] * 1 +
    [SOLEMN_JUDGMENT] * 1
)
DRAGON_BEATDOWN_EXTRA = []

DRAGON_BEATDOWN_STRATEGY = {
    'name': 'Dragon Beatdown',
    'archetype': 'Beatdown / Aggro',
    'description': 'Overwhelm with massive Dragon monsters. Masked Dragon chains into bigger Dragons. Blue-Eyes and Red-Eyes are your finishers. Stamping Destruction is Dragon-exclusive S/T removal with burn.',
    'priorities': [
        'Summon Luster Dragon or Spear Dragon for immediate 1900 ATK pressure',
        'Cave Dragon is 2000 ATK but needs another Dragon on field — pair with Masked Dragon',
        'Masked Dragon is ideal tribute fodder — when destroyed, it searches another Dragon',
        'Tribute Summon Armed Dragon LV5 (1 tribute) or Blue-Eyes/Red-Eyes (2 tributes)',
        'Stamping Destruction destroys backrow AND deals 500 burn — use with Dragons on field',
        'Mountain boosts all Dragons by 200 ATK/DEF — makes Luster Dragon 2100 ATK',
        'Monster Reborn / Call of the Haunted to revive Blue-Eyes or Red-Eyes from GY',
        'Attack aggressively — this deck wins through battle damage, not grinding',
    ],
    'summon_priority': ['Luster Dragon', 'Spear Dragon', 'Cave Dragon', 'Armed Dragon LV5',
                        'Blue-Eyes White Dragon', 'Red-Eyes Black Dragon', 'Armed Dragon LV7'],
    'set_priority': ['Man-Eater Bug', 'Masked Dragon', 'Sangan'],
}


# =============================================================================
# Card Registry
# =============================================================================

YGO_OPTIMIZED_CARDS = {card.name: card for card in [
    # Shared staples
    POT_OF_GREED, GRACEFUL_CHARITY, HEAVY_STORM, RAIGEKI, PREMATURE_BURIAL,
    NOBLEMAN_OF_CROSSOUT, TORRENTIAL_TRIBUTE, BOTTOMLESS_TRAP_HOLE, DIMENSIONAL_PRISON,
    # Goat Control
    BLACK_LUSTER_SOLDIER, AIRKNIGHT_PARSHATH, TRIBE_INFECTING_VIRUS, SINISTER_SERPENT,
    DD_WARRIOR_LADY, SANGAN, MYSTIC_TOMATO, DEKOICHI, SPIRIT_REAPER, SNATCH_STEAL,
    # Monarch
    MOBIUS_THE_FROST_MONARCH, THESTALOS_THE_FIRESTORM_MONARCH, ZABORG_THE_THUNDER_MONARCH,
    CAIUS_THE_SHADOW_MONARCH, TREEBORN_FROG, SOUL_EXCHANGE, BRAIN_CONTROL, ENEMY_CONTROLLER,
    CYBER_DRAGON, GRAVEKEEPER_SPY,
    # Chain Burn
    LAVA_GOLEM, STEALTH_BIRD, DES_KOALA, MARSHMALLON, GIANT_GERM,
    OOKAZI, WAVE_MOTION_CANNON, MESSENGER_OF_PEACE, LEVEL_LIMIT_AREA_B,
    GRAVITY_BIND, JUST_DESSERTS, SECRET_BARREL,
    # Dragon Beatdown
    RED_EYES_BLACK_DRAGON, ARMED_DRAGON_LV5, ARMED_DRAGON_LV7, MASKED_DRAGON,
    LUSTER_DRAGON, SPEAR_DRAGON, CAVE_DRAGON, STAMPING_DESTRUCTION, MOUNTAIN,
]}


# =============================================================================
# Deck + Strategy Registry
# =============================================================================

YGO_OPTIMIZED_DECKS = {
    'goat_control': {
        'deck': GOAT_CONTROL_DECK,
        'extra': GOAT_CONTROL_EXTRA,
        'strategy': GOAT_CONTROL_STRATEGY,
    },
    'monarch_control': {
        'deck': MONARCH_DECK,
        'extra': MONARCH_EXTRA,
        'strategy': MONARCH_STRATEGY,
    },
    'chain_burn': {
        'deck': CHAIN_BURN_DECK,
        'extra': CHAIN_BURN_EXTRA,
        'strategy': CHAIN_BURN_STRATEGY,
    },
    'dragon_beatdown': {
        'deck': DRAGON_BEATDOWN_DECK,
        'extra': DRAGON_BEATDOWN_EXTRA,
        'strategy': DRAGON_BEATDOWN_STRATEGY,
    },
}
