"""Finds turns where something a learner wrote down in one match may have won a later one, for somebody to read and choose from.

    python scripts/school/moments.py RUN [--stake 10] [--show 25]

A turn with much at stake, played as well as we know how, in a match that was won, in which the learner used at least two cards that stand together in a belief it had held for two matches or more. That it
played so *because* of the belief is for the reader to see: the learner's own words beside the turn (its text in ``k.said1.jsonl``) are printed too.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import run as school

from src.table.game import table_game


def said(learner: Path, k: int, line: str) -> str:
    """What it said aloud just before it made the first move of this line."""
    words, first = "", line.split(";")[0].strip()
    for path in sorted(learner.glob(f"{k}.said*.jsonl")):
        last = ""
        for row in path.read_text().splitlines():
            try:
                parts = (json.loads(row).get("message") or {}).get("content") or []
            except ValueError:
                continue
            for p in parts if isinstance(parts, list) else []:
                if p.get("type") == "text":
                    last = p["text"]
                got = p.get("content") if p.get("type") == "tool_result" else None
                text = got if isinstance(got, str) else "".join(x.get("text", "") for x in got or [])
                if text.startswith("You: ") and first in text.split("\n")[0]:
                    words = last
    return words


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--stake", type=float, default=10)
    p.add_argument("--show", type=int, default=25)
    a = p.parse_args()
    folder, run = school.open_run(a.run)
    table_game(run.game).decks()  # the cards register themselves
    import importlib
    names = {c.face.name for c in importlib.import_module(f"src.wiki.{run.game}").build().cards}
    found = []
    for own in school.learners(folder):
        for k, path, kept in school.matches(own):
            rows, page = school.read(path.with_name(f"{k}.cost.json")), school.beliefs(own, k - 1)
            if not rows or not page or not kept["over"]["won"]:
                continue
            for r in rows:
                if r["phase"] == "mulligan" or r["stake"] < a.stake or r["cost"] > 2 or not 20 <= r["chance"] <= 99:
                    continue
                used = {n for n in names if n in r["line"]}
                fit = [(len(used & {n for n in names if n in b["believe"]}), b) for b in page if b["since"] <= k - 2]
                n, belief = max(fit, key=lambda x: x[0], default=(0, None))
                if n >= 2:
                    found.append((n, r["stake"], own, k, r, belief))
    found.sort(key=lambda x: (-min(x[0], 3), -x[1]))
    print(f"{len(found)} turns")
    for n, stake, own, k, r, b in found[:a.show]:
        print(f"\n{own.name} match {k} turn {r['turn']}: {stake:.0f} at stake, wins {r['chance']:.0f} of 100 after it\n  PLAYED {r['line'][:400]}\n  BELIEF {b['number']} (since match {b['since']}) {b['believe'][:300]}\n  SAID {said(own, k, r['line'])[:300]}")


if __name__ == "__main__":
    main()
