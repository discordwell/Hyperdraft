"""Fetch the cube's printed cards from Scryfall into ``src/cards/cube/cards.json``.

    python scripts/cube/fetch.py            the names in names.txt that cards.json does not hold yet
    python scripts/cube/fetch.py --all      every name again

``names.txt`` is one card a line, with an optional ``|set`` for the printing whose picture is wanted; a line that
starts with ``token:`` is a Scryfall search for a token; ``bench:`` before a line keeps the card out of the packs. What the card prints (cost, types, numbers, text) is kept
exactly; the rules that carry it out are in ``src/cards/cube/``.
"""
from __future__ import annotations

import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "src/cards/cube/cards.json"
API = "https://api.scryfall.com/cards/"
PAUSE_S = 0.7  # Scryfall allows two searches a second


def ask(path: str) -> dict:
    request = urllib.request.Request(API + path, headers={"User-Agent": "hyperdraft/1.0", "Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=20) as answer:
        return json.load(answer)


def fetch(line: str) -> dict:
    name, _, wanted = line.partition("|")
    if name.startswith("token:"):
        query = f"t:token layout:token {name[6:]}" + (f" e:{wanted}" if wanted else "")
    else:
        query = f'!"{name}" game:paper' + (f" e:{wanted}" if wanted else " not:ub not:promo not:etched not:showcase")
    found = ask("search?" + urllib.parse.urlencode({"q": query, "order": "released", "dir": "asc", "unique": "art"}))
    card = found["data"][0]
    out = {"name": card["name"], "cost": card.get("mana_cost", ""), "type": card["type_line"],
           "text": card.get("oracle_text", ""), "rarity": card["rarity"], "colors": "".join(card["colors"]),
           "set": card["set"], "number": card["collector_number"], "artist": card.get("artist", ""),
           "picture": card["id"]}
    if "power" in card:
        out.update(power=card["power"], toughness=card["toughness"])
    return out


def main() -> None:
    lines = [line.strip() for line in (HERE / "names.txt").read_text().splitlines()
             if line.strip() and not line.startswith("#")]
    have = {} if "--all" in sys.argv or not OUT.exists() else {c["line"]: c for c in json.loads(OUT.read_text())}
    cards = []
    for asked in lines:
        line = asked.removeprefix("bench:")
        if line not in have:
            try:
                have[line] = {"line": line, **fetch(line)}
            except urllib.error.HTTPError as error:
                print(f"{line}: {error}")
                if error.code == 429:  # asked too fast: keep what there is and come back later
                    break
                continue
            time.sleep(PAUSE_S)
        have[line].pop("bench", None)
        cards.append(have[line] | ({"bench": True} if asked != line else {}))
    OUT.write_text(json.dumps(cards, indent=0, ensure_ascii=False) + "\n")
    print(len(cards), "cards")


if __name__ == "__main__":
    main()
