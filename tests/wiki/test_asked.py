"""What people ask a wiki in their first hour, in the words of somebody who does not know the game's, against what stands on top.

`asked/<game>.json`: by the question or the name of the right answer, all the ways it was asked. A question that stands under two answers
is right with either. They were written before anybody looked what the wiki knows, by two who had only the game before them. The search is
the page's own (`frontend/ask-wiki.mjs`).

A question somebody asks and finds nothing good for goes in here first, and then its answer into the game's wiki: a rule into the manual of
`src/wiki/<game>.py`, advice into `hints/<game>.json`, a name for a sign or a zone into `looks/<game>.json`.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

from src.server.routes.wiki import entries_text
from src.wiki.entries import LOOKS, meaning

FRONT = Path(__file__).resolve().parents[2] / "frontend"
ASKED = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((Path(__file__).parent / "asked").glob("*.json"))}
KINDS = (("c", "cards"), ("d", "decks"), ("t", "words"), ("u", "pages"))


def names(wiki: dict) -> dict[str, str]:
    """What stands over an answer: the question itself, or the name of the entry."""
    return {a["id"]: a["q"] for a in wiki["asks"]} | {f"{k}:{x['id']}": x["name"] for k, part in KINDS for x in wiki[part]}


def rightly(game: str) -> dict[str, set[str]]:
    out: dict[str, set[str]] = {}
    for answer, asks in ASKED[game].items():
        for q in asks:
            out.setdefault(q, set()).add(answer)
    return out


@pytest.fixture(scope="module")
def found() -> dict[str, list[list[str]]]:
    if not shutil.which("node") or not (FRONT / "node_modules/esbuild").exists():
        pytest.skip("the client is not installed here")
    sent = "".join(f'{{"entries":{entries_text(g)},"asks":{json.dumps([*rightly(g)])}}}\n' for g in ASKED)
    run = subprocess.run(["node", FRONT / "ask-wiki.mjs"], input=sent, capture_output=True, text=True, timeout=120)
    assert run.returncode == 0, run.stderr[-2000:]
    return dict(zip(ASKED, map(json.loads, run.stdout.splitlines())))


@pytest.mark.parametrize("game", ASKED)
def test_nine_of_ten_questions_find_their_answer_on_top(game, found):
    called, right = names(json.loads(entries_text(game))), rightly(game)
    assert not set(ASKED[game]) - set(called.values()), "no answer has this question or name any more"
    wrong = [f"{q}: {called[f[0]] if f else 'nothing'}, and not {' or '.join(sorted(right[q]))}" for q, f in zip(right, found[game]) if not f or called[f[0]] not in right[q]]
    assert len(wrong) <= len(right) // 10, "\n".join(wrong)


@pytest.mark.parametrize("game", LOOKS)
def test_what_things_look_like_belongs_to_something_the_wiki_has(game):
    wiki, looks = json.loads(entries_text(game)), LOOKS[game]
    told = {x for part in ("asks", "cards", "decks", "words", "pages") for a in wiki[part] for x in (a.get("q", ""), *a.get("asks", []))}
    assert [key for key, (says, look, *_) in looks["signs"].items() if (meaning(look) if says else look) not in told] == [], "no such sign"
    any_number = lambda sign: re.sub(r"\d+", "3", sign)
    drawn = {any_number(key) for key in looks["signs"]}
    assert [s["sign"] for s in wiki["signs"] if not {any_number(s["sign"]), any_number(f"{s['sign']} {s['under']}")} & drawn] == [], "a sign of the table that nobody can ask for"
    assert [address for address, names in looks["called"].items() if not {*names} <= told] == [], "no such entry"
