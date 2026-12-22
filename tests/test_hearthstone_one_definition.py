"""Every Hearthstone card name has one definition, and the class decks still hold the same cards.

When two modules each defined a card under one name, `decks.py`'s star imports kept
whichever module loaded last, the deckbuilder registry kept whichever list came last,
and a test importing the other module tested a card no game uses.
"""

import collections
import importlib
import pkgutil

import src.cards.hearthstone as hearthstone_cards
from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
from src.engine.types import CardDefinition


def _card_definitions(value, depth=0):
    if isinstance(value, CardDefinition):
        yield value
    elif depth < 3 and isinstance(value, (list, tuple, set, frozenset)):
        for item in value:
            yield from _card_definitions(item, depth + 1)
    elif depth < 3 and isinstance(value, dict):
        for item in value.values():
            yield from _card_definitions(item, depth + 1)


def _definitions_by_name():
    """Map each card name to {id(definition): [module.attribute, ...]} over every HS card module."""
    by_name = collections.defaultdict(lambda: collections.defaultdict(list))
    for module_info in pkgutil.iter_modules(hearthstone_cards.__path__):
        module = importlib.import_module(f"{hearthstone_cards.__name__}.{module_info.name}")
        for attribute, value in vars(module).items():
            for card in _card_definitions(value):
                by_name[card.name][id(card)].append(f"{module_info.name}.{attribute}")
    return by_name


def test_every_hearthstone_card_name_has_one_definition():
    by_name = _definitions_by_name()
    assert len(by_name) > 500, "the census found too few cards to be looking at the real modules"

    duplicates = {
        name: sorted(sorted(set(places)) for places in definitions.values())
        for name, definitions in by_name.items()
        if len(definitions) > 1
    }
    assert duplicates == {}, f"card names with more than one definition: {duplicates}"


# The nine class decks as they resolved at 7fdc571e6, before the duplicates were merged.
BASE_DECKS = {
    "Mage": {
        "Arcane Intellect": 2,
        "Arcane Missiles": 2,
        "Azure Drake": 2,
        "Blizzard": 1,
        "Boulderfist Ogre": 1,
        "Fireball": 2,
        "Flamestrike": 2,
        "Frost Nova": 1,
        "Frostbolt": 2,
        "Harvest Golem": 2,
        "Kirin Tor Mage": 1,
        "Kobold Geomancer": 1,
        "Loot Hoarder": 1,
        "Mana Wyrm": 2,
        "Mirror Image": 2,
        "Polymorph": 2,
        "Sorcerer's Apprentice": 2,
        "Water Elemental": 2,
    },
    "Warrior": {
        "Arathi Weaponsmith": 1,
        "Arcanite Reaper": 1,
        "Armorsmith": 2,
        "Azure Drake": 2,
        "Brawl": 1,
        "Cruel Taskmaster": 2,
        "Execute": 2,
        "Fiery War Axe": 2,
        "Frothing Berserker": 2,
        "Gorehowl": 1,
        "Grommash Hellscream": 1,
        "Heroic Strike": 1,
        "Inner Rage": 2,
        "Kor'kron Elite": 2,
        "Mortal Strike": 1,
        "Sen'jin Shieldmasta": 1,
        "Shield Block": 2,
        "Shield Slam": 1,
        "Slam": 1,
        "Stormwind Champion": 1,
        "Whirlwind": 1,
    },
    "Hunter": {
        "Animal Companion": 2,
        "Arcane Shot": 2,
        "Argent Commander": 1,
        "Eaglehorn Bow": 1,
        "Explosive Trap": 1,
        "Freezing Trap": 1,
        "Houndmaster": 2,
        "Kill Command": 2,
        "Knife Juggler": 2,
        "Leper Gnome": 2,
        "Multi-Shot": 2,
        "Reckless Rocketeer": 1,
        "Savannah Highmane": 2,
        "Scavenging Hyena": 2,
        "Starving Buzzard": 1,
        "Stranglethorn Tiger": 1,
        "Timber Wolf": 2,
        "Tracking": 2,
        "Unleash the Hounds": 1,
    },
    "Paladin": {
        "Aldor Peacekeeper": 2,
        "Avenging Wrath": 1,
        "Azure Drake": 1,
        "Blessing of Kings": 2,
        "Blessing of Might": 2,
        "Chillwind Yeti": 1,
        "Consecration": 2,
        "Divine Favor": 1,
        "Equality": 2,
        "Guardian of Kings": 2,
        "Harvest Golem": 2,
        "Knife Juggler": 2,
        "Lay on Hands": 1,
        "Noble Sacrifice": 2,
        "Sen'jin Shieldmasta": 1,
        "Silver Hand Knight": 1,
        "Sunwalker": 1,
        "Sword of Justice": 1,
        "Tirion Fordring": 1,
        "Truesilver Champion": 2,
    },
    "Priest": {
        "Auchenai Soulpriest": 2,
        "Cabal Shadow Priest": 1,
        "Chillwind Yeti": 1,
        "Circle of Healing": 1,
        "Divine Spirit": 2,
        "Holy Fire": 1,
        "Holy Nova": 2,
        "Holy Smite": 2,
        "Injured Blademaster": 1,
        "Mass Dispel": 1,
        "Mind Control": 2,
        "Northshire Cleric": 2,
        "Power Word: Shield": 2,
        "Sen'jin Shieldmasta": 2,
        "Shadow Word: Death": 2,
        "Shadow Word: Pain": 2,
        "Silence": 1,
        "Sylvanas Windrunner": 1,
        "Temple Enforcer": 1,
        "Thoughtsteal": 1,
    },
    "Rogue": {
        "Argent Commander": 2,
        "Assassinate": 2,
        "Azure Drake": 2,
        "Backstab": 2,
        "Cold Blood": 2,
        "Dark Iron Dwarf": 2,
        "Deadly Poison": 2,
        "Defias Ringleader": 2,
        "Earthen Ring Farseer": 1,
        "Eviscerate": 2,
        "Fan of Knives": 2,
        "Harvest Golem": 1,
        "Preparation": 2,
        "SI:7 Agent": 2,
        "Sap": 2,
        "Sprint": 2,
    },
    "Shaman": {
        "Al'Akir the Windlord": 1,
        "Ancestral Healing": 1,
        "Argent Commander": 1,
        "Azure Drake": 2,
        "Bloodlust": 1,
        "Boulderfist Ogre": 1,
        "Chillwind Yeti": 1,
        "Defender of Argus": 1,
        "Earth Elemental": 1,
        "Earth Shock": 2,
        "Feral Spirit": 2,
        "Fire Elemental": 2,
        "Flametongue Totem": 2,
        "Forked Lightning": 1,
        "Hex": 2,
        "Lava Burst": 1,
        "Lightning Bolt": 2,
        "Lightning Storm": 2,
        "Mana Tide Totem": 1,
        "Stormforged Axe": 2,
        "Stormwind Champion": 1,
    },
    "Warlock": {
        "Dark Iron Dwarf": 2,
        "Defender of Argus": 2,
        "Dire Wolf Alpha": 2,
        "Doomguard": 2,
        "Flame Imp": 2,
        "Harvest Golem": 2,
        "Knife Juggler": 2,
        "Leper Gnome": 2,
        "Loot Hoarder": 1,
        "Mortal Coil": 2,
        "Nightblade": 2,
        "Power Overwhelming": 2,
        "Shattered Sun Cleric": 2,
        "Soulfire": 2,
        "Succubus": 1,
        "Voidwalker": 2,
    },
    "Druid": {
        "Ancient of Lore": 2,
        "Ancient of War": 2,
        "Azure Drake": 1,
        "Cenarius": 1,
        "Claw": 2,
        "Druid of the Claw": 2,
        "Force of Nature": 1,
        "Harvest Golem": 1,
        "Innervate": 2,
        "Ironbark Protector": 2,
        "Keeper of the Grove": 2,
        "Mark of Nature": 1,
        "Nourish": 1,
        "River Crocolisk": 1,
        "Savage Roar": 1,
        "Sen'jin Shieldmasta": 1,
        "Starfire": 1,
        "Swipe": 2,
        "Wild Growth": 2,
        "Wrath": 2,
    },
}


def test_class_decks_hold_the_same_cards_as_at_the_base():
    assert sorted(HEARTHSTONE_DECKS) == sorted(BASE_DECKS)
    for hero_class, deck in HEARTHSTONE_DECKS.items():
        counts = dict(collections.Counter(card.name for card in deck))
        assert counts == BASE_DECKS[hero_class], hero_class
