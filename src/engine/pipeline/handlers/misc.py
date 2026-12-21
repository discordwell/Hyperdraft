"""
Handlers that don't cleanly fit other families:
freeze, silence, transform, player-loses, player-wins, copy-stack-item.
"""

from ...types import (
    CardType, Event, GameState, Interceptor, InterceptorAction, InterceptorPriority, InterceptorResult, ZoneType,
)


def _handle_player_loses(event: Event, state: GameState):
    """Handle PLAYER_LOSES event."""
    player_id = event.payload.get('player')
    if player_id in state.players:
        state.players[player_id].has_lost = True


def _handle_player_wins(event: Event, state: GameState):
    """Handle PLAYER_WINS: "you win the game" ends it, so every other player
    still in the game loses (a card's alternate win, as Monopoly Position's)."""
    winner = state.players.get(event.payload.get('player'))
    if winner is None or winner.has_lost:
        return
    winner.has_won = True
    for player in state.players.values():
        if player is not winner:
            player.has_lost = True


def _handle_exhaust_reset(event: Event, state: GameState):
    """Handle EXHAUST_RESET event — clear once_per_game_used on Exhaust abilities.

    Delegates to ``activated.reset_exhaust`` using the payload keys:
      - target_id     : reset Exhaust abilities on a specific permanent
      - ability_index : (with target_id) reset just that one descriptor
      - controller    : reset every Exhaust ability that player controls
    Missing keys widen the scope (no target = all permanents matching
    controller; no controller either = global reset).
    """
    from ...activated import reset_exhaust
    reset_exhaust(
        state,
        target_id=event.payload.get('target_id'),
        ability_index=event.payload.get('ability_index'),
        controller=event.payload.get('controller'),
    )
    return None


def _handle_copy_stack_item(event: Event, state: GameState):
    """Handle COPY_STACK_ITEM event.

    Payload:
        stack_item_id: id of the StackItem to copy
        new_targets:   optional list[list[Target]] — if provided, the copy
                       resolves against these targets instead of the original's

    Looks up the stack manager via ``state._game`` (set in Game._connect_subsystems)
    and pushes a copy onto the stack. The copy resolves like any other item.
    Returns no follow-up events.
    """
    game = getattr(state, '_game', None)
    stack = getattr(game, 'stack', None) if game else None
    if stack is None:
        return None

    stack_item_id = event.payload.get('stack_item_id')
    if not stack_item_id:
        return None

    new_targets = event.payload.get('new_targets')
    stack.push_copy(stack_item_id, new_targets=new_targets)
    return None


def _handle_freeze_target(event: Event, state: GameState):
    """Handle FREEZE_TARGET event - freeze a minion or hero."""
    target_id = event.payload.get('target')
    if not target_id or target_id not in state.objects:
        return
    obj = state.objects[target_id]
    obj.state.frozen = True


def _end_silence_when_it_leaves(obj, printed, blank, ends_id: str, state: GameState):
    """Give ``obj`` its ``printed`` card back once it is off the battlefield.

    A REACT interceptor, live in every zone ('until_leaves'), that removes
    itself when it fires. It is not one of the minion's own interceptors
    (``interceptor_ids``), so the silenced minion holds none and enters again
    with none, and the zone change runs its printed setup. It gives the card
    back only while the minion still reads ``blank``, the card this Silence
    wrote: a minion transformed since (Polymorph, Hex) stays what it became. It
    reads the minion from the state it is handed, so a fork restores its own
    copy.
    """
    object_id = obj.id

    def left(event: Event, s: GameState) -> bool:
        minion = s.objects.get(object_id)
        return minion is None or minion.zone != ZoneType.BATTLEFIELD

    def restore(event: Event, s: GameState) -> InterceptorResult:
        s.interceptors.pop(ends_id, None)
        minion = s.objects.get(object_id)
        if minion is not None and minion.card_def is blank:
            minion.card_def = printed
        return InterceptorResult(action=InterceptorAction.PASS)

    state.interceptors[ends_id] = Interceptor(
        id=ends_id, source=object_id, controller=obj.controller,
        priority=InterceptorPriority.REACT, filter=left, handler=restore,
        timestamp=state.next_timestamp(), duration='until_leaves',
    )


def _handle_silence_target(event: Event, state: GameState):
    """Handle SILENCE_TARGET: a minion loses its card text and effects while it is on the battlefield.

    Its interceptors, keywords, flags and buffs go, and its card reads blank
    (no text, Battlecry, Deathrattle or setup). The Silence ends when the
    minion leaves the battlefield: its printed card comes back then, so a
    minion that returns (resurrected, or replayed from the hand) is as printed.
    A second Silence keeps the first one's printed card.
    """
    target_id = event.payload.get('target')
    if not target_id or target_id not in state.objects:
        return
    obj = state.objects[target_id]

    if CardType.MINION not in obj.characteristics.types:
        return

    # Remove all interceptors registered by this minion
    for int_id in list(obj.interceptor_ids):
        if int_id in state.interceptors:
            del state.interceptors[int_id]
    obj.interceptor_ids.clear()

    # Its aura's remover went with its interceptors, so end the cost changes
    # the aura wrote (each names the minion as its source). A one-shot
    # discount its Battlecry gave names no source and stays.
    for player in state.players.values():
        player.cost_modifiers = [m for m in player.cost_modifiers if m.get('source') != target_id]

    # Clear abilities (keywords like Taunt, Divine Shield, etc.)
    obj.characteristics.abilities = []

    # Reset HS-specific state flags
    obj.state.divine_shield = False
    obj.state.stealth = False
    obj.state.windfury = False
    obj.state.frozen = False

    # Reset PT modifications (buffs/debuffs) - revert to base stats; damage stays
    if hasattr(obj.state, 'pt_modifiers'):
        obj.state.pt_modifiers = []

    # Blank the card while it is on the battlefield so its Deathrattle and
    # Battlecry won't re-fire; the printed card comes back when it leaves. A
    # second Silence finds the card blank already and keeps the first's end.
    ends_id = f"silence-ends:{obj.id}"
    if obj.card_def and ends_id not in state.interceptors:
        printed = obj.card_def
        obj.card_def = type(printed)(
            name=printed.name,
            mana_cost=printed.mana_cost,
            characteristics=printed.characteristics,
            domain=printed.domain,
            text="",
            rarity=printed.rarity,
        )
        _end_silence_when_it_leaves(obj, printed, obj.card_def, ends_id, state)


def _handle_transform(event: Event, state: GameState):
    """
    Handle TRANSFORM event.

    This remains backward-compatible with marker-only TRANSFORM payloads:
    if no transform fields are supplied, it is treated as a no-op marker.
    """
    object_id = event.payload.get('object_id')
    if not object_id or object_id not in state.objects:
        return

    obj = state.objects[object_id]
    payload = event.payload

    new_characteristics = payload.get('new_characteristics') or {}
    changed = False

    # Convenience aliases for simpler card payloads.
    if 'new_name' in payload:
        obj.name = payload.get('new_name') or obj.name
        changed = True
    if 'power' in payload and 'power' not in new_characteristics:
        new_characteristics['power'] = payload.get('power')
    if 'toughness' in payload and 'toughness' not in new_characteristics:
        new_characteristics['toughness'] = payload.get('toughness')
    if 'subtypes' in payload and 'subtypes' not in new_characteristics:
        new_characteristics['subtypes'] = payload.get('subtypes')
    if 'types' in payload and 'types' not in new_characteristics:
        new_characteristics['types'] = payload.get('types')
    if 'abilities' in payload and 'abilities' not in new_characteristics:
        new_characteristics['abilities'] = payload.get('abilities')
    if 'mana_cost' in payload and 'mana_cost' not in new_characteristics:
        new_characteristics['mana_cost'] = payload.get('mana_cost')

    if new_characteristics:
        if 'power' in new_characteristics:
            obj.characteristics.power = new_characteristics.get('power')
        if 'toughness' in new_characteristics:
            obj.characteristics.toughness = new_characteristics.get('toughness')
        if 'subtypes' in new_characteristics:
            obj.characteristics.subtypes = set(new_characteristics.get('subtypes') or set())
        if 'types' in new_characteristics:
            obj.characteristics.types = set(new_characteristics.get('types') or set())
        if 'abilities' in new_characteristics:
            obj.characteristics.abilities = list(new_characteristics.get('abilities') or [])
        if 'mana_cost' in new_characteristics:
            obj.characteristics.mana_cost = new_characteristics.get('mana_cost')
        changed = True

    if payload.get('reset_damage'):
        obj.state.damage = 0
        changed = True
    if 'set_damage' in payload:
        obj.state.damage = int(payload.get('set_damage') or 0)
        changed = True
    if payload.get('reset_counters'):
        obj.state.counters = {}
        changed = True
    if payload.get('reset_pt_modifiers') and hasattr(obj.state, 'pt_modifiers'):
        obj.state.pt_modifiers = []
        changed = True
    if payload.get('reset_state_flags'):
        obj.state.divine_shield = False
        obj.state.stealth = False
        obj.state.windfury = False
        obj.state.frozen = False
        changed = True
    if 'summoning_sickness' in payload:
        obj.state.summoning_sickness = bool(payload.get('summoning_sickness'))
        changed = True

    if payload.get('clear_interceptors'):
        for int_id in list(obj.interceptor_ids):
            if int_id in state.interceptors:
                del state.interceptors[int_id]
        obj.interceptor_ids.clear()
        changed = True

    if payload.get('clear_card_def'):
        obj.card_def = None
        changed = True

    # Marker-only transforms intentionally do nothing else.
    if not changed:
        return
