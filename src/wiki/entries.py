"""A game's wiki as the one frame of every game's wiki reads it: `GET /api/wiki/<game>/entries.json`.

The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for that:
every game wiki." The form is `Entries` in `yard/packages/wiki/src/entries.ts`, and `entryFaults` there says what is wrong
with a file: `scripts/table/entries.py` runs it over all twelve. Nothing is written here that the payload does not say; only
the headings over the steps of how to play, and the cards that stand beside each, are `steps.json`'s.

A sign in a text stays as it is written, `{coin}` or `[blade 3]`, and a card's `art` is a key of our own: the client draws both.
"""
from __future__ import annotations

import json
import re
import unicodedata
from collections import Counter
from collections.abc import Callable
from pathlib import Path
from typing import Optional

from src.wiki.schema import WikiCard, WikiPayload

STEPS = json.loads((Path(__file__).parent / "steps.json").read_text(encoding="utf-8"))
"""By game, for each line of `Hints.play`: whether it is one of the numbered steps ("turn") or what is hard, its heading, and what
stands beside it: cards by name, and signs as they are written in a text (`{sun}`)."""
SIGNS = json.loads((Path(__file__).parent / "signs.json").read_text(encoding="utf-8"))
"""What the chapter of signs says of them in running text reads otherwise in a list: per game the headings (`under`) and the
signs that are said in other words there (`signs`: the name, and the heading if it has another; a sign that stands there
twice with the heading behind it), which sign stands for a word of the glossary (`words`), and which card shows what a word
means that has no sign (`shows`)."""
LOOKS = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((Path(__file__).parent / "looks").glob("*.json"))}
"""What people call what they see before they know what it is, per game. `signs`: of each what it says there (empty where it
stands for a word of the glossary, which says it), and then what it looks like, "the sun". `called`: other names for any
entry, by its address. `same`: what players of other games say for what this one calls otherwise, one word for one,
`{"mana": "energy"}`; the search looks for both."""
CREDITS = {"scp": "The world is that of the SCP Wiki (scp-wiki.wikidot.com) and its many authors, under CC BY-SA 3.0 (creativecommons.org/licenses/by-sa/3.0). What this game makes of it is shared under the same licence.",
           "depths": "Its music and its sounds are our own. They are drawn in your browser while you play: there is no recording in them, and nobody else's tune.",
           "finance": "Its music and its sounds are our own. The street band is drawn in your browser while you play, tuba, banjo and all: there is no recording in it, and nobody else's tune.",
           "yugioh": "Its music and its sounds are our own. They are drawn in your browser while you play: there is no recording in them, and nobody else's tune.",
           "draft": "The band in the train and every other sound here are our own. They are drawn in your browser while you play: there is no recording in them, and nobody else's tune.",
           "mtg": "Its music and its sounds are our own. They are drawn in your browser while you play: there is no recording in them, and nobody else's tune.",
           "minecraft": "Its music and its sounds are our own. They are drawn in your browser while you play: there is no recording in them, and nobody else's tune, not Minecraft's own either."}
"""Whose work a game builds on and under what licence, a page of its own; at the door it stands as `GameModule.credit`."""
QUESTIONS = json.loads((Path(__file__).parent / "questions.json").read_text(encoding="utf-8"))
SIX = ("win", "turn", "attack", "block", "cannot", "pay")  # what everybody asks first, of every game; offered where a search finds nothing
"""What every player asks of every game, with other words for it, and by game the chapter of its manual that answers it, or the question of its manual that is the same."""

_NAMED = re.compile(r"\[([^\[\]]+)\]")
_LINK = re.compile(r"\[\[[^|\]]+\|([^\]]+)\]\]")
_SIGN = re.compile(r"(\{[^{}]*\}|\[[^\[\]]*\])")  # `{coin}`, and in Clankers `[blade 3]`
_SIGNS = re.compile(rf"((?:{_SIGN.pattern[1:-1]})(?:\s?(?:{_SIGN.pattern[1:-1]}))*)")
_ENDS = re.compile(r"[.!?](?=\s+[\"“A-Z0-9\[])")
_NO_END = re.compile(r"\b(?:Mr|Mrs|Ms|Dr|St|No)$")
_PLAIN_WORDS = frozenset(("nobody", "arrow"))
"""Cards called by a word that sentences need for themselves: linked as "grows into Nobody", and not as "nobody attacks"."""
Mark = Callable[..., str]
FIRST = 8  # so many of a glossary's words are needed first: it begins with them


def _unaccented(name: str) -> str:
    return unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()


def slug(name: str) -> str:
    """The id in an address: the letters without their accents, `pokemon-ex`. A name of signs alone (`Δ`) keeps its rest."""
    return re.sub(r"[^a-z0-9]+", "-", _unaccented(name).lower().replace("'", "")).strip("-")


def first_sentence(line: str) -> tuple[str, str]:
    """`mistakeOf` in `yard/packages/wiki/src/hints.ts`: what beginners do, and what to do instead."""
    for end in _ENDS.finditer(line):
        if not _NO_END.search(line[:end.start()]):
            return line[:end.start() + 1], line[end.start() + 1:].strip()
    return line, ""


def _marker(wiki: WikiPayload) -> Mark:
    """Puts the links into a text: every `[Card]`, and the first mention of each word of the glossary, of each card that is
    in no deck, and of each card whose name is two words or more, written as on its face."""
    cards = {c.face.name: f"c:{slug(c.face.name)}" for c in wiki.cards}
    loose = {c.face.name.lower(): cards[c.face.name] for c in wiki.cards if c.apart}
    loose |= {g.term.lower(): f"t:{slug(g.term)}" for g in wiki.glossary}
    exact = {n: to for n, to in cards.items() if re.search(r"[ -]", n) and n.lower() not in loose}
    exact |= {d.name: "" for d in wiki.decks if d.name not in cards}  # a deck's name is not about the words in it: Couch Empire
    either = lambda names: "|".join(map(re.escape, sorted(names, key=len, reverse=True))) or r"(?!)"
    find = re.compile(rf"(?<![A-Za-z0-9])(?:({either(exact)})|(?i:({either(loose)})(?:e?s)?))(?![A-Za-z0-9])")

    def mark(text: str, own: str = "") -> str:
        said = {own}

        def link(m: re.Match[str]) -> str:
            to = exact[m[1]] if m[1] else loose[m[2].lower()]
            plain_word = m[0].lower() in _PLAIN_WORDS and (m[0][0].islower() or not m.string[:m.start()].rstrip()[-1:].isalpha())
            heads = m.string[m.end():m.end() + 1] == ":"  # "Ember: ..." is thick on every card, also where its text has named an Ember before (Echo)
            if not to or (to in said and not heads) or plain_word:
                return m[0]
            said.add(to)
            return f"[[{to}|{m[0]}]]"

        def plain(part: str) -> str:
            return "".join(p if p.startswith(("{", "[")) else find.sub(link, p) for p in _SIGN.split(part))

        out, at = [], 0
        for m in _NAMED.finditer(text):
            if m[1] in cards:
                out += [plain(text[at:m.start()]), f"[[{cards[m[1]]}|{m[1]}]]"]
                said.add(cards[m[1]])
                at = m.end()
        return "".join([*out, plain(text[at:])])

    return mark


def _sentences(text: str) -> list[str]:
    out = []
    while text:
        first, text = first_sentence(text)
        out.append(first)
    return out


def _signs(paragraphs: list[str]) -> list[dict]:
    """The chapter of signs as a list. `At a creature: {burst 4}the damage it takes. {claw}Claw: its attacks do 1 more.` is
    two signs: "The damage it takes", said of a creature, and "Claw", with what it does."""
    out = []
    for text in paragraphs:
        before, *rest = _SIGNS.split(text)
        at = whole_text = before.rstrip(" :") if before.rstrip().endswith(":") else ""  # what the signs after it are signs of
        for sign, said in zip(rest[::2], rest[1::2]):
            said = _sentences(re.sub(r"\s+", " ", said).strip())
            of, at = at, said.pop().rstrip(" :") if said and said[-1].endswith(":") else whole_text if said and said[-1].endswith(".") else at
            if len(said) > 1 and not said[-1].endswith((".", "!", "?", ",")):
                said.pop()  # "With a plus" begins what the next sign ends
            whole = re.sub(r"(?:,? (?:and|or))?(?: with a (?:plus|cross))?[ ,;.]*$", "", " ".join(said), flags=re.I)
            whole = re.sub(r"^(?:and|or|is|are|means that|says that) ", "", whole, flags=re.I)
            name, colon, line = whole.partition(": ")
            if not colon or len(name) > 40:
                name, line = first_sentence(whole)
            if len(name) > 60 and name.find(", ") > 12:
                name, more = name.split(", ", 1)
                line = f"{more[0].upper()}{more[1:]} {line}".strip()
            if not name:  # nothing is said behind it: what stands before it is about it
                name, of = of, ""
            if name := name.strip(" ,;."):
                name, under = name[0].upper() + name[1:], of.split(". ")[-1]
                if under == "And":  # "And: {signpost}You say where" goes on with what stood before it
                    under = out[-1]["under"]
                line = line or (f"{under}: {name[0].lower()}{name[1:]}" if under else name)
                out.append({"sign": sign.strip(), "name": name, "line": line[0].upper() + line[1:], "under": under or "On the table"})
    return out


def _signs_in_words(game: str, signs: list[dict], words: list[dict]) -> list[dict]:
    """The signs as a list says them (`signs.json`), and those that stand for a word of the glossary lead to it. A word with
    the name of a sign has that sign without being told."""
    said, by_name = SIGNS[game], {w["name"].lower(): w for w in words}
    by_sign = {w["sign"]: w for w in words if "sign" in w}
    for s in signs:
        name, under = [*said["signs"].get(f"{s['sign']} {s['under']}", said["signs"].get(s["sign"], [])), None, None][:2]
        if name:
            s |= {"name": name, "line": name}
        under = under or said.get("under", {}).get(s["under"], s["under"])
        s |= {"under": under, "line": re.sub(f"^{re.escape(s['under'])}(?=: )", under, s["line"])}
        word = by_name.get(s["name"].lower())
        if word and "sign" not in word and s["sign"] not in by_sign:
            word["sign"], by_sign[s["sign"]] = s["sign"], word
        if word := word or by_sign.get(s["sign"]):
            s |= {"to": f"t:{word['id']}", "line": _LINK.sub(r"\1", word["short"])}
    once: dict[tuple[str, str], dict] = {}
    for s in signs:  # said twice under one heading, it is one sign that says more
        if (had := once.setdefault((s["under"], s["sign"]), s)) is not s:
            had["line"] = f"{had['line'].rstrip('.')}. {s['name']}."
    return [*once.values()]


def _says_no_more(sign: dict) -> bool:
    """Whether its line only says again what stands there anyway: its heading and its name."""
    plain = lambda said: re.sub(r"\W+", " ", said.lower()).strip()
    return "to" not in sign and plain(sign["line"]) in (plain(sign["name"]), plain(f"{sign['under']} {sign['name']}"))


def _pictured(wrong: str, instead: str, words: list[dict]) -> Optional[str]:
    """What stands beside a mistake: the first card it names, else the sign or the card of the first word that has one. Ten of them had the same grey book."""
    named = re.findall(r"\[\[([a-z]:[^|\]]+)\|", f"{wrong} {instead}")
    of_words = {f"t:{w['id']}": w.get("shows") or (f"glyph:{w['sign']}" if "sign" in w else None) for w in words}
    return next((to for to in named if to.startswith("c:")), None) or next((pic for to in named if (pic := of_words.get(to))), None)


def meaning(look: str) -> str:
    """"What does the snail mean?", "What do the two arrows mean?": by the last word before "with", "on" and their like."""
    thing = re.split(r" (?:with|on|in|by|at|over|under|above|between|through|into|round|while|of)\b", look)[0]
    return f"What {'do' if re.search('[^su]s$', thing) else 'does'} {look} mean?"


def _looks(game: str, signs: list[dict], words: list[dict]) -> list[dict]:
    """What a sign looks like is a way to ask for it, and is not said of the sign itself, which would then stand over its own answer:
    a sign that stands for a word is one more way to ask for the word; any other is a small question in the chapter of signs,
    in full also of a look of one word, which else is taken for a card's name ("what does the sun mean").
    The numbers in a sign are examples out of the cards, so they do not count: `{heart 3}` is every heart with one number."""
    any_number = lambda sign: re.sub(r"\d+", "3", sign)
    by, out = {f"t:{w['id']}": w for w in words}, []
    to = {name: s for s in reversed(signs) for name in (any_number(s["sign"]), any_number(f"{s['sign']} {s['under']}"))}
    for key, (says, *looks) in LOOKS.get(game, {}).get("signs", {}).items():
        sign = to.get(any_number(key))
        if not sign:  # `tests/wiki/test_what_a_wiki_answers.py` says so
            continue
        if not says:
            word = by[sign["to"]]
            word["asks"] = [*word.get("asks", []), *looks, *map(meaning, looks), f"{looks[0]} icon symbol sign picture"]
        else:
            id = f"sign-{slug(key)}"  # `{heart 3}` and `{heart 7 3}` are the same but for the numbers
            id += f"--{n + 1}" if (n := sum(re.sub(r"--\d+$", "", a["id"]) == id for a in out)) else ""
            out.append({"id": id, "on": "u:signs", "q": meaning(looks[0]), "a": says, "also": [*looks[1:], *(meaning(look) for look in looks[1:] if re.fullmatch("the [a-zA-Z]+", look)), f"{looks[0]} icon symbol sign picture"]})
    return out


def _against(wiki: WikiPayload, mark: Mark) -> list[dict]:
    """What helps against each deck, as one asks for it."""
    helps = wiki.hints.helps if wiki.hints else {}
    return [{"id": f"against-{slug(d.id)}", "on": f"d:{slug(d.id)}", "q": f"What helps against {d.name}?", "a": mark(helps[d.id]),
             "also": [f"how do I beat {d.name}", f"how do I win against {d.name}", f"how do I kill {d.name}", f"how do I stop {d.name}", f"what do I do against {d.name}", f"what is good against {d.name}", f"I lose to {d.name}",
                      *(f"how do I beat {x}" for x in [*_short(d.name, wiki), *_called(wiki, d.id)])]} for d in wiki.decks if d.id in helps]


def _called(wiki: WikiPayload, deck: str) -> list[str]:
    """What people call a deck who have only seen its cards: the oil deck."""
    return LOOKS.get(wiki.game, {}).get("called", {}).get(f"d:{slug(deck)}", [])


def _short(name: str, wiki: WikiPayload) -> list[str]:
    """What one calls a deck for short: the last word of its name, if no other deck has it, and no card."""
    *more, last = name.split()
    return [last] if more and sum(last in d.name.split() for d in wiki.decks) == 1 and not any(last in c.face.name for c in wiki.cards) else []


def _with(wiki: WikiPayload, mark: Mark) -> list[dict]:
    """How each deck wins: the first way to win that names it, else its own line."""
    ways = [" ".join(way.lines) for way in wiki.hints.ways] if wiki.hints else []
    named = lambda name: next((way for way in ways if re.search(rf"\b{re.escape(name)}\b", _NAMED.sub("", way))), None)
    return [{"id": f"with-{slug(d.id)}", "on": f"d:{slug(d.id)}", "q": f"How do I win with {d.name}?", "a": mark(named(d.name) or d.line),
             "also": [f"how do I play {d.name}", f"what does {d.name} do", f"is {d.name} good", f"what is {d.name}",
                      *(f"how do I win with {x}" for x in [*_short(d.name, wiki), *_called(wiki, d.id)])]} for d in wiki.decks if d.id and d.line]


def _kinds(game: str, line: str) -> list[str]:
    """What the list of cards can be cut down to beside its groups: the few kinds of a game, out of type lines that say much
    more (Magic's 100 cards have 49, "Legendary Creature — Orc Wizard"). What only says a group again is left out."""
    first, *rest = re.split(r" [—·] ", line)
    if game in ("mtg", "draft"):
        return [w for w in first.split() if w not in ("Legendary", "Basic", "Token")]
    if game == "yugioh":
        return [] if first in ("Spell", "Trap") else [first]
    if game == "pokemon":
        return [first, *rest] if first == "Basic" or first.startswith("Stage ") else rest
    if game == "scp":
        return rest
    return [first, *rest] if game == "hearthstone" else [first]  # a Beast is a Minion too


def _worth(cost: str) -> int | None:
    """A cost in signs or words as one number, which the list of cards is sorted by: `{2}{W}{R/G}` is 4 and "1 wood, 2 stone" 3."""
    if cost.isdigit():
        return None
    signs = re.findall(r"\{([^{}]+)\}", cost)
    return sum(int(s) if s.isdigit() else s != "X" for s in signs) if signs else sum(map(int, re.findall(r"\d+", cost)))


# Its cards carry their keywords as signs over the sentence (`uses` of the client's module): they are not said a second time.
_DRAWN = {"minecraft"}


def _keys(c: WikiCard) -> list[str]:
    """What a card can do that only its face at the table says: Wolf Cub has Pack, and its text is empty (a player who read the wiki first, 2026-12-27)."""
    return [key for key in c.face.icons if key != c.group and key.lower() not in c.rules_text.lower()]


def _card(c: WikiCard, mark: Mark, goes: list[dict], kinds: list[str], drawn: bool) -> dict:
    own = f"c:{slug(c.face.name)}"
    keys = mark(" ".join(f"{key}." for key in _keys(c)), own)
    text = "\n".join(filter(None, [None if drawn else keys, mark(c.rules_text, own)]))
    worth = _worth(c.face.cost) if c.face.cost else None
    tier = {**({"cost": c.face.cost} if c.face.cost else {}), **({"worth": worth} if worth is not None else {}), "text": [{"text": line} for line in text.split("\n") if line]}
    return {
        "id": slug(c.face.name), "name": c.face.name, "kind": c.face.type_line, "tiers": [tier], "does": kinds,
        **({"group": slug(c.group)} if c.group else {}),
        "words": list(dict.fromkeys(re.findall(r"\[\[t:([^|\]]+)\|", f"{keys} {text}"))),
        **({"goes": goes[:3]} if goes else {}),
        **({"stats": [s.model_dump() for s in c.face.stats]} if c.face.stats else {}),
        **({"art": c.art} if c.art else {}), **({"flavor": c.flavor} if c.flavor else {}),
    }


def _asks(wiki: WikiPayload, pages: list[dict], cards: dict[str, str], mark: Mark) -> list[dict]:
    """The small questions: the manual's own, each in its chapter; those about a card or in the middle of a match (`about`); what everybody asks of every game
    (`questions.json`); and the hints, which the search finds only so: each way to win, and what beginners do wrong, at the card or the chapter it is about."""
    out = [{"id": f"{slug(s.id)}-{i + 1}", "on": f"u:{slug(s.id)}", "q": q.ask, "a": mark(q.answer)}
           for s in wiki.manual for i, q in enumerate(s.questions)]
    where = lambda q: f"u:{slug(q.card[1:])}" if q.card.startswith("#") else q.card if q.card.startswith("d:") else cards[q.card]
    out += [{"id": f"of-{slug(q.card)}-{i + 1}", "on": where(q), "q": q.ask, "a": mark(q.answer, where(q))} for i, q in enumerate(wiki.about)]
    for a, q in zip(out, [*(q for s in wiki.manual for q in s.questions), *wiki.about]):
        if q.also:
            a["also"] = [*q.also]
    for a, q in zip(out[-len(wiki.about):], wiki.about):  # "what does the chest do" led to when to play it (2026-12-24)
        if f"what does {q.card} do" in q.also:
            a["also"].append(f"what does the {q.card} do")
    said = {p["id"]: p["text"] for p in pages}
    at: dict[str, str] = {}  # in which chapter each stands
    for id, ask in QUESTIONS["asks"].items():
        if "a" in ask:  # the table's own, and the same in every game that does not say otherwise
            out.append({"id": id, "on": at["turn"], **ask, **QUESTIONS["games"][wiki.game].get(id, {})})
            continue
        by = QUESTIONS["games"][wiki.game][id]
        if isinstance(by, str):  # its manual asks that already, in its own words
            same = next(a for a in out if a["q"] == by)
            same["also"] = [ask["q"], *ask["also"], *same.get("also", [])]
            if same["id"] not in QUESTIONS["asks"]:
                same["id"] = id  # by its name the table finds it in every game: it says there why not now (frontend/src/wiki/Over.tsx)
            at[id] = same["on"]
            continue
        page, *lines = by
        at[id] = f"u:{page}"
        out.append({"id": id, "on": f"u:{page}", "q": ask["q"], "a": " ".join(said[page][i] for i in lines), "also": ask["also"]})
    if not (hints := wiki.hints):
        return out
    stems = lambda text: {w[:5] for w in re.findall(r"[a-z]{4,}", _NAMED.sub("", text).lower())}
    about = {id: stems(" ".join(text)) for id, text in said.items() if id != "signs"}
    often = Counter(w for words in about.values() for w in words)

    def nearest(text: str) -> str:
        """The chapter that shares the most telling words with a text."""
        return "u:" + max(about, key=lambda id: sum(1 / often[w] for w in stems(text) & about[id]))

    named = lambda text: next((cards[n] for n in _NAMED.findall(text) if n in cards), None)
    for i, q in enumerate(hints.asks):
        out.append({"id": f"asked-{i + 1}", "on": named(q.answer) or nearest(f"{q.ask} {q.answer}"), "q": q.ask, "a": mark(q.answer), "also": q.also})
    for i, way in enumerate(hints.ways):
        side, _, what = way.name.rpartition(": ")  # "Guards: many small monsters"
        out.append({"id": f"way-{i + 1}", "on": at["win"], "q": f"A way to win{f' as the {side.lower()}' if side else ''}: {what[0].lower()}{what[1:]}", "a": mark(" ".join(way.lines[:2])),
                    "also": ["a plan to win a match", "strategy", "plan", *(f"how do I play {n}" for n in way.cards[:1])]})
    for i, (wrong, instead) in enumerate(map(first_sentence, hints.mistakes)):
        out.append({"id": f"wrong-{i + 1}", "on": named(wrong) or nearest(f"{wrong} {instead}"), "q": f"{_NAMED.sub(r'\1', wrong).rstrip('.')}?", "a": mark(instead),
                    "also": ["mistake", "tip", "hint", "advice", "beginner"]})
    return out


def _shelf(e: dict) -> dict:
    """The picture over the tab of each section: what the section is about, and no picture twice."""
    shown = lambda parts: [to for part in parts for to in part]
    turn = [p for p in shown(s.get("shows", []) for s in e["how"].get("turn", [])) if not p.startswith("glyph:")]
    ways = shown(p.get("begins", []) for p in e["plans"])
    first = {"how": turn, "cards": ways, "decks": [d["pic"] for d in e["decks"] if "pic" in d],
             "words": [f"glyph:{s['sign']}" for s in e["signs"]], "hints": shown(p.get("begins", []) for p in e["plans"][1:])}
    out: dict[str, dict] = {}
    for section, pictures in first.items():
        if pic := next((p for p in pictures if {"pic": p} not in out.values()), None):
            out[section] = {"pic": pic}
    if "hints" in out:
        out["hints"]["line"] = "Ways to win, and mistakes that are easy to make."
    return out


def _plain(said: str) -> str:
    return " ".join(re.findall(r"[a-z]+|[0-9]+", re.sub("['’]", "", said.lower())))


def _own_first(asks: list[dict]) -> list[dict]:
    """A question typed as it stands finds its own answer: no other one is also asked in just these words."""
    own = {_plain(a["q"]) for a in asks}
    return [{**a, "also": [w for w in a["also"] if _plain(w) == _plain(a["q"]) or _plain(w) not in own]} if "also" in a else a for a in asks]


_ANY = re.compile(r"<([^<>]+)>")


def _any(asks: list[dict], wiki: WikiPayload) -> list[dict]:
    """`<trader>` in a way of asking is the name of any card whose type line has that word, `<small|grown>` either of two, `<card>` of all.

    "My calf wont block" led to three rows about Bull Calf that do not speak of blocking, because a name is the rarest word of a line, and never to
    "Why can't my Trader block?" (2026-12-24). A word that the general questions themselves use is left out: it says of no card that it is meant."""
    general = {w for a in asks if a["on"].startswith("u:") for w in _plain(a["q"]).split()}

    def names(kind: str) -> str:
        cards = [c for c in wiki.cards if kind == "card" or re.search(kind, c.face.type_line, re.I)]
        return " ".join(dict.fromkeys(w for c in cards for w in _plain(_unaccented(c.face.name)).split() if len(w) > 2 and w not in general))

    return [{**a, "also": [_ANY.sub(lambda m: names(m[1]), w) for w in a["also"]]} if "also" in a else a for a in asks]


def _with_line(asks: list[dict], decks: list[dict]) -> list[dict]:
    """How a deck wins stands once, on the page of the deck: in the words of whoever wrote it at length, and else in its own line."""
    long = {re.sub(r"\bthe ", "", _plain(a["q"])): a for a in asks}
    told = {id(at): d for d in decks if (at := long.get(re.sub(r"\bthe ", "", _plain(d["q"]))))}
    return [{**a, "on": told[id(a)]["on"], "also": [*a.get("also", []), *told[id(a)]["also"]]} if id(a) in told else a for a in asks] + [d for d in decks if d not in told.values()]


def entries(wiki: WikiPayload) -> dict:
    mark, hints = _marker(wiki), wiki.hints
    to = lambda name: f"c:{slug(name)}"
    goes: dict[str, list[dict]] = {}
    for way in hints.ways if hints else []:
        for name in way.cards:
            if others := [to(n) for n in way.cards if n != name]:
                goes.setdefault(name, []).append({"head": way.name, "with": others[:5]})
    lines = {d.name: d.line for d in wiki.decks}
    pages = [{"id": slug(s.id), "name": s.heading, "text": [mark(p) for p in s.paragraphs]} for s in wiki.manual if s.paragraphs or s.questions]
    steps: dict[str, list[dict]] = {"turn": [], "hard": []}
    for (part, head, shows), line in zip(STEPS[wiki.game], hints.play if hints else []):
        steps[part].append({"head": head, "text": mark(line), "shows": [f"glyph:{n}" if n[0] in "{[" else to(n) for n in shows]})
    mistakes = [first_sentence(m) for m in hints.mistakes] if hints else []
    signs, shows = SIGNS[wiki.game]["words"], SIGNS[wiki.game].get("shows", {})
    words = [{"id": slug(g.term), "name": g.term, "short": mark(g.sentence, f"t:{slug(g.term)}"),
              **({"first": i + 1} if i < FIRST else {}), **({"sign": sign} if (sign := signs.get(slug(g.term))) else {}),
              **({"shows": to(card)} if (card := shows.get(slug(g.term))) else {})} for i, g in enumerate(wiki.glossary)]
    listed = _signs_in_words(wiki.game, [sign for s in wiki.manual if s.id == "signs" for sign in _signs(s.paragraphs)], words)
    asks = _any(_own_first([*_with_line(_asks(wiki, pages, {c.face.name: to(c.face.name) for c in wiki.cards}, mark), _with(wiki, mark)), *_against(wiki, mark), *_looks(wiki.game, listed, words)]), wiki)
    # On the page of a deck its line stands already: one that has no other answer is itself what "How do I win with it?" finds (27 December 2026).
    own = {f"d:{slug(d.id)}": [a["q"], *a["also"]] for d in wiki.decks if d.id for a in asks if a["on"] == f"d:{slug(d.id)}" and a["a"] == mark(d.line)}
    asks = [a for a in asks if a["q"] not in {q for q, *_ in own.values()}]
    out = {
        "v": 1,
        "game": {"id": wiki.game, "title": wiki.title},
        "say": {"examples": [by if isinstance(by := QUESTIONS["games"][wiki.game][id], str) else QUESTIONS["asks"][id]["q"] for id in SIX]},
        "how": {k: v for k, v in steps.items() if v or k == "turn"},
        "cards": [_card(c, mark, goes.get(c.face.name, []), _kinds(wiki.game, c.face.type_line), wiki.game in _DRAWN) for c in wiki.cards],
        "groups": [{"id": slug(g), "name": g, "line": lines.get(g, "")} for g in dict.fromkeys(c.group for c in wiki.cards if c.group)],
        "decks": [{"id": slug(d.id), "name": d.name, "line": d.line,
                   "cards": [{"id": slug(e.key.name), "n": e.count} for e in d.cards], **({"pic": d.art} if d.art else {}), **({"asks": own[at]} if (at := f"d:{slug(d.id)}") in own else {})}
                  for d in wiki.decks if d.id],
        "words": words,
        "signs": [{**s, "line": ""} if _says_no_more(s) else s for s in listed],
        "pages": [*pages, *({"id": "credits", "name": "Credits", "text": [c]} for c in [CREDITS.get(wiki.game)] if c)],
        "asks": asks,
        "same": LOOKS.get(wiki.game, {}).get("same", {}),  # without a list of its own a game would get the roguelikes', in which a monster is a foe
        "plans": [{"name": w.name, "text": [mark(x) for x in w.lines], **({"begins": [to(n) for n in w.cards]} if w.cards else {})}
                  for w in (hints.ways if hints else [])],
        "mistakes": [{"head": _NAMED.sub(r"\1", wrong), "text": mark(instead), **({"pic": pic} if (pic := _pictured(mark(wrong), mark(instead), words)) else {})}
                     for wrong, instead in mistakes],
    }
    at = {f"{k}:{x['id']}": x for k, part in (("c", "cards"), ("d", "decks"), ("t", "words"), ("u", "pages")) for x in out[part]}
    for address, names in LOOKS.get(wiki.game, {}).get("called", {}).items():
        if address in at:
            at[address]["asks"] = [*at[address].get("asks", []), *names]
    return {**out, "sections": _shelf(out)}


def faults(e: dict) -> list[str]:
    """What stands there twice or leads nowhere. The whole list is `entryFaults`; this is what a change to a game can break."""
    ids = Counter(f"{k}:{x['id']}" for k, part in (("c", "cards"), ("d", "decks"), ("t", "words"), ("u", "pages")) for x in e[part])
    ids.update(f"the question {a['id']}" for a in e["asks"])
    lost = {a for a in re.findall(r"\[\[([a-z]:[^|\]]+)\|", json.dumps(e, ensure_ascii=False)) if a not in ids}
    lost |= {a for s in [s for part in e["how"].values() for s in part] for a in s.get("shows", []) if not a.startswith("glyph:") and a not in ids}
    lost |= {a["on"] for a in e["asks"] if a["on"] not in ids}
    lost |= {f"c:{c['id']}" for d in e["decks"] for c in d["cards"] if f"c:{c['id']}" not in ids}
    return [*(f"{c['name']}: a number without a name, or a name without one" for c in e["cards"]
              if any(not str(v).strip() for s in c.get("stats", []) for v in s.values())),
            *(f"{a} stands there twice" for a, n in ids.items() if n > 1 or a.endswith(":")), *(f"nothing stands at {a}" for a in sorted(lost))]
