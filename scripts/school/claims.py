"""Is what the learners came to believe true? Each belief as a question to the bank of turns.

    python scripts/school/claims.py RUN [--only WORD] [--cores 6]        (after ``bank.py RUN`` and ``bank.py RUN --start``)

A claim (``claims_<game>.py``) says in which turns it speaks at all, and of a way to play such a turn whether that follows it. In every turn
of the bank where both can be done, the best way that follows it is played on against the best that does not, in the same fresh deals. What the claim is
worth is the mean over those turns, in wins of 100: above nothing it is true, below it is false. Counted by the deck across the table as well, and early
against late, for much of what one learns holds only there.

``--end`` asks the same of whole matches, played to the end by Regular on both sides, in fewer deals. The quick measure looks four turns ahead, and a belief such as "burn it early, it comes back cheap"
pays later than that. Only what both rulers say is called true or false (``both``).
"""
from __future__ import annotations

import argparse
import importlib
import json
import zlib
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable, Iterable, Optional

import run as school
from measure import decisions, fares, spread, to_the_end

from src.table.game import table_game
from src.table.match import Match
from src.table.telling import ENDS

DEALS, TO_THE_END = 60, 24
FEWEST = 12  # turns below which nothing is said
LITTLE = 1.0  # wins of 100: less than this either way makes no difference anybody would feel
LATE = 5  # the learner's turn from which on it is late

BLOW_ENDS, WON = {"kindling"}, 0.99  # games in which an attack ends the turn; and what a line that wins at once comes to

Moves = list[dict[str, Any]]


@dataclass
class Turn:
    """One turn of the bank, for a claim to look at."""

    board: dict[str, Any]
    foe: str

    @property
    def you(self) -> dict[str, Any]:
        return self.board["you"]

    @property
    def they(self) -> dict[str, Any]:
        return self.board["foe"]

    def card(self, id: Optional[str]) -> dict[str, Any]:
        return self.board["cards"].get(id, {}) if id else {}

    def names(self, ids: Iterable[str]) -> list[str]:
        return [self.card(i).get("name", "") for i in ids]


@dataclass
class Claim:
    """``says``: the belief in the learners' own words. ``follows``: True, False, or None for a way that has nothing to do with it."""

    id: str
    says: str
    when: Callable[[Turn], bool]
    follows: Callable[[Turn, Moves], Optional[bool]]
    start: bool = False  # it is about the opening hand
    beliefs: tuple[str, ...] = ()  # who believed it: "review-1:4"
    against: str = ""  # what the best way that does not follow it does, in a word


def runs_out(game: str, way: dict[str, Any]) -> bool:
    """Whether this way was planned to the end of the turn. One that stops where a card was turned up is finished by whoever plays the match on, and looks worse than it is beside one that was not: in Kindling
    "feed every turn" was worth 12 so, and in 75 of the 90 turns that seemed to break it the learner had fed after the card was drawn (29 December 2026)."""
    last = way["moves"][-1]["kind"] if way["moves"] else ""
    return last in ENDS or last == "attack" and (game in BLOW_ENDS or way["first"] >= WON)  # elsewhere a line that stops at a blow was stopped by what it set off, or won


def plays_on(job: tuple[str, list[int], str]) -> None:
    """Fresh deals for these ways of one turn of the bank, kept beside it (``.fresh``; ``.end`` for those played to the end)."""
    path, wanted, ruler = Path(job[0]), job[1], job[2]
    turn = school.read(path)
    kept, fresh = school.read(path.parents[1] / Path(*Path(turn["path"]).parts[-2:])), path.with_suffix(ruler)
    many, fares_ = (TO_THE_END, to_the_end) if ruler == ".end" else (DEALS, fares)
    known = json.loads(fresh.read_text()) if fresh.exists() else {}
    setup, rules = school.setup_of(kept), table_game(kept["setup"]["game"])
    match = school.no_clock(Match("bank", setup))
    game = next(g for i, (g, _) in enumerate(decisions(match, kept["log"])) if i == turn["n"])
    for i in wanted:
        line, world = [], game.copied()
        for move in turn["ways"][i]["moves"]:  # the moves again as the rules hold them
            d = rules.port.decision(world)
            here = next((a for port in (rules.port, rules.hand) for a in port.legal(world, d) if a.id == move["id"]), None) if d else None
            if here is None:
                break
            line.append(here)
            (rules.port if any(a.id == here.id for a in rules.port.legal(world, d)) else rules.hand).apply(world, here)
        known[str(i)] = [round(fares_(rules, game, match.guest, tuple(line), dict(zip(match.seats, setup.decks)), turn["seed"] + 7_000_000 + n), 4) for n in range(many)]
    school.write(fresh, json.dumps(known))


def tested(folder: Path, claims: list[Claim], cores: int, ruler: str = ".fresh", part: str = "1/1", known_only: bool = False, name: str = "bank", cut: bool = False) -> list[dict[str, Any]]:
    folder_game = school.open_run(folder.name)[1].game
    bank = {start: [(p, school.read(p)) for p in sorted((folder / ("bank-start" if start else name)).glob("*.json"))] for start in (False, True)}
    chosen: dict[str, list[tuple[Path, dict, int, int]]] = {}
    wanted: dict[Path, set[int]] = {}
    for c in claims:
        for path, turn in bank[c.start]:
            t = Turn(turn["board"], turn["foe"])
            if not c.when(t):
                continue
            by: dict[bool, int] = {}
            for i, way in enumerate(turn["ways"]):
                does = c.follows(t, way["moves"]) if cut or c.start or runs_out(folder_game, way) else None
                if does is not None and (does not in by or way["first"] > turn["ways"][by[does]]["first"]):
                    by[does] = i
            if len(by) == 2:
                chosen.setdefault(c.id, []).append((path, turn, by[True], by[False]))
                wanted.setdefault(path, set()).update(by.values())
    jobs = []
    for path, those in wanted.items():
        fresh = path.with_suffix(ruler)
        known = json.loads(fresh.read_text()) if fresh.exists() else {}
        if missing := [i for i in sorted(those) if str(i) not in known]:
            jobs.append((str(path), missing, ruler))
    if known_only:
        jobs = []
    mine, parts = map(int, part.split("/"))
    jobs = [j for j in jobs if zlib.crc32(Path(j[0]).name.encode()) % parts == mine - 1]
    with ProcessPoolExecutor(cores) as pool:
        list(pool.map(plays_on, jobs, chunksize=1))
    if parts > 1:  # the others have the rest
        return []
    out = []
    for c in claims:
        rows = []
        for path, turn, yes, no in chosen.get(c.id, []):
            known = json.loads(path.with_suffix(ruler).read_text()) if path.with_suffix(ruler).exists() else {}
            if known_only and not (str(yes) in known and str(no) in known):
                continue
            rows.append({"foe": turn["foe"], "late": school.turn_of(turn["board"])[0] >= LATE,
                         "worth": 100 * sum(a - b for a, b in zip(known[str(yes)], known[str(no)])) / len(known[str(yes)])})
        out.append({"id": c.id, "says": c.says, "beliefs": list(c.beliefs), **judged(rows)})
    return out


def judged(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """True, false, only sometimes, no difference, or not settled; and the numbers behind it."""
    def of(these: list[dict[str, Any]]) -> Optional[dict[str, Any]]:
        if len(these) < FEWEST:
            return None
        m, off = spread([r["worth"] for r in these])
        return {"worth": round(m, 1), "off": round(off, 1), "turns": len(these)}
    whole = of(rows)
    if whole is None:
        return {"verdict": "open", "all": None, "turns": len(rows), "parts": {}}
    parts = {f"against {foe}": of([r for r in rows if r["foe"] == foe]) for foe in sorted({r["foe"] for r in rows})}
    parts |= {"early": of([r for r in rows if not r["late"]]), "late": of([r for r in rows if r["late"]])}
    parts = {name: p for name, p in parts.items() if p}
    # The parts are looked at more strictly: four of them are asked, and one in twenty looks sure by luck alone.
    good = [n for n, p in parts.items() if p["worth"] - 1.3 * p["off"] > 0]
    bad = [n for n, p in parts.items() if p["worth"] + 1.3 * p["off"] < 0]
    lo, hi = whole["worth"] - whole["off"], whole["worth"] + whole["off"]
    verdict = "depends" if good and bad else "little" if -LITTLE < whole["worth"] < LITTLE and hi - lo < 4 * LITTLE else "true" if lo > 0 else "false" if hi < 0 else "open"
    return {"verdict": verdict, "all": whole, "parts": parts, "turns": len(rows)}


def both(quick: dict[str, Any], whole: dict[str, Any]) -> dict[str, Any]:
    """One verdict out of the two tests. True or false: both lean the same way by ``LITTLE`` or more, and taken together they are sure of it. ``little``: together they are sure that it is worth
    less than ``LITTLE`` and a half either way. ``depends``: against one deck it helps and against the other it hurts, or early and late, by both tests taken together."""
    def one(a: Optional[dict[str, Any]], b: Optional[dict[str, Any]]) -> Optional[tuple[float, float]]:
        got = [(x["worth"], max(x["off"], 0.3)) for x in (a, b) if x]
        if not got:
            return None
        weigh = [1 / off ** 2 for _, off in got]
        # The two share their turns, so what they are sure of together is no more than the surer of them alone.
        return sum(w * m for w, (m, _) in zip(weigh, got)) / sum(weigh), min(off for _, off in got)
    whole_of = one(quick["all"], whole["all"])
    if whole_of is None or not quick["all"] or not whole["all"]:
        return {"verdict": "open", "worth": None, "off": None}
    m, off = whole_of
    a, b = quick["all"], whole["all"]
    parts = {name: one(quick["parts"].get(name), whole["parts"].get(name)) for name in {**quick["parts"], **whole["parts"]}}
    sure = {name: x[0] > 0 for name, x in parts.items() if x and abs(x[0]) > 1.3 * x[1]}
    against = [v for n, v in sure.items() if n.startswith("against")]
    when = [v for n, v in sure.items() if n in ("early", "late")]
    agree = a["worth"] * b["worth"] > 0 and min(abs(a["worth"]), abs(b["worth"])) >= LITTLE
    if len(set(against)) == 2 or len(set(when)) == 2:
        verdict = "depends"
    elif abs(m) + off < 2.5 * LITTLE and abs(a["worth"]) < 2 * LITTLE and abs(b["worth"]) < 2 * LITTLE:
        verdict = "little"
    elif agree and abs(m) > off and abs(m) >= LITTLE:
        verdict = "true" if m > 0 else "false"
    else:
        verdict = "open"
    return {"verdict": verdict, "worth": round(m, 1), "off": round(off, 1)}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("--only", default="")
    p.add_argument("--cores", type=int, default=6)
    p.add_argument("--end", action="store_true", help="by whole matches")
    p.add_argument("--bank", default="bank", help="another bank of this run's; nothing is written into claims.json then")
    p.add_argument("--cut", action="store_true", help="also ways that stop where a card was turned up, as the first tests had them")
    p.add_argument("--known", action="store_true", help="plays nothing, and says what is known already")
    p.add_argument("--part", default="1/1", help="2/3: the second of three machines; what they find lies beside the turns, and the same command without it adds it up")
    a = p.parse_args()
    folder, run = school.open_run(a.run)
    claims = [c for c in importlib.import_module(f"claims_{run.game}").CLAIMS if a.only in c.id]
    rows = tested(folder, claims, a.cores, ".end" if a.end else ".fresh", a.part, a.known, a.bank, a.cut)
    if not a.only and rows and a.bank == "bank":
        school.write(folder / ("claims-end.json" if a.end else "claims.json"), json.dumps(rows, indent=1))
    for r in sorted(rows, key=lambda r: -(r["all"] or {"worth": -99})["worth"]):
        w = r["all"]
        print(f"{r['verdict']:8} {r['id']:22} " + (f"{w['worth']:+5.1f} +-{w['off']:.1f} over {w['turns']}; " + ", ".join(f"{n} {x['worth']:+.1f}±{x['off']:.1f}" for n, x in r["parts"].items()) if w else f"only {r['turns']} turns"))


if __name__ == "__main__":
    main()
