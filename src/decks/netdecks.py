"""
Standard Netdecks

Downloaded decklists stored under: data/netdecks/mtggoldfish/

Notes:
- These decklists are sourced from MTGGoldfish and are expected to be Standard legal
  for the event/date they were published.
- We keep the decklists as text files so they can be refreshed without editing
  Python code.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import re

from .deck import Deck, DeckEntry


_WUBRG_ORDER = ["W", "U", "B", "R", "G"]
_CARD_LINE_RE = re.compile(r"^(?P<qty>\d+)\s+(?P<name>.+?)\s*$")


def _repo_root() -> Path:
    # src/decks/netdecks.py -> src/decks -> src -> repo root
    return Path(__file__).resolve().parents[2]


def _mtggoldfish_dir() -> Path:
    return _repo_root() / "data" / "netdecks" / "mtggoldfish"


def _parse_mtggoldfish_decklist(deck_id: int) -> tuple[list[DeckEntry], list[DeckEntry]]:
    """
    Parse an MTGGoldfish "Text File (Default)" deck export.

    Format:
      4 Card Name
      ...

      2 Sideboard Card
      ...
    """
    path = _mtggoldfish_dir() / f"{deck_id}.txt"
    if not path.exists():
        raise FileNotFoundError(
            f"Missing MTGGoldfish decklist file: {path} (deck_id={deck_id})"
        )

    text = path.read_text(encoding="utf-8", errors="replace")
    mainboard: list[DeckEntry] = []
    sideboard: list[DeckEntry] = []
    cur = mainboard

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            cur = sideboard
            continue
        if line.lower().startswith("sideboard"):
            cur = sideboard
            continue

        m = _CARD_LINE_RE.match(line)
        if not m:
            raise ValueError(f"Unparseable deck line in {path}: {raw_line!r}")

        qty = int(m.group("qty"))
        name = m.group("name").strip()

        # MTGGoldfish exports multi-face / Room-style cards as "Front/Back".
        # Our card registry keys such cards by the front-face name only.
        if " // " in name:
            name = name.split(" // ", 1)[0].strip()
        elif "/" in name and "//" not in name:
            name = name.split("/", 1)[0].strip()

        cur.append(DeckEntry(name, qty))

    return mainboard, sideboard


def _colors_list(colors: str) -> list[str]:
    """Convert a compact color string like 'GRU' into ['U', 'R', 'G'] (WUBRG order)."""
    if not colors:
        return []
    color_set = {c.upper() for c in colors if c.upper() in set(_WUBRG_ORDER)}
    return [c for c in _WUBRG_ORDER if c in color_set]


@dataclass(frozen=True)
class _NetdeckMeta:
    id: str
    mtggoldfish_deck_id: int
    name: str
    archetype: str
    colors: str  # compact letters, e.g. "RU"
    description: str
    author: str | None = None
    source: str | None = None


_DECKS: list[_NetdeckMeta] = [
    # Keep stable IDs used by UI/tests.
    _NetdeckMeta(
        id="mono_red_netdeck",
        mtggoldfish_deck_id=7612489,
        name="Mono-Red Aggro",
        archetype="Aggro",
        colors="R",
        description="MTGGoldfish Standard Challenge 32 (2026-02-05) decklist.",
        author="quinniac",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-05",
    ),
    _NetdeckMeta(
        id="izzet_aggro_netdeck",
        mtggoldfish_deck_id=7612481,
        name="Izzet Elementals",
        archetype="Midrange",
        colors="RU",
        description="MTGGoldfish Standard Challenge 32 (2026-02-05) decklist.",
        author="_IlNano_",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-05",
    ),
    _NetdeckMeta(
        id="dimir_midrange_netdeck",
        mtggoldfish_deck_id=7612482,
        name="Dimir Midrange",
        archetype="Midrange",
        colors="UB",
        description="MTGGoldfish Standard Challenge 32 (2026-02-05) decklist.",
        author="pedronametala",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-05",
    ),
    _NetdeckMeta(
        id="simic_ouroboroid_netdeck",
        mtggoldfish_deck_id=7612496,
        name="Simic Ouroboroid",
        archetype="Combo",
        colors="UG",
        description="MTGGoldfish Standard Challenge 32 (2026-02-05) decklist.",
        author="MTGHolic",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-05",
    ),
    _NetdeckMeta(
        id="jeskai_control_netdeck",
        mtggoldfish_deck_id=7608383,
        name="Jeskai Control",
        archetype="Control",
        colors="URW",
        description="MTGGoldfish Pro Tour Lorwyn Eclipsed decklist.",
        author="Marco Belacca",
        source="https://www.mtggoldfish.com/tournament/61376",
    ),
    _NetdeckMeta(
        id="golgari_midrange_netdeck",
        mtggoldfish_deck_id=7601561,
        name="Golgari Midrange",
        archetype="Midrange",
        colors="BG",
        description="MTGGoldfish Standard Challenge 32 (2026-01-22) decklist.",
        author="tchuco",
        source="https://www.mtggoldfish.com/archetype/standard-golgari-midrange",
    ),
    _NetdeckMeta(
        id="azorius_simulacrum_netdeck",
        mtggoldfish_deck_id=7607670,
        name="Azorius Control",
        archetype="Control",
        colors="UW",
        description="MTGGoldfish Standard RC Super Qualifier (2026-02-01) 2nd place decklist.",
        author="jtl005",
        source="https://www.mtggoldfish.com/tournament/standard-rc-super-qualifier-2026-02-01",
    ),

    # Additional downloaded netdecks for breadth.
    _NetdeckMeta(
        id="ptle_2026_dimir_excruciator_netdeck",
        mtggoldfish_deck_id=7608380,
        name="Dimir Excruciator",
        archetype="Combo",
        colors="UB",
        description="MTGGoldfish Pro Tour Lorwyn Eclipsed (1st place) decklist.",
        author="Christoffer Larsen",
        source="https://www.mtggoldfish.com/tournament/61376",
    ),
    _NetdeckMeta(
        id="ptle_2026_temur_harmonizer_netdeck",
        mtggoldfish_deck_id=7608381,
        name="Temur Harmonizer",
        archetype="Combo",
        colors="URG",
        description="MTGGoldfish Pro Tour Lorwyn Eclipsed (2nd place) decklist.",
        author="Toni Portolan",
        source="https://www.mtggoldfish.com/tournament/61376",
    ),
    _NetdeckMeta(
        id="ptle_2026_izzet_lessons_netdeck",
        mtggoldfish_deck_id=7608384,
        name="Izzet Lessons",
        archetype="Midrange",
        colors="UR",
        description="MTGGoldfish Pro Tour Lorwyn Eclipsed (5th place) decklist.",
        author="Francisco Sanchez",
        source="https://www.mtggoldfish.com/tournament/61376",
    ),
    _NetdeckMeta(
        id="ptle_2026_bant_airbending_netdeck",
        mtggoldfish_deck_id=7608386,
        name="Bant Airbending",
        archetype="Midrange",
        colors="UGW",
        description="MTGGoldfish Pro Tour Lorwyn Eclipsed (7th place) decklist.",
        author="Cyprien Tron",
        source="https://www.mtggoldfish.com/tournament/61376",
    ),
    _NetdeckMeta(
        id="ptle_2026_five_color_rhythm_netdeck",
        mtggoldfish_deck_id=7608388,
        name="Five-Color Rhythm",
        archetype="Midrange",
        colors="WUBRG",
        description="MTGGoldfish Pro Tour Lorwyn Eclipsed (8th place) decklist.",
        author="Guglielmo Lupi",
        source="https://www.mtggoldfish.com/tournament/61376",
    ),
    _NetdeckMeta(
        id="sc_2026_02_05_mono_green_landfall_netdeck",
        mtggoldfish_deck_id=7612485,
        name="Mono-Green Landfall",
        archetype="Aggro",
        colors="G",
        description="MTGGoldfish Standard Challenge 32 (2026-02-05) 1st place decklist.",
        author="Tetsubou",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-05",
    ),
    _NetdeckMeta(
        id="rcsq_2026_02_01_boros_dragons_netdeck",
        mtggoldfish_deck_id=7607680,
        name="Boros Dragons",
        archetype="Midrange",
        colors="RW",
        description="MTGGoldfish Standard RC Super Qualifier (2026-02-01) 3rd place decklist.",
        author="PedraStone",
        source="https://www.mtggoldfish.com/tournament/standard-rc-super-qualifier-2026-02-01",
    ),
    _NetdeckMeta(
        id="rcsq_2026_02_01_selesnya_landfall_netdeck",
        mtggoldfish_deck_id=7607654,
        name="Selesnya Landfall",
        archetype="Aggro",
        colors="GW",
        description="MTGGoldfish Standard RC Super Qualifier (2026-02-01) 6th place decklist.",
        author="Svetliy",
        source="https://www.mtggoldfish.com/tournament/standard-rc-super-qualifier-2026-02-01",
    ),
    _NetdeckMeta(
        id="rcsq_2026_02_01_mono_green_landfall_netdeck",
        mtggoldfish_deck_id=7607683,
        name="Mono-Green Landfall",
        archetype="Aggro",
        colors="G",
        description="MTGGoldfish Standard RC Super Qualifier (2026-02-01) 7th place decklist.",
        author="Zoza",
        source="https://www.mtggoldfish.com/tournament/standard-rc-super-qualifier-2026-02-01",
    ),

    # Standard Challenge 64 (2026-02-02)
    _NetdeckMeta(
        id="sc64_2026_02_02_1st_ub_netdeck",
        mtggoldfish_deck_id=7609539,
        name="UB",
        archetype="Midrange",
        colors="UB",
        description="MTGGoldfish Standard Challenge 64 (2026-02-02) 1st place decklist.",
        author="VictorEsquici",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-64-2026-02-02",
    ),
    _NetdeckMeta(
        id="sc64_2026_02_02_2nd_izzet_spellementals_netdeck",
        mtggoldfish_deck_id=7609520,
        name="Izzet Spellementals",
        archetype="Midrange",
        colors="UR",
        description="MTGGoldfish Standard Challenge 64 (2026-02-02) 2nd place decklist.",
        author="renatoaraujo",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-64-2026-02-02",
    ),
    _NetdeckMeta(
        id="sc64_2026_02_02_3rd_mono_red_aggro_netdeck",
        mtggoldfish_deck_id=7609515,
        name="Mono-Red Aggro",
        archetype="Aggro",
        colors="R",
        description="MTGGoldfish Standard Challenge 64 (2026-02-02) 3rd place decklist.",
        author="Boin",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-64-2026-02-02",
    ),
    _NetdeckMeta(
        id="sc64_2026_02_02_4th_rakdos_monument_netdeck",
        mtggoldfish_deck_id=7609536,
        name="Rakdos Monument",
        archetype="Midrange",
        colors="BR",
        description="MTGGoldfish Standard Challenge 64 (2026-02-02) 4th place decklist.",
        author="SpockVidaLoka",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-64-2026-02-02",
    ),
    _NetdeckMeta(
        id="sc64_2026_02_02_5th_dimir_midrange_netdeck",
        mtggoldfish_deck_id=7609521,
        name="Dimir Midrange",
        archetype="Midrange",
        colors="UB",
        description="MTGGoldfish Standard Challenge 64 (2026-02-02) 5th place decklist.",
        author="O_danielakos",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-64-2026-02-02",
    ),
    _NetdeckMeta(
        id="sc64_2026_02_02_6th_four_color_elementals_netdeck",
        mtggoldfish_deck_id=7609540,
        name="4c Elementals",
        archetype="Midrange",
        colors="UBRG",
        description="MTGGoldfish Standard Challenge 64 (2026-02-02) 6th place decklist.",
        author="BeoulveHeart",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-64-2026-02-02",
    ),
    _NetdeckMeta(
        id="sc64_2026_02_02_7th_ub_netdeck",
        mtggoldfish_deck_id=7609534,
        name="UB",
        archetype="Midrange",
        colors="UB",
        description="MTGGoldfish Standard Challenge 64 (2026-02-02) 7th place decklist.",
        author="Chichichi",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-64-2026-02-02",
    ),
    _NetdeckMeta(
        id="sc64_2026_02_02_8th_ub_netdeck",
        mtggoldfish_deck_id=7609545,
        name="UB",
        archetype="Midrange",
        colors="UB",
        description="MTGGoldfish Standard Challenge 64 (2026-02-02) 8th place decklist.",
        author="VitorCarvalho01",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-64-2026-02-02",
    ),

    # Standard Challenge 32 (2026-02-03)
    _NetdeckMeta(
        id="sc32_2026_02_03_1st_mono_green_landfall_netdeck",
        mtggoldfish_deck_id=7610806,
        name="Mono-Green Landfall",
        archetype="Aggro",
        colors="G",
        description="MTGGoldfish Standard Challenge 32 (2026-02-03) 1st place decklist.",
        author="Randompurple",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-03",
    ),
    _NetdeckMeta(
        id="sc32_2026_02_03_2nd_mono_red_aggro_netdeck",
        mtggoldfish_deck_id=7610801,
        name="Mono-Red Aggro",
        archetype="Aggro",
        colors="R",
        description="MTGGoldfish Standard Challenge 32 (2026-02-03) 2nd place decklist.",
        author="Arkany1",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-03",
    ),
    _NetdeckMeta(
        id="sc32_2026_02_03_3rd_dimir_control_netdeck",
        mtggoldfish_deck_id=7610802,
        name="Dimir Control",
        archetype="Control",
        colors="UB",
        description="MTGGoldfish Standard Challenge 32 (2026-02-03) 3rd place decklist.",
        author="Univerce",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-03",
    ),
    _NetdeckMeta(
        id="sc32_2026_02_03_4th_izzet_lessons_netdeck",
        mtggoldfish_deck_id=7610807,
        name="Izzet Lessons",
        archetype="Midrange",
        colors="UR",
        description="MTGGoldfish Standard Challenge 32 (2026-02-03) 4th place decklist.",
        author="groot02",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-03",
    ),
    _NetdeckMeta(
        id="sc32_2026_02_03_5th_izzet_spellementals_netdeck",
        mtggoldfish_deck_id=7610792,
        name="Izzet Spellementals",
        archetype="Midrange",
        colors="UR",
        description="MTGGoldfish Standard Challenge 32 (2026-02-03) 5th place decklist.",
        author="Manny-",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-03",
    ),
    _NetdeckMeta(
        id="sc32_2026_02_03_6th_izzet_lessons_netdeck",
        mtggoldfish_deck_id=7610787,
        name="Izzet Lessons",
        archetype="Midrange",
        colors="UR",
        description="MTGGoldfish Standard Challenge 32 (2026-02-03) 6th place decklist.",
        author="pirol94",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-03",
    ),
    _NetdeckMeta(
        id="sc32_2026_02_03_7th_ub_netdeck",
        mtggoldfish_deck_id=7610779,
        name="UB",
        archetype="Midrange",
        colors="UB",
        description="MTGGoldfish Standard Challenge 32 (2026-02-03) 7th place decklist.",
        author="rastaf",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-03",
    ),
    _NetdeckMeta(
        id="sc32_2026_02_03_8th_mono_red_aggro_netdeck",
        mtggoldfish_deck_id=7610795,
        name="Mono-Red Aggro",
        archetype="Aggro",
        colors="R",
        description="MTGGoldfish Standard Challenge 32 (2026-02-03) 8th place decklist.",
        author="deleon91",
        source="https://www.mtggoldfish.com/tournament/standard-challenge-32-2026-02-03",
    ),
]


# Cards cut from a served deck because only an engine change can carry them
# (MTG-6): {deck id: [(card cut, {replacement: copies}), ...]}. Each cut keeps
# the deck at 60 cards and its plan; every replacement carries out its text
# (tests/test_mtg_deck_census.py). The reason for each is in its commit.
_CUTS: dict[str, list[tuple[str, dict[str, int]]]] = {
    # Deceit's enters triggers ask which colours paid its hybrid cost; the cast
    # path records no colours spent (src/engine/priority.py, mana.py).
    "sc64_2026_02_02_7th_ub_netdeck": [
        ("Deceit", {"Doomsday Excruciator": 1, "Quantum Riddler": 2, "Bitter Triumph": 1}),
        # "Enter as a copy" takes the copied card's abilities too; becomes_copy_of
        # (src/cards/interceptor_helpers.py) copies only what queries answer.
        ("Superior Spider-Man", {"Quantum Riddler": 1, "Shoot the Sheriff": 2, "Deadly Cover-Up": 1}),
        # Every mode of Archenemy's Charm needs a target, as Get Out's (Azorius, below).
        ("Archenemy's Charm", {"Requiting Hex": 1}),
    ],
    # Zhao's "nonbasic lands are Mountains (They lose all other land types and
    # abilities ...)" must take away a land's text mana abilities, which
    # mana.mana_abilities reads with no abilities query (src/engine/mana.py).
    "mono_red_netdeck": [
        ("Zhao, the Moon Slayer", {"Lightning Strike": 2, "Sear": 1}),
    ],
    # Cori Mountain Monastery's "you may play that card" includes a land, and
    # the engine offers a land play only from the hand or, with a permission,
    # the graveyard (src/engine/priority.py, get_legal_actions).
    "jeskai_control_netdeck": [
        ("Cori Mountain Monastery", {"Mountain": 1}),
        # Every mode of Abrade needs a target, as Get Out's (Azorius, below).
        ("Abrade", {"Day of Judgment": 1}),
    ],
    "simic_ouroboroid_netdeck": [
        # Spider-Sense counters a triggered ability too, and a triggered ability
        # on the stack is no object a target can name (src/engine/targeting.py).
        ("Spider-Sense", {"Negate": 3, "Disdainful Stroke": 1}),
        # "Enter as a copy", as Superior Spider-Man above.
        ("Mockingbird", {"Ouroboroid": 2}),
    ],
    # Every mode of Get Out needs a target, and the cast check reads a card's
    # own target_requirements, never a modal spell's modes
    # (src/engine/priority.py, _required_targets_exist): it is offered with
    # nothing to target.
    "azorius_simulacrum_netdeck": [
        ("Get Out", {"Get Lost": 2}),
    ],
}


# What the matches between the eight served decks asked for: copies in place of the tournament list's, 0 for a card that
# leaves the deck (it stays in the code). Each keeps the deck at 60 cards and at its plan.
_RECUT: dict[str, dict[str, int]] = {
    # It answered one card with one card and fell behind on the board: the Starcage takes what is small all at once, and
    # Beza stands behind it. Against Dimir it lost with an empty library, which Elixir fills again.
    "azorius_simulacrum_netdeck": {
        "Soul-Guide Lantern": 0, "Aang's Iceberg": 0, "Seam Rip": 3, "Get Lost": 3, "Day of Judgment": 3, "Pinnacle Starcage": 3,
        "Beza, the Bounding Spring": 2, "Elixir": 2, "Demolition Field": 3, "Stock Up": 1, "Quantum Riddler": 4, "Marang River Regent": 3},
    # It died with four Revelations in hand and lands that came tapped or of the wrong colour.
    "jeskai_control_netdeck": {
        "Rest in Peace": 0, "Consult the Star Charts": 0, "Spell Snare": 0, "Get Lost": 2, "Seam Rip": 3, "Lightning Helix": 3,
        "Day of Judgment": 4, "Ultima": 1, "Jeskai Revelation": 3, "Beza, the Bounding Spring": 2, "Elixir": 1, "Quantum Riddler": 3,
        "Marang River Regent": 2, "Mistrise Village": 0, "Meticulous Archive": 1, "Riverpyre Verge": 4, "Sunbillow Verge": 4, "Island": 1},
    # Its fire stops at creatures, and what it built beside it (Talents, Monuments) blocked nobody. Now it has fire for
    # each of their first creatures, and a dragon ends it.
    "sc32_2026_02_03_4th_izzet_lessons_netdeck": {
        "Boomerang Basics": 0, "It'll Quench Ya!": 0, "Three Steps Ahead": 0, "Abandon Attachments": 0,
        "Artist's Talent": 0, "Monument to Endurance": 0, "Accumulate Wisdom": 0, "Burst Lightning": 4, "Sear": 3,
        "Iroh's Demonstration": 4, "Gran-Gran": 3, "Tersa Lightshatter": 3,
        "Quantum Riddler": 4, "Nova Hellkite": 3, "Mountain": 7, "Island": 3},
    # The demons lay in the hand while quick decks won; Duress took nothing from them.
    "sc64_2026_02_02_7th_ub_netdeck": {"Duress": 0, "Winternight Stories": 0, "Doomsday Excruciator": 3, "Qarsi Revenant": 4},
    # Ouroboroid is Simic's card. With three, this deck won 53 of 74 from the creature decks, without 18 of 35.
    "golgari_midrange_netdeck": {"Ouroboroid": 0, "Deep-Cavern Bat": 4, "Maelstrom Pulse": 2},
}


def _recut(deck_id: str, mainboard: list[DeckEntry]) -> list[DeckEntry]:
    if deck_id not in _RECUT:
        return mainboard
    copies = {e.card_name: e.quantity for e in mainboard} | _RECUT[deck_id]
    return [DeckEntry(name, n) for name, n in copies.items() if n]


def _apply_cuts(deck_id: str, mainboard: list[DeckEntry]) -> list[DeckEntry]:
    for cut, replacements in _CUTS.get(deck_id, ()):
        (entry,) = [e for e in mainboard if e.card_name == cut]
        if sum(replacements.values()) != entry.quantity:
            raise ValueError(f"{deck_id}: {cut} ×{entry.quantity} replaced by {replacements}")
        mainboard = [e for e in mainboard if e is not entry]
        for name, copies in replacements.items():
            kept = next((e for e in mainboard if e.card_name == name), None)
            if kept is not None:
                mainboard = [DeckEntry(name, kept.quantity + copies, kept.domain) if e is kept else e for e in mainboard]
            else:
                mainboard.append(DeckEntry(name, copies))
    return mainboard


def _build_netdecks() -> dict[str, Deck]:
    decks: dict[str, Deck] = {}
    for meta in _DECKS:
        mainboard, sideboard = _parse_mtggoldfish_decklist(meta.mtggoldfish_deck_id)
        mainboard = _recut(meta.id, _apply_cuts(meta.id, mainboard))
        decks[meta.id] = Deck(
            name=meta.name,
            archetype=meta.archetype,
            colors=_colors_list(meta.colors),
            description=meta.description,
            mainboard=mainboard,
            sideboard=sideboard,
            author=meta.author,
            source=meta.source,
            format="Standard",
        )
    return decks


NETDECKS = _build_netdecks()


def get_netdeck(deck_id: str) -> Deck:
    """Get a netdeck by ID."""
    deck = NETDECKS.get(deck_id)
    if not deck:
        raise ValueError(f"Unknown netdeck: {deck_id}. Available: {list(NETDECKS.keys())}")
    return deck
