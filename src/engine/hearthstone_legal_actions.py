"""Hearthstone's legal list and ``apply_hearthstone_action``, for every caller.

``legal_hearthstone_actions`` lists every move the one rule
(``hearthstone_play``) takes now: each hand card at each legal target, Choose
One option and board place it accepts, and the Hero Power at each legal
target. ``apply_hearthstone_action`` applies a move: a listed action, or a
person's move as the turn manager passes it. The packet helpers show a seat
only what it may see.
"""

from __future__ import annotations

import copy
import hashlib
import json
from typing import Any

from src.engine.hearthstone_cost import effective_cost
from src.engine.hearthstone_play import (
    attack, hero_power_refusal, minion_count, play_card, play_refusal, use_hero_power,
)
from src.engine.hearthstone_targets import legal_targets, spec_of
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import CardType, Event


def legal_hearthstone_actions(game, player_id: str) -> list[dict]:
    """Return stable legal action choices for the active Hearthstone player."""
    state = game.state
    player = state.players.get(player_id)
    if not player or player.has_lost:
        return []
    if state.active_player != player_id:
        return []

    actions: list[dict] = []
    actions.extend(_legal_attune_actions(game, player_id))
    actions.extend(_legal_play_card_actions(game, player_id))
    actions.extend(_legal_hero_power_actions(game, player_id))
    actions.extend(_legal_attack_actions(game, player_id))
    actions.append(
        {
            "id": "end_turn",
            "type": "HS_END_TURN",
            "payload": {"action_type": "HS_END_TURN"},
            "label": "End turn",
            "tags": ["pass"],
            "score_hint": -100,
        }
    )
    return _assign_packet_ids(actions)


def visible_hearthstone_packet(game, player_id: str, legal_actions: list[dict] | None = None) -> dict:
    """Build a packet containing only public state plus the seat's own hand."""
    state = game.state
    player = state.players[player_id]
    opponent_id = _opponent_id(state, player_id)
    opponent = state.players.get(opponent_id) if opponent_id else None
    legal_actions = legal_actions if legal_actions is not None else legal_hearthstone_actions(game, player_id)

    packet = {
        "match_id": getattr(game, "codex_match_id", "hearthstone-codex-match"),
        "seed": getattr(game, "codex_seed", None),
        "turn": state.turn_number,
        "active_player": _seat_for_player(game, state.active_player),
        "seat": _seat_for_player(game, player_id),
        "objective": "Reduce the opposing hero to 0 life while preserving your own hero.",
        "win_loss": {
            "win": "Opponent hero/player has lost.",
            "loss": "Your hero/player has lost.",
            "draw": "Turn/action cap expires with equal adjudication score.",
        },
        "rules_reminders": [
            "Choose exactly one action_id from legal_actions.",
            "Hearthstone mana crystals refill at the start of your turn.",
            "Minions with Taunt must be attacked before non-Taunt enemies.",
            "Only public battlefield, graveyard counts, and your own hand are visible.",
        ],
        "you": _player_private_view(game, player_id),
        "opponent": _opponent_public_view(game, opponent.id) if opponent else None,
        "battlefield": _battlefield_view(game),
        "public_graveyards": {
            _seat_for_player(game, pid): _public_zone_card_names(game, f"graveyard_{pid}")
            for pid in state.players
        },
        "legal_actions": [_packet_action(action) for action in legal_actions],
    }
    return packet


def validate_hearthstone_action(game, player_id: str, action_id_or_payload: Any) -> dict:
    """Validate a chosen action id against the current legal action list."""
    action_id = _extract_action_id(action_id_or_payload)
    legal_actions = legal_hearthstone_actions(game, player_id)
    if not action_id:
        return {
            "ok": False,
            "error": "Missing action_id",
            "fallback_action": deterministic_hearthstone_fallback(game, player_id, legal_actions),
        }
    for action in legal_actions:
        if action["id"] == action_id:
            return {"ok": True, "action": action, "error": None}
    return {
        "ok": False,
        "error": f"Illegal action_id {action_id!r}",
        "fallback_action": deterministic_hearthstone_fallback(game, player_id, legal_actions),
    }


def deterministic_hearthstone_fallback(game, player_id: str, legal_actions: list[dict] | None = None) -> dict:
    """Pick a deterministic legal action when a Codex player output is invalid."""
    actions = legal_actions if legal_actions is not None else legal_hearthstone_actions(game, player_id)
    if not actions:
        return {
            "id": "end_turn",
            "type": "HS_END_TURN",
            "payload": {"action_type": "HS_END_TURN"},
            "label": "End turn",
            "tags": ["pass"],
            "score_hint": -100,
        }
    return max(actions, key=lambda action: (int(action.get("score_hint", 0)), action["id"]))


async def apply_hearthstone_action(game, player_id: str, action: dict) -> tuple[bool, str, list[Event]]:
    """Apply one move for ``player_id``: ``(ok, reason, events)``.

    ``action`` is ``{"type", "payload"}``, as the legal list gives it. A refused
    move changes nothing; ``reason`` is "" when the move is taken.
    """
    action_type = action.get("type")
    payload = action.get("payload", {})

    if action_type == "HS_PLAY_CARD":
        return play_card(game, player_id, payload.get("card_id"), payload.get("targets") or [],
                         payload.get("choice"), payload.get("slot"))
    if action_type == "HS_HERO_POWER":
        return use_hero_power(game, player_id, payload.get("target_id"))
    if action_type == "HS_ATTACK":
        return attack(game, player_id, payload.get("attacker_id"), payload.get("target_id"))
    if action_type == "HS_ATTUNE_CARD":
        if not await game.attune_card(player_id, payload.get("card_id")):
            return False, "You cannot attune that card now", []
        game.turn_manager.check_state_based_actions()
        return True, "", []
    if action_type == "HS_END_TURN":
        return True, "Turn ended", await game.turn_manager.end_turn()
    return False, "Unknown action", []


def public_hearthstone_summary(game) -> dict:
    """Compact public state summary for transcript entries."""
    state = game.state
    return {
        "turn": state.turn_number,
        "active_player": _seat_for_player(game, state.active_player),
        "players": {
            _seat_for_player(game, pid): _opponent_public_view(game, pid)
            for pid in state.players
        },
        "battlefield": _battlefield_view(game),
        "winner": _seat_for_player(game, game.get_winner()) if game.is_game_over() else None,
    }


def packet_hash(packet: dict) -> str:
    data = json.dumps(packet, sort_keys=True, separators=(",", ":"), default=_json_default)
    return hashlib.sha256(data.encode("utf-8")).hexdigest()[:16]


def _play_variants(game, player_id: str, card) -> list[tuple[list[str], int | None, int | None]]:
    """Every (targets, choice, slot) a play of ``card`` may name: options in printed
    order, targets in ``legal_targets`` order, places 0 to n for a minion."""
    spec = spec_of(card)
    choices = list(range(len(spec.options))) if spec and spec.options else [None]
    slots = [None]
    if CardType.MINION in card.characteristics.types:
        slots = list(range(minion_count(game, player_id) + 1))
    variants = []
    for choice in choices:
        targets = [[t] for t in legal_targets(game.state, player_id, card, choice)] or [[]]
        variants.extend((t, choice, slot) for t in targets for slot in slots)
    return variants


def _legal_play_card_actions(game, player_id: str) -> list[dict]:
    state = game.state
    player = state.players.get(player_id)
    hand = state.zones.get(f"hand_{player_id}")
    if not player or not hand:
        return []

    actions = []
    for card_id in list(hand.objects):
        card = state.objects.get(card_id)
        if not card:
            continue
        cost = effective_cost(card, player_id, state)
        tags = ["tempo"]
        if CardType.SPELL in card.characteristics.types:
            tags = ["spell"]
        elif CardType.WEAPON in card.characteristics.types:
            tags = ["weapon", "tempo"]
        elif has_ability(card, "taunt", state):
            tags = ["stabilize", "taunt"]
        if "draw" in _card_text(card):
            tags.append("resource")
        if "deal" in _card_text(card) and "damage" in _card_text(card):
            tags.append("damage")
        spec = spec_of(card)
        options = spec.options if spec else ()

        for targets, choice, slot in _play_variants(game, player_id, card):
            if play_refusal(game, player_id, card_id, targets, choice, slot) is not None:
                continue
            payload = {"action_type": "HS_PLAY_CARD", "card_id": card_id, "targets": targets}
            action_id = f"play:{card_id}" + "".join(f":{t}" for t in targets)
            label = f"Play {card.name}"
            if choice is not None:
                payload["choice"] = choice
                action_id += f":c{choice}"
                label += f": {options[choice].label}"
            if targets:
                label += _target_label(game, player_id, targets[0])
            if slot is not None:
                payload["slot"] = slot
                action_id += f":s{slot}"
                label += f" in slot {slot}"
            actions.append(
                {
                    "id": action_id,
                    "type": "HS_PLAY_CARD",
                    "payload": payload,
                    "label": label,
                    "tags": list(tags),
                    "score_hint": _play_score(card, state, player_id, cost),
                }
            )
    return actions


def _legal_attune_actions(game, player_id: str) -> list[dict]:
    state = game.state
    player = state.players.get(player_id)
    hand = state.zones.get(f"hand_{player_id}")
    if not player or not hand or not getattr(player, "manual_mana_growth", False):
        return []
    if int(getattr(player, "attunements_this_turn", 0) or 0) >= int(getattr(player, "attunements_per_turn", 1) or 1):
        return []

    actions = []
    for card_id in list(hand.objects):
        card = state.objects.get(card_id)
        if not card:
            continue
        actions.append(
            {
                "id": f"attune:{card_id}",
                "type": "HS_ATTUNE_CARD",
                "payload": {"action_type": "HS_ATTUNE_CARD", "card_id": card_id},
                "label": f"Attune {card.name}",
                "tags": ["resource"],
                "score_hint": max(20, effective_cost(card, player_id, state) * 4),
            }
        )
    return actions


def _legal_hero_power_actions(game, player_id: str) -> list[dict]:
    state = game.state
    player = state.players.get(player_id)
    hp_obj = state.objects.get(player.hero_power_id) if player and player.hero_power_id else None
    if hp_obj is None:
        return []

    tags = ["resource"] if "draw" in _card_text(hp_obj) else ["tempo"]
    if "armor" in _card_text(hp_obj) or "restore" in _card_text(hp_obj):
        tags.append("stabilize")
    if "damage" in _card_text(hp_obj):
        tags.append("damage")
    actions = []
    for target_id in legal_targets(state, player_id, hp_obj) or [None]:
        if hero_power_refusal(game, player_id, target_id) is not None:
            continue
        payload = {"action_type": "HS_HERO_POWER"}
        action_id, label = "hero_power", f"Use hero power: {hp_obj.name}"
        if target_id is not None:
            payload["target_id"] = target_id
            action_id += f":{target_id}"
            label += _target_label(game, player_id, target_id)
        actions.append(
            {
                "id": action_id,
                "type": "HS_HERO_POWER",
                "payload": payload,
                "label": label,
                "tags": list(tags),
                "score_hint": 16 if player.mana_crystals_available <= 3 else 10,
            }
        )
    return actions


def _legal_attack_actions(game, player_id: str) -> list[dict]:
    combat = getattr(game, "combat_manager", None)
    if not combat:
        return []
    state = game.state
    actions = []
    opponent_id = _opponent_id(state, player_id)
    opponent = state.players.get(opponent_id) if opponent_id else None
    opponent_effective_life = (opponent.life + opponent.armor) if opponent else 999

    for attacker_id in combat._get_legal_attackers(player_id):
        attacker = state.objects.get(attacker_id)
        if not attacker:
            continue
        for target_id in combat._get_legal_targets(player_id):
            target = state.objects.get(target_id)
            if not target or combat.attack_refusal(attacker_id, target_id) is not None:
                continue

            attacker_power = _attacker_power(state, attacker)
            tags = ["attack"]
            score = attacker_power * 3
            if CardType.HERO in target.characteristics.types:
                tags.append("pressure")
                score += 8
                if attacker_power >= opponent_effective_life:
                    tags.append("lethal")
                    score += 200
            else:
                tags.append("trade")
                target_health = max(0, (get_toughness(target, state) or 0) - target.state.damage)
                if attacker_power >= target_health:
                    tags.append("removal")
                    score += (get_power(target, state) or 0) * 4 + 12
            actions.append(
                {
                    "id": f"attack:{attacker_id}:{target_id}",
                    "type": "HS_ATTACK",
                    "payload": {
                        "action_type": "HS_ATTACK",
                        "attacker_id": attacker_id,
                        "target_id": target_id,
                    },
                    "label": f"Attack {target.name} with {attacker.name}",
                    "tags": tags,
                    "score_hint": score,
                }
            )
    return actions


def _play_score(card, state, player_id: str, cost: int) -> int:
    score = cost * 10
    if CardType.MINION in card.characteristics.types:
        score += (get_power(card, state) or 0) * 4
        score += (get_toughness(card, state) or 0) * 3
        if has_ability(card, "charge", state):
            score += 18
        if has_ability(card, "taunt", state):
            score += 12
    elif CardType.SPELL in card.characteristics.types:
        text = _card_text(card)
        if "deal" in text and "damage" in text:
            score += 20
        if "draw" in text:
            score += 12
        if "all enemy" in text or "all minions" in text:
            score += 12
    elif CardType.WEAPON in card.characteristics.types:
        score += (card.characteristics.power or 0) * (card.characteristics.toughness or 0) * 6
    return score


def _packet_action(action: dict) -> dict:
    out = {
        "id": action["id"],
        "type": action["type"],
        "label": action["label"],
        "tags": list(action.get("tags", [])),
    }
    payload = copy.deepcopy(action.get("payload", {}))
    if payload:
        out["payload"] = payload
    return out


def _assign_packet_ids(actions: list[dict]) -> list[dict]:
    """Expose packet-local IDs that reproduce across seeded fresh games."""
    out = []
    for index, action in enumerate(actions):
        copied = dict(action)
        copied["debug_id"] = action["id"]
        copied["id"] = f"a{index:03d}"
        out.append(copied)
    return out


def _player_private_view(game, player_id: str) -> dict:
    state = game.state
    player = state.players[player_id]
    return {
        **_base_player_view(game, player_id),
        "hand": [_private_hand_card_view(game, oid) for oid in state.zones.get(f"hand_{player_id}", []).objects],
        "library_count": len(state.zones.get(f"library_{player_id}").objects) if state.zones.get(f"library_{player_id}") else 0,
    }


def _opponent_public_view(game, player_id: str) -> dict:
    state = game.state
    return {
        **_base_player_view(game, player_id),
        "hand_count": len(state.zones.get(f"hand_{player_id}").objects) if state.zones.get(f"hand_{player_id}") else 0,
        "library_count": len(state.zones.get(f"library_{player_id}").objects) if state.zones.get(f"library_{player_id}") else 0,
    }


def _base_player_view(game, player_id: str) -> dict:
    state = game.state
    player = state.players[player_id]
    hero = state.objects.get(player.hero_id) if player.hero_id else None
    hero_power = state.objects.get(player.hero_power_id) if player.hero_power_id else None
    return {
        "seat": _seat_for_player(game, player_id),
        "life": player.life,
        "armor": player.armor,
        "mana": {
            "available": player.mana_crystals_available,
            "crystals": player.mana_crystals,
        },
        "hero": hero.name if hero else None,
        "hero_power": hero_power.name if hero_power else None,
        "hero_power_used": bool(player.hero_power_used),
        "weapon": {
            "attack": player.weapon_attack,
            "durability": player.weapon_durability,
        },
        "manual_mana_growth": bool(getattr(player, "manual_mana_growth", False)),
        "variant_resources": dict(getattr(player, "variant_resources", {}) or {}),
        "has_lost": bool(player.has_lost),
    }


def _private_hand_card_view(game, object_id: str) -> dict:
    obj = game.state.objects[object_id]
    return {
        "id": obj.id,
        "name": obj.name,
        "cost": effective_cost(obj, obj.controller, game.state),
        "types": sorted(t.name for t in obj.characteristics.types),
        "attack": obj.characteristics.power,
        "health": obj.characteristics.toughness,
        "text": obj.card_def.text if obj.card_def else "",
        "keywords": _keywords(obj, game.state),
    }


def _battlefield_view(game) -> list[dict]:
    state = game.state
    battlefield = state.zones.get("battlefield")
    if not battlefield:
        return []
    out = []
    for oid in battlefield.objects:
        obj = state.objects.get(oid)
        if not obj or CardType.MINION not in obj.characteristics.types:
            continue
        out.append(
            {
                "id": obj.id,
                "controller": _seat_for_player(game, obj.controller),
                "name": obj.name,
                "attack": get_power(obj, state),
                "health": max(0, (get_toughness(obj, state) or 0) - obj.state.damage),
                "damage": obj.state.damage,
                "keywords": _keywords(obj, state),
                "attacks_this_turn": obj.state.attacks_this_turn,
                "summoning_sickness": bool(obj.state.summoning_sickness),
                "frozen": bool(obj.state.frozen),
            }
        )
    return out


def _public_zone_card_names(game, zone_key: str) -> list[str]:
    zone = game.state.zones.get(zone_key)
    if not zone:
        return []
    return [game.state.objects[oid].name for oid in zone.objects if oid in game.state.objects]


def _keywords(obj, state) -> list[str]:
    kws = set(getattr(obj.characteristics, "keywords", set()) or set())
    for ability in getattr(obj.characteristics, "abilities", []) or []:
        if isinstance(ability, dict) and ability.get("keyword"):
            kws.add(str(ability["keyword"]).lower())
    for attr, keyword in (
        ("divine_shield", "divine_shield"),
        ("stealth", "stealth"),
        ("windfury", "windfury"),
        ("frozen", "frozen"),
    ):
        if getattr(obj.state, attr, False):
            kws.add(keyword)
    for keyword in ("taunt", "charge", "rush", "lifesteal"):
        if has_ability(obj, keyword, state):
            kws.add(keyword)
    return sorted(kws)


def _attacker_power(state, attacker) -> int:
    if CardType.HERO in attacker.characteristics.types:
        player = state.players.get(attacker.owner)
        return int(getattr(player, "weapon_attack", 0) or 0)
    return int(get_power(attacker, state) or 0)


def _card_text(card) -> str:
    return str(card.card_def.text if card.card_def else "").lower()


def _target_label(game, player_id: str, target_id: str) -> str:
    target = game.state.objects[target_id]
    mine = target.controller == player_id
    if CardType.HERO in target.characteristics.types:
        return " at your hero" if mine else " at the enemy hero"
    return f" at {'your' if mine else 'enemy'} {target.name}"


def _opponent_id(state, player_id: str) -> str | None:
    for pid in state.players:
        if pid != player_id:
            return pid
    return None


def _seat_for_player(game, player_id: str | None) -> str | None:
    if player_id is None:
        return None
    seat_map = getattr(game, "codex_seats", None)
    if seat_map and player_id in seat_map:
        return seat_map[player_id]
    players = list(game.state.players)
    if player_id in players:
        return "P1" if players.index(player_id) == 0 else "P2"
    return player_id


def _extract_action_id(action_id_or_payload: Any) -> str | None:
    if isinstance(action_id_or_payload, str):
        return action_id_or_payload
    if isinstance(action_id_or_payload, dict):
        value = action_id_or_payload.get("action_id") or action_id_or_payload.get("id")
        return str(value) if value else None
    return None


def _json_default(value):
    if isinstance(value, set):
        return sorted(value)
    if hasattr(value, "name"):
        return value.name
    return str(value)
