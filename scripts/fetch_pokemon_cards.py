#!/usr/bin/env python3
"""Fetch what the served Pokémon cards print into ``src/cards/pokemon/printed/cards.json``.

    python scripts/fetch_pokemon_cards.py [--keep DIR]

Which cards, and which printing of each: ``PRINTINGS`` in ``src/cards/pokemon/printed/decks.py``. The data is the open
card data of github.com/PokemonTCG/pokemon-tcg-data, one file a set; ``--keep`` holds the files between runs. No picture
is fetched here: the server gets each one the first time it is asked for (``src/server/pictures.py``).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from src.cards.pokemon.printed.decks import PRINTINGS  # noqa: E402

DATA = "https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en/{}.json"
OUT = Path(__file__).resolve().parents[1] / "src/cards/pokemon/printed/cards.json"
LETTER = {"Colorless": "C", "Fire": "R", "Water": "W", "Grass": "G", "Lightning": "L", "Psychic": "P",
          "Darkness": "D", "Fighting": "F", "Metal": "M", "Dragon": "N"}
TAGS = {"ex": "ex", "Tera": "tera", "Ancient": "ancient", "Future": "future", "Radiant": "radiant", "ACE SPEC": "ace"}
KINDS = {"Item": "item", "Supporter": "supporter", "Stadium": "stadium", "Pokémon Tool": "tool"}
# What every card of its kind says; the rules page says it once.
BOILERPLATE = re.compile(
    r"^(You may play (only 1|any number)|You may attach any number|Attach a Pokémon Tool|You can't have more than 1 ACE"
    r"|ACE SPEC:|The Pokémon this card is attached to can use the attack)")


def fetch(name: str, keep: Path | None) -> list[dict[str, Any]]:
    kept = keep / f"{name}.json" if keep else None
    if kept and kept.exists():
        return json.loads(kept.read_text())
    with urllib.request.urlopen(DATA.format(name), timeout=60) as answer:
        body = answer.read()
    if kept:
        kept.parent.mkdir(parents=True, exist_ok=True)
        kept.write_bytes(body)
    return json.loads(body)


def plain(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"\.(?=[A-Z])", ". ", text)).strip()


def entry(name: str, card: dict[str, Any], stage_ones: dict[str, str]) -> dict[str, Any]:
    subtypes = card.get("subtypes", [])
    out: dict[str, Any] = {"name": name, "id": card["id"], "artist": card.get("artist") or "",
                           "scan": card["images"]["large"]}
    tags = sorted(TAGS[s] for s in subtypes if s in TAGS)
    if tags:
        out["tags"] = tags
    if card["supertype"] == "Energy":
        out |= {"kind": "energy", "type": LETTER[name.split()[0]]}
        return out
    if card["supertype"] == "Trainer":
        out["kind"] = next(KINDS[s] for s in subtypes if s in KINDS)
        out["text"] = plain(" ".join(r for r in card["rules"] if not BOILERPLATE.match(r)))
    else:
        stage = 2 if "Stage 2" in subtypes else 1 if "Stage 1" in subtypes else 0
        out |= {"kind": "pokemon", "type": LETTER[card["types"][0]], "hp": int(card["hp"]), "stage": stage,
                "retreat": len(card.get("retreatCost", []))}
        if stage:
            out["evolves_from"] = card["evolvesFrom"]
        if stage == 2:
            out["root"] = stage_ones[card["evolvesFrom"]]
        for key, there in (("weaknesses", "weak"), ("resistances", "resist")):
            if card.get(key):
                (one,) = card[key]
                assert one["value"] == {"weak": "×2", "resist": "-30"}[there], (name, one)
                out[there] = LETTER[one["type"]]
        for ability in card.get("abilities", []):
            out["ability"] = {"name": ability["name"], "text": plain(ability["text"])}
        if any(r.startswith("Tera:") for r in card.get("rules", [])):
            assert "tera" in tags, name
    if card.get("attacks"):
        out["attacks"] = []
        for a in card["attacks"]:
            number = re.fullmatch(r"(\d*)([+×-]?)", a["damage"])
            assert number, (name, a["damage"])
            out["attacks"].append({"name": a["name"], "cost": "".join(LETTER.get(c, "") for c in a["cost"]),
                                   "damage": int(number[1] or 0), "sign": number[2], "text": plain(a["text"])})
    return out


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("--keep", type=Path)
    keep = args.parse_args().keep
    sets = {name: fetch(name, keep) for name in sorted({p.rsplit("-", 1)[0] for p in PRINTINGS.values()})}
    by_id = {card["id"]: card for cards in sets.values() for card in cards}
    stage_ones = {c["name"]: c["evolvesFrom"] for c in by_id.values() if "Stage 1" in c.get("subtypes", []) and "evolvesFrom" in c}
    out = [entry(name, by_id[printing], stage_ones) for name, printing in PRINTINGS.items()]
    OUT.write_text("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in out) + "\n]\n")
    print(f"{len(out)} cards from {len(sets)} sets -> {OUT.name}")


if __name__ == "__main__":
    main()
