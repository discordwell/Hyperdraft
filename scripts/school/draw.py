"""Draws the page: the curves, a learner's page as it grew, the moments and the claims, in one file with everything inside.

    python scripts/school/draw.py docs/school/words.json docs/school/index.html

``words.json`` holds what a person wrote for it (headings, sentences, which learner is shown, which runs), and everything that is a number is read from the runs.
"""
from __future__ import annotations

import base64
import json
import sys
from pathlib import Path
from typing import Any

import curve
import run as school
from measure import spread

NAMES = {"none": ("Remembers nothing", "nothing"), "notes": ("Writes itself a page", "a page"), "review": ("Goes over each match", "goes over it"),
         "practice": ("Goes over it and practises", "practises"), "pointed": ("Is told which turn cost most", "is told the turn"), "shown": ("Is shown the better line too", "is shown better"), "taught": ("Is given a finished page", "is given one")}
FULL = 0.8  # of a block's matches have to be measured before it is shown
VERDICTS = {"true": "True", "false": "False", "depends": "Only sometimes", "open": "Not settled"}


def bots(game: str, deck: str) -> list[dict[str, Any]]:
    """What our own bots give away on an open turn, on the same scale."""
    path = school.HOME / f"bots-{game}-{deck}.jsonl"
    rows = [json.loads(line) for line in path.read_text().splitlines()] if path.exists() else []
    out = []
    for who, name in (("hard", "our Hard bot"), ("regular", "our Regular bot")):
        these = [{"turns": curve.turns(r["rows"])} for r in rows if r["who"] == who]
        if these:
            out.append({"name": name, "cost": round(curve.a_turn(these)[0], 2)})
    return out


def ways(matches: list[dict[str, Any]], block: int) -> tuple[list[str], list[dict[str, Any]]]:
    cut = curve.blocks(matches, block)
    out = []
    for way in [w for w in NAMES if any(m["way"] == w for m in matches)]:
        points = []
        for lo, hi in cut:
            these = [m for m in matches if m["way"] == way and lo <= m["k"] <= hi]
            if len(these) < FULL * len({m["learner"] for m in matches if m["way"] == way}) * (hi - lo + 1):
                break  # half a block says more about which deals came first than about the way
            cost, off, n = curve.a_turn(these)
            won, won_off = spread([100.0 * m["won"] for m in these])
            points.append({"cost": round(cost, 2), "costOff": round(off, 2), "won": round(won, 1), "wonOff": round(won_off, 1), "wins": sum(m["won"] for m in these), "of": len(these), "turns": n})
        out.append({"id": way, "name": NAMES[way][0], "short": NAMES[way][1], "points": points})
    shown = max((len(w["points"]) for w in out), default=0)
    return [f"{lo}–{hi}" if hi > lo else str(lo) for lo, hi in cut][:shown], out


def grown(folder: Path, shown: dict[str, Any], verdicts: dict[str, dict[str, Any]]) -> dict[str, Any]:
    own, pages, last = folder / shown["learner"], [], 0
    for k in shown["after"]:
        if not (own / f"{k}.page.md").exists():
            continue
        page: dict[str, Any] = {"k": k, "text": (own / f"{k}.page.md").read_text()}
        if (own / f"{k}.beliefs.json").exists():
            page["beliefs"] = [{**b, **verdicts.get(f"{shown['learner']}:{b['number']}", {})} for b in school.beliefs(own, k)]
            page["struck"] = {s["number"]: s["why"] for i in range(last + 1, k + 1) for s in (school.read(own / f"{i}.beliefs.json") or {}).get("struck", [])}
        pages.append(page)
        last = k
    return {"heading": shown["heading"], "words": shown["words"], "pages": pages}


def game(words: dict[str, Any], beside: Path) -> dict[str, Any]:
    folder, run = school.open_run(words["run"])
    named, lines = ways([m for m in curve.load(folder) if m["way"] in NAMES], words.get("block", 4))
    verdicts = {who: {"verdict": c["verdict"], "shown": c.get("shown", "")} for c in words.get("claims", []) for who in c.get("beliefs", [])}
    moments = [{**m, "picture": f"data:image/webp;base64,{base64.b64encode((beside / m['picture']).read_bytes()).decode()}"} for m in words.get("moments", [])]
    return {**words, "blocks": named, "ways": lines, "bots": bots(run.game, run.deck), "learners": [grown(folder, s, verdicts) for s in words.get("learners", [])], "moments": moments}


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    path, out = Path(sys.argv[1]), Path(sys.argv[2])
    words = json.loads(path.read_text())
    data = {**words, "verdicts": VERDICTS, "games": [game(g, path.parent) for g in words["games"]]}
    page = Path(__file__).with_name("page.html").read_text().replace("/*DATA*/", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
    school.write(out, page.replace("<title>The school</title>", f"<title>{words['title']}</title>"))
    print(f"{out}: {len(page) // 1000} KB")


if __name__ == "__main__":
    main()
