"""Hyperdraft's engines.

The shared engine: everything is an Event, everything else is an Interceptor (events and the pipeline, the
turn, priority, the stack, combat, mana and targeting; ``game.py`` builds a game on them). Cats plays on its own
pure core, ``cats_core.py``, which reads none of it.

The package imports nothing when it is imported. Each name below loads from its submodule the first time it is
read (a module ``__getattr__``, PEP 562), so ``from src.engine import Game`` works as it always has, and
``import src.engine.cats_core`` loads no other module of ``src``. A submodule read as an attribute
(``src.engine.game``) loads the same way. ``__all__`` and ``dir()`` list the names.

The one thing importing the package does is the event loop policy below, which tests that call
``asyncio.get_event_loop()`` directly rely on.
"""

import asyncio
import importlib


class _CompatEventLoopPolicy(asyncio.DefaultEventLoopPolicy):
    """Back-compat for tests that still call asyncio.get_event_loop() directly."""

    def get_event_loop(self):
        local = getattr(self, "_local", None)
        current = getattr(local, "_loop", None) if local is not None else None
        if current is not None:
            return current

        loop = self.new_event_loop()
        self.set_event_loop(loop)
        return loop


if not isinstance(asyncio.get_event_loop_policy(), _CompatEventLoopPolicy):
    asyncio.set_event_loop_policy(_CompatEventLoopPolicy())


# Each submodule and the names read from it.
_EXPORTS = {
    ".types": (
        "new_id",
        "Event", "EventType", "EventStatus",
        "Interceptor", "InterceptorPriority", "InterceptorAction", "InterceptorResult",
        "InterceptorHandler", "EventFilter",
        "GameObject", "Characteristics", "ObjectState",
        "CardType", "Color", "ZoneType",
        "PokemonType",
        "Player", "Zone", "GameState", "CardDefinition", "CardFace",
        "PendingChoice",
        "GameOptions",
    ),
    ".pipeline": ("EventPipeline",),
    ".queries": (
        "get_power", "get_toughness", "get_types", "get_subtypes", "get_supertypes",
        "get_colors", "has_ability", "is_creature",
    ),
    ".game": (
        "Game",
        "make_creature", "make_instant", "make_enchantment",
        "make_sorcery", "make_artifact", "make_land", "make_planeswalker",
        "make_pokemon", "make_trainer_item", "make_trainer_supporter",
        "make_trainer_stadium", "make_pokemon_tool", "make_basic_energy",
    ),
    ".mana": ("ManaSystem", "ManaPool", "ManaCost", "ManaType", "ManaUnit", "parse_cost", "color_identity"),
    ".stack": (
        "StackManager", "StackItem", "StackItemType", "StackEvent", "SpellBuilder",
        "create_damage_spell", "create_draw_spell", "create_destroy_spell", "create_counter_spell",
        "TriggeredStackItem", "process_pending_triggers", "auto_resolve_pending_triggers",
    ),
    ".turn": ("TurnManager", "TurnState", "Phase", "Step"),
    ".priority": ("PrioritySystem", "PlayerAction", "ActionType", "LegalAction"),
    ".combat": ("CombatManager", "CombatState", "AttackDeclaration", "BlockDeclaration", "DamageAssignment"),
    ".targeting": (
        "TargetingSystem", "TargetFilter", "TargetRequirement", "Target", "TargetType",
        "creature_filter", "permanent_filter", "player_filter", "any_target_filter",
        "spell_filter", "card_in_graveyard_filter",
        "target_creature", "target_any", "target_player", "target_spell",
    ),
    ".plot_saddle": (
        "is_plotted", "can_cast_plotted",
        "pay_plot_cost", "cast_plotted_spell",
        "make_becomes_plotted_trigger",
        "is_saddled", "pay_saddle_cost",
        "make_saddle_trigger", "make_becomes_saddled_trigger",
        "set_saddle_threshold", "reset_saddled_at_eot",
    ),
    ".variant_metrics": ("MTG_BASELINE_RULES", "variant_rule_summary"),
    ".mode_metrics": ("NON_MTG_MODES", "mode_health_summary", "non_mtg_health_report"),
    ".depths": (
        "DepthBand", "DepthsChargeSystem", "ChargeCost", "parse_charge_cost",
        "setup_depths_player", "get_flagship", "vessels_at_depth",
        "is_vessel", "is_mine", "depth_difference", "count_vessels",
        "detection_cost", "opposing_mines_at",
        "FLAGSHIP_DEPTH", "FLAGSHIP_HULL",
    ),
    ".tiered": (
        "TierDefinition", "make_tiered_setup", "make_tiered_resolve",
        "compute_affordable_tiers", "get_chosen_tier_index",
        "get_chosen_tier_indices", "clear_chosen_tier", "TURN_DATA_TIER_KEY",
    ),
    ".spree": (
        "SpreeMode", "make_spree_setup", "make_spree_resolve",
        "compute_affordable_spree_modes", "get_chosen_spree_modes",
        "record_spree_choice", "clear_spree_choice", "open_spree_choice",
        "total_spree_extra_cost", "is_spree_card", "get_spree_modes",
        "get_spree_minmax", "TURN_DATA_SPREE_KEY",
    ),
}

# Names read under another name: package name -> (submodule, its name there).
_RENAMED = {
    "DEPTHS_OPENING_HAND_SIZE": (".depths", "OPENING_HAND_SIZE"),
    "DEPTHS_HAND_SIZE_LIMIT": (".depths", "HAND_SIZE_LIMIT"),
    "DEPTHS_MAX_CHARGE_CAP": (".depths", "MAX_CHARGE_CAP"),
}

_WHERE = {name: (module, name) for module, names in _EXPORTS.items() for name in names} | _RENAMED


def __getattr__(name: str):
    """Load a name of the package from its submodule, or a submodule, the first time it is read."""
    where = _WHERE.get(name)
    if where is not None:
        value = getattr(importlib.import_module(where[0], __name__), where[1])
    elif name.startswith("_"):
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    else:
        try:
            value = importlib.import_module(f"{__name__}.{name}")
        except ModuleNotFoundError as missing:
            if missing.name != f"{__name__}.{name}":
                raise
            raise AttributeError(f"module {__name__!r} has no attribute {name!r}") from None
    globals()[name] = value
    return value


def __dir__() -> list[str]:
    return sorted(set(globals()) | set(_WHERE))


__all__ = [
    # IDs
    'new_id',

    # Events
    'Event', 'EventType', 'EventStatus',

    # Interceptors
    'Interceptor', 'InterceptorPriority', 'InterceptorAction', 'InterceptorResult',
    'InterceptorHandler', 'EventFilter',

    # Game objects
    'GameObject', 'Characteristics', 'ObjectState',
    'CardType', 'Color', 'ZoneType',

    # Other
    'Player', 'Zone', 'GameState', 'CardDefinition', 'CardFace',

    # Player choice system
    'PendingChoice',

    # Pipeline
    'EventPipeline',

    # Queries
    'get_power', 'get_toughness', 'get_types', 'get_subtypes', 'get_supertypes',
    'get_colors', 'has_ability', 'is_creature',

    # Game
    'Game', 'make_creature', 'make_instant', 'make_enchantment',
    'make_sorcery', 'make_artifact', 'make_land', 'make_planeswalker',

    # Mana
    'ManaSystem', 'ManaPool', 'ManaCost', 'ManaType', 'ManaUnit',
    'parse_cost', 'color_identity',

    # Stack
    'StackManager', 'StackItem', 'StackItemType', 'StackEvent', 'SpellBuilder',
    'create_damage_spell', 'create_draw_spell', 'create_destroy_spell', 'create_counter_spell',
    'TriggeredStackItem', 'process_pending_triggers', 'auto_resolve_pending_triggers',
    'GameOptions',

    # Turn
    'TurnManager', 'TurnState', 'Phase', 'Step',

    # Priority
    'PrioritySystem', 'PlayerAction', 'ActionType', 'LegalAction',

    # Combat
    'CombatManager', 'CombatState', 'AttackDeclaration', 'BlockDeclaration', 'DamageAssignment',

    # Targeting
    'TargetingSystem', 'TargetFilter', 'TargetRequirement', 'Target', 'TargetType',
    'creature_filter', 'permanent_filter', 'player_filter', 'any_target_filter',
    'spell_filter', 'card_in_graveyard_filter',
    'target_creature', 'target_any', 'target_player', 'target_spell',

    # OTJ Plot / Saddle
    'is_plotted', 'can_cast_plotted',
    'pay_plot_cost', 'cast_plotted_spell',
    'make_becomes_plotted_trigger',
    'is_saddled', 'pay_saddle_cost',
    'make_saddle_trigger', 'make_becomes_saddled_trigger',
    'set_saddle_threshold', 'reset_saddled_at_eot',

    # Variant metrics
    'MTG_BASELINE_RULES', 'variant_rule_summary',

    # Mode metrics
    'NON_MTG_MODES', 'mode_health_summary', 'non_mtg_health_report',

    # FIN Tiered cost
    'TierDefinition', 'make_tiered_setup', 'make_tiered_resolve',
    'compute_affordable_tiers', 'get_chosen_tier_index',
    'get_chosen_tier_indices', 'clear_chosen_tier', 'TURN_DATA_TIER_KEY',

    # OTJ Spree cost-per-mode
    'SpreeMode', 'make_spree_setup', 'make_spree_resolve',
    'compute_affordable_spree_modes', 'get_chosen_spree_modes',
    'record_spree_choice', 'clear_spree_choice', 'open_spree_choice',
    'total_spree_extra_cost', 'is_spree_card', 'get_spree_modes',
    'get_spree_minmax', 'TURN_DATA_SPREE_KEY',

    # Depths (submarine fleet)
    'DepthBand', 'DepthsChargeSystem', 'ChargeCost', 'parse_charge_cost',
    'setup_depths_player', 'get_flagship', 'vessels_at_depth',
    'is_vessel', 'is_mine', 'depth_difference', 'count_vessels',
    'detection_cost', 'opposing_mines_at',
    'FLAGSHIP_DEPTH', 'FLAGSHIP_HULL',
    'DEPTHS_OPENING_HAND_SIZE', 'DEPTHS_HAND_SIZE_LIMIT',
    'DEPTHS_MAX_CHARGE_CAP',
]
