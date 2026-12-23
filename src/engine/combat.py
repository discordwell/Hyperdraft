"""
Hyperdraft Combat Manager

Handles the combat phase:
- Declare Attackers
- Declare Blockers
- Combat Damage (with first strike split)
- End of Combat

An attacker's damage among several blockers is its controller's to divide
(``divide_damage``; ``CombatState.damage_order`` when they chose).
"""

from collections import Counter
import inspect
from dataclasses import dataclass, field
from itertools import combinations
from typing import Callable, Optional, TYPE_CHECKING

from .types import (
    GameState, GameObject, Event, EventType, ZoneType
)
from .mana import summoning_sick
from .queries import get_power, get_toughness, is_creature, has_ability

if TYPE_CHECKING:
    from .turn import TurnManager
    from .priority import PrioritySystem
    from .pipeline import EventPipeline


@dataclass
class AttackDeclaration:
    """Declaration of an attacking creature.

    ``defending_player_id`` holds either a player id (default) or, when
    ``is_attacking_planeswalker`` is True, the id of the planeswalker the
    attacker is attacking. Combat damage routing in
    :meth:`CombatManager._deal_combat_damage` uses this id verbatim as the
    DAMAGE event's target, and :func:`make_planeswalker_setup`'s damage
    TRANSFORM hook converts the damage to loyalty-counter removal
    (CR 508.1.h + CR 113.5g).

    Helper :func:`redirect_attack_to_planeswalker` mutates an existing
    declaration in place to attack a PW (used by AI/UI when declaring
    attackers).
    """
    attacker_id: str
    defending_player_id: str  # Or planeswalker ID
    is_attacking_planeswalker: bool = False


@dataclass
class BlockDeclaration:
    """Declaration of a blocking creature."""
    blocker_id: str
    blocking_attacker_id: str


@dataclass
class DamageAssignment:
    """How a creature assigns its combat damage."""
    source_id: str
    assignments: list[tuple[str, int]]  # (target_id, amount)


@dataclass
class CombatState:
    """State of the current combat."""
    attackers: list[AttackDeclaration] = field(default_factory=list)
    blockers: list[BlockDeclaration] = field(default_factory=list)

    # Which attackers are blocked
    blocked_attackers: set[str] = field(default_factory=set)

    # The order an attacker's controller chose to strike its blockers in; without one, ``divide_damage`` picks
    damage_order: dict[str, list[str]] = field(default_factory=dict)

    # Damage assignments
    attacker_damage: dict[str, DamageAssignment] = field(default_factory=dict)
    blocker_damage: dict[str, DamageAssignment] = field(default_factory=dict)

    # Tracking
    combat_damage_dealt: bool = False
    first_strike_damage_dealt: bool = False


def divide_damage(power: int, blockers: list[tuple[int, int]], ordered: bool = False) -> list[int]:
    """How an attacker's damage falls on its blockers, each given as (lethal damage, worth): the amounts, in order.

    The attacking player divides it as they choose (CR 510.1c). ``ordered``: they chose, and each blocker in turn
    takes lethal damage while it lasts. Otherwise the blockers killed are those worth most together (on a tie, for
    less damage, then the earlier ones). What is left falls on the first one still standing; damage beyond lethal
    for all of them is not given out: a trampler's goes on to the player, any other's changes nothing."""
    lethal = [need for need, _ in blockers]
    if ordered or sum(lethal) <= power:
        killed: set[int] = set()
        left = power
        for i, need in enumerate(lethal):
            if need > left:
                break
            killed.add(i)
            left -= need
    else:
        few = range(len(blockers)) if len(blockers) <= 10 else sorted(
            range(len(blockers)), key=lambda i: -blockers[i][1] / max(1, lethal[i]))[:10]
        fits = (picked for n in range(len(few) + 1) for picked in combinations(few, n)
                if sum(lethal[i] for i in picked) <= power)
        killed = set(max(fits, key=lambda picked: (sum(blockers[i][1] for i in picked), -sum(lethal[i] for i in picked))))
        left = power - sum(lethal[i] for i in killed)
    amounts = [need if i in killed else 0 for i, need in enumerate(lethal)]
    standing = next((i for i in range(len(blockers)) if i not in killed), None)
    if standing is not None:
        amounts[standing] = left
    return amounts


class CombatManager:
    """
    Manages combat phase mechanics.
    """

    def __init__(self, state: GameState):
        self.state = state
        self.combat_state = CombatState()

        # Other systems (set by Game class)
        self.turn_manager: Optional['TurnManager'] = None
        self.priority_system: Optional['PrioritySystem'] = None
        self.pipeline: Optional['EventPipeline'] = None

        # Callbacks for getting player decisions
        self.get_attack_declarations: Optional[Callable[[str, list[str]], list[AttackDeclaration]]] = None
        self.get_block_declarations: Optional[Callable[[str, list[AttackDeclaration], list[str]], list[BlockDeclaration]]] = None

    def reset_combat(self) -> None:
        """Reset combat state for a new combat phase."""
        self.combat_state = CombatState()
        # Clear any combat flags from the previous combat.
        battlefield = self.state.zones.get('battlefield')
        if battlefield:
            for obj_id in list(battlefield.objects):
                obj = self.state.objects.get(obj_id)
                if obj:
                    obj.state.attacking = False
                    obj.state.blocking = False

    async def run_combat(self) -> list[Event]:
        """
        Run the complete combat phase.

        Returns all events generated.
        """
        events = []
        self.reset_combat()

        # Declare Attackers Step
        events.extend(await self._declare_attackers_step())

        # If no attackers, skip rest of combat
        if not self.combat_state.attackers:
            return events

        # Declare Blockers Step
        events.extend(await self._declare_blockers_step())

        # Combat Damage Step(s)
        events.extend(await self._combat_damage_step())

        return events

    async def _declare_attackers_step(self) -> list[Event]:
        """
        Declare Attackers Step.

        Active player declares all attackers simultaneously.
        """
        events = []

        if self.turn_manager:
            from .turn import Step
            self.turn_manager._set_step(Step.DECLARE_ATTACKERS)

        active_player = self._get_active_player()
        if not active_player:
            return events

        # Get legal attackers
        legal_attackers = self._get_legal_attackers(active_player)

        if not legal_attackers:
            return events

        # Get attack declarations from player/AI
        declarations = await self._get_player_attacks(active_player, legal_attackers)

        # CR 508.1a "attacks each combat if able": force any flagged creature
        # that can attack but the player left back. Additive — no-op unless a
        # creature carries the 'attacks_each_combat' keyword.
        declarations = self._apply_must_attack(active_player, legal_attackers, declarations)

        if not declarations:
            return events

        # Process declarations
        for decl in declarations:
            # Validate attacker
            if not self._can_attack(decl.attacker_id, active_player):
                continue

            # ----------------------------------------------------------
            # W15 BEGIN: combat redirect to planeswalkers (CR 508.1.h).
            # If the declared ``defending_player_id`` matches a battlefield
            # planeswalker (rather than a player), normalise the
            # declaration so ``is_attacking_planeswalker`` reflects reality
            # and the damage routing in _deal_combat_damage hits the PW.
            # ----------------------------------------------------------
            target = self.state.objects.get(decl.defending_player_id)
            if target is not None:
                from .planeswalker import is_planeswalker
                if is_planeswalker(target):
                    decl.is_attacking_planeswalker = True
            # ----------------------------------------------------------
            # W15 END
            # ----------------------------------------------------------

            self.combat_state.attackers.append(decl)

            # Tap attacking creature (unless vigilance)
            attacker = self.state.objects.get(decl.attacker_id)
            if attacker and not has_ability(attacker, 'vigilance', self.state):
                attacker.state.attacking = True
                tap_event = Event(
                    type=EventType.TAP,
                    payload={'object_id': decl.attacker_id}
                )
                self._emit_event(tap_event)
                events.append(tap_event)
            elif attacker:
                attacker.state.attacking = True

            # Emit attack declared event
            attack_event = Event(
                type=EventType.ATTACK_DECLARED,
                payload={
                    'attacker_id': decl.attacker_id,
                    'attacking_player': active_player,
                    'defending_player': decl.defending_player_id,
                    'is_attacking_planeswalker': decl.is_attacking_planeswalker
                }
            )
            self._emit_event(attack_event)
            events.append(attack_event)

        # Consolidated combat declaration event (some sets use this instead of per-attacker events).
        combat_declared = Event(
            type=EventType.COMBAT_DECLARED,
            payload={
                'attacking_player': active_player,
                'attackers': [d.attacker_id for d in self.combat_state.attackers],
            },
        )
        self._emit_event(combat_declared)
        events.append(combat_declared)

        # Priority after attackers declared
        if self.priority_system:
            await self.priority_system.run_priority_loop()

        return events

    async def _declare_blockers_step(self) -> list[Event]:
        """
        Declare Blockers Step.

        Defending player(s) declare blockers for attackers.
        """
        events = []

        if self.turn_manager:
            from .turn import Step
            self.turn_manager._set_step(Step.DECLARE_BLOCKERS)

        # Get defending players
        defending_players = self._get_defending_players()

        for defender_id in defending_players:
            # The attackers this player may block: those attacking them or a
            # planeswalker they control (CR 506.2, 509.1a).
            relevant_attackers = [
                a for a in self.combat_state.attackers
                if self._attacks_player_or_their_permanent(a, defender_id)
            ]

            if not relevant_attackers:
                continue

            # Get legal blockers
            legal_blockers = self._get_legal_blockers(defender_id)

            # Get block declarations from player/AI
            declarations = await self._get_player_blocks(
                defender_id, relevant_attackers, legal_blockers
            )

            accepted, _refused = self.check_blocks(defender_id, declarations)
            for decl in accepted:
                self.combat_state.blockers.append(decl)
                self.combat_state.blocked_attackers.add(decl.blocking_attacker_id)
                blocker = self.state.objects.get(decl.blocker_id)
                if blocker:
                    blocker.state.blocking = True

                block_event = Event(
                    type=EventType.BLOCK_DECLARED,
                    payload={
                        'blocker_id': decl.blocker_id,
                        'attacker_id': decl.blocking_attacker_id
                    }
                )
                self._emit_event(block_event)
                events.append(block_event)

        # Priority after blockers declared
        if self.priority_system:
            await self.priority_system.run_priority_loop()

        return events

    def _attacks_player_or_their_permanent(self, attack: AttackDeclaration, player_id: str) -> bool:
        """Whether ``attack`` is on ``player_id`` or on a permanent they
        control (a planeswalker): an attack on a planeswalker carries the
        planeswalker's id as its defender."""
        if attack.defending_player_id == player_id:
            return True
        attacked = self.state.objects.get(attack.defending_player_id)
        return attacked is not None and attacked.controller == player_id

    async def _combat_damage_step(self) -> list[Event]:
        """
        Combat Damage Step.

        Handle first strike damage, then regular damage.
        """
        events = []

        # Check for first strike / double strike creatures
        first_strikers = self._get_first_strike_creatures()
        regular_creatures = self._get_regular_damage_creatures()

        # First Strike Damage (if any first strikers)
        if first_strikers:
            if self.turn_manager:
                from .turn import Step
                self.turn_manager._set_step(Step.FIRST_STRIKE_DAMAGE)

            events.extend(await self._deal_combat_damage(first_strikers, is_first_strike=True))
            self.combat_state.first_strike_damage_dealt = True

            # Check state-based actions (creatures may die)
            # Priority after first strike damage
            if self.priority_system:
                await self.priority_system.run_priority_loop()

        # Regular Combat Damage
        if self.turn_manager:
            from .turn import Step
            self.turn_manager._set_step(Step.COMBAT_DAMAGE)

        # Include double strikers again
        double_strikers = [
            cid for cid in first_strikers
            if cid in self.state.objects and
            has_ability(self.state.objects[cid], 'double_strike', self.state)
        ]
        all_regular = list(set(regular_creatures + double_strikers))

        events.extend(await self._deal_combat_damage(all_regular, is_first_strike=False))
        self.combat_state.combat_damage_dealt = True

        # Priority after combat damage
        if self.priority_system:
            await self.priority_system.run_priority_loop()

        return events

    def _emit_event(self, event: Event) -> None:
        """Emit an event through the pipeline if available."""
        if self.pipeline:
            self.pipeline.emit(event)

    async def _deal_combat_damage(
        self,
        creature_ids: list[str],
        is_first_strike: bool
    ) -> list[Event]:
        """
        Deal combat damage for a set of creatures.
        """
        events = []

        # Attackers deal damage
        for attacker_decl in self.combat_state.attackers:
            if attacker_decl.attacker_id not in creature_ids:
                continue

            attacker = self.state.objects.get(attacker_decl.attacker_id)
            if not attacker or attacker.zone != ZoneType.BATTLEFIELD:
                continue

            power = get_power(attacker, self.state)
            if power <= 0:
                continue

            if attacker_decl.attacker_id in self.combat_state.blocked_attackers:
                # A blocked attacker stays blocked when its blockers leave,
                # and assigns its damage only among those still on the
                # battlefield: with none left and no trample it deals no
                # combat damage (CR 510.1c).
                blockers = [
                    bid for bid in self.get_blockers_of(attacker_decl.attacker_id)
                    if bid in self.state.objects
                    and self.state.objects[bid].zone == ZoneType.BATTLEFIELD
                ]
                assignments = self._damage_among(attacker, blockers, attacker_decl.defending_player_id, power)

                for target_id, amount in assignments:
                    if amount > 0:
                        event = Event(
                            type=EventType.DAMAGE,
                            payload={
                                'target': target_id,
                                'amount': amount,
                                'source': attacker_decl.attacker_id,
                                'is_combat': True
                            },
                            source=attacker_decl.attacker_id
                        )
                        self._emit_event(event)
                        events.append(event)
            else:
                # Unblocked - damage defending player/planeswalker
                event = Event(
                    type=EventType.DAMAGE,
                    payload={
                        'target': attacker_decl.defending_player_id,
                        'amount': power,
                        'source': attacker_decl.attacker_id,
                        'is_combat': True
                    },
                    source=attacker_decl.attacker_id
                )
                self._emit_event(event)
                events.append(event)

        # Blockers deal damage
        for block_decl in self.combat_state.blockers:
            if block_decl.blocker_id not in creature_ids:
                continue

            blocker = self.state.objects.get(block_decl.blocker_id)
            if not blocker or blocker.zone != ZoneType.BATTLEFIELD:
                continue

            power = get_power(blocker, self.state)
            if power <= 0:
                continue

            # Blocker deals damage to the attacker it's blocking
            attacker = self.state.objects.get(block_decl.blocking_attacker_id)
            if attacker and attacker.zone == ZoneType.BATTLEFIELD:
                event = Event(
                    type=EventType.DAMAGE,
                    payload={
                        'target': block_decl.blocking_attacker_id,
                        'amount': power,
                        'source': block_decl.blocker_id,
                        'is_combat': True
                    },
                    source=block_decl.blocker_id
                )
                self._emit_event(event)
                events.append(event)

        return events

    def _get_legal_attackers(self, player_id: str) -> list[str]:
        """Get all creatures that can legally attack."""
        attackers = []
        battlefield = self.state.zones.get('battlefield')

        if not battlefield:
            return attackers

        for obj_id in battlefield.objects:
            obj = self.state.objects.get(obj_id)
            if not obj:
                continue

            if obj.controller != player_id:
                continue

            if not is_creature(obj, self.state):
                continue

            if self._can_attack(obj_id, player_id):
                attackers.append(obj_id)

        return attackers

    def _apply_must_attack(
        self,
        player_id: str,
        legal_attackers: list[str],
        declarations: list['AttackDeclaration'],
    ) -> list['AttackDeclaration']:
        """Force creatures with the 'attacks_each_combat' keyword to attack.

        CR 508.1a: "attacks each combat if able" — a creature that CAN legally
        attack but wasn't declared is added as a forced attacker against a
        default defending player. Purely additive: a creature without the
        keyword is never touched, so combat is unchanged for every other card.
        """
        already = {d.attacker_id for d in declarations}
        defenders = self._get_defending_players()
        if not defenders:
            return declarations
        for cid in legal_attackers:
            if cid in already:
                continue
            creature = self.state.objects.get(cid)
            if not creature or not has_ability(creature, 'attacks_each_combat', self.state):
                continue
            declarations.append(AttackDeclaration(
                attacker_id=cid,
                defending_player_id=defenders[0],
            ))
        return declarations

    def _can_attack(self, creature_id: str, controller_id: str) -> bool:
        """Check if a creature can attack."""
        creature = self.state.objects.get(creature_id)
        if not creature:
            return False

        # Must be a creature
        if not is_creature(creature, self.state):
            return False

        # Must be controlled by attacking player
        if creature.controller != controller_id:
            return False

        # Can't be tapped (unless vigilance and already attacking somehow)
        if creature.state.tapped:
            return False

        # Summoning sickness: entered at or after this turn began, no haste.
        if summoning_sick(creature, self.state):
            return False

        # Check for "can't attack" abilities. A creature with the temporary
        # 'can_attack_despite_defender' override (set EOT by abilities like
        # Timid Shieldbearer's) ignores its own Defender. Additive: defender
        # still stops every creature that lacks the override flag.
        if has_ability(creature, 'defender', self.state):
            if not getattr(creature.state, 'can_attack_despite_defender', False):
                return False

        if has_ability(creature, 'cant_attack', self.state):
            return False

        return True

    def _get_legal_blockers(self, player_id: str) -> list[str]:
        """Get all creatures that can legally block."""
        blockers = []
        battlefield = self.state.zones.get('battlefield')

        if not battlefield:
            return blockers

        for obj_id in battlefield.objects:
            obj = self.state.objects.get(obj_id)
            if not obj:
                continue

            if obj.controller != player_id:
                continue

            if not is_creature(obj, self.state):
                continue

            # Must be untapped to block
            if obj.state.tapped:
                continue

            # Check for "can't block" abilities
            if has_ability(obj, 'cant_block', self.state):
                continue

            blockers.append(obj_id)

        return blockers

    def check_blocks(
        self,
        defender_id: str,
        declarations: list[BlockDeclaration]
    ) -> tuple[list[BlockDeclaration], list[tuple[BlockDeclaration, str]]]:
        """Split a defender's block declarations into the legal ones and the
        refused ones, each refusal with a reason a player can be shown."""
        accepted: list[BlockDeclaration] = []
        refused: list[tuple[BlockDeclaration, str]] = []
        for decl in declarations:
            reason = self._block_refusal(decl.blocker_id, decl.blocking_attacker_id, defender_id)
            if reason:
                refused.append((decl, reason))
            else:
                accepted.append(decl)

        # A creature blocks one attacker (CR 509.1a): its first legal
        # declaration stands, and a later one is refused.
        blocking: set[str] = set()
        for decl in list(accepted):
            if decl.blocker_id in blocking:
                accepted.remove(decl)
                name = self.state.objects[decl.blocker_id].name
                refused.append((decl, f"{name} can block only one attacker"))
            blocking.add(decl.blocker_id)

        # Menace (CR 702.110b) is a rule about the whole block: an attacker
        # with menace can't be blocked except by two or more creatures.
        blocker_count = Counter(d.blocking_attacker_id for d in accepted)
        lone_on_menace = {
            attacker_id for attacker_id, count in blocker_count.items()
            if count == 1 and has_ability(self.state.objects[attacker_id], 'menace', self.state)
        }
        for decl in [d for d in accepted if d.blocking_attacker_id in lone_on_menace]:
            accepted.remove(decl)
            name = self.state.objects[decl.blocking_attacker_id].name
            refused.append((decl, f"{name} has menace: block it with two or more creatures"))
        return accepted, refused

    def _block_refusal(
        self,
        blocker_id: str,
        attacker_id: str,
        defender_id: str
    ) -> Optional[str]:
        """Why this creature can't block that attacker, or None if it can."""
        blocker = self.state.objects.get(blocker_id)
        attacker = self.state.objects.get(attacker_id)

        if not blocker or not attacker:
            return "That creature is not on the battlefield"

        if blocker.zone != ZoneType.BATTLEFIELD or not is_creature(blocker, self.state):
            return f"{blocker.name} is not a creature on the battlefield"

        # A creature that left the battlefield is out of combat (CR 506.4).
        if attacker.zone != ZoneType.BATTLEFIELD:
            return f"{attacker.name} is not attacking any more"

        if blocker.controller != defender_id:
            return f"{blocker.name} is not yours"

        if blocker.state.tapped:
            return f"{blocker.name} is tapped"

        if has_ability(blocker, 'cant_block', self.state):
            return f"{blocker.name} can't block"

        if (has_ability(attacker, 'unblockable', self.state) or
                has_ability(attacker, 'cant_be_blocked', self.state)):
            return f"{attacker.name} can't be blocked"

        if has_ability(attacker, 'flying', self.state):
            if not (has_ability(blocker, 'flying', self.state) or
                    has_ability(blocker, 'reach', self.state)):
                return f"{attacker.name} has flying: only a creature with flying or reach can block it"

        # Shadow (CR 702.28b) works both ways.
        if has_ability(attacker, 'shadow', self.state):
            if not has_ability(blocker, 'shadow', self.state):
                return f"{attacker.name} has shadow: only a creature with shadow can block it"
        elif has_ability(blocker, 'shadow', self.state):
            return f"{blocker.name} has shadow: it can block only a creature with shadow"

        return None

    def _get_first_strike_creatures(self) -> list[str]:
        """Get creatures with first strike or double strike."""
        creatures = []

        for decl in self.combat_state.attackers:
            creature = self.state.objects.get(decl.attacker_id)
            if creature and creature.zone == ZoneType.BATTLEFIELD:
                if (has_ability(creature, 'first_strike', self.state) or
                    has_ability(creature, 'double_strike', self.state)):
                    creatures.append(decl.attacker_id)

        for decl in self.combat_state.blockers:
            creature = self.state.objects.get(decl.blocker_id)
            if creature and creature.zone == ZoneType.BATTLEFIELD:
                if (has_ability(creature, 'first_strike', self.state) or
                    has_ability(creature, 'double_strike', self.state)):
                    if decl.blocker_id not in creatures:
                        creatures.append(decl.blocker_id)

        return creatures

    def _get_regular_damage_creatures(self) -> list[str]:
        """Get creatures that deal damage in regular combat damage step."""
        creatures = []

        for decl in self.combat_state.attackers:
            creature = self.state.objects.get(decl.attacker_id)
            if creature and creature.zone == ZoneType.BATTLEFIELD:
                # First strike only creatures don't deal regular damage
                if not has_ability(creature, 'first_strike', self.state):
                    creatures.append(decl.attacker_id)
                elif has_ability(creature, 'double_strike', self.state):
                    # Double strike deals in both steps
                    creatures.append(decl.attacker_id)

        for decl in self.combat_state.blockers:
            creature = self.state.objects.get(decl.blocker_id)
            if creature and creature.zone == ZoneType.BATTLEFIELD:
                if not has_ability(creature, 'first_strike', self.state):
                    if decl.blocker_id not in creatures:
                        creatures.append(decl.blocker_id)
                elif has_ability(creature, 'double_strike', self.state):
                    if decl.blocker_id not in creatures:
                        creatures.append(decl.blocker_id)

        return creatures

    def _get_active_player(self) -> Optional[str]:
        """Get the active player (attacker)."""
        if self.turn_manager:
            return self.turn_manager.active_player
        return list(self.state.players.keys())[0] if self.state.players else None

    def _get_defending_players(self) -> list[str]:
        """Get defending player(s)."""
        active = self._get_active_player()
        return [pid for pid in self.state.players.keys() if pid != active]

    async def _get_player_attacks(
        self,
        player_id: str,
        legal_attackers: list[str]
    ) -> list[AttackDeclaration]:
        """Get attack declarations from a player; an async handler (a person
        answering a pending choice) is awaited."""
        if self.get_attack_declarations:
            result = self.get_attack_declarations(player_id, legal_attackers)
            return await result if inspect.isawaitable(result) else result

        # Default: no attacks
        return []

    async def _get_player_blocks(
        self,
        player_id: str,
        attackers: list[AttackDeclaration],
        legal_blockers: list[str]
    ) -> list[BlockDeclaration]:
        """Get block declarations from a player; an async handler is awaited."""
        if self.get_block_declarations:
            result = self.get_block_declarations(player_id, attackers, legal_blockers)
            return await result if inspect.isawaitable(result) else result

        # Default: no blocks
        return []

    def lethal_damage(self, attacker: GameObject, blocker: GameObject) -> int:
        """What ``attacker`` must assign to kill ``blocker``: its toughness less the damage on it, or 1 from an
        attacker with deathtouch (CR 702.2c)."""
        lethal = max(0, get_toughness(blocker, self.state) - blocker.state.damage)
        return min(lethal, 1) if has_ability(attacker, 'deathtouch', self.state) else lethal

    def _damage_among(
        self, attacker: GameObject, blocker_ids: list[str], defender_id: str, power: int
    ) -> list[tuple[str, int]]:
        """A blocked attacker's damage among the blockers still there (``divide_damage``). With trample
        (CR 702.19b) what is beyond lethal for all of them goes to the player or planeswalker attacked."""
        chosen = self.combat_state.damage_order.get(attacker.id)
        if chosen:
            blocker_ids = sorted(blocker_ids, key=lambda bid: chosen.index(bid) if bid in chosen else len(chosen))
        blockers = [self.state.objects[bid] for bid in blocker_ids]
        facts = [(self.lethal_damage(attacker, b),
                  0 if has_ability(b, 'indestructible', self.state)
                  else max(0, get_power(b, self.state)) + get_toughness(b, self.state)) for b in blockers]
        amounts = divide_damage(power, facts, ordered=bool(chosen))
        spare = power - sum(amounts)
        if has_ability(attacker, 'trample', self.state):
            return [*zip(blocker_ids, amounts), (defender_id, spare)]
        if amounts:
            amounts[0] += spare
        return list(zip(blocker_ids, amounts))

    # Combat query helpers

    def is_attacking(self, creature_id: str) -> bool:
        """Check if a creature is attacking."""
        return any(a.attacker_id == creature_id for a in self.combat_state.attackers)

    def is_blocking(self, creature_id: str) -> bool:
        """Check if a creature is blocking."""
        return any(b.blocker_id == creature_id for b in self.combat_state.blockers)

    def is_blocked(self, attacker_id: str) -> bool:
        """Check if an attacker is blocked."""
        return attacker_id in self.combat_state.blocked_attackers

    def get_blockers_of(self, attacker_id: str) -> list[str]:
        """Get all blockers blocking a specific attacker."""
        return [
            b.blocker_id for b in self.combat_state.blockers
            if b.blocking_attacker_id == attacker_id
        ]

    def get_blocked_by(self, blocker_id: str) -> Optional[str]:
        """Get the attacker a blocker is blocking."""
        for b in self.combat_state.blockers:
            if b.blocker_id == blocker_id:
                return b.blocking_attacker_id
        return None
