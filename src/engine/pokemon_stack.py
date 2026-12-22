"""A Pokémon in play and the cards beneath it.

An evolution card goes on top of the Pokémon it evolves, and the lower cards
stay in the game under it. The Pokémon in play keeps its object id through
every evolution, so its damage counters, Energy, Tool and the id every caller
holds (a bot's plan, the client's highlights, a choice's options, a Tool's
holder) stay as they are: the evolution card's object takes the covered card's
face and goes beneath. A card beneath a Pokémon is in no zone list; its zone is
``BATTLEFIELD``, as attached Energy and a Tool are, and it is reached from the
Pokémon through ``state.evolved_from_id``, top down.

This module imports only ``types`` so the turn manager, the combat manager,
the cards and the puzzle loader can all use it.
"""

from __future__ import annotations

import copy

from .types import GameObject, GameState, ZoneType


def put_on_top(state: GameState, pokemon: GameObject, card: GameObject, *, stages: int) -> None:
    """Put the evolution ``card`` on top of ``pokemon``: 1 stage by evolving, 2 by Rare Candy.

    ``card`` leaves its zone list (the hand). ``pokemon`` takes the card's
    name, definition and characteristics, and its interceptors are those of
    its new definition; ``card``'s object takes the covered face and goes
    beneath, with no interceptors, linked from ``pokemon``.
    """
    for zone in state.zones.values():
        if card.id in zone.objects:
            zone.objects.remove(card.id)

    covered = (pokemon.name, pokemon.card_def, pokemon.characteristics)
    pokemon.name, pokemon.card_def = card.name, card.card_def
    pokemon.characteristics = copy.deepcopy(card.card_def.characteristics)
    card.name, card.card_def, card.characteristics = covered

    card.zone = ZoneType.BATTLEFIELD
    card.entered_zone_at = state.timestamp
    card.state.evolved_from_id = pokemon.state.evolved_from_id
    pokemon.state.evolved_from_id = card.id
    pokemon.state.evolution_stage_num += stages

    _drop_interceptors(state, card)
    _drop_interceptors(state, pokemon)
    setup = pokemon.card_def.setup_interceptors
    for interceptor in (setup(pokemon, state) or []) if setup else []:
        interceptor.timestamp = state.next_timestamp()
        state.interceptors[interceptor.id] = interceptor
        pokemon.interceptor_ids.append(interceptor.id)


def cards_beneath(state: GameState, pokemon: GameObject) -> list[GameObject]:
    """The cards under ``pokemon``, top down: a Stage 2's Stage 1, then its Basic."""
    beneath = []
    link = pokemon.state.evolved_from_id
    while link is not None and link in state.objects:
        beneath.append(state.objects[link])
        link = state.objects[link].state.evolved_from_id
    return beneath


def leave_play_for_discard(state: GameState, pokemon: GameObject) -> list[str]:
    """Put ``pokemon`` and every card beneath it into its owner's discard pile.

    The Pokémon's card goes first, then the cards beneath, top down. Each card
    loses its play state: damage counters, status, Energy list, Tool, stack
    link, turns in play and stage count. Move the attached Energy and Tool
    first. Returns the ids moved, in order.
    """
    stack = [pokemon, *cards_beneath(state, pokemon)]
    for zone in state.zones.values():
        if pokemon.id in zone.objects:
            zone.objects.remove(pokemon.id)
    discard = state.zones.get(f"graveyard_{pokemon.owner}")
    for card in stack:
        if discard is not None:
            discard.objects.append(card.id)
        card.zone = ZoneType.GRAVEYARD
        card.entered_zone_at = state.timestamp
        card.state.damage_counters = 0
        card.state.status_conditions = set()
        card.state.attached_energy = []
        card.state.attached_tool = None
        card.state.evolved_from_id = None
        card.state.turns_in_play = 0
        card.state.evolution_stage_num = 0
        card.state.evolved_this_turn = False
    return [card.id for card in stack]


def _drop_interceptors(state: GameState, obj: GameObject) -> None:
    for interceptor_id in obj.interceptor_ids:
        state.interceptors.pop(interceptor_id, None)
    obj.interceptor_ids.clear()
