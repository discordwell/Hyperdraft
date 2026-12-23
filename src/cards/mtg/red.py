"""Red cards of the Magic decks."""

from typing import Callable, Optional

from src.cards.card_factories import make_instant, make_sorcery
from src.cards.interceptor_helpers import (
    aimed, make_activated_ability, make_as_enters, make_attack_trigger, make_cost_reduction, make_etb_trigger,
    make_granted_ward, make_keyword_grant, make_pump_self_ability, make_spell_cast_trigger, make_spree_resolve, make_spree_setup,
    make_targeted_etb_trigger, make_warp_setup, may_discard_then, normalize_target, resolving, SpreeMode,
    target_ids, topmost_spell,
)
from src.engine import (
    CardType, Color, Event, EventType, GameObject, GameState, Interceptor, InterceptorAction, InterceptorPriority,
    InterceptorResult, make_creature, make_enchantment, new_id, ZoneType,
)
from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.queries import is_creature
from src.engine.spell_resolve import _flatten_targets
from src.engine.targeting import target_any, target_creature, TargetFilter, TargetRequirement
from src.engine.turn_state import _get_rng, life_lost_this_turn
from .shared import caster_and_spell, class_level, lessons_in_graveyard, on_battlefield, register_class_levels


def _controller_of(source_id: Optional[str], state: GameState) -> Optional[str]:
    source = state.objects.get(source_id) if source_id else None
    return source.controller if source is not None else None


def artists_talent_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Level 1: a noncreature spell cast loots (may discard, then draw).
    Level 2 ({2}{R}): your noncreature spells cost {1} less. Level 3 ({2}{R}):
    your sources' noncombat damage to an opponent or their permanents is +2."""
    def noncreature_filter(event: Event, state: GameState, source: GameObject) -> bool:
        if event.type not in (EventType.CAST, EventType.SPELL_CAST):
            return False
        caster = event.payload.get('caster') or event.controller
        if caster != source.controller:
            return False
        types = set(event.payload.get('types', []))
        return CardType.CREATURE not in types

    def loot_effect(event: Event, state: GameState) -> list[Event]:
        return may_discard_then(
            obj.controller, state, obj.id, "Artist's Talent: discard a card to draw a card?",
            lambda st: [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': 1}, source=obj.id)],
        )

    def cheaper(card: GameObject, player_id: str, st: GameState) -> bool:
        return (class_level(obj) >= 2 and player_id == obj.controller
                and CardType.CREATURE not in card.characteristics.types)

    def damage_filter(event: Event, st: GameState) -> bool:
        if event.type != EventType.DAMAGE or class_level(obj) < 3 or obj.zone != ZoneType.BATTLEFIELD:
            return False
        if event.payload.get('is_combat'):
            return False
        if _controller_of(event.payload.get('source') or event.source, st) != obj.controller:
            return False
        target = event.payload.get('target')
        if target in st.players:
            return target != obj.controller
        victim = st.objects.get(target)
        return victim is not None and victim.zone == ZoneType.BATTLEFIELD and victim.controller != obj.controller

    def plus_two(event: Event, st: GameState) -> InterceptorResult:
        boosted = event.copy()
        boosted.payload['amount'] = event.payload.get('amount', 0) + 2
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=boosted)

    register_class_levels(obj, "{2}{R}", "{2}{R}")
    return [
        make_spell_cast_trigger(obj, loot_effect, filter_fn=noncreature_filter),
        make_cost_reduction(obj, applies_to=cheaper, amount=1),
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.TRANSFORM, filter=damage_filter, handler=plus_two,
                    duration='while_on_battlefield'),
    ]


ARTISTS_TALENT = make_enchantment(
    name="Artist's Talent",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="(Gain the next level as a sorcery to add its ability.)\nWhenever you cast a noncreature spell, you may discard a card. If you do, draw a card.\n{2}{R}: Level 2\nNoncreature spells you cast cost {1} less to cast.\n{2}{R}: Level 3\nIf a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, it deals that much damage plus 2 instead.",
    subtypes={"Class"},
    setup_interceptors=artists_talent_setup,
)


MAX_SPEED = 4


def player_speed(state: GameState, player_id: str) -> int:
    player = state.players.get(player_id)
    return getattr(player, 'speed', 0) if player is not None else 0


def start_your_engines(obj: GameObject) -> list[Interceptor]:
    def start(event: Event, st: GameState) -> list[Event]:
        player = st.players.get(obj.controller)
        if player is not None and not getattr(player, 'speed', 0):
            player.speed = 1
        return []

    def opponent_lost_life(event: Event, st: GameState) -> bool:
        me = obj.controller
        if st.active_player != me or not 0 < player_speed(st, me) < MAX_SPEED:
            return False
        if getattr(st.players[me], 'speed_raised_turn', None) == st.turn_number:
            return False
        if event.type == EventType.LIFE_CHANGE:
            who, lost = event.payload.get('player'), event.payload.get('amount', 0) < 0
        elif event.type == EventType.DAMAGE:
            who, lost = event.payload.get('target'), event.payload.get('amount', 0) > 0
        else:
            return False
        return lost and who in st.players and who != me

    def raise_speed(event: Event, st: GameState) -> InterceptorResult:
        # Several "Start your engines!" cards hear one loss: the turn mark lets one raise it.
        player = st.players[obj.controller]
        if getattr(player, 'speed_raised_turn', None) != st.turn_number:
            player.speed = min(MAX_SPEED, player_speed(st, obj.controller) + 1)
            player.speed_raised_turn = st.turn_number
        return InterceptorResult(action=InterceptorAction.REACT)

    return [
        make_as_enters(obj, start),
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.REACT, filter=opponent_lost_life, handler=raise_speed,
                    duration='forever'),
    ]


def burnout_bashtronaut_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Start your engines!; {2}: +1/+0 until end of turn; max speed: double strike."""
    make_pump_self_ability(obj, "{2}", power_mod=1, toughness_mod=0,
                           description="{2}: This creature gets +1/+0 until end of turn.")
    return start_your_engines(obj) + [make_keyword_grant(
        obj, ['double_strike'],
        lambda target, st: target.id == obj.id and player_speed(st, obj.controller) >= MAX_SPEED,
    )]


BURNOUT_BASHTRONAUT = make_creature(
    name="Burnout Bashtronaut",
    power=1, toughness=1,
    mana_cost="{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Warrior"},
    text="Menace\nStart your engines! (If you have no speed, it starts at 1. It increases once on each of your turns when an opponent loses life. Max speed is 4.)\n{2}: This creature gets +1/+0 until end of turn.\nMax speed — This creature has double strike.",
    rarity="rare",
    setup_interceptors=burnout_bashtronaut_setup,
)


def _resolve_damage_to_targets(amount: int):
    """Deal ``amount`` damage to each chosen target (creature/PW/player)."""
    def _resolve(targets, state: GameState) -> list[Event]:
        spell = topmost_spell(state)
        source_id = spell.id if spell else None
        events: list[Event] = []
        for t in _flatten_targets(targets):
            events.append(Event(
                type=EventType.DAMAGE,
                payload={
                    'target': t.id,
                    'amount': amount,
                    'is_combat': False,
                    'is_player': t.is_player,
                    'source': source_id,
                },
                source=source_id,
            ))
        return events
    return _resolve


def burst_lightning_resolve(targets: list, state: GameState) -> list[Event]:
    """Resolve Burst Lightning: 2 damage (4 if kicked) to chosen target."""
    spell = topmost_spell(state)
    was_kicked = bool(getattr(spell.state, 'kicked', False)) if spell and spell.state else False
    amount = 4 if was_kicked else 2
    return _resolve_damage_to_targets(amount)(targets, state)


BURST_LIGHTNING = make_instant(
    name="Burst Lightning",
    mana_cost="{R}",
    colors={Color.RED},
    text="Kicker {4} (You may pay an additional {4} as you cast this spell.)\nBurst Lightning deals 2 damage to any target. If this spell was kicked, it deals 4 damage instead.",
    resolve=burst_lightning_resolve,
    target_requirements=[target_any(count=1)],
)


def _exile_if_it_would_die_this_turn(creature_id: str, source_id: str, state: GameState) -> None:
    """"If that creature would die this turn, exile it instead": a
    replacement until end of turn. A destroy or sacrifice moves the card with
    no zone change, so those mark it to be exiled as it leaves; a zone change
    from the battlefield to a graveyard is sent to exile."""
    def would_die(event: Event, st: GameState) -> bool:
        if event.payload.get('object_id') != creature_id:
            return False
        if event.type in (EventType.OBJECT_DESTROYED, EventType.SACRIFICE):
            return True
        return (event.type == EventType.ZONE_CHANGE
                and event.payload.get('from_zone_type') == ZoneType.BATTLEFIELD
                and event.payload.get('to_zone_type') == ZoneType.GRAVEYARD)

    def exile_instead(event: Event, st: GameState) -> InterceptorResult:
        creature = st.objects.get(creature_id)
        if creature is None or creature.zone != ZoneType.BATTLEFIELD:
            return InterceptorResult(action=InterceptorAction.PASS)
        if event.type == EventType.ZONE_CHANGE:
            moved = event.copy()
            moved.payload['to_zone_type'] = ZoneType.EXILE
            moved.payload['to_zone'] = 'exile'
            return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=moved)
        creature.state._exile_on_leave_battlefield = True
        return InterceptorResult(action=InterceptorAction.PASS)

    interceptor = Interceptor(id=new_id(), source=source_id, controller=state.objects[creature_id].controller,
                              priority=InterceptorPriority.TRANSFORM, filter=would_die, handler=exile_instead,
                              duration='end_of_turn')
    interceptor.timestamp = state.next_timestamp()
    state.interceptors[interceptor.id] = interceptor


def combustion_technique_resolve(targets: list, state: GameState) -> list[Event]:
    """Deal (2 + Lessons in your graveyard) damage to target creature; if it
    would die this turn, it is exiled instead."""
    caster_id, spell_id = caster_and_spell(state, "Combustion Technique")
    spell_id = spell_id or "combustion_technique_spell"
    if not caster_id:
        return []
    if not targets or not targets[0]:
        return []
    tid, is_player = normalize_target(targets[0][0], state)
    target = state.objects.get(tid)
    if is_player or target is None or target.zone != ZoneType.BATTLEFIELD:
        return []
    _exile_if_it_would_die_this_turn(tid, spell_id, state)
    damage = 2 + lessons_in_graveyard(state, caster_id)
    return [Event(
        type=EventType.DAMAGE,
        payload={'target': tid, 'amount': damage, 'is_combat': False, 'source': spell_id},
        source=spell_id,
    )]


COMBUSTION_TECHNIQUE = make_instant(
    name="Combustion Technique",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Combustion Technique deals damage equal to 2 plus the number of Lesson cards in your graveyard to target creature. If that creature would die this turn, exile it instead.",
    subtypes={"Lesson"},
    resolve=combustion_technique_resolve,
    target_requirements=[target_creature(count=1)],
)


def _burn_resolve(name: str, amount: Callable[[GameObject], int], *, creatures_only: bool = False):
    """A burn spell's resolve: ``amount(spell)`` damage to each chosen target
    still on the battlefield (or a player), from the spell."""
    def resolve(targets: list, state: GameState) -> list[Event]:
        caster_id, spell_id = caster_and_spell(state, name)
        spell = state.objects.get(spell_id) if spell_id else None
        if spell is None:
            return []
        events = []
        for group in targets or []:
            for target in group or []:
                tid, is_player = normalize_target(target, state)
                if not is_player:
                    obj = state.objects.get(tid)
                    if obj is None or obj.zone != ZoneType.BATTLEFIELD:
                        continue
                    if creatures_only and not is_creature(obj, state):
                        continue
                events.append(Event(type=EventType.DAMAGE,
                                    payload={'target': tid, 'amount': amount(spell), 'is_combat': False,
                                             'is_player': is_player, 'source': spell.id},
                                    source=spell.id, controller=caster_id))
        return events
    return resolve


FIREBENDING_LESSON = make_instant(
    name="Firebending Lesson",
    mana_cost="{R}",
    colors={Color.RED},
    text="Kicker {4} (You may pay an additional {4} as you cast this spell.)\nFirebending Lesson deals 2 damage to target creature. If this spell was kicked, it deals 5 damage to that creature instead.",
    subtypes={"Lesson"},
    resolve=_burn_resolve("Firebending Lesson", lambda spell: 5 if getattr(spell.state, 'kicked', False) else 2,
                                creatures_only=True),
    target_requirements=[target_creature()],
)


def hexing_squelcher_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Ward—Pay 2 life, for itself and the other creatures you control
    (make_granted_ward); spells you control can't be countered while it is on
    the battlefield. "This spell can't be countered" is the definition's
    can_be_countered."""
    def my_spell_cast(event: Event, st: GameState) -> bool:
        return (event.type == EventType.CAST and obj.zone == ZoneType.BATTLEFIELD
                and (event.payload.get('caster') or event.controller) == obj.controller)

    def uncounterable(event: Event, st: GameState) -> InterceptorResult:
        spell_id = event.payload.get('spell_id')
        for item in st._game.stack.items:
            if spell_id in (getattr(item, 'card_id', None), item.source_id):
                item.can_be_countered = False
        return InterceptorResult(action=InterceptorAction.REACT)

    def mine(target: GameObject, st: GameState) -> bool:
        return target.controller == obj.controller and (
            target.id == obj.id or is_creature(target, st))

    return [
        make_granted_ward(obj, mine, life_cost=2),
        Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                    priority=InterceptorPriority.REACT, filter=my_spell_cast, handler=uncounterable,
                    duration='while_on_battlefield'),
    ]


HEXING_SQUELCHER = make_creature(
    name="Hexing Squelcher",
    power=2, toughness=2,
    mana_cost="{1}{R}",
    colors={Color.RED},
    subtypes={"Goblin", "Sorcerer"},
    text="This spell can't be countered.\nWard—Pay 2 life.\nSpells you control can't be countered.\nOther creatures you control have \"Ward—Pay 2 life.\"",
    setup_interceptors=hexing_squelcher_setup
)
HEXING_SQUELCHER.can_be_countered = False  # "This spell can't be countered."


def hired_claw_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Whenever you attack with one or more Lizards, deal 1 damage to target opponent."""
    def lizard_attack_filter(event: Event, state: GameState, source: GameObject) -> bool:
        """One attack, however many Lizards are in it."""
        return (event.type == EventType.COMBAT_DECLARED and event.payload.get('attacking_player') == source.controller
                and any('Lizard' in state.objects[a].characteristics.subtypes for a in event.payload['attackers']))

    def damage_effect(event: Event, state: GameState) -> list[Event]:
        state.turn_data[f"hired_claw_attack:{obj.id}"] = state.turn_number  # the bot's combat asks whether it is still to come
        for pid in state.players:
            if pid != obj.controller:
                return [Event(type=EventType.DAMAGE,
                              payload={'target': pid, 'amount': 1,
                                       'source': obj.id, 'is_combat': False},
                              source=obj.id)]
        return []

    def an_opponent_lost_life(o: GameObject, st: GameState) -> bool:
        return any(life_lost_this_turn(pid, st) > 0 for pid in st.players if pid != o.controller)

    def grow(o: GameObject, st: GameState, targets) -> list[Event]:
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': o.id, 'counter_type': '+1/+1', 'amount': 1}, source=o.id)]

    make_activated_ability(
        obj, cost="{1}{R}", effect_fn=grow, once_per_turn=True, precondition_fn=an_opponent_lost_life,
        description="{1}{R}: Put a +1/+1 counter on this creature.",
    )
    return [make_attack_trigger(obj, damage_effect, lizard_attack_filter)]


HIRED_CLAW = make_creature(
    name="Hired Claw",
    power=1, toughness=2,
    mana_cost="{R}",
    colors={Color.RED},
    subtypes={"Lizard", "Mercenary"},
    text="Whenever you attack with one or more Lizards, this creature deals 1 damage to target opponent.\n{1}{R}: Put a +1/+1 counter on this creature. Activate only if an opponent lost life this turn and only once each turn.",
    setup_interceptors=hired_claw_setup,
)


def _irohs_demonstration_sweeps(spell, state: GameState, targets) -> list[Event]:
    """1 damage to each creature your opponents control."""
    return [Event(type=EventType.DAMAGE, payload={'target': oid, 'amount': 1, 'source': spell.id, 'is_combat': False},
                  source=spell.id, controller=spell.controller)
            for oid, o in state.objects.items()
            if o.zone == ZoneType.BATTLEFIELD and is_creature(o, state) and o.controller != spell.controller]


def _irohs_demonstration_burns(spell, state: GameState, targets) -> list[Event]:
    """4 damage to target creature."""
    return [Event(type=EventType.DAMAGE, payload={'target': oid, 'amount': 4, 'source': spell.id, 'is_combat': False},
                  source=spell.id, controller=spell.controller) for oid in targets]


# "Choose one" as the spell is cast is Spree with modes that cost nothing, one of them.
_IROHS_DEMONSTRATION_MODES = [
    SpreeMode(name="1 damage to each creature of theirs", extra_cost="{0}", effect_fn=_irohs_demonstration_sweeps,
              description="Deal 1 damage to each creature your opponents control"),
    SpreeMode(name="4 damage to a creature", extra_cost="{0}", effect_fn=_irohs_demonstration_burns, targets_required=1,
              target_kind="creature", description="Deal 4 damage to target creature"),
]


IROHS_DEMONSTRATION = make_sorcery(
    name="Iroh's Demonstration",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Choose one —\n• Iroh's Demonstration deals 1 damage to each creature your opponents control.\n• Iroh's Demonstration deals 4 damage to target creature.",
    subtypes={"Lesson"},
    setup_interceptors=lambda obj, state: make_spree_setup(obj, base_modes=_IROHS_DEMONSTRATION_MODES, max_modes=1),
    resolve=make_spree_resolve(_IROHS_DEMONSTRATION_MODES),
)


LIGHTNING_STRIKE = make_instant(
    name="Lightning Strike",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Lightning Strike deals 3 damage to any target.",
    resolve=_burn_resolve("Lightning Strike", lambda spell: 3),
    target_requirements=[target_any()],
)


def nova_hellkite_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """When this creature enters, it deals 1 damage to target creature an
    opponent controls (none: nothing)."""
    return [aimed(make_targeted_etb_trigger(obj, effect='damage', effect_params={'amount': 1},
                                            target_filter='opponent_creature'))]


NOVA_HELLKITE = make_creature(
    name="Nova Hellkite",
    power=4, toughness=5,
    mana_cost="{3}{R}{R}",
    colors={Color.RED},
    subtypes={"Dragon"},
    text="Flying, haste\nWhen this creature enters, it deals 1 damage to target creature an opponent controls.\nWarp {2}{R} (You may cast this card from your hand for its warp cost. Exile this creature at the beginning of the next end step, then you may cast it from exile on a later turn.)",
    setup_interceptors=make_warp_setup("{2}{R}", inner_setup=nova_hellkite_setup),
)


def pyroclasm_resolve(targets, state: GameState) -> list[Event]:
    """2 damage to each creature."""
    spell = resolving(state, "Pyroclasm")
    if spell is None:
        return []
    return [Event(type=EventType.DAMAGE, payload={'target': o.id, 'amount': 2, 'is_combat': False, 'source': spell.id},
                  source=spell.id, controller=spell.controller)
            for o in state.objects.values() if o.zone == ZoneType.BATTLEFIELD and is_creature(o, state)]


PYROCLASM = make_sorcery(
    name="Pyroclasm",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Pyroclasm deals 2 damage to each creature.",
    rarity="uncommon",
    resolve=pyroclasm_resolve,
)


def sear_resolve(targets, state: GameState) -> list[Event]:
    """4 damage to the creature or planeswalker, if it is still on the battlefield."""
    spell = resolving(state, "Sear")
    if spell is None:
        return []
    return [Event(type=EventType.DAMAGE,
                  payload={'target': oid, 'amount': 4, 'is_combat': False, 'source': spell.id},
                  source=spell.id, controller=spell.controller)
            for oid in target_ids(targets) if on_battlefield(state, oid)]


SEAR = make_instant(
    name="Sear",
    mana_cost="{1}{R}",
    colors={Color.RED},
    text="Sear deals 4 damage to target creature or planeswalker.",
    resolve=sear_resolve,
    target_requirements=[TargetRequirement(
        filter=TargetFilter(types={CardType.CREATURE, CardType.PLANESWALKER}),
        label="target creature or planeswalker")],
)


def shock_resolve(targets: list, state: GameState) -> list[Event]:
    """2 damage to the target, if it is still a player or on the battlefield."""
    spell = resolving(state, "Shock")
    if spell is None:
        return []
    events = []
    for group in targets or []:
        for target in group or []:
            tid = getattr(target, 'id', target)
            if tid in state.players or (tid in state.objects and state.objects[tid].zone == ZoneType.BATTLEFIELD):
                events.append(Event(type=EventType.DAMAGE,
                                    payload={'target': tid, 'amount': 2, 'is_combat': False,
                                             'is_player': tid in state.players, 'source': spell.id},
                                    source=spell.id, controller=spell.controller))
    return events


SHOCK = make_instant(
    name="Shock",
    mana_cost="{R}",
    colors={Color.RED},
    text="Shock deals 2 damage to any target.",
    resolve=shock_resolve,
    target_requirements=[target_any()],
)


def _slagstorm_sweeps(spell, state: GameState, targets) -> list[Event]:
    """3 damage to each creature."""
    return [Event(type=EventType.DAMAGE, payload={'target': o.id, 'amount': 3, 'source': spell.id, 'is_combat': False},
                  source=spell.id, controller=spell.controller)
            for o in state.objects.values() if o.zone == ZoneType.BATTLEFIELD and is_creature(o, state)]


def _slagstorm_burns(spell, state: GameState, targets) -> list[Event]:
    """3 damage to each player."""
    return [Event(type=EventType.DAMAGE, payload={'target': pid, 'amount': 3, 'source': spell.id, 'is_combat': False},
                  source=spell.id, controller=spell.controller) for pid in state.players]


_SLAGSTORM_MODES = [
    SpreeMode(name="3 damage to each creature", extra_cost="{0}", effect_fn=_slagstorm_sweeps,
              description="Deal 3 damage to each creature"),
    SpreeMode(name="3 damage to each player", extra_cost="{0}", effect_fn=_slagstorm_burns,
              description="Deal 3 damage to each player"),
]


SLAGSTORM = make_sorcery(
    name="Slagstorm",
    mana_cost="{1}{R}{R}",
    colors={Color.RED},
    text="Choose one —\n• Slagstorm deals 3 damage to each creature.\n• Slagstorm deals 3 damage to each player.",
    rarity="rare",
    setup_interceptors=lambda obj, state: make_spree_setup(obj, base_modes=_SLAGSTORM_MODES, max_modes=1),
    resolve=make_spree_resolve(_SLAGSTORM_MODES),
)


def sunspine_lynx_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Players can't gain life; damage can't be prevented; ETB: deal damage to
    each player equal to nonbasic lands they control."""
    def etb_effect(event: Event, state: GameState) -> list[Event]:
        events: list[Event] = []
        for pid in state.players:
            count = sum(
                1 for o in state.objects.values()
                if o.controller == pid and o.zone == ZoneType.BATTLEFIELD
                and CardType.LAND in o.characteristics.types
                and 'Basic' not in o.characteristics.supertypes
            )
            if count > 0:
                events.append(Event(
                    type=EventType.DAMAGE,
                    payload={'target': pid, 'amount': count,
                             'source': obj.id, 'is_combat': False},
                    source=obj.id))
        return events

    def life_gain(event: Event, st: GameState) -> bool:
        return (event.type == EventType.LIFE_CHANGE and event.payload.get('amount', 0) > 0
                and obj.zone == ZoneType.BATTLEFIELD)

    def no_gain(event: Event, st: GameState) -> InterceptorResult:
        return InterceptorResult(action=InterceptorAction.PREVENT)

    # "Damage can't be prevented." holds for every source's damage: each DAMAGE
    # event is marked cant_be_prevented, and the pipeline then runs no PREVENT
    # interceptor on it (MTG-19's half of the contract, src/engine/pipeline/core.py).
    def any_damage(event: Event, st: GameState) -> bool:
        return event.type == EventType.DAMAGE and not event.payload.get('cant_be_prevented')

    def unpreventable(event: Event, st: GameState) -> InterceptorResult:
        marked = event.copy()
        marked.payload['cant_be_prevented'] = True
        return InterceptorResult(action=InterceptorAction.TRANSFORM, transformed_event=marked)

    return [make_etb_trigger(obj, etb_effect),
            Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                        priority=InterceptorPriority.PREVENT, filter=life_gain, handler=no_gain,
                        duration='while_on_battlefield'),
            Interceptor(id=new_id(), source=obj.id, controller=obj.controller,
                        priority=InterceptorPriority.TRANSFORM, filter=any_damage, handler=unpreventable,
                        duration='while_on_battlefield')]


SUNSPINE_LYNX = make_creature(
    name="Sunspine Lynx",
    power=5, toughness=4,
    mana_cost="{2}{R}{R}",
    colors={Color.RED},
    subtypes={"Cat", "Elemental"},
    text="Players can't gain life.\nDamage can't be prevented.\nWhen this creature enters, it deals damage to each player equal to the number of nonbasic lands that player controls.",
    setup_interceptors=sunspine_lynx_setup,
)


def tersa_lightshatter_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    """Enters: discard up to two, then draw that many. Attacks, with seven or
    more cards in your graveyard (without them nothing goes off, CR 603.4):
    exile one at random; you may play it this turn."""
    def enters(event: Event, st: GameState) -> list[Event]:
        hand = st.zones.get(f"hand_{obj.controller}")
        cards = [st.objects[oid] for oid in (hand.objects if hand else [])]
        if not cards:
            return []

        def rummage(choice, selected, s2: GameState) -> list[Event]:
            gone = [oid for oid in (selected or [])[:2] if oid in s2.objects and s2.objects[oid].zone == ZoneType.HAND]
            for oid in gone:
                s2._game.emit(Event(type=EventType.DISCARD, payload={'player': obj.controller, 'object_id': oid},
                                    source=obj.id))
            if not gone:
                return []
            return [Event(type=EventType.DRAW, payload={'player': obj.controller, 'amount': len(gone)}, source=obj.id)]

        lands_in_play = sum(1 for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD
                            and o.controller == obj.controller and CardType.LAND in o.characteristics.types)
        spare = [c.id for c in cards if CardType.LAND in c.characteristics.types] if lands_in_play >= 4 else []
        return create_choice_and_resolve(
            st, choice_type="discard", player_id=obj.controller,
            prompt="Tersa Lightshatter: discard up to two cards, then draw that many",
            options=[{"id": c.id, "label": c.name, "name": c.name} for c in cards],
            source_id=obj.id, min_choices=0, max_choices=min(2, len(cards)), handler=rummage,
            heuristic_pick=spare[:2],
        )

    def attacks(event: Event, st: GameState) -> list[Event]:
        grave = st.zones.get(f"graveyard_{obj.controller}")
        if not grave or len(grave.objects) < 7:
            return []
        card = st.objects[_get_rng(st).choice(list(grave.objects))]
        card.state._playable_from_exile_by = obj.controller
        card.state._playable_from_exile_through_turn = st.turn_number
        return [Event(type=EventType.ZONE_CHANGE,
                      payload={'object_id': card.id, 'from_zone_type': ZoneType.GRAVEYARD, 'to_zone_type': ZoneType.EXILE},
                      source=obj.id)]

    def with_seven(event: Event, st: GameState, me: GameObject) -> bool:
        grave = st.zones.get(f"graveyard_{me.controller}")
        return (event.type == EventType.ATTACK_DECLARED and event.payload.get('attacker_id') == me.id
                and grave is not None and len(grave.objects) >= 7)

    return [make_etb_trigger(obj, enters), make_attack_trigger(obj, attacks, with_seven)]


TERSA_LIGHTSHATTER = make_creature(
    name="Tersa Lightshatter",
    power=3, toughness=3,
    mana_cost="{2}{R}",
    colors={Color.RED},
    subtypes={"Orc", "Wizard"},
    supertypes={"Legendary"},
    text="Haste\nWhen Tersa Lightshatter enters, discard up to two cards, then draw that many cards.\nWhenever Tersa Lightshatter attacks, if there are seven or more cards in your graveyard, exile a card at random from your graveyard. You may play that card this turn.",
    rarity="rare",
    setup_interceptors=tersa_lightshatter_setup,
)
