"""
Hearthstone Deck Definitions

30-card decks for each class following Hearthstone deck-building rules:
- Exactly 30 cards
- Max 2 copies of any card (1 for Legendaries)
- Class cards + Neutral cards allowed
"""

import re

from src.engine.types import CardType
from src.cards.hearthstone.basic import (
    KOBOLD_GEOMANCER,
    LEPER_GNOME,
    NIGHTBLADE,
    RIVER_CROCOLISK,
    STORMWIND_CHAMPION,
)
from src.cards.hearthstone.classic import (
    ARCANE_INTELLECT,
    ARCANE_MISSILES,
    ARCANITE_REAPER,
    ARGENT_COMMANDER,
    AZURE_DRAKE,
    BACKSTAB,
    BOULDERFIST_OGRE,
    CHILLWIND_YETI,
    CONSECRATION,
    DARK_IRON_DWARF,
    DEFENDER_OF_ARGUS,
    DIRE_WOLF_ALPHA,
    EARTHEN_RING_FARSEER,
    FIERY_WAR_AXE,
    FIREBALL,
    FLAMESTRIKE,
    FROSTBOLT,
    HARVEST_GOLEM,
    INJURED_BLADEMASTER,
    KNIFE_JUGGLER,
    LOOT_HOARDER,
    MIND_CONTROL,
    POLYMORPH,
    RECKLESS_ROCKETEER,
    SEN_JIN_SHIELDMASTA,
    SHATTERED_SUN_CLERIC,
    SILVER_HAND_KNIGHT,
    SPRINT,
    STRANGLETHORN_TIGER,
    SUNWALKER,
    SYLVANAS_WINDRUNNER,
    TRUESILVER_CHAMPION,
    WATER_ELEMENTAL,
)
from src.cards.hearthstone.mage import (
    BLIZZARD,
    FROST_NOVA,
    KIRIN_TOR_MAGE,
    MANA_WYRM,
    MIRROR_IMAGE,
    SORCERERS_APPRENTICE,
)
from src.cards.hearthstone.warrior import (
    ARATHI_WEAPONSMITH,
    ARMORSMITH,
    BRAWL,
    CRUEL_TASKMASTER,
    EXECUTE,
    FROTHING_BERSERKER,
    GOREHOWL,
    GROMMASH_HELLSCREAM,
    HEROIC_STRIKE,
    INNER_RAGE,
    KOR_KRON_ELITE,
    MORTAL_STRIKE,
    SHIELD_BLOCK,
    SHIELD_SLAM,
    SLAM,
    WHIRLWIND,
)
from src.cards.hearthstone.hunter import (
    ANIMAL_COMPANION,
    ARCANE_SHOT,
    EAGLEHORN_BOW,
    EXPLOSIVE_TRAP,
    FREEZING_TRAP,
    HOUNDMASTER,
    KILL_COMMAND,
    MULTI_SHOT,
    SAVANNAH_HIGHMANE,
    SCAVENGING_HYENA,
    STARVING_BUZZARD,
    TIMBER_WOLF,
    TRACKING,
    UNLEASH_THE_HOUNDS,
)
from src.cards.hearthstone.paladin import (
    ALDOR_PEACEKEEPER,
    AVENGING_WRATH,
    BLESSING_OF_KINGS,
    BLESSING_OF_MIGHT,
    DIVINE_FAVOR,
    EQUALITY,
    GUARDIAN_OF_KINGS,
    LAY_ON_HANDS,
    NOBLE_SACRIFICE,
    SWORD_OF_JUSTICE,
    TIRION_FORDRING,
)
from src.cards.hearthstone.priest import (
    AUCHENAI_SOULPRIEST,
    CABAL_SHADOW_PRIEST,
    CIRCLE_OF_HEALING,
    DIVINE_SPIRIT,
    HOLY_FIRE,
    HOLY_NOVA,
    HOLY_SMITE,
    MASS_DISPEL,
    NORTHSHIRE_CLERIC,
    POWER_WORD_SHIELD,
    SHADOW_WORD_DEATH,
    SHADOW_WORD_PAIN,
    SILENCE_SPELL,
    TEMPLE_ENFORCER,
    THOUGHTSTEAL,
)
from src.cards.hearthstone.rogue import (
    ASSASSINATE,
    COLD_BLOOD,
    DEADLY_POISON,
    DEFIAS_RINGLEADER,
    EVISCERATE,
    FAN_OF_KNIVES,
    PREPARATION,
    SAP,
    SI7_AGENT,
)
from src.cards.hearthstone.shaman import (
    AL_AKIR_THE_WINDLORD,
    ANCESTRAL_HEALING,
    BLOODLUST,
    EARTH_ELEMENTAL,
    EARTH_SHOCK,
    FERAL_SPIRIT,
    FIRE_ELEMENTAL,
    FLAMETONGUE_TOTEM,
    FORKED_LIGHTNING,
    HEX,
    LAVA_BURST,
    LIGHTNING_BOLT,
    LIGHTNING_STORM,
    MANA_TIDE_TOTEM,
    STORMFORGED_AXE,
)
from src.cards.hearthstone.warlock import (
    DOOMGUARD,
    FLAME_IMP,
    MORTAL_COIL,
    POWER_OVERWHELMING,
    SOULFIRE,
    SUCCUBUS,
    VOIDWALKER,
)
from src.cards.hearthstone.druid import (
    ANCIENT_OF_LORE,
    ANCIENT_OF_WAR,
    CENARIUS,
    CLAW,
    DRUID_OF_THE_CLAW,
    FORCE_OF_NATURE,
    INNERVATE,
    IRONBARK_PROTECTOR,
    KEEPER_OF_THE_GROVE,
    MARK_OF_NATURE,
    NOURISH,
    SAVAGE_ROAR,
    STARFIRE,
    SWIPE,
    WILD_GROWTH,
    WRATH,
)


# =============================================================================
# Mage Deck - Spell-Heavy Tempo
# =============================================================================
# Strategy: Control the board with efficient spells (Frostbolt, Fireball,
# Flamestrike), grow Mana Wyrm with spell casts, finish with burn damage.
# Curve: aggressive early with Mana Wyrm + spells, strong midgame removal.
MAGE_DECK = [
    # 0-cost (2 cards)
    MIRROR_IMAGE, MIRROR_IMAGE,

    # 1-cost (4 cards)
    ARCANE_MISSILES, ARCANE_MISSILES,
    MANA_WYRM, MANA_WYRM,

    # 2-cost (6 cards)
    FROSTBOLT, FROSTBOLT,
    SORCERERS_APPRENTICE, SORCERERS_APPRENTICE,
    KOBOLD_GEOMANCER, LOOT_HOARDER,

    # 3-cost (6 cards)
    ARCANE_INTELLECT, ARCANE_INTELLECT,
    FROST_NOVA, KIRIN_TOR_MAGE,
    HARVEST_GOLEM, HARVEST_GOLEM,

    # 4-cost (6 cards)
    FIREBALL, FIREBALL,
    POLYMORPH, POLYMORPH,
    WATER_ELEMENTAL, WATER_ELEMENTAL,

    # 5-cost (2 cards)
    AZURE_DRAKE, AZURE_DRAKE,

    # 6-cost (2 cards)
    BLIZZARD, BOULDERFIST_OGRE,

    # 7-cost (2 cards)
    FLAMESTRIKE, FLAMESTRIKE,
]

# =============================================================================
# Warrior Deck - Weapon/Armor Control
# =============================================================================
# Strategy: Gain armor with Shield Block and Armorsmith, control the board
# with weapons (Fiery War Axe, Arcanite Reaper) and removal (Execute),
# Whirlwind combos with Execute and Frothing Berserker for value.
WARRIOR_DECK = [
    # 0-cost (2 cards)
    INNER_RAGE, INNER_RAGE,

    # 1-cost (4 cards)
    EXECUTE, EXECUTE,
    SHIELD_SLAM, WHIRLWIND,

    # 2-cost (6 cards)
    ARMORSMITH, ARMORSMITH,
    CRUEL_TASKMASTER, CRUEL_TASKMASTER,
    HEROIC_STRIKE, SLAM,

    # 3-cost (6 cards)
    FIERY_WAR_AXE, FIERY_WAR_AXE,
    SHIELD_BLOCK, SHIELD_BLOCK,
    FROTHING_BERSERKER, FROTHING_BERSERKER,

    # 4-cost (4 cards)
    KOR_KRON_ELITE, KOR_KRON_ELITE,
    ARATHI_WEAPONSMITH, MORTAL_STRIKE,

    # 5-cost (4 cards)
    ARCANITE_REAPER, BRAWL,
    AZURE_DRAKE, AZURE_DRAKE,

    # 7-cost (2 cards)
    GOREHOWL, STORMWIND_CHAMPION,

    # 8-cost finisher + anti-aggro stabilizer
    GROMMASH_HELLSCREAM, SEN_JIN_SHIELDMASTA,
]

# =============================================================================
# Hunter Deck - Face/Beast Aggro
# =============================================================================
# Strategy: Flood the board with cheap Beasts, buff with Timber Wolf and
# Houndmaster, use Kill Command for 5 damage burst with Beast synergy.
# Aggressive mana curve focused on ending the game fast.
HUNTER_DECK = [
    # 1-cost (8 cards)
    ARCANE_SHOT, ARCANE_SHOT,
    TRACKING, TRACKING,
    TIMBER_WOLF, TIMBER_WOLF,
    LEPER_GNOME, LEPER_GNOME,

    # 2-cost (6 cards)
    SCAVENGING_HYENA, SCAVENGING_HYENA,
    KNIFE_JUGGLER, KNIFE_JUGGLER,
    EXPLOSIVE_TRAP, FREEZING_TRAP,

    # 3-cost (6 cards)
    KILL_COMMAND, KILL_COMMAND,
    ANIMAL_COMPANION, ANIMAL_COMPANION,
    EAGLEHORN_BOW, UNLEASH_THE_HOUNDS,

    # 4-cost (4 cards)
    HOUNDMASTER, HOUNDMASTER,
    MULTI_SHOT, MULTI_SHOT,

    # 5-cost (2 cards)
    STARVING_BUZZARD, STRANGLETHORN_TIGER,

    # 6-cost (4 cards)
    SAVANNAH_HIGHMANE, SAVANNAH_HIGHMANE,
    RECKLESS_ROCKETEER, ARGENT_COMMANDER,
]

# =============================================================================
# Paladin Deck - Midrange Buff/Control
# =============================================================================
# Strategy: Strong buffs (Blessing of Kings, Blessing of Might) turn
# cheap minions into threats. Consecration and Truesilver Champion for
# board control. Guardian of Kings and Holy Light for sustain.
PALADIN_DECK = [
    # 1-cost (4 cards)
    BLESSING_OF_MIGHT, BLESSING_OF_MIGHT,
    NOBLE_SACRIFICE, NOBLE_SACRIFICE,

    # 2-cost (4 cards)
    EQUALITY, EQUALITY,
    KNIFE_JUGGLER, KNIFE_JUGGLER,

    # 3-cost (6 cards)
    ALDOR_PEACEKEEPER, ALDOR_PEACEKEEPER,
    SWORD_OF_JUSTICE, HARVEST_GOLEM,
    HARVEST_GOLEM, DIVINE_FAVOR,

    # 4-cost (8 cards)
    BLESSING_OF_KINGS, BLESSING_OF_KINGS,
    CONSECRATION, CONSECRATION,
    TRUESILVER_CHAMPION, TRUESILVER_CHAMPION,
    CHILLWIND_YETI, SEN_JIN_SHIELDMASTA,

    # 5-cost (2 cards)
    AZURE_DRAKE, SILVER_HAND_KNIGHT,

    # 6-cost (2 cards)
    AVENGING_WRATH, SUNWALKER,

    # 7-cost (2 cards)
    GUARDIAN_OF_KINGS, GUARDIAN_OF_KINGS,

    # 8-cost (2 cards) - Legendary
    TIRION_FORDRING, LAY_ON_HANDS,
]

# =============================================================================
# Priest Deck - Control/Healing
# =============================================================================
# Strategy: Heal minions to keep them alive, buff health with Divine Spirit
# and Power Word: Shield, remove threats with Shadow Word: Pain/Death.
# Holy Nova for board clear + heal. Mind Control as ultimate late-game answer.
PRIEST_DECK = [
    # 0-cost (2 cards)
    CIRCLE_OF_HEALING, SILENCE_SPELL,

    # 1-cost (6 cards)
    NORTHSHIRE_CLERIC, NORTHSHIRE_CLERIC,
    POWER_WORD_SHIELD, POWER_WORD_SHIELD,
    HOLY_SMITE, HOLY_SMITE,

    # 2-cost (4 cards)
    SHADOW_WORD_PAIN, SHADOW_WORD_PAIN,
    DIVINE_SPIRIT, DIVINE_SPIRIT,

    # 3-cost (4 cards)
    SHADOW_WORD_DEATH, SHADOW_WORD_DEATH,
    THOUGHTSTEAL, INJURED_BLADEMASTER,

    # 4-cost (6 cards)
    AUCHENAI_SOULPRIEST, AUCHENAI_SOULPRIEST,
    MASS_DISPEL, CHILLWIND_YETI,
    SEN_JIN_SHIELDMASTA, SEN_JIN_SHIELDMASTA,

    # 5-cost (2 cards)
    HOLY_NOVA, HOLY_NOVA,

    # 6-cost (4 cards)
    HOLY_FIRE, TEMPLE_ENFORCER,
    CABAL_SHADOW_PRIEST, SYLVANAS_WINDRUNNER,

    # 10-cost (2 cards)
    MIND_CONTROL, MIND_CONTROL,
]

# =============================================================================
# Rogue Deck - Tempo/Combo
# =============================================================================
# Strategy: Cheap removal (Backstab, Eviscerate, SI:7 Agent combo) to
# maintain board control. Cold Blood on stealthed minions for big damage.
# Sprint for late-game refill. Efficient tempo plays every turn.
ROGUE_DECK = [
    # 0-cost (4 cards)
    BACKSTAB, BACKSTAB,
    PREPARATION, PREPARATION,

    # 1-cost (4 cards)
    COLD_BLOOD, COLD_BLOOD,
    DEADLY_POISON, DEADLY_POISON,

    # 2-cost (6 cards)
    EVISCERATE, EVISCERATE,
    SAP, SAP,
    DEFIAS_RINGLEADER, DEFIAS_RINGLEADER,

    # 3-cost (6 cards)
    SI7_AGENT, SI7_AGENT,
    FAN_OF_KNIVES, FAN_OF_KNIVES,
    EARTHEN_RING_FARSEER, HARVEST_GOLEM,

    # 4-cost (2 cards)
    DARK_IRON_DWARF, DARK_IRON_DWARF,

    # 5-cost (4 cards)
    ASSASSINATE, ASSASSINATE,
    AZURE_DRAKE, AZURE_DRAKE,

    # 6-cost (2 cards)
    ARGENT_COMMANDER, ARGENT_COMMANDER,

    # 7-cost (2 cards)
    SPRINT, SPRINT,
]

# =============================================================================
# Shaman Deck - Midrange Overload
# =============================================================================
# Strategy: Efficient overload cards (Lightning Bolt, Lightning Storm) for
# early removal, Flametongue Totem and Feral Spirit for board presence.
# Fire Elemental as a strong 6-drop finisher. Bloodlust for burst lethal.
SHAMAN_DECK = [
    # 0-cost (1 card)
    ANCESTRAL_HEALING,

    # 1-cost (5 cards)
    LIGHTNING_BOLT, LIGHTNING_BOLT,
    EARTH_SHOCK, EARTH_SHOCK,
    FORKED_LIGHTNING,

    # 2-cost (4 cards)
    FLAMETONGUE_TOTEM, FLAMETONGUE_TOTEM,
    STORMFORGED_AXE, STORMFORGED_AXE,

    # 3-cost (8 cards)
    FERAL_SPIRIT, FERAL_SPIRIT,
    HEX, HEX,
    LIGHTNING_STORM, LIGHTNING_STORM,
    LAVA_BURST, MANA_TIDE_TOTEM,

    # 4-cost (2 cards)
    CHILLWIND_YETI, DEFENDER_OF_ARGUS,

    # 5-cost (4 cards)
    EARTH_ELEMENTAL, BLOODLUST,
    AZURE_DRAKE, AZURE_DRAKE,

    # 6-cost (4 cards)
    FIRE_ELEMENTAL, FIRE_ELEMENTAL,
    ARGENT_COMMANDER, BOULDERFIST_OGRE,

    # 8-cost (2 cards) - Legendary
    AL_AKIR_THE_WINDLORD, STORMWIND_CHAMPION,
]

# =============================================================================
# Warlock Deck - Zoo Aggro
# =============================================================================
# Strategy: Cheap efficient minions (Flame Imp, Voidwalker) that leverage
# the Warlock hero power (Life Tap) for card draw. Flood the board fast,
# buff with Power Overwhelming, Doomguard as a 5/7 Charge finisher.
WARLOCK_DECK = [
    # 1-cost (10 cards)
    SOULFIRE, SOULFIRE,
    MORTAL_COIL, MORTAL_COIL,
    FLAME_IMP, FLAME_IMP,
    VOIDWALKER, VOIDWALKER,
    LEPER_GNOME, LEPER_GNOME,

    # 2-cost (6 cards)
    KNIFE_JUGGLER, KNIFE_JUGGLER,
    DIRE_WOLF_ALPHA, DIRE_WOLF_ALPHA,
    SUCCUBUS, LOOT_HOARDER,

    # 3-cost (4 cards)
    HARVEST_GOLEM, HARVEST_GOLEM,
    SHATTERED_SUN_CLERIC, SHATTERED_SUN_CLERIC,

    # 4-cost (4 cards)
    DARK_IRON_DWARF, DARK_IRON_DWARF,
    DEFENDER_OF_ARGUS, DEFENDER_OF_ARGUS,

    # 5-cost (4 cards)
    DOOMGUARD, DOOMGUARD,
    NIGHTBLADE, NIGHTBLADE,

    # 1-cost buff (2 cards)
    POWER_OVERWHELMING, POWER_OVERWHELMING,
]

# =============================================================================
# Druid Deck - Ramp/Big Minions
# =============================================================================
# Strategy: Ramp with Innervate and Wild Growth to reach big minions early.
# Swipe and Wrath for removal. Druid of the Claw for flexible midgame.
# Force of Nature + Savage Roar combo for burst finisher (14 damage).
DRUID_DECK = [
    # 0-cost (2 cards)
    INNERVATE, INNERVATE,

    # 1-cost (2 cards)
    CLAW, CLAW,

    # 2-cost (4 cards)
    WILD_GROWTH, WILD_GROWTH,
    WRATH, WRATH,
    RIVER_CROCOLISK,

    # 3-cost (3 cards)
    SAVAGE_ROAR,
    MARK_OF_NATURE, HARVEST_GOLEM,

    # 4-cost (4 cards)
    SWIPE, SWIPE,
    KEEPER_OF_THE_GROVE, KEEPER_OF_THE_GROVE,

    # 5-cost (4 cards)
    DRUID_OF_THE_CLAW, DRUID_OF_THE_CLAW,
    NOURISH, AZURE_DRAKE,

    # 6-cost (2 cards)
    FORCE_OF_NATURE, STARFIRE,

    # 7-cost (4 cards)
    ANCIENT_OF_LORE, ANCIENT_OF_LORE,
    ANCIENT_OF_WAR, ANCIENT_OF_WAR,

    # 8-cost (2 cards)
    IRONBARK_PROTECTOR, IRONBARK_PROTECTOR,

    # 9-cost legendary + midgame stabilizer
    CENARIUS, SEN_JIN_SHIELDMASTA,
]


# =============================================================================
# Deck Registry
# =============================================================================
HEARTHSTONE_DECKS = {
    "Mage": MAGE_DECK,
    "Warrior": WARRIOR_DECK,
    "Hunter": HUNTER_DECK,
    "Paladin": PALADIN_DECK,
    "Priest": PRIEST_DECK,
    "Rogue": ROGUE_DECK,
    "Shaman": SHAMAN_DECK,
    "Warlock": WARLOCK_DECK,
    "Druid": DRUID_DECK,
}

HEARTHSTONE_DECK_ROLES = {
    "Mage": "tempo",
    "Warrior": "control",
    "Hunter": "aggro",
    "Paladin": "midrange",
    "Priest": "control",
    "Rogue": "tempo",
    "Shaman": "midrange",
    "Warlock": "aggro",
    "Druid": "ramp",
}


def get_deck_for_hero(hero_class: str):
    """Get the appropriate deck for a hero class."""
    return HEARTHSTONE_DECKS.get(hero_class, MAGE_DECK)


def deck_mana_cost(card) -> int:
    """Return the generic Hearthstone mana cost encoded on a card definition."""
    if not getattr(card, "mana_cost", None):
        return 0
    return sum(int(num) for num in re.findall(r"\{(\d+)\}", card.mana_cost))


def damage_text_can_reach_face(text: str) -> bool:
    """Conservatively detect damage text that can reliably pressure heroes."""
    lower = (text or "").lower()
    if "deal" not in lower or "damage" not in lower:
        return False
    blocked_patterns = (
        r"\bto\s+(?:an?\s+)?(?:enemy\s+)?minion\b",
        r"\ball\s+(?:enemy\s+)?minions\b",
        r"\bminions\b",
        r"\bhimself\b",
        r"\bitself\b",
    )
    if any(re.search(pattern, lower) for pattern in blocked_patterns):
        return False
    if "random enemy" in lower:
        return False
    if "restore health" in lower:
        return False
    return True


def analyze_deck_quality(deck: list) -> dict:
    """Return compact deckbuilding metrics for static Hearthstone decks."""
    curve: dict[int, int] = {}
    minion_count = 0
    spell_count = 0
    weapon_count = 0
    draw_count = 0
    burn_count = 0
    reliable_reach_count = 0
    ramp_count = 0
    taunt_count = 0
    dead_zero_minion_count = 0

    for card in deck:
        cost = deck_mana_cost(card)
        curve[cost] = curve.get(cost, 0) + 1

        types = card.characteristics.types if card.characteristics else set()
        text = (card.text or "").lower()
        abilities = card.characteristics.abilities if card.characteristics else []
        keywords = {
            ability.get("keyword", "").lower()
            for ability in abilities
            if isinstance(ability, dict)
        }

        if CardType.MINION in types:
            minion_count += 1
            has_text = bool(text.strip())
            if cost == 0 and not has_text and not keywords:
                dead_zero_minion_count += 1
        if CardType.SPELL in types:
            spell_count += 1
        if CardType.WEAPON in types:
            weapon_count += 1
        if "draw" in text:
            draw_count += 1
        if "deal" in text and "damage" in text:
            burn_count += 1
        if damage_text_can_reach_face(text):
            reliable_reach_count += 1
        if "mana crystal" in text or "mana crystals" in text:
            ramp_count += 1
        if "taunt" in text or "taunt" in keywords:
            taunt_count += 1

    early_count = sum(count for cost, count in curve.items() if cost <= 2)
    early_minion_count = 0
    for card in deck:
        cost = deck_mana_cost(card)
        types = card.characteristics.types if card.characteristics else set()
        if cost <= 2 and CardType.MINION in types:
            early_minion_count += 1
    midgame_count = sum(count for cost, count in curve.items() if 3 <= cost <= 5)
    top_heavy_count = sum(count for cost, count in curve.items() if cost >= 7)
    average_cost = (
        sum(cost * count for cost, count in curve.items()) / len(deck)
        if deck else 0.0
    )
    quality_flags = []
    if len(deck) != 30:
        quality_flags.append("wrong_size")
    if early_count < 8:
        quality_flags.append("low_early_game")
    if minion_count < 10:
        quality_flags.append("low_minion_count")
    if dead_zero_minion_count:
        quality_flags.append("dead_zero_minions")

    return {
        "size": len(deck),
        "curve": dict(sorted(curve.items())),
        "average_cost": round(average_cost, 2),
        "early_count": early_count,
        "early_minion_count": early_minion_count,
        "midgame_count": midgame_count,
        "top_heavy_count": top_heavy_count,
        "minion_count": minion_count,
        "spell_count": spell_count,
        "weapon_count": weapon_count,
        "draw_count": draw_count,
        "burn_count": burn_count,
        "reliable_reach_count": reliable_reach_count,
        "ramp_count": ramp_count,
        "taunt_count": taunt_count,
        "dead_zero_minion_count": dead_zero_minion_count,
        "quality_flags": quality_flags,
    }


def analyze_all_decks() -> dict[str, dict]:
    """Return quality metrics for every registered Hearthstone class deck."""
    summaries = {}
    for hero_class, deck in HEARTHSTONE_DECKS.items():
        role = HEARTHSTONE_DECK_ROLES.get(hero_class, "midrange")
        summary = {
            **analyze_deck_quality(deck),
            "role": role,
        }
        summary["role_quality_flags"] = deck_role_quality_flags(role, summary)
        summaries[hero_class] = summary
    return summaries


def analyze_custom_set_decks() -> dict[str, dict]:
    """Return quality metrics for Hearthstone custom/expansion set decks."""
    from src.cards.hearthstone.stormrift import STORMRIFT_DECKS
    from src.cards.hearthstone.frierenrift import FRIERENRIFT_DECKS
    from src.cards.hearthstone.riftclash import RIFTCLASH_DECKS

    custom_decks = {
        "Stormrift Pyromancer": ("aggro", STORMRIFT_DECKS["Pyromancer"]),
        "Stormrift Cryomancer": ("control", STORMRIFT_DECKS["Cryomancer"]),
        "Frierenrift Frieren": ("midrange", FRIERENRIFT_DECKS["Frieren"]),
        "Frierenrift Macht": ("midrange", FRIERENRIFT_DECKS["Macht"]),
        "Riftclash Pyromancer": ("midrange", RIFTCLASH_DECKS["Pyromancer"]),
        "Riftclash Cryomancer": ("control", RIFTCLASH_DECKS["Cryomancer"]),
    }
    summaries = {}
    for label, (role, deck) in custom_decks.items():
        valid, validation_error = validate_deck(deck)
        summary = {
            **analyze_deck_quality(deck),
            "role": role,
            "valid": valid,
            "validation_error": validation_error,
        }
        summary["role_quality_flags"] = deck_role_quality_flags(role, summary)
        summaries[label] = summary
    return summaries


def deck_role_quality_flags(role: str, summary: dict) -> list[str]:
    """Return role-specific deckbuilding deficits for a deck summary."""
    flags = []
    if role == "aggro":
        if summary["early_count"] < 14:
            flags.append("aggro_low_early_count")
        if summary["minion_count"] < 16:
            flags.append("aggro_low_minion_count")
        if summary["reliable_reach_count"] < 4:
            flags.append("aggro_low_reach")
    elif role == "control":
        if summary["draw_count"] < 4:
            flags.append("control_low_card_draw")
        if summary["taunt_count"] < 1:
            flags.append("control_low_defense")
        if summary["early_count"] < 10:
            flags.append("control_low_early_interaction")
    elif role == "tempo":
        if summary["early_count"] < 12:
            flags.append("tempo_low_early_count")
        if summary["reliable_reach_count"] < 4:
            flags.append("tempo_low_reach")
    elif role == "ramp":
        if summary["ramp_count"] < 4:
            flags.append("ramp_low_ramp_cards")
        if summary["draw_count"] < 5:
            flags.append("ramp_low_card_draw")
        if summary["taunt_count"] < 4:
            flags.append("ramp_low_stabilizers")
        if summary["early_minion_count"] < 1:
            flags.append("ramp_low_early_minions")
        if summary["top_heavy_count"] > 7:
            flags.append("ramp_top_heavy")
    else:
        if summary["early_count"] < 8:
            flags.append("midrange_low_early_count")
        if summary["minion_count"] < 12:
            flags.append("midrange_low_minion_count")
        if summary["midgame_count"] < 12:
            flags.append("midrange_low_midgame_density")
    return flags


def validate_deck(deck: list) -> tuple[bool, str]:
    """
    Validate a Hearthstone deck.

    Returns: (is_valid, error_message)
    """
    if len(deck) != 30:
        return False, f"Deck must have exactly 30 cards (has {len(deck)})"

    # Count card copies
    card_counts = {}
    for card in deck:
        name = card.name
        card_counts[name] = card_counts.get(name, 0) + 1

    # Check max 2 copies rule
    for card_name, count in card_counts.items():
        if count > 2:
            return False, f"Card '{card_name}' has {count} copies (max 2)"

    # Legendary cards are singleton.
    for card in deck:
        rarity = (getattr(card, "rarity", None) or "").lower()
        if rarity == "legendary" and card_counts.get(card.name, 0) > 1:
            return False, f"Legendary card '{card.name}' has more than 1 copy"

    return True, ""


# Validate all decks on module load
for hero_class, deck in HEARTHSTONE_DECKS.items():
    is_valid, error = validate_deck(deck)
    if not is_valid:
        print(f"WARNING: {hero_class} deck is invalid: {error}")
