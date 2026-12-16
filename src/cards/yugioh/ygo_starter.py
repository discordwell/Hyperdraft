"""
Yu-Gi-Oh! Generic Starter Set

~35 balanced cards for testing all mechanics:
- Normal Monsters (L1-L7)
- Effect Monsters (flip, ignition, trigger, tuner)
- Spells (Normal, Quick-Play, Continuous, Equip, Field, Ritual)
- Traps (Normal, Continuous, Counter)
- Ritual Monster

Two 40-card decks: WARRIOR_DECK and SPELLCASTER_DECK
"""

from dataclasses import dataclass
from functools import partial
from typing import Callable, Optional

from src.engine.game import make_ygo_monster, make_ygo_spell, make_ygo_trap
from src.engine.types import (
    Event, EventType, ZoneType, CardType, GameObject, GameState,
    Interceptor, InterceptorPriority, InterceptorAction,
    InterceptorResult, new_id,
)
from src.engine.yugioh_helpers import (
    destroy_all_monsters, destroy_attacking_monsters,
    revive_from_graveyard, destroy_spell_trap,
    make_ygo_summon_trigger,
    make_ygo_ignition_effect,
)
from src.engine.yugioh_turn import YgoTarget


# =============================================================================
# How an activation takes its picks when a list of YgoTargets cannot say it
# =============================================================================

@dataclass(frozen=True)
class YgoActivation:
    """How a card's activation takes its picks when a list of YgoTargets cannot say it: a cost
    paid with a card its controller chooses (Armed Dragon, Tribe-Infecting Virus), or a choice
    of modes (Enemy Controller). Set as ``card_def.ygo_activation``; read by name by the engine
    (yugioh_turn.py, yugioh_legal_actions.py) and the server (modes/ygo.py). A card that has one
    declares no YgoTarget in ``target_requirements``.

    The picks travel in the activation's ``targets``, cost picks first, then the effect's own
    targets. Both functions are pure and module-level, so a fork or a pickle keeps them."""
    options: Callable[[GameState, str, GameObject], list[list[str]]]
    # Every `targets` list the activation takes now, for the player choosing and the card, in a
    # stable order (by card name, then zone and slot; never by id); [] when none is legal now.
    refusal: Callable[[GameState, str, GameObject, list[str]], Optional[str]]
    # Why this activation with these `targets` cannot be made now, in at most 10 words a person
    # reads ("Armed Dragon LV5 needs a monster in your hand."); None when it can. An empty
    # `targets` is taken when `options` is not empty: the card then pays with `options(...)[0]`
    # (the legacy bot sends no picks; a person's client always sends one).


def activation_picks(state, player_id: str, card, targets) -> Optional[list[str]]:
    """The picks ``card``'s activation by ``player_id`` resolves with: ``targets``, or the first of
    its ``options`` when none were sent; ``None`` when its own ``refusal`` refuses them, and the
    card then does nothing. The engine does not call ``refusal`` before this resolves (YGO-7's)."""
    activation = card.card_def.ygo_activation
    picks = list(targets or [])
    if not picks:
        options = activation.options(state, player_id, card)
        picks = list(options[0]) if options else []
    if activation.refusal(state, player_id, card, picks) is not None:
        return None
    return picks


def hand_options(state, player_id: str, card, card_type=None) -> list[list[str]]:
    """One pick per card in ``player_id``'s hand (only those of ``card_type`` when given), by name
    and then by slot; never ``card`` itself."""
    hand = state.zones.get(f"hand_{player_id}")
    found = []
    for slot, cid in enumerate(hand.objects if hand else []):
        obj = state.objects.get(cid)
        if obj is None or cid == card.id:
            continue
        if card_type is not None and card_type not in obj.characteristics.types:
            continue
        found.append((obj.name, slot, cid))
    return [[cid] for _name, _slot, cid in sorted(found)]


def discard_for_cost(state, player_id: str, card_id: str) -> Event:
    """``player_id`` sends ``card_id`` from their hand to the Graveyard to pay a cost."""
    return Event(type=EventType.YGO_SEND_TO_GY,
                 payload={'card_id': card_id, 'from_zone': f"hand_{player_id}", 'reason': 'cost',
                          'player': player_id})


def picked_ignition_effect(obj, effect) -> Interceptor:
    """A monster's Ignition effect whose activation carries picks (``card_def.ygo_activation``).

    It hears what ``make_ygo_ignition_effect`` hears, the monster's
    ``YGO_ACTIVATE_MONSTER_EFFECT``, and calls ``effect(obj, state, player_id, picks)`` with the
    activation's picks (``activation_picks``); a refused list does nothing."""
    def _filter(event, state):
        return (event.type == EventType.YGO_ACTIVATE_MONSTER_EFFECT
                and event.payload.get('monster_id') == obj.id)

    def _handler(event, state):
        player_id = event.payload.get('player') or obj.controller
        picks = activation_picks(state, player_id, obj, event.payload.get('targets'))
        events = effect(obj, state, player_id, picks) if picks is not None else []
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT, filter=_filter, handler=_handler,
        duration='until_leaves',
    )


# =============================================================================
# What the targeted cards may target (YgoTarget.legal: state, the player choosing, a candidate)
# =============================================================================

def has_monster_room(state, player_id: str) -> bool:
    """``player_id``'s Monster Zone has a free slot."""
    zone = state.zones.get(f"monster_zone_{player_id}")
    return bool(zone) and any(i >= len(zone.objects) or zone.objects[i] is None for i in range(5))


def graveyard_monster_with_room(state, player_id: str, obj) -> bool:
    """A monster in either Graveyard, while ``player_id`` has a free Monster Zone slot."""
    return (obj.zone == ZoneType.GRAVEYARD and CardType.YGO_MONSTER in obj.characteristics.types
            and has_monster_room(state, player_id))


def spell_or_trap_on_field(state, player_id: str, obj) -> bool:
    """A Spell or Trap on either side of the field, the Field Zone included."""
    return (obj.zone in (ZoneType.SPELL_TRAP_ZONE, ZoneType.FIELD_SPELL_ZONE)
            and bool({CardType.YGO_SPELL, CardType.YGO_TRAP} & set(obj.characteristics.types)))


def sent_from_field_to_graveyard(obj, event, state) -> bool:
    """``event`` sent ``obj`` from the field to the graveyard (Sangan's, Witch of the Black
    Forest's "sent from the field to the GY"): ``obj`` is in a graveyard now, and the event is a
    destruction (only a card on the field is destroyed; Dark Hole's and Mirror Force's notices
    name no ``from_zone``) or names a Monster Zone or a Spell & Trap Zone as ``from_zone``. A
    send with no ``from_zone``, or from the hand, is not from the field, and a banished card did
    not go to the graveyard."""
    if event.type not in (EventType.YGO_SENT_TO_GY, EventType.YGO_SEND_TO_GY,
                          EventType.YGO_DESTROYED, EventType.YGO_DESTROY):
        return False
    target_ids = event.payload.get('target_ids') or []
    if target_ids and obj.id not in target_ids:
        return False
    if not target_ids and event.payload.get('card_id') != obj.id:
        return False
    if obj.zone != ZoneType.GRAVEYARD:
        return False
    if event.type in (EventType.YGO_DESTROY, EventType.YGO_DESTROYED):
        return True
    from_zone = event.payload.get('from_zone') or ''
    return 'monster_zone_' in from_zone or 'spell_trap_zone_' in from_zone


def opponents_attack_position_monster(state, player_id: str, obj) -> bool:
    """A face-up Attack Position monster ``player_id``'s opponent controls."""
    return (obj.zone == ZoneType.MONSTER_ZONE and obj.controller != player_id
            and getattr(obj.state, 'ygo_position', None) == 'face_up_atk')


def own_graveyard_monster_with_room(state, player_id: str, obj) -> bool:
    """A monster in ``player_id``'s Graveyard, while they have a free Monster Zone slot."""
    graveyard = state.zones.get(f"graveyard_{player_id}")
    return (bool(graveyard) and obj.id in graveyard.objects
            and CardType.YGO_MONSTER in obj.characteristics.types and has_monster_room(state, player_id))


def face_up_dark_monster_on_field(state, player_id: str, obj) -> bool:
    """A face-up DARK monster on either side of the field."""
    return (obj.zone == ZoneType.MONSTER_ZONE and not obj.state.face_down
            and getattr(obj.card_def, 'attribute', None) == "DARK")


# =============================================================================
# Control, an Equip's or a Trap's link to its monster, and the End Phase returns
# =============================================================================
#
# A card's own state says what it is linked to (an Equip's ``equipped_to``, Call of the Haunted's
# ``haunted``); a watch built in its setup acts on the first event after either side leaves the
# field. A return at the End Phase is a one-use interceptor registered when the card resolves,
# whose filter and handler are module functions bound to ids by ``functools.partial``: nothing
# in it reaches a live game, so a fork or a pickle carries it to the copy.

def free_monster_slot(state, player_id: str) -> Optional[int]:
    """The first free slot of ``player_id``'s Monster Zone, or ``None``."""
    zone = state.zones.get(f"monster_zone_{player_id}")
    if not zone:
        return None
    return next((i for i in range(5) if i >= len(zone.objects) or zone.objects[i] is None), None)


def zone_key_of(state, card_id: str) -> Optional[str]:
    """The key of the zone that holds ``card_id``."""
    return next((key for key, zone in state.zones.items() if card_id in zone.objects), None)


def leave_zone(state, card_id: str) -> None:
    """Take ``card_id`` out of its zone; a Monster or Spell & Trap Zone keeps its slots."""
    key = zone_key_of(state, card_id)
    if key is None:
        return
    objects = state.zones[key].objects
    if 'monster_zone_' in key or 'spell_trap_zone_' in key:
        objects[objects.index(card_id)] = None
    else:
        objects.remove(card_id)


def put_in_monster_zone(state, card_id: str, player_id: str) -> bool:
    """Move ``card_id`` to a free slot of ``player_id``'s Monster Zone, under their control, in
    the position it holds; ``False``, and nothing moved, when no slot is free."""
    slot = free_monster_slot(state, player_id)
    if slot is None:
        return False
    leave_zone(state, card_id)
    zone = state.zones[f"monster_zone_{player_id}"]
    while len(zone.objects) <= slot:
        zone.objects.append(None)
    zone.objects[slot] = card_id
    obj = state.objects[card_id]
    obj.zone = ZoneType.MONSTER_ZONE
    obj.controller = player_id
    return True


def controls_on_field(state, player_id: str, card_id: str) -> bool:
    """``card_id`` is a monster in ``player_id``'s Monster Zone under their control."""
    obj = state.objects.get(card_id)
    zone = state.zones.get(f"monster_zone_{player_id}")
    return bool(obj and zone and card_id in zone.objects and obj.zone == ZoneType.MONSTER_ZONE
                and obj.controller == player_id)


def give_back(state, monster_id: str, taker: str, to_player: str) -> list[Event]:
    """Control ``taker`` took of ``monster_id`` ends: it goes to a free slot of ``to_player``'s
    Monster Zone in the position it holds, or, with none free, to its owner's Graveyard. Nothing
    happens when ``taker`` no longer controls it on the field."""
    if not controls_on_field(state, taker, monster_id):
        return []
    if put_in_monster_zone(state, monster_id, to_player):
        return []
    return [Event(type=EventType.YGO_SEND_TO_GY,
                  payload={'card_id': monster_id, 'player': taker, 'reason': 'no_room',
                           'from_zone': f"monster_zone_{taker}"})]


def is_end_phase(event, state) -> bool:
    """``event`` begins an End Phase (``YugiohTurnManager._enter_phase``)."""
    return event.type == EventType.PHASE_CHANGE and event.payload.get('phase') == 'end'


def at_next_end_phase(state, source_id: str, controller: str, handler) -> None:
    """Run ``handler(event, state) -> list[Event]`` once, when the next End Phase begins.
    ``handler`` is a module function bound to ids by ``functools.partial``."""
    interceptor = Interceptor(
        id=new_id(), source=source_id, controller=controller,
        priority=InterceptorPriority.REACT, filter=is_end_phase,
        handler=partial(_react, handler), duration='forever', uses_remaining=1,
    )
    interceptor.timestamp = state.next_timestamp()
    state.interceptors[interceptor.id] = interceptor


def _react(handler, event, state) -> InterceptorResult:
    return InterceptorResult(action=InterceptorAction.REACT, new_events=handler(event, state) or [])


def _give_back_at_end_phase(monster_id: str, taker: str, to_player: str, event, state) -> list[Event]:
    return give_back(state, monster_id, taker, to_player)


def take_control_until_end_phase(state, source_id: str, monster_id: str, taker: str) -> bool:
    """``taker`` takes control of ``monster_id`` (into a free slot of their Monster Zone, in its
    position) until the End Phase, when it goes back to the player who controlled it
    (``give_back``). ``False``, and nothing moved, when ``taker`` has no free slot."""
    before = state.objects[monster_id].controller
    if not put_in_monster_zone(state, monster_id, taker):
        return False
    at_next_end_phase(state, source_id, taker, partial(_give_back_at_end_phase, monster_id, taker, before))
    return True


def equip_link(obj, on_equip_leaves=None) -> Interceptor:
    """An Equip Spell's link to its monster (``obj.state.equipped_to``, which the turn manager sets
    on activation). When the monster leaves the field, the Equip goes to its owner's Graveyard;
    when the Equip leaves the field, the link ends and ``on_equip_leaves(obj, state,
    monster_id) -> list[Event]`` runs. Either way the link is cut at once, so each acts once."""
    def _filter(event, state):
        monster_id = getattr(obj.state, 'equipped_to', None)
        if not monster_id:
            return False
        if obj.zone != ZoneType.SPELL_TRAP_ZONE:
            return True
        monster = state.objects.get(monster_id)
        return monster is None or monster.zone != ZoneType.MONSTER_ZONE

    def _handler(event, state):
        monster_id = obj.state.equipped_to
        obj.state.equipped_to = None
        if obj.zone != ZoneType.SPELL_TRAP_ZONE:
            events = on_equip_leaves(obj, state, monster_id) if on_equip_leaves else []
        else:
            events = [Event(type=EventType.YGO_SEND_TO_GY,
                            payload={'card_id': obj.id, 'player': obj.controller, 'reason': 'unequipped',
                                     'from_zone': zone_key_of(state, obj.id) or ''},
                            source=obj.id, controller=obj.controller)]
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller,
        priority=InterceptorPriority.REACT, filter=_filter, handler=_handler,
        duration='forever',
    )


# =============================================================================
# Normal Monsters
# =============================================================================

BATTLE_OX = make_ygo_monster(
    "Battle Ox", atk=1700, def_val=1000, level=4,
    attribute="EARTH", ygo_monster_type="Normal",
    subtypes={"Beast-Warrior"}, text="A monster with tremendous power.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/5053103.jpg",
)

GIANT_SOLDIER = make_ygo_monster(
    "Giant Soldier of Stone", atk=1300, def_val=2000, level=3,
    attribute="EARTH", ygo_monster_type="Normal",
    subtypes={"Rock"}, text="A huge soldier made of stone.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/13039848.jpg",
)

MYSTICAL_ELF = make_ygo_monster(
    "Mystical Elf", atk=800, def_val=2000, level=4,
    attribute="LIGHT", ygo_monster_type="Normal",
    subtypes={"Spellcaster"}, text="A protector who chants spells of defense.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/15025844.jpg",
)

DARK_BLADE = make_ygo_monster(
    "Dark Blade", atk=1800, def_val=1500, level=4,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Warrior"}, text="A warrior cloaked in darkness.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/11321183.jpg",
)

ALEXANDRITE_DRAGON = make_ygo_monster(
    "Alexandrite Dragon", atk=2000, def_val=100, level=4,
    attribute="LIGHT", ygo_monster_type="Normal",
    subtypes={"Dragon"}, text="A radiant dragon.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/43096270.jpg",
)

GENE_WARPED_WARWOLF = make_ygo_monster(
    "Gene-Warped Warwolf", atk=2000, def_val=100, level=4,
    attribute="EARTH", ygo_monster_type="Normal",
    subtypes={"Beast-Warrior"}, text="A powerful warped beast.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/69247929.jpg",
)

LUSTER_DRAGON = make_ygo_monster(
    "Luster Dragon", atk=1900, def_val=1600, level=4,
    attribute="WIND", ygo_monster_type="Normal",
    subtypes={"Dragon"}, text="A very beautiful dragon covered with sapphire.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/11091375.jpg",
)

VORSE_RAIDER = make_ygo_monster(
    "Vorse Raider", atk=1900, def_val=1200, level=4,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Beast-Warrior"}, text="A vicious raider.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/14898066.jpg",
)

SUMMONED_SKULL = make_ygo_monster(
    "Summoned Skull", atk=2500, def_val=1200, level=6,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Fiend"}, text="A fiend summoned from the depths.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/70781052.jpg",
)

COSMO_QUEEN = make_ygo_monster(
    "Cosmo Queen", atk=2900, def_val=2450, level=8,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Spellcaster"}, text="Queen of the cosmos, requiring two tributes.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/38999506.jpg",
)

KURIBOH_TOKEN = make_ygo_monster(
    "Kuriboh Token", atk=300, def_val=200, level=1,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Fiend"}, text="A small but brave creature.",
)

SANGAN_SCOUT = make_ygo_monster(
    "Sangan Scout", atk=1000, def_val=600, level=3,
    attribute="DARK", ygo_monster_type="Normal",
    subtypes={"Fiend"}, text="A three-eyed scout.",
)

# =============================================================================
# Effect Monsters
# =============================================================================

def _man_eater_bug_flip(obj, state):
    """FLIP: Destroy 1 monster on the field."""
    events = []
    for pid in state.players:
        if pid == obj.controller:
            continue
        zone = state.zones.get(f"monster_zone_{pid}")
        if not zone:
            continue
        for i, oid in enumerate(zone.objects):
            if oid and oid != obj.id:
                target = state.objects.get(oid)
                if target:
                    zone.objects[i] = None
                    gy = state.zones.get(f"graveyard_{target.owner}")
                    if gy:
                        gy.objects.append(oid)
                    target.zone = ZoneType.GRAVEYARD
                    target.state.face_down = False
                    events.append(Event(type=EventType.YGO_DESTROY,
                                        payload={'card_id': oid, 'card_name': target.name}))
                    return events
    return events

MAN_EATER_BUG = make_ygo_monster(
    "Man-Eater Bug", atk=450, def_val=600, level=2,
    attribute="EARTH", ygo_monster_type="Effect",
    subtypes={"Insect"}, text="FLIP: Destroy 1 monster on the field.",
    flip_effect=_man_eater_bug_flip,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/54652250.jpg",
)

def _magician_of_faith_flip(obj, state):
    """FLIP: Add 1 Spell from your GY to your hand."""
    events = []
    gy = state.zones.get(f"graveyard_{obj.controller}")
    hand = state.zones.get(f"hand_{obj.controller}")
    if gy and hand:
        for oid in gy.objects:
            spell = state.objects.get(oid)
            if spell and any(t.name == 'YGO_SPELL' for t in spell.characteristics.types):
                gy.objects.remove(oid)
                hand.objects.append(oid)
                spell.zone = ZoneType.HAND
                return events
    return events

MAGICIAN_OF_FAITH = make_ygo_monster(
    "Magician of Faith", atk=300, def_val=400, level=1,
    attribute="LIGHT", ygo_monster_type="Effect",
    subtypes={"Spellcaster"}, text="FLIP: Add 1 Spell from your GY to your hand.",
    flip_effect=_magician_of_faith_flip,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/31560081.jpg",
)

SPEAR_DRAGON = make_ygo_monster(
    "Spear Dragon", atk=1900, def_val=0, level=4,
    attribute="WIND", ygo_monster_type="Effect",
    subtypes={"Dragon"}, text="Piercing battle damage. After it attacks, change to Defense Position.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/31553716.jpg",
)

def _breaker_setup(obj, state):
    """On Normal Summon: gain a Spell Counter. Ignition: remove the counter, destroy 1 S/T."""
    def _on_summon(o, st):
        # Place a spell counter; tracked via obj.state.spell_counters.
        o.state.spell_counters = getattr(o.state, 'spell_counters', 0) + 1
        # +300 ATK while it has a Spell Counter — modeled as a flat atk_bonus_eot
        # so that legality-check ATK reads still see the boost. This is a layer
        # simplification; full layer support lives outside this scope.
        o.state.atk_bonus = getattr(o.state, 'atk_bonus', 0) + 300
        return []

    def _ignition(o, st):
        if getattr(o.state, 'spell_counters', 0) <= 0:
            return []
        # Pick the first opponent face-up S/T card.
        target = None
        for pid in st.players:
            if pid == o.controller:
                continue
            zone = st.zones.get(f"spell_trap_zone_{pid}")
            if not zone:
                continue
            for tid in zone.objects:
                if tid is None:
                    continue
                tobj = st.objects.get(tid)
                if tobj and not tobj.state.face_down:
                    target = tid
                    break
            if target:
                break
        if target is None:
            return []
        # Consume the counter and the +300 bonus.
        o.state.spell_counters -= 1
        o.state.atk_bonus = max(0, getattr(o.state, 'atk_bonus', 0) - 300)
        return [Event(
            type=EventType.YGO_DESTROY,
            payload={'target_ids': [target], 'source_id': o.id, 'reason': 'effect'},
        )]

    return [
        make_ygo_summon_trigger(obj, _on_summon),
        make_ygo_ignition_effect(obj, _ignition),
    ]


BREAKER_THE_MAGICAL_WARRIOR = make_ygo_monster(
    "Breaker the Magical Warrior", atk=1600, def_val=1000, level=4,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Spellcaster", "Warrior"},
    text="Gains 300 ATK on summon. Remove counter to destroy 1 S/T.",
    setup_interceptors=_breaker_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/71413901.jpg",
)

EFFECT_VEILER = make_ygo_monster(
    "Effect Veiler", atk=0, def_val=0, level=1,
    attribute="LIGHT", ygo_monster_type="Effect", is_tuner=True,
    subtypes={"Spellcaster"}, text="Tuner. Negate 1 opponent's monster effect (hand trap).",
    spell_speed=2,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/97268402.jpg",
)

def _witch_setup(obj, state):
    """When sent from the field to the GY: search a monster with DEF <= 1500."""
    def effect_fn(o, st):
        library = st.zones.get(f"library_{o.controller}")
        hand = st.zones.get(f"hand_{o.controller}")
        if not library or not hand:
            return []
        for cid in list(library.objects):
            cobj = st.objects.get(cid)
            if not cobj or not cobj.card_def:
                continue
            if CardType.YGO_MONSTER not in cobj.card_def.characteristics.types:
                continue
            if (getattr(cobj.card_def, 'def_val', 0) or 0) <= 1500:
                library.objects.remove(cid)
                hand.objects.append(cid)
                cobj.zone = ZoneType.HAND
                return [Event(type=EventType.YGO_DRAW,
                              payload={'player': o.controller, 'card_id': cid,
                                       'card_name': cobj.name, 'source': 'search'})]
        return []

    def _filter(event, state):
        return sent_from_field_to_graveyard(obj, event, state)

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


WITCH_OF_THE_BLACK_FOREST = make_ygo_monster(
    "Witch of the Black Forest", atk=1100, def_val=1200, level=4,
    attribute="DARK", ygo_monster_type="Effect",
    subtypes={"Spellcaster"},
    text="If sent from field to GY: Add 1 monster with 1500 or less DEF from Deck to hand.",
    setup_interceptors=_witch_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/78010363.jpg",
)

MARAUDING_CAPTAIN = make_ygo_monster(
    "Marauding Captain", atk=1200, def_val=400, level=3,
    attribute="EARTH", ygo_monster_type="Effect",
    subtypes={"Warrior"},
    text="When Normal Summoned: Special Summon 1 Level 4 or lower Warrior from hand.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/2460565.jpg",
)

TUNE_WARRIOR = make_ygo_monster(
    "Tune Warrior", atk=1600, def_val=200, level=3,
    attribute="EARTH", ygo_monster_type="Normal", is_tuner=True,
    subtypes={"Warrior"}, text="A warrior who tunes into battle rhythms.",
)

# =============================================================================
# Spells
# =============================================================================

def _dark_hole_resolve(event, state):
    return destroy_all_monsters(state)

DARK_HOLE = make_ygo_spell(
    "Dark Hole", ygo_spell_type="Normal",
    text="Destroy all monsters on the field.",
    resolve=_dark_hole_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/53129443.jpg",
)

def _mst_resolve(event, state):
    target_id = (event.payload.get('targets') or [None])[0]
    if target_id:
        return destroy_spell_trap(state, target_id)
    return []

MYSTICAL_SPACE_TYPHOON = make_ygo_spell(
    "Mystical Space Typhoon", ygo_spell_type="Quick-Play",
    text="Destroy 1 Spell/Trap on the field.",
    resolve=_mst_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/5318639.jpg",
)
MYSTICAL_SPACE_TYPHOON.target_requirements = [YgoTarget("a Spell or Trap on the field", spell_or_trap_on_field)]

def _swords_resolve(event, state):
    """Flip all opponent's face-down monsters face-up."""
    controller = event.payload.get('player', '')
    events = []
    for pid in state.players:
        if pid == controller:
            continue
        zone = state.zones.get(f"monster_zone_{pid}")
        if not zone:
            continue
        for oid in zone.objects:
            if oid is None:
                continue
            obj = state.objects.get(oid)
            if obj and obj.state.face_down:
                obj.state.face_down = False
                if obj.state.ygo_position == 'face_down_def':
                    obj.state.ygo_position = 'face_up_def'
                events.append(Event(type=EventType.YGO_FLIP,
                                    payload={'card_id': oid, 'card_name': obj.name}))
    return events

SWORDS_OF_REVEALING_LIGHT = make_ygo_spell(
    "Swords of Revealing Light", ygo_spell_type="Continuous",
    text="Opponent cannot attack for 3 turns. Flip all face-down opponent monsters face-up.",
    resolve=_swords_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/72302403.jpg",
)

def _sword_of_dark_destruction_setup(obj, state):
    """+400 ATK and -200 DEF to the monster it equips, while both are on the field."""
    def _filter(event, state):
        target_id = getattr(obj.state, 'equipped_to', None)
        if (not target_id or event.payload.get('object_id') != target_id
                or event.type not in (EventType.QUERY_POWER, EventType.QUERY_TOUGHNESS)):
            return False
        target = state.objects.get(target_id)
        return (obj.zone == ZoneType.SPELL_TRAP_ZONE and not obj.state.face_down
                and target is not None and target.zone == ZoneType.MONSTER_ZONE)

    def _handler(event, state):
        change = 400 if event.type == EventType.QUERY_POWER else -200
        event.payload['value'] = event.payload.get('value', 0) + change
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=event)

    return [
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.QUERY, filter=_filter, handler=_handler,
                    duration='forever'),
        equip_link(obj),
    ]


SWORD_OF_DARK_DESTRUCTION = make_ygo_spell(
    "Sword of Dark Destruction", ygo_spell_type="Equip",
    text="Equip to a DARK monster: it gains 400 ATK and loses 200 DEF.",
    setup_interceptors=_sword_of_dark_destruction_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/37120512.jpg",
)
SWORD_OF_DARK_DESTRUCTION.target_requirements = [
    YgoTarget("a face-up DARK monster on the field", face_up_dark_monster_on_field)]

MOUNTAIN_FIELD = make_ygo_spell(
    "Mountain", ygo_spell_type="Field",
    text="All Dragon, Winged Beast, and Thunder monsters gain 200 ATK/DEF.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/50913601.jpg",
)

def _monster_reborn_resolve(event, state):
    targets = event.payload.get('targets', [])
    player_id = event.payload.get('player')
    if targets and player_id:
        return revive_from_graveyard(state, player_id, targets[0])
    return []

MONSTER_REBORN = make_ygo_spell(
    "Monster Reborn", ygo_spell_type="Normal",
    text="Special Summon 1 monster from either player's GY.",
    resolve=_monster_reborn_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/83764719.jpg",
)
MONSTER_REBORN.target_requirements = [
    YgoTarget("a monster in either Graveyard, with room", graveyard_monster_with_room)]

# Ritual Spell
def _ritual_resolve(event, state):
    """Emit a ritual marker. Nothing performs a Ritual Summon: the marker changes nothing."""
    return [Event(type=EventType.YGO_CHAIN_LINK,
                  payload={'effect': 'ritual_summon_marker',
                           'controller': event.payload.get('player')})]

BLACK_ILLUSION_RITUAL = make_ygo_spell(
    "Black Illusion Ritual", ygo_spell_type="Ritual",
    text="This card is used to Ritual Summon 'Relinquished'.",
    resolve=_ritual_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/41426869.jpg",
)

# =============================================================================
# Traps
# =============================================================================

def _mirror_force_resolve(event, state):
    controller = event.payload.get('player', '')
    return destroy_attacking_monsters(state, controller)

MIRROR_FORCE = make_ygo_trap(
    "Mirror Force", ygo_trap_type="Normal",
    text="When an opponent's monster attacks: Destroy all ATK-position monsters your opponent controls.",
    resolve=_mirror_force_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/44095762.jpg",
)

def _sakuretsu_resolve(event, state):
    target_id = (event.payload.get('targets') or [None])[0]
    if target_id:
        obj = state.objects.get(target_id)
        if obj:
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
            return [Event(type=EventType.YGO_DESTROY,
                          payload={'card_id': target_id, 'card_name': obj.name})]
    return []

SAKURETSU_ARMOR = make_ygo_trap(
    "Sakuretsu Armor", ygo_trap_type="Normal",
    text="When an opponent's monster attacks: Destroy that monster.",
    resolve=_sakuretsu_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/56120475.jpg",
)
SAKURETSU_ARMOR.target_requirements = [
    YgoTarget("a face-up Attack Position monster your opponent controls", opponents_attack_position_monster)]

def _call_of_the_haunted_resolve(event, state):
    """Special Summon the target from its controller's Graveyard in Attack Position; this card
    remembers it (``haunted``) while both stay on the field."""
    target_id = (event.payload.get('targets') or [None])[0]
    player_id = event.payload.get('player')
    call = state.objects.get(event.payload.get('card_id'))
    target = state.objects.get(target_id) if target_id else None
    if not (call and target and player_id) or not own_graveyard_monster_with_room(state, player_id, target):
        return []
    call.state.haunted = target_id
    return revive_from_graveyard(state, player_id, target_id)


def _call_of_the_haunted_setup(obj, state):
    """When Call of the Haunted leaves the field, the monster it revived is destroyed; when that
    monster leaves the field first, the link ends."""
    def _filter(event, state):
        haunted = getattr(obj.state, 'haunted', None)
        if not haunted:
            return False
        monster = state.objects.get(haunted)
        return (obj.zone != ZoneType.SPELL_TRAP_ZONE
                or monster is None or monster.zone != ZoneType.MONSTER_ZONE)

    def _handler(event, state):
        haunted = obj.state.haunted
        obj.state.haunted = None
        monster = state.objects.get(haunted)
        events = []
        if obj.zone != ZoneType.SPELL_TRAP_ZONE and monster is not None and monster.zone == ZoneType.MONSTER_ZONE:
            events.append(Event(type=EventType.YGO_DESTROY,
                                payload={'target_ids': [haunted], 'source_id': obj.id, 'reason': 'effect'},
                                source=obj.id, controller=obj.controller))
        return InterceptorResult(action=InterceptorAction.REACT, new_events=events)

    return [Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                        priority=InterceptorPriority.REACT, filter=_filter, handler=_handler,
                        duration='forever')]


CALL_OF_THE_HAUNTED = make_ygo_trap(
    "Call of the Haunted", ygo_trap_type="Continuous",
    text="Special Summon 1 monster from your GY. If this card leaves, destroy that monster.",
    resolve=_call_of_the_haunted_resolve,
    setup_interceptors=_call_of_the_haunted_setup,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/97077563.jpg",
)
CALL_OF_THE_HAUNTED.target_requirements = [
    YgoTarget("a monster in your Graveyard, with room", own_graveyard_monster_with_room)]

def _solemn_judgment_resolve(event, state):
    """Negate a summon or spell/trap activation (pay half LP)."""
    player_id = event.payload.get('player')
    if not player_id:
        return []
    player = state.players.get(player_id)
    if not player:
        return []
    old_lp = player.lp
    paid = old_lp // 2
    player.lp = old_lp - paid
    return [
        Event(type=EventType.YGO_LP_CHANGE,
              payload={'player': player_id, 'amount': -paid, 'source': 'Solemn Judgment'}),
        Event(type=EventType.YGO_CHAIN_LINK,
              payload={'effect': 'negate_activation', 'controller': player_id}),
    ]

SOLEMN_JUDGMENT = make_ygo_trap(
    "Solemn Judgment", ygo_trap_type="Counter",
    text="Pay half LP: Negate a Summon or Spell/Trap activation and destroy it.",
    resolve=_solemn_judgment_resolve,
    image_url="https://images.ygoprodeck.com/images/cards_cropped/41420027.jpg",
)

# =============================================================================
# Ritual Monster
# =============================================================================

RELINQUISHED = make_ygo_monster(
    "Relinquished", atk=0, def_val=0, level=1,
    attribute="DARK", ygo_monster_type="Ritual",
    subtypes={"Spellcaster"},
    text="Equipped with 1 opponent's monster. Gains that monster's ATK/DEF.",
    image_url="https://images.ygoprodeck.com/images/cards_cropped/64631466.jpg",
)


# =============================================================================
# Card Registry
# =============================================================================

YGO_STARTER_CARDS = {card.name: card for card in [
    BATTLE_OX, GIANT_SOLDIER, MYSTICAL_ELF, DARK_BLADE, ALEXANDRITE_DRAGON,
    GENE_WARPED_WARWOLF, LUSTER_DRAGON, VORSE_RAIDER, SUMMONED_SKULL, COSMO_QUEEN,
    KURIBOH_TOKEN, SANGAN_SCOUT,
    MAN_EATER_BUG, MAGICIAN_OF_FAITH, SPEAR_DRAGON, BREAKER_THE_MAGICAL_WARRIOR,
    EFFECT_VEILER, WITCH_OF_THE_BLACK_FOREST, MARAUDING_CAPTAIN, TUNE_WARRIOR,
    DARK_HOLE, MYSTICAL_SPACE_TYPHOON, SWORDS_OF_REVEALING_LIGHT,
    SWORD_OF_DARK_DESTRUCTION, MOUNTAIN_FIELD, MONSTER_REBORN, BLACK_ILLUSION_RITUAL,
    MIRROR_FORCE, SAKURETSU_ARMOR, CALL_OF_THE_HAUNTED, SOLEMN_JUDGMENT,
    RELINQUISHED,
]}


# =============================================================================
# Pre-built Decks (40 cards each)
# =============================================================================

WARRIOR_DECK = (
    [DARK_BLADE] * 3 + [BATTLE_OX] * 3 + [VORSE_RAIDER] * 3 +
    [MARAUDING_CAPTAIN] * 2 + [TUNE_WARRIOR] * 2 + [GENE_WARPED_WARWOLF] * 2 +
    [SUMMONED_SKULL] * 2 + [KURIBOH_TOKEN] * 2 + [SANGAN_SCOUT] * 2 +
    [MAN_EATER_BUG] * 2 + [GIANT_SOLDIER] * 1 +
    [DARK_HOLE] * 1 + [MONSTER_REBORN] * 1 + [MYSTICAL_SPACE_TYPHOON] * 2 +
    [SWORDS_OF_REVEALING_LIGHT] * 1 + [SWORD_OF_DARK_DESTRUCTION] * 2 +
    [MOUNTAIN_FIELD] * 1 +
    [MIRROR_FORCE] * 2 + [SAKURETSU_ARMOR] * 2 + [CALL_OF_THE_HAUNTED] * 1 +
    [SOLEMN_JUDGMENT] * 2 + [LUSTER_DRAGON] * 1
)
# Nothing in play can summon from the Extra Deck.
WARRIOR_EXTRA_DECK = []

SPELLCASTER_DECK = (
    [MYSTICAL_ELF] * 3 + [MAGICIAN_OF_FAITH] * 3 + [BREAKER_THE_MAGICAL_WARRIOR] * 3 +
    [WITCH_OF_THE_BLACK_FOREST] * 2 + [EFFECT_VEILER] * 2 + [ALEXANDRITE_DRAGON] * 2 +
    [LUSTER_DRAGON] * 2 + [COSMO_QUEEN] * 1 + [GIANT_SOLDIER] * 2 +
    [KURIBOH_TOKEN] * 2 + [SANGAN_SCOUT] * 1 +
    [DARK_HOLE] * 1 + [MONSTER_REBORN] * 1 + [MYSTICAL_SPACE_TYPHOON] * 2 +
    [SWORDS_OF_REVEALING_LIGHT] * 1 + [BLACK_ILLUSION_RITUAL] * 1 +
    [SWORD_OF_DARK_DESTRUCTION] * 1 + [MOUNTAIN_FIELD] * 1 +
    [MIRROR_FORCE] * 2 + [SAKURETSU_ARMOR] * 2 + [SOLEMN_JUDGMENT] * 2 +
    [CALL_OF_THE_HAUNTED] * 1 + [RELINQUISHED] * 1 + [MAN_EATER_BUG] * 1
)
SPELLCASTER_EXTRA_DECK = []
