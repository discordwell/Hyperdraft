"""The Yu-Gi-Oh! wiki: the rules with their small questions, the words, every card with its picture, the five decks.

`build()` reads the core (`src/engine/yugioh_core.py`), the cards and the decks (`src/cards/yugioh/`). Every number comes
through a `{NAME}` slot out of `constants()`. The sentences of `GLOSSARY` are the ones the board shows on hover
(`frontend/src/table/games/yugioh/terms.json`); `tests/table/test_yugioh_rules.py` holds the two together and plays what
the manual says.
"""

from __future__ import annotations

from collections import Counter

from src.cards.yugioh import core_cards
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import CARDS, Card
from src.table.games.yugioh import MOMENTS, picture

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_RULES = "tests/table/test_yugioh_rules.py::"


def _levels(tributes: int) -> list[int]:
    return [n for n in range(1, 13) if Y.tributes(Card("", Y.MONSTER, level=n)) == tributes]


def constants() -> dict[str, object]:
    size, = {len(d.main) for d in DECKS.values()}
    lady = CARDS["D.D. Warrior Lady"]  # her numbers stand on the signs that have one
    return {
        "LIFE": Y.START_LP, "HAND": _WORDS[Y.START_HAND], "KEEP": _WORDS[Y.HAND_LIMIT], "PLACES": _WORDS[Y.SLOTS], "COST": Y.GUESS_COST,
        "DECK": size, "FREE": _levels(0)[-1], "COSTS_ONE": " and ".join(map(str, _levels(1))), "COSTS_TWO": _levels(2)[0],
        "ATK": lady.atk, "DEF": lady.df,
    }


def _answered() -> list[str]:
    """The moments that a card of some deck answers."""
    return [m for m in MOMENTS if any(m in CARDS[name].answers for deck in DECKS.values() for name in deck.main + deck.extra)]


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("answers", "A face-down card answers", (
        "Lay a spell or a trap face-down in the small row. From the next turn on it can answer what they do.",
        "When a monster attacks, when one is summoned, when a card is played, when a turn ends, or when one of your cards is about to "
        "be hit, everything stops and you are asked: answer, and with which card, or let it happen.",
    ), (
        ("What becomes of the card when I let it happen?", "It stays where it is, and waits for the next chance. What it let pass is written on it, for both of you."),
        ("Do they learn that I could have answered?", "No. Every card that lay there is marked, whether it could have answered or not."),
        ("Am I asked when I have nothing to answer with?", "Against our bot, no. Against a person, yes, so that the wait tells them nothing."),
        ("Can I play a face-down card without being asked?", "On your own turn, yes: a spell at once, a Quick spell or a trap from the turn after you "
         "set it. A trap that waits for an attack or a summon of theirs only answers."),
        ("Do all answers lie on the field?", "Nearly. Kuriboh answers from the hand, and so do Quick spells on your own turn."),
    ), "test_a_face_down_card_answers_as_the_wiki_tells_it"),
    ("guess", "Guess", (
        "Once a face-down card has let an attack or a summon pass, the other side may guess what it is waiting for: an attack, a summon, or neither.",
        "Guess right, and the card is destroyed. Guess wrong, and you lose {COST}. The card stays hidden, and you both know what it does not answer.",
    ), (
        ("How often can I guess?", "Once a turn, on your own turn, also between two attacks."),
        ("What if it answers both an attack and a summon?", "Then either guess is right."),
        ("What counts as neither?", "A card that answers no attack and no summon. It may answer something else, or be a spell laid down for show."),
        ("Can they answer a guess?", "No."),
        ("Can a wrong guess lose me the match?", "Yes, with {COST} life or less."),
        ("Can I guess at a face-down monster?", "No. Attack it to see it."),
    ), "test_a_guess_as_the_wiki_tells_it"),
    ("turn", "Your turn", (
        "Draw a card. Then, in any order: summon or set one monster, play spells, lay cards face-down, turn your monsters, use what they can do.",
        "The first attack opens the battle. After it you may go on attacking, play Quick spells and traps, and guess. Anything else closes the battle for this turn.",
        "When your turn ends you keep {KEEP} cards at most.",
    ), (
        ("What is different on the first turn?", "Whoever begins draws nothing and cannot attack."),
        ("Can I still lay cards face-down after my attacks?", "Yes. It only means that no more attacks follow."),
        ("What if I have too many cards?", "You choose which to discard, as your turn ends."),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("monsters", "Monsters", (
        "Your one monster a turn comes from your hand, standing in attack or lying face-down in defence.",
        "Up to level {FREE} it is free. Level {COSTS_ONE} cost a Tribute, one of your own monsters given up. Level {COSTS_TWO} and up cost two.",
        "Once a turn each monster can change between attack and defence, but not in the turn it came, and not after it attacked.",
    ), (
        ("Does a monster that a card summons count as my one?", "No."),
        ("How does a face-down monster turn up?", "By your own hand, from the turn after, and then it stands in attack. Or when it is attacked, and then it stays in defence."),
        ("When does a Flip happen?", "Either way, whenever the card is turned up. After an attack it happens even if the monster fell."),
        ("How many monsters can I have?", "Up to {PLACES}. With a full row you can still summon one that costs a Tribute."),
        ("Can I give up a face-down monster?", "Yes."),
        ("Whose graveyard does a stolen monster go to?", "Its owner’s."),
    ), "test_monsters_as_the_wiki_tells_it"),
    ("attack", "An attack", (
        "Each monster that stands in attack can attack once a turn. The higher number stands.",
        "Against a monster in attack, ATK meets ATK. The weaker one is destroyed, and its side loses the difference.",
        "Against a monster in defence, ATK meets DEF. If the ATK is higher, the monster is destroyed and nobody loses life. If it is lower, nothing is destroyed, and "
        "the attacker’s side loses the difference.",
        "With no monster in the way, the whole ATK hits the player.",
    ), (
        ("What if both numbers are the same?", "Two monsters in attack both fall. Against defence nothing happens."),
        ("What if I attack a face-down monster?", "It is turned up first, and you see what you have run into. Until then its DEF is a question mark."),
        ("What if the target is gone before the blow?", "Your monster may attack again."),
        ("What if my attacker is turned to defence on the way?", "Its attack is over, and it does not get another."),
        ("Can a monster I take attack in the same turn?", "Yes, also when it attacked you the turn before."),
        ("What is the small number beside a life?", "The most the other side’s monsters can take from it in battle, as they stand and if nothing answers. A skull says that it is enough to win."),
    ), "test_an_attack_as_the_wiki_tells_it"),
    ("cards", "Spells and traps", (
        "Play a spell from your hand on your turn, or lay it face-down first. A trap always lies face-down first.",
        "Most do what they say and go to the graveyard. Continuous and Equip cards stay, and work for as long as they lie there.",
    ), (
        ("How many can lie in the small row?", "Up to {PLACES}, face-up and face-down together. With a full row you cannot play a spell from your hand."),
        ("What if a card that stays is destroyed?", "What it did is over. A monster it brought back goes with it, and a stolen one goes home."),
        ("What if the monster an Equip card holds is turned face-down?", "The Equip card falls off and goes to the graveyard."),
    ), "test_spells_and_traps_as_the_wiki_tells_it"),
    ("chain", "An answer to an answer", (
        "An answer is a card being played, so it can be answered too. When nobody adds another, they work one by one, the last one first.",
    ), (
        ("If a card is destroyed before it works, does it still work?", "A card that would have gone to the graveyard anyway does. One that stays must still be there."),
        ("So what does stop a card?", "One that says it undoes it."),
    ), "test_an_answer_to_an_answer_as_the_wiki_tells_it"),
    ("end", "The start and the end", (
        "Both sides have {LIFE} life, a deck of {DECK} cards, and begin with {HAND} in hand.",
        "You win when the other side has no life left, or must draw from an empty deck.",
    ), (
        ("What if both lose their last life at once?", "Nobody wins."),
        ("Can I have more than {LIFE} life?", "Yes."),
    ), "test_the_start_and_the_end_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, and it is said in words.",
        "On a monster: {{red:blade {ATK}}}it stands in attack, {{solid:blade {ATK}}}it can still attack this turn, {{blue:shield {DEF}}}it stands in defence, "
        "{{blue:shield ?}}nobody has seen it yet. {{red:blade {ATK} up}}ATK is higher than printed, {{red:blade {ATK} down}}lower. {{plain:waits}}It cannot attack now. "
        "{{plain:charge}}A charge it can give up.",
        "What a card answers: " + ", ".join(f"{{{{plain:{'blade' if m == 'attack' else m}}}}}{MOMENTS[m]}" for m in _answered()) + ".",
        "On a face-down card: {{plain:waits}}it works from the next turn on, {{went:blade {ATK} by}}it let this attack pass, {{solid:asks}}you may guess at it, "
        "{{out:blade}}somebody guessed this and was wrong. {{plain:neither}}Neither an attack nor a summon. The stamp on a guess: {{blue:yes}}right, {{red:no}}wrong.",
        "On a card that stays: {{plain:clock}}so many turns are left, {{plain:charge}}so many charges. A cord leads to the monster that it holds.",
        "At a life: {{red:blade {ATK}}}what the monsters there can take from it, {{solid:skull}}all that is left of it. {{solid:-{ATK}}}This is lost now, "
        "{{open:-{ATK}}}this if nothing answers. {{blue:spared}}Battle takes nothing from it this turn.",
        "At the piles: {{plain:grave}}the graveyard, {{plain:banished}}out of the match, {{plain:deck}}what waits outside your deck. A red number on a deck: it is nearly empty.",
        "In your hand: {{plain:give}}it costs a Tribute, one for each of these. {{plain:spell}}Let go here, a spell is played now. {{plain:ended}}What you do there ends your attacks for this turn. {{red:no}}On a card that is being played: it is undone.",
    ), (
        ("What do cracks in a card say?", "It would break by what you are about to do, or by this attack, if nothing answers."),
        ("Why is there a number on some signs of a face-down card?", "It is the ATK of the strongest monster that it let pass."),
    ), "test_the_signs_as_the_wiki_tells_it"),
)

# term, sentence, the test that plays it
_GUESS, _TURN, _MONSTERS, _ATTACK, _CARDS = (MANUAL[i][4] for i in (1, 2, 3, 4, 5))
_WORDS_TEST = "test_the_words_as_the_wiki_tells_them"
GLOSSARY = (
    ("Guess", "Say what a face-down card answers, once it has let something pass. Right: it is destroyed. Wrong: you lose {COST}.", _GUESS),
    ("Normal Summon", "Your one summon or set of a turn, from the hand.", _MONSTERS),
    ("Tribute", "One of your own monsters given up. Level {COSTS_ONE} cost one, level {COSTS_TWO} and up cost two.", _MONSTERS),
    ("Tribute Summoned", "Summoned from your hand by giving up a monster or two.", _MONSTERS),
    ("Flip", "Happens when the card is turned face-up, by an attack or by you.", _MONSTERS),
    ("Pierces", "Against a monster in defence, what its ATK is above the DEF hurts the other side.", _WORDS_TEST),
    ("Banish", "Out of the match: not in the graveyard, and it does not come back.", _WORDS_TEST),
    ("Token", "A monster without a card. Once off the field it is gone.", _WORDS_TEST),
    ("Fusion", "Waits outside your deck until one of your cards brings it.", _WORDS_TEST),
    ("Quick", "Can also be played in the battle, or set face-down as an answer.", _TURN),
    ("Equip", "Lies in your small row and works on one monster. When that monster goes, so does this.", _CARDS),
    ("Continuous", "Stays on the field, and works for as long as it does.", _CARDS),
    ("Frozen", "It can neither attack nor change how it stands.", _WORDS_TEST),
    ("Counter", "A trap that undoes what is just being played or summoned.", _WORDS_TEST),
)

_SUBS = {"quick": "Quick", "continuous": "Continuous", "equip": "Equip", "counter": "Counter", "field": "Field"}


def _key(name: str) -> schema.CardKey:
    return schema.CardKey(module=core_cards.__name__, name=name)


def _line(c: Card) -> str:
    if c.kind == Y.MONSTER:
        return " · ".join(filter(None, (f"Level {c.level}", c.attribute, c.race, {"flip": "Flip", "fusion": "Fusion", "token": "Token"}.get(c.sub))))
    return f"{_SUBS[c.sub]} {c.kind}" if c.sub in _SUBS else c.kind.capitalize()


def _card(c: Card) -> schema.WikiCard:
    monster, waits = c.kind == Y.MONSTER, [words for moment, words in MOMENTS.items() if moment in c.answers]
    return render.card(
        core_cards.__name__, c.name, apart=c.sub == "token", rules_text=c.text, cost=None, type_line=_line(c),
        face_stats={"ATK": c.atk, "DEF": c.df} if monster else None, stats={"Answers": ", ".join(waits)} if waits else None,
        art=picture(c), group=_group(c))


def _group(c: Card) -> str:
    return {"fusion": "From outside the deck", "token": "From outside the deck"}.get(c.sub) or {Y.MONSTER: "Monsters", Y.SPELL: "Spells", Y.TRAP: "Traps"}[c.kind]


def _served() -> list[Card]:
    """The cards of the decks and the tokens they bring: monsters by level, then spells, traps, and what lies outside the decks."""
    played = {name for deck in DECKS.values() for name in deck.main + deck.extra}
    order = ("Monsters", "Spells", "Traps", "From outside the deck")
    return sorted((c for c in CARDS.values() if c.name in played or c.sub == "token"), key=lambda c: (order.index(_group(c)), c.level, c.name))


def build() -> schema.WikiPayload:
    numbers = constants()
    cards = [_card(c) for c in _served()]
    return schema.WikiPayload(
        game="yugioh",
        title="Yu-Gi-Oh!",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _RULES + proof, questions)
                for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[render.glossary_entry(numbers, term, sentence, _RULES + proof) for term, sentence, proof in GLOSSARY],
        cards=cards,
        decks=[render.deck(d.name, {_key(name): n for name, n in Counter(d.main + d.extra).items()}, line=d.line, art=picture(CARDS[d.face]))
               for d in DECKS.values()],
    )
