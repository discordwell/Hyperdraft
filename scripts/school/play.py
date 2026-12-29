"""Lets learners play: N of each way, M matches each, one after the other, with what the way lets them keep.

    python scripts/school/play.py RUN --game hearthstone --deck Hunter --foes Priest,Rogue --ways none,notes,review --learners 4 --matches 20
    python scripts/school/play.py RUN --ways review --matches 40            (goes on with a run that is there: longer, or with more learners)
    python scripts/school/play.py RUN --as taught-by-review-2=taught --page FILE.md     (a page somebody else has written)
    python scripts/school/play.py RUN --as strong=review,claude-opus-5-6,low            (a way under another name, with a model of its own)

Every match is one headless ``claude`` with nothing of its owner's (no memory, no settings, no tool but the seat's): what it knows of the
game stands in the order it is given and on the table. The same command again goes on where it stood, also in the middle of a match.
"""
from __future__ import annotations

import argparse
import importlib
import json
import os
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

import run as school

from src.table.game import table_game
from src.table.match import Match

SITTINGS = 8  # so often it is sent back to a match it got up from
MINUTES = 60  # of one sitting
WHO = "You play card games at a table, by yourself and to win."
#: What of our own session's a learner must not take itself for a part of; the way to the models stays.
STAYS = ("CLAUDE_ROUTE", "CLAUDE_CODE_OAUTH_TOKEN", "CLAUDE_SECURESTORAGE", "CLAUDE_CODE_SUBSCRIPTION", "CLAUDE_CODE_DISABLE_ADVISOR", "CLAUDE_CODE_PROMPT_CACHE")

ORDER = """{sits} You play {deck}; across from you sits a strong player with {foe}.

# The rules

{rules}

# Your deck

{cards}
{page}
# At the table

`look` shows where the match stands, with every card's text and your moves. `try_moves` shows what a line of moves would do, without making it. `play` makes your moves, waits for the other side, and
comes back with your next turn. {begun}Play to win, and play the match to its end: nobody is there to answer a question."""

LATE = """You have just played a match of {name} with {deck} against {foe}. {page}
{after}"""


KITCHEN = """You are between two matches of a card game called {name}, alone at the kitchen table. You play {deck}, and you have played {k} match{es} of it, the last against {foe}.

# The rules

{rules}

# Your deck

{cards}

# Your page

It is all you will have when you sit down to your next match.

{page}

# At the kitchen table

Find out what your page wonders about, or whether what it says is so. `lay_out` lays the start of one of your turns out again, of any match you have played (your last one was match {k}, and `match_again` tells it
from its first turn); what you could not see then is dealt anew each time. Play on from there with `play` against the same player for a few turns; lay the same turn out again and play it another way, and compare where the two
lead. You can lay out six turns. The turns to look at are those where you were unsure, or where things went wrong; what you find in two tries is a hint and no proof. At the end call `change_page` once with what this changes
on your page. Nobody is there to answer a question."""


def the_rules(game: str) -> str:
    """What the page's own wiki tells a newcomer: the manual without the chapter on the signs of the board, and the words."""
    wiki = importlib.import_module(f"src.wiki.{game}").build()
    parts = ["\n".join([f"## {s.heading}", *s.paragraphs]) for s in wiki.manual if s.id != "signs"]
    return "\n\n".join([*parts, "\n".join(["## Words", *(f"- {g.term}: {g.sentence}" for g in wiki.glossary)])])


def the_cards(game: str, deck: str) -> str:
    """The deck's list, as the wiki shows it."""
    wiki, name = importlib.import_module(f"src.wiki.{game}").build(), named(game, deck)
    listed, by = next(d for d in wiki.decks if d.name == name), {c.key: c for c in wiki.cards}
    said = [listed.line, ""]
    for e in listed.cards:
        c = by[e.key]
        about = [x for x in (f"costs {c.face.cost}" if c.face.cost else "", c.face.type_line, *(f"{s.label} {s.value}" for s in c.face.stats)) if x]
        said.append(f"- {e.count} {c.face.name} ({', '.join(about)}): {c.rules_text}")
    return "\n".join(said)


def named(game: str, deck: str) -> str:
    return next(d.name for d in table_game(game).decks() if d.id == deck)


def the_page(way: str, folder: Path, k: int) -> str:
    before = folder / f"{k - 1}.page.md" if school.KEEPS[way] else folder / "0.page.md"
    if way == "taught":
        return f"\n# A page about this game\n\nSomebody who has played it many times wrote this for whoever sits down to it.\n\n{before.read_text().strip()}\n"
    if not school.KEEPS[way]:
        return ""
    if k == 1:
        return "\n# Your page\n\nYou will play many matches of this game. After each you write one page, and that page is all you will have when you sit down to the next. It is still empty.\n"
    return f"\n# Your page\n\nYou wrote this after your last match. It is all you have of the {k - 1} you have played.\n\n{before.read_text().strip()}\n"


def the_order(run: school.Run, way: str, folder: Path, k: int) -> str:
    kept = school.read(folder / f"{k}.json")
    setup, name = school.setup_of(kept), table_game(run.game).name
    deck, foe = (named(run.game, setup.decks[i]) for i in (setup.guest, 1 - setup.guest))
    if kept["over"]:
        page = the_page(way, folder, k).strip()
        return LATE.format(name=name, deck=deck, foe=foe, page=f"\n\n{page}\n" if k > 1 else "",
                           after=f"`match_again` tells the whole match from its first turn. Read it, then {'write your page anew with `write_page`' if way == 'notes' else 'bring your list of beliefs up to date with `go_over`'}: it is all you will have of it when you sit down to your next match.")
    sits = f"You sit down to a card game called {name}. " + ("You have never played it." if k == 1 or not school.KEEPS[way] else f"It is your match number {k}.")
    return ORDER.format(sits=sits, deck=deck, foe=foe, rules=the_rules(run.game), cards=the_cards(run.game, setup.decks[setup.guest]), page=the_page(way, folder, k),
                        begun="You were called away in the middle of the match: it has waited for you. " if (folder / f"{k}.sat.json").exists() else "")


def sit(run: school.Run, called: str, folder: Path, k: int, sitting: int) -> dict[str, Any]:
    """One headless model at the table until it gets up."""
    way, model, effort = run.way(called)
    late = ["late"] if school.read(folder / f"{k}.json")["over"] else []
    return seated(the_order(run, way, folder, k), [str(folder), str(k), way, *late], model, effort, folder / f"{k}.said{sitting}.jsonl")


def practise(run: school.Run, called: str, folder: Path, k: int, sitting: int) -> dict[str, Any]:
    """An hour at the kitchen table after match ``k`` (``kitchen.py``)."""
    _, model, effort = run.way(called)
    setup = school.setup_of(school.read(folder / f"{k}.json"))
    deck, foe = (named(run.game, setup.decks[i]) for i in (setup.guest, 1 - setup.guest))
    order = KITCHEN.format(name=table_game(run.game).name, deck=deck, foe=foe, k=k, es="es" * (k > 1), rules=the_rules(run.game), cards=the_cards(run.game, setup.decks[setup.guest]),
                           page=(folder / f"{k}.page.md").read_text().strip() or "It is empty.")
    return seated(order, [str(folder), str(k)], model, effort, folder / f"{k}.practice{sitting}.jsonl", "kitchen.py")


def seated(order: str, seat: list[str], model: str, effort: str, said: Path, where: str = "seat.py") -> dict[str, Any]:
    """A model given ``order`` in a seat (``where``, and what that is told), and what it spent. Everything it reads and does goes to ``said``."""
    table = {"command": sys.executable, "args": [str(Path(__file__).with_name(where)), *seat], "env": {"PYTHONDONTWRITEBYTECODE": "1", "SCHOOL": str(school.HOME), "SCHOOL_RULES": str(school.RULES)}}
    env = {name: v for name, v in os.environ.items() if not name.startswith(("CLAUDE", "AI_AGENT")) or name.startswith(STAYS) or "RETR" in name}
    env |= {"CLAUDE_CODE_DISABLE_AUTO_MEMORY": "1", "MCP_TIMEOUT": "120000", "MCP_TOOL_TIMEOUT": "300000"}
    began = time.time()
    with open(said, "w") as out, tempfile.TemporaryDirectory(prefix="table-") as empty:
        try:
            left = subprocess.run(["claude", "-p", "--model", model, "--effort", effort, "--system-prompt", WHO, "--setting-sources", "", "--strict-mcp-config",
                                   "--mcp-config", json.dumps({"mcpServers": {"table": table}}), "--tools", "", "--allowedTools", "mcp__table", "--verbose",
                                   "--output-format", "stream-json", "--no-session-persistence"],
                                  input=order, text=True, stdout=out, stderr=subprocess.STDOUT, cwd=empty, env=env, timeout=60 * MINUTES).returncode
        except subprocess.TimeoutExpired:
            left = -1
    return {"left": left, "minutes": round((time.time() - began) / 60, 2), **spent(said)}


def spent(said: Path) -> dict[str, Any]:
    calls: dict[str, int] = {}
    last: dict[str, Any] = {}
    for line in said.read_text().splitlines():
        try:
            one = json.loads(line)
        except ValueError:
            continue
        if one.get("type") == "result":
            last = one
        for part in (one.get("message") or {}).get("content") or [] if one.get("type") == "assistant" else []:
            if isinstance(part, dict) and part.get("type") == "tool_use":
                tool = part["name"].removeprefix("mcp__table__")
                calls[tool] = calls.get(tool, 0) + 1
    usage = last.get("usage") or {}
    return {"calls": calls, "wrote": usage.get("output_tokens"), "read": sum(usage.get(f"cache_{x}_input_tokens") or 0 for x in ("read", "creation")) + (usage.get("input_tokens") or 0),
            "broke": bool(last.get("is_error", True)), "last": str(last.get("result"))[:200]}


def learn(run: school.Run, called: str, n: int, matches: int, folder: Path) -> None:
    """Learner ``n``'s matches in order, from the first that is not finished."""
    way = run.way(called)[0]
    for k in range(1, matches + 1):
        path = folder / f"{k}.json"
        if not path.exists():
            match = school.no_clock(Match(f"{folder.name}-{k}", run.setup(n, k)))
            school.keep(path, match)
        sat = json.loads((folder / f"{k}.sat.json").read_text()) if (folder / f"{k}.sat.json").exists() else []
        played = lambda: school.read(path)["over"] and (not school.KEEPS[way] or (folder / f"{k}.page.md").exists())
        done = lambda: played() and (way != "practice" or (folder / f"{k}.practised.json").exists())
        broke = 0
        while not done():
            if sum(not s["broke"] for s in sat) >= SITTINGS:
                say(f"{folder.name}: match {k} is not finished after {SITTINGS} sittings; it stops here")
                return
            sat.append((practise if played() else sit)(run, called, folder, k, len(sat) + 1))
            school.write(folder / f"{k}.sat.json", json.dumps(sat))
            broke = broke + 1 if sat[-1]["broke"] else 0
            if broke:  # the way to the models, most likely: it has tried for long itself
                say(f"{folder.name}: match {k}, sitting {len(sat)} broke: {sat[-1]['last']}")
                time.sleep(min(600, 30 * broke))
        if sat and "told" not in sat[-1]:
            over, minutes = school.read(path)["over"], sum(s["minutes"] for s in sat)
            say(f"{folder.name}: match {k} {'won' if over['won'] else 'lost'} in {minutes:.0f} min, {len(sat)} sitting{'s' * (len(sat) > 1)}, {sat[-1]['calls']}, wrote {sum(s['wrote'] or 0 for s in sat)}")
            sat[-1]["told"] = True
            school.write(folder / f"{k}.sat.json", json.dumps(sat))


def say(what: str) -> None:
    print(time.strftime("%H:%M:%S ", time.gmtime()) + what, flush=True)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run", help="its name: a folder under HANDS/school")
    p.add_argument("--game")
    p.add_argument("--deck")
    p.add_argument("--foes", help="decks across the table, with commas between them")
    p.add_argument("--level", default="hard")
    p.add_argument("--model", default="claude-sonnet-5-6")
    p.add_argument("--effort", default="low")
    p.add_argument("--seed", type=int, default=1)
    p.add_argument("--ways", default="", help=f"of {', '.join(school.KEEPS)}, or names given with --as")
    p.add_argument("--as", dest="names", action="append", default=[], metavar="NAME=WAY[,MODEL,EFFORT]")
    p.add_argument("--page", type=Path, help="what a taught learner is given")
    p.add_argument("--learners", type=int, default=4)
    p.add_argument("--first", type=int, default=1, help="the number of the first of them: two commands at once must not have the same learner")
    p.add_argument("--matches", type=int, default=20)
    p.add_argument("--side", type=int, default=16, help="learners at the table at once; each takes about 450 MB")
    a = p.parse_args()
    if (school.HOME / a.run / "run.json").exists() and not a.game:
        run = school.open_run(a.run)[1]
    else:
        run = school.Run(a.game, a.deck, a.foes.split(","), a.level, a.model, a.effort, a.seed)
    for name, _, as_ in (n.partition("=") for n in a.names):
        run.models[name] = [*as_.split(","), run.model, run.effort][:1] + (as_.split(",")[1:] or [run.model, run.effort])
    folder, ways = school.make_run(a.run, run), [*filter(None, a.ways.split(",")), *(n.partition("=")[0] for n in a.names)]
    jobs = []
    for n in range(a.first, a.first + a.learners):  # one of each way first, so that a run cut short still has all of them
        for called in ways:
            own = folder / f"{called}-{n}"
            own.mkdir(exist_ok=True)
            if run.way(called)[0] == "taught" and not (own / "0.page.md").exists():
                school.write(own / "0.page.md", a.page.read_text())
            jobs.append((called, n, own))
    with ThreadPoolExecutor(a.side) as pool:
        for done in [pool.submit(learn, run, called, n, a.matches, own) for called, n, own in jobs]:
            done.result()


if __name__ == "__main__":
    main()
