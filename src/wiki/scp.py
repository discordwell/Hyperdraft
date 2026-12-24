"""The SCP wiki: the rules with their small questions, the words, every card with its picture, the eight decks.

`build()` reads the core (`src/engine/scp_core.py`), the cards and the decks (`src/cards/scp/`). Every number comes through
a `{NAME}` slot out of `constants()`. `tests/table/test_scp_wiki.py` plays what the manual says.
"""

from __future__ import annotations

from collections import Counter

from src.cards.scp.site import CREWS, SITES
from src.engine import scp_core as C
from src.table.games.scp import art

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_TESTS = "tests/table/test_scp_wiki.py::"
FRONT = C.BOOK["front"]


def constants() -> dict[str, object]:
    return {
        "GUARDS_WIN": C.TARGET[C.GUARDS], "THIEVES_WIN": C.TARGET[C.THIEVES], "GUARDS_ACT": _WORDS[C.ACTIONS[C.GUARDS]],
        "THIEVES_ACT": _WORDS[C.ACTIONS[C.THIEVES]], "CELLS": _WORDS[C.CELLS], "DOORS": _WORDS[C.DOORS_EACH], "HEAT": C.MOST_HEAT,
        "GAIN": C.GAIN, "HAND": _WORDS[C.HAND_LIMIT], "START_CARDS": _WORDS[C.START_HAND], "START_MONEY": C.START_MONEY,
        "LIE": _WORDS[C.LIE_BURNS], "ROUNDS": C.MAX_TURNS // 2, "FRONT": FRONT.name, "FRONT_STRENGTH": FRONT.strength, "ONE": 1,
        "TWO_HEAT": 2, "LIE_TWO": _WORDS[C.LIE_BURNS + 2], "BURNS": C.LIE_BURNS + 1, "NEEDS": 3,
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("game", "Guards and thieves", (
        "One side guards a site where impossible things are kept. The other side breaks in to steal them. The two sides have "
        "different cards and different turns.",
        "The guards win with {GUARDS_WIN} points, the thieves with {THIEVES_WIN}. A monster gives its points to whoever ends up with "
        "it: the guards by locking it up, the thieves by carrying it out.",
        "The thieves also lose when a card of theirs must burn and their hand is empty. And the guards lose when round {ROUNDS} is "
        "over and they have not won.",
    ), (
        ("What do I start with?", "You have {START_CARDS} cards and {START_MONEY} money. The guards go first."),
        ("What if my deck is empty?", "What you have thrown away is shuffled into a new deck. Nobody loses for that."),
    ), "test_how_a_match_is_won"),
    ("site", "The site", (
        "There are {CELLS} cells and an office. Before each of them is room for {DOORS} doors.",
        "What is in a cell is behind a curtain. It may be a monster, or it may be a lie: any other card. The guards know which. The "
        "thieves only see how much heat is on it, and how many rounds it has been there.",
    ), (
        ("Can the thieves tell a lie from a monster?", "Not by looking at the curtain. A lie can be heated just the same."),
        ("What is in the office?", "The guards' hand."),
    ), "test_what_lies_in_a_cell"),
    ("guards", "The guards' turn", (
        "You draw a card and have {GUARDS_ACT} actions. With one action you lay a card in an empty cell, or put a door before a place, "
        "or play a card, or put {ONE} heat on a laid card, or gain {GAIN} money, or draw a card.",
        "When a monster has the heat it needs, one more action locks it up, but not in the turn it was laid. It "
        "leaves the cell and you have its points.",
        "A door goes up open and unseen, and costs nothing yet. You pay for it when the thieves stand before it.",
    ), (
        ("How hot can a card get?", "{HEAT} heat at most."),
        ("Why put heat on a lie?", "Every heat on it burns one card more."),
        ("Can I take a card out of a cell again?", "Only with a card that says so."),
    ), "test_the_guards_turn"),
    ("thieves", "The thieves' turn", (
        "You draw a card and have {THIEVES_ACT} actions. With one action you break into a place, or play a card, or gain {GAIN} money, "
        "or draw a card.",
        "Crew stay with you and break doors. Gear stays with you too. A job happens once and is thrown away.",
        "You can break into a cell when there is a card in it, and into the office once a turn.",
    ), (
        ("Can I break into the same cell twice in a turn?", "Yes, as long as there is a card in it and you have actions."),
    ), "test_the_thieves_turn"),
    ("break-in", "A break-in", (
        "The thieves meet the doors one at a time, from the outside in. Before an open door the guards choose: pay its price and "
        "close it, or leave it. A closed door stays closed.",
        "Before a closed door the thieves choose. A member of the crew who can break that kind of door breaks it, and you pay what "
        "their power lacks of its strength. Or you walk on, and it does what it does. Or you turn back.",
        "Nobody walks on through a wall. A shot burns your cards. An alarm puts heat on what is behind it.",
        "After the last door you may still turn back, if you met a closed one on the way. If you met none, the curtain opens at once.",
    ), (
        ("Is a broken door gone?", "No. It is closed again the next time, unless a card wrecks it."),
        ("What if the guards cannot pay?", "Then the door stays open and you walk through."),
        ("Can I turn back before an open door?", "No. The guards decide there, and you go on."),
        ("What does turning back cost?", "Only the action you spent, and what the doors have done to you already."),
    ), "test_a_break_in"),
    ("behind", "Behind the curtain", (
        "A monster is stolen: it leaves the cell, and the thieves have its points.",
        "A lie burns {LIE} of the thieves' cards, and one more for each heat on it. The cards are taken from the hand at random. Then "
        "the lie is thrown away.",
        "In the office the thieves see one card of the guards' hand, at random. A monster is stolen. Anything else stays.",
    ), (
        ("How many cards does a lie with {TWO_HEAT} heat burn?", "It burns {LIE_TWO}."),
        ("What if it burns more cards than I have?", "Then you have lost."),
        ("What guards the office?", "{FRONT}, a wall with strength {FRONT_STRENGTH}. It is always closed. The guards can put more doors before it."),
    ), "test_behind_the_curtain"),
    ("end", "The end of a turn", (
        "You may keep {HAND} cards. If you have more, you throw some away. Money stays with you, and actions do not.",
    ), (
        ("Can I keep a break-in for later?", "No. Unused actions are gone."),
    ), "test_the_end_of_a_turn"),
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, to read what it says there. The number beside it is always what holds now.",
        "Both sides have {{coin}}money, {{card}}cards, {{deck}}a deck and {{bin}}what they have thrown away. {{bulb}}One action of the guards, "
        "{{match}}one of the thieves, {{glass}}the rounds that are left.",
        "In a cell: {{curtain}}a laid card, {{flame:{TWO_HEAT}}}the heat on it, {{flame:{ONE}/{NEEDS}}}how much of what a monster needs is there, "
        "{{ash:{BURNS}}}how many cards a lie burns, {{moon}}a round it has been there, {{dashed}}it was laid this turn and cannot be locked up yet, {{eye}}the thieves have seen it.",
        "The points: {{padlock}}monsters locked up, {{opened}}monsters stolen. On a monster {{padlock}}is what it is worth, to either side.",
        "The doors and their strength: {{brick:{FRONT_STRENGTH}}}a wall, {{target:{NEEDS}}}a shot, {{siren:{TWO_HEAT}}}an alarm. "
        "{{price:{TWO_HEAT}}}Behind the bar is what closing it costs.",
        "At a door: {{crowbar}}break it, {{person}}one of the crew, {{arrow}}walk past, {{back}}turn back, {{ajar}}open it or leave it open, {{shut}}close it. "
        "{{ladder:+{GAIN}}}Money with a ladder is for this break-in only.",
        "What may be behind the curtain: {{beast}}a monster, {{mask}}a lie, {{nobeast}}anything but a monster. {{life:{TWO_HEAT}}}The thieves' hand, with the cards a lie would burn. "
        "{{skull}}That is more than they have, and the guards win. {{perhaps}}Only the worst lie would do that.",
        "On a card a small sign says when, and the sign after it what happens. {{ladder}}When they break in, {{crowbar}}when a door is broken, {{opened}}when a monster is stolen, "
        "{{mask}}when a lie is opened. {{hands}}Back to the hand, {{swap}}they change places, {{crack}}a door is wrecked, {{site}}the guards themselves. {{crossed}}Crossed out, it does not happen.",
    ), (
        ("What is the small number that comes over another?", "What that one will be after the move you are about to make."),
        ("Why is the coin on a card red?", "You do not have the money for it now."),
    ), "test_the_signs_as_the_wiki_tells_them"),
)

_BY_ID = {id: proof for id, _heading, _paragraphs, _questions, proof in MANUAL}
GLOSSARY = (
    ("Heat", "Red light behind a curtain. A monster with enough heat can be locked up. A lie burns one card more for each heat on it.", "guards"),
    ("Lie", "A laid card that is not a monster. Whoever opens it burns cards.", "behind"),
    ("Burn", "The thieves lose cards from their hand, at random. If they must burn a card and have none, the guards win.", "behind"),
    ("Lock up", "Take a monster with enough heat out of its cell and score it for the guards, but not in the turn it was laid.", "guards"),
    ("Wall", "Nobody walks through a closed wall. It must be broken.", "break-in"),
    ("Shot", "Walking on through it burns cards.", "break-in"),
    ("Alarm", "Walking on through it puts heat on what is behind it.", "break-in"),
    ("Close", "The guards pay a door's price when somebody stands before it. From then on it is closed.", "break-in"),
    ("Wrecked", "Gone for good.", "break-in"),
    ("Power", "What a member of the crew takes off a door's strength. The rest is paid in money.", "break-in"),
    ("Office", "The guards' hand. Whoever gets in sees one card of it, at random.", "behind"),
    ("Night", "One turn of the guards that a laid card has waited.", "guards"),
)

_KIND = {C.MONSTER: "Monster", C.DOOR: "Door", C.POST: "Post", C.ORDER: "Order", C.TRAP: "Trap", C.CREW: "Crew", C.GEAR: "Gear",
         C.JOB: "Job", C.BOSS: "Leader"}
_GROUP = {C.MONSTER: "Monsters", C.DOOR: "Doors", C.POST: "Posts", C.ORDER: "Orders", C.TRAP: "Traps", C.CREW: "Crew", C.GEAR: "Gear",
          C.JOB: "Jobs", C.BOSS: "Leaders"}
_ORDER = (C.BOSS, C.MONSTER, C.DOOR, C.POST, C.ORDER, C.TRAP, C.CREW, C.GEAR, C.JOB)


def _key(card: C.Card) -> schema.CardKey:
    return schema.CardKey(module=f"src.cards.scp.{'guards' if card.side == C.GUARDS else 'thieves'}", name=card.name)


def _stats(card: C.Card) -> dict[str, int | str]:
    if card.kind == C.MONSTER:
        return {"Points": card.worth, "Heat it needs": card.need}
    if card.door:
        return {"Strength": card.strength, **({"Burns" if card.door == C.SHOT else "Heat": card.bite} if card.bite else {})}
    if card.kind == C.CREW:
        return {"Power": card.power, **({"Breaks": " and ".join(card.breaks)} if card.breaks else {})}
    return {}


def _card(card: C.Card, apart: bool) -> schema.WikiCard:
    key = _key(card)
    kind = _KIND[card.kind] + (f" · {card.door.capitalize()}" if card.door else "")
    free = card.kind in (C.MONSTER, C.TRAP, C.BOSS)
    return render.card(key.module, key.name, apart=apart, rules_text=card.text, cost=None if free else str(card.cost), type_line=kind,
                       face_stats=_stats(card), art=art(card), group=_GROUP[card.kind])


def build() -> schema.WikiPayload:
    numbers = constants()
    decks = {d.key: Counter(c.key for c in d.cards) for d in SITES + CREWS}
    served = {k for cards in decks.values() for k in cards}
    apart = {d.boss.key for d in SITES + CREWS} | {FRONT.key}
    shown = sorted((C.BOOK[k] for k in served | apart), key=lambda c: (_ORDER.index(c.kind), c.side, c.door, c.name))
    cards = [_card(c, c.key not in served) for c in shown]
    return schema.WikiPayload(
        game="scp",
        title="SCP",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _TESTS + proof, questions)
                for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[render.glossary_entry(numbers, term, sentence, _TESTS + _BY_ID[at]) for term, sentence, at in GLOSSARY],
        cards=cards,
        decks=[render.deck(d.name, {_key(C.BOOK[k]): n for k, n in sorted(decks[d.key].items(), key=lambda kn: _ORDER.index(C.BOOK[kn[0]].kind))},
                           line=f"{d.line} {d.boss.name}: {d.boss.text}", art=art(d.boss)) for d in SITES + CREWS],
    )
