"""The five Yu-Gi-Oh! decks of the table: 40 cards each, and what may come out of the extra deck."""
from __future__ import annotations

from dataclasses import dataclass

from src.cards.yugioh import core_cards  # noqa: F401  (fills CARDS)
from src.engine.yugioh_core import CARDS


@dataclass(frozen=True)
class DuelDeck:
    id: str
    name: str
    line: str
    face: str  # the card whose picture stands for the deck
    main: tuple[str, ...]
    extra: tuple[str, ...] = ()


def _cards(listed: str) -> tuple[str, ...]:
    """``2 Sakuretsu Armor`` on a line is two of them."""
    out: list[str] = []
    for line in filter(None, (x.strip() for x in listed.splitlines())):
        n, name = line.split(" ", 1)
        if name not in CARDS:
            raise ValueError(f"there is no card called {name!r}")
        out += [name] * int(n)
    return tuple(out)


DECKS: dict[str, DuelDeck] = {d.id: d for d in (
    DuelDeck("warrior", "Warriors", "Cheap fighters that fetch each other, make each other stronger and attack early.",
             "Marauding Captain", _cards("""
        3 Marauding Captain
        2 Command Knight
        2 Goblin Attack Force
        1 Breaker the Magical Warrior
        2 D.D. Warrior Lady
        2 Elemental HERO Wildheart
        2 Warrior Lady of the Wasteland
        1 Amazoness Swords Woman
        1 Exiled Force
        2 Don Zaloog
        2 Elemental HERO Stratos
        3 Reinforcement of the Army
        2 The A. Forces
        1 Pot of Greed
        1 Heavy Storm
        1 Mystical Space Typhoon
        2 Smashing Ground
        1 Nobleman of Crossout
        1 Snatch Steal
        1 Premature Burial
        1 Mirror Force
        2 Sakuretsu Armor
        1 Ring of Destruction
        1 Call of the Haunted
        2 Bottomless Trap Hole
    """)),
    DuelDeck("goat", "Goat Control", "Four sheep hold the line while every trade leaves you a card ahead.",
             "Black Luster Soldier - Envoy of the Beginning", _cards("""
        1 Black Luster Soldier - Envoy of the Beginning
        1 Chaos Sorcerer
        1 Airknight Parshath
        1 Tribe-Infecting Virus
        1 Breaker the Magical Warrior
        1 D.D. Warrior Lady
        2 Magician of Faith
        1 Sangan
        1 Sinister Serpent
        2 Spirit Reaper
        2 Dekoichi the Battlechanted Locomotive
        1 Man-Eater Bug
        1 Pot of Greed
        1 Graceful Charity
        1 Heavy Storm
        2 Mystical Space Typhoon
        1 Snatch Steal
        1 Premature Burial
        2 Nobleman of Crossout
        3 Metamorphosis
        3 Scapegoat
        1 Book of Moon
        1 Mirror Force
        1 Torrential Tribute
        1 Ring of Destruction
        2 Sakuretsu Armor
        1 Call of the Haunted
        1 Dust Tornado
        1 Solemn Judgment
        1 Bottomless Trap Hole
    """), ("Thousand-Eyes Restrict", "Thousand-Eyes Restrict", "Dark Balter the Terrible")),
    DuelDeck("monarch", "Monarchs", "Trade a small monster for a king that breaks something as it lands.",
             "Raiza the Storm Monarch", _cards("""
        2 Mobius the Frost Monarch
        1 Thestalos the Firestorm Monarch
        1 Caius the Shadow Monarch
        2 Raiza the Storm Monarch
        2 Treeborn Frog
        1 Cyber Dragon
        3 Gravekeeper's Spy
        2 Gravekeeper's Guard
        1 Sangan
        3 Mystic Tomato
        1 Spirit Reaper
        1 Kuriboh
        2 Dekoichi the Battlechanted Locomotive
        2 Soul Exchange
        1 Book of Moon
        2 Enemy Controller
        1 Pot of Greed
        1 Graceful Charity
        1 Heavy Storm
        1 Mystical Space Typhoon
        1 Dark Hole
        1 Monster Reborn
        2 Brain Control
        1 Mirror Force
        1 Torrential Tribute
        1 Ring of Destruction
        1 Compulsory Evacuation Device
        1 Call of the Haunted
    """)),
    DuelDeck("burn", "Burn", "Few of them may attack, and everything they own costs them life points.",
             "Lava Golem", _cards("""
        3 Stealth Bird
        3 Des Koala
        1 Marshmallon
        3 Giant Germ
        2 Lava Golem
        3 Solar Flare Dragon
        1 Cannon Soldier
        1 Spirit Reaper
        2 Chain Strike
        1 Pot of Greed
        1 Wave-Motion Cannon
        1 Messenger of Peace
        2 Poison of the Old Man
        1 Swords of Revealing Light
        1 Mystical Space Typhoon
        1 Just Desserts
        1 Secret Barrel
        1 Nightmare Wheel
        1 Compulsory Evacuation Device
        1 Ojama Trio
        1 Gravity Bind
        1 Magic Cylinder
        2 Dimension Wall
        1 Ceasefire
        1 Mirror Force
        1 Ring of Destruction
        1 Torrential Tribute
        1 Waboku
    """)),
    DuelDeck("dragon", "Dragons", "The biggest attackers there are, and a graveyard they come back from.",
             "Blue-Eyes White Dragon", _cards("""
        3 Blue-Eyes White Dragon
        3 The White Stone of Legend
        2 Luster Dragon
        3 Blizzard Dragon
        2 Spear Dragon
        3 Masked Dragon
        2 Decoy Dragon
        1 Exploder Dragon
        1 Dragon's Mirror
        2 Ancient Rules
        2 Trade-In
        2 Cards of Consonance
        3 Stamping Destruction
        1 Pot of Greed
        1 Graceful Charity
        1 Heavy Storm
        1 Monster Reborn
        1 Premature Burial
        1 Snatch Steal
        1 Mirror Force
        1 Ring of Destruction
        1 Call of the Haunted
        1 Torrential Tribute
        1 Bottomless Trap Hole
    """), ("Five-Headed Dragon",)),
)}
