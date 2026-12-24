"""Writes what the page says of Minecraft's words, from the rules' own: python scripts/minecraft-art/words.py"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from src.cards.minecraft.world import DECKS, KEYWORDS, SPOKEN  # noqa: E402
from src.wiki import minecraft as wiki  # noqa: E402

OUT = ROOT / "frontend/src/table/games/minecraft/words.json"


def words() -> dict[str, dict]:
    """``decks``: what is in each, for the door to fetch their pictures before a match."""
    return {"keywords": dict(KEYWORDS.values()), "spoken": {**SPOKEN, **{term: says for term, says, _ in wiki.WORDS}}, "mined": wiki.mined(),
            "signs": wiki.signs(), "decks": {name: list(dict.fromkeys(cards)) for name, cards in DECKS.items()}}


if __name__ == "__main__":
    OUT.write_text(json.dumps(words(), indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
