"""The one way a Pokémon rule or card asks a seat to choose.

Every choice the Pokémon game puts to a seat (the opening Active and Bench, a
promotion, a Trainer's target, a search, a discard) is opened by
``open_choice``. The choice goes to the seat that owns it:

- a bot seat answers at once, through its ``make_choice``, which routes the
  choice by its kind to that bot's chooser;
- any other seat finds it on ``state.pending_choice``: a person answers it
  through the ``/choice`` route, and a caller with no person (the Codex
  referee, a test) answers it itself, with ``default_answer`` when it has no
  pick of its own.

A choice with only one possible answer is not asked: it resolves at once.
"""

from __future__ import annotations

from enum import Enum
from typing import Any, Callable

from src.engine.pending_choice_helpers import create_choice_and_resolve
from src.engine.types import Event, GameState, PendingChoice

Resolve = Callable[[list[str], GameState], list[Event]]


class PokemonChoice(str, Enum):
    """A choice's kind, carried in ``choice.callback_data["pkm_choice"]``."""

    OPENING_ACTIVE = "opening_active"
    OPENING_BENCH = "opening_bench"
    PROMOTE = "promote"
    SWITCH = "switch"
    BOSS_ORDERS = "boss_orders"
    POTION = "potion"
    NEST_BALL = "nest_ball"
    ULTRA_BALL_DISCARD = "ultra_ball_discard"
    ULTRA_BALL_SEARCH = "ultra_ball_search"
    RARE_CANDY = "rare_candy"
    SUPER_ROD = "super_rod"
    TOOL_HOLDER = "tool_holder"
    AURA_SPHERE = "aura_sphere"
    REFINEMENT = "refinement"
    PSYCHIC_EMBRACE = "psychic_embrace"
    ARTAZON = "artazon"


def open_choice(
    state: GameState,
    kind: PokemonChoice,
    player_id: str,
    prompt: str,
    options: list[tuple[str, str]],
    *,
    pick: tuple[int, int],
    default: list[str],
    resolve: Resolve,
    source: str | None = None,
) -> list[Event]:
    """Put a choice to ``player_id`` and return the events of what is resolved now.

    ``options`` are ``(id, label)`` pairs in the order a bot's chooser reads
    them; ``pick`` is the fewest and most to choose; ``default`` is the card's
    or the rule's own pick; ``resolve(ids, state)`` makes the chosen answer
    and returns its events. ``source`` is the card's name for a card's choice;
    an engine choice is sourced by its kind.

    Never open a choice while another is open: the new one would replace it.
    """
    fewest, most = pick
    if not options:
        if fewest:
            raise ValueError(f"{kind.value} has no option but asks for at least {fewest}")
        return resolve([], state)
    if fewest == most == len(options):
        # Every option is the answer, in the default's order (the order two
        # Ultra Ball discards land in the discard pile).
        ids = [option_id for option_id, _label in options]
        return resolve([i for i in default if i in ids] + [i for i in ids if i not in default], state)

    def handler(choice: PendingChoice, selected: list, st: GameState) -> list[Event]:
        return resolve(chosen_ids(choice, selected), st)

    return create_choice_and_resolve(
        state,
        choice_type="target" if most <= 1 else "pkm_select",
        player_id=player_id,
        prompt=prompt,
        options=[{"id": option_id, "index": i, "label": label} for i, (option_id, label) in enumerate(options)],
        source_id=source or kind.value,
        min_choices=fewest,
        max_choices=most,
        handler=handler,
        heuristic_pick=list(default),
        pkm_choice=kind.value,
        validator=_each_once,
    )


def _each_once(choice: PendingChoice, selected: list[Any]) -> tuple[bool, str]:
    """``PendingChoice.validate_selection``'s last check: no option twice."""
    ids = chosen_ids(choice, selected)
    if len(set(ids)) != len(ids):
        return False, "Choose each option once."
    return True, ""


def chosen_ids(choice: PendingChoice, selected: list[Any]) -> list[str]:
    """The option ids an answer names: an option dict by its id, an int by
    its index, an id as it is."""
    ids = [option.get("id") if isinstance(option, dict) else option for option in choice.options]
    out = []
    for item in selected:
        if isinstance(item, dict):
            out.append(item.get("id"))
        elif isinstance(item, int) and not isinstance(item, bool):
            out.append(ids[item])
        else:
            out.append(item)
    return out


def default_answer(choice: PendingChoice) -> list[str]:
    """The card's or the rule's own pick; else the first ``min_choices`` options."""
    preset = (choice.callback_data or {}).get("heuristic_pick")
    if preset is not None:
        return list(preset) if isinstance(preset, list) else [preset]
    return [option["id"] if isinstance(option, dict) else option
            for option in choice.options[:choice.min_choices]]


def choice_kind(choice: PendingChoice | None) -> PokemonChoice | None:
    """A Pokémon choice's kind, or None for any other choice (Beyond Ravnica's)."""
    raw = (choice.callback_data or {}).get("pkm_choice") if choice is not None else None
    return PokemonChoice(raw) if raw else None
