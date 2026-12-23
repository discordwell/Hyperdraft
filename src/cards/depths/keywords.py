"""The names Depths cards print for their keywords and mechanics: one vocabulary.

A card's text names each keyword it has by its display name here, and prints a
mechanic by the name here. Names only: what each one does is the wiki's
glossary, with its numbers taken from the code.
"""

from __future__ import annotations

# Keyword (as cards store it in ``depths_keywords`` and ``abilities``) -> display name.
KEYWORDS: dict[str, str] = {
    "silent_running": "Silent Running",
    "homing": "Homing",
    "reach": "Reach",
    "defender": "Defender",
    "bottom_crawler": "Bottom-crawler",
}

CRUSH_DIVE = "Crush-Dive"
VENT = "Vent"
SALVAGE = "Salvage"
PRESSURE = "Pressure"
FORMATION = "Formation"
SCAN = "Scan"

# The mechanics cards print by name.
MECHANICS: tuple[str, ...] = (
    CRUSH_DIVE,
    "Wolfpack",
    VENT,
    SALVAGE,
    PRESSURE,
    FORMATION,
    SCAN,
    "Shadow-Count",
)
