"""One rule for each Hearthstone move: play a card, use the Hero Power, attack.

A person's turn (``HearthstoneTurnManager._run_human_turn``), the legal list
and ``apply_hearthstone_action``, and the legacy bot all move through these
functions. Each is synchronous and answers ``PlayResult(ok, reason, events)``.
A refused move changes nothing and answers ``PlayResult(False, reason, [])``;
the reason is what the player reads. An accepted move ends with the turn
manager's state-based check.

The legal list reads the refusal checks (``play_refusal``,
``hero_power_refusal``, ``HearthstoneCombatManager.attack_refusal``), so it
offers exactly the moves these functions take.
"""

from __future__ import annotations

from typing import NamedTuple

from .hearthstone_cost import effective_cost, pricing_modifiers, spend_modifiers
from .types import CardType, Event, EventStatus, EventType, ZoneType


MAX_SECRETS = 5


class PlayResult(NamedTuple):
    ok: bool
    reason: str  # "" when ok
    events: list[Event]


def _refused(reason: str) -> PlayResult:
    return PlayResult(False, reason, [])


def minion_count(game, player_id: str) -> int:
    """The minions ``player_id`` controls on the battlefield."""
    state = game.state
    return sum(
        1
        for oid in state.zones["battlefield"].objects
        if oid in state.objects
        and state.objects[oid].controller == player_id
        and CardType.MINION in state.objects[oid].characteristics.types
    )


def _board_full(game, player_id: str) -> bool:
    return minion_count(game, player_id) >= game.mode_adapter.max_minions_on_board(player_id, game.state)


def _finish(game) -> None:
    game.turn_manager.check_state_based_actions()


# --- Playing a card ------------------------------------------------------------------

def play_refusal(game, player_id: str, card_id: str | None, targets=()) -> str | None:
    """Why ``player_id`` cannot play ``card_id`` at ``targets`` now; None when it can.

    A target is checked for existence and kind only: a minion or a hero on the
    battlefield. Which targets a card allows is the card's own rule.
    """
    state = game.state
    hand = state.zones.get(f"hand_{player_id}")
    card = state.objects.get(card_id) if card_id else None
    if card is None or hand is None or card_id not in hand.objects:
        return "That card is not in your hand"
    cost = effective_cost(card, player_id, state)
    if cost > state.players[player_id].mana_crystals_available:
        return f"Needs {cost} mana"
    if CardType.MINION in card.characteristics.types and _board_full(game, player_id):
        return "Your board is full"
    if CardType.SECRET in card.characteristics.types:
        secrets = [state.objects[oid].name for oid in state.zones["battlefield"].objects
                   if oid in state.objects and state.objects[oid].controller == player_id
                   and CardType.SECRET in state.objects[oid].characteristics.types]
        if card.name in secrets:
            return "That Secret is already in play"
        if len(secrets) >= MAX_SECRETS:
            return f"You already have {MAX_SECRETS} Secrets"
    if getattr(card.card_def, "requires_target", False) and not targets:
        return "Choose a target"
    for target_id in targets:
        target = state.objects.get(target_id)
        if (target is None or target.zone != ZoneType.BATTLEFIELD
                or not target.characteristics.types & {CardType.MINION, CardType.HERO}):
            return "Choose a minion or hero in play"
    return None


def _emit_zone_change(game, card, player_id: str, to_zone: str, to_zone_type: ZoneType) -> Event:
    event = Event(
        type=EventType.ZONE_CHANGE,
        payload={
            "object_id": card.id,
            "from_zone": f"hand_{player_id}",
            "from_zone_type": ZoneType.HAND,
            "to_zone": to_zone,
            "to_zone_type": to_zone_type,
        },
        source=card.id,
    )
    game.pipeline.emit(event)
    return event


def play_card(game, player_id: str, card_id: str | None, targets=()) -> PlayResult:
    """Play ``card_id`` from ``player_id``'s hand at ``targets`` (object ids).

    The card is paid for first. A minion, weapon or Secret enters the
    battlefield. A spell goes to its owner's graveyard, then is cast; a spell
    whose cast is prevented (Counterspell) does nothing more. The card counts
    toward Combo once it has resolved.
    """
    reason = play_refusal(game, player_id, card_id, targets)
    if reason is not None:
        return _refused(reason)
    state = game.state
    player = state.players[player_id]
    card = state.objects[card_id]

    priced = pricing_modifiers(card, player_id, state)
    player.mana_crystals_available -= effective_cost(card, player_id, state)
    spend_modifiers(player, priced)

    events: list[Event] = []
    types = card.characteristics.types
    if types & {CardType.MINION, CardType.WEAPON, CardType.SECRET}:
        events.append(_emit_zone_change(game, card, player_id, "battlefield", ZoneType.BATTLEFIELD))
    elif CardType.SPELL in types:
        events.append(_emit_zone_change(game, card, player_id, f"graveyard_{player_id}", ZoneType.GRAVEYARD))
        cast = Event(type=EventType.SPELL_CAST, payload={"spell_id": card_id, "caster": player_id}, source=card_id)
        game.pipeline.emit(cast)
        events.append(cast)
        spell_effect = getattr(card.card_def, "spell_effect", None)
        if cast.status != EventStatus.PREVENTED and spell_effect:
            game.pipeline.sba_deferred = True
            try:
                for event in spell_effect(card, state, list(targets)):
                    game.pipeline.emit(event)
                    events.append(event)
            finally:
                game.pipeline.sba_deferred = False
            _finish(game)

    player.cards_played_this_turn += 1
    _finish(game)
    return PlayResult(True, "", events)


# --- The Hero Power ------------------------------------------------------------------

def hero_power_refusal(game, player_id: str) -> str | None:
    """Why ``player_id`` cannot use the Hero Power now; None when it can."""
    state = game.state
    player = state.players.get(player_id)
    power = state.objects.get(player.hero_power_id) if player and player.hero_power_id else None
    if power is None:
        return "You have no Hero Power"
    if player.hero_power_used:
        return "Hero Power already used this turn"
    cost = effective_cost(power, player_id, state)
    if cost > player.mana_crystals_available:
        return f"Needs {cost} mana"
    text = (power.card_def.text if power.card_def else "").lower()
    if "summon" in text and _board_full(game, player_id):
        return "Your board is full"
    return None


def use_hero_power(game, player_id: str, target_id: str | None = None) -> PlayResult:
    """Use ``player_id``'s Hero Power, at ``target_id`` when one is given.

    It is paid for at its ``effective_cost`` once it has resolved; a use the
    pipeline prevents costs nothing and is refused.
    """
    reason = hero_power_refusal(game, player_id)
    if reason is not None:
        return _refused(reason)
    state = game.state
    player = state.players[player_id]
    power = state.objects[player.hero_power_id]
    cost = effective_cost(power, player_id, state)
    priced = pricing_modifiers(power, player_id, state)

    payload = {"hero_power_id": power.id, "player": player_id}
    if target_id:
        payload["target"] = target_id
    activation = Event(type=EventType.HERO_POWER_ACTIVATE, payload=payload, source=power.id)
    events = game.pipeline.emit(activation)
    if activation.status == EventStatus.PREVENTED:
        return _refused("The Hero Power cannot be used now")

    player.mana_crystals_available -= cost
    player.hero_power_used = True
    spend_modifiers(player, priced)
    _finish(game)
    return PlayResult(True, "", events)


# --- Attacking -------------------------------------------------------------------------

def attack(game, player_id: str, attacker_id: str | None, target_id: str | None) -> PlayResult:
    """``player_id``'s minion or hero ``attacker_id`` attacks ``target_id``.

    The combat manager holds the attack rules (``attack_refusal``) and
    resolves the attack.
    """
    attacker = game.state.objects.get(attacker_id) if attacker_id else None
    if attacker is not None and attacker.controller != player_id:
        return _refused("That attacker is not yours")
    ok, reason, events = game.combat_manager.attack(attacker_id, target_id)
    if not ok:
        return _refused(reason)
    _finish(game)
    return PlayResult(True, "", events)
