"""
Yu-Gi-Oh! Combat Manager

Attack declaration, damage calculation, and battle resolution.

Battle scenarios:
- ATK vs ATK: Lower destroyed, difference = damage to that player. Equal = both destroyed.
- ATK vs DEF: ATK > DEF = defender destroyed (no damage). ATK < DEF = damage to attacker.
  ATK == DEF = no destruction, no damage.
- Direct Attack: Full ATK as damage to opponent.

Every step of a battle goes through the event pipeline, in the rules' order:
YGO_BATTLE_DECLARE, YGO_FLIP of a face-down target, damage calculation, battle
damage (YGO_LP_CHANGE then YGO_BATTLE_DAMAGE), the monsters destroyed by battle
(one YGO_DESTROY with reason 'battle'), then the flipped monster's FLIP effect.
"""

from typing import Optional, TYPE_CHECKING

from .types import (
    GameState, GameObject, Event, EventStatus, EventType, ZoneType
)
from .yugioh_helpers import get_ygo_atk, get_ygo_def

if TYPE_CHECKING:
    from .pipeline import EventPipeline


class YugiohCombatManager:
    """
    Yu-Gi-Oh! combat system.

    Key differences from MTG:
    - No blocking — attacker chooses target
    - Damage is calculated based on position (ATK vs ATK, ATK vs DEF)
    - Face-down monsters are flipped before damage
    - No combat damage to defending player from ATK vs DEF battles
    """

    def __init__(self, state: GameState):
        self.state = state
        self.pipeline: Optional['EventPipeline'] = None
        self.turn_manager = None
        self.priority_system = None

    def can_attack(self, monster_id: str) -> tuple[bool, str]:
        """Check if a monster can declare an attack."""
        monster = self.state.objects.get(monster_id)
        if not monster:
            return False, "That card is not in this game."
        if monster.zone != ZoneType.MONSTER_ZONE:
            return False, f"{monster.name} is not on the field."
        if monster.state.ygo_position != 'face_up_atk':
            return False, f"{monster.name} is not in Attack Position."

        # Check if already attacked this turn
        turn_mgr = self.turn_manager
        if turn_mgr and hasattr(turn_mgr, 'ygo_turn_state'):
            attacks = turn_mgr.ygo_turn_state.attacks_declared.get(monster_id, 0)
            if attacks >= 1:
                return False, f"{monster.name} already attacked this turn."

        return True, ""

    def resolve_attack(self, attacker_pid: str, attacker_id: str,
                       target_id: Optional[str], opponent_id: str) -> list[Event]:
        """Resolve one attack from declaration to the end of the Damage Step.

        Returns every event the pipeline processed, or ``[]`` when the declaration
        is refused (nothing changes then).
        """
        if self.declaration_refusal(attacker_pid, attacker_id, target_id, opponent_id):
            return []
        self._track_attack(attacker_id)
        events = self._battle(attacker_pid, attacker_id, target_id, opponent_id)
        if self.turn_manager is not None:
            # A monster the battle summoned (a recruiter's) cannot change position this turn.
            self.turn_manager.lock_positions(events)
        return events

    def _battle(self, attacker_pid: str, attacker_id: str,
                target_id: Optional[str], opponent_id: str) -> list[Event]:
        """The declared attack, from YGO_BATTLE_DECLARE to the flipped monster's FLIP effect."""
        attacker = self.state.objects[attacker_id]
        events = self._emit([Event(
            type=EventType.YGO_BATTLE_DECLARE,
            payload={'attacker_id': attacker_id, 'target_id': target_id,
                     'attacker_player': attacker_pid},
            source=attacker_id, controller=attacker_pid,
        )])
        # A response that negated the attack, or took either monster off the field, ends the battle.
        if (events[0].status == EventStatus.PREVENTED
                or not self._on_field(attacker_id, attacker_pid)
                or (target_id is not None and not self._on_field(target_id, opponent_id))):
            return events

        defender = self.state.objects.get(target_id) if target_id is not None else None
        flipped = None
        if defender is not None and defender.state.face_down:
            defender.state.face_down = False
            if defender.state.ygo_position == 'face_down_def':
                defender.state.ygo_position = 'face_up_def'
            flipped = defender
            events.extend(self._emit([Event(
                type=EventType.YGO_FLIP,
                payload={'card_id': target_id, 'card_name': defender.name, 'cause': 'attack',
                         'attacker_id': attacker_id, 'attacker_player': attacker_pid},
                source=target_id, controller=opponent_id,
            )]))

        damage, destroyed = self._calculate(attacker, attacker_pid, defender, opponent_id)

        for player_id, amount, inflicter in damage:
            payload = {'player': player_id, 'amount': amount, 'source': inflicter.id}
            if defender is None:
                payload['direct'] = True
            events.extend(self._emit([
                Event(type=EventType.YGO_LP_CHANGE,
                      payload={'player': player_id, 'amount': -amount, 'source': inflicter.name,
                               '_engine_apply': True},
                      source=inflicter.id, controller=inflicter.controller),
                Event(type=EventType.YGO_BATTLE_DAMAGE, payload=payload,
                      source=inflicter.id, controller=inflicter.controller),
            ]))

        if destroyed:
            # The monster that destroyed it; in a tie that destroys both, the attacker.
            other = {attacker_id: target_id, target_id: attacker_id}
            events.extend(self._emit([Event(
                type=EventType.YGO_DESTROY,
                payload={'target_ids': destroyed, 'reason': 'battle',
                         'source_id': other[destroyed[0]] if len(destroyed) == 1 else attacker_id},
                source=attacker_id, controller=attacker_pid,
            )]))

        flip_effect = getattr(flipped.card_def, 'flip_effect', None) if flipped else None
        if flip_effect:
            events.extend(self._emit(flip_effect(flipped, self.state) or []))

        return events

    def declaration_refusal(self, attacker_pid: str, attacker_id: str,
                            target_id: Optional[str], opponent_id: str) -> Optional[str]:
        """Why the attack may not be declared, in words a person reads, or ``None`` when it may:
        the attacker can attack and is ``attacker_pid``'s monster on the field; the target is a
        monster on ``opponent_id``'s field, or ``None`` while that player controls no monster."""
        attacker = self.state.objects.get(attacker_id) if attacker_id else None
        if attacker is None:
            return "That card is not in this game."
        if attacker.controller != attacker_pid or not self._on_field(attacker_id, attacker_pid):
            return "Attack with a monster you control."
        can, reason = self.can_attack(attacker_id)
        if not can:
            return reason
        if target_id is None:
            if self._get_opponent_monsters(opponent_id):
                return "Attack directly only when they have no monsters."
            return None
        if not self._on_field(target_id, opponent_id):
            return "Attack a monster your opponent controls."
        return None

    def _on_field(self, card_id: str, player_id: str) -> bool:
        """``card_id`` is a monster ``player_id`` controls in their Monster Zone."""
        obj = self.state.objects.get(card_id)
        zone = self.state.zones.get(f"monster_zone_{player_id}")
        return (obj is not None and zone is not None and card_id in zone.objects
                and obj.zone == ZoneType.MONSTER_ZONE and obj.controller == player_id)

    def _calculate(self, attacker: GameObject, attacker_pid: str,
                   defender: Optional[GameObject], opponent_id: str
                   ) -> tuple[list[tuple[str, int, GameObject]], list[str]]:
        """Damage calculation, after any flip: who takes how much from which monster, and the
        ids of the monsters the battle destroys."""
        # Effective ATK/DEF (lord boosts, Bushido pumps, equips, atk_bonus_eot) through the
        # QUERY interceptors; the battle opponent is threaded so battle-conditional pumps
        # such as Mothrider Samurai's fire.
        atk = get_ygo_atk(attacker, self.state,
                          battle_opponent_id=defender.id if defender else None)
        if defender is None:
            return ([(opponent_id, atk, attacker)] if atk > 0 else []), []

        if defender.state.ygo_position == 'face_up_atk':
            def_atk = get_ygo_atk(defender, self.state, battle_opponent_id=attacker.id)
            if atk > def_atk:
                return [(opponent_id, atk - def_atk, attacker)], [defender.id]
            if atk == def_atk:
                return [], [attacker.id, defender.id]
            return [(attacker_pid, def_atk - atk, defender)], [attacker.id]

        def_val = get_ygo_def(defender, self.state)
        if atk > def_val:
            return [], [defender.id]  # No battle damage against a Defense Position monster
        if atk == def_val:
            return [], []
        return [(attacker_pid, def_val - atk, defender)], []

    def _emit(self, events: list[Event]) -> list[Event]:
        """Send ``events`` through the pipeline, in order; return every event it processed."""
        pipeline = self.pipeline or self.state._pipeline
        processed: list[Event] = []
        for event in events:
            processed.extend(pipeline.emit(event))
        return processed

    def _get_opponent_monsters(self, opponent_id: str) -> list[GameObject]:
        """Get all monsters on the opponent's field."""
        zone_key = f"monster_zone_{opponent_id}"
        zone = self.state.zones.get(zone_key)
        if not zone:
            return []
        monsters = []
        for obj_id in zone.objects:
            if obj_id is None:
                continue
            obj = self.state.objects.get(obj_id)
            if obj:
                monsters.append(obj)
        return monsters

    def _track_attack(self, monster_id: str):
        """Count the declared attack; a monster that attacked cannot change position this turn."""
        turn_mgr = self.turn_manager
        if turn_mgr and hasattr(turn_mgr, 'ygo_turn_state'):
            attacks = turn_mgr.ygo_turn_state.attacks_declared
            attacks[monster_id] = attacks.get(monster_id, 0) + 1
            turn_mgr.ygo_turn_state.position_changes[monster_id] = True
