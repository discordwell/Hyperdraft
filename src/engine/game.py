"""
Hyperdraft Game Manager

High-level game operations and state-based action checking.
Integrates all game systems: turns, priority, stack, combat, mana.
"""

from typing import Optional, Callable, TYPE_CHECKING
import asyncio
import copy

from . import faults
from .abilities import enter_graveyard, register_abilities
from .types import (
    GameState, GameObject, Player, Zone, ZoneType,
    Event, EventType, EventStatus,
    Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult,
    Characteristics, ObjectState, CardType, Color,
    PendingChoice,
    new_id
)
from .pipeline import EventPipeline
from .queries import get_power, get_toughness, is_creature, has_ability
from .mana import ManaSystem, ManaCost, ManaType
from .stack import StackManager, StackItem, SpellBuilder
from .turn import TurnManager, Phase, Step
from .priority import PrioritySystem, PlayerAction, ActionType, LegalAction
from .combat import CombatManager, AttackDeclaration, BlockDeclaration
from .targeting import TargetingSystem, Target, TargetRequirement
from .turn_state import _get_rng


class Game:
    """
    Main game controller.

    Integrates all subsystems:
    - Event Pipeline (existing)
    - Turn Manager
    - Priority System
    - Stack Manager
    - Combat Manager
    - Mana System
    - Targeting System
    """

    def __init__(
        self,
        mode: str = "mtg",
        *,
        first_player_draws: Optional[bool] = None,
        starting_life: Optional[int] = None,
        opening_hand_size: Optional[int] = None,
        draw_step_cards: Optional[int] = None,
        max_hand_size: Optional[int] = None,
        lands_allowed_per_turn: Optional[int] = None,
        max_mulligans: Optional[int] = None,
        empty_library_draw_loses: Optional[bool] = None,
        clear_damage_on_cleanup: Optional[bool] = None,
    ):
        self.state = GameState()
        self.state.game_mode = mode
        if starting_life is not None:
            self.state.starting_life = starting_life
        if opening_hand_size is not None:
            self.state.opening_hand_size = opening_hand_size
        if draw_step_cards is not None:
            self.state.draw_step_cards = draw_step_cards
        if max_mulligans is not None:
            self.state.max_mulligans = max_mulligans
        if lands_allowed_per_turn is not None:
            self.state.base_lands_allowed_per_turn = lands_allowed_per_turn
        if first_player_draws is not None:
            self.state.first_player_draws = first_player_draws
        if empty_library_draw_loses is not None:
            self.state.empty_library_draw_loses = empty_library_draw_loses
        if clear_damage_on_cleanup is not None:
            self.state.clear_damage_on_cleanup = clear_damage_on_cleanup
        # Track spell source IDs that have been countered so subsequent effect
        # events from the same spell object can be suppressed in helper-driven
        # tests that emit spell effects directly.
        self.state.countered_spell_sources = set()

        # Adapter holds per-mode behavior (factories + pipeline hooks).
        from .mode_adapter import get_mode_adapter
        self.mode_adapter = get_mode_adapter(mode)

        # Set mode-specific defaults
        max_hand = self.mode_adapter.default_max_hand_size()
        if max_hand is not None:
            self.state.max_hand_size = max_hand
        if max_hand_size is not None:
            self.state.max_hand_size = max_hand_size

        self.pipeline = EventPipeline(self.state)
        # Expose the pipeline on state so engine subsystems (e.g. face-down's
        # turn_face_up flip) can re-emit synthetic events without holding a
        # Game reference. Using a private attribute keeps it out of equality.
        self.state._pipeline = self.pipeline  # type: ignore[attr-defined]

        # Initialize subsystems via adapter factories.
        self.mana_system = self.mode_adapter.create_mana_system(self.state)
        self.stack = StackManager(self.state)
        self.turn_manager = self.mode_adapter.create_turn_manager(self.state)
        self.priority_system = PrioritySystem(self.state)
        self.combat_manager = self.mode_adapter.create_combat_manager(self.state)
        self.targeting_system = TargetingSystem(self.state)

        # Wire up subsystem dependencies
        self._connect_subsystems()

        # Callbacks for UI/AI integration
        self.on_game_event: Optional[Callable[[Event], None]] = None
        self.on_state_change: Optional[Callable[[GameState], None]] = None

        # Mulligan handler: (player_id, hand, mulligan_count) -> bool (True = keep)
        self.get_mulligan_decision: Optional[Callable[[str, list[GameObject], int], bool]] = None

        self._setup_system_interceptors()

    def _connect_subsystems(self):
        """Wire up dependencies between subsystems."""
        # Store game reference for subsystems to access
        self.state._game = self
        self.pipeline.game = self

        # Priority system needs other systems
        self.priority_system.stack = self.stack
        self.priority_system.turn_manager = self.turn_manager
        self.priority_system.mana_system = self.mana_system
        self.priority_system.pipeline = self.pipeline
        self.priority_system.game = self

        # Turn manager needs priority, combat, pipeline, and mana
        self.turn_manager.priority_system = self.priority_system
        self.turn_manager.combat_manager = self.combat_manager
        self.turn_manager.pipeline = self.pipeline
        self.turn_manager.mana_system = self.mana_system

        # Combat manager needs turn, priority, and pipeline
        if self.combat_manager is not None:
            if hasattr(self.combat_manager, 'turn_manager'):
                self.combat_manager.turn_manager = self.turn_manager
            if hasattr(self.combat_manager, 'priority_system'):
                self.combat_manager.priority_system = self.priority_system
            if hasattr(self.combat_manager, 'pipeline'):
                self.combat_manager.pipeline = self.pipeline

    def add_player(self, name: str, life: Optional[int] = None) -> Player:
        """Add a player to the game."""
        player_id = new_id()
        starting_life = self.state.starting_life if life is None else life
        player = Player(id=player_id, name=name, life=starting_life)
        self.state.players[player_id] = player

        # Create zones for this player
        self._create_player_zones(player_id)

        return player

    def _create_player_zones(self, player_id: str):
        """Create library, hand, graveyard (+ mode-specific per-player zones)."""
        base_zones = [ZoneType.LIBRARY, ZoneType.HAND, ZoneType.GRAVEYARD]
        extras = self.mode_adapter.extra_player_zone_types()
        for zone_type in base_zones + list(extras):
            key = f"{zone_type.name.lower()}_{player_id}"
            self.state.zones[key] = Zone(
                type=zone_type,
                owner=player_id
            )

    def setup_hearthstone_player(self, player: Player, hero_def, hero_power_def):
        """
        Set up a Hearthstone player with hero and hero power.

        Args:
            player: Player object
            hero_def: Hero CardDefinition
            hero_power_def: Hero Power CardDefinition
        """
        # Create hero on battlefield
        hero = self.create_object(
            name=hero_def.name,
            owner_id=player.id,
            zone=ZoneType.BATTLEFIELD,
            characteristics=copy.deepcopy(hero_def.characteristics),
            card_def=hero_def
        )
        hero.state.summoning_sickness = False  # Heroes never have summoning sickness
        player.hero_id = hero.id
        player.life = hero_def.characteristics.toughness or 30
        player.max_life = player.life

        # Note: create_object already runs card_def.setup_interceptors

        # Create hero power in command zone
        hero_power = self.create_object(
            name=hero_power_def.name,
            owner_id=player.id,
            zone=ZoneType.COMMAND,
            characteristics=copy.deepcopy(hero_power_def.characteristics),
            card_def=hero_power_def
        )
        player.hero_power_id = hero_power.id

        # Note: create_object already runs card_def.setup_interceptors

    def setup_pokemon_player(self, player: Player, deck: list):
        """
        Set up a Pokemon TCG player with a deck.

        Args:
            player: Player object
            deck: List of CardDefinition objects for the deck (60 cards)
        """
        player.life = 0  # Not used in Pokemon
        player.prizes_remaining = 6

        # Add cards to library
        for card_def in deck:
            self.create_object(
                name=card_def.name,
                owner_id=player.id,
                zone=ZoneType.LIBRARY,
                characteristics=copy.deepcopy(card_def.characteristics),
                card_def=card_def
            )

    def setup_yugioh_player(self, player: Player, main_deck: list, extra_deck: list = None):
        """
        Set up a Yu-Gi-Oh! player with main deck and optional extra deck.

        Args:
            player: Player object
            main_deck: List of CardDefinition objects for the main deck (40-60 cards)
            extra_deck: List of CardDefinition objects for the extra deck (0-15 cards)
        """
        from .yugioh_types import STARTING_LP
        player.lp = STARTING_LP
        player.life = STARTING_LP  # Keep life synced for game-over checks
        player.normal_summon_used = False

        # Add main deck cards to library
        for card_def in main_deck:
            self.create_object(
                name=card_def.name,
                owner_id=player.id,
                zone=ZoneType.LIBRARY,
                characteristics=copy.deepcopy(card_def.characteristics),
                card_def=card_def
            )

        # Add extra deck cards
        if extra_deck:
            for card_def in extra_deck:
                obj = self.create_object(
                    name=card_def.name,
                    owner_id=player.id,
                    zone=ZoneType.EXTRA_DECK,
                    characteristics=copy.deepcopy(card_def.characteristics),
                    card_def=card_def
                )

    def setup_finance_player(self, player: Player) -> None:
        """Set up a Finance TCG player (Capital Reserve=30, Liquidity=0)."""
        from .finance import setup_finance_player
        setup_finance_player(self, player)

    def setup_minecraft_player(self, player: Player, deck: list = None):
        """
        Set up a Minecraft TCG player with avatar health, materials, biomes,
        and an optional starting deck.
        """
        from .minecraft import setup_minecraft_player
        setup_minecraft_player(self, player)
        for card_def in (deck or []):
            self.create_object(
                name=card_def.name,
                owner_id=player.id,
                zone=ZoneType.LIBRARY,
                characteristics=copy.deepcopy(card_def.characteristics),
                card_def=card_def,
            )

    def _setup_shared_zones(self):
        """Create battlefield, stack, exile, command (+ mode-specific shared zones)."""
        base = [ZoneType.BATTLEFIELD, ZoneType.STACK, ZoneType.EXILE, ZoneType.COMMAND]
        for zone_type in base + list(self.mode_adapter.extra_shared_zone_types()):
            key = zone_type.name.lower()
            if key not in self.state.zones:
                self.state.zones[key] = Zone(type=zone_type, owner=None)

    def create_object(
        self,
        name: str,
        owner_id: str,
        zone: ZoneType,
        characteristics: Optional[Characteristics] = None,
        card_def = None
    ) -> GameObject:
        """Create a game object (card/token)."""
        obj_id = new_id()
        obj = GameObject(
            id=obj_id,
            name=name,
            owner=owner_id,
            controller=owner_id,
            zone=zone,
            # Characteristics are per-object mutable state (types can change, keyword
            # counters/grants can add abilities, etc.). Copy to avoid sharing the
            # CardDefinition template between different physical objects.
            characteristics=copy.deepcopy(characteristics or Characteristics()),
            state=ObjectState(
                summoning_sickness=(zone == ZoneType.BATTLEFIELD)
            ),
            card_def=card_def,
            created_at=self.state.next_timestamp(),
            entered_zone_at=self.state.timestamp,
            _state_ref=self.state,
        )

        self.state.objects[obj_id] = obj

        # Add to appropriate zone
        zone_key = self._get_zone_key(zone, owner_id)
        if zone_key and zone_key in self.state.zones:
            self.state.zones[zone_key].objects.append(obj_id)

        # Register the card's interceptors now, in every zone; queries.interceptor_is_live
        # gates them when read. One with no duration or "while_on_battlefield" acts while
        # its card is on the battlefield, and on reads about that card itself; one with
        # any other duration acts wherever its card is.
        if card_def and card_def.setup_interceptors:
            register_abilities(obj, self.state, card_def.setup_interceptors)

        # Hand-zone setup (Cycling, Evoke, etc.). Runs in addition to
        # setup_interceptors so the card can register both kinds of effects.
        if zone == ZoneType.HAND and card_def and card_def.setup_in_hand:
            register_abilities(obj, self.state, card_def.setup_in_hand)

        return obj

    def _get_zone_key(self, zone_type: ZoneType, owner_id: str) -> Optional[str]:
        """Get the zone key for a zone type and owner."""
        if zone_type in {ZoneType.LIBRARY, ZoneType.HAND, ZoneType.GRAVEYARD}:
            return f"{zone_type.name.lower()}_{owner_id}"
        elif zone_type in {ZoneType.BATTLEFIELD, ZoneType.STACK, ZoneType.EXILE, ZoneType.COMMAND}:
            return zone_type.name.lower()
        # Pokemon per-player zones
        elif zone_type in {ZoneType.ACTIVE_SPOT, ZoneType.BENCH, ZoneType.PRIZE_CARDS}:
            return f"{zone_type.name.lower()}_{owner_id}"
        # Pokemon shared zones
        elif zone_type in {ZoneType.LOST_ZONE, ZoneType.STADIUM_ZONE}:
            return zone_type.name.lower()
        # Yu-Gi-Oh! per-player zones
        elif zone_type in {ZoneType.MONSTER_ZONE, ZoneType.SPELL_TRAP_ZONE,
                           ZoneType.FIELD_SPELL_ZONE, ZoneType.PENDULUM_ZONE,
                           ZoneType.EXTRA_DECK, ZoneType.BANISHED}:
            return f"{zone_type.name.lower()}_{owner_id}"
        return None

    def register_interceptor(self, interceptor: Interceptor, source_obj: Optional[GameObject] = None):
        """Register an interceptor."""
        interceptor.timestamp = self.state.next_timestamp()
        self.state.interceptors[interceptor.id] = interceptor

        if source_obj:
            source_obj.interceptor_ids.append(interceptor.id)

    def emit(self, event: Event) -> list[Event]:
        """Emit an event through the pipeline."""
        return self.pipeline.emit(event)

    def deal_damage(self, source_id: str, target_id: str, amount: int) -> list[Event]:
        """Convenience method to deal damage."""
        source = self.state.objects.get(source_id)
        return self.emit(Event(
            type=EventType.DAMAGE,
            payload={'target': target_id, 'amount': amount},
            source=source_id,
            controller=source.controller if source else None
        ))

    def draw_cards(self, player_id: str, count: int = 1) -> list[Event]:
        """Convenience method to draw cards."""
        return self.emit(Event(
            type=EventType.DRAW,
            payload={'player': player_id, 'count': count}
        ))

    def destroy(self, object_id: str) -> list[Event]:
        """Convenience method to destroy an object."""
        return self.emit(Event(
            type=EventType.OBJECT_DESTROYED,
            payload={'object_id': object_id}
        ))

    def check_state_based_actions(self) -> list[Event]:
        """Check and process state-based actions. Returns events generated."""
        all_events = []

        # Loop until no more SBAs trigger
        while True:
            events = self._check_sbas_once()
            if not events:
                break
            all_events.extend(events)

        return all_events

    def _check_sbas_once(self) -> list[Event]:
        """Single pass of SBA checking."""
        events = []

        # Check player life totals. Minecraft replaces direct life-loss with
        # Bed-based respawn before a player can lose.
        if self.state.game_mode == "minecraft":
            from .minecraft import handle_avatar_deaths
            events.extend(handle_avatar_deaths(self))
        elif self.state.game_mode == "scp":
            from .scp import check_scp_win
            events.extend(check_scp_win(self))
        else:
            for player in self.state.players.values():
                if player.life <= 0 and not player.has_lost:
                    events.extend(self.emit(Event(
                        type=EventType.PLAYER_LOSES,
                        payload={'player': player.id, 'reason': 'life'}
                    )))

        # Check creature toughness
        battlefield_key = 'battlefield'
        if battlefield_key in self.state.zones:
            for obj_id in list(self.state.zones[battlefield_key].objects):
                if obj_id not in self.state.objects:
                    continue

                obj = self.state.objects[obj_id]

                if not is_creature(obj, self.state):
                    continue

                toughness = get_toughness(obj, self.state)

                # Zero or less toughness
                if toughness <= 0:
                    events.extend(self.emit(Event(
                        type=EventType.OBJECT_DESTROYED,
                        payload={'object_id': obj_id, 'reason': 'zero_toughness'}
                    )))
                    continue

                # Lethal damage
                if obj.state.damage >= toughness:
                    events.extend(self.emit(Event(
                        type=EventType.OBJECT_DESTROYED,
                        payload={'object_id': obj_id, 'reason': 'lethal_damage'},
                        source=obj.state.last_damage_source,
                    )))

        # W15: planeswalker zero-loyalty SBA + legend rule (CR 704.5j) SBA.
        from .turn import (
            check_planeswalker_zero_loyalty_sbas,
            check_legend_rule_sbas,
            tokens_cease,
        )
        tokens_cease(self.state)
        events.extend(check_planeswalker_zero_loyalty_sbas(self.state, self.pipeline))
        events.extend(check_legend_rule_sbas(self.state, self.pipeline))

        return events

    def _setup_system_interceptors(self):
        """Set up built-in system interceptors."""
        self._setup_shared_zones()
        # System interceptors (generic rules glue that card files rely on).

        # -----------------------------------------------------------------
        # FLICKER: exile an object, then return it at the beginning of the
        # next end step (under its owner's control).
        # -----------------------------------------------------------------
        def _flicker_filter(event: Event, state: GameState) -> bool:
            return event.type == EventType.FLICKER

        def _flicker_handler(event: Event, state: GameState) -> InterceptorResult:
            object_id = event.payload.get("object_id")
            if not object_id or object_id not in state.objects:
                return InterceptorResult(action=InterceptorAction.PASS)

            obj = state.objects[object_id]
            if obj.zone != ZoneType.BATTLEFIELD:
                return InterceptorResult(action=InterceptorAction.PASS)

            with_flying_counter = bool(event.payload.get("with_flying_counter"))

            # Register a one-shot delayed return at the beginning of the next end step.
            return_interceptor_id = new_id()

            def _return_filter(e: Event, s: GameState) -> bool:
                return e.type == EventType.PHASE_START and e.payload.get("phase") == "end_step"

            def _return_handler(e: Event, s: GameState) -> InterceptorResult:
                returning = s.objects.get(object_id)
                if not returning or returning.zone != ZoneType.EXILE:
                    return InterceptorResult(action=InterceptorAction.PASS)

                # MTG: returns under its owner's control.
                returning.controller = returning.owner

                payload = {
                    "object_id": object_id,
                    "from_zone_type": ZoneType.EXILE,
                    "to_zone_type": ZoneType.BATTLEFIELD,
                }
                if with_flying_counter:
                    payload["counters"] = {"flying": 1}

                return InterceptorResult(
                    action=InterceptorAction.REACT,
                    new_events=[Event(type=EventType.ZONE_CHANGE, payload=payload, source=event.source)],
                )

            self.register_interceptor(
                Interceptor(
                    id=return_interceptor_id,
                    source=event.source or object_id,
                    controller=obj.controller,
                    priority=InterceptorPriority.REACT,
                    filter=_return_filter,
                    handler=_return_handler,
                    duration="forever",
                    uses_remaining=1,
                )
            )

            # Exile now.
            exile_event = Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    "object_id": object_id,
                    "from_zone_type": ZoneType.BATTLEFIELD,
                    "to_zone_type": ZoneType.EXILE,
                },
                source=event.source,
            )
            return InterceptorResult(action=InterceptorAction.REACT, new_events=[exile_event])

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.REACT,
                filter=_flicker_filter,
                handler=_flicker_handler,
                duration="forever",
            )
        )

        # When a spell has already been countered, suppress subsequent effect
        # events from that same spell source.
        def _countered_spell_source_filter(event: Event, state: GameState) -> bool:
            blocked = getattr(state, "countered_spell_sources", None)
            if not blocked:
                return False
            source_id = event.source
            if not source_id or source_id not in blocked:
                return False
            # Keep cast marker events visible in the log for tests/debugging.
            if event.type in {EventType.CAST, EventType.SPELL_CAST, EventType.SPELL_COUNTERED}:
                return False
            return True

        def _countered_spell_source_handler(event: Event, state: GameState) -> InterceptorResult:
            return InterceptorResult(action=InterceptorAction.PREVENT)

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.PREVENT,
                filter=_countered_spell_source_filter,
                handler=_countered_spell_source_handler,
                duration="forever",
            )
        )

        # -----------------------------------------------------------------
        # BOUNCE: return a permanent to its owner's hand.
        # Many card files express this as EventType.BOUNCE rather than a direct
        # ZONE_CHANGE, so normalize here.
        # -----------------------------------------------------------------
        def _bounce_filter(event: Event, state: GameState) -> bool:
            return event.type == EventType.BOUNCE

        def _bounce_handler(event: Event, state: GameState) -> InterceptorResult:
            object_id = event.payload.get("object_id")
            if not object_id or object_id not in state.objects:
                return InterceptorResult(action=InterceptorAction.PASS)

            obj = state.objects[object_id]
            return InterceptorResult(
                action=InterceptorAction.TRANSFORM,
                transformed_event=Event(
                    type=EventType.ZONE_CHANGE,
                    payload={
                        "object_id": object_id,
                        "from_zone_type": obj.zone,
                        "to_zone_type": ZoneType.HAND,
                        "to_zone": f"hand_{obj.owner}",
                    },
                    source=event.source,
                    controller=event.controller,
                ),
            )

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.TRANSFORM,
                filter=_bounce_filter,
                handler=_bounce_handler,
                duration="forever",
            )
        )

        # -----------------------------------------------------------------
        # Legacy event aliases used by some card scripts.
        # Normalize to core engine events so standard trigger helpers fire.
        # -----------------------------------------------------------------
        def _destroy_filter(event: Event, state: GameState) -> bool:
            return event.type == EventType.DESTROY

        def _destroy_handler(event: Event, state: GameState) -> InterceptorResult:
            object_id = (
                event.payload.get("object_id")
                or event.payload.get("target")
                or event.payload.get("target_id")
            )
            if not object_id:
                return InterceptorResult(action=InterceptorAction.PASS)
            return InterceptorResult(
                action=InterceptorAction.TRANSFORM,
                transformed_event=Event(
                    type=EventType.OBJECT_DESTROYED,
                    payload={"object_id": object_id, "reason": event.payload.get("reason", "destroy")},
                    source=event.source,
                    controller=event.controller,
                ),
            )

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.TRANSFORM,
                filter=_destroy_filter,
                handler=_destroy_handler,
                duration="forever",
            )
        )

        def _sacrifice_filter(event: Event, state: GameState) -> bool:
            return event.type == EventType.SACRIFICE

        def _sacrifice_handler(event: Event, state: GameState) -> InterceptorResult:
            object_id = (
                event.payload.get("object_id")
                or event.payload.get("target")
                or event.payload.get("target_id")
            )
            if not object_id or object_id not in state.objects:
                return InterceptorResult(action=InterceptorAction.PASS)

            obj = state.objects[object_id]
            return InterceptorResult(
                action=InterceptorAction.TRANSFORM,
                transformed_event=Event(
                    type=EventType.ZONE_CHANGE,
                    payload={
                        "object_id": object_id,
                        "from_zone_type": obj.zone,
                        "to_zone_type": ZoneType.GRAVEYARD,
                        "to_zone": f"graveyard_{obj.owner}",
                        "reason": event.payload.get("reason", "sacrifice"),
                    },
                    source=event.source,
                    controller=event.controller,
                ),
            )

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.TRANSFORM,
                filter=_sacrifice_filter,
                handler=_sacrifice_handler,
                duration="forever",
            )
        )

        # "Can't block" is commonly expressed as a dedicated event in some sets.
        # Normalize into a temporary keyword grant so combat rules pick it up.
        def _cant_block_filter(event: Event, state: GameState) -> bool:
            return event.type == EventType.CANT_BLOCK

        def _cant_block_handler(event: Event, state: GameState) -> InterceptorResult:
            object_id = event.payload.get("object_id")
            duration = event.payload.get("duration", "end_of_turn")
            if not object_id:
                return InterceptorResult(action=InterceptorAction.PASS)
            return InterceptorResult(
                action=InterceptorAction.TRANSFORM,
                transformed_event=Event(
                    type=EventType.GRANT_KEYWORD,
                    payload={
                        "object_id": object_id,
                        "keyword": "cant_block",
                        "duration": duration,
                    },
                    source=event.source,
                    controller=event.controller,
                ),
            )

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.TRANSFORM,
                filter=_cant_block_filter,
                handler=_cant_block_handler,
                duration="forever",
            )
        )

        # Counterspell glue: some card scripts emit COUNTER_SPELL* events.
        def _counter_spell_filter(event: Event, state: GameState) -> bool:
            return event.type in {
                EventType.COUNTER,
                EventType.COUNTER_SPELL,
                EventType.COUNTER_SPELL_UNLESS_PAY,
            }

        def _stack_item_for(spell_id: str):
            """The stack item a counter or uncounterable effect names: first the
            item whose card is ``spell_id``; then a spell or activated ability
            whose source is; then the item whose own id is. A triggered ability
            has no card and is never found by its source, so a trigger whose
            source is the named spell (a cast trigger) is not taken for it."""
            items = list(self.stack.items)
            for item in items:
                if getattr(item, "card_id", None) == spell_id:
                    return item
            for item in items:
                if isinstance(item, StackItem) and item.source_id == spell_id:
                    return item
            return next((item for item in items if item.id == spell_id), None)

        def _counter_spell_handler(event: Event, state: GameState) -> InterceptorResult:
            spell_id = (
                event.payload.get("spell_id")
                or event.payload.get("object_id")
                or event.payload.get("target")
                or event.payload.get("target_id")
            )
            stack_item = _stack_item_for(spell_id) if spell_id else None
            if stack_item is None:
                return InterceptorResult(action=InterceptorAction.PASS)
            counter_events = self.stack.counter(stack_item.id, reason=event.payload.get("reason", "countered"))
            return InterceptorResult(action=InterceptorAction.REACT, new_events=counter_events)

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.REACT,
                filter=_counter_spell_filter,
                handler=_counter_spell_handler,
                duration="forever",
            )
        )

        # Uncounterable glue: "Target spell can't be countered" card scripts emit
        # a MAKE_UNCOUNTERABLE event naming a spell-zone object. We flip the
        # matching stack item's can_be_countered flag, which StackManager.counter()
        # already honors. PASS (not consume) so the event still reaches any
        # downstream listeners; this never affects spells that aren't targeted.
        def _make_uncounterable_filter(event: Event, state: GameState) -> bool:
            return event.type == EventType.MAKE_UNCOUNTERABLE

        def _make_uncounterable_handler(event: Event, state: GameState) -> InterceptorResult:
            spell_id = (
                event.payload.get("spell_id")
                or event.payload.get("object_id")
                or event.payload.get("target")
                or event.payload.get("target_id")
            )
            stack_item = _stack_item_for(spell_id) if spell_id else None
            if stack_item is not None:
                stack_item.can_be_countered = False
            return InterceptorResult(action=InterceptorAction.PASS)

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.REACT,
                filter=_make_uncounterable_filter,
                handler=_make_uncounterable_handler,
                duration="forever",
            )
        )

        # Fight glue: two creatures deal damage equal to their power to each other.
        def _fight_filter(event: Event, state: GameState) -> bool:
            return event.type == EventType.FIGHT

        def _fight_handler(event: Event, state: GameState) -> InterceptorResult:
            c1 = event.payload.get("creature1") or event.payload.get("attacker")
            c2 = event.payload.get("creature2") or event.payload.get("defender")
            if not c1 or not c2:
                return InterceptorResult(action=InterceptorAction.PASS)

            o1 = state.objects.get(c1)
            o2 = state.objects.get(c2)
            if not o1 or not o2:
                return InterceptorResult(action=InterceptorAction.PASS)
            if o1.zone != ZoneType.BATTLEFIELD or o2.zone != ZoneType.BATTLEFIELD:
                return InterceptorResult(action=InterceptorAction.PASS)

            p1 = get_power(o1, state)
            p2 = get_power(o2, state)

            return InterceptorResult(
                action=InterceptorAction.REACT,
                new_events=[
                    Event(
                        type=EventType.DAMAGE,
                        payload={"target": c2, "amount": p1, "is_combat": False, "source": c1},
                        source=c1,
                        controller=o1.controller,
                    ),
                    Event(
                        type=EventType.DAMAGE,
                        payload={"target": c1, "amount": p2, "is_combat": False, "source": c2},
                        source=c2,
                        controller=o2.controller,
                    ),
                ],
            )

        self.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.REACT,
                filter=_fight_filter,
                handler=_fight_handler,
                duration="forever",
            )
        )

        # Mode-specific system interceptors (HS: Divine Shield + Immune).
        self.mode_adapter.register_system_interceptors(self)

        # Turn-state primitive trackers + coin flip observer.
        # See src/engine/turn_state.py for details. Wired here so any Game
        # instance gets the trackers automatically.
        from .turn_state import register_turn_state_tracker
        register_turn_state_tracker(self)

        # EOE Void mechanic — see src/engine/void.py.
        from .void import register_void_tracker
        register_void_tracker(self)

        # EOE Station mechanic — see src/engine/eoe_mechanics.py.
        # Registers STATION_ACTIVATE / STATION_CHARGE / STATION_THRESHOLD_REACHED
        # event handlers as REACT system interceptors.
        from .eoe_mechanics import register_eoe_station_handlers
        register_eoe_station_handlers(self)

        # EOE Lander mechanic — see src/engine/lander.py.
        from .lander import register_lander_tracker
        register_lander_tracker(self)

        # Phase 3 attach mechanic — leaves-battlefield cleanup interceptor.
        # ATTACH/UNATTACH pipeline handlers are merged into EVENT_HANDLERS.
        # See src/engine/attach.py.
        from .attach import register_attach_cleanup
        register_attach_cleanup(self.state)

    # =========================================================================
    # Game Flow Methods
    # =========================================================================

    async def start_game(self) -> None:
        """
        Initialize and start the game.

        Call this after adding players and setting up decks.
        """
        player_ids = list(self.state.players.keys())

        # YGO: the session-driven setup has already ordered turns; bail out.
        if self.mode_adapter.skips_turn_order_setup():
            return

        # Give the adapter a chance to reorder (HS randomizes).
        player_ids = self.mode_adapter.shuffle_turn_order(player_ids)
        self.turn_manager.set_turn_order(player_ids)

        # PKM: session's turn_manager.setup_game() has already drawn hands etc.
        if self.mode_adapter.delegates_start_to_session():
            return

        # Adapter may handle starting hands (HS). Otherwise run MTG's London Mulligan.
        if not await self.mode_adapter.setup_starting_hands(self, player_ids):
            for player_id in player_ids:
                await self._resolve_mulligans(player_id)

        await self.turn_manager.start_game()

    async def _resolve_mulligans(self, player_id: str) -> None:
        """The London mulligan for one player, a synchronous step at a time
        (the Magic port's driver takes the same steps, ``src/ai/mtg/port.py``).

        Deal ``opening_hand_size``; ask keep or mulligan (``get_mulligan_decision``,
        awaited when it returns an awaitable, else ``_default_mulligan_decision``);
        on a mulligan shuffle the hand back and deal again, at most
        ``max_mulligans`` times. After a keep with N mulligans taken, N hand cards
        (all of them, from a hand of fewer) go to the bottom: those
        ``get_mulligan_bottom(player_id, N)`` names (awaited likewise; a handler
        the session sets), else the default pick.
        """
        import inspect

        async def answer(result):
            return await result if inspect.isawaitable(result) else result

        taken = 0
        max_mulligans = max(1, getattr(self.state, "max_mulligans", 7))
        while taken < max_mulligans:
            self._mulligan_deal(player_id)
            if self.get_mulligan_decision:
                keep = await answer(self.get_mulligan_decision(player_id, self.get_hand(player_id), taken))
            else:
                keep = self._default_mulligan_decision(self.get_hand(player_id), taken)
            if keep:
                due = min(taken, len(self.get_hand(player_id)))
                ask = getattr(self, "get_mulligan_bottom", None)
                if due and ask is not None:
                    picked = list(await answer(ask(player_id, due)))
                    if len(picked) != due:
                        raise ValueError(f"{due} cards go to the bottom after {taken} mulligans, not {len(picked)}")
                    self._put_hand_cards_on_bottom(player_id, picked)
                elif due:
                    self._put_hand_cards_on_bottom(player_id, self._mulligan_default_bottom(player_id, due))
                return
            self._mulligan_take(player_id)
            taken += 1

    def _mulligan_deal(self, player_id: str) -> None:
        """Deal a mulligan's hand: ``opening_hand_size`` cards from the library."""
        self.draw_cards(player_id, self.state.opening_hand_size)

    def _mulligan_take(self, player_id: str) -> None:
        """Take a mulligan: the hand is shuffled back into the library."""
        self._shuffle_hand_into_library(player_id)

    def _default_mulligan_decision(self, hand: list[GameObject], mulligan_count: int) -> bool:
        """Default mulligan logic: keep hands with 2-5 lands."""
        if mulligan_count >= 4:
            # Keep anything at 3 cards or fewer
            return True

        land_count = sum(1 for card in hand if CardType.LAND in card.characteristics.types)

        # Keep hands with 2-5 lands
        if 2 <= land_count <= 5:
            return True

        return False

    def _shuffle_hand_into_library(self, player_id: str) -> None:
        """Shuffle a player's hand back into their library."""
        hand_key = f"hand_{player_id}"
        library_key = f"library_{player_id}"

        hand = self.state.zones.get(hand_key)
        library = self.state.zones.get(library_key)

        if hand and library:
            # Move all cards from hand to library, updating per-object zone metadata.
            for oid in hand.objects:
                obj = self.state.objects.get(oid)
                if obj:
                    obj.zone = ZoneType.LIBRARY
                    obj.entered_zone_at = self.state.timestamp

            library.objects.extend(hand.objects)
            hand.objects.clear()
            _get_rng(self.state).shuffle(library.objects)

    def _put_cards_on_bottom(self, player_id: str, count: int) -> None:
        """Put ``count`` of the player's hand cards on the bottom of their
        library, the default pick (``_mulligan_default_bottom``)."""
        self._put_hand_cards_on_bottom(player_id, self._mulligan_default_bottom(player_id, count))

    def _mulligan_default_bottom(self, player_id: str, count: int) -> list[str]:
        """The ``count`` hand cards a bot puts on the bottom after a mulligan:
        lands when the hand holds more than three, else the costliest spells."""
        hand = self.state.zones.get(f"hand_{player_id}")
        library = self.state.zones.get(f"library_{player_id}")
        if not hand or not library or count <= 0:
            return []

        hand_cards = [self.state.objects[oid] for oid in hand.objects if oid in self.state.objects]

        # Score cards (lower = bottom first)
        # Lands are medium, cheap spells are good, expensive spells go to bottom
        def card_score(card: GameObject) -> float:
            if CardType.LAND in card.characteristics.types:
                # Count lands in hand
                land_count = sum(1 for c in hand_cards if CardType.LAND in c.characteristics.types)
                if land_count > 3:
                    return -10  # Too many lands, bottom them
                return 5  # Keep lands

            # Non-land: score by CMC (lower CMC = higher score)
            cmc = card.characteristics.mana_cost.count('{')
            return 10 - cmc

        # Sort by score, take the worst ones
        hand_cards.sort(key=card_score)
        return [card.id for card in hand_cards[:count]]

    def _put_hand_cards_on_bottom(self, player_id: str, card_ids: list[str]) -> None:
        """Move exactly ``card_ids`` from the player's hand to the bottom of
        their library, in that order. A card not in the hand, or named twice,
        is refused (``ValueError``) and nothing moves."""
        if not card_ids:
            return
        hand = self.state.zones.get(f"hand_{player_id}")
        library = self.state.zones.get(f"library_{player_id}")
        if hand is None or library is None:
            raise ValueError(f"{player_id} has no hand or library")
        missing = [oid for oid in card_ids if oid not in hand.objects]
        if missing or len(set(card_ids)) != len(card_ids):
            raise ValueError(f"not cards of {player_id}'s hand, or named twice: {card_ids}")
        for oid in card_ids:
            card = self.state.objects[oid]
            hand.objects.remove(oid)
            # Library top is index 0 (DRAW pops 0), so bottom is the end.
            library.objects.append(oid)
            card.zone = ZoneType.LIBRARY
            card.entered_zone_at = self.state.timestamp

    async def run_game(self) -> str:
        """
        Run the game until completion.

        Returns the winning player's ID, or None for a draw.
        """
        while not self.is_game_over():
            await self.turn_manager.run_turn()

        return self.get_winner()

    async def run_turn(self, player_id: str = None) -> list[Event]:
        """Run a single turn."""
        return await self.turn_manager.run_turn(player_id)

    def is_game_over(self) -> bool:
        """Check if the game is over."""
        alive_players = [p for p in self.state.players.values() if not p.has_lost]
        return len(alive_players) <= 1

    def get_winner(self) -> Optional[str]:
        """Get the winning player's ID, or None for draw/ongoing."""
        alive = [p for p in self.state.players.values() if not p.has_lost]
        if len(alive) == 1:
            return alive[0].id
        return None

    def is_draw(self) -> bool:
        """Check if the game ended in a draw (all players lost)."""
        if not self.is_game_over():
            return False
        alive = [p for p in self.state.players.values() if not p.has_lost]
        return len(alive) == 0

    # =========================================================================
    # Hearthstone Actions
    # =========================================================================

    async def use_hero_power(self, player_id: str, target_id: str = None) -> bool:
        """Use a player's hero power (``hearthstone_play.use_hero_power``); False when refused."""
        from .hearthstone_play import use_hero_power
        return use_hero_power(self, player_id, target_id).ok

    async def attune_card(self, player_id: str, card_id: str) -> bool:
        """
        Convert a card in hand into a persistent mana source (variant mechanic).

        Expected player fields (attached by variants):
        - manual_mana_growth: bool
        - attunements_per_turn: int
        - attunements_this_turn: int
        - variant_resources: dict[str, int]
        """
        player = self.state.players.get(player_id)
        if not player:
            return False

        # Only the active player can attune on their turn.
        active_player = self.get_active_player()
        if active_player is None and hasattr(self.turn_manager, "turn_order") and self.turn_manager.turn_order:
            idx = getattr(self.turn_manager, "current_player_index", 0) % len(self.turn_manager.turn_order)
            active_player = self.turn_manager.turn_order[idx]
        if active_player != player_id:
            return False

        hand = self.state.zones.get(f"hand_{player_id}")
        if not hand or card_id not in hand.objects:
            return False

        per_turn = int(getattr(player, "attunements_per_turn", 1) or 1)
        used = int(getattr(player, "attunements_this_turn", 0) or 0)
        if used >= per_turn:
            return False

        card = self.state.objects.get(card_id)
        if not card:
            return False

        zone_event = Event(
            type=EventType.ZONE_CHANGE,
            payload={
                "object_id": card_id,
                "from_zone": f"hand_{player_id}",
                "from_zone_type": ZoneType.HAND,
                "to_zone": "exile",
                "to_zone_type": ZoneType.EXILE,
            },
            source=card_id,
        )
        self.pipeline.emit(zone_event)
        if zone_event.status == EventStatus.PREVENTED:
            return False

        # Variant manual ramp: attuning grows and refills one crystal immediately.
        if player.mana_crystals < 10:
            player.mana_crystals += 1
        player.mana_crystals_available = min(player.mana_crystals, player.mana_crystals_available + 1)
        player.attunements_this_turn = used + 1

        resources = getattr(player, "variant_resources", None)
        if not isinstance(resources, dict):
            resources = {}

        attune_color = self._choose_attune_color(player, card)
        if attune_color:
            resources[attune_color] = int(resources.get(attune_color, 0)) + 1
        player.variant_resources = resources

        return True

    def _choose_attune_color(self, player: Player, card: GameObject) -> Optional[str]:
        """
        Resolve which color shard this card should grant when attuned.

        Priority:
        1. Card-defined `aether_attune_colors` (list[str])
        2. Card `characteristics.colors` mapped to tri-color shard names
        """
        options: list[str] = []

        if card.card_def is not None:
            raw = getattr(card.card_def, "aether_attune_colors", None)
            if isinstance(raw, (list, tuple, set)):
                for value in raw:
                    if isinstance(value, str):
                        key = value.strip().lower()
                        if key:
                            options.append(key)

        if not options:
            mapping = {
                Color.BLUE: "azure",
                Color.RED: "ember",
                Color.GREEN: "verdant",
            }
            for color in card.characteristics.colors:
                mapped = mapping.get(color)
                if mapped:
                    options.append(mapped)

        if not options:
            return None

        resources = getattr(player, "variant_resources", None)
        if not isinstance(resources, dict):
            resources = {}

        # If multiple choices are available, auto-balance toward the lowest count.
        options = sorted(set(options))
        return min(options, key=lambda name: (int(resources.get(name, 0)), name))

    # =========================================================================
    # Player Setup
    # =========================================================================

    def set_ai_player(self, player_id: str) -> None:
        """Mark a player as AI-controlled."""
        self.priority_system.set_ai_player(player_id)
        # Also register with mode-specific turn managers.
        self.mode_adapter.register_ai_player(self, player_id)

    def set_human_action_handler(
        self,
        handler: Callable[[str, list[LegalAction]], asyncio.Future]
    ) -> None:
        """Set the handler for getting human player actions."""
        self.priority_system.get_human_action = handler

    def set_ai_action_handler(
        self,
        handler: Callable[[str, GameState, list[LegalAction]], PlayerAction]
    ) -> None:
        """Set the handler for AI player decisions."""
        self.priority_system.get_ai_action = handler

    def set_hearthstone_ai_handler(self, handler) -> None:
        """Set the Hearthstone AI handler for turn execution."""
        if hasattr(self.turn_manager, 'set_ai_handler'):
            self.turn_manager.set_ai_handler(handler)

    def set_attack_handler(
        self,
        handler: Callable[[str, list[str]], list[AttackDeclaration]]
    ) -> None:
        """Set the handler for getting attack declarations."""
        self.combat_manager.get_attack_declarations = handler

    def set_block_handler(
        self,
        handler: Callable[[str, list[AttackDeclaration], list[str]], list[BlockDeclaration]]
    ) -> None:
        """Set the handler for getting block declarations."""
        self.combat_manager.get_block_declarations = handler

    def set_mulligan_handler(
        self,
        handler: Callable[[str, list[GameObject], int], bool]
    ) -> None:
        """
        Set the handler for mulligan decisions.

        Handler receives: (player_id, hand_cards, mulligan_count)
        Returns: True to keep, False to mulligan
        """
        self.get_mulligan_decision = handler

    # =========================================================================
    # Deck Building
    # =========================================================================

    def add_card_to_library(
        self,
        player_id: str,
        card_def: 'CardDefinition',
        position: str = 'top'
    ) -> GameObject:
        """Add a card to a player's library."""
        obj = self.create_object(
            name=card_def.name,
            owner_id=player_id,
            zone=ZoneType.LIBRARY,
            characteristics=card_def.characteristics,
            card_def=card_def
        )

        # Position in library
        # create_object appends to the end of the zone list.
        # The draw handler pops from index 0 (top of library).
        # So end-of-list = bottom, beginning-of-list = top.
        library_key = f"library_{player_id}"
        library = self.state.zones.get(library_key)
        if library and position == 'top':
            # Move to top (index 0); create_object placed it at the end (bottom)
            library.objects.remove(obj.id)
            library.objects.insert(0, obj.id)

        return obj

    def add_to_deck(
        self,
        player_id: str,
        card_def: 'CardDefinition',
        position: str = 'top'
    ) -> GameObject:
        """Legacy alias used by older tests/helpers."""
        return self.add_card_to_library(player_id, card_def, position=position)

    def shuffle_library(self, player_id: str) -> None:
        """Shuffle a player's library with the game's RNG."""
        library = self.state.zones.get(f"library_{player_id}")
        if library:
            _get_rng(self.state).shuffle(library.objects)

    # =========================================================================
    # Mana Operations
    # =========================================================================

    def add_mana(
        self,
        player_id: str,
        color: ManaType,
        amount: int = 1
    ) -> None:
        """Add mana to a player's pool."""
        self.mana_system.produce_mana(player_id, color, amount)

    def can_pay_cost(self, player_id: str, cost_string: str) -> bool:
        """Check if a player can pay a mana cost."""
        cost = ManaCost.parse(cost_string)
        return self.mana_system.can_cast(player_id, cost)

    def pay_cost(self, player_id: str, cost_string: str) -> bool:
        """Pay a mana cost from a player's pool."""
        cost = ManaCost.parse(cost_string)
        return self.mana_system.pay_cost(player_id, cost)

    # =========================================================================
    # Spell Casting
    # =========================================================================

    def cast_spell(
        self,
        card_id: str,
        controller_id: str,
        targets: list[list[Target]] = None,
        x_value: int = 0
    ) -> StackItem:
        """Cast a spell and put it on the stack."""
        builder = SpellBuilder(self.state, self.stack)
        item = builder.cast_spell(
            card_id=card_id,
            controller_id=controller_id,
            targets=targets or [],
            x_value=x_value
        )
        self.stack.push(item)
        return item

    def resolve_stack(self) -> list[Event]:
        """Resolve the top item of the stack."""
        return self.stack.resolve_top()

    # =========================================================================
    # Targeting
    # =========================================================================

    def get_legal_targets(
        self,
        requirement: TargetRequirement,
        source: GameObject,
        controller_id: str
    ) -> list[str]:
        """Get all legal targets for a targeting requirement."""
        return self.targeting_system.get_legal_targets(
            requirement, source, controller_id
        )

    # =========================================================================
    # Player Choice System
    # =========================================================================

    def create_choice(
        self,
        choice_type: str,
        player_id: str,
        prompt: str,
        options: list,
        source_id: str,
        min_choices: int = 1,
        max_choices: int = 1,
        callback_data: dict = None
    ) -> PendingChoice:
        """
        Create a pending choice that pauses the game for player input.

        Args:
            choice_type: Type of choice ("modal", "target", "scry", "surveil", "order", "discard")
            player_id: ID of the player who must make the choice
            prompt: Human-readable prompt for the UI
            options: List of valid choices (card IDs, mode indices, etc.)
            source_id: ID of the card/ability requesting the choice
            min_choices: Minimum number of choices required (default 1)
            max_choices: Maximum number of choices allowed (default 1)
            callback_data: Additional data needed to resume after choice

        Returns:
            The created PendingChoice object

        Example usage:
            # Modal spell
            choice = game.create_choice(
                choice_type="modal",
                player_id=controller_id,
                prompt="Choose one:",
                options=[
                    {"index": 0, "text": "Target creature gets +2/+2"},
                    {"index": 1, "text": "Target creature gets flying"}
                ],
                source_id=spell_id,
                min_choices=1,
                max_choices=1
            )

            # Scry 2
            choice = game.create_choice(
                choice_type="scry",
                player_id=controller_id,
                prompt="Scry 2 - choose cards to put on bottom",
                options=top_card_ids,  # IDs of cards being scryed
                source_id=source_id,
                min_choices=0,
                max_choices=2,
                callback_data={"scry_count": 2}
            )
        """
        if self.state.pending_choice is not None:
            raise ValueError("Cannot create choice while another choice is pending")

        choice = PendingChoice(
            choice_type=choice_type,
            player=player_id,
            prompt=prompt,
            options=options,
            source_id=source_id,
            min_choices=min_choices,
            max_choices=max_choices,
            callback_data=callback_data or {}
        )

        self.state.pending_choice = choice
        return choice

    def submit_choice(self, choice_id: str, player_id: str, selected: list) -> tuple[bool, str, list[Event]]:
        """
        Submit a player's choice and continue game resolution.

        Args:
            choice_id: ID of the pending choice being answered
            player_id: ID of the player submitting the choice
            selected: List of selected options

        Returns:
            (success, error_message, resulting_events)
        """
        choice = self.state.pending_choice
        if choice is None:
            return False, "No pending choice", []

        if choice.id != choice_id:
            return False, f"Choice ID mismatch: expected {choice.id}", []

        if choice.player != player_id:
            return False, f"Not your choice to make", []

        # Validate the selection
        is_valid, error = choice.validate_selection(selected)
        if not is_valid:
            return False, error, []

        # Clear the pending choice
        self.state.pending_choice = None

        # OTJ: detect "you committed a crime" when targets resolve. Done
        # before effect events so CRIME_COMMITTED is observed in turn order.
        from .crime import check_targets_for_crime
        crime_events = []
        if choice.choice_type in {"target", "target_with_callback"}:
            crime_events = check_targets_for_crime(choice, selected, self.state)

        # Process the choice based on type
        events = self._process_choice(choice, selected)

        # Emit all resulting events through the pipeline
        # This ensures effects like damage, destroy, etc. actually happen
        all_processed = []
        for event in crime_events + events:
            processed = self.emit(event)
            all_processed.extend(processed)

        return True, "", all_processed

    def _process_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """
        Process a completed choice and return resulting events.

        This is the core dispatch for different choice types.
        """
        events: list[Event] = []

        # Some choices include an explicit handler (closures from card scripts,
        # engine systems like TARGET_REQUIRED, etc.). Prefer it over the built-in
        # choice_type dispatch so custom behavior works even for standard types
        # like "target"/"discard"/"sacrifice".
        #
        # Exception: divide_allocation has a special input format that we normalize
        # before calling the handler.
        if choice.choice_type == "divide_allocation":
            return self._process_divide_allocation_choice(choice, selected)

        # modal_with_targeting also needs special handling.
        if choice.choice_type == "modal_with_targeting":
            return self._process_modal_with_targeting_choice(choice, selected)

        handler = choice.callback_data.get('handler')
        if handler:
            return faults.effect(self.state, choice.source_id, "ability", handler, choice, selected, self.state)

        if choice.choice_type == "modal":
            # Modal spell - selected contains mode indices
            events = self._process_modal_choice(choice, selected)

        elif choice.choice_type == "target":
            # Target selection - selected contains target IDs
            events = self._process_target_choice(choice, selected)

        elif choice.choice_type == "scry":
            # Scry - selected contains card IDs to put on bottom
            events = self._process_scry_choice(choice, selected)

        elif choice.choice_type == "surveil":
            # Surveil - selected contains card IDs to put in graveyard
            events = self._process_surveil_choice(choice, selected)

        elif choice.choice_type == "order":
            # Order cards - selected is the ordered list
            events = self._process_order_choice(choice, selected)

        elif choice.choice_type == "discard":
            # Discard - selected contains card IDs to discard
            events = self._process_discard_choice(choice, selected)

        elif choice.choice_type == "sacrifice":
            # Sacrifice - selected contains permanent IDs to sacrifice
            events = self._process_sacrifice_choice(choice, selected)

        elif choice.choice_type == "may":
            # "You may" - selected is [True] or [False]
            events = self._process_may_choice(choice, selected)

        return events

    def _process_modal_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """Process a modal spell choice."""
        # Store the selected modes in callback_data for the spell's resolve function
        # The actual effect happens when the spell resolves
        callback_data = choice.callback_data
        callback_data['selected_modes'] = selected
        return []  # Modal choice just stores selection, spell handles resolution

    def _process_target_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """Process target selection."""
        # Store targets for the spell/ability to use
        callback_data = choice.callback_data
        callback_data['selected_targets'] = selected
        return []

    def _process_scry_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """
        Process scry choice - put selected cards on bottom, rest stay on top.

        selected: card IDs to put on bottom
        """
        player_id = choice.player
        library_key = f"library_{player_id}"
        library = self.state.zones.get(library_key)

        if not library:
            return []

        scry_count = choice.callback_data.get('scry_count', len(choice.options))
        # Be robust: only reorder cards that are still in the library.
        cards_being_scryed = [
            cid for cid in choice.options[:scry_count]
            if cid in library.objects
        ]

        # Cards to put on bottom (in order selected)
        bottom_cards = [cid for cid in selected if cid in cards_being_scryed]

        # Cards to keep on top (original order)
        top_cards = [cid for cid in cards_being_scryed if cid not in bottom_cards]

        # Rebuild library: top cards at index 0 (top), then rest, then bottom cards at end
        # Library convention: index 0 = top (drawn first), last index = bottom (drawn last)
        new_library = []

        # Add top cards first (they'll be on top - drawn first)
        new_library.extend(top_cards)

        # Add remaining library cards (excluding scryed cards)
        for cid in library.objects:
            if cid not in cards_being_scryed:
                new_library.append(cid)

        # Add bottom cards last (they'll be at the bottom - drawn last)
        new_library.extend(bottom_cards)

        library.objects = new_library

        return [Event(
            type=EventType.SCRY,
            payload={
                'player': player_id,
                'count': scry_count,
                'to_bottom': len(bottom_cards),
                'to_top': len(top_cards)
            },
            source=choice.source_id
        )]

    def _process_surveil_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """
        Process surveil choice - put selected cards in graveyard, rest on top.

        selected: card IDs to put in graveyard
        """
        player_id = choice.player
        library_key = f"library_{player_id}"
        graveyard_key = f"graveyard_{player_id}"

        library = self.state.zones.get(library_key)
        graveyard = self.state.zones.get(graveyard_key)

        if not library or not graveyard:
            return []

        surveil_count = choice.callback_data.get('surveil_count', len(choice.options))
        cards_being_surveiled = choice.options[:surveil_count]

        # Cards to put in graveyard
        graveyard_cards = [cid for cid in selected if cid in cards_being_surveiled]

        # Cards to keep on top
        top_cards = [cid for cid in cards_being_surveiled if cid not in graveyard_cards]

        # Move graveyard cards
        for cid in graveyard_cards:
            if cid in library.objects:
                library.objects.remove(cid)
                graveyard.objects.append(cid)
                # Update object zone
                obj = self.state.objects.get(cid)
                if obj:
                    obj.zone = ZoneType.GRAVEYARD
                    enter_graveyard(obj, self.state)

        # Ensure top cards are at the top of library (index 0 = top)
        # Insert in reverse order so they maintain their original relative order at the top
        for cid in reversed(top_cards):
            if cid in library.objects:
                library.objects.remove(cid)
                library.objects.insert(0, cid)

        return [Event(
            type=EventType.SURVEIL,
            payload={
                'player': player_id,
                'count': surveil_count,
                'to_graveyard': len(graveyard_cards),
                'to_top': len(top_cards)
            },
            source=choice.source_id
        )]

    def _process_order_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """
        Process card ordering choice (e.g., for putting cards on top in specific order).

        selected: ordered list of card IDs
        """
        # The callback_data should specify where these cards go
        destination = choice.callback_data.get('destination', 'library_top')
        player_id = choice.player

        if destination == 'library_top':
            library_key = f"library_{player_id}"
            library = self.state.zones.get(library_key)
            if library:
                # Only operate on cards that are actually in the library to avoid
                # corrupting zone bookkeeping.
                ordered = [cid for cid in selected if cid in library.objects]
                # Remove cards from their current position
                for cid in ordered:
                    if cid in library.objects:
                        library.objects.remove(cid)
                # Add in order (first selected = deepest, last = top)
                library.objects.extend(ordered)

        return []

    def _process_discard_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """Process discard choice."""
        events = []
        for card_id in selected:
            events.append(Event(
                type=EventType.DISCARD,
                payload={
                    'player': choice.player,
                    'object_id': card_id
                },
                source=choice.source_id
            ))
        return events

    def _process_sacrifice_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """Process sacrifice choice."""
        events = []
        for permanent_id in selected:
            events.append(Event(
                type=EventType.SACRIFICE,
                payload={
                    'player': choice.player,
                    'object_id': permanent_id
                },
                source=choice.source_id
            ))
        return events

    def _process_may_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """Process a 'you may' choice."""
        # selected should be [True] or [False]
        chose_yes = selected and selected[0] is True

        if chose_yes and 'yes_handler' in choice.callback_data:
            handler = choice.callback_data['yes_handler']
            return faults.effect(self.state, choice.source_id, "ability", handler, choice, self.state)

        if not chose_yes and 'no_handler' in choice.callback_data:
            handler = choice.callback_data['no_handler']
            return faults.effect(self.state, choice.source_id, "ability", handler, choice, self.state)

        return []

    def _process_divide_allocation_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """
        Process a divide_allocation choice.

        Args:
            selected: For divide_allocation, this should be a dict mapping target_id -> amount,
                      or a list of (target_id, amount) tuples.
        """
        # Normalize input - could be dict or list of tuples
        if isinstance(selected, dict):
            allocations = selected
        elif isinstance(selected, list) and len(selected) > 0:
            if isinstance(selected[0], tuple):
                allocations = dict(selected)
            elif isinstance(selected[0], dict):
                # List of {target_id: ..., amount: ...} dicts
                allocations = {item.get('target_id') or item.get('id'): item.get('amount', 0)
                               for item in selected}
            else:
                # Fallback: assume it's already a dict
                allocations = selected[0] if isinstance(selected[0], dict) else {}
        else:
            return []

        # Use the handler from callback_data
        handler = choice.callback_data.get('handler')
        if handler:
            return handler(choice, allocations, self.state)

        return []

    def _process_modal_with_targeting_choice(self, choice: PendingChoice, selected: list) -> list[Event]:
        """
        Process a modal_with_targeting choice.

        After mode selection, creates TARGET_REQUIRED events for modes that need targeting,
        or executes non-targeting modes directly.

        Args:
            selected: List of selected mode indices
        """
        modes = choice.callback_data.get('modes', [])
        source_id = choice.source_id

        events = []

        for mode_idx in selected:
            # Convert string index to int (choices come as strings)
            mode_idx = int(mode_idx)
            if mode_idx < 0 or mode_idx >= len(modes):
                continue

            mode = modes[mode_idx]

            if mode.get('requires_targeting'):
                # Create TARGET_REQUIRED for this mode
                events.append(Event(
                    type=EventType.TARGET_REQUIRED,
                    payload={
                        'source': source_id,
                        'controller': choice.player,
                        'effect': mode.get('effect'),
                        'effect_params': mode.get('effect_params', {}),
                        'effects': mode.get('effects'),  # For multi-effect modes
                        'target_filter': mode.get('target_filter', 'any'),
                        'min_targets': mode.get('min_targets', 1),
                        'max_targets': mode.get('max_targets', 1),
                        'optional': mode.get('optional', False),
                        'prompt': mode.get('text')
                    },
                    source=source_id
                ))
            else:
                # Non-targeting mode - execute directly
                mode_events = self._execute_mode_effect(mode, source_id, choice.player)
                events.extend(mode_events)

        return events

    def _execute_mode_effect(self, mode: dict, source_id: str, controller: str = None) -> list[Event]:
        """Execute a non-targeting mode effect directly."""
        effect = mode.get('effect')
        params = mode.get('effect_params', {})
        player_id = mode.get('controller') or controller or self.state.active_player

        events = []

        if effect == 'draw':
            amount = params.get('amount', 1)
            events.append(Event(
                type=EventType.DRAW,
                payload={'player': player_id, 'amount': amount},
                source=source_id
            ))

        elif effect == 'life_gain':
            amount = params.get('amount', 0)
            events.append(Event(
                type=EventType.LIFE_CHANGE,
                payload={'player': player_id, 'amount': amount},
                source=source_id
            ))

        elif effect == 'create_token':
            token = params.get('token', {})
            count = params.get('count', 1)
            events.append(Event(
                type=EventType.CREATE_TOKEN,
                payload={
                    'controller': player_id,
                    'token': token,
                    'count': count
                },
                source=source_id
            ))

        elif effect == 'mill':
            amount = params.get('amount', 1)
            target_player = params.get('target_player', player_id)
            events.append(Event(
                type=EventType.MILL,
                payload={'player': target_player, 'amount': amount},
                source=source_id
            ))

        elif effect == 'scry':
            amount = params.get('amount', 1)
            events.append(Event(
                type=EventType.SCRY,
                payload={'player': player_id, 'amount': amount, 'source_id': source_id},
                source=source_id
            ))

        return events

    def has_pending_choice(self) -> bool:
        """Check if the game is waiting for a player choice."""
        return self.state.has_pending_choice()

    def get_pending_choice(self) -> Optional[PendingChoice]:
        """Get the current pending choice, if any."""
        return self.state.pending_choice

    def get_pending_choice_for_player(self, player_id: str) -> Optional[PendingChoice]:
        """Get the pending choice if it's for this player."""
        return self.state.get_pending_choice_for_player(player_id)

    # =========================================================================
    # Game State Queries
    # =========================================================================

    def get_battlefield(self) -> list[GameObject]:
        """Get all permanents on the battlefield."""
        battlefield = self.state.zones.get('battlefield')
        if not battlefield:
            return []
        return [self.state.objects[oid] for oid in battlefield.objects
                if oid in self.state.objects]

    def get_hand(self, player_id: str) -> list[GameObject]:
        """Get cards in a player's hand."""
        hand_key = f"hand_{player_id}"
        hand = self.state.zones.get(hand_key)
        if not hand:
            return []
        return [self.state.objects[oid] for oid in hand.objects
                if oid in self.state.objects]

    def get_graveyard(self, player_id: str) -> list[GameObject]:
        """Get cards in a player's graveyard."""
        gy_key = f"graveyard_{player_id}"
        graveyard = self.state.zones.get(gy_key)
        if not graveyard:
            return []
        return [self.state.objects[oid] for oid in graveyard.objects
                if oid in self.state.objects]

    def get_library_size(self, player_id: str) -> int:
        """Get number of cards in a player's library."""
        library_key = f"library_{player_id}"
        library = self.state.zones.get(library_key)
        return len(library.objects) if library else 0

    def get_player(self, player_id: str) -> Optional[Player]:
        """Get a player by ID."""
        return self.state.players.get(player_id)

    def get_current_phase(self) -> Phase:
        """Get the current phase."""
        return self.turn_manager.phase

    def get_current_step(self) -> Step:
        """Get the current step."""
        return self.turn_manager.step

    def get_active_player(self) -> Optional[str]:
        """Get the active player's ID."""
        return self.turn_manager.active_player

    def get_priority_player(self) -> Optional[str]:
        """Get the player with priority."""
        return self.priority_system.priority_player

    # =========================================================================
    # Serialization for Network/UI
    # =========================================================================

    def get_game_state_for_player(self, player_id: str) -> dict:
        """
        Get the game state from a player's perspective.

        Hides hidden information (opponent's hand, library contents).
        """
        return {
            'turn_number': self.turn_manager.turn_number,
            'phase': self.turn_manager.phase.name,
            'step': self.turn_manager.step.name,
            'active_player': self.turn_manager.active_player,
            'priority_player': self.priority_system.priority_player,
            'players': {
                pid: {
                    'id': p.id,
                    'name': p.name,
                    'life': p.life,
                    'has_lost': p.has_lost,
                    'hand_size': len(self.get_hand(pid)),
                    'library_size': self.get_library_size(pid),
                }
                for pid, p in self.state.players.items()
            },
            'battlefield': [
                self._serialize_permanent(obj)
                for obj in self.get_battlefield()
            ],
            'stack': [
                self._serialize_stack_item(item)
                for item in self.stack.get_items()
            ],
            'hand': [
                self._serialize_card(obj)
                for obj in self.get_hand(player_id)
            ] if player_id else [],
            'graveyard': {
                pid: [
                    self._serialize_card(obj)
                    for obj in self.get_graveyard(pid)
                ]
                for pid in self.state.players
            },
            'legal_actions': [
                self._serialize_action(a)
                for a in self.priority_system.get_legal_actions(player_id)
            ] if player_id == self.priority_system.priority_player else [],
            'pending_choice': self._serialize_pending_choice(player_id),
        }

    def _serialize_permanent(self, obj: GameObject) -> dict:
        """Serialize a permanent for the client."""
        return {
            'id': obj.id,
            'name': obj.name,
            'controller': obj.controller,
            'owner': obj.owner,
            'types': [t.name for t in obj.characteristics.types],
            'subtypes': list(obj.characteristics.subtypes),
            'power': get_power(obj, self.state) if is_creature(obj, self.state) else None,
            'toughness': get_toughness(obj, self.state) if is_creature(obj, self.state) else None,
            'tapped': obj.state.tapped,
            'counters': dict(obj.state.counters),
            'damage': obj.state.damage,
        }

    def _serialize_card(self, obj: GameObject) -> dict:
        """Serialize a card for the client."""
        return {
            'id': obj.id,
            'name': obj.name,
            'mana_cost': obj.characteristics.mana_cost,
            'types': [t.name for t in obj.characteristics.types],
            'subtypes': list(obj.characteristics.subtypes),
            'power': obj.characteristics.power,
            'toughness': obj.characteristics.toughness,
            'text': obj.card_def.text if obj.card_def else '',
        }

    def _serialize_stack_item(self, item: StackItem) -> dict:
        """Serialize a stack item for the client."""
        source = self.state.objects.get(item.source_id)
        return {
            'id': item.id,
            'type': item.type.name,
            'source_id': item.source_id,
            'source_name': source.name if source else 'Unknown',
            'controller': item.controller_id,
        }

    def _serialize_action(self, action: LegalAction) -> dict:
        """Serialize a legal action for the client."""
        return {
            'type': action.type.name,
            'card_id': action.card_id,
            'ability_id': action.ability_id,
            'description': action.description,
            'requires_mana': action.requires_mana,
        }

    def _serialize_pending_choice(self, player_id: Optional[str]) -> Optional[dict]:
        """Serialize pending choice for the client."""
        choice = self.state.pending_choice
        if not choice:
            return None

        # Only show full choice details to the player who needs to make it
        if player_id != choice.player:
            return {
                'waiting_for': choice.player,
                'choice_type': choice.choice_type,
            }

        result = {
            'id': choice.id,
            'choice_type': choice.choice_type,
            'player': choice.player,
            'prompt': choice.prompt,
            'options': choice.options,
            'source_id': choice.source_id,
            'min_choices': choice.min_choices,
            'max_choices': choice.max_choices,
        }

        # Add divide_allocation-specific data
        if choice.choice_type == "divide_allocation":
            result['total_amount'] = choice.callback_data.get('total_amount', 0)
            result['effect_type'] = choice.callback_data.get('effect', 'damage')

        # Add modal_with_targeting-specific data
        if choice.choice_type == "modal_with_targeting":
            result['modes'] = choice.callback_data.get('modes', [])

        return result


# =============================================================================
# Card Builder Helpers
# =============================================================================


def _default_fire_markers(
    name: str,
    attacks: list | None = None,
    explicit: frozenset | set | None = None,
) -> frozenset:
    """Derive default fire_markers for a card.

    Used by every make_* constructor so the event-trace can detect a card
    firing without a hand-maintained markers dict drifting out of sync as
    new cards ship.

    Args:
        name: Card name — always included as a marker.
        attacks: Optional list of Pokemon attack dicts ({"name": ...}).
            Each attack's ``name`` is also included as a marker so the
            trace catches effects sourced by attacker-instance-ID
            (the source UUID won't match the card name string, but the
            attack name will appear in payloads like
            ``{"source": "Energy Drain", ...}``).
        explicit: If the caller supplied an explicit set/frozenset of
            markers, return it directly (frozen). Non-destructive override.

    Returns:
        A frozenset of marker strings.
    """
    if explicit is not None:
        return frozenset(explicit)
    markers = {name}
    if attacks:
        for atk in attacks:
            # Tolerate raw dicts (Pokemon attacks) and dict-like objects.
            atk_name = (atk.get("name") if isinstance(atk, dict) else None)
            if atk_name:
                markers.add(atk_name)
    return frozenset(markers)


def make_creature(
    name: str,
    power: int,
    toughness: int,
    mana_cost: str = "",
    types: set[CardType] = None,
    subtypes: set[str] = None,
    supertypes: set[str] = None,
    colors: set = None,
    text: str = "",
    rarity: str = None,
    abilities: list = None,
    setup_interceptors = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create creature card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types=(types or set()) | {CardType.CREATURE},
            subtypes=subtypes or set(),
            supertypes=supertypes or set(),
            colors=colors or set(),
            mana_cost=mana_cost,
            power=power,
            toughness=toughness
        ),
        text=text,
        rarity=rarity,
        abilities=abilities or [],
        setup_interceptors=setup_interceptors,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_instant(
    name: str,
    mana_cost: str = "",
    colors: set = None,
    text: str = "",
    rarity: str = None,
    abilities: list = None,
    resolve = None,
    setup_interceptors = None,
    target_requirements: list = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create instant card definitions.

    ``setup_interceptors`` is supported so spells can register self-acting
    static abilities that fire while the card is in hand (e.g. cost reductions
    of the form 'This spell costs {X} less to cast if Y').

    ``target_requirements`` (Phase 5b) — see
    ``src/cards/card_factories.py::make_instant`` for the contract.
    """
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.INSTANT},
            colors=colors or set(),
            mana_cost=mana_cost
        ),
        text=text,
        rarity=rarity,
        abilities=abilities or [],
        resolve=resolve,
        setup_interceptors=setup_interceptors,
        target_requirements=target_requirements,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_spell(
    name: str,
    mana_cost: str = "",
    colors: set = None,
    text: str = "",
    rarity: str = None,
    spell_effect = None,
    requires_target: bool = False,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """
    Helper to create Hearthstone spell card definitions.

    Args:
        name: Card name
        mana_cost: Mana cost (e.g., "{3}")
        colors: Set of colors
        text: Card text
        rarity: Card rarity
        spell_effect: Function(obj, state, targets) -> list[Event]
        requires_target: Whether spell requires a target
    """
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.SPELL},
            colors=colors or set(),
            mana_cost=mana_cost
        ),
        text=text,
        rarity=rarity,
        spell_effect=spell_effect,
        requires_target=requires_target,
        domain="HEARTHSTONE",
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_enchantment(
    name: str,
    mana_cost: str = "",
    colors: set = None,
    subtypes: set = None,
    supertypes: set = None,
    text: str = "",
    rarity: str = None,
    abilities: list = None,
    setup_interceptors = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create enchantment card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.ENCHANTMENT},
            subtypes=subtypes or set(),
            supertypes=supertypes or set(),
            colors=colors or set(),
            mana_cost=mana_cost
        ),
        text=text,
        rarity=rarity,
        abilities=abilities or [],
        setup_interceptors=setup_interceptors,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_sorcery(
    name: str,
    mana_cost: str = "",
    colors: set = None,
    text: str = "",
    rarity: str = None,
    abilities: list = None,
    resolve = None,
    setup_interceptors = None,
    target_requirements: list = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create sorcery card definitions.

    ``setup_interceptors`` is supported so spells can register self-acting
    static abilities that fire while the card is in hand (e.g. cost reductions
    of the form 'This spell costs {X} less to cast if Y').

    ``target_requirements`` (Phase 5b) — see
    ``src/cards/card_factories.py::make_sorcery`` for the contract.
    """
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.SORCERY},
            colors=colors or set(),
            mana_cost=mana_cost
        ),
        text=text,
        rarity=rarity,
        abilities=abilities or [],
        resolve=resolve,
        setup_interceptors=setup_interceptors,
        target_requirements=target_requirements,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_artifact(
    name: str,
    mana_cost: str = "",
    text: str = "",
    subtypes: set = None,
    supertypes: set = None,
    rarity: str = None,
    abilities: list = None,
    setup_interceptors = None,
    power: int = None,
    toughness: int = None,
    colors: set = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create artifact card definitions.

    For Vehicles, pass power/toughness which will be used when crewed.
    """
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.ARTIFACT},
            subtypes=subtypes or set(),
            supertypes=supertypes or set(),
            colors=colors or set(),
            mana_cost=mana_cost,
            power=power,
            toughness=toughness
        ),
        text=text,
        rarity=rarity,
        abilities=abilities or [],
        setup_interceptors=setup_interceptors,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_land(
    name: str,
    text: str = "",
    subtypes: set = None,
    supertypes: set = None,
    rarity: str = None,
    abilities: list = None,
    setup_interceptors = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create land card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.LAND},
            subtypes=subtypes or set(),
            supertypes=supertypes or set(),
            colors=set(),
            mana_cost=None
        ),
        text=text,
        rarity=rarity,
        abilities=abilities or [],
        setup_interceptors=setup_interceptors,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_planeswalker(
    name: str,
    mana_cost: str,
    colors: set,
    loyalty: int,
    text: str = "",
    subtypes: set = None,
    rarity: str = None,
    abilities: list = None,
    setup_interceptors = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create planeswalker card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.PLANESWALKER},
            subtypes=subtypes or set(),
            colors=colors or set(),
            mana_cost=mana_cost,
            abilities=[{'loyalty': loyalty}]  # Store starting loyalty
        ),
        text=text,
        rarity=rarity,
        abilities=abilities or [],
        setup_interceptors=setup_interceptors,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


# =============================================================================
# Hearthstone Card Factories
# =============================================================================

def make_hero(
    name: str,
    hero_class: str,
    starting_life: int = 30,
    text: str = "",
    rarity: str = None,
    setup_interceptors = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """
    Create a Hearthstone hero card.

    Args:
        name: Hero name
        hero_class: Hero class (e.g., "Mage", "Warrior", "Hunter")
        starting_life: Starting health (default 30)
        text: Hero card text
        rarity: Rarity string
        setup_interceptors: Optional setup function for hero effects
    """
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.HERO},
            subtypes={hero_class},
            toughness=starting_life  # Use toughness for hero health
        ),
        text=text,
        rarity=rarity,
        abilities=[],
        setup_interceptors=setup_interceptors,
        domain="HEARTHSTONE",
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_hero_power(
    name: str,
    cost: int = 2,
    text: str = "",
    effect = None,
    setup_interceptors = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """
    Create a Hearthstone hero power card.

    Args:
        name: Hero power name
        cost: Mana cost (default 2)
        text: Hero power description
        effect: Function called when activated: (obj: GameObject, state: GameState) -> list[Event]
        setup_interceptors: Optional setup function for complex hero powers
    """
    from .types import CardDefinition, Characteristics

    # Create setup function that handles hero power activation
    def hero_power_setup(obj: 'GameObject', state: 'GameState') -> list['Interceptor']:
        from .types import Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult, Event, EventType

        if not effect and not setup_interceptors:
            return []

        # If custom setup provided, use it
        if setup_interceptors:
            return setup_interceptors(obj, state)

        # Standard hero power interceptor
        def filter_fn(event: Event, s: 'GameState') -> bool:
            return (
                event.type == EventType.HERO_POWER_ACTIVATE and
                event.payload.get('hero_power_id') == obj.id
            )

        def handler_fn(event: Event, s: 'GameState') -> 'InterceptorResult':
            # Check if already used this turn
            player = s.players.get(obj.controller)
            if player and player.hero_power_used:
                return InterceptorResult(action=InterceptorAction.PREVENT)

            # Check mana cost
            # (Mana check should be done before emitting this event)

            # Note: hero_power_used is marked by use_hero_power() after emit()
            # to avoid double-marking when both interceptor and caller set it.

            # Execute effect
            new_events = effect(obj, s) if effect else []

            return InterceptorResult(
                action=InterceptorAction.REACT,
                new_events=new_events
            )

        return [Interceptor(
            id=f"hero_power_{obj.id}",
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.REACT,
            filter=filter_fn,
            handler=handler_fn,
            duration='permanent'  # Hero powers are in command zone, not battlefield
        )]

    return CardDefinition(
        name=name,
        mana_cost=f"{{{cost}}}",  # Store as mana cost string
        characteristics=Characteristics(
            types={CardType.HERO_POWER},
            mana_cost=f"{{{cost}}}"
        ),
        text=text,
        abilities=[],
        setup_interceptors=hero_power_setup,
        domain="HEARTHSTONE",
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_weapon(
    name: str,
    attack: int,
    durability: int,
    mana_cost: str = "",
    text: str = "",
    rarity: str = None,
    abilities: list = None,
    setup_interceptors = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """
    Create a Hearthstone weapon card.

    Args:
        name: Weapon name
        attack: Weapon attack value
        durability: Weapon durability
        mana_cost: Mana cost string
        text: Weapon card text
        rarity: Rarity string
        abilities: List of keyword abilities
        setup_interceptors: Optional setup function
    """
    from .types import CardDefinition, Characteristics

    # Auto-equip weapon on ETB
    def weapon_setup(obj: 'GameObject', state: 'GameState') -> list['Interceptor']:
        from .types import Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult, Event, EventType, ZoneType

        interceptors = []

        # Add custom interceptors if provided
        if setup_interceptors:
            interceptors.extend(setup_interceptors(obj, state))

        # Equip on ETB
        def equip_filter(event: Event, s: 'GameState') -> bool:
            return (
                event.type == EventType.ZONE_CHANGE and
                event.payload.get('object_id') == obj.id and
                event.payload.get('to_zone_type') == ZoneType.BATTLEFIELD
            )

        def equip_handler(event: Event, s: 'GameState') -> 'InterceptorResult':
            # Find hero and player
            player = s.players.get(obj.controller)
            if player and player.hero_id:
                # Collect old weapon cards to destroy via pipeline
                destroy_events = []
                battlefield = s.zones.get('battlefield')
                if battlefield:
                    for card_id in list(battlefield.objects):
                        if card_id == obj.id:
                            continue  # Don't destroy self
                        card = s.objects.get(card_id)
                        if (card and card.controller == obj.controller and
                                CardType.WEAPON in card.characteristics.types):
                            destroy_events.append(Event(
                                type=EventType.OBJECT_DESTROYED,
                                payload={'object_id': card_id, 'reason': 'weapon_replaced'},
                                source=obj.id
                            ))

                # Set weapon stats on PLAYER (where combat manager checks)
                player.weapon_attack = attack
                player.weapon_durability = durability

                # Also set on hero object state for consistency
                hero = s.objects.get(player.hero_id)
                if hero:
                    hero.state.weapon_attack = attack
                    hero.state.weapon_durability = durability

                if destroy_events:
                    return InterceptorResult(
                        action=InterceptorAction.REACT,
                        new_events=destroy_events
                    )

            return InterceptorResult(action=InterceptorAction.PASS)

        interceptors.append(Interceptor(
            id=f"weapon_equip_{obj.id}",
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.REACT,
            filter=equip_filter,
            handler=equip_handler,
            duration='while_on_battlefield',
            uses_remaining=1
        ))

        return interceptors

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.WEAPON},
            power=attack,
            toughness=durability,
            mana_cost=mana_cost
        ),
        text=text,
        rarity=rarity,
        abilities=abilities or [],
        setup_interceptors=weapon_setup,
        domain="HEARTHSTONE",
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_minion(
    name: str,
    attack: int,
    health: int,
    mana_cost: str = "",
    subtypes: set[str] = None,
    text: str = "",
    rarity: str = None,
    abilities: list = None,
    keywords: set[str] = None,
    battlecry = None,
    deathrattle = None,
    setup_interceptors = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """
    Create a Hearthstone minion card.

    Args:
        name: Minion name
        attack: Attack value
        health: Health value
        mana_cost: Mana cost string
        subtypes: Minion types (e.g., {"Beast", "Murloc"})
        text: Card text
        rarity: Rarity string
        abilities: List of keyword abilities (charge, taunt, etc.)
        keywords: Set of keywords (charge, taunt, divine_shield, etc.)
        battlecry: Function called on ETB: (obj: GameObject, state: GameState) -> list[Event]
        deathrattle: Function called on death: (obj: GameObject, state: GameState) -> list[Event]
        setup_interceptors: Optional custom setup function
    """
    from .types import CardDefinition, Characteristics

    # Combine battlecry/deathrattle with custom setup
    def minion_setup(obj: 'GameObject', state: 'GameState') -> list['Interceptor']:
        from src.cards.interceptor_helpers import make_etb_trigger, make_death_trigger

        interceptors = []

        # Apply keyword states (Hearthstone keywords)
        if keywords:
            if 'divine_shield' in keywords:
                obj.state.divine_shield = True
            if 'stealth' in keywords:
                obj.state.stealth = True
            if 'windfury' in keywords:
                obj.state.windfury = True
            if 'frozen' in keywords:
                obj.state.frozen = True

        # Add battlecry (ETB trigger - only when played from hand)
        if battlecry:
            # Wrap battlecry to convert (obj, state) -> (event, state)
            def battlecry_wrapper(event: Event, state: 'GameState') -> list[Event]:
                return battlecry(obj, state)

            # Battlecries only trigger when played from hand, not when summoned by effects
            def battlecry_filter(event: Event, state: 'GameState', obj: GameObject) -> bool:
                return (event.type == EventType.ZONE_CHANGE and
                        event.payload.get('to_zone_type') == ZoneType.BATTLEFIELD and
                        event.payload.get('from_zone_type') == ZoneType.HAND and
                        event.payload.get('object_id') == obj.id)

            interceptors.append(make_etb_trigger(obj, battlecry_wrapper, filter_fn=battlecry_filter))

        # Add deathrattle (death trigger)
        if deathrattle:
            # Wrap deathrattle to convert (obj, state) -> (event, state)
            def deathrattle_wrapper(event: Event, state: 'GameState') -> list[Event]:
                return deathrattle(obj, state)
            interceptors.append(make_death_trigger(obj, deathrattle_wrapper))

        # Add custom interceptors
        if setup_interceptors:
            interceptors.extend(setup_interceptors(obj, state))

        return interceptors

    # Convert keywords to abilities format
    char_abilities = abilities or []
    if keywords:
        for keyword in keywords:
            char_abilities.append({'keyword': keyword})

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.MINION},
            subtypes=subtypes or set(),
            power=attack,
            toughness=health,
            mana_cost=mana_cost,
            abilities=char_abilities
        ),
        text=text,
        rarity=rarity,
        abilities=char_abilities,
        battlecry=battlecry,
        deathrattle=deathrattle,
        setup_interceptors=minion_setup if (battlecry or deathrattle or setup_interceptors or keywords) else None,
        domain="HEARTHSTONE",
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_secret(
    name: str,
    mana_cost: str = "",
    text: str = "",
    trigger_filter = None,
    trigger_effect = None,
    setup_interceptors = None,
    prevent_trigger_event: bool = False,
    allow_stale_turn_actor: bool = False,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """
    Create a Hearthstone secret card.

    Args:
        name: Secret name
        mana_cost: Mana cost string
        text: Secret description
        trigger_filter: Function determining when secret triggers: (event: Event, state: GameState) -> bool
        trigger_effect: Function called when triggered: (obj: GameObject, state: GameState) -> list[Event]
        setup_interceptors: Optional custom setup function
        prevent_trigger_event: If True, the triggering event is prevented
        allow_stale_turn_actor: Allow actor-based opponent detection even when
            active_player points at the secret owner (legacy helper compatibility).
    """
    from .types import CardDefinition, Characteristics

    def secret_setup(obj: 'GameObject', state: 'GameState') -> list['Interceptor']:
        import inspect
        from .types import Interceptor, InterceptorPriority, InterceptorAction, InterceptorResult, Event, EventType

        if not trigger_filter or not trigger_effect:
            if setup_interceptors:
                return setup_interceptors(obj, state)
            return []

        try:
            _trigger_arity = len(inspect.signature(trigger_effect).parameters)
        except (TypeError, ValueError):
            _trigger_arity = 2

        # Secret interceptor - triggers on opponent's actions
        def filter_fn(event: Event, s: 'GameState') -> bool:
            # Determine actor for compatibility with helper-driven tests.
            actor_id = (
                event.payload.get('controller')
                or event.payload.get('caster')
                or event.payload.get('player')
            )
            if actor_id is None and event.source:
                source_obj = s.objects.get(event.source)
                if source_obj:
                    actor_id = source_obj.controller

            if s.active_player == obj.controller:
                if not allow_stale_turn_actor:
                    return False
                # In stale-turn compatibility mode, only trigger when we can
                # positively identify an opponent actor.
                if actor_id is None or actor_id == obj.controller:
                    return False
            elif actor_id is not None and actor_id == obj.controller:
                return False

            return trigger_filter(event, s)

        def handler_fn(event: Event, s: 'GameState') -> 'InterceptorResult':
            # Execute secret effect
            if _trigger_arity >= 3:
                # Some secrets need access to the triggering event.
                new_events = trigger_effect(obj, s, event)
            else:
                new_events = trigger_effect(obj, s)
            new_events = list(new_events or [])

            # Destroy the secret after triggering
            from .types import ZoneType
            destroy_event = Event(
                type=EventType.ZONE_CHANGE,
                payload={
                    'object_id': obj.id,
                    'from_zone_type': obj.zone,
                    'to_zone_type': ZoneType.GRAVEYARD
                },
                source=obj.id
            )
            new_events.append(destroy_event)

            return InterceptorResult(
                action=InterceptorAction.PREVENT if prevent_trigger_event else InterceptorAction.REACT,
                new_events=new_events
            )

        return [Interceptor(
            id=f"secret_{obj.id}",
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.PREVENT if prevent_trigger_event else InterceptorPriority.REACT,
            filter=filter_fn,
            handler=handler_fn,
            duration='while_on_battlefield',
            uses_remaining=1
        )]

    return CardDefinition(
        name=name,
        mana_cost=mana_cost,
        characteristics=Characteristics(
            types={CardType.SECRET},
            mana_cost=mana_cost
        ),
        text=text,
        abilities=[],
        setup_interceptors=secret_setup,
        domain="HEARTHSTONE",
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


# =============================================================================
# Pokemon TCG Card Builder Helpers
# =============================================================================

def make_pokemon(
    name: str,
    hp: int,
    pokemon_type: str,
    evolution_stage: str = "Basic",
    evolves_from: str = None,
    attacks: list = None,
    ability: dict = None,
    weakness_type: str = None,
    weakness_modifier: str = "x2",
    resistance_type: str = None,
    resistance_modifier: int = -30,
    retreat_cost: int = 0,
    is_ex: bool = False,
    prize_count: int = None,
    rule_box: str = None,
    text: str = "",
    rarity: str = None,
    setup_interceptors=None,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Pokemon card definitions.

    ``fire_markers`` defaults to ``{name} | {attack["name"] for attack in attacks}``
    so the event-trace can detect effects sourced by either the card name
    OR the attack name (some effects pass ``source=attacker.id`` and the
    payload's ``source`` slot ends up holding the attack-name string).
    """
    from .types import CardDefinition, Characteristics

    if prize_count is None:
        prize_count = 2 if is_ex else 1

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.POKEMON},
        ),
        text=text,
        rarity=rarity,
        setup_interceptors=setup_interceptors,
        domain="PKM",
        evolution_stage=evolution_stage,
        evolves_from=evolves_from,
        hp=hp,
        pokemon_type=pokemon_type,
        weakness_type=weakness_type,
        weakness_modifier=weakness_modifier,
        resistance_type=resistance_type,
        resistance_modifier=resistance_modifier,
        retreat_cost=retreat_cost,
        attacks=attacks or [],
        ability=ability,
        prize_count=prize_count,
        is_ex=is_ex,
        rule_box=rule_box,
        image_url=image_url,
        fire_markers=_default_fire_markers(name, attacks=attacks, explicit=fire_markers),
    )


def make_trainer_item(
    name: str,
    text: str = "",
    rarity: str = None,
    resolve=None,
    setup_interceptors=None,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Pokemon Item Trainer card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.TRAINER, CardType.ITEM},
        ),
        text=text,
        rarity=rarity,
        resolve=resolve,
        setup_interceptors=setup_interceptors,
        domain="PKM",
        image_url=image_url,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_trainer_supporter(
    name: str,
    text: str = "",
    rarity: str = None,
    resolve=None,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Pokemon Supporter Trainer card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.TRAINER, CardType.SUPPORTER},
        ),
        text=text,
        rarity=rarity,
        resolve=resolve,
        domain="PKM",
        image_url=image_url,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_trainer_stadium(
    name: str,
    text: str = "",
    rarity: str = None,
    resolve=None,
    setup_interceptors=None,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Pokemon Stadium Trainer card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.TRAINER, CardType.STADIUM},
        ),
        text=text,
        rarity=rarity,
        resolve=resolve,
        setup_interceptors=setup_interceptors,
        domain="PKM",
        image_url=image_url,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_pokemon_tool(
    name: str,
    text: str = "",
    rarity: str = None,
    setup_interceptors=None,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Pokemon Tool card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.TRAINER, CardType.POKEMON_TOOL},
        ),
        text=text,
        rarity=rarity,
        setup_interceptors=setup_interceptors,
        domain="PKM",
        image_url=image_url,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_basic_energy(
    name: str,
    pokemon_type: str,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Basic Energy card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.ENERGY},
        ),
        text=f"Basic {name}",
        domain="PKM",
        pokemon_type=pokemon_type,
        image_url=image_url,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


# =============================================================================
# Yu-Gi-Oh! Card Builder Helpers
# =============================================================================

def make_ygo_monster(
    name: str,
    atk: int,
    def_val: int,
    level: int = 4,
    attribute: str = "DARK",
    ygo_monster_type: str = "Normal",
    subtypes: set = None,
    text: str = "",
    is_tuner: bool = False,
    flip_effect=None,
    setup_interceptors=None,
    resolve=None,
    spell_speed: int = None,
    materials: str = None,
    rank: int = None,
    link_rating: int = None,
    link_arrows: list = None,
    pendulum_scale: int = None,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Yu-Gi-Oh! Monster card definitions."""
    from .types import CardDefinition, Characteristics

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.YGO_MONSTER},
            subtypes=subtypes or set(),
        ),
        text=text,
        setup_interceptors=setup_interceptors,
        resolve=resolve,
        domain="YGO",
        level=level,
        atk=atk,
        def_val=def_val,
        attribute=attribute,
        ygo_monster_type=ygo_monster_type,
        is_tuner=is_tuner,
        flip_effect=flip_effect,
        spell_speed=spell_speed,
        materials=materials,
        rank=rank,
        link_rating=link_rating,
        link_arrows=link_arrows or [],
        pendulum_scale=pendulum_scale,
        image_url=image_url,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_ygo_spell(
    name: str,
    ygo_spell_type: str = "Normal",
    text: str = "",
    spell_speed: int = 1,
    setup_interceptors=None,
    resolve=None,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Yu-Gi-Oh! Spell card definitions."""
    from .types import CardDefinition, Characteristics

    if ygo_spell_type == "Quick-Play":
        spell_speed = 2

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.YGO_SPELL},
        ),
        text=text,
        setup_interceptors=setup_interceptors,
        resolve=resolve,
        domain="YGO",
        ygo_spell_type=ygo_spell_type,
        spell_speed=spell_speed,
        image_url=image_url,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )


def make_ygo_trap(
    name: str,
    ygo_trap_type: str = "Normal",
    text: str = "",
    spell_speed: int = 2,
    setup_interceptors=None,
    resolve=None,
    image_url: str = None,
    fire_markers: frozenset | set | None = None,
) -> 'CardDefinition':
    """Helper to create Yu-Gi-Oh! Trap card definitions."""
    from .types import CardDefinition, Characteristics

    if ygo_trap_type == "Counter":
        spell_speed = 3

    return CardDefinition(
        name=name,
        mana_cost=None,
        characteristics=Characteristics(
            types={CardType.YGO_TRAP},
        ),
        text=text,
        setup_interceptors=setup_interceptors,
        resolve=resolve,
        domain="YGO",
        ygo_trap_type=ygo_trap_type,
        spell_speed=spell_speed,
        image_url=image_url,
        fire_markers=_default_fire_markers(name, explicit=fire_markers),
    )
