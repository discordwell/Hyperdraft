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
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest

from src.server.routes.wiki import entries_text
from src.wiki.entries import LOOKS, QUESTIONS, meaning

FRONT = Path(__file__).resolve().parents[2] / "frontend"
ASKED = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((Path(__file__).parent / "asked").glob("*.json"))}
EVERYWHERE = {  # one player sat down to six games in a row, and "how do i block" had a rare case on top in each (2026-12-24)
    "win": ("how do i win", "how to win", "whats the goal"),
    "turn": ("how does a turn go", "what can i do in my turn", "what do i do in my turn"),
    "attack": ("how do i attack", "how to attack"),
    "block": ("how do i block", "how to block", "how do i defend"),
    "cannot": ("why cant i attack", "why cant it attack"),
    "pay": ("why cant i play this card", "what can i pay for", "it wont let me play my card"),
}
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


def searched(entries: str, asks: list[str]) -> list[list[str]]:
    """What the page's own search finds for each question, the best first."""
    run = subprocess.run(["node", FRONT / "ask-wiki.mjs"], input=f'{{"entries":{entries},"asks":{json.dumps(asks)}}}\n',
                         capture_output=True, text=True, timeout=120)
    assert run.returncode == 0, run.stderr[-2000:]
    return json.loads(run.stdout)


@pytest.fixture(scope="module")
def found() -> dict[str, dict[str, list[str]]]:
    """By the game and the question what is found, the best first."""
    if not shutil.which("node") or not (FRONT / "node_modules/esbuild").exists():
        pytest.skip("the client is not installed here")
    asks = {g: [*rightly(g), *(q for ways in EVERYWHERE.values() for q in ways)] for g in QUESTIONS["games"]}
    with ThreadPoolExecutor(6) as games:  # a node for every game: they need a minute one after the other
        return dict(zip(asks, games.map(lambda g: dict(zip(asks[g], searched(entries_text(g), asks[g]))), asks)))


@pytest.mark.parametrize("game", ASKED)
def test_nine_of_ten_questions_find_their_answer_on_top(game, found):
    called, right = names(json.loads(entries_text(game))), rightly(game)
    assert not set(ASKED[game]) - set(called.values()), "no answer has this question or name any more"
    wrong = [f"{q}: {called[f[0]] if f else 'nothing'}, and not {' or '.join(sorted(right[q]))}"
             for q in right if not (f := found[game][q]) or called[f[0]] not in right[q]]
    assert len(wrong) <= len(right) // 10, "\n".join(wrong)


@pytest.mark.parametrize("game", QUESTIONS["games"])
def test_the_same_six_questions_stand_on_top_in_every_game(game, found):
    called, own = names(json.loads(entries_text(game))), QUESTIONS["games"][game]
    for id, ways in EVERYWHERE.items():
        answer = own[id] if isinstance(own[id], str) else QUESTIONS["asks"][id]["q"]
        assert {q: called.get((found[game][q] or [""])[0]) for q in ways} == dict.fromkeys(ways, answer)


@pytest.mark.parametrize("game", LOOKS)
def test_what_things_look_like_belongs_to_something_the_wiki_has(game):
    wiki, looks = json.loads(entries_text(game)), LOOKS[game]
    told = {x for part in ("asks", "cards", "decks", "words", "pages") for a in wiki[part] for x in (a.get("q", ""), *a.get("asks", []))}
    assert [key for key, (says, look, *_) in looks["signs"].items() if (meaning(look) if says else look) not in told] == [], "no such sign"
    any_number = lambda sign: re.sub(r"\d+", "3", sign)
    drawn = {any_number(key) for key in looks["signs"]}
    assert [s["sign"] for s in wiki["signs"] if not {any_number(s["sign"]), any_number(f"{s['sign']} {s['under']}")} & drawn] == [], "a sign of the table that nobody can ask for"
    assert [address for address, names in looks["called"].items() if not {*names} <= told] == [], "no such entry"


def test_a_games_own_other_words_reach_the_search(found):
    """The kit's reader once left them behind, and every game was searched with the roguelikes' words (2026-12-24)."""
    wiki = json.loads(entries_text("finance"))
    wiki["same"] = {**wiki.get("same", {}), "zorblax": "debt"}
    assert "t:debt" in searched(json.dumps(wiki), ["zorblax"])[0]


@pytest.mark.parametrize("game", QUESTIONS["games"])
def test_no_answer_is_asked_for_in_the_words_of_another_ones_question(game):
    """"What is the yard good for?" in Clankers led to a row that had just these words among its ways, and never to its own (2026-12-24)."""
    asks = json.loads(entries_text(game))["asks"]
    own = {a["q"].lower().strip("?"): a["q"] for a in asks}
    assert [(w, a["q"]) for a in asks for w in a.get("also", []) if own.get(w.lower().strip("?"), a["q"]) != a["q"]] == []


@pytest.mark.parametrize("game", QUESTIONS["games"])
def test_a_question_stands_once(game):
    """Four games had "How do I win with the Mage?" and "How do I win with Mage?" one under the other, with two answers (2026-12-24)."""
    often = Counter(re.sub(r"\bthe ", "", a["q"].lower()) for a in json.loads(entries_text(game))["asks"])
    assert [q for q, n in often.items() if n > 1] == []
