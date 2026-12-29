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
    DuelDeck("warrior", "Warriors", "Summon a cheap warrior each turn and attack. They fetch each other and make each other stronger.",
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
        1 Heavy Storm
        1 Mystical Space Typhoon
        2 Smashing Ground
        1 Nobleman of Crossout
        1 Book of Moon
        1 Snatch Steal
        1 Premature Burial
        1 Mirror Force
        2 Sakuretsu Armor
        1 Ring of Destruction
        1 Call of the Haunted
        2 Bottomless Trap Hole
    """)),
    DuelDeck("goat", "Goat Control", "Block with four sheep, turn one into a strong monster, and destroy their cards until they run out.",
             "Black Luster Soldier - Envoy of the Beginning", _cards("""
        1 Black Luster Soldier - Envoy of the Beginning
        1 Airknight Parshath
        1 Tribe-Infecting Virus
        1 Breaker the Magical Warrior
        1 D.D. Warrior Lady
        2 Blade Knight
        1 Cannon Soldier
        1 Exiled Force
        1 Mystic Tomato
        2 Magician of Faith
        1 Sangan
        1 Sinister Serpent
        1 Spirit Reaper
        2 Dekoichi the Battlechanted Locomotive
        1 Man-Eater Bug
        1 Graceful Charity
        1 Heavy Storm
        2 Mystical Space Typhoon
        1 Snatch Steal
        1 Monster Reborn
        1 Premature Burial
        2 Nobleman of Crossout
        2 Metamorphosis
        3 Scapegoat
        1 Book of Moon
        1 Mirror Force
        1 Torrential Tribute
        1 Ring of Destruction
        1 Sakuretsu Armor
        1 Raigeki Break
        1 Call of the Haunted
        1 Bottomless Trap Hole
    """), ("Thousand-Eyes Restrict", "Thousand-Eyes Restrict", "Dark Balter the Terrible")),
    DuelDeck("monarch", "Monarchs", "Give up a small monster to summon a monarch. Each one takes away a card of theirs as it arrives.",
             "Raiza the Storm Monarch", _cards("""
        2 Mobius the Frost Monarch
        1 Thestalos the Firestorm Monarch
        1 Caius the Shadow Monarch
        1 Raiza the Storm Monarch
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
        3 Enemy Controller
        1 Lightning Vortex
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
    DuelDeck("burn", "Burn", "Take a few life points every turn without attacking, and stop their monsters from attacking you.",
             "Lava Golem", _cards("""
        3 Stealth Bird
        2 Des Koala
        1 Marshmallon
        3 Giant Germ
        2 Lava Golem
        3 Solar Flare Dragon
        3 Cannon Soldier
        1 Spirit Reaper
        2 Chain Strike
        1 Wave-Motion Cannon
        1 Messenger of Peace
        3 Poison of the Old Man
        1 Swords of Revealing Light
        1 Mystical Space Typhoon
        1 Secret Barrel
        1 Nightmare Wheel
        1 Compulsory Evacuation Device
        1 Ojama Trio
        1 Gravity Bind
        1 Magic Cylinder
        1 Dimension Wall
        1 Ceasefire
        1 Mirror Force
        1 Ring of Destruction
        1 Torrential Tribute
        1 Just Desserts
        1 Waboku
    """)),
    DuelDeck("dragon", "Dragons", "Summon the strongest attackers early. The ones you discard or lose come back from the graveyard.",
             "Blue-Eyes White Dragon", _cards("""
        3 Blue-Eyes White Dragon
        3 The White Stone of Legend
        3 Luster Dragon
        3 Blizzard Dragon
        3 Spear Dragon
        3 Masked Dragon
        1 Decoy Dragon
        1 Dragon's Mirror
        3 Ancient Rules
        3 Trade-In
        2 Cards of Consonance
        1 Stamping Destruction
        1 Lightning Vortex
        1 Graceful Charity
        1 Heavy Storm
        1 Nobleman of Crossout
        1 Monster Reborn
        1 Premature Burial
        1 Snatch Steal
        1 Mirror Force
        1 Ring of Destruction
        1 Call of the Haunted
        1 Torrential Tribute
    """), ("Five-Headed Dragon",)),
)}
