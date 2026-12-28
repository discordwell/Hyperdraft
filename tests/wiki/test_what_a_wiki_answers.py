"""What people ask a wiki in their first hour, in the words of somebody who does not know the game's, against what stands on top; that no
sentence of it leaves out an exception; and that it comes at once.

`asked/<game>.json`: by the question or the name of the right answer, all the ways it was asked. A question that stands under two answers is
right with either. They were written before anybody looked what the wiki knows, by two who had only the game before them. The search is the
page's own (`frontend/ask-wiki.mjs`).

A question somebody asks and finds nothing good for goes in there first, and then its answer into the game's wiki: a rule into the manual of
`src/wiki/<game>.py`, advice into `hints/<game>.json`, a name for a sign or a zone into `looks/<game>.json`.
"""
from __future__ import annotations

import hashlib
import importlib
import json
import re
import shutil
import subprocess
from collections import Counter
from functools import cache
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.server.routes import wiki as route
from src.wiki.checks import proof_faults
from src.wiki.entries import LOOKS, QUESTIONS, meaning

FRONT = Path(__file__).resolve().parents[2] / "frontend"
KIT = FRONT / "src/wiki/kit"
GAMES = QUESTIONS["games"]
ASKED = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((Path(__file__).parent / "asked").glob("*.json"))}
EVERYWHERE = {
    "win": ("how do i win", "how to win", "whats the goal"),
    "turn": ("how does a turn go", "what can i do in my turn", "what do i do in my turn"),
    "attack": ("how do i attack", "how to attack"),
    "block": ("how do i block", "how to block", "how do i defend"),
    "cannot": ("why cant i attack", "why cant it attack"),
    "pay": ("why cant i play this card", "what can i pay for", "it wont let me play my card"),
}
_LINK = re.compile(r"\[\[[^|\]]+\|([^\]]+)\]\]")


@cache
def wiki(game: str) -> dict:
    return json.loads(route.entries_text(game))


def searched(*all: tuple[str, list[str]]) -> list[list[list[str]]]:
    """What the page's own search finds in some entries for each of some questions, the best first."""
    if not shutil.which("node") or not (FRONT / "node_modules/esbuild").exists():
        pytest.skip("the client is not installed here")
    run = subprocess.run(["node", FRONT / "ask-wiki.mjs"], input="".join(f'{{"entries":{entries},"asks":{json.dumps(asks)}}}\n' for entries, asks in all), capture_output=True, text=True, timeout=120)
    assert run.returncode == 0, run.stderr[-2000:]
    return [json.loads(line) for line in run.stdout.splitlines()]


# 24: one player sat down to six games in a row, and "how do I block" had a rare case on top in each. The six questions of a beginner find the same
# answer in every game, however they are put, and of all that was ever asked (each sixth of it here) nine of ten find theirs on top.
def test_who_asks_finds_the_answer_on_top():
    beginners = [q for ways in EVERYWHERE.values() for q in ways]
    right: dict[str, dict[str, set[str]]] = {game: {} for game in GAMES}
    for game in GAMES:
        for answer, asks in ASKED[game].items():
            for q in asks:
                right[game].setdefault(q, set()).add(answer)
    asks = {game: [*list(right[game])[::6], *beginners] for game in GAMES}
    faults = []
    for game, found in zip(GAMES, searched(*((route.entries_text(game), asks[game]) for game in GAMES)), strict=True):
        called = {a["id"]: a["q"] for a in wiki(game)["asks"]} | {f"{k}:{x['id']}": x["name"] for k, part in zip("cdtu", ("cards", "decks", "words", "pages")) for x in wiki(game)[part]}
        top = {q: called[hits[0]] if hits else "nothing" for q, hits in zip(asks[game], found, strict=True)}
        for id, ways in EVERYWHERE.items():
            own = GAMES[game][id] if isinstance(GAMES[game][id], str) else QUESTIONS["asks"][id]["q"]
            faults += [f"{game}: {q}: {top[q]}, and not {own}" for q in ways if top[q] != own]
        faults += [f"{game}: no answer has this question or name any more: {gone}" for gone in set(ASKED[game]) - set(called.values())]
        wrong = [f"{game}: {q}: {top[q]}, and not {' or '.join(sorted(right[game][q]))}" for q in asks[game] if q in right[game] and top[q] not in right[game][q]]
        faults += wrong if len(wrong) > len(right[game]) // 60 else []
    assert faults == []


# 24: the kit's reader left a game's own other words behind, and every game was searched with the roguelikes'.
def test_a_games_own_other_words_reach_the_search():
    own = wiki("finance") | {"same": {**wiki("finance").get("same", {}), "zorblax": "debt"}}
    assert "t:debt" in searched((json.dumps(own), ["zorblax"]))[0][0]


# 24: "What is the yard good for?" led to a row that had just these words among its ways and never to its own; "How do I win with the Mage?" stood
# there twice with two answers. And a sign of the table can be asked for by what it looks like.
@pytest.mark.parametrize("game", GAMES)
def test_a_question_has_one_answer_and_a_sign_can_be_asked_for(game):
    asks, looks = wiki(game)["asks"], LOOKS[game]
    own = {a["q"].lower().strip("?"): a["q"] for a in asks}
    assert [(w, a["q"]) for a in asks for w in a.get("also", []) if own.get(w.lower().strip("?"), a["q"]) != a["q"]] == []
    often = Counter(re.sub(r"\bthe ", "", a["q"].lower()) for a in asks)
    assert [q for q, n in often.items() if n > 1] == []
    told = {x for part in ("asks", "cards", "decks", "words", "pages") for a in wiki(game)[part] for x in (a.get("q", ""), *a.get("asks", []))}
    assert [key for key, (says, look, *_) in looks["signs"].items() if (meaning(look) if says else look) not in told] == [], "no such sign"
    any_number = lambda sign: re.sub(r"\d+", "3", sign)
    drawn = {any_number(key) for key in looks["signs"]}
    assert [s["sign"] for s in wiki(game)["signs"] if not {any_number(s["sign"]), any_number(f"{s['sign']} {s['under']}")} & drawn] == [], "nobody can ask for it"


# 27: "How do I win with Warriors?" on the page of Warriors was answered with the line that stands over it, and so on every page of a deck in twelve games.
@pytest.mark.parametrize("game", GAMES)
def test_no_question_on_the_page_of_a_deck_says_its_line_again(game):
    lines = {f"d:{d['id']}": d["line"] for d in wiki(game)["decks"]}
    assert [a["q"] for a in wiki(game)["asks"] if a["on"] in lines and re.sub(r"\[\[[^|]+\|([^\]]+)\]\]", r"\1", a["a"]) == lines[a["on"]]] == []
    assert all(any(f"how do I play {d['name']}" in (*a.get("asks", ()), *a.get("also", ())) for a in (*wiki(game)["decks"], *wiki(game)["asks"])) for d in wiki(game)["decks"]), "and it is found all the same"


#: By the game and the question: the words of a card that is an exception to what the answer says.
EXCEPTIONS = {
    "cats": {"Where did my cat go?": r"Win or lose|even when they lose|When (she|he) loses, (she comes|the cat)",
             "How many cats can eat at a bowl?": r"bowl .*holds",
             "Do cats on the couch give points?": r"on their couch.*point|every cat on it is worth",
             "Why did the cats change houses?": r"trade every cat|take one cat from their house|send both cats"},
    "yugioh": {"What is defence for?": r"Pierces defence", "How do I block?": r"Pierces defence", "When does a Flip happen?": r"[Tt]urn (every|all their) monsters? face-up"},
    "mtg": {"How many lands can I play?": r"play an additional land", "May two of mine block one attacker?": r"can block (an additional|any number)"},
    "draft": {"How many lands can I play?": r"play an additional land", "May two of mine block one attacker?": r"can block (an additional|any number)"},
    "minecraft": {"Can a new mob strike at once?": r"may act at once", "Why did my mob die when it attacked?": r"takes no hit back",
                  "Can I get rid of oil?": r"(lose|remove|loses|takes? off) (all|\d+)? ?(of (your|the) )?oil"},
    "clankers": {"How many parts can a robot carry?": r"more mounts|takes no mount", "Can I attack more than once a turn?": r"you may attack again"},
    "hearthstone": {"Can a minion attack twice?": r"may attack again|Windfury"},
    "pokemon": {"Can I attack more than once a turn?": r"use an attack it has twice"},
    "kindling": {"Does it matter how my creature falls?": r"no candle goes out", "Can I attack more than once a turn?": r"attack (again|twice)"},
    "finance": {"Why did I lose Capital when my Trader died?": r"Whenever one of their Traders dies, they lose|when that one dies, they lose",
                "Why did all my Traders die?": r"(to|,) every Trader", "Can I attack more than once a turn?": r"attack once more"},
}
#: What a wiki says every deck of its game has: its words, the cards that do it, and who has none.
IN_EVERY_DECK = (
    ("yugioh", "Every deck has a Mirror Force", r"^Mirror Force\b", set()),
    ("yugioh", "Every deck has a Ring of Destruction", r"^Ring of Destruction\b", set()),
    ("yugioh", "Every deck but Burn has a Heavy Storm", r"^Heavy Storm\b", {"Burn"}),
    ("hearthstone", "Every deck has a card that hurts all minions", r"damage to (all|everyone)|Destroy all", set()),
)


# 24: two strangers found sixteen sentences with "only", "every" or "never" that were not true: "Only a Fluffy cat comes home when it loses" (Crumpet
# does too), "One in each of your turns" (a card allows one more). An answer names every card that is an exception to it, the next new one too.
def test_an_answer_names_every_exception():
    bare, unnamed = lambda text: _LINK.sub(r"\1", text), []
    words = {game: {c["name"]: bare(" ".join(line["text"] for t in c["tiers"] for line in t["text"])) for c in wiki(game)["cards"]} for game in GAMES}
    for game, asks in EXCEPTIONS.items():
        said = {a["q"]: bare(a["a"]) for a in wiki(game)["asks"]}
        for ask, pattern in asks.items():
            named = lambda name: name in said[ask] or name.split(" the ")[0].split(" ")[-1] in said[ask].split()  # Karen
            unnamed += [(game, ask, name) for name, text in words[game].items() if re.search(pattern, re.sub(r"\{[^}]*\}", "", text)) and not named(name)]
    assert unnamed == []
    for game, sentence, card, without in IN_EVERY_DECK:
        assert any(sentence in bare(a["a"]) for a in wiki(game)["asks"]), sentence
        do = {c["id"] for c in wiki(game)["cards"] if re.search(card, f"{c['name']} {words[game][c['name']]}")}
        assert {d["name"] for d in wiki(game)["decks"] if not do & {x["id"] for x in d["cards"]}} == without, sentence


# 22: each chapter of the rules names the test that plays it. A name that nobody answers to is a rule that nobody tries any more.
def test_every_chapter_of_every_games_rules_is_played_by_a_test():
    wikis = [importlib.import_module(f"src.wiki.{game}").build() for game in route.WIKI_GAMES]
    assert len(wikis) > 11
    assert proof_faults(SimpleNamespace(manual=[s for w in wikis for s in w.manual], glossary=[g for w in wikis for g in w.glossary])) == []


# 24: "the wiki opens at once": who has this version is not sent it again, also when the proxy on the way wrote how it was compressed into the tag.
# And no address makes the server import a module it names (13).
def test_a_wiki_is_sent_once_and_only_a_games():
    app = FastAPI()
    app.include_router(route.router, prefix="/api")
    ask = lambda game, tag="": TestClient(app).get(f"/api/wiki/{game}/entries.json", headers={"If-None-Match": tag})
    first = ask("cats")
    tag = first.headers["etag"]
    assert [ask("cats", kept).status_code for kept in (tag, f'{tag[:-1]}-zstd"', f'"other", {tag}', '"another"')] == [304, 304, 304, 200]
    assert [TestClient(app).get(f"/api/wiki/{name}{end}").status_code for name in ("nope", "schema", "testing", "scp.nope", "SCP") for end in ("", "/entries.json")] == [404] * 10


# The frame of the wiki is a copy out of yardkit that nobody edits here: what is changed by hand is lost with the next one `node kit-wiki.mjs` brings.
def test_the_copy_of_the_wikis_frame_is_as_it_was_taken():
    blob = lambda data: hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()  # the name git gives what is in a file
    files = {p.relative_to(KIT).as_posix(): p for folder in ("shell", "wiki") for p in (KIT / folder).rglob("*") if p.is_file()}
    assert {name: blob(path.read_bytes()) for name, path in files.items()} == json.loads((KIT / "from.json").read_text())["files"]
