"""
Game-mode adapter protocol.

Centralizes per-mode behavior that previously lived as scattered
`if game_mode == "..."` branches in the engine and server layers.

Each adapter subclass overrides only the hooks whose default behavior
(MTG-style) differs for that mode. The base class's defaults match MTG.

Hooks are small and behavioral: every one corresponds to a specific
branch that existed in the pre-refactor code. No speculative hooks.

Usage:
    from .mode_adapter import get_mode_adapter
    adapter = get_mode_adapter(state.game_mode)
    limit = adapter.hand_size_limit(player, state)
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Optional

if TYPE_CHECKING:
    from .types import GameState, GameObject, Player, Event, ZoneType


# =============================================================================
# Base adapter — MTG-style defaults
# =============================================================================

class GameModeAdapter:
    """
    Base adapter. Defaults model MTG behavior:
      - no hand-size cap enforced mid-turn
      - no board-size cap on permanents
      - draw-from-empty-library loses the game
      - no armor / no max-life cap
      - ZONE_CHANGE from battlefield does not reset card state
      - no card is "MINION" — the 7-minion board cap is a no-op
    """

    mode: str = "mtg"

    # ---------------------------------------------------------------
    # Hand / library / board caps
    # ---------------------------------------------------------------

    def hand_size_limit(self, player: "Player", state: "GameState") -> Optional[int]:
        """
        Max cards a player can hold during draw/ADD_TO_HAND. None = unlimited.
        MTG has a cleanup-step discard to 7, but no mid-turn overdraw rule.
        Hearthstone: overdraw burns the drawn card; capped at state.max_hand_size.
        """
        return None

    def overdraw_burns(self, state: "GameState") -> bool:
        """
        When a DRAW tries to exceed hand_size_limit, burn the drawn card (HS).
        MTG does not overdraw — cards just stay until cleanup discard.
        """
        return False

    def max_minions_on_board(self, controller_id: str, state: "GameState") -> Optional[int]:
        """
        Max permanents with CardType.MINION a controller can have on the battlefield.
        None = no cap. Hearthstone: 7.
        """
        return None

    # ---------------------------------------------------------------
    # Damage / life / armor
    # ---------------------------------------------------------------

    def apply_player_damage(
        self,
        player: "Player",
        amount: int,
        state: "GameState",
    ) -> int:
        """
        Apply damage directly to a player (where target_id is a player_id).
        Default: subtract from life, return remaining (0).
        HS: route through hero, apply armor first.

        Returns the amount of damage still to apply to the hero object's
        `state.damage` counter (0 if mode handled it entirely).
        """
        player.life -= amount
        return 0

    def handles_hero_damage(self) -> bool:
        """
        Whether this mode has a dedicated HERO damage path that short-circuits
        the regular creature-damage fallthrough. Only HS returns True.
        """
        return False

    def apply_hero_damage(
        self,
        hero: "GameObject",
        player: "Player",
        amount: int,
        state: "GameState",
    ) -> None:
        """
        Apply damage when the target is a HERO object. Only called when
        `handles_hero_damage()` is True. HS: apply armor, reduce life,
        stamp hero.state.damage.
        """
        return None

    def post_creature_damage_destroy_check(
        self,
        obj: "GameObject",
        event: "Event",
        state: "GameState",
    ) -> list:
        """
        After damage is applied to a creature/minion, should we immediately
        emit an OBJECT_DESTROYED? MTG defers to explicit SBA checks.
        HS: synchronously destroy if damage >= toughness and the source was
        a spell (to make direct spell effects resolve in-line).

        Returns a list of new events (possibly empty).
        """
        return []

    def life_cap(self, player: "Player", state: "GameState") -> Optional[int]:
        """
        Maximum player life (healing is capped here). MTG: no cap. HS: 30 (or max_life).
        """
        return None

    def sync_hero_damage_with_life(
        self,
        player: "Player",
        hero: "GameObject",
        state: "GameState",
    ) -> None:
        """
        After a life change, keep hero.state.damage in sync with player.life.
        HS mirrors lost life onto hero.state.damage so queries see it.
        Default: no-op.
        """
        return None

    # ---------------------------------------------------------------
    # Library & draw
    # ---------------------------------------------------------------

    def handle_empty_library_draw(
        self,
        player: "Player",
        state: "GameState",
    ) -> list:
        """
        Called when a DRAW is attempted with an empty library.
        MTG / YGO: the player loses the game.
        HS: fatigue damage (1, then 2, 3, ...).
        Returns a list of follow-up events to inject (e.g. fatigue DAMAGE).

        Here (Magic, Yu-Gi-Oh!, Minecraft, SCP, Depths): the draw that loses
        the game sets ``has_lost`` and returns one ``PLAYER_LOSES`` whose
        reason is "empty library", so the event log names the cause. A draw
        after the loss, or with ``empty_library_draw_loses`` off, returns
        nothing, which ends the draw handler's loop: a three-card draw from
        an empty library writes one loss.
        """
        if not state.empty_library_draw_loses or player.has_lost:
            return []
        player.has_lost = True
        from .types import Event, EventType
        return [Event(type=EventType.PLAYER_LOSES, payload={"player": player.id, "reason": "empty library"})]

    # ---------------------------------------------------------------
    # Zone transitions
    # ---------------------------------------------------------------

    def on_leave_battlefield_to_hidden(
        self,
        obj: "GameObject",
        from_zone_type: "ZoneType",
        to_zone_type: "ZoneType",
        state: "GameState",
    ) -> None:
        """
        Fires on every zone change, after the object has moved and before a
        card entering the battlefield sets up its interceptors.
        MTG: no state reset — the object becomes a new instance on re-entry anyway.
        HS: a minion is reset (damage, keyword flags, P/T modifiers, summoning
            sickness unless it has Charge) and its characteristics restored
            from card_def when it moves into the hand or the library from any
            other zone (the battlefield, the graveyard), and when it returns
            from the graveyard to the battlefield (a resurrection), so it comes
            back as printed.
        """
        return None

    # ---------------------------------------------------------------
    # Weapons
    # ---------------------------------------------------------------

    def on_weapon_destroyed(
        self,
        obj: "GameObject",
        event: "Event",
        state: "GameState",
    ) -> None:
        """
        HS-specific: clearing player.weapon_attack / weapon_durability when a
        weapon permanent is destroyed (unless it was 'weapon_replaced').
        Default: no-op (MTG/PKM/YGO don't have weapons).
        """
        return None

    # ---------------------------------------------------------------
    # Priority / tap-ability gating
    # ---------------------------------------------------------------

    # ---------------------------------------------------------------
    # Subsystem factories
    # ---------------------------------------------------------------

    def default_max_hand_size(self) -> Optional[int]:
        """
        Initial value assigned to state.max_hand_size in Game.__init__.
        MTG: None (no mid-turn cap). HS: 10. YGO: 6. PKM: 999 (effectively none).
        """
        return None

    def create_mana_system(self, state: "GameState"):
        """Build the mode's mana/energy system. None = no mana."""
        from .mana import ManaSystem
        return ManaSystem(state)

    def create_combat_manager(self, state: "GameState"):
        """Build the mode's combat manager."""
        from .combat import CombatManager
        return CombatManager(state)

    def create_turn_manager(self, state: "GameState"):
        """Build the mode's turn manager."""
        from .turn import TurnManager
        return TurnManager(state)

    # ---------------------------------------------------------------
    # Player zone creation
    # ---------------------------------------------------------------

    def extra_player_zone_types(self) -> list:
        """
        Per-player zone types beyond (LIBRARY, HAND, GRAVEYARD).
        PKM adds (ACTIVE_SPOT, BENCH, PRIZE_CARDS). YGO adds
        (MONSTER_ZONE, SPELL_TRAP_ZONE, FIELD_SPELL_ZONE, PENDULUM_ZONE,
        EXTRA_DECK, BANISHED). MTG/HS: none.
        """
        return []

    def extra_shared_zone_types(self) -> list:
        """
        Shared zone types beyond (BATTLEFIELD, STACK, EXILE, COMMAND).
        PKM adds (LOST_ZONE, STADIUM_ZONE). Others: none.
        """
        return []

    def register_system_interceptors(self, game) -> None:
        """
        Mode-specific system-level interceptors registered on Game init.
        HS: Divine Shield + Immune PREVENT interceptors on DAMAGE.
        Others: none.
        """
        return None

    # ---------------------------------------------------------------
    # Game start / ai registration
    # ---------------------------------------------------------------

    def delegates_start_to_session(self) -> bool:
        """
        If True, Game.start_game() runs no setup of its own (no mulligans, no
        turn manager start): the session layer drives it (the mode's
        setup_game). Unless skips_turn_order_setup is also True, start_game
        sets the turn order first.
        """
        return False

    def skips_turn_order_setup(self) -> bool:
        """
        If True, Game.start_game() returns at once, before set_turn_order: the
        turn manager's setup_game has already ordered the turns (Yu-Gi-Oh!'s,
        and Pokémon's from its coin flip).
        """
        return False

    def shuffle_turn_order(self, player_ids: list) -> list:
        """
        Reorder player_ids before turn order is set.
        Default: preserve original order. (HS orders turns in setup_starting_hands,
        from the game's own RNG.)
        """
        return player_ids

    async def setup_starting_hands(self, game, player_ids: list) -> bool:
        """
        Hook for drawing starting hands and running mulligans.
        Return True if the adapter handled it (skip default MTG mulligans).
        Default: returns False so MTG's London Mulligan runs.
        """
        return False

    def register_ai_player(self, game, player_id: str) -> None:
        """
        Mode-specific AI-player registration beyond priority_system.set_ai_player.
        HS/PKM: pass to turn_manager.set_ai_player if present.
        YGO: add to turn_manager.ai_players.
        """
        return None

    # ---------------------------------------------------------------
    # Server-layer serialization flags
    # ---------------------------------------------------------------

    def excludes_from_battlefield_serialization(self, obj) -> bool:
        """
        Hide objects from the serialized battlefield list (HS hides HERO and
        HERO_POWER because those render inside PlayerData). Default: False.
        """
        return False

    def uses_pokemon_card_serializer(self) -> bool:
        """PKM uses _serialize_pokemon_card for graveyard/hand. Default: False."""
        return False


# =============================================================================
# MTG — the default; all hooks inherited unchanged
# =============================================================================

class MTGModeAdapter(GameModeAdapter):
    mode: str = "mtg"


# =============================================================================
# Hearthstone
# =============================================================================

class HearthstoneModeAdapter(GameModeAdapter):
    mode: str = "hearthstone"

    def default_max_hand_size(self):
        return 10

    def create_mana_system(self, state):
        from .hearthstone_mana import HearthstoneManaSystem
        return HearthstoneManaSystem(state)

    def create_combat_manager(self, state):
        from .hearthstone_combat import HearthstoneCombatManager
        return HearthstoneCombatManager(state)

    def create_turn_manager(self, state):
        from .hearthstone_turn import HearthstoneTurnManager
        return HearthstoneTurnManager(state)

    def hand_size_limit(self, player, state):
        return state.max_hand_size

    def overdraw_burns(self, state):
        return True

    def max_minions_on_board(self, controller_id, state):
        return 7

    def apply_player_damage(self, player, amount, state):
        # HS: direct-to-player damage should be redirected through the hero
        # so armor is applied. If a hero exists we consume it here.
        if player.hero_id and player.hero_id in state.objects:
            hero = state.objects[player.hero_id]
            remaining = amount
            if player.armor > 0:
                absorbed = min(player.armor, remaining)
                player.armor -= absorbed
                remaining -= absorbed
            if remaining > 0:
                player.life -= remaining
                hero.state.damage += remaining
            return 0
        # Fallback: no hero registered — subtract raw.
        player.life -= amount
        return 0

    def handles_hero_damage(self):
        return True

    def apply_hero_damage(self, hero, player, amount, state):
        # Armor first.
        remaining = amount
        if player.armor > 0:
            absorbed = min(player.armor, remaining)
            player.armor -= absorbed
            remaining -= absorbed
        if remaining > 0:
            player.life -= remaining
            hero.state.damage += remaining

    def post_creature_damage_destroy_check(self, obj, event, state):
        from .types import Event, EventType, CardType
        from .queries import get_toughness

        source_obj = state.objects.get(event.source) if event.source else None
        is_spell_damage = bool(event.payload.get('from_spell'))
        if source_obj and CardType.SPELL in source_obj.characteristics.types:
            is_spell_damage = True
        if not is_spell_damage:
            return []

        toughness = get_toughness(obj, state)
        if toughness is not None and obj.state.damage >= toughness:
            return [Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': obj.id, 'reason': 'lethal_damage'},
                source=event.source,
                controller=event.controller,
            )]
        return []

    def life_cap(self, player, state):
        return getattr(player, 'max_life', 30) or 30

    def sync_hero_damage_with_life(self, player, hero, state):
        max_hp = self.life_cap(player, state) or 30
        hero.state.damage = max(0, max_hp - player.life)

    def handle_empty_library_draw(self, player, state):
        from .types import Event, EventType
        player.fatigue_damage += 1
        target = player.hero_id if player.hero_id in state.objects else player.id
        return [Event(
            type=EventType.DAMAGE,
            payload={
                'target': target,
                'amount': player.fatigue_damage,
                'source': 'fatigue',
            }
        )]

    def on_leave_battlefield_to_hidden(self, obj, from_zone_type, to_zone_type, state):
        from .types import ZoneType, CardType
        # Into the hand or the library from any zone but those two: the
        # battlefield, and the graveyard (the Riftclash Throne returns dead
        # minions to the hand). And from the graveyard to the battlefield
        # (Heiter's Deathrattle resurrects a minion), so it returns as printed.
        hidden = (to_zone_type in (ZoneType.HAND, ZoneType.LIBRARY)
                  and from_zone_type not in (None, ZoneType.HAND, ZoneType.LIBRARY))
        resurrected = from_zone_type == ZoneType.GRAVEYARD and to_zone_type == ZoneType.BATTLEFIELD
        if not (hidden or resurrected):
            return
        if CardType.MINION not in obj.characteristics.types:
            return

        obj.state.damage = 0
        obj.state.divine_shield = False
        obj.state.stealth = False
        obj.state.windfury = False
        obj.state.frozen = False
        obj.state.summoning_sickness = True
        if hasattr(obj.state, 'pt_modifiers'):
            obj.state.pt_modifiers = []

        # Restore original characteristics from card_def if available
        if obj.card_def and obj.card_def.characteristics:
            import copy
            obj.characteristics = copy.deepcopy(obj.card_def.characteristics)
            obj_keywords = {
                a.get('keyword', '').lower()
                for a in obj.characteristics.abilities
                if isinstance(a, dict) and a.get('keyword')
            }
            if 'divine_shield' in obj_keywords:
                obj.state.divine_shield = True
            if 'stealth' in obj_keywords:
                obj.state.stealth = True
            if 'windfury' in obj_keywords:
                obj.state.windfury = True
            if 'charge' in obj_keywords:
                obj.state.summoning_sickness = False

    def on_weapon_destroyed(self, obj, event, state):
        from .types import CardType
        if CardType.WEAPON not in obj.characteristics.types:
            return
        if event.payload.get('reason') == 'weapon_replaced':
            return
        player = state.players.get(obj.controller)
        if player:
            player.weapon_attack = 0
            player.weapon_durability = 0
        hero_id = player.hero_id if player else None
        if hero_id and hero_id in state.objects:
            hero = state.objects[hero_id]
            hero.state.weapon_attack = 0
            hero.state.weapon_durability = 0

    async def setup_starting_hands(self, game, player_ids):
        """HS: the game's RNG picks who goes first; the first draws 3, the second 4 + The Coin."""
        from .turn_state import _get_rng
        player_ids = list(player_ids)
        _get_rng(game.state).shuffle(player_ids)
        game.turn_manager.set_turn_order(player_ids)
        for i, player_id in enumerate(player_ids):
            draw_count = 3 if i == 0 else 4
            game.draw_cards(player_id, draw_count)
        if len(player_ids) > 1:
            from src.cards.hearthstone.basic import THE_COIN
            import copy
            from .types import ZoneType
            game.create_object(
                name="The Coin",
                owner_id=player_ids[1],
                zone=ZoneType.HAND,
                characteristics=copy.deepcopy(THE_COIN.characteristics),
                card_def=THE_COIN,
            )
        return True

    def register_ai_player(self, game, player_id):
        if hasattr(game.turn_manager, 'set_ai_player'):
            game.turn_manager.set_ai_player(player_id)

    def excludes_from_battlefield_serialization(self, obj):
        from .types import CardType
        return (
            CardType.HERO in obj.characteristics.types
            or CardType.HERO_POWER in obj.characteristics.types
        )

    def register_system_interceptors(self, game):
        """Register HS's Divine Shield + Immune PREVENT interceptors and the
        hand limit's TRANSFORM interceptor."""
        from .types import (
            Event, EventType, Interceptor, InterceptorPriority,
            InterceptorAction, InterceptorResult, ZoneType, new_id,
        )
        from .queries import has_ability

        def _divine_shield_filter(event, state):
            if event.type != EventType.DAMAGE:
                return False
            target_ref = event.payload.get("target")
            target_id = target_ref[0] if isinstance(target_ref, list) and target_ref else target_ref
            if not isinstance(target_id, str):
                return False
            target = state.objects.get(target_id)
            if target is None:
                return False
            if has_ability(target, "immune", state):
                return False
            return target.state.divine_shield

        def _divine_shield_handler(event, state):
            target_ref = event.payload.get("target")
            target_id = target_ref[0] if isinstance(target_ref, list) and target_ref else target_ref
            if not isinstance(target_id, str) or target_id not in state.objects:
                return InterceptorResult(action=InterceptorAction.PASS)
            target = state.objects[target_id]
            target.state.divine_shield = False
            shield_break = Event(
                type=EventType.DIVINE_SHIELD_BREAK,
                payload={'target': target_id},
                source=event.source,
            )
            return InterceptorResult(
                action=InterceptorAction.PREVENT,
                new_events=[shield_break],
            )

        game.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.PREVENT,
                filter=_divine_shield_filter,
                handler=_divine_shield_handler,
                duration="forever",
            )
        )

        def _immune_filter(event, state):
            if event.type != EventType.DAMAGE:
                return False
            target_ref = event.payload.get("target")
            target_id = target_ref[0] if isinstance(target_ref, list) and target_ref else target_ref
            if not isinstance(target_id, str):
                return False
            target = state.objects.get(target_id)
            return target is not None and has_ability(target, "immune", state)

        def _immune_handler(event, state):
            return InterceptorResult(action=InterceptorAction.PREVENT)

        game.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.PREVENT,
                filter=_immune_filter,
                handler=_immune_handler,
                duration="forever",
            )
        )

        # The hand limit: a card that would go back to a full hand goes to its
        # owner's graveyard instead, as an overdrawn card is burned. It does
        # not die (no OBJECT_DESTROYED, no Deathrattle), so the payload names
        # no zone it came from: a move off the battlefield into the graveyard
        # counts as a death for the death triggers. Game's BOUNCE rewrite is
        # registered first, so a BOUNCE arrives here as a ZONE_CHANGE.
        def _full_hand(event, state):
            obj = state.objects.get(event.payload.get("object_id"))
            if obj is None:
                return None
            if event.type == EventType.ZONE_CHANGE:
                key = event.payload.get("to_zone")
                zone = state.zones.get(key) if key else None
                to_type = event.payload.get("to_zone_type") or (zone.type if zone else None)
                if to_type != ZoneType.HAND:
                    return None
                if zone is None or zone.type != ZoneType.HAND:
                    owner = event.payload.get("to_zone_owner") or obj.owner
                    zone = state.zones.get(f"hand_{owner}")
            elif event.type in (EventType.RETURN_TO_HAND, EventType.BOUNCE):
                zone = state.zones.get(f"hand_{obj.owner}")
            else:
                return None
            if zone is None or obj.id in zone.objects:
                return None
            limit = self.hand_size_limit(state.players.get(zone.owner), state)
            if limit is None or len(zone.objects) < limit:
                return None
            return obj

        def _hand_limit_filter(event, state):
            return _full_hand(event, state) is not None

        def _hand_limit_handler(event, state):
            obj = _full_hand(event, state)
            return InterceptorResult(
                action=InterceptorAction.TRANSFORM,
                transformed_event=Event(
                    type=EventType.ZONE_CHANGE,
                    payload={
                        "object_id": obj.id,
                        "to_zone_type": ZoneType.GRAVEYARD,
                        "to_zone": f"graveyard_{obj.owner}",
                        "hand_full": True,
                    },
                    source=event.source,
                    controller=event.controller,
                ),
            )

        game.register_interceptor(
            Interceptor(
                id=new_id(),
                source="SYSTEM",
                controller="SYSTEM",
                priority=InterceptorPriority.TRANSFORM,
                filter=_hand_limit_filter,
                handler=_hand_limit_handler,
                duration="forever",
            )
        )


# =============================================================================
# Pokemon TCG
# =============================================================================

class PokemonModeAdapter(GameModeAdapter):
    """
    Pokemon's turn manager manipulates zones directly, so most pipeline
    branches don't apply. The adapter mostly inherits MTG defaults.
    """
    mode: str = "pokemon"

    def default_max_hand_size(self):
        return 999  # no practical hand limit

    def create_mana_system(self, state):
        from .pokemon_energy import PokemonEnergySystem
        return PokemonEnergySystem(state)

    def create_combat_manager(self, state):
        from .pokemon_combat import PokemonCombatManager
        return PokemonCombatManager(state)

    def create_turn_manager(self, state):
        from .pokemon_turn import PokemonTurnManager
        return PokemonTurnManager(state)

    def extra_player_zone_types(self):
        from .types import ZoneType
        return [ZoneType.ACTIVE_SPOT, ZoneType.BENCH, ZoneType.PRIZE_CARDS]

    def extra_shared_zone_types(self):
        from .types import ZoneType
        return [ZoneType.LOST_ZONE, ZoneType.STADIUM_ZONE]

    def delegates_start_to_session(self):
        return True

    def skips_turn_order_setup(self):
        # PokemonTurnManager.setup_game flips the coin and sets the turn order.
        return True

    def uses_pokemon_card_serializer(self):
        return True

    def register_ai_player(self, game, player_id):
        if hasattr(game.turn_manager, 'set_ai_player'):
            game.turn_manager.set_ai_player(player_id)


# =============================================================================
# Yu-Gi-Oh!
# =============================================================================

class YugiohModeAdapter(GameModeAdapter):
    """
    YGO keeps MTG-style "lose on empty deck draw" semantics; no armor, no
    board-size cap, no overdraw burn. Most hooks inherit.
    """
    mode: str = "yugioh"

    def default_max_hand_size(self):
        return 6  # End Phase discard-to-6

    def create_mana_system(self, state):
        return None  # YGO has no mana system

    def create_combat_manager(self, state):
        from .yugioh_combat import YugiohCombatManager
        return YugiohCombatManager(state)

    def create_turn_manager(self, state):
        from .yugioh_turn import YugiohTurnManager
        return YugiohTurnManager(state)

    def extra_player_zone_types(self):
        from .types import ZoneType
        return [ZoneType.MONSTER_ZONE, ZoneType.SPELL_TRAP_ZONE,
                ZoneType.FIELD_SPELL_ZONE, ZoneType.PENDULUM_ZONE,
                ZoneType.EXTRA_DECK, ZoneType.BANISHED]

    def delegates_start_to_session(self):
        return True

    def skips_turn_order_setup(self):
        return True

    def register_ai_player(self, game, player_id):
        game.turn_manager.ai_players.add(player_id)


# =============================================================================
# Minecraft TCG
# =============================================================================

class MinecraftModeAdapter(GameModeAdapter):
    """Minecraft TCG alpha mode."""
    mode: str = "minecraft"

    def default_max_hand_size(self):
        return 999

    def create_mana_system(self, state):
        return None

    def life_cap(self, player, state):
        # Avatar HP caps at the player's max_life (default 20). This keeps
        # heals from exceeding the starting cap.
        return int(getattr(player, "max_life", None) or 20)

    def create_turn_manager(self, state):
        from .minecraft_turn import MinecraftTurnManager
        return MinecraftTurnManager(state)

    async def setup_starting_hands(self, game, player_ids):
        # Minecraft mulligan: the first mulligan is free; each subsequent
        # mulligan permanently costs one card from the kept hand (placed on
        # bottom of library after the player commits). Total cards on bottom
        # after taking N mulligans = max(0, N - 1).
        #
        # Decision protocol mirrors the existing MTG handler signature:
        #   game.get_mulligan_decision(player_id, hand, mulligan_count) -> bool
        #   (True = keep this hand, False = mulligan again)
        # If no handler is attached, the player auto-keeps on the initial
        # draw (count 0) — used by AI-only games and test scaffolds where
        # no human is making the decision.
        import inspect
        handler = game.get_mulligan_decision
        max_mulligans = 7
        starting_hand = 6

        for player_id in player_ids:
            mulligan_count = 0
            game.draw_cards(player_id, starting_hand)

            while mulligan_count < max_mulligans:
                hand = game.get_hand(player_id)
                if handler:
                    result = handler(player_id, hand, mulligan_count)
                    keep = await result if inspect.isawaitable(result) else result
                else:
                    keep = True
                if keep:
                    cost = max(0, mulligan_count - 1)
                    if cost > 0:
                        self._mc_put_cards_on_bottom(game, player_id, cost)
                    break
                game._shuffle_hand_into_library(player_id)
                mulligan_count += 1
                game.draw_cards(player_id, starting_hand)

        return True

    @staticmethod
    def _mc_put_cards_on_bottom(game, player_id: str, count: int) -> None:
        # Minecraft-flavoured bottom selector: prefers to bottom the highest
        # total-material cost cards (the "bricks") so the kept hand skews
        # toward affordable openers. Falls back to FIFO if cost is missing.
        from .types import ZoneType  # local import keeps adapter lean
        hand = game.state.zones.get(f"hand_{player_id}")
        library = game.state.zones.get(f"library_{player_id}")
        if not hand or not library or count <= 0:
            return

        def total_cost(card_id: str) -> int:
            obj = game.state.objects.get(card_id)
            if not obj or not obj.card_def:
                return 0
            mc_cost = getattr(obj.card_def, "mc_cost", None) or {}
            return sum(int(v or 0) for v in mc_cost.values())

        # Sort hand IDs by cost descending (highest cost first → bottom first).
        sorted_ids = sorted(list(hand.objects), key=total_cost, reverse=True)
        to_bottom = sorted_ids[:count]
        for oid in to_bottom:
            obj = game.state.objects.get(oid)
            if oid in hand.objects:
                hand.objects.remove(oid)
            library.objects.append(oid)
            if obj:
                obj.zone = ZoneType.LIBRARY
                obj.entered_zone_at = game.state.timestamp

    def apply_player_damage(self, player, amount, state):
        # Avatar armor reduces incoming player damage while equipped.
        from .minecraft import avatar_armor
        player.life -= max(0, amount - avatar_armor(state, player.id))
        return 0

    def post_creature_damage_destroy_check(self, obj, event, state):
        from .types import CardType, Event, EventType
        from .queries import get_toughness

        if not (
            CardType.MC_MOB in obj.characteristics.types
            or CardType.MC_STRUCTURE in obj.characteristics.types
            or CardType.MC_BLOCK in obj.characteristics.types
        ):
            return []
        toughness = get_toughness(obj, state)
        if toughness is not None and obj.state.damage >= toughness:
            return [Event(
                type=EventType.OBJECT_DESTROYED,
                payload={"object_id": obj.id, "reason": "minecraft_damage"},
                source=event.source,
                controller=event.controller,
            )]
        return []

    def register_system_interceptors(self, game):
        from .minecraft import register_minecraft_system_interceptors
        register_minecraft_system_interceptors(game)

    def register_ai_player(self, game, player_id):
        if hasattr(game.turn_manager, "set_ai_player"):
            game.turn_manager.set_ai_player(player_id)


# =============================================================================
# SCP Containment TCG
# =============================================================================

class SCPModeAdapter(GameModeAdapter):
    """SCP: SECURE / CONTAIN / SUBVERT — asymmetric Foundation-vs-Insurgency mode."""
    mode: str = "scp"

    def default_max_hand_size(self):
        return 999  # scp enforces MAX_HAND itself at end of turn (scp.discard_to_max)

    def create_mana_system(self, state):
        return None

    def create_turn_manager(self, state):
        from .scp_turn import SCPTurnManager
        return SCPTurnManager(state)

    async def setup_starting_hands(self, game, player_ids):
        # scp's canonical setup is scp.setup_scp_game (factions + decks + hands).
        return True

    def skips_turn_order_setup(self) -> bool:
        # The server adapter's setup_game runs scp.setup_scp_game, which sets the
        # foundation-first turn order and opening hands; game.start_game must not re-order
        # or run MTG mulligans (mirror YGO).
        return True

    def register_ai_player(self, game, player_id):
        if hasattr(game.turn_manager, "set_ai_player"):
            game.turn_manager.set_ai_player(player_id)


# =============================================================================
# Depths (submarine fleet)
# =============================================================================

def _build_depths_adapter() -> GameModeAdapter:
    """Construct the DepthsModeAdapter lazily to avoid an import cycle."""
    from .depths import _depths_mode_adapter_class
    return _depths_mode_adapter_class()()


def _build_finance_adapter() -> "GameModeAdapter":
    """Construct the FinanceModeAdapter lazily to avoid an import cycle."""
    from .finance import FinanceModeAdapter
    return FinanceModeAdapter()


def _build_cats_adapter() -> "GameModeAdapter":
    """Construct the CatsModeAdapter lazily to avoid an import cycle."""
    from .cats import CatsModeAdapter
    return CatsModeAdapter()


def _build_clankers_adapter() -> "GameModeAdapter":
    """Construct the ClankersModeAdapter lazily to avoid an import cycle."""
    from .clankers import ClankersModeAdapter
    return ClankersModeAdapter()


# =============================================================================
# Registry
# =============================================================================

_REGISTRY: dict[str, GameModeAdapter] = {
    "mtg": MTGModeAdapter(),
    "hearthstone": HearthstoneModeAdapter(),
    "pokemon": PokemonModeAdapter(),
    "yugioh": YugiohModeAdapter(),
    "minecraft": MinecraftModeAdapter(),
    "scp": SCPModeAdapter(),
    "depths": _build_depths_adapter(),
    "finance": _build_finance_adapter(),
    "cats": _build_cats_adapter(),
    "clankers": _build_clankers_adapter(),
}


def get_mode_adapter(game_mode: str) -> GameModeAdapter:
    """Look up the adapter for a given mode string. Unknown modes fall back to MTG."""
    adapter = _REGISTRY.get(game_mode)
    if adapter is None:
        return _REGISTRY["mtg"]
    return adapter
