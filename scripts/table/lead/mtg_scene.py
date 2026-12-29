"""mtg_scene.py YOURS THEIRS [--you JSON] [--foe JSON] [--foe-turn] [--bot Passer|Hitter|Hard]   lays any position of Magic down as a match, and prints its id.

    MATCHES=~/hands/m-mtg python scripts/table/lead/mtg_scene.py mono_red_netdeck golgari_midrange_netdeck \\
        --you '{"board": ["Mountain", "Mountain", "Hired Claw"], "hand": ["Shock"]}' --foe '{"board": ["Deep-Cavern Bat"], "life": 2}'

from the repository's root, with the server's Python; `/play/<id>` on the server whose matches lie in MATCHES, or `node scripts/table/lead/scene.mjs ID ...` to film
what a hand does there. The decks only dye the cloth. A side has `board`, `hand`, `library`, `graveyard`, `life`; a card is its name, or [name, {"tapped": true, "counters": {"+1/+1": 3}}].
"""
import argparse
import json
import os
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from src.ai.mtg.hand import sit  # noqa: E402
from src.cards.mtg import CARDS  # noqa: E402
from src.table import store  # noqa: E402
from src.table.game import Dealt, Setup  # noqa: E402
from src.table.games.mtg import MagicTable  # noqa: E402
from src.table.match import Match  # noqa: E402
from tests.table import mtg_table  # noqa: E402


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("yours")
    ask.add_argument("theirs")
    ask.add_argument("--you", type=json.loads, default={})
    ask.add_argument("--foe", type=json.loads, default={})
    ask.add_argument("--foe-turn", action="store_true")
    ask.add_argument("--bot", default="Passer")
    how = ask.parse_args()
    mtg_table.CARDS = {**mtg_table.CARDS, **CARDS}
    cards = lambda side: {zone: [tuple(c) if isinstance(c, list) else c for c in held] if isinstance(held, list) else held for zone, held in side.items()}

    class Laid(MagicTable):
        def deal(self, setup: Setup) -> Dealt:
            game, me, other = mtg_table.lay(cards(how.you), cards(how.foe), active="foe" if how.foe_turn else "you")
            sit(game, me)
            return Dealt(game, (me, other), {other: getattr(mtg_table, how.bot)()})

    match = Match(uuid.uuid4().hex[:16], Setup("mtg", (how.yours, how.theirs), 0, "regular", 1), Laid())
    mtg_table.foe_moves(match)  # until something is asked of you
    folder = Path(os.environ.get("MATCHES") or Path(os.environ.get("HANDS") or Path.home() / "hands") / "matches")
    folder.mkdir(parents=True, exist_ok=True)
    store.save(match, folder)
    print(match.id)


if __name__ == "__main__":
    main()
