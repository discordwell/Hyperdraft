"""How many of its matches a deck ends in one turn, out of a healthy life: is there a trick that wins at once?

    python scripts/table/one_turn.py FOLDER         every game that ``count.py --out FOLDER`` has written down
    python scripts/table/one_turn.py FOLDER depths

A turn counts when its side wins with it and the other side began it with 60 of 100 or more of the life a match begins with. *By its 4th turn* is
what cannot have been laid out for long. The games that are won by points and prizes are left out: there no single turn takes a life."""
from __future__ import annotations

import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

GAMES = ("depths", "hearthstone", "finance", "clankers", "yugioh", "mtg", "draft", "minecraft")
HEALTHY = 0.6

folder, *asked = sys.argv[1:] or sys.exit(__doc__)
for game in asked or GAMES:
    path = Path(folder) / f"{game}.jsonl"
    if not path.exists():
        continue
    rows = [json.loads(line) for line in path.open()]
    # Dawdlers never end a turn, so their matches (10**6 and on) say nothing here; the first lines of an old count do not hold what stood.
    rows = [r for r in rows if r["n"] < 10**6 and r.get("winner") in (0, 1) and r["rows"] and all("was" in t for t in r["rows"])]
    if not rows:
        continue
    life = max(r["rows"][0]["was"][0] for r in rows)
    played, ended, early, cards = Counter(), Counter(), Counter(), defaultdict(Counter)
    for r in rows:
        played.update(r["decks"])
        last, winner = r["rows"][-1], r["winner"]
        theirs = last["was"][len(last["was"]) // 2]
        if last["seat"] != winner or theirs is None or theirs < HEALTHY * life:
            continue
        deck = r["decks"][winner]
        ended[deck] += 1
        early[deck] += (last["turn"] + 1) // 2 <= 4
        cards[deck].update({m[2] for m in last["moves"] if m[0] and m[2] and m[1] != "fire"})
    print(f"\n{game}: {len(rows)} matches; ended in one turn from {HEALTHY * life:g} of {life} or more: {100 * ended.total() / len(rows):.0f} of 100")
    for deck, n in ended.most_common():
        most = ", ".join(f"{card} {times}" for card, times in cards[deck].most_common(4))
        print(f"   {deck}: {100 * n / played[deck]:.0f} of 100 ({n} of {played[deck]}), {early[deck]} of them by its 4th turn: {most}")
