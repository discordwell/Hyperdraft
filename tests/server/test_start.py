"""The server starts without reading a card set; the browser and the deck builder read theirs when they are opened."""
import json
import subprocess
import sys
from pathlib import Path

LOOK = """
import asyncio, json, os, sys
os.chdir(sys.argv[1])
import src.server.main

def sets():
    # A set is a module with a table of cards; `test_cards` is the old deck of plain cards, a few kilobytes.
    here = os.path.join("src", "cards")
    big = [n for n, m in sys.modules.items() if n.startswith("src.cards.") and here in (getattr(m, "__file__", "") or "")
           and os.path.getsize(m.__file__) > 100_000]
    return sorted(n for n in big if not n.endswith("interceptor_helpers"))

seen = {"start": sets()}
from src.decks import load_deck
from src.decks.served import ALL_DECKS
from src.cards import ALL_CARDS
seen["cards in a served deck"] = min(len(load_deck(ALL_CARDS, deck)) for deck in ALL_DECKS.values())
seen["fan sets after the decks"] = [n for n in sets() if ".custom." in n]
from src.server.routes import deckbuilder as pages, pokemon_gatherer
from src.server.services import game_registry
listed = asyncio.run(pages.list_sets(None)).sets
seen["sets"] = {s.code: s.card_count for s in listed}
found = asyncio.run(pages.search_set_cards("NRT", pages.SetCardSearchRequest(limit=5)))
seen["cards of a fan set"] = [found.total, len(found.cards)]
seen["pools"] = {game: len(game_registry.get_card_pool(game)) for game in game_registry.GAMES}
seen["pokemon sets"] = [s.card_count for s in asyncio.run(pokemon_gatherer.list_pokemon_sets(None)).sets]
print("SEEN " + json.dumps(seen))
"""


def test_the_server_reads_a_card_set_only_when_it_is_asked_for():
    root = Path(__file__).resolve().parents[2]
    run = subprocess.run([sys.executable, "-c", LOOK, str(root)], cwd=root, capture_output=True, text=True, timeout=300)
    assert run.returncode == 0, run.stderr[-3000:]
    seen = json.loads(run.stdout.split("SEEN ", 1)[1])
    assert seen["start"] == []
    assert seen["cards in a served deck"] >= 40
    assert seen["fan sets after the decks"] == []
    assert len(seen["sets"]) >= 34 and min(seen["sets"].values()) > 0
    assert seen["cards of a fan set"] == [seen["sets"]["NRT"], 5]
    assert min(seen["pools"].values()) > 0
    assert min(seen["pokemon sets"]) > 0


OPEN = """
import os, sys, threading
os.chdir(sys.argv[1])
from src.table.game import GAME_IDS, Setup, table_game
from src.table.match import Match

broke = []

def first(game, ready):
    ready.wait()
    try:
        rules = table_game(game)
        decks = rules.first_match()
        seat = rules.seat_for(decks[0]) or 0
        Match("0" * 16, Setup(game, decks if seat == 0 else decks[::-1], seat, "regular", 1))
    except Exception as e:
        broke.append(f"{game}: {e!r}")

for game in GAME_IDS:
    ready = threading.Barrier(4)
    several = [threading.Thread(target=first, args=(game, ready)) for _ in range(4)]
    for one in several: one.start()
    for one in several: one.join()
print("BROKE", broke)
"""


def test_several_people_may_be_the_first_to_open_a_game():
    """Clankers read its cards for the first with no lock: whoever came second found half of them."""
    root = Path(__file__).resolve().parents[2]
    run = subprocess.run([sys.executable, "-c", OPEN, str(root)], cwd=root, capture_output=True, text=True, timeout=300)
    assert run.stdout.strip() == "BROKE []", run.stdout + run.stderr[-3000:]
