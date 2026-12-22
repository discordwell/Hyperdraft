"""The one place a FINA card is built.

Each factory returns the CardDefinition of one Finance card type in the FINA
domain. A card's types say what it is, so no factory adds a subtype.

An Order marked ``dark_pool`` is staged face-down in the shared Dark Pool slot
instead of going on the stack (``FinanceTurnManager._play_card_action`` reads
``card_def._dark_pool``). It fires at the start of the next Trading Session,
through the trigger ``dark_pool_setup`` registers.
"""

from __future__ import annotations

import re
from typing import Callable, Optional

from src.engine.types import (
    CardDefinition,
    CardType,
    Characteristics,
    Event,
    EventType,
    GameObject,
    GameState,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    new_id,
)

SetupFn = Callable[[GameObject, GameState], list[Interceptor]]
ResolveFn = Callable[[Event, GameState], list[Event]]


def _card(
    name: str,
    cost: str,
    card_type: CardType,
    *,
    text: str,
    rarity: str,
    power: Optional[int] = None,
    toughness: Optional[int] = None,
    setup_interceptors: Optional[SetupFn] = None,
    resolve: Optional[ResolveFn] = None,
) -> CardDefinition:
    return CardDefinition(
        name=name,
        mana_cost=cost,
        characteristics=Characteristics(
            types={card_type},
            mana_cost=cost,
            power=power,
            toughness=toughness,
        ),
        domain="FINA",
        text=text,
        rarity=rarity,
        setup_interceptors=setup_interceptors,
        resolve=resolve,
    )


def _prints_alpha_strike(text: str) -> bool:
    """A sentence of the text is "Alpha Strike.", or names this Trader's own
    Alpha Strike bonus ("Alpha Strike bonus is +4/+0 for this Trader.")."""
    sentences = re.split(r"(?<=\.)\s+", text.strip())
    return any(s == "Alpha Strike." or s.startswith("Alpha Strike bonus is") for s in sentences)


def make_trader(
    name: str,
    cost: str,
    power: int,
    toughness: int,
    *,
    text: str,
    rarity: str,
    setup_interceptors: Optional[SetupFn] = None,
) -> CardDefinition:
    """A Trader. ``_alpha_strike`` records whether its text prints Alpha Strike
    (``rules.has_alpha_strike`` reads it)."""
    cd = _card(name, cost, CardType.FIN_TRADER, text=text, rarity=rarity,
               power=power, toughness=toughness,
               setup_interceptors=setup_interceptors)
    cd._alpha_strike = _prints_alpha_strike(text)
    return cd


def make_order(
    name: str,
    cost: str,
    *,
    text: str,
    rarity: str,
    resolve: Optional[ResolveFn] = None,
    setup_interceptors: Optional[SetupFn] = None,
    dark_pool: bool = False,
    dark_pool_consumer: bool = False,
    counters: frozenset[CardType] = frozenset(),
    opponents_trading_session_only: bool = False,
) -> CardDefinition:
    """An Order. ``dark_pool_consumer`` cannot be cast while the Dark Pool slot
    is empty. ``counters`` names the card types a counter counters: it is cast
    only in response to one of them. ``opponents_trading_session_only``: cast
    only in response, in the opponent's Trading Session. The turn manager
    reads both (``FinanceTurnManager._order_refusal``)."""
    cd = _card(name, cost, CardType.FIN_ORDER, text=text, rarity=rarity,
               resolve=resolve, setup_interceptors=setup_interceptors)
    cd._dark_pool = dark_pool
    cd._dark_pool_consumer = dark_pool_consumer
    cd._counters = frozenset(counters)
    cd._opponents_trading_session_only = opponents_trading_session_only
    return cd


def make_strategy(
    name: str,
    cost: str,
    *,
    text: str,
    rarity: str,
    resolve: Optional[ResolveFn] = None,
) -> CardDefinition:
    return _card(name, cost, CardType.FIN_STRATEGY, text=text, rarity=rarity,
                 resolve=resolve)


def make_asset(
    name: str,
    cost: str,
    *,
    text: str,
    rarity: str,
    setup_interceptors: Optional[SetupFn] = None,
) -> CardDefinition:
    return _card(name, cost, CardType.FIN_ASSET, text=text, rarity=rarity,
                 setup_interceptors=setup_interceptors)


def make_structure(
    name: str,
    cost: str,
    *,
    text: str,
    rarity: str,
    setup_interceptors: Optional[SetupFn] = None,
) -> CardDefinition:
    return _card(name, cost, CardType.FIN_STRUCTURE, text=text, rarity=rarity,
                 setup_interceptors=setup_interceptors)


def make_derivative(
    name: str,
    cost: str,
    *,
    text: str,
    rarity: str,
    setup_interceptors: Optional[SetupFn] = None,
    grants_alpha_strike: bool = False,
) -> CardDefinition:
    """A Derivative. ``grants_alpha_strike``: the Trader it is attached to has
    Alpha Strike (``rules.has_alpha_strike``)."""
    cd = _card(name, cost, CardType.FIN_DERIVATIVE, text=text, rarity=rarity,
               setup_interceptors=setup_interceptors)
    cd._grants_alpha_strike = grants_alpha_strike
    return cd


def dark_pool_setup(
    obj: GameObject,
    state: GameState,
    effect: Callable[[Event, GameState], list[Event]],
) -> list[Interceptor]:
    """The trigger of a Dark Pool Order: run ``effect`` when its FIN_MARKET_EVENT fires.

    The Dark Pool system trigger (``finance._register_dark_pool_trigger``)
    emits FIN_MARKET_EVENT naming the staged card. The card waits in EXILE
    while staged, so the trigger lasts ``until_leaves``: a
    ``while_on_battlefield`` trigger is never active there.
    """
    def _filter(event: Event, state: GameState) -> bool:
        return (event.type == EventType.FIN_MARKET_EVENT
                and event.payload.get("obj_id") == obj.id)

    def _handler(event: Event, state: GameState) -> InterceptorResult:
        return InterceptorResult(action=InterceptorAction.REACT,
                                 new_events=effect(event, state))

    return [Interceptor(
        id=new_id(),
        source=obj.id,
        controller=obj.controller,
        priority=InterceptorPriority.REACT,
        filter=_filter,
        handler=_handler,
        duration="until_leaves",
    )]
