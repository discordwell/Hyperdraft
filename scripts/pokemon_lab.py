#!/usr/bin/env python3
"""Measure the Pokémon decks and bots by matches.

    python scripts/pokemon_lab.py pairs OUT [--bot hard] [--pairs all|Charizard|A:B,C:D] [--decks CHANGES.json]
    python scripts/pokemon_lab.py duel OUT --bot hard --other regular
    python scripts/pokemon_lab.py table FILE...            what the files say so far
    python scripts/pokemon_lab.py watch A B SEED [--bot hard] [--other hard]     one match, move by move

``pairs`` lets one bot play itself over the served decks, every deal from both seats. ``duel`` lets two bots play each
other, every deal twice with the seats of the bots changed. Matches are appended to OUT, one JSON a line. A bot is a
level with any of its ``Effort`` changed: ``hard:deals=30,ahead=2``; ``policy=FILE`` and ``value=FILE`` give it others. ``newcomer`` is
the stand-in for a new player (``pokemon_newcomer.py``): ``newcomer:tries=40,slips=0.1``.
CHANGES is {"Deck": {"Card": count}} on top of the served list; a new name with "from" copies a deck.
"""
from __future__ import annotations

import argparse
import contextlib
import dataclasses
import io
import itertools
import json
import math
import multiprocessing as mp
import random
import sys
import time
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.core.seeds import bot_rng, seed_for
    from src.ai.pokemon import registry
    from src.ai.pokemon.bot import EFFORTS, Bot
    from src.ai.pokemon.policy import Policy, kept
    from src.ai.pokemon.port import PORT, SEATS
    from src.ai.pokemon.think import Effort
    from src.ai.pokemon.value import Value
    from src.cards.pokemon.printed import decks as D

LAST_TURN = 120


def maker(spec: str) -> Any:
    level, _, rest = spec.partition(":")
    if level == "newcomer":
        from pokemon_newcomer import Newcomer
        kinds = {"tries": int, "slips": float, "sense": float, "reply": int}
        how = {k: kinds[k](v) for k, _, v in (part.partition("=") for part in rest.split(",") if part)}
        return lambda seed: lambda seat: Newcomer(seat, bot_rng(seed), **how)
    effort, policy, value = dataclasses.asdict(EFFORTS[level]), Policy(), Value()
    for part in filter(None, rest.split(",")):
        k, v = part.split("=")
        if k == "policy":
            policy = Policy(kept(Path(v)))
        elif k == "value":
            value = Value(Path(v))
        else:
            effort[k] = type(effort[k])(float(v))
    return lambda seed: lambda seat: Bot(seat, level, bot_rng(seed), Effort(**effort), policy, value)


def change(path: str | None) -> None:
    for deck, cards in (json.loads(Path(path).read_text()) if path else {}).items():
        base = dict(D.DECKS[cards.pop("from", deck)])
        base |= cards
        D.DECKS[deck] = {k: n for k, n in base.items() if n}
        assert sum(D.DECKS[deck].values()) == 60, (deck, sum(D.DECKS[deck].values()))


def chosen(pairs: str, mirrors: bool) -> list[tuple[str, str]]:
    every = list(itertools.combinations(D.DECKS, 2))
    if mirrors:
        every = [(a, b) for a in D.DECKS for b in D.DECKS]
    if pairs == "all":
        return every
    if ":" in pairs:
        return [tuple(p.split(":")) for p in pairs.split(",")]
    return [p for p in every if set(p) & set(pairs.split(","))]


def one(a: str, b: str, seed: int, bot_a: Any, bot_b: Any) -> dict[str, Any]:
    match = registry.build_match(seed, a, b, bot_a, bot_b)
    g, did, drawn = match.game, (Counter(), Counter()), (Counter(), Counter())
    spent, slow = [0.0, 0.0], 0.0
    idle = [0, 0]
    while (d := PORT.decision(g)) is not None and g.turn < LAST_TURN:
        i = SEATS.index(d.seat)
        t = time.process_time()
        act = match.bots[d.seat].decide(g, d, PORT)
        t = time.process_time() - t
        spent[i] += t
        slow = max(slow, t)
        move = act.id.split("|")
        if move[0] in ("play", "bench", "evolve"):
            did[i][g.cards[move[1]].name] += 1
        elif move[0] == "ability":
            did[i]["*" + g.face(g.mon(move[1])).name] += 1
        elif move[0] == "attack":
            did[i]["!" + g.attacks(g.seats[i].active)[int(move[1])].name] += 1
        elif move[0] in ("retreat", "stadium"):
            did[i][move[0]] += 1
        elif move[0] == "end" and not g.again:
            idle[i] += 1
        PORT.apply(g, act)
        for beat in g.beats:
            if beat["do"] in ("draw", "find", "prize") and "seat" in beat:
                drawn[beat["seat"]].update(g.cards[c].name for c in beat.get("private", beat.get("cards", ())))
    return {"a": a, "b": b, "seed": seed, "won": None if g.winner is None else int(g.winner), "first": g.first, "turns": g.turn,
            "cause": g.cause, "s": spent, "slow": slow, "left": [len(s.prizes) for s in g.seats], "idle": idle,
            "did": did, "drawn": drawn}


def work(ask: argparse.Namespace, k: int) -> None:
    change(ask.decks)
    pairs = chosen(ask.pairs, ask.what == "duel" and ask.mirrors)
    random.Random(5).shuffle(pairs)
    x, y = maker(ask.bot), maker(ask.other or ask.bot)
    until = time.time() + ask.seconds
    with open(ask.files[0], "a") as out:
        i = k + ask.start * 2
        while time.time() < until:
            a, b = pairs[(i // 2) % len(pairs)]
            seed = seed_for(17, "lab", i // 2)
            turned = i % 2
            i += ask.procs
            if ask.what == "pairs":
                m = one(*((b, a) if turned else (a, b)), seed, x(seed), x(seed + 1))
            else:
                m = one(a, b, seed, *((y(seed), x(seed + 1)) if turned else (x(seed), y(seed + 1))))
                m["x"] = turned
            out.write(json.dumps(m) + "\n")
            out.flush()


def share(p: float, n: int) -> str:
    return f"{100 * p:.0f} of {n} (+-{196 * math.sqrt(max(p * (1 - p), .02) / max(n, 1)):.0f})"


def table(files: list[str], cards: bool) -> None:
    M = [json.loads(line) for f in files for line in open(f)]
    if not M:
        print("nothing yet")
        return
    n = len(M)
    if "x" in M[0]:
        got: dict[str, list[float]] = defaultdict(list)
        for m in M:
            got[(m["a"], m["b"])[m["x"]]].append(.5 if m["won"] is None else float(m["won"] == m["x"]))
        every = [v for g in got.values() for v in g]
        sx, sy = (sum(m["s"][m["x"] ^ k] for m in M) / n for k in (0, 1))
        print(f"the first bot wins {share(sum(every) / n, n)}; seconds a match {sx:.1f} and {sy:.1f}; "
              + ", ".join(f"{d} {100 * sum(v) / len(v):.0f}" for d, v in sorted(got.items())))
        return
    w: dict[Any, list[float]] = defaultdict(list)
    for m in M:
        for i, (p, q) in enumerate(((m["a"], m["b"]), (m["b"], m["a"]))):
            s = .5 if m["won"] is None else float(m["won"] == i)
            w[p, q].append(s)
            if p != q:
                w[p].append(s)
                w[p, "first" if m["first"] == i else "second"].append(s)
    begins = sum(m["won"] == m["first"] for m in M) / n
    print(f"{n} matches; turns {sum(m['turns'] for m in M) / n:.1f}; {sum(sum(m['s']) for m in M) / n:.1f} s a match, slowest move "
          f"{max(m['slow'] for m in M):.1f} s; who begins wins {100 * begins:.0f}; {dict(Counter(m['cause'] for m in M))}")
    names = sorted({d for m in M for d in (m["a"], m["b"])})
    print(" " * 12 + "".join(f"{x[:9]:>10}" for x in names) + "       all  first second")
    for p in names:
        cells = "".join(f"{100 * sum(v) / len(v):.0f}/{len(v)}".rjust(10) if p != q and (v := w.get((p, q))) else f"{'.':>10}" for q in names)
        rest = "".join(f"{100 * sum(v) / len(v):7.0f}" if (v := w.get(k)) else "      ." for k in (p, (p, "first"), (p, "second")))
        print(f"{p[:11]:12}{cells}   {rest}")
    if cards:
        for p in names:
            did, drawn, k = Counter(), Counter(), 0
            for m in M:
                for i, q in enumerate((m["a"], m["b"])):
                    if q == p:
                        k += 1
                        did.update(m["did"][i])
                        drawn.update(m["drawn"][i])
            deck = D.DECKS.get(p, {})
            print(f"\n{p}, a match: " + ", ".join(f"{c} {did[c] / k:.2f}" + (f"/{drawn[c] / k:.2f}" if drawn[c] else "")
                                                  for c in [*deck, *sorted(x for x in did if x not in deck)] if not c.endswith(" Energy")))


def watch(a: str, b: str, seed: int, ask: argparse.Namespace) -> None:
    match = registry.build_match(seed, a, b, maker(ask.bot)(seed), maker(ask.other or ask.bot)(seed + 1))
    g, turn = match.game, -1

    def mon(m: Any) -> str:
        return (f"{g.face(m).name}[{''.join(g.letters(m))}]{g.left(m)}/{g.max_hp(m)}{'+' + g.tool(m) if m.tool else ''}"
                + "".join("*" + s for s in m.status))

    def side(i: int) -> str:
        s = g.seats[i]
        return (f"P{len(s.prizes)} D{len(s.deck)} H{len(s.hand)} | {mon(s.active) if s.active else '-'} || {', '.join(map(mon, s.bench))}"
                + f" | {Counter(g.cards[c].name.split()[0] for c in s.discard if g.cards[c].kind == 'energy')}")
    while (d := PORT.decision(g)) is not None and g.turn < LAST_TURN:
        if g.turn != turn:
            turn, me = g.turn, g.mover
            print(f"\n== turn {turn} {SEATS[me]} {(a, b)[me]}  stadium {g.stadium_name() or '-'}\n   {side(me)}\n   vs {side(1 - me)}\n   hand: "
                  + ", ".join(sorted(g.cards[c].name for c in g.seats[me].hand)))
        act = match.bots[d.seat].decide(g, d, PORT)
        print(f"   {'' if d.seat == SEATS[g.mover] else '<< '}{act.label}")
        PORT.apply(g, act)
        for beat in g.beats:
            if beat["do"] in ("ko", "prize", "flip", "poison", "burn"):
                print("        ", {k: v for k, v in beat.items() if k != "private"})
            if beat["do"] in ("draw", "find") and "private" in beat:
                print("         got", [g.cards[c].name for c in beat["private"]])
    print(PORT.outcome(g))


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument("what", choices=("pairs", "duel", "table", "watch"))
    args.add_argument("files", nargs="*")
    args.add_argument("--bot", default="hard")
    args.add_argument("--other")
    args.add_argument("--pairs", default="all")
    args.add_argument("--mirrors", action="store_true")
    args.add_argument("--decks")
    args.add_argument("--seconds", type=float, default=60)
    args.add_argument("--procs", type=int, default=4)
    args.add_argument("--start", type=int, default=0, help="the first deal, to go on from another run")
    args.add_argument("--cards", action="store_true", help="table: what each deck played and drew, a match")
    ask = args.parse_args()
    if ask.what == "table":
        table(ask.files, ask.cards)
    elif ask.what == "watch":
        change(ask.decks)
        watch(ask.files[0], ask.files[1], int(ask.files[2]), ask)
    else:
        Path(ask.files[0]).parent.mkdir(parents=True, exist_ok=True)
        workers = [mp.Process(target=work, args=(ask, k)) for k in range(ask.procs)]
        for w in workers:
            w.start()
        for w in workers:
            w.join()
        table(ask.files[:1], ask.cards)


if __name__ == "__main__":
    main()
