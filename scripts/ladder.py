"""Measure bots on seeded, paired games and judge them by PLAN §1.10 (``src/ai/core/bench.py``).

    python3 scripts/ladder.py run --game scp --a legacy --b legacy-easy --pairs 200 --out run.json
    python3 scripts/ladder.py bar --vs-legacy run.json [--vs-random random.json] [--vs-regular regular.json]
    python3 scripts/ladder.py ladder --game scp --rungs legacy-easy legacy-medium legacy --pairs 200 --out ladder.json

``run`` with ``--a`` equal to ``--b`` is the balance mode: one bot on both seats,
so ``set_summary`` measures the decks. Every subcommand exits 1 on an error in
any game or a failed check.
"""
from __future__ import annotations

import argparse
import json
import sys
import textwrap
from collections import Counter
from pathlib import Path
from typing import Any, Optional, Sequence

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from src.ai.core import bench  # noqa: E402


def _share(r: dict[str, Any]) -> str:
    s = r["share"]
    if s["share"] is None:
        return "no scored pair"
    return f"{s['share']:.3f}, 95% interval [{s['low']:.3f}, {s['high']:.3f}] over {s['pairs']} pairs"


def print_run(r: dict[str, Any]) -> None:
    a, b = r["bots"]["a"], r["bots"]["b"]
    print(f"{r['game']}: {a} against {b}, {r['pairs']} pairs, run seed {r['run_seed']}, "
          f"caps {r['caps']['turns']} turns and {r['caps']['decisions']} decisions")
    print(f"paired share of {a}: {_share(r)}")
    o = r["outcomes"]
    causes = Counter(g["cause"] for g in r["games"] if g["outcome"] == "draw")
    draws = ", ".join(f"{n} at {cause}" for cause, n in causes.items()) or "none"
    print(f"games of {a}: {o['win']} won, {o['loss']} lost, {o['draw']} drawn ({draws}), {o['error']} errors")

    print(f"per deck, {a}'s paired share (one-sided sign test that it is worse; Holm at {bench.ALPHA}):")
    for deck, row in r["decks"].items():
        score = "  -  " if row["score"] is None else f"{row['score']:.3f}"
        flag = "  FLAGGED" if row["flagged"] else ""
        print(f"  {deck:34} {score}  pairs {row['pairs']:4}  above {row['up']:4}  below {row['down']:4}  "
              f"p {row['p']:.3g}{flag}")

    print("cards played, by bot:")
    for label, fire in r["fire"].items():
        played = ", ".join(f"{card} {n}" for card, n in fire["played"].items())
        print(textwrap.fill(played, 110, initial_indent=f"  {label}: ", subsequent_indent="      "))
        for deck, cards in fire["never_played"].items():
            if cards:
                print(textwrap.fill(", ".join(cards), 110, initial_indent=f"    never played with {deck}: ",
                                    subsequent_indent="      "))

    t = r["timing"]
    for label, row in t["labels"].items():
        print(f"ms per {label} call: p50 {row['p50_ms']:.3f}, p95 {row['p95_ms']:.3f} over {row['calls']} calls")
    if t["cpu_ms_per_game"] is not None:
        print(f"cpu per game: {t['cpu_ms_per_game']:.2f} ms ({t['cpu_s']:.2f} s in all)")

    for g in r["games"]:
        if g["error"]:
            print(f"error in {g['pairing']} index {g['index']} game {g['game']}:\n{g['error']}")


def _write(path: Optional[str], value: dict[str, Any]) -> None:
    if path:
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        Path(path).write_text(json.dumps(value, indent=1))
        print(f"wrote {path}")


def cmd_run(args: argparse.Namespace) -> int:
    result = bench.run(bench.load(args.game), args.a, args.b, args.pairs, args.run_seed)
    print_run(result)
    _write(args.out, result)
    return 1 if result["outcomes"]["error"] else 0


def cmd_bar(args: argparse.Namespace, parser: argparse.ArgumentParser) -> int:
    runs = {name: json.loads(Path(path).read_text()) if path else None
            for name, path in (("legacy", args.vs_legacy), ("random", args.vs_random), ("regular", args.vs_regular))}
    judged = {r["bots"]["a"] for r in runs.values() if r is not None}
    if len(judged) > 1:
        parser.error(f"the runs judge different bots: {sorted(judged)}")
    verdicts = bench.bar(runs["legacy"], runs["random"], runs["regular"])
    print(f"bar for {runs['legacy']['bots']['a']} ({runs['legacy']['game']}):")
    for v in verdicts:
        print(f"  {v.status:10}  {v.criterion}: {v.detail}")
    return 1 if any(v.status == "fail" for v in verdicts) else 0


def cmd_ladder(args: argparse.Namespace) -> int:
    rungs = [r for item in args.rungs for r in item.split(",") if r]
    result = bench.ladder(bench.load(args.game), rungs, args.pairs, args.run_seed)
    failed = False
    print(f"{result['game']} ladder, weakest first: {', '.join(result['rungs'])}; {args.pairs} pairs per step")
    for step in result["steps"]:
        r = step["result"]
        errors = r["outcomes"]["error"]
        failed |= step["inverted"] or bool(errors)
        mark = "INVERTED" if step["inverted"] else "ordered"
        print(f"  {mark:8}  {step['upper']} over {step['lower']}: {_share(r)}"
              + (f"; {errors} errors" if errors else ""))
    _write(args.out, result)
    return 1 if failed else 0


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("run", help="play seed pairs of bot A against bot B")
    p.add_argument("--game", required=True, help="the registry under src/ai/<game>/registry.py")
    p.add_argument("--a", required=True, help="bot A's rung label (the one measured)")
    p.add_argument("--b", required=True, help="bot B's rung label; the same as --a for the balance mode")
    p.add_argument("--pairs", type=int, default=200, help="seed pairs, two games each (default 200)")
    p.add_argument("--run-seed", type=int, default=1, help="seeds every deal and bot (default 1)")
    p.add_argument("--out", help="write the result JSON here")

    p = sub.add_parser("bar", help="judge a new bot by PLAN §1.10 from run results")
    p.add_argument("--vs-legacy", required=True, help="the run of the new bot (--a) against legacy (--b)")
    p.add_argument("--vs-random", help="the run of the new bot against random-legal")
    p.add_argument("--vs-regular", help="the run of the new bot against new Regular")

    p = sub.add_parser("ladder", help="check that rungs are ordered by strength")
    p.add_argument("--game", required=True, help="the registry under src/ai/<game>/registry.py")
    p.add_argument("--rungs", required=True, nargs="+", help="rung labels, weakest first (spaces or commas)")
    p.add_argument("--pairs", type=int, default=200, help="seed pairs per step (default 200)")
    p.add_argument("--run-seed", type=int, default=1, help="seeds every deal and bot (default 1)")
    p.add_argument("--out", help="write the result JSON here")

    args = parser.parse_args(argv)
    if args.command == "run":
        return cmd_run(args)
    if args.command == "bar":
        return cmd_bar(args, parser)
    return cmd_ladder(args)


if __name__ == "__main__":
    sys.exit(main())
