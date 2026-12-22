"""The server starts without reading a card; a match, the browser and the deck builder read theirs when they are opened."""
import json
import subprocess
import sys
from pathlib import Path

LOOK = """
import asyncio, json, os, sys
os.chdir(sys.argv[1])
import src.server.main

def sets():
    # A set is a module with a table of cards; the helpers the cards are written with are not one.
    here = os.path.join("src", "cards")
    big = [n for n, m in sys.modules.items() if n.startswith("src.cards.") and here in (getattr(m, "__file__", "") or "")
           and (os.path.getsize(m.__file__) > 100_000 or n.startswith("src.cards.mtg"))]
    return sorted(n for n in big if not n.endswith("interceptor_helpers"))

seen = {"start": sets()}
from src.decks import load_deck
from src.decks.served import ALL_DECKS
from src.cards import ALL_CARDS
seen["cards in a served deck"] = [len(load_deck(ALL_CARDS, deck)) for deck in ALL_DECKS.values()]
seen["beside Magic's own"] = [n for n in sets() if not n.startswith("src.cards.mtg")]
from src.server.routes import pokemon_gatherer
from src.server.services import game_registry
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
    assert seen["cards in a served deck"] == [60] * 8
    assert seen["beside Magic's own"] == []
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
