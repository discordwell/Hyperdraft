"""
Outlaws of Thunder Junction (OTJ) — Spree cost-per-mode mechanic.

Reminder text from the cards:

    Spree (Choose one or more additional costs.)
    + {1} — <effect A>
    + {2} — <effect B>
    + {3}{W} — <effect C>

Each chosen mode adds its cost to the spell's (CR 601.2f) and its effect to
the spell's resolution. At least one mode is chosen.

Flow
----

1. The card's ``setup_interceptors`` returns ``make_spree_setup``, which marks
   its ``card_def`` (``_spree``, ``_spree_modes`` and the least and most
   modes chosen); its ``resolve`` is ``make_spree_resolve(modes)``.
2. ``priority.get_legal_actions`` offers the spell only when some mode can be
   chosen (``castable_spree_modes``): its cost plus the spell's is payable and
   it has as many legal targets as it needs.
3. The cast (``priority._handle_cast_spell_sync``) asks for the modes
   (``open_spree_choice``, which lists only the modes that can be chosen),
   then each chosen mode's targets (CR 601.2c), then pays the spell's cost
   plus the chosen modes'. The choices ride on the cast action until the
   spell is put on the stack, where they are recorded on ``state.turn_data``
   under the spell's id (``record_spree_choice``, ``record_spree_targets``).
4. As the spell resolves, each chosen mode's effect runs in printed order
   with its recorded targets that are still legal (CR 608.2b). A mode with no
   legal target left does nothing, and if every recorded target is illegal
   the spell does nothing.

A Spree spell that resolves with no recorded choice (a copy whose original
has resolved, or a spell put on the stack without the cast path) does its
cheapest mode, asking that mode's targets as it resolves.

Public API
----------

- ``SpreeMode`` — dataclass: name, extra_cost, effect_fn, description,
  targets_required, target_kind, legal_targets_filter.
- ``make_spree_setup(obj, *, base_modes, min_modes=1, max_modes=None)``.
- ``make_spree_resolve(modes)``.
- ``castable_spree_modes(spell, state, player_id, base_cost)`` — the modes
  the caster can choose now; ``spree_mode_targets(spell, state, mode)`` — a
  mode's legal targets.
- ``compute_affordable_spree_modes(modes, state, player_id, base_cost)`` —
  the modes whose cost plus the spell's is payable (mana only).
- ``get_chosen_spree_modes`` / ``record_spree_choice`` / ``get_spree_targets``
  / ``record_spree_targets`` / ``clear_spree_choice`` — the record.
- ``TURN_DATA_SPREE_KEY`` — turn_data key prefix (constant).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable, Optional, Sequence

from . import faults
from .types import (
    Event,
    EventType,
    GameObject,
    GameState,
    Interceptor,
    PendingChoice,
)
from .mana import ManaCost
from .casting_costs import add_mana_costs


TURN_DATA_SPREE_KEY = "spree_choice"


# =============================================================================
# Mode definition
# =============================================================================


@dataclass
class SpreeMode:
    """One mode of a Spree spell.

    Attributes:
        name: short label for UI, e.g. "Untap creatures".
        extra_cost: ``ManaCost`` or string (``"{1}"``, ``"{2}{B}"``, ...). The
            additional mana cost paid IN ADDITION to the printed cost when
            this mode is chosen. Spree per-mode costs are always non-empty
            (``"+ {0}"`` would be redundant).
        effect_fn: ``(spell_obj, state, targets) -> list[Event]`` — the events
            to emit when this mode resolves. ``targets`` is the list of target
            ids chosen for this mode as the spell was cast that are still
            legal (``[]`` for a mode with no target).
        description: the mode's text, as printed. Defaults to ``name``.
        targets_required: how many targets this mode takes. The cast asks
            for them after the modes are chosen (CR 601.2c), and the mode can
            be chosen only when that many legal targets exist.
        target_kind: the kind of target, when ``legal_targets_filter`` is
            None: a key of ``handlers/targeting._build_target_requirement``
            (``"creature"``, ``"opponent_creature"``, ``"your_creature"``,
            ``"player"``, ``"opponent"``, ``"any"``, ...), or ``"artifact"`` /
            ``"enchantment"``.
        legal_targets_filter: optional ``(spell, state) -> list[target_id]``
            giving the mode's legal targets instead of ``target_kind`` (for
            example "target tapped creature you don't control").
    """

    name: str
    extra_cost: Any  # ManaCost | str
    effect_fn: Callable[[GameObject, GameState, list], list[Event]]
    description: str = ""
    targets_required: int = 0
    target_kind: str = "any"
    legal_targets_filter: Optional[Callable[[GameObject, GameState], list[str]]] = None

    def resolved_extra_cost(self) -> ManaCost:
        """Parse ``extra_cost`` into a ManaCost (empty if free)."""
        cost = self.extra_cost
        if cost is None:
            return ManaCost()
        if isinstance(cost, ManaCost):
            return cost
        s = str(cost).strip()
        if not s or s == "{0}":
            return ManaCost()
        return ManaCost.parse(s)

    def label(self) -> str:
        """The mode as printed: "+ {2} — Draw three cards." """
        cost = self.resolved_extra_cost()
        cost_str = cost.to_string() if not cost.is_free() else "{0}"
        body = self.description or self.name
        return f"+ {cost_str} — {body}"


# =============================================================================
# Affordability
# =============================================================================


def _can_pay(state: GameState, player_id: str, cost: ManaCost, for_card: Any = None) -> bool:
    """Whether ``player_id`` can pay ``cost`` from the pool and untapped
    sources (``ManaSystem.can_cast``, as the cast pays it), for ``for_card``
    so mana that may be spent only on some spells counts for it."""
    if cost.is_free():
        return True
    game = getattr(state, "_game", None)
    mana_system = getattr(game, "mana_system", None) if game else None
    if mana_system is None:
        return False
    return bool(mana_system.can_cast(player_id, cost, for_card=for_card))


def compute_affordable_spree_modes(
    modes: Sequence[SpreeMode],
    state: GameState,
    player_id: str,
    base_cost: ManaCost,
) -> list[tuple[int, SpreeMode]]:
    """Return modes the caster can afford as a single-mode pick.

    Each mode is checked independently against (base_cost + mode.extra_cost).
    Multi-mode combos are NOT pre-validated here — the cost-handler enforces
    full affordability when the choice is submitted.
    """
    out: list[tuple[int, SpreeMode]] = []
    for idx, mode in enumerate(modes):
        total = add_mana_costs(base_cost, mode.resolved_extra_cost())
        if _can_pay(state, player_id, total):
            out.append((idx, mode))
    return out


def spree_mode_targets(spell: GameObject, state: GameState, mode: SpreeMode) -> list[str]:
    """The legal targets of ``mode`` for ``spell`` now: its
    ``legal_targets_filter``, or the targeting system's for its
    ``target_kind``. Empty for a mode that takes no target."""
    if mode.targets_required <= 0:
        return []
    if mode.legal_targets_filter is not None:
        return faults.effect(state, spell.id, "spell", mode.legal_targets_filter, spell, state)
    return _enumerate_legal_targets(spell, state, mode.target_kind)


def castable_spree_modes(
    spell: GameObject,
    state: GameState,
    player_id: str,
    base_cost: ManaCost,
) -> list[tuple[int, SpreeMode]]:
    """The modes of ``spell`` the caster can choose now, as ``(index, mode)``:
    the spell's ``base_cost`` plus the mode's is payable, and the mode has as
    many legal targets as it takes."""
    return [
        (idx, mode) for idx, mode in enumerate(get_spree_modes(spell))
        if _can_pay(state, player_id, add_mana_costs(base_cost, mode.resolved_extra_cost()), for_card=spell)
        and len(spree_mode_targets(spell, state, mode)) >= mode.targets_required
    ]


def spree_is_castable(spell: GameObject, state: GameState, player_id: str, base_cost: ManaCost) -> bool:
    """Whether ``spell`` can be cast with the fewest modes it takes: that many
    modes can be chosen, and the spell's cost plus the cheapest of them is
    payable."""
    cap_min, _ = get_spree_minmax(spell)
    castable = castable_spree_modes(spell, state, player_id, base_cost)
    if len(castable) < cap_min:
        return False
    cheapest = sorted(castable, key=lambda pair: pair[1].resolved_extra_cost().mana_value)[:cap_min]
    return _can_pay(state, player_id, total_with_modes(base_cost, [mode for _, mode in cheapest]), for_card=spell)


def total_with_modes(base_cost: ManaCost, modes: Sequence[SpreeMode]) -> ManaCost:
    """``base_cost`` plus each of ``modes``' costs."""
    total = base_cost
    for mode in modes:
        total = add_mana_costs(total, mode.resolved_extra_cost())
    return total


# =============================================================================
# Choice stash (turn_data)
# =============================================================================


def _spree_data_key(card_id: str) -> str:
    return f"{TURN_DATA_SPREE_KEY}:{card_id}"


def get_chosen_spree_modes(state: GameState, card_id: str) -> Optional[list[int]]:
    """Read the mode indices chosen for ``card_id``, or ``None`` if not chosen."""
    if not card_id:
        return None
    raw = state.turn_data.get(_spree_data_key(card_id))
    if raw is None:
        return None
    if isinstance(raw, list):
        return list(raw)
    return [int(raw)]


def record_spree_choice(state: GameState, card_id: str, indices: Sequence[int]) -> None:
    """Persist the chosen mode indices for a Spree spell."""
    if not card_id:
        return
    state.turn_data[_spree_data_key(card_id)] = [int(i) for i in indices]


TURN_DATA_SPREE_TARGETS_KEY = "spree_targets"


def record_spree_targets(state: GameState, card_id: str, targets: dict) -> None:
    """Persist the targets chosen for each mode of a Spree spell:
    ``{mode index: [target ids]}``."""
    if not card_id:
        return
    state.turn_data[f"{TURN_DATA_SPREE_TARGETS_KEY}:{card_id}"] = {
        int(idx): [str(t) for t in ids] for idx, ids in targets.items()
    }


def get_spree_targets(state: GameState, card_id: str) -> dict:
    """The targets recorded for each mode of ``card_id``'s Spree spell."""
    return dict(state.turn_data.get(f"{TURN_DATA_SPREE_TARGETS_KEY}:{card_id}") or {})


def clear_spree_choice(state: GameState, card_id: str) -> None:
    """Remove the recorded modes and targets (once the spell has resolved)."""
    if not card_id:
        return
    state.turn_data.pop(_spree_data_key(card_id), None)
    state.turn_data.pop(f"{TURN_DATA_SPREE_TARGETS_KEY}:{card_id}", None)


# =============================================================================
# Selection normaliser
# =============================================================================


def _normalize_picked_indices(selected: list) -> list[int]:
    """Normalise a PendingChoice ``selected`` list to ordered int indices."""
    out: list[int] = []
    for sel in selected or []:
        idx: Optional[int] = None
        if isinstance(sel, dict):
            for key in ("index", "id", "value"):
                if key in sel:
                    try:
                        idx = int(sel[key])
                    except (TypeError, ValueError):
                        idx = None
                    break
        else:
            try:
                idx = int(sel)
            except (TypeError, ValueError):
                idx = None
        if idx is not None:
            out.append(idx)
    return out


# =============================================================================
# Setup (metadata-only) and resolve
# =============================================================================


def make_spree_setup(
    obj: GameObject,
    *,
    base_modes: Sequence[SpreeMode],
    min_modes: int = 1,
    max_modes: Optional[int] = None,
) -> list[Interceptor]:
    """Attach Spree metadata to the card definition so the priority layer
    can detect and prompt for mode selection at cast time.

    The metadata ride on ``card_def`` (not the in-flight GameObject) so that
    casts of fresh copies of the same card pick it up automatically.

    Args:
        obj: GameObject for the spell (used to access ``obj.card_def``).
        base_modes: ordered list of ``SpreeMode``. Order matches the printed
            ``+ <cost> — <effect>`` order; resolution fires effects in this
            order (regardless of submission order).
        min_modes: minimum modes that must be chosen. Spree printed text
            requires at least one (default).
        max_modes: maximum modes that may be chosen. Defaults to
            ``len(base_modes)`` (Spree allows "one or more").

    Returns an empty interceptor list — Spree integration is driven from
    ``priority._handle_cast_spell``, not from event interceptors.
    """
    card_def = getattr(obj, "card_def", None)
    if card_def is None:
        return []

    cap_min = max(1, int(min_modes))  # Spree always requires at least one
    cap_max = int(max_modes) if max_modes is not None else len(base_modes)
    if cap_max < cap_min:
        cap_max = cap_min

    # Stash on the CardDefinition so priority can look it up directly. We
    # use sentinel attributes (underscore-prefixed) so they don't collide
    # with the dataclass schema.
    card_def._spree = True  # type: ignore[attr-defined]
    card_def._spree_modes = list(base_modes)  # type: ignore[attr-defined]
    card_def._spree_min_modes = cap_min  # type: ignore[attr-defined]
    card_def._spree_max_modes = cap_max  # type: ignore[attr-defined]

    return []


def _enumerate_legal_targets(
    spell: GameObject, state: GameState, target_kind: str
) -> list[str]:
    """Default per-mode legal-target enumeration.

    Routes through the engine's ``handlers/targeting._build_target_requirement``
    so Spree modes accept the same filter strings the rest of the engine uses
    (``"creature"``, ``"opponent_creature"``, ``"your_creature"``, ``"player"``,
    ``"opponent"``, ``"any"``, ``"permanent"``, ``"nonland_permanent"``, etc.).

    Falls through to permissive matchers for kinds the targeting system
    doesn't model (``"artifact"``, ``"enchantment"``).
    """
    from .pipeline.handlers.targeting import _build_target_requirement
    from .targeting import TargetingSystem
    from .types import CardType, ZoneType

    controller_id = spell.controller

    # Route well-known kinds through the standard target requirement builder.
    standard_kinds = {
        "any", "creature", "opponent_creature", "your_creature",
        "other_creature_you_control", "opponent", "player",
        "nonland_permanent", "permanent",
        "creature_in_your_graveyard", "creature_in_graveyard",
    }

    if target_kind in standard_kinds:
        try:
            requirement = _build_target_requirement(
                target_kind, spell, min_targets=1, max_targets=1, optional=False,
            )
            ts = TargetingSystem(state)
            legal = list(ts.get_legal_targets(requirement, spell, controller_id))
            # For 'any' / 'player' include players; for 'opponent', only opponents.
            if target_kind in ("any", "player"):
                for pid in state.players:
                    if pid not in legal:
                        legal.append(pid)
            elif target_kind == "opponent":
                for pid in state.players:
                    if pid != controller_id and pid not in legal:
                        legal.append(pid)
            return legal
        except Exception:
            # Fall through to permissive matchers below.
            pass

    # Permissive matchers for kinds the standard system doesn't natively model.
    if target_kind == "artifact":
        return [
            obj.id
            for obj in state.objects.values()
            if obj.zone == ZoneType.BATTLEFIELD
            and CardType.ARTIFACT in obj.characteristics.types
        ]
    if target_kind == "enchantment":
        return [
            obj.id
            for obj in state.objects.values()
            if obj.zone == ZoneType.BATTLEFIELD
            and CardType.ENCHANTMENT in obj.characteristics.types
        ]

    # Unknown kind — return empty list (mode will be skipped per CR 608.2b).
    return []


def _build_spree_target_choice(
    spell: GameObject,
    state: GameState,
    mode: "SpreeMode",
    legal_targets: list,
    handler: Callable,
) -> PendingChoice:
    """Build a ``target_with_callback`` PendingChoice for one Spree mode."""
    prompt = mode.description or mode.name
    if mode.target_kind:
        prompt = f"{mode.name}: choose {mode.target_kind}"
    capped_min = int(mode.targets_required)
    capped_max = int(mode.targets_required)
    if capped_max < 1:
        capped_max = 1
    if capped_min < 0:
        capped_min = 0
    capped_max = min(capped_max, len(legal_targets))
    capped_min = min(capped_min, capped_max)

    choice = PendingChoice(
        choice_type="target_with_callback",
        player=spell.controller,
        prompt=prompt,
        options=list(legal_targets),
        source_id=spell.id,
        min_choices=capped_min,
        max_choices=capped_max,
        callback_data={
            "handler": handler,
            "spree_mode": True,
            "card_id": spell.id,
            "mode_name": mode.name,
        },
    )
    state.pending_choice = choice
    return choice


def _resolve_spree_mode_chain(
    spell: GameObject,
    state: GameState,
    mode_list: list,
    queue: list[int],
) -> list[Event]:
    """Walk the remaining-modes queue, firing non-targeted modes inline and
    opening a chained PendingChoice for the next targeted mode.

    Returns the events fired so far. A PendingChoice may be set on
    ``state.pending_choice`` if a targeted mode is encountered. The chained
    handler keeps invoking this routine recursively until the queue is empty.
    """
    events: list[Event] = []

    while queue:
        idx = queue.pop(0)
        if idx < 0 or idx >= len(mode_list):
            continue
        mode = mode_list[idx]

        if mode.targets_required <= 0:
            # Non-targeted mode — fire effect_fn with empty target list inline.
            events.extend(_run_effect(mode, spell, state, []))
            continue

        # Targeted mode: enumerate legal targets.
        if mode.legal_targets_filter is not None:
            legal = faults.effect(state, spell.id, "spell", mode.legal_targets_filter, spell, state)
        else:
            legal = _enumerate_legal_targets(spell, state, mode.target_kind)

        if not legal:
            # CR 608.2b "do as much as possible": skip this mode (no legal target).
            continue

        # Build a chained handler so the next mode runs after this target submits.
        captured_idx = idx
        captured_queue = list(queue)  # snapshot remaining modes after this one

        def _on_target_submitted(choice: PendingChoice, selected: list, state2: GameState,
                                 _idx=captured_idx, _queue=captured_queue) -> list[Event]:
            # Look up the spell by ID; it may have moved to graveyard already.
            spell_id = choice.callback_data.get("card_id")
            spell_obj = state2.objects.get(spell_id) if spell_id else None
            if spell_obj is None:
                spell_obj = spell  # closure fallback

            # Normalise selected target IDs.
            target_ids: list[str] = []
            for sel in selected or []:
                if isinstance(sel, dict):
                    tid = sel.get("id") or sel.get("value") or sel.get("target")
                    if tid is not None:
                        target_ids.append(str(tid))
                elif sel is not None:
                    target_ids.append(str(sel))

            # Fire the targeted mode's effect with the chosen targets.
            this_mode = mode_list[_idx]
            produced = _run_effect(this_mode, spell_obj, state2, target_ids)

            # Continue chain with the remaining modes.
            cont_events = _resolve_spree_mode_chain(spell_obj, state2, mode_list, list(_queue))
            return list(produced) + list(cont_events)

        _build_spree_target_choice(spell, state, mode, legal, _on_target_submitted)
        # Chain pauses here — remaining modes will resume in the handler.
        return events

    # Queue exhausted with no pending prompt — clear the choice stash.
    clear_spree_choice(state, spell.id)
    return events


def make_spree_resolve(modes: Sequence[SpreeMode]):
    """Build a Spree spell's ``(targets, state) -> list[Event]`` resolve.

    The resolving spell is the last object in the stack zone whose card has
    this resolve. With the modes and targets its cast recorded, each chosen
    mode's ``effect_fn`` runs in printed order with that mode's recorded
    targets that are still legal (CR 608.2b): a targeted mode with none left
    does nothing, and when every recorded target is illegal the spell does
    nothing. The record is cleared afterwards.

    With no record (a copy whose original has resolved, or a spell put on the
    stack without the cast path), the cheapest mode resolves, asking its
    targets as it resolves (``_resolve_spree_mode_chain``).
    """
    mode_list = list(modes)
    names = tuple(mode.name for mode in mode_list)

    def _has_these(obj: Optional[GameObject]) -> bool:
        """Whether this is the resolve of ``obj``'s card. Known by its modes and not by ``is``: a copy of the game (every step at
        the table is one) holds a copy of the function for the spell on its stack, and the card keeps the first."""
        return getattr(getattr(getattr(obj, "card_def", None), "resolve", None), "spree_modes", None) == names

    def _resolving_spell(state: GameState) -> Optional[GameObject]:
        stack_zone = state.zones.get("stack")
        for oid in reversed(stack_zone.objects if stack_zone else []):
            obj = state.objects.get(oid)
            if _has_these(obj):
                return obj
        return None

    def _resolve(targets, state: GameState) -> list[Event]:
        spell_obj = _resolving_spell(state)
        chosen = get_chosen_spree_modes(state, spell_obj.id) if spell_obj is not None else None
        if spell_obj is not None and chosen:
            try:
                return _resolve_recorded(spell_obj, state, chosen)
            finally:
                clear_spree_choice(state, spell_obj.id)

        if spell_obj is None:
            # A copy: its card has left the stack. Use a record if one is left.
            for key, val in list(state.turn_data.items()):
                if not key.startswith(TURN_DATA_SPREE_KEY + ":"):
                    continue
                obj = state.objects.get(key.split(":", 1)[1])
                if _has_these(obj):
                    spell_obj, chosen = obj, (list(val) if isinstance(val, list) else [int(val)])
                    break
        if spell_obj is None:
            spell_obj = next(
                (o for o in state.objects.values() if _has_these(o)),
                None,
            )
            if spell_obj is None:
                return []

        if not chosen:
            if not mode_list:
                return []
            chosen = [min(range(len(mode_list)), key=lambda i: mode_list[i].resolved_extra_cost().mana_value)]
        return _resolve_spree_mode_chain(spell_obj, state, mode_list, list(chosen))

    def _resolve_recorded(spell_obj: GameObject, state: GameState, chosen: list[int]) -> list[Event]:
        recorded = get_spree_targets(state, spell_obj.id)
        order = sorted({i for i in chosen if 0 <= i < len(mode_list)})
        legal: dict[int, list[str]] = {}
        for idx in order:
            if mode_list[idx].targets_required > 0:
                now = set(spree_mode_targets(spell_obj, state, mode_list[idx]))
                legal[idx] = [t for t in recorded.get(idx, []) if t in now]
        if legal and not any(legal.values()):
            return []  # every target is illegal: the spell does nothing (CR 608.2b)
        return _in_turn(spell_obj, state, [(mode_list[idx], legal.get(idx, [])) for idx in order
                                           if mode_list[idx].targets_required <= 0 or legal.get(idx)])

    _resolve.spree_modes = names
    return _resolve


def _in_turn(spell: GameObject, state: GameState, left: list) -> list[Event]:
    """The chosen modes one after the other, each with its targets. One that searches the library waits for its answer, and
    the modes after it with it: Insatiable Avarice draws the card it has just put on top."""
    events: list[Event] = []
    for at, (mode, targets) in enumerate(left):
        asked = state.pending_choice
        events.extend(_run_effect(mode, spell, state, targets))
        search, rest = state.pending_choice, left[at + 1:]
        if rest and search is not None and search is not asked and search.choice_type == "library_search":
            search.callback_data["on_chosen"] = lambda choice, found, st: _in_turn(spell, st, rest)
            break
    return events


def _run_effect(mode: SpreeMode, spell: GameObject, state: GameState, targets: list) -> list[Event]:
    """Run ``mode``'s effect with ``targets``."""
    return faults.effect(state, spell.id, "spell", mode.effect_fn, spell, state, list(targets))


# =============================================================================
# Choice handler used by priority._handle_cast_spell
# =============================================================================


def open_spree_choice(
    *,
    obj: GameObject,
    state: GameState,
    caster: str,
    base_cost: ManaCost,
    modes: Sequence[SpreeMode],
    min_modes: int,
    max_modes: int,
    on_complete: Callable[[list[int], GameState], list[Event]],
) -> list[Event]:
    """Ask the caster which modes to choose, listing those that can be chosen
    (``castable_spree_modes``); opens nothing when there are fewer than
    ``min_modes``.

    Each option is ``{"id": "<index>", "index": <index>, "label": "+ {2} —
    Draw three cards.", "mode_cost": "{2}"}``. An answer is refused while the
    spell's cost plus the chosen modes' is not payable, and the prompt stays.
    The chosen indices, in printed order, go to ``on_complete(indices,
    state)``. Returns a ``SPREE_MODE_CHOSEN`` marker event when the prompt
    opens.
    """
    castable = [(idx, mode) for idx, mode in castable_spree_modes(obj, state, caster, base_cost)
                if idx < len(modes)]
    if len(castable) < max(1, min_modes):
        return []

    options = [
        {"id": str(idx), "index": idx, "label": mode.label(),
         "mode_cost": mode.resolved_extra_cost().to_string()}
        for idx, mode in castable
    ]
    offered = {idx for idx, _ in castable}
    capped_max = min(max_modes, len(castable))
    capped_min = min(min_modes, capped_max)

    def picked_modes(selected: list) -> list[int]:
        return sorted({p for p in _normalize_picked_indices(selected) if p in offered})

    def validator(choice: PendingChoice, selected: list) -> tuple[bool, str]:
        chosen = picked_modes(selected)
        if len(chosen) < capped_min:
            return False, f"Choose at least {capped_min} mode" + ("s" if capped_min != 1 else "")
        total = total_with_modes(base_cost, [modes[i] for i in chosen])
        if not _can_pay(state, caster, total, for_card=obj):
            return False, f"Not enough mana for those modes ({total.to_string()})"
        return True, ""

    def handler(choice: PendingChoice, selected: list, state2: GameState) -> list[Event]:
        chosen = picked_modes(selected)[:capped_max]
        if len(chosen) < capped_min:
            return []
        return list(on_complete(chosen, state2) or [])

    choice = PendingChoice(
        choice_type="spree",
        player=caster,
        prompt=f"{obj.name}: choose one or more modes",
        options=options,
        source_id=obj.id,
        min_choices=capped_min,
        max_choices=capped_max,
        callback_data={
            "handler": handler,
            "validator": validator,
            "spree": True,
            "card_id": obj.id,
        },
    )
    state.pending_choice = choice

    return [
        Event(
            type=EventType.SPREE_MODE_CHOSEN,
            payload={
                "card_id": obj.id,
                "controller": caster,
                "modes": [
                    {
                        "name": mode.name,
                        "extra_cost": mode.resolved_extra_cost().to_string(),
                        "description": mode.description or mode.name,
                    }
                    for _, mode in castable
                ],
                "selected": None,  # filled in by handler
            },
            source=obj.id,
            controller=caster,
        )
    ]


def total_spree_extra_cost(modes: Sequence[SpreeMode], indices: Sequence[int]) -> ManaCost:
    """Sum the per-mode extra costs for the chosen indices."""
    total = ManaCost()
    for i in indices:
        if 0 <= i < len(modes):
            total = add_mana_costs(total, modes[i].resolved_extra_cost())
    return total


def is_spree_card(card_or_def: Any) -> bool:
    """Return True if ``card_or_def`` is a Spree spell.

    Accepts either a ``GameObject`` (we look at ``.card_def``) or a
    ``CardDefinition`` directly.
    """
    cdef = getattr(card_or_def, "card_def", card_or_def)
    return bool(getattr(cdef, "_spree", False))


def get_spree_modes(card_or_def: Any) -> list[SpreeMode]:
    """Return the configured ``SpreeMode`` list for a Spree card (else [])."""
    cdef = getattr(card_or_def, "card_def", card_or_def)
    return list(getattr(cdef, "_spree_modes", []) or [])


def get_spree_minmax(card_or_def: Any) -> tuple[int, int]:
    """Return ``(min_modes, max_modes)`` for a Spree card."""
    cdef = getattr(card_or_def, "card_def", card_or_def)
    modes = get_spree_modes(cdef)
    cap_max = int(getattr(cdef, "_spree_max_modes", len(modes)) or len(modes))
    cap_min = int(getattr(cdef, "_spree_min_modes", 1) or 1)
    return cap_min, cap_max
