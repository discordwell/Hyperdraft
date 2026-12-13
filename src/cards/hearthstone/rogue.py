"""Hearthstone Rogue Cards - Basic + Classic"""
from src.engine.turn_state import _get_rng
import re
from src.engine.game import make_minion, make_spell, make_weapon
from src.engine.types import Event, EventType, CardType, GameObject, GameState, ZoneType, Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult, new_id
from src.cards.interceptor_helpers import (
    get_enemy_targets, get_enemy_minions, get_friendly_minions, get_enemy_hero_id
)

# Re-import from classic.py
from src.cards.hearthstone.classic import BACKSTAB, SPRINT


# ============================================================================
# BASIC ROGUE CARDS
# ============================================================================

# DEADLY_POISON - 1 mana spell, Give your weapon +2 Attack
def deadly_poison_effect(obj, state, targets):
    """Increase weapon attack by 2"""
    player = state.players.get(obj.controller)
    if player and player.weapon_attack > 0:
        player.weapon_attack += 2
    return []

DEADLY_POISON = make_spell(
    name="Deadly Poison",
    mana_cost="{1}",
    text="Give your weapon +2 Attack.",
    spell_effect=deadly_poison_effect
)

# SINISTER_STRIKE - 1 mana spell, Deal 3 damage to enemy hero
def sinister_strike_effect(obj, state, targets):
    """Deal 3 damage to enemy hero"""
    enemy_hero = get_enemy_hero_id(obj, state)
    if enemy_hero:
        return [Event(
            type=EventType.DAMAGE,
            payload={'target': enemy_hero, 'amount': 3, 'source': obj.id, 'from_spell': True},
            source=obj.id
        )]
    return []

SINISTER_STRIKE = make_spell(
    name="Sinister Strike",
    mana_cost="{1}",
    text="Deal 3 damage to the enemy hero.",
    spell_effect=sinister_strike_effect
)

# SAP - 2 mana spell, Return an enemy minion to hand
def _sap_resolve(obj, state, target_id):
    """Bounce the chosen enemy minion back to its owner's hand."""
    if not target_id or target_id not in state.objects:
        return []
    return [Event(
        type=EventType.RETURN_TO_HAND,
        payload={'object_id': target_id},
        source=obj.id
    )]


def sap_effect(obj, state, targets):
    """Return an enemy minion to hand.

    PendingChoice: the controlling player chooses which enemy minion to
    bounce. AI preserves the highest-attack auto-pick via ``heuristic_pick``.
    Humans get a real call (e.g. bounce the buffed minion vs the threat).
    """
    enemies = get_enemy_minions(obj, state)
    enemy_objs = [state.objects[mid] for mid in enemies if mid in state.objects]
    if not enemy_objs:
        return []

    # Legacy explicit-target path (e.g. battlecry click targeting in tests).
    if targets:
        explicit = targets[0]
        if isinstance(explicit, dict):
            explicit = explicit.get('id')
        if explicit in {m.id for m in enemy_objs}:
            return _sap_resolve(obj, state, explicit)

    from src.engine.pending_choice_helpers import create_choice_and_resolve

    best = max(enemy_objs, key=lambda m: m.characteristics.power or 0)
    options = [
        {
            'id': m.id,
            'label': getattr(m.card_def, 'name', None) or m.name,
            'description': f"{m.characteristics.power}/{m.characteristics.toughness}",
        }
        for m in enemy_objs
    ]

    def _resolve_handler(choice, selected, st):
        tid = selected[0] if selected else best.id
        if isinstance(tid, dict):
            tid = tid.get('id', best.id)
        return _sap_resolve(obj, st, tid)

    return create_choice_and_resolve(
        state,
        choice_type='target',
        player_id=obj.controller,
        prompt='Choose an enemy minion to return to its owner\'s hand.',
        options=options,
        source_id=obj.id,
        min_choices=1,
        max_choices=1,
        handler=_resolve_handler,
        heuristic_pick=[best.id],
    )


SAP = make_spell(
    name="Sap",
    mana_cost="{2}",
    text="Return an enemy minion to its owner's hand.",
    spell_effect=sap_effect
)

# SHIV - 2 mana spell, Deal 1 damage, draw a card
def shiv_effect(obj, state, targets):
    """Deal 1 damage and draw a card"""
    events = []
    enemies = get_enemy_targets(obj, state)
    if enemies:
        target = _get_rng(state).choice(enemies)
        events.append(Event(
            type=EventType.DAMAGE,
            payload={'target': target, 'amount': 1, 'source': obj.id, 'from_spell': True},
            source=obj.id
        ))
    events.append(Event(
        type=EventType.DRAW,
        payload={'player': obj.controller, 'count': 1},
        source=obj.id
    ))
    return events

SHIV = make_spell(
    name="Shiv",
    mana_cost="{2}",
    text="Deal 1 damage. Draw a card.",
    spell_effect=shiv_effect
)

# FAN_OF_KNIVES - 3 mana spell, Deal 1 to all enemy minions, draw a card
def fan_of_knives_effect(obj, state, targets):
    """Deal 1 damage to all enemy minions and draw a card"""
    events = []
    enemies = get_enemy_minions(obj, state)
    for enemy_id in enemies:
        events.append(Event(
            type=EventType.DAMAGE,
            payload={'target': enemy_id, 'amount': 1, 'source': obj.id, 'from_spell': True},
            source=obj.id
        ))
    events.append(Event(
        type=EventType.DRAW,
        payload={'player': obj.controller, 'count': 1},
        source=obj.id
    ))
    return events

FAN_OF_KNIVES = make_spell(
    name="Fan of Knives",
    mana_cost="{3}",
    text="Deal 1 damage to all enemy minions. Draw a card.",
    spell_effect=fan_of_knives_effect
)

# ASSASSINATE - 5 mana spell, Destroy an enemy minion
def _assassinate_resolve(obj, state, target_id):
    """Kill the chosen enemy minion outright."""
    if not target_id or target_id not in state.objects:
        return []
    return [Event(
        type=EventType.OBJECT_DESTROYED,
        payload={'object_id': target_id, 'reason': 'assassinate'},
        source=obj.id
    )]


def assassinate_effect(obj, state, targets):
    """Destroy an enemy minion.

    PendingChoice: the caster picks the kill target. AI preserves the
    highest-attack auto-pick via ``heuristic_pick``. Humans can sequence
    around taunts, deathrattles, and untargetable threats.
    """
    enemies = get_enemy_minions(obj, state)
    enemy_objs = [state.objects[mid] for mid in enemies if mid in state.objects]
    if not enemy_objs:
        return []

    if targets:
        explicit = targets[0]
        if isinstance(explicit, dict):
            explicit = explicit.get('id')
        if explicit in {m.id for m in enemy_objs}:
            return _assassinate_resolve(obj, state, explicit)

    from src.engine.pending_choice_helpers import create_choice_and_resolve

    best = max(enemy_objs, key=lambda m: m.characteristics.power or 0)
    options = [
        {
            'id': m.id,
            'label': getattr(m.card_def, 'name', None) or m.name,
            'description': f"{m.characteristics.power}/{m.characteristics.toughness}",
        }
        for m in enemy_objs
    ]

    def _resolve_handler(choice, selected, st):
        tid = selected[0] if selected else best.id
        if isinstance(tid, dict):
            tid = tid.get('id', best.id)
        return _assassinate_resolve(obj, st, tid)

    return create_choice_and_resolve(
        state,
        choice_type='target',
        player_id=obj.controller,
        prompt='Choose an enemy minion to destroy.',
        options=options,
        source_id=obj.id,
        min_choices=1,
        max_choices=1,
        handler=_resolve_handler,
        heuristic_pick=[best.id],
    )


ASSASSINATE = make_spell(
    name="Assassinate",
    mana_cost="{5}",
    text="Destroy an enemy minion.",
    spell_effect=assassinate_effect
)

# ASSASSINS_BLADE - 3/4 weapon, cost 5
ASSASSINS_BLADE = make_weapon(
    name="Assassin's Blade",
    mana_cost="{5}",
    attack=3,
    durability=4,
    text=""
)

# VANISH - 6 mana spell, Return all minions to their owner's hand
def vanish_effect(obj, state, targets):
    """Return all minions to hand"""
    events = []
    # Get all minions on board
    for zone_id, zone in state.zones.items():
        if zone.type == ZoneType.BATTLEFIELD:
            for obj_id in list(zone.objects):
                game_obj = state.objects.get(obj_id)
                if game_obj and CardType.MINION in game_obj.characteristics.types:
                    events.append(Event(
                        type=EventType.RETURN_TO_HAND,
                        payload={'object_id': obj_id},
                        source=obj.id
                    ))
    return events

VANISH = make_spell(
    name="Vanish",
    mana_cost="{6}",
    text="Return all minions to their owner's hand.",
    spell_effect=vanish_effect
)


# ============================================================================
# CLASSIC ROGUE CARDS
# ============================================================================

# COLD_BLOOD - 1 mana spell, Give +2 Attack. Combo: +4 instead
def cold_blood_effect(obj, state, targets):
    """Give a minion +2 Attack. Combo: +4 Attack instead"""
    player = state.players.get(obj.controller)
    combo = player and player.cards_played_this_turn > 0
    bonus = 4 if combo else 2

    friendly = get_friendly_minions(obj, state, exclude_self=False)
    if friendly:
        target = _get_rng(state).choice(friendly)
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': target, 'power_mod': bonus, 'toughness_mod': 0, 'duration': 'permanent'},
            source=obj.id
        )]
    return []

COLD_BLOOD = make_spell(
    name="Cold Blood",
    mana_cost="{1}",
    text="Give a minion +2 Attack. Combo: +4 Attack instead.",
    spell_effect=cold_blood_effect
)

# CONCEAL - 1 mana spell, Give all friendly minions Stealth until your next turn
def conceal_effect(obj, state, targets):
    """Give all friendly minions Stealth until your next turn."""
    friendly = get_friendly_minions(obj, state, exclude_self=False)
    stealthed_ids = []
    for mid in friendly:
        m = state.objects.get(mid)
        if m:
            m.state.stealth = True
            stealthed_ids.append(mid)

    if not stealthed_ids:
        return []

    # Register start-of-turn interceptor to remove stealth at start of your next turn
    controller_id = obj.controller

    def start_turn_filter(event, s):
        return (event.type == EventType.TURN_START and
                event.payload.get('player') == controller_id)

    def start_turn_handler(event, s):
        for mid in stealthed_ids:
            m = s.objects.get(mid)
            if m and m.zone == ZoneType.BATTLEFIELD:
                m.state.stealth = False
        # Self-remove this interceptor
        int_id = start_turn_handler._interceptor_id
        if int_id in s.interceptors:
            del s.interceptors[int_id]
        return InterceptorResult(action=InterceptorAction.REACT)

    int_obj = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=controller_id,
        priority=InterceptorPriority.REACT,
        filter=start_turn_filter,
        handler=start_turn_handler,
        duration='until_next_turn'
    )
    start_turn_handler._interceptor_id = int_obj.id
    state.interceptors[int_obj.id] = int_obj

    return []

CONCEAL = make_spell(
    name="Conceal",
    mana_cost="{1}",
    text="Give your minions Stealth until your next turn.",
    spell_effect=conceal_effect
)

# BETRAYAL - 2 mana spell, Enemy minion deals its damage to the minions next to it
def _betrayal_resolve(obj, state, target_id):
    """Splash the chosen enemy minion's attack onto its neighbours."""
    from src.cards.interceptor_helpers import get_adjacent_enemy_minions
    if not target_id or target_id not in state.objects:
        return []
    target = state.objects.get(target_id)
    if not target:
        return []
    adjacent = get_adjacent_enemy_minions(target_id, state)
    damage = target.characteristics.power or 0
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': adj_id, 'amount': damage, 'source': target_id},
        source=obj.id
    ) for adj_id in adjacent]


def betrayal_effect(obj, state, targets):
    """An enemy minion deals its damage to the minions next to it.

    PendingChoice: caster picks the enemy whose neighbours take the splash.
    AI preserves the highest-attack pick (the most painful neighbour swing)
    via ``heuristic_pick``.
    """
    enemy_minions = get_enemy_minions(obj, state)
    enemy_objs = [state.objects[mid] for mid in enemy_minions if mid in state.objects]
    if not enemy_objs:
        return []

    if targets:
        explicit = targets[0]
        if isinstance(explicit, dict):
            explicit = explicit.get('id')
        if explicit in {m.id for m in enemy_objs}:
            return _betrayal_resolve(obj, state, explicit)

    from src.engine.pending_choice_helpers import create_choice_and_resolve

    best = max(enemy_objs, key=lambda m: m.characteristics.power or 0)
    options = [
        {
            'id': m.id,
            'label': getattr(m.card_def, 'name', None) or m.name,
            'description': f"{m.characteristics.power}/{m.characteristics.toughness}",
        }
        for m in enemy_objs
    ]

    def _resolve_handler(choice, selected, st):
        tid = selected[0] if selected else best.id
        if isinstance(tid, dict):
            tid = tid.get('id', best.id)
        return _betrayal_resolve(obj, st, tid)

    return create_choice_and_resolve(
        state,
        choice_type='target',
        player_id=obj.controller,
        prompt='Choose an enemy minion to lash out at its neighbours.',
        options=options,
        source_id=obj.id,
        min_choices=1,
        max_choices=1,
        handler=_resolve_handler,
        heuristic_pick=[best.id],
    )

BETRAYAL = make_spell(
    name="Betrayal",
    mana_cost="{2}",
    text="An enemy minion deals its damage to the minions next to it.",
    spell_effect=betrayal_effect
)

# EVISCERATE - 2 mana spell, Deal 2 damage. Combo: 4 damage
def _eviscerate_resolve(obj, state, target_id, damage):
    """Deal the eviscerate damage to the chosen character."""
    if not target_id or target_id not in state.objects:
        return []
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': target_id, 'amount': damage, 'source': obj.id, 'from_spell': True},
        source=obj.id
    )]


def eviscerate_effect(obj, state, targets):
    """Deal 2 damage. Combo: Deal 4 damage instead.

    PendingChoice: caster picks the damage target. Options include enemy
    minions plus the enemy hero (face). AI keeps the prior preference —
    minions first, hero as fallback — by ``heuristic_pick`` ranking.
    """
    player = state.players.get(obj.controller)
    combo = player and player.cards_played_this_turn > 0
    damage = 4 if combo else 2

    # Explicit target path (e.g. frontend pre-resolves the click).
    if targets:
        explicit = targets[0] if isinstance(targets, list) else targets
        if isinstance(explicit, dict):
            explicit = explicit.get('id')
        return _eviscerate_resolve(obj, state, explicit, damage)

    enemies = get_enemy_targets(obj, state)
    enemy_minion_ids = set(get_enemy_minions(obj, state))
    if not enemies:
        return []

    options = []
    for eid in enemies:
        ent = state.objects.get(eid)
        if ent is None:
            continue
        label = getattr(ent.card_def, 'name', None) or ent.name
        if eid in enemy_minion_ids:
            desc = f"{ent.characteristics.power}/{ent.characteristics.toughness}"
        else:
            desc = "Hero"
        options.append({'id': eid, 'label': label, 'description': desc})
    if not options:
        return []

    # Heuristic: prefer enemy minions over hero (legacy behavior), highest attack within.
    minion_opts = [o for o in options if o['id'] in enemy_minion_ids]
    if minion_opts:
        best = max(
            minion_opts,
            key=lambda o: state.objects[o['id']].characteristics.power or 0,
        )['id']
    else:
        best = options[0]['id']

    from src.engine.pending_choice_helpers import create_choice_and_resolve

    def _resolve_handler(choice, selected, st):
        tid = selected[0] if selected else best
        if isinstance(tid, dict):
            tid = tid.get('id', best)
        return _eviscerate_resolve(obj, st, tid, damage)

    return create_choice_and_resolve(
        state,
        choice_type='target',
        player_id=obj.controller,
        prompt='Choose a character to eviscerate.',
        options=options,
        source_id=obj.id,
        min_choices=1,
        max_choices=1,
        handler=_resolve_handler,
        heuristic_pick=[best],
    )

EVISCERATE = make_spell(
    name="Eviscerate",
    mana_cost="{2}",
    text="Deal 2 damage. Combo: Deal 4 damage instead.",
    spell_effect=eviscerate_effect
)

# BLADE_FLURRY - 4 mana spell, Destroy weapon and deal its damage to all enemies
def blade_flurry_effect(obj, state, targets):
    """Destroy your weapon and deal its damage to all enemy minions"""
    events = []
    player = state.players.get(obj.controller)
    if player and player.weapon_attack > 0:
        damage = player.weapon_attack
        # Deal damage to all enemy minions
        enemies = get_enemy_minions(obj, state)
        for enemy_id in enemies:
            events.append(Event(
                type=EventType.DAMAGE,
                payload={'target': enemy_id, 'amount': damage, 'source': obj.id, 'from_spell': True},
                source=obj.id
            ))
        # Destroy weapon
        player.weapon_attack = 0
        player.weapon_durability = 0
    return events

BLADE_FLURRY = make_spell(
    name="Blade Flurry",
    mana_cost="{4}",
    text="Destroy your weapon and deal its damage to all enemy minions.",
    spell_effect=blade_flurry_effect
)

# DEFIAS_RINGLEADER - 2/2, cost 2, Combo: Summon 2/1 Defias Bandit
def defias_ringleader_battlecry(obj, state):
    """Combo: Summon a 2/1 Defias Bandit"""
    player = state.players.get(obj.controller)
    if player and player.cards_played_this_turn > 0:
        return [Event(
            type=EventType.CREATE_TOKEN,
            payload={
                'controller': obj.controller,
                'token': {'name': 'Defias Bandit', 'power': 2, 'toughness': 1, 'types': {CardType.MINION}}
            },
            source=obj.id
        )]
    return []

DEFIAS_RINGLEADER = make_minion(
    name="Defias Ringleader",
    mana_cost="{2}",
    attack=2,
    health=2,
    text="Combo: Summon a 2/1 Defias Bandit.",
    battlecry=defias_ringleader_battlecry
)

# PATIENT_ASSASSIN - 1/1, cost 2, Stealth. Destroy any minion damaged by this minion.
def patient_assassin_setup(obj, state):
    """Destroy any minion damaged by this minion."""
    from src.cards.interceptor_helpers import make_damage_trigger

    def destroy_damaged(event, s):
        target_id = event.payload.get('target')
        target = s.objects.get(target_id)
        if target and CardType.MINION in target.characteristics.types:
            return [Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': target_id, 'reason': 'patient_assassin'},
                source=obj.id
            )]
        return []

    return [make_damage_trigger(obj, destroy_damaged)]

PATIENT_ASSASSIN = make_minion(
    name="Patient Assassin",
    mana_cost="{2}",
    attack=1,
    health=1,
    text="Stealth. Destroy any minion damaged by this minion.",
    keywords={"stealth"},
    setup_interceptors=patient_assassin_setup
)

# SI7_AGENT - 3/3, cost 3, Combo: Deal 2 damage
def si7_agent_battlecry(obj, state):
    """Combo: Deal 2 damage"""
    player = state.players.get(obj.controller)
    if player and player.cards_played_this_turn > 0:
        # Prefer enemy minions over hero for targeting
        enemy_minions = get_enemy_minions(obj, state)
        if enemy_minions:
            target = _get_rng(state).choice(enemy_minions)
        else:
            enemies = get_enemy_targets(obj, state)
            target = _get_rng(state).choice(enemies) if enemies else None

        if target:
            return [Event(
                type=EventType.DAMAGE,
                payload={'target': target, 'amount': 2, 'source': obj.id},
                source=obj.id
            )]
    return []

SI7_AGENT = make_minion(
    name="SI:7 Agent",
    mana_cost="{3}",
    attack=3,
    health=3,
    text="Combo: Deal 2 damage.",
    battlecry=si7_agent_battlecry
)

# PERDITIONS_BLADE - 2/2 weapon, cost 3, Battlecry: Deal 1 damage. Combo: Deal 2 instead.
def perditions_blade_setup(obj, state):
    """Battlecry: Deal 1 damage. Combo: Deal 2 instead."""
    from src.engine.types import Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult, new_id

    def etb_filter(event, s):
        return (event.type == EventType.ZONE_CHANGE and
                event.payload.get('object_id') == obj.id and
                event.payload.get('to_zone_type') == ZoneType.BATTLEFIELD)

    def etb_handler(event, s):
        player = s.players.get(obj.controller)
        combo = player and player.cards_played_this_turn > 0
        damage = 2 if combo else 1
        enemies = get_enemy_targets(obj, s)
        if enemies:
            target = _get_rng(s).choice(enemies)
            return InterceptorResult(
                action=InterceptorAction.REACT,
                new_events=[Event(
                    type=EventType.DAMAGE,
                    payload={'target': target, 'amount': damage, 'source': obj.id},
                    source=obj.id
                )]
            )
        return InterceptorResult(action=InterceptorAction.PASS)

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=etb_filter,
        handler=etb_handler,
        duration='while_on_battlefield'
    )]

PERDITIONS_BLADE = make_weapon(
    name="Perdition's Blade",
    mana_cost="{3}",
    attack=2,
    durability=2,
    text="Battlecry: Deal 1 damage. Combo: Deal 2 instead.",
    setup_interceptors=perditions_blade_setup
)

# MASTER_OF_DISGUISE - 4/4, cost 4, Battlecry: Give a friendly minion Stealth until it deals damage or your next turn
def master_of_disguise_battlecry(obj, state):
    """Battlecry: Give a friendly minion Stealth until it deals damage or your next turn."""
    friendly = get_friendly_minions(obj, state, exclude_self=False)
    # Exclude self
    friendly = [mid for mid in friendly if mid != obj.id]
    if not friendly:
        return []

    target_id = _get_rng(state).choice(friendly)
    target = state.objects.get(target_id)
    if not target:
        return []

    target.state.stealth = True
    controller_id = obj.controller

    # Create a removal function that both interceptors can use
    def remove_stealth_and_cleanup(s, cleanup_int_id, partner_int_id):
        t = s.objects.get(target_id)
        if t and t.zone == ZoneType.BATTLEFIELD:
            t.state.stealth = False
        # Remove both interceptors
        for iid in [cleanup_int_id, partner_int_id]:
            if iid in s.interceptors:
                del s.interceptors[iid]

    # Interceptor 1: Remove stealth when the minion deals damage
    def damage_filter(event, s):
        if event.type != EventType.DAMAGE:
            return False
        return event.payload.get('source') == target_id

    def damage_handler(event, s):
        remove_stealth_and_cleanup(s, damage_handler._interceptor_id, turn_handler._interceptor_id)
        return InterceptorResult(action=InterceptorAction.REACT)

    # Interceptor 2: Remove stealth at start of your next turn
    def turn_filter(event, s):
        return (event.type == EventType.TURN_START and
                event.payload.get('player') == controller_id)

    def turn_handler(event, s):
        remove_stealth_and_cleanup(s, turn_handler._interceptor_id, damage_handler._interceptor_id)
        return InterceptorResult(action=InterceptorAction.REACT)

    int_damage = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=controller_id,
        priority=InterceptorPriority.REACT,
        filter=damage_filter,
        handler=damage_handler,
        duration='until_triggered'
    )
    damage_handler._interceptor_id = int_damage.id

    int_turn = Interceptor(
        id=new_id(),
        source=obj.id,
        controller=controller_id,
        priority=InterceptorPriority.REACT,
        filter=turn_filter,
        handler=turn_handler,
        duration='until_triggered'
    )
    turn_handler._interceptor_id = int_turn.id

    state.interceptors[int_damage.id] = int_damage
    state.interceptors[int_turn.id] = int_turn

    return []

MASTER_OF_DISGUISE = make_minion(
    name="Master of Disguise",
    mana_cost="{4}",
    attack=4,
    health=4,
    text="Battlecry: Give a friendly minion Stealth until it deals damage or your next turn.",
    battlecry=master_of_disguise_battlecry
)

# KIDNAPPER - 5/3, cost 6, Combo: Return enemy minion to hand
def kidnapper_battlecry(obj, state):
    """Combo: Return an enemy minion to its owner's hand"""
    player = state.players.get(obj.controller)
    if player and player.cards_played_this_turn > 0:
        enemies = get_enemy_minions(obj, state)
        if enemies:
            target = _get_rng(state).choice(enemies)
            return [Event(
                type=EventType.RETURN_TO_HAND,
                payload={'object_id': target},
                source=obj.id
            )]
    return []

KIDNAPPER = make_minion(
    name="Kidnapper",
    mana_cost="{6}",
    attack=5,
    health=3,
    text="Combo: Return an enemy minion to its owner's hand.",
    battlecry=kidnapper_battlecry
)

# EDWIN_VANCLEEF - 2/2, cost 3, Combo: +2/+2 per card played this turn (Legendary)
def edwin_vancleef_battlecry(obj, state):
    """Combo: Gain +2/+2 for each card played earlier this turn"""
    player = state.players.get(obj.controller)
    if player and player.cards_played_this_turn > 0:
        bonus = player.cards_played_this_turn * 2
        return [Event(
            type=EventType.PT_MODIFICATION,
            payload={'object_id': obj.id, 'power_mod': bonus, 'toughness_mod': bonus, 'duration': 'permanent'},
            source=obj.id
        )]
    return []

EDWIN_VANCLEEF = make_minion(
    name="Edwin VanCleef",
    mana_cost="{3}",
    attack=2,
    health=2,
    text="Combo: Gain +2/+2 for each card played earlier this turn.",
    battlecry=edwin_vancleef_battlecry,
)

# PREPARATION - 0 mana spell, The next spell you cast this turn costs (3) less
def preparation_effect(obj, state, targets):
    """The next spell you cast this turn costs (3) less."""
    from src.cards.interceptor_helpers import add_one_shot_cost_reduction
    player = state.players.get(obj.controller)
    if player:
        add_one_shot_cost_reduction(player, CardType.SPELL, 3, duration='this_turn')
    return []

PREPARATION = make_spell(
    name="Preparation",
    mana_cost="{0}",
    text="The next spell you cast this turn costs (3) less.",
    spell_effect=preparation_effect
)

# SHADOWSTEP - 0 mana spell, Return a friendly minion to your hand. It costs (2) less.
def shadowstep_effect(obj, state, targets):
    """Return a friendly minion to your hand. It costs (2) less."""
    if targets:
        target_id = targets[0]
    else:
        friendly = get_friendly_minions(obj, state, exclude_self=False)
        if not friendly:
            return []
        target_id = _get_rng(state).choice(friendly)
    target = state.objects.get(target_id)

    events = [Event(
        type=EventType.RETURN_TO_HAND,
        payload={'object_id': target_id},
        source=obj.id
    )]

    # Reduce the returned card's mana cost by 2 (min 0)
    if target:
        cost_str = target.characteristics.mana_cost or "{0}"
        numbers = re.findall(r'\{(\d+)\}', cost_str)
        current_cost = sum(int(n) for n in numbers) if numbers else 0
        new_cost = max(0, current_cost - 2)
        target.characteristics.mana_cost = "{" + str(new_cost) + "}"

    return events

SHADOWSTEP = make_spell(
    name="Shadowstep",
    mana_cost="{0}",
    text="Return a friendly minion to your hand. It costs (2) less.",
    spell_effect=shadowstep_effect
)

# HEADCRACK - 3 mana spell, Deal 2 damage to the enemy hero. Combo: Return this to your hand next turn.
def headcrack_effect(obj, state, targets):
    """Deal 2 damage to the enemy hero. Combo: Return this to your hand next turn."""
    events = []
    hero_id = get_enemy_hero_id(obj, state)
    if hero_id:
        events.append(Event(
            type=EventType.DAMAGE,
            payload={'target': hero_id, 'amount': 2, 'source': obj.id, 'from_spell': True},
            source=obj.id
        ))

    # Combo: If a card was played this turn before Headcrack, return it to hand at start of next turn
    player = state.players.get(obj.controller)
    if player and player.cards_played_this_turn > 0:
        controller_id = obj.controller
        card_def = obj.card_def  # Save reference to Headcrack's card definition

        def start_turn_filter(event, s):
            return (event.type == EventType.TURN_START and
                    event.payload.get('player') == controller_id)

        def start_turn_handler(event, s):
            # Add a copy of Headcrack to the player's hand
            result_events = [Event(
                type=EventType.ADD_TO_HAND,
                payload={'player': controller_id, 'card_def': card_def},
                source=obj.id
            )]
            # Self-remove this interceptor
            int_id = start_turn_handler._interceptor_id
            if int_id in s.interceptors:
                del s.interceptors[int_id]
            return InterceptorResult(action=InterceptorAction.REACT, new_events=result_events)

        int_obj = Interceptor(
            id=new_id(),
            source=obj.id,
            controller=controller_id,
            priority=InterceptorPriority.REACT,
            filter=start_turn_filter,
            handler=start_turn_handler,
            duration='until_triggered'
        )
        start_turn_handler._interceptor_id = int_obj.id
        state.interceptors[int_obj.id] = int_obj

    return events

HEADCRACK = make_spell(
    name="Headcrack",
    mana_cost="{3}",
    text="Deal 2 damage to the enemy hero. Combo: Return this to your hand next turn.",
    spell_effect=headcrack_effect
)


# ============================================================================
# EXPORTS
# ============================================================================

ROGUE_BASIC = [
    BACKSTAB,  # Re-imported from classic.py
    DEADLY_POISON,
    SINISTER_STRIKE,
    SAP,
    SHIV,
    FAN_OF_KNIVES,
    ASSASSINATE,
    SPRINT,  # Re-imported from classic.py
    ASSASSINS_BLADE,
    VANISH,
]

ROGUE_CLASSIC = [
    COLD_BLOOD,
    CONCEAL,
    BETRAYAL,
    EVISCERATE,
    BLADE_FLURRY,
    DEFIAS_RINGLEADER,
    PATIENT_ASSASSIN,
    SI7_AGENT,
    PERDITIONS_BLADE,
    MASTER_OF_DISGUISE,
    KIDNAPPER,
    EDWIN_VANCLEEF,
    PREPARATION,
    SHADOWSTEP,
    HEADCRACK,
]

ROGUE_CARDS = ROGUE_BASIC + ROGUE_CLASSIC
