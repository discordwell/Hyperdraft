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

import claims
import curve
import run as school
from measure import spread

NAMES = {"none": ("Remembers nothing", "nothing"), "notes": ("Writes itself a page", "a page"), "review": ("Goes over each match", "goes over it"),
         "practice": ("Goes over it and practises", "practises"), "pointed": ("Is told which turn cost most", "is told the turn"), "shown": ("Is shown the better line too", "is shown better"), "taught": ("Is given a finished page", "is given one")}
FULL, SIX = 0.8, 6  # so much of a block of six learners has to be measured before it is shown
VERDICTS = {"true": "True", "false": "False", "depends": "Only sometimes", "little": "Makes no difference", "open": "Not settled"}
ORDER = ("true", "false", "depends", "little", "open")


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
            if len(these) < FULL * SIX * (hi - lo + 1):
                break  # half a block says more about which deals came first than about the way
            cost, off, n = curve.a_turn(these)
            won, won_off = spread([100.0 * m["won"] for m in these])
            points.append({"cost": round(cost, 2), "costOff": round(off, 2), "won": round(won, 1), "wonOff": round(won_off, 1), "wins": sum(m["won"] for m in these), "of": len(these), "turns": n})
        out.append({"id": way, "name": NAMES[way][0], "short": NAMES[way][1], "points": points})
    shown = max((len(w["points"]) for w in out), default=0)
    return [f"{lo}–{hi}" if hi > lo else str(lo) for lo, hi in cut][:shown], out


def tested(folder: Path) -> tuple[list[dict[str, Any]], dict[str, list[dict[str, Any]]]]:
    """The beliefs with what both tests say of each and who held it (``words/sorted.json``: sorted by somebody who did not know the results), and what of each learner's own belief was tested."""
    quick, whole = ({c["id"]: c for c in school.read(folder / name) or []} for name in ("claims.json", "claims-end.json"))
    whole = whole or quick  # a game of ``measure.LONG`` is tested by whole matches only
    by = school.read(folder / "words" / "sorted.json")
    if not quick or not by:
        return [], {}
    counts, rows, own = {**by["counts"]["claims"], **by["counts"]["new claims"]}, [], {}
    for id, c in quick.items():
        if id not in counts and f"not:{id}" not in counts:  # a question of ours, and nobody's belief
            continue
        v, who = claims.both(c, whole[id]), counts.get(id, {})
        keepers, takers, against = who.get("learners", 0), who.get("note takers", 0), counts.get(f"not:{id}", {}).get("learners", 0)
        rows.append({"id": id, "claim": c["says"], "verdict": v["verdict"], "worth": v["worth"], "off": v["off"], "turns": c["turns"], "held": keepers + takers, "against": against,
                     "after": who.get("after matches") if keepers else who.get("note takers after matches")})
    of = {r["id"]: r for r in rows}
    for who, b in by["beliefs"].items():  # a belief often says several things: each that was tested is told by itself
        own[who] = [{"since": b.get("match", {}).get(id, 0), **{k: of[id][k] for k in ("claim", "verdict", "worth")}} for id in dict.fromkeys([*b["claims"], *b.get("new", [])])
                    if id in of and of[id]["verdict"] in ("true", "false", "little")]
    return sorted(rows, key=lambda r: (ORDER.index(r["verdict"]), -abs(r["worth"] or 0))), own


def gains(groups: list[dict[str, Any]], base: str, up_to: int) -> list[dict[str, Any]]:
    """Matches won more than by those of ``base`` who had the same deals, for each group of learners. Who somebody is: a run and a way in it, "fires-1:none"; several with a plus between them are one group, and where
    they played the same deals twice a deal counts as the mean of both."""
    def won(who: str) -> dict[tuple[int, int], float]:
        every: dict[tuple[int, int], list[float]] = {}
        for one in who.split("+"):
            run, way = one.split(":")
            folder = school.HOME / run
            got = {(int(own.name.rpartition("-")[2]), k): float(bool(kept["over"]["won"])) for own in (school.learners(folder) if folder.exists() else ()) if own.name.rpartition("-")[0] == way
                   for k, _, kept in school.matches(own) if k <= up_to}
            for at, v in got.items():
                if (at[0], up_to) in got:  # only learners who are through: a half-played one says which deals came first
                    every.setdefault(at, []).append(v)
        return {at: sum(v) / len(v) for at, v in every.items()}
    floor, out = won(base), []
    for g in groups:
        got = won(g["who"])
        apart = [100 * (v - floor[at]) for at, v in got.items() if at in floor]
        if len(apart) >= g.get("least", 110):  # a group is told when its matches are played, and not before
            m, off = spread(apart)
            out.append({**g, "gain": round(m, 1), "off": round(off, 1), "of": len(apart), "share": round(100 * sum(got.values()) / len(got))})
    return sorted(out, key=lambda g: -g["gain"])


def grown(folder: Path, shown: dict[str, Any], verdicts: dict[str, list[dict[str, Any]]]) -> dict[str, Any]:
    own, pages, last = folder / shown["learner"], [], 0
    for k in shown["after"]:
        if not (own / f"{k}.page.md").exists():
            continue
        page: dict[str, Any] = {"k": k, "text": (own / f"{k}.page.md").read_text()}
        if (own / f"{k}.beliefs.json").exists():
            page["beliefs"] = [{**b, "tested": [t for t in verdicts.get(f"{shown['learner']}:{b['number']}", []) if t["since"] <= k]} for b in school.beliefs(own, k)]
            page["struck"] = {s["number"]: s["why"] for i in range(last + 1, k + 1) for s in (school.read(own / f"{i}.beliefs.json") or {}).get("struck", [])}
        pages.append(page)
        last = k
    return {"heading": shown["heading"], "words": shown["words"], "pages": pages}


def game(words: dict[str, Any], beside: Path) -> dict[str, Any]:
    folder, run = school.open_run(words["run"])
    named, lines = ways([m for m in curve.load(folder) if m["way"] in NAMES and m["k"] <= words.get("upTo", 999)], words.get("block", 4))
    beliefs, verdicts = tested(folder) if words.get("claimsHeading") else ([], {})
    moments = [{**m, "picture": f"data:image/webp;base64,{base64.b64encode((beside / m['picture']).read_bytes()).decode()}"} for m in words.get("moments", [])]
    return {**words, "among": words.get("among", 18), "blocks": named, "ways": lines, "bots": bots(run.game, run.deck) if words.get("withBots", True) else [], "learners": [grown(folder, s, verdicts) for s in words.get("learners", [])], "moments": moments, "claims": beliefs,
            "gains": gains(words["gains"]["groups"], words["gains"]["base"], words["gains"].get("upTo", 20)) if words.get("gains") else [], "gainsWords": words.get("gains", {})}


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
