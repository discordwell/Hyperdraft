"""The SCP wiki: the rules with their small questions, the words, every card with its picture, the eight decks.

`build()` reads the core (`src/engine/scp_core.py`), the cards and the decks (`src/cards/scp/`). Every number comes through
a `{NAME}` slot out of `constants()`. `tests/table/test_scp_rules.py` plays what the manual says.
"""

from __future__ import annotations

from collections import Counter

from src.cards.scp.site import CREWS, SITES
from src.engine import scp_core as C
from src.table.games.scp import art

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_TESTS = "tests/table/test_scp_rules.py::"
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
        ("What do I start with?", "You have {START_CARDS} cards and {START_MONEY} money. The guards go first.",
         "who starts", "who goes first", "how much money do i start with", "who begins", "who has the first turn", "do i start or do they", "why did they start", "who plays first", "is it random who starts", "did the computer start", "can i choose to go first"),
        ("What if my deck is empty?", "What you have thrown away is shuffled into a new deck. Nobody loses for that.",
         "my trash went back into the deck", "run out of cards in the deck", "do i get decked", "my deck is nearly empty", "no cards left in the deck", "i have no more cards to draw", "deck ran out", "no cards left to draw do i lose", "my deck is empty", "what if i run out of cards to draw", "do i lose if my library is empty", "deck is at 0"),
        ("How do I win as the thieves?", "Steal monsters worth {THIEVES_WIN} points. You also win if the guards have not won when round {ROUNDS} is over.",
         "how do i win as a thief", "how do the thieves win", "thieves goal", "the nine boxes with an open lock", "0/9 with a lock and the empty boxes"),
        ("How do I win as the guards?", "Lock up monsters worth {GUARDS_WIN} points. You also win when the thieves must burn a card and have none.",
         "how do the guards win", "guards goal", "the six boxes with a lock"),
        ("Why did I lose?", "As the thieves: a card of yours had to burn and your hand was empty, or the guards had their {GUARDS_WIN} points. As the guards: the thieves had "
         "their {THIEVES_WIN}, or round {ROUNDS} was over.",
         "why did i lose i still had money", "i have no cards left did i lose", "the match ended suddenly", "burned out", "lost with cards still in my deck", "i lost but i still had cards", "it says i lost why", "do i lose the monster i stole if i lose", "why did i lose the match"),
        ("What happens after the last round?", "When round {ROUNDS} is over and the guards have not won, the thieves win.",
         "round 1 of 30 what happens at 30", "what happens if the rounds run out", "how many rounds are there", "when does the match end", "round limit", "who wins at round 30", "is there a time limit", "how many rounds are left"),
        ("How does a turn go?", "Draw a card, and then spend your actions: {GUARDS_ACT} as the guards, {THIEVES_ACT} as the thieves. The guards lay cards in cells, put doors "
         "before them, and heat a monster until they can lock it up. The thieves break in. Both can play a card, draw one, or gain {GAIN} money.", "what can i do in one turn", "how many actions do i have", "what are actions", "how many actions per turn"),
    ), "test_how_a_match_is_won"),
    ("site", "The site", (
        "There are {CELLS} cells and an office. Before each of them is room for {DOORS} doors.",
        "What is in a cell is behind a curtain. It may be a monster, or it may be a lie: any other card. The guards know which. The "
        "thieves only see how much heat is on it, and how many rounds it has been there.",
    ), (
        ("Can the thieves tell a lie from a monster?", "Not by looking at the curtain. A lie can be heated just the same.",
         "how do i know if its a trap", "how do i know what is behind the curtain", "is it a trap"),
        ("What is in the office?", "The guards' hand.", "what is the office", "what does the office hold", "is the office their hand"),
        ("What are the boxes in the wall with numbers?", "The cells. The guards lay one card in each, monster or lie, and the thieves break into them.",
         "what is a cell", "the numbered rooms", "the four rooms", "what are the four windows"),
        ("What is behind the curtain?", "A monster that the thieves can steal, or a lie that burns their cards. Only the guards know which.",
         "what is in a cell", "what is in the box", "what is under the red curtain", "whats behind the red curtain", "whats behind the red curtain in room 1"),
    ), "test_the_guards_turn"),
    ("guards", "The guards' turn", (
        "You draw a card and have {GUARDS_ACT} actions. With one action you lay a card in an empty cell, or put a door before a place, "
        "or play a card, or put {ONE} heat on a laid card, or gain {GAIN} money, or draw a card.",
        "When a monster has the heat it needs, one more action locks it up, but not in the turn it was laid. It "
        "leaves the cell and you have its points.",
        "A door goes up open and unseen, and costs nothing yet. You pay for it when the thieves stand before it.",
    ), (
        ("How hot can a card get?", "{HEAT} heat at most.",
         "most heat", "how much heat can a card have", "is there a limit to heat", "can i heat a card forever"),
        ("Why put heat on a lie?", "Every heat on it burns one card more.", "should i heat a lie", "does heat on a lie do anything", "heat on a card that is no monster"),
        ("Can I take a card out of a cell again?", "Only with a card that says so.", "take back a laid card", "remove a card from a cell", "can i pick up a card i laid", "swap a card in a cell"),
        ("How do I lock up a monster?", "Put as much heat on it as it needs: the flame on it shows what it has and what it needs. From your next turn on one action locks it up, and you have its points.",
         "lock up my monster", "where do i see how much heat a monster needs", "score a monster", "how do i use the lock", "get points as the guards", "guards got points and i never even saw the monster"),
        ("Why can't I lock it up?", "It needs its heat first, and it cannot be locked up in the turn it was laid.",
         "why cant i lock up my monster", "lock up does not work", "my monster has enough heat but i cant lock it up", "it is hot enough and wont lock", "can i lay a monster and lock it up in the same turn", "lock up at once", "lock it up the turn i laid it"),
        ("How do I put heat on a card?", "One action puts {ONE} heat on a laid card. An alarm the thieves walk through and some cards add more.",
         "make a cell hotter", "add heat", "heat a monster", "raise the fire number"),
        ("Why can't I play this card?", "Monsters and traps are laid face down in an empty cell, and a door goes before a cell or the office. Or you do not have the money. The cards you "
         "can play now are white, the others grey.",
         "trap card wont play", "my card does nothing", "cant play a monster", "card is grey", "how do i lay a card",
         "my cards are grey and the number is red", "two of my cards are grey", "cost on my card is red and i cant play it", "it wont let me play this", "my card is not lit up", "nothing happens when i click the card", "cant use this card", "the card is dark", "clicking the card does nothing", "why is my card greyed out", "card cannot be played"),
        ("Why can't I put another door there?", "There is room for {DOORS} before each cell and before the office.",
         "cant put another door there", "how many doors", "more doors"),
        ("Why can't I do anything more?", "Your actions for this turn are spent: your lamps are out, or your matches burnt. They are back when your next turn begins. Money alone is not enough.",
         "i still have money but cant play", "all my matches are burnt", "nothing works any more this turn", "no actions left"),
    ), "test_the_guards_turn"),
    ("thieves", "The thieves' turn", (
        "You draw a card and have {THIEVES_ACT} actions. With one action you break into a place, or play a card, or gain {GAIN} money, "
        "or draw a card.",
        "Crew stay with you and break doors. Gear stays with you too. A job happens once and is thrown away.",
        "You can break into a cell when there is a card in it, and into the office once a turn.",
    ), (
        ("Can I break into the same cell twice in a turn?", "Yes, as long as there is a card in it and you have actions.", "same cell again this turn", "go into the same cell again"),
        ("How many things can I do in a turn?", "The guards have {GUARDS_ACT} actions, and each is a lamp. The thieves have {THIEVES_ACT}, and each is a match. Playing a card, drawing one, gaining money and breaking in each cost one.",
         "why do i only get 3 moves", "how many actions do i have", "no more actions", "more actions", "how do i break in more than 3 times a turn", "what are the matches for", "what are the matches at the bottom", "what are the lamps for", "what is a match for", "what do the light bulbs do"),
        ("How do I get money?", "One action gives you {GAIN}. Some cards give more.",
         "get more money", "i have no money", "earn money", "how do i pay",
         "how do i get more mony", "how to get money fast", "more money quickly", "i am broke", "not enough money", "i never have enough money", "need more money", "where does money come from", "why do i have so little money", "out of money", "how to get money faster", "too little money", "i am the guard and have no money at all", "i have no money left", "how do i get more money"),
        ("How do I get more cards?", "You draw one at the start of your turn, and one more for each action you spend on it. Some cards draw too.",
         "how do i draw cards", "running out of cards", "my hand is empty", "draw more cards", "how many cards per turn", "when do i draw", "do i draw every turn", "cards each turn", "do i get a new card every turn", "how often do i draw"),
        ("Why can't I break into this cell?", "There is no card in it, or you have no action left. The office can be broken into once a turn.",
         "cell 3 wont let me in", "cant go in the office again", "cannot break in", "office is closed", "break into the office twice", "it wont let me break in", "my crew member wont break in", "the crew member is grey", "attack button does nothing", "nobody of mine can break in", "my crew member just stands there", "crew member cannot break in this turn", "why cant i break in", "it wont let me into the cell"),
        ("How do I get a crew?", "Play crew from your hand for their price. They stay with you for the whole match.",
         "get more people in my crew", "who is my crew", "hire somebody", "more thieves"),
    ), "test_the_thieves_turn"),
    ("break-in", "A break-in", (
        "The thieves meet the doors one at a time, from the outside in. Before an open door the guards choose: pay its price and "
        "close it, or leave it. A closed door stays closed.",
        "Before a closed door the thieves choose. A member of the crew who can break that kind of door breaks it, and you pay what "
        "their power lacks of its strength. Or you walk on, and it does what it does. Or you turn back.",
        "Nobody walks on through a wall. A shot burns your cards. An alarm puts heat on what is behind it.",
        "After the last door you may still turn back, if you met a closed one on the way. If you met none, the curtain opens at once.",
    ), (
        ("Is a broken door gone?", "No. It is closed again the next time, unless a card wrecks it.",
         "do i have to break the same door every time", "what happens when a door is broken", "the door is closed again",
         "i already broke that door last round", "have to pay for the same door again", "the door i broke is back"),
        ("What if the guards cannot pay?", "Then the door stays open and you walk through.", "guards have no money for the door", "door when they are out of money", "do doors work without money", "can i break in when the guards have no money", "the guards have no money left", "guards without money"),
        ("Can I turn back before an open door?", "No. The guards decide there, and you go on.", "leave before the door closes", "run away from an open door", "can i stop the break-in early"),
        ("What does turning back cost?", "Only the action you spent, and what the doors have done to you already.",
         "can i turn back", "can i leave a break-in", "stop a break-in", "go home", "what happens when i turn back", "do i lose something if i turn back"),
        ("How do I get through a door?", "An open one lets you through, unless the guards pay to close it. A closed one is broken by somebody of your crew who breaks that kind. Or you walk"
         " on and take what it does, but not through a wall.",
         "how do i open a door", "how do i get past a door", "get past a wall", "how do i break a door", "get through a wall"),
        ("Why can't I break this door?", "Nobody in your crew breaks that kind, or you lack the money: you pay what their power lacks of the door's strength.",
         "cannot break the door", "break it is grey", "nobody breaks a wall", "door is too strong", "breaking doors costs too much",
         "my agent cant open the door with the bricks",
         "why cant i open the vault door", "cant open this door", "cant break the door button is grey", "the button to break the door is grey", "why is break grey", "the break button does nothing at the door"),
        ("What are the signs on my crew?", "The kind of door this one breaks, and their power: bricks for a wall, a crosshair for a shot, a siren for an alarm.",
         "siren 3 on my guy", "the number on my crew", "bricks on my thief", "crosshair on my guy", "the little brick wall with a number"),
        ("What is the question mark on the way to a cell?", "A door that is still open. The thieves learn which one it is when the guards close it.",
         "a question mark at a door", "question mark before the cell", "unknown door"),
        ("Why did the door close when I came?", "The guards may pay to close it at the moment you stand before it. From then on it stays closed.",
         "door was open and then it shut in my face", "the door shut", "who closed the door"),
        ("Why did my door not close?", "You did not pay for it, or you had too little money when the thieves stood before it.",
         "door stayed open", "why did the door not close", "they walked through my door", "close a door", "how do i close a door"),
        ("What does it cost to close a door?", "The price at the door, once. After that it stays closed.",
         "how much does it cost to close a door", "price of a door", "do doors cost money every time", "do i pay for a door every turn"),
        ("How do I attack?", "As the thieves you break in: drag a match onto a cell with a card in it, or onto the office. That is one action. The guards never attack.",
         "how do i break in", "how do i steal", "start a break in", "get into a cell"),
        ("How do I block?", "As the guards you stop thieves with doors. Drag a door before a cell. When they stand before it, you may pay its price, and it closes. The thieves"
         " are never attacked.",
         "how do i stop the thieves", "protect my cells", "defend a cell", "keep thieves out"),
    ), "test_a_break_in"),
    ("behind", "Behind the curtain", (
        "A monster is stolen: it leaves the cell, and the thieves have its points.",
        "A lie burns {LIE} of the thieves' cards, and one more for each heat on it. The cards are taken from the hand at random. Then "
        "the lie is thrown away.",
        "In the office the thieves see one card of the guards' hand, at random. A monster is stolen. Anything else stays.",
    ), (
        ("How many cards does a lie with {TWO_HEAT} heat burn?", "It burns {LIE_TWO}.", "how many cards does a lie burn", "what does a hot lie cost me", "how much does a lie hurt"),
        ("What if it burns more cards than I have?", "Then you have lost.", "burn with too few cards in hand", "not enough cards to burn", "what if my hand is empty and i open a lie", "what happens if i open a trap with no cards", "i have no cards and open a lie", "break in with an empty hand"),
        ("What guards the office?", "{FRONT}, a wall with strength {FRONT_STRENGTH}. It is always closed. The guards can put more doors before it.", "which door is before the office", "why is there a wall before the office", "can the office have doors"),
        ("Why did I lose cards?", "You opened a lie, or walked on through a shot. Those cards are burned: taken from your hand at random.",
         "why did my cards burn", "opened the curtain and lost my cards", "my cards are gone", "i lost two cards", "where did my cards go",
         "i broke in and it was a lie and my cards are gone", "why did i burn cards", "opened a cell and lost half my cards", "i lost half my hand", "why did i lose all my cards"),
        ("Why did I get nothing in the office?", "You see one card of the guards' hand there, at random, and steal it only if it is a monster.",
         "got into the office and got nothing", "office was empty", "nothing happened in the office",
         "broke into the office and got nothing", "i opened the office and nothing came", "went into the office and only got to see one card"),
        ("Can the thieves steal from my hand?", "Yes, monsters, by breaking into the office. They see one card there at random.",
         "can they steal cards from my hand", "they stole a monster out of my hand", "protect my hand"),
        ("Where did the monster go?", "The guards locked it up and have its points, or the thieves stole it.",
         "monster was behind the curtain and now its gone", "the monster is gone", "the cell is empty now", "why did my card vanish from the cell", "the card in my cell is gone", "my laid card disappeared"),
    ), "test_behind_the_curtain"),
    ("end", "The end of a turn", (
        "You may keep {HAND} cards. If you have more, you throw some away. Money stays with you, and actions do not.",
    ), (
        ("Can I keep a break-in for later?", "No. Unused actions are gone.", "save my actions for next turn", "do unused actions carry over", "keep an action"),
        ("Why must I throw cards away?", "You may keep {HAND} at the end of your turn.",
         "it wants me to throw cards away", "too many cards", "discard", "hand limit", "how many cards can i hold"),
    ), "test_the_thieves_turn"),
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
        "What may be behind the curtain: {{beast}}a monster, {{mask}}a lie, {{nobeast}}anything but a monster. {{life:{TWO_HEAT}}}The thieves' hand, with the cards that would burn. "
        "{{skull}}That is more than they have, and the guards win. {{perhaps}}Only the worst card would do that.",
        "On a card a small sign says when, and the sign after it what happens. {{ladder}}When they break in, {{crowbar}}when a door is broken, {{opened}}when a monster is stolen, "
        "{{mask}}when a lie is opened. {{hands}}Back to the hand, {{swap}}they change places, {{crack}}a door is wrecked, {{site}}the guards themselves. {{crossed}}Crossed out, it does not happen.",
    ), (
        ("What is the small number that comes over another?", "What that one will be after the move you are about to make.", "little number above the number", "what is the second number", "number that pops up when i drag"),
        ("Why is the coin on a card red?", "You do not have the money for it now.", "red coin", "the cost of my card is red", "cost is shown in red"),
    ), "test_the_signs_on_the_cards_say_what_their_words_say"),
)

_BY_ID = {id: proof for id, _heading, _paragraphs, _questions, proof in MANUAL}
GLOSSARY = (
    ("Heat", "Red light behind a curtain. A monster with enough heat can be locked up. A lie burns one card more for each heat on it.", "guards"),
    ("Lie", "A laid card that is not a monster. Whoever opens it burns cards.", "behind"),
    ("Burn", "The thieves lose cards from their hand, at random and all at once. If they must burn a card and have none, the guards win.", "behind"),
    ("Lock up", "Take a monster with enough heat out of its cell and score it for the guards, but not in the turn it was laid.", "guards"),
    ("Wall", "Nobody walks through a closed wall. It must be broken.", "break-in"),
    ("Shot", "Walking on through it burns cards.", "break-in"),
    ("Alarm", "Walking on through it puts heat on what is behind it.", "break-in"),
    ("Close", "The guards pay a door's price when somebody stands before it. From then on it is closed.", "break-in"),
    ("Wrecked", "Gone for good.", "break-in"),
    ("Power", "What a member of the crew takes off a door's strength. The rest is paid in money.", "break-in"),
    ("Office", "The guards' hand. Whoever gets in sees one card of it, at random.", "behind"),
    ("Post", "A card the guards play from their hand. It stays and helps every turn.", "guards"),
    ("Order", "A card the guards play once. It happens, and is thrown away.", "guards"),
    ("Trap", "A lie that does more than burn a card. The guards lay it in a cell and never play it.", "guards"),
    ("Crew", "The thieves' people, played from the hand for their price. They stay and break doors.", "thieves"),
    ("Gear", "A card the thieves play from their hand. It stays and helps every turn.", "thieves"),
    ("Job", "A card the thieves play once. It happens, and is thrown away.", "thieves"),
    ("Leader", "The one who leads your side. They are there from the start, and what they do holds for the whole match.", "game"),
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
