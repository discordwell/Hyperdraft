"""A second opinion on what a turn cost: whole matches, for the quick look and the one that measures it share a judge.

    python scripts/school/second.py RUN --blocks 1-4,17-20 [--ways none,review] [--cores 8] [--part 1/3]        (``k.second.json`` beside each match; the same command goes on)
    python scripts/school/second.py RUN --say
    python scripts/school/second.py RUN --learned [--seen 1-4,17-20] [--again RUN,RUN]        (against ``none`` on the same deals: the later half of the matches against the earlier; and the same without the blocks somebody had looked at)

``measure.py`` names the better line by our search and says what it is worth by the same judge. If that judge likes something that wins no matches, both are wrong together, and a learner who has understood more than it does looks no better.
Here the line it names and the learner's own are both played to the end by Regular, in the same deals. What it costs so is sure to about 10 for one turn, and fair over many. (The card games' lead saw it first, 29 December 2026: the quick look
was right 95 to 100 times of 100 by its own judge's longer look, and 78 by whole matches.)
"""
from __future__ import annotations

import argparse
import json
import zlib
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path
from statistics import correlation
from typing import Any

import curve
import measure
import run as school

from src.ai.core.seeds import seed_for
from src.table.game import table_game
from src.table.match import Match
from src.table.thinking import weigh

DEALS = 40


def one(path_: str) -> str:
    path = Path(path_)
    kept, rows = school.read(path), {r["n"]: r for r in school.read(path.with_name(f"{path.stem}.cost.json"))}
    setup, rules, out = school.setup_of(kept), table_game(kept["setup"]["game"]), []
    match = school.no_clock(Match("second", setup))
    seat, deck, decks = match.guest, setup.decks[setup.guest], dict(zip(match.seats, setup.decks))
    for n, (game, line) in enumerate(measure.decisions(match, kept["log"])):
        r = rows.get(n)
        if r is None or r["phase"] == "mulligan" or not curve.OPEN[0] <= r["best"] <= curve.OPEN[1]:
            continue
        cost = 0.0
        if not r["same"]:
            seed = seed_for(setup.seed, f"measure:{n}", 0)
            lines = list(dict.fromkeys([line, *rules.lines(game, seat, deck, measure.SECONDS, seed)]))
            best = weigh(rules, game, seat, lines, seed, tries=measure.FIND * len(lines) * max(1, (len(lines) - 1).bit_length()), keep=[line])[0].line
            if not measure.same(best, line):
                ends = lambda x: [measure.to_the_end(rules, game, seat, x, decks, seed + 40_000_000 + i) for i in range(DEALS)]
                cost = 100 * sum(a - b for a, b in zip(ends(best), ends(line))) / DEALS
        out.append({"n": n, "turn": r["turn"], "quick": r["cost"], "whole": round(cost, 1), "best": r["best"]})
    school.write(path.with_name(f"{path.stem}.second.json"), json.dumps(out))
    return path_


def learned(folder: Path, unseen_but: list[tuple[int, int]], again: list[Path]) -> None:
    """Whether a way gives away less, against ``none`` on the same deals, in its later matches than in its earlier ones. ``again``: runs in which ``none`` played those deals once more; what it gave away is then the mean."""
    every: dict[tuple[str, int, int], list[float]] = {}
    for at in (folder, *again):
        for own in school.learners(at):
            way, _, n = own.name.rpartition("-")
            for k, path, _ in school.matches(own) if at == folder or way == "none" else ():
                rows = school.read(path.with_name(f"{k}.second.json"))
                if rows and k <= 20:
                    every.setdefault((way, int(n), k), []).append(sum(r["whole"] for r in rows) / len({r["turn"] for r in rows}))
    cost = {at: sum(v) / len(v) for at, v in every.items()}
    ways = sorted({w for w, _, _ in cost} - {"none"})
    for name, skip in (("all matches", []), ("without the blocks seen before", unseen_but)):
        apart = {(w, n, k): c - cost["none", n, k] for (w, n, k), c in cost.items() if w != "none" and ("none", n, k) in cost and not any(lo <= k <= hi for lo, hi in skip)}
        print(name)
        for way in [*ways, "every way with a page"]:
            these = {at: d for at, d in apart.items() if way in (at[0], "every way with a page")}
            early, late = [d for (_, _, k), d in these.items() if k <= 10], [d for (_, _, k), d in these.items() if k > 10]
            if len(early) < 8 or len(late) < 8:
                continue
            (a, a_off), (b, b_off) = measure.spread(early), measure.spread(late)
            print(f"{way:>24}: matches 1-10 {a:+.2f} +-{a_off:.2f} ({len(early)}), 11-20 {b:+.2f} +-{b_off:.2f} ({len(late)}); fell by {a - b:+.2f} +-{(a_off ** 2 + b_off ** 2) ** 0.5:.2f}")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--blocks", default="1-4,17-20")
    p.add_argument("--ways", default="")
    p.add_argument("--cores", type=int, default=8)
    p.add_argument("--part", default="1/1")
    p.add_argument("--say", action="store_true")
    p.add_argument("--learned", action="store_true")
    p.add_argument("--seen", default="1-4,17-20")
    p.add_argument("--again", default="", help="runs in which none played the same deals once more")
    a = p.parse_args()
    folder, _ = school.open_run(a.run)
    if a.learned:
        return learned(folder, [tuple(map(int, b.split("-"))) for b in a.seen.split(",")], [school.open_run(r)[0] for r in a.again.split(",") if r])
    blocks = [tuple(map(int, b.split("-"))) for b in a.blocks.split(",")]
    wanted = [(own.name.rpartition("-")[0], int(own.name.rpartition("-")[2]), k, path) for own in school.learners(folder) if not a.ways or own.name.rpartition("-")[0] in a.ways.split(",")
              for k, path, _ in school.matches(own) if any(lo <= k <= hi for lo, hi in blocks) and path.with_name(f"{k}.cost.json").exists()]
    if not a.say:
        part, parts = map(int, a.part.split("/"))
        todo = [str(path) for *_, path in wanted if not path.with_name(f"{path.stem}.second.json").exists() and zlib.crc32("/".join(path.parts[-2:]).encode()) % parts == part - 1]
        with ProcessPoolExecutor(a.cores) as pool:
            for i, f in enumerate(as_completed([pool.submit(one, x) for x in todo]), 1):
                f.result()
                if i % 25 == 0:
                    print(f"{i} of {len(todo)}", flush=True)
        return
    got: dict[tuple[str, tuple[int, int]], list[dict[str, Any]]] = {}
    pairs = []
    for way, n, k, path in wanted:
        rows = school.read(path.with_name(f"{k}.second.json"))
        if rows is None:
            continue
        turns: dict[int, list[dict[str, Any]]] = {}
        for r in rows:
            turns.setdefault(r["turn"], []).append(r)
        block = next(b for b in blocks if b[0] <= k <= b[1])
        entry = {"turns": [{"cost": sum(r["whole"] for r in rs), "parts": {"quick": sum(r["quick"] for r in rs)}} for rs in turns.values()]}
        got.setdefault((way, block), []).append(entry)
        pairs += [(t["parts"]["quick"], t["cost"]) for t in entry["turns"]]
    print(f"{len(pairs)} turns; the two rulers go together {correlation([a for a, _ in pairs], [b for _, b in pairs]):.2f}")
    for (way, block), ms in sorted(got.items()):
        w, q = curve.a_turn(ms), curve.a_turn(ms, "quick")
        print(f"{way:>10} matches {block[0]:2}-{block[1]:<2}: by whole matches {w[0]:5.2f} +-{w[1]:.2f} given away on an open turn; by the quick judge {q[0]:5.2f} +-{q[1]:.2f}  ({len(ms)} matches, {w[2]} turns)")


if __name__ == "__main__":
    main()
