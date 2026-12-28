"""cats_bet.py MATCH CAT PLACE [--seat 0|1]: why does Cats foretell that? What comes of each answer to a cat that is led.

    MATCHES=folder python scripts/table/cats_bet.py 0123456789abcdef landlord couch

The match as it stands, on the lead of the seat (0, the person's). CAT is a key of ``src/cards/cats/house.py``. For each cat they may answer with, the one
that is best for them first: what your house and theirs change by, in points and in how much better the couch makes the cats, and whether you have seen it
in their hand. Then what the signs of the board are told by (``src/ai/cat_house/bets.py``). To stand at an earlier moment: ``hands/stand.py``."""
import argparse
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from src.ai.cat_house import bets  # noqa: E402
from src.engine import cat_house as E  # noqa: E402
from src.table import store  # noqa: E402
from src.table.match import Match  # noqa: E402


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("match")
    ask.add_argument("cat")
    ask.add_argument("place", choices=E.PLACES)
    ask.add_argument("--seat", type=int, default=0)
    of = ask.parse_args()
    folder = Path(os.environ.get("MATCHES") or store.FOLDER)
    log = json.loads((folder / f"{of.match}.json").read_text())["log"]
    h: E.House = Match.replay(of.match, store.setup_of(of.match, folder), log).now.game
    if h.phase != E.LEAD or h.leader != of.seat:
        sys.exit("That seat does not lead now.")
    cat = next((c for c in h.hand[of.seat] if h.cats[c].key == of.cat), None)
    if cat is None:
        sys.exit(f"In that hand are {', '.join(h.cats[c].key for c in h.hand[of.seat])}.")
    made, place = bets._answered, E.PLACES.index(of.place)

    def told(h: E.House, me: int, met: dict) -> dict:
        print(f"{'their answer':28} your points, couch   their points, couch   seen")
        for c, (mine, better, theirs, their_better) in sorted(met.items(), key=lambda one: bets.swing(one[1])):
            print(f"{h.cats[c].name:28} {mine:+11} {better:+6} {theirs:+14} {their_better:+6}   {'yes' if h.seen[me] >> c & 1 else ''}")
        return made(h, me, met)

    bets._answered = told
    print(json.dumps(bets.bet(h, of.seat, cat, place)["answered"]))


if __name__ == "__main__":
    main()
