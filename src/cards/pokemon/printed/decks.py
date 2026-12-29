"""The served decks: six ways to win, each of the real, printed cards.

``PRINTINGS`` says which printing of each card is played, so which picture is shown: ``<set>-<number>`` as the open card
data counts them. A new name here needs ``scripts/fetch_pokemon_cards.py`` once, and its effect in ``effects.py``.
"""
from __future__ import annotations

PRINTINGS: dict[str, str] = {
    # Charizard
    "Charmander": "sv3pt5-168", "Charmeleon": "sv3pt5-169", "Charizard ex": "sv3-223",
    "Pidgey": "sv3-207", "Pidgeotto": "sv3-208", "Pidgeot ex": "sv3-225",
    "Duskull": "sv6pt5-68", "Dusclops": "sv6pt5-69", "Dusknoir": "sv6pt5-70",
    "Fezandipiti ex": "sv6pt5-92",
    # Chien-Pao
    "Chien-Pao ex": "sv2-261", "Frigibax": "sv2-208", "Arctibax": "sv2-209", "Baxcalibur": "sv2-210",
    "Radiant Greninja": "swsh10-46", "Iron Bundle": "sv4-56", "Mew ex": "sv4pt5-232",
    # Miraidon
    "Miraidon ex": "sv1-244", "Iron Hands ex": "sv4-248", "Raikou": "me1-48", "Latias ex": "sv8-239",
    "Squawkabilly ex": "sv2-264",
    # Gardevoir
    "Ralts": "sv1-211", "Kirlia": "swsh12-68", "Gardevoir ex": "sv1-245", "Drifloon": "sv4pt5-155",
    "Scream Tail": "sv8pt5-42", "Munkidori": "sv6pt5-72", "Flutter Mane": "sv5-78",
    # Dragapult
    "Dreepy": "me2pt5-247", "Drakloak": "me2pt5-248", "Dragapult ex": "sv8pt5-165",
    "Bloodmoon Ursaluna ex": "sv8pt5-168",
    # Festival
    "Applin": "sv6-17", "Dipplin": "sv6-170", "Grookey": "sv6-14", "Thwackey": "sv6-15", "Rillaboom": "sv6-16",
    "Goldeen": "sv6-44", "Seaking": "sv8pt5-21",
    # Supporters
    "Arven": "sv1-249", "Iono": "sv2-269", "Boss's Orders": "sv2-265", "Professor's Research": "sv4pt5-87",
    "Irida": "swsh10-186", "Crispin": "sv8pt5-171", "Kieran": "sv8pt5-174",
    # Items
    "Buddy-Buddy Poffin": "me1-167", "Nest Ball": "sv4pt5-84", "Ultra Ball": "me2pt5-264", "Rare Candy": "me1-175",
    "Super Rod": "sv2-188", "Night Stretcher": "me1-173", "Counter Catcher": "sv4-160",
    "Superior Energy Retrieval": "sv2-189", "Electric Generator": "sv1-170", "Earthen Vessel": "sv4-163",
    "Bug Catching Set": "sv6-143", "Switch": "me2-123", "Energy Switch": "me1-115",
    # Tools
    "Defiance Band": "sv1-169", "Technical Machine: Evolution": "sv4-178", "Bravery Charm": "sv2-173",
    "Rescue Board": "sv5-159",
    # Stadiums
    "Artazon": "sv2-171", "Beach Court": "sv1-167", "Festival Grounds": "sv6-149",
    # One of these in a deck
    "Unfair Stamp": "sv6-165", "Prime Catcher": "sv5-157", "Precious Trolley": "sv8-185", "Maximum Belt": "sv5-154",
    "Secret Box": "sv6-163", "Sparkling Crystal": "sv7-142", "Hyper Aroma": "sv6-152",
    # Energy
    "Grass Energy": "sve-1", "Fire Energy": "sve-2", "Water Energy": "sve-3", "Lightning Energy": "sve-4",
    "Psychic Energy": "sve-5", "Darkness Energy": "sve-7",
    # A new card goes at the end
    "Lillie's Clefairy ex": "me2pt5-280", "Black Belt's Training": "me2pt5-255", "Vitality Band": "sv1-197",
    "Mimikyu": "sv4pt5-160", "Manaphy": "swsh9-41", "Zapdos": "sv6-65", "Chi-Yu": "me1-31", "Iron Thorns ex": "sv6-196",
    "Battle Cage": "me2-85", "Radiant Charizard": "pgo-11",
}

DECKS: dict[str, dict[str, int]] = {
    "Charizard": {
        "Charmander": 4, "Charmeleon": 1, "Charizard ex": 4, "Pidgey": 1, "Pidgeot ex": 1,
        "Duskull": 2, "Dusclops": 1, "Dusknoir": 1, "Fezandipiti ex": 1, "Radiant Charizard": 1, "Chi-Yu": 3,
        "Arven": 4, "Iono": 3, "Boss's Orders": 2, "Professor's Research": 3,
        "Buddy-Buddy Poffin": 4, "Rare Candy": 4, "Ultra Ball": 4, "Nest Ball": 2, "Super Rod": 1,
        "Night Stretcher": 1, "Counter Catcher": 1, "Unfair Stamp": 1,
        "Technical Machine: Evolution": 1, "Fire Energy": 9,
    },
    "Chien-Pao": {
        "Chien-Pao ex": 3, "Frigibax": 4, "Arctibax": 2, "Baxcalibur": 3, "Radiant Greninja": 1, "Iron Bundle": 2,
        "Mew ex": 1, "Fezandipiti ex": 1,
        "Irida": 4, "Iono": 2, "Boss's Orders": 2, "Professor's Research": 1,
        "Buddy-Buddy Poffin": 3, "Nest Ball": 3, "Ultra Ball": 3, "Rare Candy": 3, "Superior Energy Retrieval": 3,
        "Super Rod": 1, "Earthen Vessel": 1, "Switch": 1, "Prime Catcher": 1,
        "Artazon": 2, "Water Energy": 13,
    },
    "Miraidon": {
        "Miraidon ex": 4, "Iron Hands ex": 3, "Raikou": 1, "Iron Thorns ex": 1, "Latias ex": 1,
        "Squawkabilly ex": 1, "Fezandipiti ex": 1,
        "Arven": 4, "Professor's Research": 4, "Boss's Orders": 4, "Iono": 2,
        "Electric Generator": 4, "Nest Ball": 4, "Switch": 2, "Energy Switch": 1,
        "Night Stretcher": 1, "Prime Catcher": 1, "Bravery Charm": 3, "Battle Cage": 3, "Lightning Energy": 15,
    },
    "Gardevoir": {
        "Ralts": 4, "Kirlia": 4, "Gardevoir ex": 3, "Drifloon": 1, "Munkidori": 2,
        "Scream Tail": 1, "Mimikyu": 1, "Manaphy": 1,
        "Arven": 3, "Iono": 4, "Boss's Orders": 3, "Professor's Research": 2,
        "Buddy-Buddy Poffin": 4, "Ultra Ball": 3, "Nest Ball": 1, "Earthen Vessel": 3,
        "Super Rod": 1, "Night Stretcher": 1, "Counter Catcher": 1, "Secret Box": 1,
        "Bravery Charm": 2, "Technical Machine: Evolution": 2, "Artazon": 2,
        "Psychic Energy": 8, "Darkness Energy": 2,
    },
    "Dragapult": {
        "Dreepy": 4, "Drakloak": 4, "Dragapult ex": 2, "Bloodmoon Ursaluna ex": 1, "Latias ex": 2, "Manaphy": 1,
        "Arven": 3, "Crispin": 3, "Iono": 3, "Boss's Orders": 3, "Professor's Research": 1,
        "Buddy-Buddy Poffin": 4, "Ultra Ball": 4, "Nest Ball": 2, "Rare Candy": 2, "Night Stretcher": 3,
        "Super Rod": 1, "Counter Catcher": 1, "Earthen Vessel": 2,
        "Sparkling Crystal": 1, "Technical Machine: Evolution": 1, "Artazon": 2,
        "Fire Energy": 5, "Psychic Energy": 5,
    },
    "Festival": {
        "Applin": 4, "Dipplin": 4, "Grookey": 3, "Thwackey": 3, "Goldeen": 2, "Seaking": 2, "Manaphy": 1, "Fezandipiti ex": 1,
        "Black Belt's Training": 2, "Boss's Orders": 3, "Arven": 1, "Iono": 2, "Professor's Research": 4,
        "Buddy-Buddy Poffin": 4, "Bug Catching Set": 2, "Nest Ball": 4, "Night Stretcher": 2,
        "Super Rod": 1, "Hyper Aroma": 1,
        "Defiance Band": 1, "Vitality Band": 1, "Festival Grounds": 4, "Grass Energy": 8,
    },
}


# One sentence for the shelf, and the card on the box.
LINES: dict[str, str] = {
    "Charizard": "Evolve Charmander into Charizard ex: it brings its own Fire Energy, and does more damage for each Prize card the other side has taken.",
    "Chien-Pao": "With Baxcalibur in play, attach all the Water Energy in your hand. Then discard it for one huge attack.",
    "Miraidon": "Strong Pokémon that need no evolving. Miraidon ex puts them onto your Bench, and you attack early.",
    "Gardevoir": "Discard Energy, and Gardevoir ex attaches it again, as often as you like. Each one costs that Pokémon 20 HP.",
    "Dragapult": "Evolve Dreepy into Dragapult ex. Its attack does 200 damage, and 60 more on their Bench where you want it.",
    "Festival": "Keep the Stadium Festival Grounds in play. While it is there, Dipplin and Seaking attack twice each turn.",
}
FACES: dict[str, str] = {
    "Charizard": "Charizard ex", "Chien-Pao": "Chien-Pao ex", "Miraidon": "Miraidon ex", "Gardevoir": "Gardevoir ex",
    "Dragapult": "Dragapult ex", "Festival": "Dipplin",
}
# What Hard puts beside a deck where nobody has chosen the other one: the two that do best against it, one of them by the toss, new for each match. Decided by the
# coordinator, 2026-12-29; the owner has not seen the question. Counted Hard against Hard, 150 to 272 matches a pairing: count again when a deck or Hard changes.
ANSWERS: dict[str, tuple[str, str]] = {
    "Charizard": ("Chien-Pao", "Festival"),
    "Chien-Pao": ("Miraidon", "Festival"),
    "Dragapult": ("Miraidon", "Chien-Pao"),
    "Festival": ("Dragapult", "Miraidon"),
    "Gardevoir": ("Charizard", "Chien-Pao"),
    "Miraidon": ("Charizard", "Gardevoir"),
}
# The five cards that make a deck, its face in the middle.
FIVES: dict[str, tuple[str, str, str, str, str]] = {
    "Charizard": ("Charmander", "Rare Candy", "Charizard ex", "Chi-Yu", "Pidgeot ex"),
    "Chien-Pao": ("Frigibax", "Baxcalibur", "Chien-Pao ex", "Superior Energy Retrieval", "Radiant Greninja"),
    "Miraidon": ("Raikou", "Iron Hands ex", "Miraidon ex", "Electric Generator", "Latias ex"),
    "Gardevoir": ("Ralts", "Kirlia", "Gardevoir ex", "Munkidori", "Drifloon"),
    "Dragapult": ("Dreepy", "Drakloak", "Dragapult ex", "Crispin", "Bloodmoon Ursaluna ex"),
    "Festival": ("Applin", "Festival Grounds", "Dipplin", "Seaking", "Thwackey"),
}


def deck_list(deck: str) -> list[str]:
    """The deck's 60 cards by name."""
    return [name for name, n in DECKS[deck].items() for _ in range(n)]
