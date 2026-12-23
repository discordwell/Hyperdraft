#!/usr/bin/env python3
"""The mana tables of pelagic's research (stage T1, reader `mana`): how many sources of one colour a spell needs to be
cast on curve, and how many sources a deck needs, for decks of 15 to 40 cards. It computes them exactly (no
simulation) and checks itself against the published figures it is built from (mana.md R1 to R7, kept in
published.json beside it). Standard library only; it fetches nothing.

  python3 -B table.py build  --out FILE [--decks 15-40,60] [--hand 7] [--draws 1] [--play first,second]
                             [--mulligan london-karsten-2022] [--consistency 0.90] [--step 0.01]
                             [--costs C,1C,CC,...] [--mean-costs 1.5,2,...] [--cheap-draws 0,2,4] [--ref-mean-cost 3]
  python3 -B table.py again  FILE    rebuild FILE from the params it records; exit 1 on any difference
  python3 -B table.py md     FILE    print mana.md's tables: D5s, D5l and the checks
  python3 -B table.py answer FILE --demand "1a*4 2a*3 1aa*2 2b*3 3bb" [--deck N] [--cheap-draws D] [--play first]

The model is Frank Karsten's (mana.md R1, R2, R4). A deck of N cards holds L sources, K of them of one colour, and
N - L spells. A spell of mana value M with P pips of that colour is cast on curve when, by turn M, the player has
drawn at least M sources, P of them of the colour. Its consistency is that probability conditional on having drawn at
least M sources: the colour mix is judged apart from the source count (R1). The sources it needs are the least K whose
consistency reaches `consistency + step * (M - 1)`: 90% for one mana, up to 96% for seven (R1). The opening hand,
the draws a turn, who plays first and the mulligan rule are parameters; the mulligan rules are Karsten's own, as each
article states them. A cost is written "2 + CC" as {"generic": 2, "pips": 2}; "C" is one pip of one colour.

The source count is Karsten's 2022 regression over 95,143 winning 60-card decks (R3): 19.59 + 1.90 * mean cost -
0.28 * cheap card draw or ramp spells, scaled to N cards by N/60 on all but the cheap-spell term, as R3 scales it to
80 cards. The coloured table assumes the count this gives at `ref-mean-cost` (R3's "fairly typical" 3): 17 sources in
40 cards and 25 in 60, which are R1's own assumptions.
"""
from __future__ import annotations

import argparse
import json
import math
import re
import sys
from functools import lru_cache
from pathlib import Path

HERE = Path(__file__).resolve().parent
PUBLISHED = HERE / "published.json"

# Karsten 2022, the 60-card regression (mana.md R3). Constants of the method, not choices: `again` holds them.
INTERCEPT, PER_MEAN_COST, PER_CHEAP, BASIS = 19.59, 1.90, -0.28, 60

MULLIGANS = ("none", "london-karsten-2022", "vancouver-karsten-2018", "vancouver-karsten-2017")
KARSTEN_SHAPES = ("C", "1C", "CC", "2C", "1CC", "CCC", "3C", "2CC", "1CCC", "CCCC", "4C", "3CC", "2CCC", "1CCCC",
                  "5C", "4CC", "3CCC", "5CC", "4CCC")
DEFAULTS = {
    "decks": list(range(15, 41)) + [60],
    "hand": 7,
    "draws": 1,
    "play": ["first", "second"],
    "mulligan": "london-karsten-2022",
    "consistency": 0.90,
    "consistencyStep": 0.01,
    "costs": KARSTEN_SHAPES,
    "meanCosts": [1.5, 2.0, 2.5, 3.0, 3.5, 4.0],
    "cheapDraws": [0, 2, 4, 6],
    "refMeanCost": 3.0,
}
METHOD = (
    "Exact multivariate hypergeometric sums over the kept opening hand and the draws, with Karsten's mulligan rules "
    "(mana.md R1, R2, R4). Coloured sources: the least K with P(at least P of the colour by turn M | at least M "
    "sources by turn M) >= consistency + step * (M - 1), M the mana value, in a deck holding lands(N) sources, "
    "lands(N) = round(N/60 * (19.59 + 1.90 * refMeanCost)) (mana.md R3). Source counts: N/60 * (19.59 + 1.90 * mean "
    "cost) - 0.28 * cheap draws (mana.md R3), rounded half up; landDrops is P(at least t sources by turn t) at that "
    "count, sources alone (cheap draws not modelled)."
)


def half_up(x: float) -> int:
    return math.floor(x + 0.5)


@lru_cache(maxsize=None)
def C(n: int, k: int) -> int:
    return math.comb(n, k) if 0 <= k <= n else 0


def draws3(piles: tuple[int, int, int], n: int):
    """Each way to draw n cards from three piles without replacement, with its probability."""
    a, b, c = piles
    total = C(a + b + c, n)
    for x in range(min(a, n) + 1):
        for y in range(min(b, n - x) + 1):
            z = n - x - y
            if z <= c:
                yield x, y, z, C(a, x) * C(b, y) * C(c, z) / total


# --- the opening hand ------------------------------------------------------------------------------------------------
# A kept state: (hand colour, hand other sources, library colour, library other, library spells, known top card).
# The known top card is a source the Vancouver scry kept on top: "c" (of the colour) or "o" (another source).


def _london_bottom(c: int, o: int, s: int, keep: int) -> tuple[int, int, int]:
    """Karsten 2022 (mana.md R1): seven drawn, 7 - keep put on the bottom, aiming at three sources. A six-card hand
    bottoms a spell "if we drew three or more spells", and a source otherwise, as his text says; a five or a four
    bottoms spells while the hand holds more spells than keep - 3. Sources off the colour go before sources of it."""
    k = 7 - keep
    spells = (1 if s >= 3 else 0) if keep == 6 else min(k, max(0, s - (keep - 3)))
    lands = k - spells
    off = min(o, lands)
    return c - (lands - off), o - off, s - spells


_LONDON_MULL = {7: {0, 1, 6, 7}, 6: {0, 1, 5, 6}, 5: {0, 1, 5}}     # sources in the kept hand that send it back (R1)
_VANCOUVER_MULL = {7: {0, 1, 6, 7}, 6: {0, 1, 5, 6}, 5: {0, 5}}     # sources in the hand that send it back (R2, R4)


@lru_cache(maxsize=None)
def levels(N: int, L: int, K: int, hand: int, mulligan: str) -> tuple:
    """((hand size kept, P(this hand is the one kept), {state: P(state | this hand kept)}), ...)."""
    O, S = L - K, N - L
    if mulligan == "none":
        out: dict = {}
        for c, o, s, p in draws3((K, O, S), hand):
            key = (c, o, K - c, O - o, S - s, None)
            out[key] = out.get(key, 0.0) + p
        return ((hand, 1.0, out),)
    if hand != 7:
        raise ValueError(f"{mulligan} is Karsten's rule for a hand of seven; use --mulligan none for a hand of {hand}")
    result = []
    reach = 1.0
    for size in (7, 6, 5, 4):
        kept: dict = {}
        keep_p = 0.0
        if mulligan == "london-karsten-2022":
            for c, o, s, p in draws3((K, O, S), 7):
                hc, ho, hs = (c, o, s) if size == 7 else _london_bottom(c, o, s, size)
                if size in _LONDON_MULL and hc + ho in _LONDON_MULL[size]:
                    continue
                key = (hc, ho, K - c, O - o, S - s, None)    # what went to the bottom is not drawn again soon
                kept[key] = kept.get(key, 0.0) + p
                keep_p += p
        else:
            on_top = {"c"} if mulligan == "vancouver-karsten-2018" else {"c", "o"}   # R2 the colour; R4 any source
            for c, o, s, p in draws3((K, O, S), size):
                if size in _VANCOUVER_MULL and c + o in _VANCOUVER_MULL[size]:
                    continue
                keep_p += p
                lib = (K - c, O - o, S - s)
                if size == 7:
                    kept[(c, o, *lib, None)] = kept.get((c, o, *lib, None), 0.0) + p
                    continue
                total = sum(lib)
                for kind, n in zip("cos", lib):          # the scry after a mulligan looks at the top card
                    if n == 0:
                        continue
                    rest = tuple(x - (k == kind) for x, k in zip(lib, "cos"))
                    key = (c, o, *rest, kind if kind in on_top else None)
                    kept[key] = kept.get(key, 0.0) + p * n / total
        if keep_p > 0:
            result.append((size, reach * keep_p, {k: v / keep_p for k, v in kept.items()}))
        reach *= 1 - keep_p
        if reach <= 0:
            break
    return tuple(result)


@lru_cache(maxsize=None)
def seen(N: int, L: int, K: int, hand: int, mulligan: str, n_draws: int) -> tuple:
    """((sources of the colour seen, sources seen, probability), ...) after the kept hand and n_draws draws."""
    out: dict = {}
    for _, p_level, states in levels(N, L, K, hand, mulligan):
        for (hc, ho, lc, lo, ls, top), p_state in states.items():
            base_c, base_l, d = hc, hc + ho, n_draws
            if top is not None and d > 0:
                base_c += top == "c"
                base_l += 1
                d -= 1
            for x, y, _, p in draws3((lc, lo, ls), d):
                key = (base_c + x, base_l + x + y)
                out[key] = out.get(key, 0.0) + p_level * p_state * p
    return tuple((c, l, p) for (c, l), p in out.items())


def n_draws(turn: int, play: str, draws: int) -> int:
    return draws * (turn - 1 + (play == "second"))


def consistency(N: int, L: int, K: int, M: int, P: int, play: str, hand: int, draws: int, mulligan: str) -> float | None:
    """P(at least P of the colour by turn M | at least M sources by turn M); None when M sources cannot be drawn."""
    num = den = 0.0
    for c, l, p in seen(N, L, K, hand, mulligan, n_draws(M, play, draws)):
        if l >= M:
            den += p
            if c >= P:
                num += p
    return None if den == 0 else num / den


def required(M: int, base: float, step: float) -> float:
    return round(base + step * (M - 1), 10)


def needed(N: int, L: int, M: int, P: int, play: str, hand: int, draws: int, mulligan: str,
           base: float, step: float) -> tuple[int, float] | None:
    """The least K of L sources whose consistency reaches the requirement, and that consistency."""
    want = required(M, base, step)
    for K in range(P, L + 1):
        q = consistency(N, L, K, M, P, play, hand, draws, mulligan)
        if q is None:
            return None
        if q >= want - 1e-12:
            return K, q
    return None


def land_drop(N: int, L: int, turn: int, play: str, hand: int, draws: int, mulligan: str, at_least: int | None = None) -> float:
    """P(at least `at_least` sources, by default `turn`, drawn by `turn`), colour aside."""
    need = turn if at_least is None else at_least
    return sum(p for _, l, p in seen(N, L, L, hand, mulligan, n_draws(turn, play, draws)) if l >= need)


def expected_hand(N: int, L: int, hand: int, mulligan: str) -> float:
    return sum(size * p for size, p, _ in levels(N, L, L, hand, mulligan))


def regression(N: int, mean_cost: float, cheap: int) -> float:
    """Karsten 2022 (mana.md R3), scaled from 60 cards to N as R3 scales it to 80."""
    return N / BASIS * (INTERCEPT + PER_MEAN_COST * mean_cost) + PER_CHEAP * cheap


def lands_for(N: int, ref_mean_cost: float) -> int:
    return half_up(regression(N, ref_mean_cost, 0))


# --- the tables ------------------------------------------------------------------------------------------------------


def parse_shape(shape: str) -> dict:
    m = re.fullmatch(r"(\d*)(C*)", shape)
    if not m or not m.group(2):
        raise ValueError(f"cost shape {shape!r}: write generic mana then one C a pip, as 2CC")
    return {"generic": int(m.group(1) or 0), "pips": len(m.group(2))}


def shape_of(cost: dict) -> str:
    return (str(cost["generic"]) if cost["generic"] else "") + "C" * cost["pips"]


def sources_rows(params: dict) -> list[dict]:
    rows = []
    for N in params["decks"]:
        L = lands_for(N, params["refMeanCost"])
        for cost in params["costs"]:
            M = cost["generic"] + cost["pips"]
            for play in params["play"]:
                got = needed(N, L, M, cost["pips"], play, params["hand"], params["draws"], params["mulligan"],
                             params["consistency"], params["consistencyStep"])
                rows.append({"deck": N, "cost": cost, "turn": M, "play": play,
                             "sources": None if got is None else got[0],
                             "p": None if got is None else round(got[1], 6), "lands": L})
    return rows


def count_rows(params: dict) -> list[dict]:
    rows = []
    for N in params["decks"]:
        for m in params["meanCosts"]:
            for cheap in params["cheapDraws"]:
                exact = regression(N, m, cheap)
                L = half_up(exact)
                drops = {play: {str(t): round(land_drop(N, L, t, play, params["hand"], params["draws"],
                                                        params["mulligan"]), 6) for t in (2, 3, 4, 5)}
                         for play in params["play"]}
                rows.append({"deck": N, "meanCost": m, "cheapDraws": cheap, "sources": L,
                             "how": "Karsten 2022 regression scaled by N/60 (mana.md R3), rounded half up",
                             "exact": round(exact, 4), "landDrops": drops})
    return rows


def check_value(f: dict) -> float | None:
    kind = f["kind"]
    if kind == "sources":
        M = f["cost"]["generic"] + f["cost"]["pips"]
        got = needed(f["deck"], f["lands"], M, f["cost"]["pips"], f["play"], 7, 1, f["mulligan"], 0.90, 0.01)
        return None if got is None else got[0]
    if kind == "landdrop":
        return land_drop(f["deck"], f["lands"], f["turn"], f["play"], 7, 1, f["mulligan"])
    if kind == "hand":
        return expected_hand(f["deck"], f["lands"], 7, f["mulligan"])
    if kind == "flood":
        return land_drop(f["deck"], f["lands"], f["turn"], f["play"], 7, 1, f["mulligan"], f["atLeast"])
    if kind == "lands":
        return regression(f["deck"], f["meanCost"], f["cheapDraws"])
    raise ValueError(f"unknown kind {kind!r} in {f['id']}")


def agrees(f: dict, ours: float | None) -> bool:
    if ours is None:
        return False
    if f["kind"] == "lands":
        return f["low"] <= half_up(ours) <= f["high"]
    return abs(ours - f["value"]) <= f["tolerance"] + 1e-9


def describe(f: dict) -> str:
    kind = f["kind"]
    if kind == "sources":
        return f"{f['id']}: sources for {shape_of(f['cost'])} on curve, {f['deck']} cards, {f['lands']} sources"
    if kind == "landdrop":
        return f"{f['id']}: P({f['turn']} sources by turn {f['turn']}, {f['play']}), {f['deck']} cards, {f['lands']} sources"
    if kind == "hand":
        return f"{f['id']}: expected kept hand, {f['deck']} cards, {f['lands']} sources"
    if kind == "flood":
        return f"{f['id']}: P({f['atLeast']} sources by turn {f['turn']}, {f['play']}), {f['deck']} cards, {f['lands']} sources"
    return f"{f['id']}: sources for a mean cost of {f['meanCost']}, {f['deck']} cards"


def checks(published: dict) -> list[dict]:
    out = []
    for f in published["figures"]:
        ours = check_value(f)
        row = {"figure": describe(f), "cite": f["cite"], "deck": f["deck"],
               "ours": None if ours is None else round(ours, 6), "theirs": f["value"], "agrees": agrees(f, ours),
               "kind": f["kind"], "mulligan": f.get("mulligan", "")}
        if f.get("reproduced") is False:
            row["reproduced"] = False
            row["why"] = f["why"]
        out.append(row)
    return out


def build(params: dict, written: str) -> dict:
    for key in ("hand", "draws"):
        if params[key] < 1:
            raise ValueError(f"{key} must be at least 1")
    if params["mulligan"] not in MULLIGANS:
        raise ValueError(f"mulligan must be one of {', '.join(MULLIGANS)}")
    biggest = max(c["generic"] + c["pips"] for c in params["costs"])
    for N in params["decks"]:
        if params["hand"] + n_draws(biggest, "second", params["draws"]) > N:
            raise ValueError(f"a deck of {N} cannot deal the hand and the draws to turn {biggest}")
    return {"written": written, "method": METHOD, "params": params, "sources": sources_rows(params),
            "counts": count_rows(params), "checks": checks(json.loads(PUBLISHED.read_text(encoding="utf-8")))}


# --- the command line ------------------------------------------------------------------------------------------------


def ints(text: str) -> list[int]:
    out = []
    for part in text.split(","):
        if "-" in part:
            lo, hi = part.split("-")
            out += list(range(int(lo), int(hi) + 1))
        else:
            out.append(int(part))
    return out


def params_from(a: argparse.Namespace) -> dict:
    return {
        "decks": ints(a.decks) if a.decks else DEFAULTS["decks"],
        "hand": a.hand,
        "draws": a.draws,
        "play": a.play.split(",") if a.play else DEFAULTS["play"],
        "mulligan": a.mulligan,
        "consistency": a.consistency,
        "consistencyStep": a.step,
        "costs": [parse_shape(s) for s in (a.costs.split(",") if a.costs else DEFAULTS["costs"])],
        "meanCosts": [float(x) for x in a.mean_costs.split(",")] if a.mean_costs else DEFAULTS["meanCosts"],
        "cheapDraws": ints(a.cheap_draws) if a.cheap_draws else DEFAULTS["cheapDraws"],
        "refMeanCost": a.ref_mean_cost,
    }


def dump(tables: dict) -> str:
    """One key a line, and one row a line in each table, so a diff names the row that moved."""
    lines = ["{"]
    keys = list(tables)
    for i, key in enumerate(keys):
        value, comma = tables[key], "," if i < len(keys) - 1 else ""
        if isinstance(value, list):
            rows = [json.dumps(r, separators=(", ", ": ")) for r in value]
            lines.append(f" {json.dumps(key)}: [")
            lines += [f"  {r}," for r in rows[:-1]] + ([f"  {rows[-1]}"] if rows else [])
            lines.append(f" ]{comma}")
        else:
            lines.append(f" {json.dumps(key)}: {json.dumps(value, separators=(', ', ': '))}{comma}")
    return "\n".join(lines + ["}"]) + "\n"


def cmd_build(a) -> int:
    Path(a.out).write_text(dump(build(params_from(a), a.written)), encoding="utf-8")
    return 0


def cmd_again(a) -> int:
    old = json.loads(Path(a.file).read_text(encoding="utf-8"))
    new = json.loads(dump(build(old["params"], old["written"])))
    if new == old:
        print(f"again: {a.file} rebuilds the same")
        return 0
    for key in ("method", "params", "sources", "counts", "checks"):
        if new.get(key) != old.get(key):
            rows_old, rows_new = old.get(key), new.get(key)
            if isinstance(rows_old, list) and isinstance(rows_new, list) and len(rows_old) == len(rows_new):
                for i, (x, y) in enumerate(zip(rows_old, rows_new)):
                    if x != y:
                        print(f"again: {key}[{i}] differs: file {json.dumps(x)[:200]} rebuilt {json.dumps(y)[:200]}")
                        break
            else:
                print(f"again: {key} differs")
    return 1


def na(v):
    return "n/a" if v is None else v


def md_table(head: list[str], rows: list[list]) -> str:
    out = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    out += ["| " + " | ".join("" if v is None else str(v) for v in r) + " |" for r in rows]
    return "\n".join(out)


def cmd_md(a) -> int:
    t = json.loads(Path(a.file).read_text(encoding="utf-8"))
    p = t["params"]
    small = [d for d in p["decks"] if d <= 40]
    by = {(r["deck"], shape_of(r["cost"]), r["play"]): r for r in t["sources"]}
    blocks = [small[:13], small[13:]] if len(small) > 13 else [small]
    for play in p["play"]:
        word = "on the play" if play == "first" else "on the draw"
        for block in blocks:
            if not block:
                continue
            print(f"D5s, {word}, decks of {block[0]} to {block[-1]} cards: sources of one colour a spell needs on curve "
                  f"(n/a: the deck holds fewer sources than the spell's mana value) [counted: exact hypergeometric sums by "
                  f"table.py, with the London mulligan and the aim as R1 models them, over each deck and cost in "
                  f"tables.json].\n")
            lands = ["sources in the deck", ""] + [by[(d, shape_of(p['costs'][0]), play)]["lands"] for d in block]
            rows = [lands] + [[shape_of(c), c["generic"] + c["pips"]] + [na(by[(d, shape_of(c), play)]["sources"]) for d in block]
                              for c in p["costs"]]
            print(md_table(["cost", "turn"] + [str(d) for d in block], rows))
            print()
    first = p["play"][0]
    word = "on the play" if first == "first" else "on the draw"
    cb = {(r["deck"], r["meanCost"], r["cheapDraws"]): r for r in t["counts"]}
    print("D5l: sources a deck needs by its mean cost, no cheap card draw (the exact regression value in brackets) "
          "[counted: R3's regression scaled by the deck's size over 60 and rounded half up by table.py, over the decks "
          "of tables.json].\n")
    rows = [[d] + [f"{cb[(d, m, 0)]['sources']} ({cb[(d, m, 0)]['exact']:.1f})" for m in p["meanCosts"]] for d in small]
    print(md_table(["deck"] + [f"mean {m:g}" for m in p["meanCosts"]], rows))
    print(f"\nEach cheap card draw or ramp spell takes {abs(PER_CHEAP)} of a source off, at every deck size "
          f"[read R3; inferred: from R3 keeping the term unscaled for 80 cards, carried to 15 to 40].\n")
    ref = p["refMeanCost"]
    print(f"D5l, land drops {word} at the count for a mean cost of {ref:g}: P(at least t sources by turn t) "
          f"[counted: exact sums by table.py with the London mulligan as R1 models it, over the decks of "
          f"tables.json].\n")
    rows = [[d, cb[(d, ref, 0)]["sources"]] + [f"{100 * cb[(d, ref, 0)]['landDrops'][first][str(k)]:.1f}%" for k in (2, 3, 4, 5)]
            for d in small] if (small and (small[0], ref, 0) in cb) else []
    print(md_table(["deck", "sources", "turn 2", "turn 3", "turn 4", "turn 5"], rows))
    print("\nChecks: the published figures table.py reproduces (published.json) [counted: table.py against "
          "published.json, each figure as R1, R2, R3, R4, R6 and R7 print it].\n")
    groups: dict = {}
    for c in t["checks"]:
        key = (c["cite"], c["kind"], c["mulligan"], c["deck"])
        g = groups.setdefault(key, [0, 0, 0, []])
        g[0] += 1
        if c.get("reproduced") is False:
            g[2] += 1
        elif c["agrees"]:
            g[1] += 1
        else:
            g[3].append(c["figure"].split(":")[0])
    rows = [[cite, kind, mull or "", deck, n, ok, skip, ", ".join(bad) or "none"]
            for (cite, kind, mull, deck), (n, ok, skip, bad) in groups.items()]
    print(md_table(["cite", "kind", "mulligan", "deck", "figures", "reproduced", "listed as not reproduced", "off"], rows))
    return 0


TOKEN = re.compile(r"(\d*)([a-z]*)(?:\*(\d+))?")


def parse_demand(text: str) -> list[tuple[int, str, int]]:
    """'1a*4 2aa 3' -> [(generic, pips as letters, copies)]: a letter a pip of that colour, a, b, c... no symbol."""
    out = []
    for tok in text.replace(",", " ").split():
        m = TOKEN.fullmatch(tok)
        if not m or not (m.group(1) or m.group(2)):
            raise ValueError(f"spell {tok!r}: write generic mana, then a letter a pip, then *copies: 2aa*3")
        out.append((int(m.group(1) or 0), m.group(2), int(m.group(3) or 1)))
    return out


def split_by(total: int, weights: dict[str, float]) -> dict[str, int]:
    """Largest remainder: whole numbers in proportion to the weights, summing to total."""
    w = sum(weights.values()) or 1
    raw = {k: total * v / w for k, v in weights.items()}
    out = {k: math.floor(x) for k, x in raw.items()}
    for k in sorted(raw, key=lambda k: raw[k] - out[k], reverse=True)[: total - sum(out.values())]:
        out[k] += 1
    return out


def cmd_answer(a) -> int:
    t = json.loads(Path(a.file).read_text(encoding="utf-8"))
    p = t["params"]
    spells = parse_demand(a.demand)
    n = sum(k for _, _, k in spells)
    mean = sum((g + len(pips)) * k for g, pips, k in spells) / n
    slope = (INTERCEPT + PER_MEAN_COST * mean) / BASIS
    if a.deck:
        N = a.deck
        S = half_up(regression(N, mean, a.cheap_draws))
    else:
        S = half_up((n * slope + PER_CHEAP * a.cheap_draws) / (1 - slope))
        N = n + S
    colours = sorted({ch for _, pips, _ in spells for ch in pips})
    hardest: dict[str, tuple[int, int, int, bool]] = {}   # colour -> (sources needed, M, pips, gold)
    for g, pips, _ in spells:
        M = g + len(pips)
        gold = len(set(pips)) > 1
        for ch in set(pips):
            got = needed(N, S, M, pips.count(ch), a.play, p["hand"], p["draws"], p["mulligan"],
                         p["consistency"], p["consistencyStep"])
            k = (S if got is None else got[0]) + gold      # a gold spell asks one more of each colour (mana.md R1)
            if ch not in hardest or k > hardest[ch][0]:
                hardest[ch] = (min(k, S), M, pips.count(ch), gold)
    need = {ch: hardest[ch][0] for ch in colours}
    pips_by = {ch: sum(pips.count(ch) * k for _, pips, k in spells) for ch in colours}
    if not colours:
        split = {}
    elif sum(need.values()) <= S:
        split = dict(need)
        for ch, extra in split_by(S - sum(need.values()), pips_by).items():
            split[ch] += extra
    else:
        split = split_by(S, need)
    words = ["of one colour", "of another", "of a third", "of a fourth", "of a fifth"]
    order = sorted(colours, key=lambda ch: -split[ch])
    if len(order) <= 1:
        line = f"{S} sources{', all of one colour' if order else ''}, for a curve of {mean:.1f}"
    else:
        line = f"{S} sources: " + ", ".join(f"{split[ch]} {words[i]}" for i, ch in enumerate(order)) + f", for a curve of {mean:.1f}"
    print(line)
    print(f"  deck: {N} cards = {n} spells + {S} sources; mean cost {mean:.2f}; cheap draws {a.cheap_draws}; "
          f"{'on the play' if a.play == 'first' else 'on the draw'}; mulligan {p['mulligan']}")
    if a.deck and n + S != N:
        print(f"  note: {n} spells and {S} sources make {n + S} cards, not {N}")
    for ch in order:
        K, M, P, gold = hardest[ch]
        q = consistency(N, S, max(0, split[ch] - gold), M, P, a.play, p["hand"], p["draws"], p["mulligan"])
        want = required(M, p["consistency"], p["consistencyStep"])
        print(f"  colour {ch}: {split[ch]} sources (its hardest spell, {M - P}{ch * P}{' gold' if gold else ''}, "
              f"asks {K}); that spell on curve {100 * (q or 0):.1f}% of the games with {M} sources by turn {M} "
              f"(aim {100 * want:.0f}%)")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build")
    b.add_argument("--out", required=True)
    b.add_argument("--written", default="2026-12-19")
    b.add_argument("--decks")
    b.add_argument("--hand", type=int, default=DEFAULTS["hand"])
    b.add_argument("--draws", type=int, default=DEFAULTS["draws"])
    b.add_argument("--play")
    b.add_argument("--mulligan", default=DEFAULTS["mulligan"])
    b.add_argument("--consistency", type=float, default=DEFAULTS["consistency"])
    b.add_argument("--step", type=float, default=DEFAULTS["consistencyStep"])
    b.add_argument("--costs")
    b.add_argument("--mean-costs")
    b.add_argument("--cheap-draws")
    b.add_argument("--ref-mean-cost", type=float, default=DEFAULTS["refMeanCost"])
    for name in ("again", "md"):
        s = sub.add_parser(name)
        s.add_argument("file")
    s = sub.add_parser("answer")
    s.add_argument("file")
    s.add_argument("--demand", required=True)
    s.add_argument("--deck", type=int)
    s.add_argument("--cheap-draws", type=int, default=0)
    s.add_argument("--play", default="first", choices=("first", "second"))
    a = ap.parse_args(argv)
    return {"build": cmd_build, "again": cmd_again, "md": cmd_md, "answer": cmd_answer}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
