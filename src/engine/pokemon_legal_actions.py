"""The Pokemon rules API: what a seat may do now, why a move is refused, and the
one function that makes a move.

A move is an action dict in one payload form, the one ``legal_pokemon_actions``
lists: ``{"action_type": "PKM_ATTACK", "attack_index": 1, "targets": []}``,
``{"action_type": "PKM_EVOLVE", "card_id": ..., "target_id": ...}`` and so on.
An attack with a ``discard_cost`` and a retreat that costs Energy take
``discard_energy_ids``, the Energy the move discards, where the Energy attached
give a choice (two ways to pay that differ by name, ``discard_choices``).

- ``refusal_reason(game, player_id, action)`` is the legality rule: None when
  the move is legal, else a short reason a player can read. It changes nothing.
- ``legal_pokemon_actions(game, player_id)`` lists every move the rule accepts.
- ``offered_pokemon_actions(game, player_id)`` is what a board shows at the
  seat's own decision: the legal moves, and each move the board draws that the
  rule refuses now, with its reason (``disabled_reason``).
- ``apply_pokemon_action(game, player_id, action)`` refuses what the rule
  refuses and makes the rest. The server's human turn, the bot, the Codex
  referee and the puzzle loader all make their moves through it.

``visible_pokemon_packet`` is the hidden-information-safe view a Codex player
reads, and ``validate_pokemon_action`` checks an action id against the list.
"""

from __future__ import annotations

from typing import Any, Callable

from src.engine.pokemon_combat import PokemonCombatManager
from src.engine.pokemon_energy import PokemonEnergySystem
from src.engine.pokemon_status import can_attack, can_retreat
from src.engine.types import CardType, Event, GameObject, ZoneType


def _zone_objects(game, key: str) -> list[GameObject]:
    """The objects in a zone, which may hold ids or the objects themselves (the
    server reads both, ``modes.base.zone_entry``); an id with no object is skipped."""
    zone = game.state.zones.get(key)
    if not zone:
        return []
    found = (game.state.objects.get(entry) if isinstance(entry, str) else entry for entry in list(zone.objects))
    return [obj for obj in found if isinstance(obj, GameObject)]


def _card_types(obj: GameObject) -> set[CardType]:
    return set(obj.characteristics.types or set())


def _supertype(obj: GameObject) -> str:
    types = _card_types(obj)
    if CardType.POKEMON in types:
        return "Pokemon"
    if CardType.ENERGY in types:
        return "Energy"
    if CardType.SUPPORTER in types:
        return "Supporter"
    if CardType.STADIUM in types:
        return "Stadium"
    if CardType.ITEM in types:
        return "Item"
    if CardType.POKEMON_TOOL in types:
        return "Tool"
    if CardType.TRAINER in types:
        return "Trainer"
    return "Card"


def _attached_energy(game, obj: GameObject) -> list[dict[str, Any]]:
    attached = []
    for energy_id in list(getattr(obj.state, "attached_energy", []) or []):
        energy = game.state.objects.get(energy_id)
        if not energy:
            continue
        attached.append({
            "id": energy.id,
            "name": energy.name,
            "energy_type": getattr(energy.card_def, "energy_type", None),
        })
    return attached


def _attack_public(attack: dict[str, Any]) -> dict[str, Any]:
    return {
        "name": attack.get("name", "Attack"),
        "cost": list(attack.get("cost", [])),
        "damage": attack.get("damage", 0),
        "text": attack.get("text", ""),
    }


def _public_card(game, obj: GameObject) -> dict[str, Any]:
    card_def = obj.card_def
    data: dict[str, Any] = {
        "id": obj.id,
        "name": obj.name,
        "supertype": _supertype(obj),
        "zone": obj.zone.name,
    }
    if not card_def:
        return data

    if CardType.POKEMON in _card_types(obj):
        hp = getattr(card_def, "hp", 0) or 0
        damage_counters = int(getattr(obj.state, "damage_counters", 0) or 0)
        data.update({
            "hp": hp,
            "remaining_hp": max(0, hp - damage_counters * 10),
            "damage_counters": damage_counters,
            "pokemon_type": getattr(card_def, "pokemon_type", None),
            "evolution_stage": getattr(card_def, "evolution_stage", None),
            "evolves_from": getattr(card_def, "evolves_from", None),
            "retreat_cost": getattr(card_def, "retreat_cost", 0) or 0,
            "prize_count": getattr(card_def, "prize_count", 1) or 1,
            "is_ex": bool(getattr(card_def, "is_ex", False)),
            "status_conditions": sorted(getattr(obj.state, "status_conditions", set()) or []),
            "attached_energy": _attached_energy(game, obj),
            "attacks": [_attack_public(attack) for attack in getattr(card_def, "attacks", [])],
        })
        ability = getattr(card_def, "ability", None)
        if ability:
            data["ability"] = {
                "name": ability.get("name", "Ability"),
                "text": ability.get("text", ""),
            }
    elif CardType.ENERGY in _card_types(obj):
        data["energy_type"] = getattr(card_def, "energy_type", None)
    else:
        data["text"] = getattr(card_def, "text", "")
    return data


def _private_hand_card(game, obj: GameObject) -> dict[str, Any]:
    return _public_card(game, obj)


def _own_pokemon(game, player_id: str) -> list[GameObject]:
    out: list[GameObject] = []
    for key in (f"active_spot_{player_id}", f"bench_{player_id}"):
        out.extend(_zone_objects(game, key))
    return [
        obj for obj in out
        if CardType.POKEMON in _card_types(obj)
    ]


def _active_pokemon(game, player_id: str) -> GameObject | None:
    active = _zone_objects(game, f"active_spot_{player_id}")
    return active[0] if active else None


def _bench_pokemon(game, player_id: str) -> list[GameObject]:
    return [
        obj for obj in _zone_objects(game, f"bench_{player_id}")
        if CardType.POKEMON in _card_types(obj)
    ]


def _opponent_id(game, player_id: str) -> str | None:
    return next((pid for pid in game.state.players if pid != player_id), None)


def _action(
    action_id: str,
    action_type: str,
    payload: dict[str, Any],
    label: str,
    tags: list[str] | None = None,
) -> dict[str, Any]:
    return {
        "id": action_id,
        "type": action_type,
        "payload": {"action_type": action_type, **payload},
        "label": label,
        "tags": tags or [],
    }


# ---------------------------------------------------------------------------
# The legality rule
# ---------------------------------------------------------------------------


def _hand_card(game, player_id: str, card_id: Any) -> GameObject | None:
    """The card ``card_id`` when it is in ``player_id``'s own hand."""
    hand = game.state.zones.get(f"hand_{player_id}")
    if not card_id or hand is None or card_id not in hand.objects:
        return None
    obj = game.state.objects.get(card_id)
    return obj if obj is not None and obj.zone == ZoneType.HAND else None


def _own_in_play(game, player_id: str, pokemon_id: Any) -> GameObject | None:
    """The Pokemon ``pokemon_id`` when it is ``player_id``'s, in the Active Spot or on the Bench."""
    if not pokemon_id:
        return None
    for key in (f"active_spot_{player_id}", f"bench_{player_id}"):
        zone = game.state.zones.get(key)
        if zone is not None and pokemon_id in zone.objects:
            obj = game.state.objects.get(pokemon_id)
            if obj is not None and CardType.POKEMON in _card_types(obj) and obj.controller == player_id:
                return obj
    return None


def _trainer_action(obj: GameObject) -> str | None:
    """The action that plays this Trainer: Items and Tools share PKM_PLAY_ITEM."""
    types = _card_types(obj)
    if CardType.ITEM in types or CardType.POKEMON_TOOL in types:
        return "PKM_PLAY_ITEM"
    if CardType.SUPPORTER in types:
        return "PKM_PLAY_SUPPORTER"
    if CardType.STADIUM in types:
        return "PKM_PLAY_STADIUM"
    return None


def _status_reason(pokemon: GameObject, message: str) -> str:
    """``can_attack``/``can_retreat`` say "Pokemon is Asleep"; name the Pokemon."""
    return f"{pokemon.name} {message.removeprefix('Pokemon ')}."


_TRAINER_WORD = {
    "PKM_PLAY_ITEM": "an Item",
    "PKM_PLAY_SUPPORTER": "a Supporter",
    "PKM_PLAY_STADIUM": "a Stadium",
}


DISCARD_FIELD = "discard_energy_ids"


def _discard_refusal(game, pokemon: GameObject, cost: list[dict], action: dict) -> str | None:
    """The Energy a move discards. Where the attached Energy give a choice, the
    move names it; named Energy are attached to ``pokemon``, each named once,
    exactly as many as ``cost`` takes, and they pay it."""
    named = action.get(DISCARD_FIELD) or []
    needed = sum(req.get("count", 0) for req in cost)
    energy = PokemonEnergySystem(game.state)
    if not named:
        return "Choose the Energy to discard." if len(energy.discard_choices(pokemon.id, cost)) > 1 else None
    if needed == 0:
        return "That move discards no Energy."
    attached = list(getattr(pokemon.state, "attached_energy", []) or [])
    if not isinstance(named, (list, tuple)) or any(eid not in attached for eid in named):
        return f"Choose Energy attached to {pokemon.name}."
    if len(set(named)) != len(named):
        return "Choose each Energy once."
    if len(named) != needed:
        return f"Choose {needed} Energy to discard."
    paid: dict[str, int] = {}
    for eid in named:
        etype = energy._get_energy_type(game.state.objects[eid])
        paid[etype] = paid.get(etype, 0) + 1
    if any(paid.get(req["type"], 0) < req.get("count", 0) for req in cost if req.get("type", "C") != "C"):
        return "That Energy can't pay the cost."
    return None


def _retreat_cost(pokemon: GameObject) -> list[dict]:
    count = (pokemon.card_def.retreat_cost or 0) if pokemon.card_def else 0
    return [{"type": "C", "count": count}] if count else []


def _attack_refusal(game, player_id: str, action: dict) -> str | None:
    if game.turn_manager.pkm_turn_state.is_first_players_first_turn(player_id):
        return "The player going first can't attack on turn 1."
    active = _active_pokemon(game, player_id)
    if active is None or not active.card_def:
        return "You have no Active Pokémon."
    ok, message = can_attack(active.id, game.state)
    if not ok:
        return _status_reason(active, message)
    index = action.get("attack_index")
    attacks = active.card_def.attacks or []
    if not isinstance(index, int) or isinstance(index, bool) or not 0 <= index < len(attacks):
        return f"{active.name} has no such attack."
    attack = attacks[index]
    if not PokemonEnergySystem(game.state).can_pay_cost(active.id, attack.get("cost", [])):
        return f"{active.name} needs more Energy for {attack.get('name', 'that attack')}."
    return _discard_refusal(game, active, attack.get("discard_cost") or [], action)


def _retreat_refusal(game, player_id: str, action: dict) -> str | None:
    if game.state.players[player_id].retreated_this_turn:
        return "You already retreated this turn."
    active = _active_pokemon(game, player_id)
    if active is None or not active.card_def:
        return "You have no Active Pokémon."
    ok, message = can_retreat(active.id, game.state)
    if not ok:
        return _status_reason(active, message)
    bench = game.state.zones.get(f"bench_{player_id}")
    target = action.get("bench_pokemon_id")
    if bench is None or not target or target not in bench.objects or target not in game.state.objects:
        return "Choose one of your Benched Pokémon."
    cost = active.card_def.retreat_cost or 0
    if cost and not PokemonEnergySystem(game.state).can_pay_cost(active.id, [{"type": "C", "count": cost}]):
        return f"{active.name} needs {cost} Energy to retreat."
    return _discard_refusal(game, active, _retreat_cost(active), action)


def _ability_refusal(game, player_id: str, action: dict) -> str | None:
    pokemon = _own_in_play(game, player_id, action.get("pokemon_id"))
    if pokemon is None:
        return "Choose one of your Pokémon in play."
    ability = pokemon.card_def.ability if pokemon.card_def else None
    if not ability:
        return f"{pokemon.name} has no Ability."
    name = ability.get("name", "Ability")
    if not ability.get("effect_fn"):
        return f"{pokemon.name}'s {name} can't be used."
    if ability.get("once_per_turn", True) and getattr(pokemon.state, "ability_used_this_turn", False):
        return f"{pokemon.name} already used {name} this turn."
    condition = ability.get("condition")
    return condition(pokemon, game.state) if condition else None


def _stadium_in_use(game):
    """The Stadium in play when it has a use (an ``ability`` with ``ability_type: "Stadium"``), else None."""
    for stadium in _zone_objects(game, "stadium_zone"):
        ability = stadium.card_def.ability if stadium.card_def else None
        if ability and ability.get("ability_type") == "Stadium" and ability.get("effect_fn"):
            return stadium
    return None


def _stadium_refusal(game, player_id: str, action: dict) -> str | None:
    stadium = _stadium_in_use(game)
    if stadium is None:
        return "No Stadium in play can be used."
    if getattr(game.state.players[player_id], "stadium_used_this_turn", False):
        return f"You already used {stadium.name} this turn."
    condition = stadium.card_def.ability.get("condition")
    return condition(game.state, player_id) if condition else None


def _evolve_refusal(game, player_id: str, action: dict) -> str | None:
    card = _hand_card(game, player_id, action.get("card_id"))
    if card is None or CardType.POKEMON not in _card_types(card) or not card.card_def:
        return "Choose an evolution card from your hand."
    if not card.card_def.evolves_from:
        return f"{card.name} doesn't evolve from another Pokémon."
    target = _own_in_play(game, player_id, action.get("target_id"))
    if target is None:
        return "Choose one of your Pokémon in play."
    ok, message = game.turn_manager.can_evolve(target.id, card.id)
    return None if ok else message


def _basic_refusal(game, player_id: str, action: dict) -> str | None:
    card = _hand_card(game, player_id, action.get("card_id"))
    if (
        card is None
        or CardType.POKEMON not in _card_types(card)
        or not card.card_def
        or card.card_def.evolution_stage != "Basic"
    ):
        return "Choose a Basic Pokémon from your hand."
    if len(_zone_objects(game, f"bench_{player_id}")) >= 5:
        return "Your Bench is full."
    return None


def _energy_refusal(game, player_id: str, action: dict) -> str | None:
    if game.state.players[player_id].energy_attached_this_turn:
        return "You already attached Energy this turn."
    energy = _hand_card(game, player_id, action.get("energy_id"))
    if energy is None or CardType.ENERGY not in _card_types(energy):
        return "Choose an Energy card from your hand."
    if _own_in_play(game, player_id, action.get("target_id")) is None:
        return "Choose one of your Pokémon in play."
    return None


def _trainer_refusal(game, player_id: str, action: dict) -> str | None:
    kind = action["action_type"]
    card = _hand_card(game, player_id, action.get("card_id"))
    if card is None:
        return "Choose a card from your hand."
    if _trainer_action(card) != kind:
        return f"{card.name} is not {_TRAINER_WORD[kind]}."
    player = game.state.players[player_id]
    if CardType.POKEMON_TOOL in _card_types(card) and all(
        getattr(p.state, "attached_tool", None) for p in _own_pokemon(game, player_id)
    ):
        return "None of your Pokémon can hold a Tool."
    if kind == "PKM_PLAY_SUPPORTER":
        if game.turn_manager.pkm_turn_state.is_first_players_first_turn(player_id):
            return "The player going first can't play a Supporter on turn 1."
        if player.supporter_played_this_turn:
            return "You already played a Supporter this turn."
    if kind == "PKM_PLAY_STADIUM" and player.stadium_played_this_turn:
        return "You already played a Stadium this turn."
    condition = getattr(card.card_def, "play_condition", None) if card.card_def else None
    return condition(game.state, player_id) if condition else None


_REFUSALS: dict[str, Callable[[Any, str, dict], str | None]] = {
    "PKM_ATTACK": _attack_refusal,
    "PKM_RETREAT": _retreat_refusal,
    "PKM_USE_ABILITY": _ability_refusal,
    "PKM_USE_STADIUM": _stadium_refusal,
    "PKM_EVOLVE": _evolve_refusal,
    "PKM_PLAY_BASIC": _basic_refusal,
    "PKM_ATTACH_ENERGY": _energy_refusal,
    "PKM_PLAY_ITEM": _trainer_refusal,
    "PKM_PLAY_SUPPORTER": _trainer_refusal,
    "PKM_PLAY_STADIUM": _trainer_refusal,
    "PKM_END_TURN": lambda game, player_id, action: None,
}


def refusal_reason(game, player_id: str, action: dict) -> str | None:
    """Why ``player_id`` may not make ``action`` now, or None when the move is legal.

    Reads the state and changes nothing. Whose turn it is is the caller's
    question: the server refuses an off-turn move and the turn manager asks
    only the player whose turn it is.
    """
    check = _REFUSALS.get(action.get("action_type"))
    if check is None:
        return "That is not a move in this game."
    if player_id not in game.state.players:
        return "You are not playing this game."
    return check(game, player_id, action)


# ---------------------------------------------------------------------------
# The legal list
# ---------------------------------------------------------------------------


def _target_label(base: str, target: GameObject, own_pokemon: list[GameObject],
                  active_id: str | None, bench: list[GameObject]) -> str:
    """Suffix the target with (Active), (Bench) or (Bench N) only when its name
    is shared by more than one of the seat's Pokemon in play."""
    if sum(1 for p in own_pokemon if p.name == target.name) <= 1:
        return base
    if target.id == active_id:
        return base + " (Active)"
    same_name_bench = [b.id for b in bench if b.name == target.name]
    if len(same_name_bench) > 1:
        return base + f" (Bench {same_name_bench.index(target.id) + 1})"
    return base + " (Bench)"


def _energy_names(game, energy_ids: list[str]) -> str:
    """The named Energy in a sentence, a repeated name counted: "Fire Energy", "2 Water Energy"."""
    counts: dict[str, int] = {}
    for eid in energy_ids:
        name = game.state.objects[eid].name
        counts[name] = counts.get(name, 0) + 1
    parts = [name if n == 1 else f"{n} {name}" for name, n in counts.items()]
    return parts[0] if len(parts) == 1 else f"{', '.join(parts[:-1])} and {parts[-1]}"


def with_a_discard_named(game, player_id: str, action: dict[str, Any]) -> dict[str, Any]:
    """``action`` with its first way to pay (``discard_choices``' order) named where a ``PKM_RETREAT``'s or a
    ``PKM_ATTACK``'s attached Energy give a choice, for a caller that does not choose (the legacy bot); else
    ``action`` as it is."""
    if action.get(DISCARD_FIELD):
        return action
    active = _active_pokemon(game, player_id)
    if active is None or not active.card_def:
        return action
    if action.get("action_type") == "PKM_RETREAT":
        cost = _retreat_cost(active)
    elif action.get("action_type") == "PKM_ATTACK":
        attacks = active.card_def.attacks or []
        index = action.get("attack_index")
        if not isinstance(index, int) or isinstance(index, bool) or not 0 <= index < len(attacks):
            return action
        cost = attacks[index].get("discard_cost") or []
    else:
        return action
    choices = PokemonEnergySystem(game.state).discard_choices(active.id, cost) if cost else []
    return {**action, DISCARD_FIELD: choices[0]} if len(choices) > 1 else action


def _with_discards(game, pokemon: GameObject, cost: list[dict], payload: dict[str, Any],
                   label: str) -> list[tuple[dict[str, Any], str]]:
    """``payload`` once with no Energy named where the attached Energy give no
    choice; else once per way to pay, naming its Energy in the payload and the label."""
    choices = PokemonEnergySystem(game.state).discard_choices(pokemon.id, cost) if cost else []
    if len(choices) < 2:
        return [(payload, label)]
    return [({**payload, DISCARD_FIELD: ids}, f"{label}; discard {_energy_names(game, ids)}") for ids in choices]


def legal_pokemon_actions(game, player_id: str) -> list[dict[str, Any]]:
    """Every move ``refusal_reason`` accepts for ``player_id`` now, End turn last.

    Ids number the listed moves in order (``a000``, ``a001``, ...). An attack
    or a retreat whose Energy give a choice is listed once per way to pay.
    """
    actions: list[dict[str, Any]] = []

    def offer(action_type: str, payload: dict[str, Any], label: str, tags: list[str]) -> None:
        if refusal_reason(game, player_id, {"action_type": action_type, **payload}) is None:
            actions.append(_action(f"a{len(actions):03d}", action_type, payload, label, tags))

    if game.state.players.get(player_id):
        hand = sorted(_zone_objects(game, f"hand_{player_id}"), key=lambda o: (o.name, o.id))
        bench = _bench_pokemon(game, player_id)
        own_pokemon = sorted(_own_pokemon(game, player_id), key=lambda o: (o.name, o.id))
        active = _active_pokemon(game, player_id)
        active_id = active.id if active else None
        pokemon_cards = [o for o in hand if CardType.POKEMON in _card_types(o) and o.card_def]

        for obj in pokemon_cards:
            if obj.card_def.evolution_stage == "Basic":
                offer("PKM_PLAY_BASIC", {"card_id": obj.id}, f"Bench {obj.name}", ["resource", "setup"])

        for evolution in pokemon_cards:
            if not evolution.card_def.evolves_from:
                continue
            for target in own_pokemon:
                label = _target_label(f"Evolve {target.name} into {evolution.name}", target,
                                      own_pokemon, active_id, bench)
                offer("PKM_EVOLVE", {"card_id": evolution.id, "target_id": target.id}, label, ["tempo", "value"])

        for energy in hand:
            if CardType.ENERGY not in _card_types(energy):
                continue
            for target in own_pokemon:
                label = _target_label(f"Attach {energy.name} to {target.name}", target,
                                      own_pokemon, active_id, bench)
                offer("PKM_ATTACH_ENERGY", {"energy_id": energy.id, "target_id": target.id},
                      label, ["resource", "tempo"])

        for obj in hand:
            kind = _trainer_action(obj)
            if kind == "PKM_PLAY_ITEM" and CardType.ITEM not in _card_types(obj):
                offer(kind, {"card_id": obj.id}, f"Attach Tool {obj.name}", ["tempo", "tool"])
            elif kind == "PKM_PLAY_ITEM":
                offer(kind, {"card_id": obj.id}, f"Play Item {obj.name}", ["tempo"])
            elif kind == "PKM_PLAY_SUPPORTER":
                offer(kind, {"card_id": obj.id}, f"Play Supporter {obj.name}", ["value"])
            elif kind == "PKM_PLAY_STADIUM":
                offer(kind, {"card_id": obj.id}, f"Play Stadium {obj.name}", ["resource"])

        if active:
            for target in bench:
                for payload, label in _with_discards(game, active, _retreat_cost(active),
                                                     {"bench_pokemon_id": target.id},
                                                     f"Retreat {active.name}; promote {target.name}"):
                    offer("PKM_RETREAT", payload, label, ["stabilize", "tempo"])

        for pokemon in own_pokemon:
            ability = pokemon.card_def.ability if pokemon.card_def else None
            if ability:
                offer("PKM_USE_ABILITY", {"pokemon_id": pokemon.id},
                      f"Use {pokemon.name}'s {ability.get('name', 'Ability')}", ["value"])

        stadium = _stadium_in_use(game)
        if stadium is not None:
            offer("PKM_USE_STADIUM", {}, f"Use {stadium.name}", ["resource"])

        if active and active.card_def:
            combat = PokemonCombatManager(game.state)
            opponent = _opponent_id(game, player_id)
            opp_active = _active_pokemon(game, opponent) if opponent else None
            for index, attack in enumerate(active.card_def.attacks or []):
                tags = ["attack"]
                if opp_active:
                    final_damage = combat.calculate_damage(active.id, opp_active.id, attack.get("damage", 0), attack=attack)
                    remaining = max(0, (opp_active.card_def.hp or 0) - opp_active.state.damage_counters * 10)
                    if final_damage >= remaining > 0:
                        tags.append("lethal")
                for payload, label in _with_discards(
                        game, active, attack.get("discard_cost") or [], {"attack_index": index, "targets": []},
                        f"Attack with {active.name}: {attack.get('name', 'Attack')} for {attack.get('damage', 0)}"):
                    offer("PKM_ATTACK", payload, label, tags)

    offer("PKM_END_TURN", {}, "End turn", ["pass"])
    return actions


def offered_pokemon_actions(game, player_id: str) -> list[dict[str, Any]]:
    """What a board shows ``player_id`` at their own decision, in order, End turn last.

    Every move ``legal_pokemon_actions`` lists, with ``disabled_reason`` None,
    and each move the board draws that ``refusal_reason`` refuses now, with its
    reason: an attack of the Active, a retreat to each Benched Pokémon, a hand
    card's play, the Ability of each Pokémon that has one, the Stadium's use.
    An evolution or an Energy lists only its legal targets, or, when it has
    none, one refused move with the reason. Each attack carries ``damage``,
    what it does to the opposing Active after Weakness and Resistance (its
    printed damage when there is none); a move naming the Energy it discards
    carries ``discard``, each Energy's id, name and type. Ids number the offers
    in order (``a000``, ...). The order is the cards' names, then their zone
    order, never their ids.
    """
    offers: list[dict[str, Any]] = []
    if not game.state.players.get(player_id):
        return offers
    energy = PokemonEnergySystem(game.state)

    def reason(kind: str, payload: dict[str, Any]) -> str | None:
        return refusal_reason(game, player_id, {"action_type": kind, **payload})

    def add(kind: str, payload: dict[str, Any], label: str, refused: str | None, **extra: Any) -> None:
        entry = _action(f"a{len(offers):03d}", kind, payload, label)
        entry.pop("tags")
        entry["disabled_reason"] = refused
        if payload.get(DISCARD_FIELD):
            entry["discard"] = [
                {"id": eid, "name": game.state.objects[eid].name,
                 "type": energy._get_energy_type(game.state.objects[eid])}
                for eid in payload[DISCARD_FIELD]
            ]
        entry.update(extra)
        offers.append(entry)

    def one(kind: str, payload: dict[str, Any], label: str, **extra: Any) -> None:
        add(kind, payload, label, reason(kind, payload), **extra)

    def paid(kind: str, pokemon: GameObject, cost: list[dict], payload: dict[str, Any], label: str,
             **extra: Any) -> None:
        """The move once per way to pay where the Energy give a choice; refused, once with its reason."""
        ways = [(p, text) for p, text in _with_discards(game, pokemon, cost, payload, label) if reason(kind, p) is None]
        if not ways:
            add(kind, payload, label, reason(kind, payload), **extra)
        for p, text in ways:
            add(kind, p, text, None, **extra)

    def targeted(kind: str, payloads: list[tuple[dict[str, Any], str]], fallback: dict[str, Any], label: str) -> None:
        """The legal targets; with none, one refused move with the reason."""
        legal = [(p, text) for p, text in payloads if reason(kind, p) is None]
        if not legal:
            add(kind, fallback, label, reason(kind, fallback))
        for p, text in legal:
            add(kind, p, text, None)

    # By name, then in zone order: an object's id is random per game, so it orders nothing a client sees.
    hand = sorted(_zone_objects(game, f"hand_{player_id}"), key=lambda o: o.name)
    bench = _bench_pokemon(game, player_id)
    own_pokemon = sorted(_own_pokemon(game, player_id), key=lambda o: o.name)
    active = _active_pokemon(game, player_id)
    active_id = active.id if active else None
    first_own = active or (own_pokemon[0] if own_pokemon else None)

    for card in hand:
        types = _card_types(card)
        if CardType.POKEMON in types and card.card_def:
            if card.card_def.evolution_stage == "Basic":
                one("PKM_PLAY_BASIC", {"card_id": card.id}, f"Bench {card.name}")
                continue
            if not card.card_def.evolves_from:
                continue
            base = next((p for p in own_pokemon if p.name == card.card_def.evolves_from), first_own)
            targeted("PKM_EVOLVE",
                     [({"card_id": card.id, "target_id": t.id},
                       _target_label(f"Evolve {t.name} into {card.name}", t, own_pokemon, active_id, bench))
                      for t in own_pokemon],
                     {"card_id": card.id, "target_id": base.id if base else None}, f"Evolve into {card.name}")
        elif CardType.ENERGY in types:
            targeted("PKM_ATTACH_ENERGY",
                     [({"energy_id": card.id, "target_id": t.id},
                       _target_label(f"Attach {card.name} to {t.name}", t, own_pokemon, active_id, bench))
                      for t in own_pokemon],
                     {"energy_id": card.id, "target_id": first_own.id if first_own else None}, f"Attach {card.name}")
        else:
            kind = _trainer_action(card)
            if kind is not None:
                one(kind, {"card_id": card.id}, f"Play {card.name}")

    if active:
        for target in bench:
            paid("PKM_RETREAT", active, _retreat_cost(active), {"bench_pokemon_id": target.id},
                 f"Retreat {active.name}; promote {target.name}")

    for pokemon in own_pokemon:
        ability = pokemon.card_def.ability if pokemon.card_def else None
        if ability:
            one("PKM_USE_ABILITY", {"pokemon_id": pokemon.id},
                f"Use {pokemon.name}'s {ability.get('name', 'Ability')}")

    stadium = _stadium_in_use(game)
    if stadium is not None:
        one("PKM_USE_STADIUM", {}, f"Use {stadium.name}")

    if active and active.card_def:
        combat = PokemonCombatManager(game.state)
        opponent = _opponent_id(game, player_id)
        opp_active = _active_pokemon(game, opponent) if opponent else None
        for index, attack in enumerate(active.card_def.attacks or []):
            printed = attack.get("damage", 0)
            damage = combat.calculate_damage(active.id, opp_active.id, printed, attack=attack) if opp_active else printed
            paid("PKM_ATTACK", active, attack.get("discard_cost") or [], {"attack_index": index, "targets": []},
                 f"Attack with {active.name}: {attack.get('name', 'Attack')} for {damage}", damage=damage)

    add("PKM_END_TURN", {}, "End turn", None)
    return offers


# ---------------------------------------------------------------------------
# Making a move
# ---------------------------------------------------------------------------

_TRAINER_KIND = {"PKM_PLAY_ITEM": "item", "PKM_PLAY_SUPPORTER": "supporter", "PKM_PLAY_STADIUM": "stadium"}


def apply_pokemon_action(game, player_id: str, action: dict) -> tuple[bool, str, list[Event]]:
    """Make ``action`` for ``player_id``: ``(ok, reason, events)``.

    A move ``refusal_reason`` refuses is answered ``(False, reason, [])`` and
    changes nothing. ``PKM_END_TURN`` is accepted with no event: ending the
    turn is the caller's, as is ending it after an accepted attack. Every
    other accepted move is followed by the knockout check.
    """
    reason = refusal_reason(game, player_id, action)
    if reason is not None:
        return False, reason, []
    kind = action["action_type"]
    if kind == "PKM_END_TURN":
        return True, "", []
    turns = game.turn_manager
    if kind == "PKM_ATTACK":
        attacker = _active_pokemon(game, player_id)
        events = game.combat_manager.declare_attack(attacker.id, action["attack_index"], action.get("targets") or [],
                                                    action.get(DISCARD_FIELD) or None)
    elif kind in _TRAINER_KIND:
        events = turns._play_trainer(player_id, action["card_id"], _TRAINER_KIND[kind])
    elif kind == "PKM_PLAY_BASIC":
        events = turns._play_basic(player_id, action["card_id"])
    elif kind == "PKM_EVOLVE":
        events = turns.evolve_pokemon(action["target_id"], action["card_id"])
    elif kind == "PKM_ATTACH_ENERGY":
        events = turns._attach_energy(player_id, action["energy_id"], action["target_id"])
    elif kind == "PKM_RETREAT":
        events = turns._retreat(player_id, action["bench_pokemon_id"], action.get(DISCARD_FIELD) or None)
    elif kind == "PKM_USE_STADIUM":
        events = turns._use_stadium(player_id)
    else:  # PKM_USE_ABILITY: refusal_reason refuses every other type
        events = turns._use_ability(player_id, action["pokemon_id"])
    if not events:
        # The rule accepted a move its executor did not make.
        return False, "The game did not take the move", []
    return True, "", [*events, *turns._check_pokemon_knockouts()]


def _public_player_state(game, player_id: str | None) -> dict[str, Any]:
    if not player_id:
        return {}
    player = game.state.players.get(player_id)
    return {
        "player_id": player_id,
        "prizes_remaining": getattr(player, "prizes_remaining", 6) if player else 6,
        "hand_count": len(_zone_objects(game, f"hand_{player_id}")),
        "library_count": len(_zone_objects(game, f"library_{player_id}")),
        "discard_count": len(_zone_objects(game, f"graveyard_{player_id}")),
        "prize_count": len(_zone_objects(game, f"prize_cards_{player_id}")),
        "active": [
            _public_card(game, obj)
            for obj in _zone_objects(game, f"active_spot_{player_id}")
        ],
        "bench": [
            _public_card(game, obj)
            for obj in sorted(_bench_pokemon(game, player_id), key=lambda o: (o.name, o.id))
        ],
    }


def visible_pokemon_packet(
    game,
    player_id: str,
    legal_actions: list[dict[str, Any]],
    *,
    match_id: str = "pokemon-codex",
    seed: int | None = None,
) -> dict[str, Any]:
    """Return a hidden-information-safe packet for one Pokemon player."""
    opponents = [pid for pid in game.state.players if pid != player_id]
    opponent_id = opponents[0] if opponents else None
    turn_state = getattr(game.turn_manager, "pkm_turn_state", None)
    return {
        "match_id": match_id,
        "seed": seed,
        "turn": int(game.state.turn_number),
        "active_player": game.state.active_player,
        "seat": player_id,
        "phase": getattr(getattr(turn_state, "phase", None), "name", "MAIN"),
        "objective": "Take all prize cards, deck the opponent, or leave the opponent with no Pokemon in play.",
        "loss_conditions": {
            "prizes": "Lose when the opponent takes their final prize card.",
            "deck_out": "Lose when you must draw from an empty deck.",
            "no_pokemon": "Lose when you have no Active or Benched Pokemon in play.",
        },
        "rules_reminders": [
            "You may attach only one Energy per turn.",
            "You may play only one Supporter per turn.",
            "The player going first cannot attack or play a Supporter on their first turn.",
            "Attacking ends the turn.",
        ],
        "you": {
            **_public_player_state(game, player_id),
            "hand": [
                _private_hand_card(game, obj)
                for obj in sorted(_zone_objects(game, f"hand_{player_id}"), key=lambda o: (o.name, o.id))
            ],
        },
        "opponent": _public_player_state(game, opponent_id),
        "legal_actions": [
            {
                "id": action["id"],
                "label": action["label"],
                "type": action["type"],
                "tags": list(action.get("tags", [])),
            }
            for action in legal_actions
        ],
    }


def validate_pokemon_action(game, player_id: str, action_id_or_payload: str | dict[str, Any]) -> dict[str, Any]:
    """Validate an action id or exact payload against the current legal list."""
    legal = legal_pokemon_actions(game, player_id)
    if isinstance(action_id_or_payload, str):
        for action in legal:
            if action["id"] == action_id_or_payload:
                return {"ok": True, "action": action, "error": None}
        return {"ok": False, "action": None, "error": f"Unknown action id: {action_id_or_payload}"}

    action_id = action_id_or_payload.get("id") or action_id_or_payload.get("action_id")
    if action_id:
        return validate_pokemon_action(game, player_id, str(action_id))
    payload = action_id_or_payload.get("payload", action_id_or_payload)
    for action in legal:
        if action["payload"] == payload:
            return {"ok": True, "action": action, "error": None}
    return {"ok": False, "action": None, "error": "Payload is not legal in the current state"}
