"""Do the matches that were open go on after a deploy?

    SITE=https://... python scripts/table/lead/goes_on.py open      before: a match in every game, a few moves in each, and what the page was told is written down
    SITE=https://... python scripts/table/lead/goes_on.py check     after: the same moves have to be there, and one of them has to go through; exit 1 if not

It knows them by HANDS/goes_on.json. This is the one thing a program does on the live site; it leaves twelve matches there that nobody plays.
"""
from __future__ import annotations

import json
import os
import random
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

KEPT = Path(os.environ.get("HANDS") or Path.home() / "hands") / "goes_on.json"


def ask(path: str, body: dict | None = None) -> dict:
    to = urllib.request.Request(f"{os.environ['SITE'].rstrip('/')}/api{path}", None if body is None else json.dumps(body).encode(),
                                {"Content-Type": "application/json", "User-Agent": "goes-on"})
    for tried in range(4):  # just after a deploy a connection is dropped now and then: that is no lost match
        try:
            with urllib.request.urlopen(to, timeout=60) as answer:
                return json.load(answer)
        except urllib.error.HTTPError as e:
            raise RuntimeError(f"{e.code} {e.read()[:200].decode(errors='replace')}") from e
        except OSError as e:
            why = e
            time.sleep(2 + 3 * tried)
    raise RuntimeError(f"no answer: {why}")


def mine(match: str, last: int) -> dict:
    """The position once it is our turn again."""
    for _ in range(12):
        at = ask(f"/table/{match}?since={last}&wait=15")
        last = at["last"]
        if at["over"] or at["turn"] == "you":
            break
    return at


def can(at: dict) -> list:
    return [move["id"] for move in at["moves"] if not move.get("why_not")]


def begin(game: str) -> dict:
    dice, opened = random.Random(game), ask("/table", {"game": game, "level": "regular", "seed": 77})
    at = mine(opened["id"], opened["last"])
    for _ in range(4):
        if at["over"] or not can(at):
            break
        ask(f"/table/{opened['id']}/move", {"move": dice.choice(can(at)), "at": at["last"]})
        at = mine(opened["id"], at["last"])
    return {"id": opened["id"], "last": at["last"], "moves": sorted(map(str, can(at)))}


def goes_on(was: dict) -> str:
    """What is wrong with it, or nothing."""
    at = ask(f"/table/{was['id']}?since=-1")
    if (at["last"], sorted(map(str, can(at)))) != (was["last"], was["moves"]):
        return f"another position: step {was['last']} before, {at['last']} now, {len(was['moves'])} moves before, {len(can(at))} now"
    if not at["over"] and can(at) and ask(f"/table/{was['id']}/move", {"move": can(at)[0], "at": at["last"]})["last"] <= at["last"]:
        return "a move does not go through"
    return ""


def each(do, over) -> list:
    def one(what):
        try:
            return do(what)
        except (RuntimeError, KeyError) as e:
            return f"{type(e).__name__}: {e}"

    with ThreadPoolExecutor(6) as pool:
        return list(pool.map(one, over))


if __name__ == "__main__":
    if sys.argv[1:] not in (["open"], ["check"]) or "SITE" not in os.environ:
        sys.exit(__doc__)
    if sys.argv[1] == "open":
        games = [g["id"] for g in ask("/table/games")["games"]]
        got = dict(zip(games, each(begin, games)))
        KEPT.parent.mkdir(parents=True, exist_ok=True)
        KEPT.write_text(json.dumps({game: was for game, was in got.items() if isinstance(was, dict)}))
        wrong = {game: was for game, was in got.items() if isinstance(was, str)}
    else:
        got = json.loads(KEPT.read_text())
        wrong = {game: why for game, why in zip(got, each(goes_on, got.values())) if why}
    print(*(f"{game}: {wrong.get(game, 'open' if sys.argv[1] == 'open' else 'goes on')}" for game in got), sep="\n")
    sys.exit(bool(wrong))
