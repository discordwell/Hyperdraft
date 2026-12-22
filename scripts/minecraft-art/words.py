"""Writes what the page says of Minecraft's keywords, from the rules' own words: python scripts/minecraft-art/words.py"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from src.cards.minecraft.world import KEYWORDS  # noqa: E402

OUT = ROOT / "frontend/src/table/games/minecraft/words.json"


def words() -> dict[str, str]:
    return {name: says for name, says in KEYWORDS.values()}


if __name__ == "__main__":
    OUT.write_text(json.dumps(words(), indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
