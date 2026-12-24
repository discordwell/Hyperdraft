"""
Avatar: The Last Airbender (TLA) Bending Subsystem

Bending is a four-element family of triggered abilities and X-cost effects
unique to the TLA set. Each element has a characteristic rider:

- Firebending X     - Whenever this attacks, add X {R} (mana lasts until end of combat)
- Waterbend {X}     - Activated cost; while paying, you may tap artifacts/creatures to help
- Earthbend X       - Target land you control becomes a 0/0 creature with haste, gets X +1/+1 counters
- Airbend           - Exile target nonland permanent; owner may cast it for {2}

This module provides:
- Marker events (`BENDING_*`) emitted whenever a bending action resolves so other
  cards (e.g. Avatar Aang's transform) can observe them.
- Helper factories that build the boilerplate interceptors for each rider.

Many bending effects still rely on existing engine machinery (MANA_ADDED for
firebend, COUNTER_ADDED for earthbend, target-choice/exile for airbend). The
helpers here unify the pattern, emit the marker events, and accept either a
fixed integer or a callable for the dynamic-X case (e.g. "Firebending X, where
X is this creature's power").
"""

from typing import Callable, Optional, Union

from . import faults
from .types import (
    Event,
    EventType,
    GameObject,
    GameState,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    CardType,
    ZoneType,
    PendingChoice,
    new_id,
)


# Type aliases
# An "amount source" is either a fixed int or a callable taking (obj, state) -> int.
AmountSource = Union[int, Callable[[GameObject, GameState], int]]


def _resolve_amount(amount: AmountSource, obj: GameObject, state: GameState) -> int:
    """Resolve a fixed-or-dynamic amount to a concrete non-negative int."""
    if callable(amount):
        try:
            value = amount(obj, state)
        except Exception:
            faults.tripped(state, obj.id, "ability")
            value = 0
    else:
        value = int(amount or 0)
    if value < 0:
        return 0
    return int(value)


# === BENDING HELPERS ===

def _bending_trigger(obj: GameObject, filter_fn: Callable[[Event, GameState], bool],
                     effect_fn: Callable[[Event, GameState], list[Event]], description: str) -> Interceptor:
    """A triggered ability of ``obj`` while it is on the battlefield: it waits for the stack like any other."""
    return Interceptor(
        id=new_id(), source=obj.id, controller=obj.controller, priority=InterceptorPriority.REACT, filter=filter_fn,
        handler=lambda event, state: InterceptorResult(action=InterceptorAction.REACT, new_events=effect_fn(event, state)),
        duration='while_on_battlefield', is_triggered_ability=True, effect_fn=effect_fn, description=description,
    )


def _enters(obj: GameObject) -> Callable[[Event, GameState], bool]:
    return lambda event, state: (event.type == EventType.ZONE_CHANGE and event.payload.get('object_id') == obj.id
                                 and event.payload.get('to_zone_type') == ZoneType.BATTLEFIELD)


def _attacks(obj: GameObject) -> Callable[[Event, GameState], bool]:
    return lambda event, state: event.type == EventType.ATTACK_DECLARED and event.payload.get('attacker_id') == obj.id


def make_firebend_attack_trigger(obj: GameObject, x_amount: AmountSource) -> Interceptor:
    """Firebending X (Whenever this creature attacks, add X {R}).

    Emits MANA_ADDED({R: X}) plus a BENDING_FIREBEND marker so trackers can
    observe firebend has happened this turn.

    `x_amount` may be a fixed int or a callable `(obj, state) -> int` for
    dynamic-X effects like "X is this creature's power".
    """

    def effect(event: Event, state: GameState) -> list[Event]:
        x = _resolve_amount(x_amount, obj, state)
        if x <= 0:
            return []
        return [Event(type=EventType.MANA_ADDED, payload={'player': obj.controller, 'mana': {'R': x}}, source=obj.id),
                Event(type=EventType.BENDING_FIREBEND,
                      payload={'amount': x, 'controller': obj.controller, 'source': obj.id}, source=obj.id)]

    return _bending_trigger(obj, _attacks(obj), effect, "Firebending")


def earthbend(source: GameObject, state: GameState, amount: int, then=None) -> list[Event]:
    """Earthbend N: "Target land you control becomes a 0/0 creature with haste
    that's still a land. Put N +1/+1 counters on it. When it dies or is
    exiled, return it to the battlefield tapped." ``then(state)`` gives the
    events that follow it."""
    from src.cards.interceptor_helpers import becomes_creature
    from .pending_choice_helpers import create_choice_and_resolve

    lands = [o for o in state.objects.values() if o.zone == ZoneType.BATTLEFIELD
             and o.controller == source.controller and CardType.LAND in o.characteristics.types]
    after = then or (lambda st: [])
    if not lands:
        return after(state)

    def bend(choice, selected, st: GameState) -> list[Event]:
        land = st.objects.get(selected[0]) if selected else None
        if land is None or land.zone != ZoneType.BATTLEFIELD:
            return after(st)
        before = set(st.interceptors)
        becomes_creature(land, st, power=0, toughness=0, keywords=['haste'], duration='while_on_battlefield')
        animation = [iid for iid in st.interceptors if iid not in before]
        _return_tapped_when_it_dies_or_is_exiled(land, animation, st)
        return [Event(type=EventType.COUNTER_ADDED,
                      payload={'object_id': land.id, 'counter_type': '+1/+1', 'amount': amount}, source=source.id),
                Event(type=EventType.BENDING_EARTHBEND,
                      payload={'amount': amount, 'controller': source.controller, 'source': source.id,
                               'land_id': land.id}, source=source.id)] + after(st)

    plain = [o for o in lands if not o.state.counters.get('+1/+1')]
    return create_choice_and_resolve(
        state, choice_type="target", player_id=source.controller,
        prompt=f"Earthbend {amount}: choose a land you control",
        options=[{"id": o.id, "label": o.name, "name": o.name} for o in lands],
        source_id=source.id, handler=bend, heuristic_pick=[(plain or lands)[0].id],
    )


def _return_tapped_when_it_dies_or_is_exiled(land: GameObject, animation: list[str], state: GameState) -> None:
    def left(event: Event, st: GameState) -> bool:
        if event.payload.get('object_id') != land.id:
            return False
        if event.type in (EventType.OBJECT_DESTROYED, EventType.SACRIFICE):
            return land.zone == ZoneType.GRAVEYARD
        return (event.type == EventType.ZONE_CHANGE and event.payload.get('from_zone_type') == ZoneType.BATTLEFIELD
                and event.payload.get('to_zone_type') in (ZoneType.GRAVEYARD, ZoneType.EXILE))

    def come_back(event: Event, st: GameState) -> InterceptorResult:
        for iid in animation + [watch.id]:
            st.interceptors.pop(iid, None)
        if land.zone not in (ZoneType.GRAVEYARD, ZoneType.EXILE):
            return InterceptorResult(action=InterceptorAction.REACT)
        land.controller = land.owner
        return InterceptorResult(action=InterceptorAction.REACT, new_events=[
            Event(type=EventType.ZONE_CHANGE, payload={'object_id': land.id, 'from_zone_type': land.zone,
                                                       'to_zone_type': ZoneType.BATTLEFIELD}, source=land.id),
            Event(type=EventType.TAP, payload={'object_id': land.id}, source=land.id),
        ])

    watch = Interceptor(id=new_id(), source=land.id, controller=land.controller,
                        priority=InterceptorPriority.REACT, filter=left, handler=come_back, duration='forever', laid_on=land.id)
    watch.timestamp = state.next_timestamp()
    state.interceptors[watch.id] = watch


def _earthbend_trigger(obj: GameObject, x_amount: AmountSource, filter_fn: Callable[[Event, GameState], bool]) -> Interceptor:
    def effect(event: Event, state: GameState) -> list[Event]:
        x = _resolve_amount(x_amount, obj, state)
        return earthbend(obj, state, x) if x > 0 else []

    return _bending_trigger(obj, filter_fn, effect, "Earthbend")


def make_earthbend_etb_trigger(obj: GameObject, x_amount: AmountSource) -> Interceptor:
    """When this enters, earthbend X."""
    return _earthbend_trigger(obj, x_amount, _enters(obj))


def make_earthbend_attack_trigger(obj: GameObject, x_amount: AmountSource) -> Interceptor:
    """Whenever this attacks, earthbend X."""
    return _earthbend_trigger(obj, x_amount, _attacks(obj))


def make_earthbend_death_trigger(
    obj: GameObject,
    x_amount: AmountSource,
    on_creature_death_filter: Optional[Callable[[Event, GameState], bool]] = None,
) -> Interceptor:
    """Earthbend X when this dies, or when a creature does that `on_creature_death_filter` accepts."""

    def dies(event: Event, state: GameState) -> bool:
        return (
            event.type == EventType.ZONE_CHANGE
            and event.payload.get('from_zone_type') == ZoneType.BATTLEFIELD
            and event.payload.get('to_zone_type') == ZoneType.GRAVEYARD
            and event.payload.get('object_id') == obj.id
        )

    return _earthbend_trigger(obj, x_amount, on_creature_death_filter or dies)


def make_earthbend_spell_cast_trigger(obj: GameObject, x_amount: AmountSource) -> Interceptor:
    """Whenever you cast a spell, earthbend X."""
    return _earthbend_trigger(
        obj, x_amount,
        lambda event, state: event.type == EventType.CAST and event.payload.get('caster') == obj.controller)


def make_earthbend_end_step_trigger(obj: GameObject, x_amount: AmountSource) -> Interceptor:
    """At the beginning of your end step, earthbend X."""
    return _earthbend_trigger(
        obj, x_amount,
        lambda event, state: (event.type == EventType.PHASE_START and event.payload.get('phase') == 'end_step'
                              and state.active_player == obj.controller))


def _airbend_trigger(obj: GameObject, filter_fn: Callable[[Event, GameState], bool],
                     target_filter: Optional[Callable[[GameObject, GameState], bool]], min_targets: int, max_targets: int,
                     prompt: str) -> Interceptor:
    """Opens the choice of what to airbend; the exile and the cast from exile for {2} are an engine gap. The marker is
    emitted whatever is chosen."""

    def another_nonland(target: GameObject, state: GameState) -> bool:
        return (target.id != obj.id and target.zone == ZoneType.BATTLEFIELD
                and CardType.LAND not in target.characteristics.types)

    def effect(event: Event, state: GameState) -> list[Event]:
        legal = [o.id for o in state.objects.values() if (target_filter or another_nonland)(o, state)]
        if legal:
            state.pending_choice = PendingChoice(
                choice_type="target", player=obj.controller, prompt=prompt, options=legal, source_id=obj.id,
                min_choices=min_targets, max_choices=max_targets,
                callback_data={'effect': 'airbend', 'source_id': obj.id},
            )
        return [Event(type=EventType.BENDING_AIRBEND,
                      payload={'amount': 1, 'controller': obj.controller, 'source': obj.id, 'target_id': None},
                      source=obj.id)]

    return _bending_trigger(obj, filter_fn, effect, "Airbend")


def make_airbend_etb_trigger(
    obj: GameObject,
    target_filter: Optional[Callable[[GameObject, GameState], bool]] = None,
    min_targets: int = 0,
    max_targets: int = 1,
    prompt: str = "Airbend up to one target nonland permanent",
) -> Interceptor:
    """When this enters, airbend. `target_filter(target_obj, state)` decides which permanents are eligible, by default
    any other nonland permanent."""
    return _airbend_trigger(obj, _enters(obj), target_filter, min_targets, max_targets, prompt)


def make_airbend_attack_trigger(
    obj: GameObject,
    target_filter: Optional[Callable[[GameObject, GameState], bool]] = None,
    prompt: str = "Airbend target nonland permanent",
) -> Interceptor:
    """Whenever this attacks, airbend."""
    return _airbend_trigger(obj, _attacks(obj), target_filter, 0, 1, prompt)


def emit_waterbend_marker(
    obj: GameObject,
    amount: int,
) -> Event:
    """Build a BENDING_WATERBEND marker event: ``obj`` paid a waterbend cost
    of ``amount`` in total (mana and the artifacts and creatures tapped to
    help), so trackers (Avatar Aang's transform) see the action."""
    return Event(
        type=EventType.BENDING_WATERBEND,
        payload={'amount': int(amount or 0), 'controller': obj.controller, 'source': obj.id},
        source=obj.id,
    )


def _parse_waterbend_amount(waterbend_cost: str) -> int:
    """The generic amount of a waterbend cost, the marker's ``amount``: 4 for
    "{4}" and for "{4}{U}". {X} counts 0 (no waterbend card has one)."""
    if not waterbend_cost:
        return 0
    total = 0
    i = 0
    s = waterbend_cost
    while i < len(s):
        if s[i] == '{':
            j = s.find('}', i + 1)
            if j == -1:
                break
            sym = s[i + 1:j].strip()
            try:
                total += int(sym)
            except ValueError:
                pass  # colored mana / {X} / {T} contribute 0 to the amount marker
            i = j + 1
        else:
            i += 1
    return total


def make_waterbend_activated_ability(
    obj: GameObject,
    waterbend_cost: str,
    effect_fn: Callable,
    *,
    description: str = "",
    sorcery_speed: bool = False,
    own_turn_only: bool = False,
    targets_required: int = 0,
    target_kind: str = "any",
    target_requirements: Optional[list] = None,
    once_per_turn: bool = False,
    precondition_fn: Optional[Callable] = None,
):
    """Register a "Waterbend {X}: <effect>" activated ability on ``obj``.

    Waterbend is the TLA water-tribe activated cost. The card text reads::

        Waterbend {X}: <effect>. (While paying a waterbend cost, you can
        tap your artifacts and creatures to help. Each one pays for {1}.)

    The returned descriptor is marked ``waterbend = True``. The priority
    system reads the mark: the ability is offered when its cost, less {1}
    for each untapped artifact or creature its controller could tap to help,
    is payable, and the controller chooses which ones help before paying the
    rest in mana (``PrioritySystem._ask_waterbend_help``).

    After the user-supplied ``effect_fn`` runs, this helper appends a
    ``BENDING_WATERBEND`` marker event (the generic amount paid in total) so
    trackers (e.g. Avatar Aang's transform) observe the action.

    Args:
        obj: the source permanent.
        waterbend_cost: cost string fragment such as ``"{3}"``, ``"{4}{U}"``.
            Note: card text writes "Waterbend {3}: <effect>" — pass the
            ``{3}`` portion; the helper handles the rest.
        effect_fn: ``(obj, state, targets) -> list[Event]``. Standard
            activated-ability effect signature.
        description: human-readable description for the ability surface.
            Defaults to ``"Waterbend {cost}: ..."``.
        sorcery_speed / own_turn_only / once_per_turn / precondition_fn:
            forwarded to ``register_activated_ability`` (same semantics).
        targets_required / target_kind / target_requirements: target picker
            shape, matching ``make_activated_ability``.

    Returns the ``ActivatedAbility`` descriptor (same as
    ``register_activated_ability``). The setup function should return
    ``[]`` (or any other interceptors it wants) since the ability is
    consulted via ``obj.state.activated_abilities``.
    """
    from .activated import register_activated_ability

    # The generic amount paid in total, in mana or by helpers alike.
    marker_amount = _parse_waterbend_amount(waterbend_cost)

    user_effect_fn = effect_fn

    def _wrapped_effect(o: GameObject, state: GameState, targets) -> list[Event]:
        try:
            events = list(user_effect_fn(o, state, targets) or [])
        except TypeError:
            # Tolerate legacy zero-arg effect_fns for transition.
            events = list(user_effect_fn(o, state) or [])
        events.append(emit_waterbend_marker(o, marker_amount))
        return events

    desc = description or f"Waterbend {waterbend_cost}: ..."

    ability = register_activated_ability(
        obj,
        cost=waterbend_cost,
        effect_fn=_wrapped_effect,
        description=desc,
        sorcery_speed=sorcery_speed,
        own_turn_only=own_turn_only,
        once_per_turn=once_per_turn,
        targets_required=targets_required,
        target_kind=target_kind,
        target_requirements=target_requirements,
        precondition_fn=precondition_fn,
    )
    ability.waterbend = True  # its generic cost may be paid by tapping helpers
    return ability


# Convenience: build all four "an X-bend happened on attack" wrappers from a
# single attacker. Useful for cards with combined bending riders.
def make_combined_bend_attack_trigger(
    obj: GameObject,
    firebend: Optional[AmountSource] = None,
    earthbend: Optional[AmountSource] = None,
) -> list[Interceptor]:
    """Convenience: wire firebend and/or earthbend on attack in one call."""
    out: list[Interceptor] = []
    if firebend is not None:
        out.append(make_firebend_attack_trigger(obj, firebend))
    if earthbend is not None:
        out.append(make_earthbend_attack_trigger(obj, earthbend))
    return out
