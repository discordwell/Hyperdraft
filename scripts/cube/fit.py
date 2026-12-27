"""Learn from matches the bots played (``play.py``) what cards are worth, in play and in a draft.

    python scripts/cube/fit.py ratings LINES...     how much more often a side wins whose deck had the card on top -> ratings.json
    python scripts/cube/fit.py value LINES...       what a permanent and a held card are worth in a position
                                                    (needs --positions) -> weights.json

Both are one logistic fit with a pull towards what stood there before, so a card seen seldom moves little."""
from __future__ import annotations

import json
import math
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from src.ai.draft import value as V  # noqa: E402
from src.cards.cube import CUBE  # noqa: E402
from src.engine.draft_core import CARDS  # noqa: E402

AI = Path(__file__).resolve().parents[2] / "src" / "ai" / "draft"
POINT = 0.2     # log-odds for one point of a card's rating, drawn once


def fit(rows: list[tuple[dict[str, float], int]], start: dict[str, float], pull: dict[str, float], rounds: int = 12,
        speed: float = 0.05) -> dict[str, float]:
    """Weights that say who won from ``rows`` (features, won). Each is pulled to where it started."""
    w, grown = dict(start), {}
    dice = random.Random(1)
    n = len(rows)
    for turn in range(rounds):
        dice.shuffle(rows)
        for features, won in rows:
            s = sum(w[f] * x for f, x in features.items())
            miss = won - 1 / (1 + math.exp(-max(-30.0, min(30.0, s))))
            for f, x in features.items():
                g = miss * x - pull[f] * (w[f] - start[f]) / n
                h = grown[f] = grown.get(f, 1e-2) + g * g
                w[f] += speed * g / math.sqrt(h)
        speed *= 0.8
        loss = -sum(math.log(max(1e-9, p if won else 1 - p)) for features, won in rows[:4000]
                    for p in (1 / (1 + math.exp(-max(-30.0, min(30.0, sum(w[f] * x for f, x in features.items()))))),)) / min(n, 4000)
        print(f"round {turn + 1}: loss {loss:.4f}", file=sys.stderr)
    return w


def lines(paths: list[str]):
    for path in paths:
        with open(path) as f:
            for line in f:
                yield json.loads(line)


def ratings(paths: list[str]) -> None:
    where = AI / "ratings.json"
    old = json.loads(where.read_text())
    start = {n: (old[n] - 3.0) * POINT for n in CUBE} | {"cards": 0.0, "first": 0.0}
    pull = {n: 60.0 for n in CUBE} | {"cards": 1.0, "first": 1.0}
    rows, seen = [], dict.fromkeys(CUBE, 0)
    for m in lines(paths):
        if m["won"] not in (0, 1):
            continue
        # The first hand and a card for each turn, as the deck lay. Not ``drew``: whoever won drew last, and that would count for his cards.
        top = [order[:len(order) - 20 + m["turns"] // 2] for order in m["order"]]
        features = {"first": 1.0, "cards": float(len(top[0]) - len(top[1]))}
        for s, sign in ((0, 1.0), (1, -1.0)):
            for n in top[s]:
                if n in seen:
                    seen[n] += 1
                    features[n] = features.get(n, 0.0) + sign
        rows.append((features, int(m["won"] == 0)))
    w = fit(rows, start, pull, 30)
    new = {n: round(max(0.5, min(5.8, 3.0 + w[n] / POINT)), 2) for n in CUBE}
    mean = sum(new.values()) / len(new)
    new = {n: round(r + 3.2 - mean, 2) for n, r in new.items()}
    where.write_text(json.dumps(dict(sorted(new.items())), indent=0, ensure_ascii=False) + "\n")
    for n in sorted(CUBE, key=lambda n: new[n] - old[n]):
        if abs(new[n] - old[n]) > 0.5:
            print(f"{n}: {old[n]} -> {new[n]} (drawn {seen[n]})")
    print("best", ", ".join(f"{n} {new[n]}" for n in sorted(CUBE, key=lambda n: -new[n])[:15]))
    print("worst", ", ".join(f"{n} {new[n]}" for n in sorted(CUBE, key=lambda n: new[n])[:25]))


def value(paths: list[str]) -> None:
    where = AI / "weights.json"
    old = json.loads(where.read_text())
    scale = 0.16        # log-odds for one point of power
    names = [n for n, c in CARDS.items() if not c.land]
    first = {"power": V.POWER, "tough": V.TOUGH, "land": V.LAND, "card": V.CARD, "life": V.LIFE_SCALE, "tempo": 1.0}
    first |= {f"{w}+": flat for w, (flat, _) in V.WORDS.items()} | {f"{w}*": per for w, (_, per) in V.WORDS.items()}
    first |= {f"table {n}": V.beyond(CARDS[n]) for n in names} | {f"hand {n}": V.in_hand(CARDS[n]) for n in names}
    first |= {"hand land 1": 0.9, "hand land 3": 0.3}
    start = {f: x * scale for f, x in first.items()}
    pull = dict.fromkeys(start, 40.0) | dict.fromkeys(("power", "tough", "land", "card", "tempo"), 5.0) | {"life": 400.0}
    pull |= {f: 150.0 for f in start if f.startswith(("table ", "hand "))}

    def add(features: dict, f: str, x: float) -> None:
        features[f] = features.get(f, 0.0) + x

    rows = []
    for m in lines(paths):
        if m["won"] not in (0, 1):
            continue
        for active, sides in m["at"]:
            for me in (0, 1):
                features: dict[str, float] = {"tempo": 1.0 if active == me else -1.0}
                for s, sign in ((me, 1.0), (1 - me, -1.0)):
                    life, lands, table, hand = sides[s]
                    add(features, "life", sign * (1 - math.exp(-max(0, life) / V.LIFE_SPAN)))
                    add(features, "land", sign * V.LANDS[min(20, lands)] / V.LAND)
                    for name, *size in table:
                        if name not in CARDS:
                            continue
                        add(features, f"table {name}", sign)
                        if size:
                            p, t, words = size
                            add(features, "power", sign * max(0, p))
                            add(features, "tough", sign * min(t, 8))
                            for w in words:
                                add(features, f"{w}+", sign)
                                add(features, f"{w}*", sign * max(0, p))
                    if s != me:
                        add(features, "card", sign * len(hand))
                        continue
                    held = 0
                    for name in hand:
                        if name not in CARDS:
                            continue
                        if CARDS[name].land:
                            held += 1
                            add(features, "hand land 1" if held <= 2 else "hand land 3", sign)
                        else:
                            add(features, f"hand {name}", sign)
                rows.append((features, int(m["won"] == me)))
    print(len(rows), "positions", file=sys.stderr)
    w = fit(rows, start, pull, 8)
    unit = w["power"]
    got = {f: x / unit for f, x in w.items()}
    out = dict(old) | {"power": 1.0, "tough": round(got["tough"], 3), "land": round(got["land"], 3), "card": round(got["card"], 3),
                       "life_scale": round(got["life"], 2), "held_lands": [round(got["hand land 1"], 2), round(got["hand land 3"], 2)],
                       "words": {k: [round(got[f"{k}+"], 2), round(got[f"{k}*"], 2)] for k in V.WORDS},
                       "table": {n: round(got[f"table {n}"], 2) for n in names}, "hand": {n: round(got[f"hand {n}"], 2) for n in names}}
    where.write_text(json.dumps(out, indent=0, ensure_ascii=False) + "\n")
    print({k: out[k] for k in ("tough", "land", "card", "life_scale", "held_lands")}, "tempo", round(got["tempo"], 2), "unit", round(unit, 3))
    print("words", out["words"])
    order = sorted(names, key=lambda n: got[f"table {n}"] - first[f"table {n}"])
    print("table down", ", ".join(f"{n} {out['table'][n]}" for n in order[:20]))
    print("table up", ", ".join(f"{n} {out['table'][n]}" for n in order[-20:]))


if __name__ == "__main__":
    {"ratings": ratings, "value": value}[sys.argv[1]](sys.argv[2:])
