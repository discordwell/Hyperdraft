"""
Hearthstone Combat Manager

Direct attack system for Hearthstone mode:
- Attackers choose target (minion or hero) directly
- No blocking phase - targets are chosen by attacker
- Taunt mechanic forces targeting specific minions
- Both attacker and target deal damage simultaneously
- Windfury allows attacking twice per turn
"""

from typing import Optional, TYPE_CHECKING

from .types import (
    GameState, GameObject, Event, EventType, EventStatus, CardType, ZoneType
)
from .queries import get_power, has_ability

if TYPE_CHECKING:
    from .turn import TurnManager
    from .priority import PrioritySystem
    from .pipeline import EventPipeline


class HearthstoneCombatManager:
    """
    Hearthstone-style combat system.

    Key differences from MTG:
    - No "combat phase" - attacks can happen during main phase
    - Attacker chooses target (minion or hero)
    - No blocking - damage is simultaneous
    - Taunt forces targeting specific minions
    - Windfury allows 2 attacks per turn
    - Heroes can attack with weapons
    """

    def __init__(self, state: GameState):
        self.state = state

        # Other systems (set by Game class)
        self.turn_manager: Optional['TurnManager'] = None
        self.priority_system: Optional['PrioritySystem'] = None
        self.pipeline: Optional['EventPipeline'] = None

    def reset_combat(self, player_id: str = None) -> None:
        """Reset combat state for a new turn.

        Args:
            player_id: If provided, only reset for this player's creatures.
                       If None, reset all (backwards-compatible for MTG).
        """
        battlefield = self.state.zones.get('battlefield')
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if obj and (CardType.MINION in obj.characteristics.types or
                           CardType.HERO in obj.characteristics.types):
                    if player_id and obj.controller != player_id:
                        continue
                    obj.state.attacks_this_turn = 0
                    obj.state.attacking = False

    async def declare_attack(self, attacker_id: str, target_id: str) -> list[Event]:
        """Attack ``target_id`` with ``attacker_id``; the events, or [] when refused."""
        return self.attack(attacker_id, target_id)[2]

    def attack_refusal(self, attacker_id: str, target_id: str) -> Optional[str]:
        """Why ``attacker_id`` cannot attack ``target_id`` now; None when it can."""
        attacker = self.state.objects.get(attacker_id)
        if not attacker or attacker.zone != ZoneType.BATTLEFIELD:
            return "That attacker is not in play"
        reason = self._attacker_refusal(attacker, attacker.controller)
        if reason:
            return reason

        target = self.state.objects.get(target_id)
        if (not target or target.zone != ZoneType.BATTLEFIELD
                or target.controller == attacker.controller
                or not target.characteristics.types & {CardType.MINION, CardType.HERO}):
            return "Attack an enemy minion or hero"
        if target.state.stealth:
            return "Stealthed minions cannot be attacked"

        # Rush: a minion with Rush and summoning sickness attacks only minions.
        if (CardType.MINION in attacker.characteristics.types and
            attacker.state.summoning_sickness and
            has_ability(attacker, 'rush', self.state) and
            not has_ability(attacker, 'charge', self.state) and
            CardType.HERO in target.characteristics.types):
            return "Rush attacks only minions this turn"

        if not self._check_taunt_requirement(attacker.controller, target_id):
            return "Attack a Taunt minion first"
        return None

    def attack(self, attacker_id: str, target_id: str) -> tuple[bool, str, list[Event]]:
        """
        Declare and resolve a single attack: ``(ok, reason, events)``.

        A refused attack changes nothing. An accepted one counts as the
        attacker's attack even when a Secret cancels or redirects it.
        """
        reason = self.attack_refusal(attacker_id, target_id)
        if reason:
            return False, reason, []

        events = []
        attacker = self.state.objects[attacker_id]

        # Track attack
        attacker.state.attacks_this_turn += 1
        attacker.state.attacking = True

        # Emit attack declared event
        attack_event = Event(
            type=EventType.ATTACK_DECLARED,
            payload={
                'attacker_id': attacker_id,
                'target_id': target_id,
                'attacking_player': attacker.controller,
            },
            source=attacker_id
        )
        processed_attack_events = [attack_event]
        if self.pipeline:
            processed_attack_events = self.pipeline.emit(attack_event)
        events.extend(processed_attack_events)

        # If a PREVENT interceptor canceled the declaration, do not resolve combat.
        resolved_attack_event = None
        for ev in processed_attack_events:
            if ev.type == EventType.ATTACK_DECLARED:
                resolved_attack_event = ev
                break
        if resolved_attack_event and resolved_attack_event.status == EventStatus.PREVENTED:
            attacker.state.attacking = False
            return True, "", events

        # Support secret-driven target redirection (e.g. Noble Sacrifice).
        resolved_target_id = target_id
        if resolved_attack_event:
            resolved_target_id = resolved_attack_event.payload.get('target_id', target_id)

        # If a Defender token was created by a secret during declaration, it
        # becomes the attack target for this combat.
        defender_token_ids = [
            ev.payload.get('object_id')
            for ev in processed_attack_events
            if ev.type == EventType.CREATE_TOKEN
            and ev.payload.get('token', {}).get('name') == 'Defender'
        ]
        if defender_token_ids:
            defender_id = defender_token_ids[-1]
            defender_obj = self.state.objects.get(defender_id)
            if defender_obj and defender_obj.zone == ZoneType.BATTLEFIELD:
                resolved_target_id = defender_id

        # Re-resolve target if redirected.
        target = self.state.objects.get(resolved_target_id)
        if not target:
            attacker.state.attacking = False
            return True, "", events

        # Break stealth if attacking
        if attacker.state.stealth:
            attacker.state.stealth = False

        # Resolve attack (simultaneous damage)
        damage_events = self._resolve_attack(attacker_id, resolved_target_id)
        events.extend(damage_events)

        # Weapon durability loss if hero attacking with weapon
        if CardType.HERO in attacker.characteristics.types:
            player = self.state.players.get(attacker.owner)
            if player and player.weapon_durability > 0:
                durability_event = Event(
                    type=EventType.WEAPON_DURABILITY_LOSS,
                    payload={'hero_id': attacker_id, 'amount': 1},
                    source=attacker_id
                )
                if self.pipeline:
                    self.pipeline.emit(durability_event)
                events.append(durability_event)

                player.weapon_durability -= 1
                attacker.state.weapon_durability = player.weapon_durability
                if player.weapon_durability <= 0:
                    # Weapon is destroyed
                    player.weapon_attack = 0
                    attacker.state.weapon_attack = 0
                    attacker.state.weapon_durability = 0

                    # Move weapon cards to graveyard
                    battlefield = self.state.zones.get('battlefield')
                    if battlefield:
                        for card_id in list(battlefield.objects):
                            card = self.state.objects.get(card_id)
                            if (card and card.controller == attacker.owner and
                                    CardType.WEAPON in card.characteristics.types):
                                destroy_event = Event(
                                    type=EventType.OBJECT_DESTROYED,
                                    payload={'object_id': card_id, 'reason': 'weapon_broke'},
                                    source=attacker_id
                                )
                                if self.pipeline:
                                    self.pipeline.emit(destroy_event)
                                events.append(destroy_event)

        attacker.state.attacking = False

        return True, "", events

    def _can_attack(self, attacker_id: str, controller: str) -> bool:
        """Whether ``attacker_id`` can attack now, on ``controller``'s turn."""
        attacker = self.state.objects.get(attacker_id)
        return bool(attacker) and self._attacker_refusal(attacker, controller) is None

    def _attacker_refusal(self, attacker: GameObject, controller: str) -> Optional[str]:
        """
        Why a minion or hero cannot attack now, whatever the target.

        Requirements:
        - Must be controlled by active player
        - Must not be frozen
        - Must not have "Can't attack" (``make_cant_attack``)
        - Must not have attacked twice already (Windfury limit)
        - Must have Attack, and no summoning sickness (unless Charge/Rush)
        - A hero needs a weapon with Attack and Durability
        """
        # Must be controller's turn
        if self.state.active_player != controller:
            return "Not your turn"

        # Can't attack if frozen
        if attacker.state.frozen:
            return "It is Frozen"

        if has_ability(attacker, 'cant_attack', self.state):
            return "It cannot attack"

        # Check windfury limit
        max_attacks = 2 if has_ability(attacker, 'windfury', self.state) else 1
        if attacker.state.attacks_this_turn >= max_attacks:
            return "It already attacked this turn"

        # Check summoning sickness and power for minions
        if CardType.MINION in attacker.characteristics.types:
            # 0-attack minions can't attack
            if get_power(attacker, self.state) <= 0:
                return "It has no Attack"

            # If no charge/rush, can't attack with summoning sickness
            has_charge = has_ability(attacker, 'charge', self.state)
            has_rush = has_ability(attacker, 'rush', self.state)
            if not has_charge and not has_rush and attacker.state.summoning_sickness:
                return "It cannot attack the turn it is played"

        # Heroes can attack if they have weapon attack AND durability
        if CardType.HERO in attacker.characteristics.types:
            player = self.state.players.get(attacker.owner)
            if not player or player.weapon_attack <= 0 or player.weapon_durability <= 0:
                return "Your hero has no weapon"

        return None

    def _check_taunt_requirement(self, attacker_controller: str, target_id: str) -> bool:
        """
        Verify taunt requirement is satisfied.

        If opponent controls any Taunt minions, must target one of them.
        """
        # Find opponent
        opponent_id = None
        for pid in self.state.players.keys():
            if pid != attacker_controller:
                opponent_id = pid
                break

        if not opponent_id:
            return True

        # Find all Taunt minions controlled by opponent
        taunt_minions = []
        battlefield = self.state.zones.get('battlefield')
        if battlefield:
            for obj_id in battlefield.objects:
                obj = self.state.objects.get(obj_id)
                if not obj:
                    continue

                if obj.controller != opponent_id:
                    continue

                if CardType.MINION not in obj.characteristics.types:
                    continue

                # Stealthed minions don't enforce taunt
                if has_ability(obj, 'taunt', self.state) and not obj.state.stealth:
                    taunt_minions.append(obj_id)

        # If there are Taunt minions, target must be one of them
        if taunt_minions:
            return target_id in taunt_minions

        return True

    def _resolve_attack(self, attacker_id: str, target_id: str) -> list[Event]:
        """
        Resolve attack damage (simultaneous).

        Both attacker and target deal their damage to each other.
        For hero targets, only attacker deals damage.
        """
        events = []

        attacker = self.state.objects.get(attacker_id)
        target = self.state.objects.get(target_id)

        if not attacker or not target:
            return events

        # Get attacker power
        attacker_power = get_power(attacker, self.state)
        if CardType.HERO in attacker.characteristics.types:
            # Hero attacks with weapon attack from player
            player = self.state.players.get(attacker.owner)
            if player:
                attacker_power = player.weapon_attack

        # Deal damage from attacker to target
        if attacker_power > 0:
            damage_event = Event(
                type=EventType.DAMAGE,
                payload={
                    'source': attacker_id,
                    'target': target_id,
                    'amount': attacker_power,
                    'is_combat': True
                },
                source=attacker_id
            )
            if self.pipeline:
                self.pipeline.emit(damage_event)
            events.append(damage_event)

        # If target is a minion, it deals damage back
        if CardType.MINION in target.characteristics.types:
            target_power = get_power(target, self.state)

            if target_power > 0:
                counter_damage_event = Event(
                    type=EventType.DAMAGE,
                    payload={
                        'source': target_id,
                        'target': attacker_id,
                        'amount': target_power,
                        'is_combat': True
                    },
                    source=target_id
                )
                if self.pipeline:
                    self.pipeline.emit(counter_damage_event)
                events.append(counter_damage_event)

        return events

    def _get_legal_attackers(self, player_id: str) -> list[str]:
        """Get all minions and hero that can attack."""
        legal = []
        battlefield = self.state.zones.get('battlefield')
        if not battlefield:
            return legal

        for obj_id in battlefield.objects:
            obj = self.state.objects.get(obj_id)
            if not obj:
                continue

            if obj.controller != player_id:
                continue

            # Check minions
            if CardType.MINION in obj.characteristics.types:
                if self._can_attack(obj_id, player_id):
                    legal.append(obj_id)

            # Check hero
            if CardType.HERO in obj.characteristics.types:
                if self._can_attack(obj_id, player_id):
                    legal.append(obj_id)

        return legal

    def _get_legal_targets(self, attacker_controller: str) -> list[str]:
        """Get all valid attack targets (opponent's minions and hero)."""
        targets = []

        # Find opponent
        opponent_id = None
        for pid in self.state.players.keys():
            if pid != attacker_controller:
                opponent_id = pid
                break

        if not opponent_id:
            return targets

        # Get opponent's hero
        opponent = self.state.players[opponent_id]
        if opponent.hero_id:
            targets.append(opponent.hero_id)

        # Get opponent's minions (excluding Stealth)
        battlefield = self.state.zones.get('battlefield')
        if battlefield:
            for obj_id in battlefield.objects:
                obj = self.state.objects.get(obj_id)
                if not obj:
                    continue

                if obj.controller != opponent_id:
                    continue

                if CardType.MINION not in obj.characteristics.types:
                    continue

                # Can't target stealthed minions
                if obj.state.stealth:
                    continue

                targets.append(obj_id)

        return targets
