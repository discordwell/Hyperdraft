"""The Cats wiki: the rules with their small questions, the words, the forty cats and the six heads with their pictures,
and the six decks.

`build()` reads the rules (`src/engine/cat_house.py`) and the cats (`src/cards/cats/house.py`). Every number comes through
a `{NAME}` slot out of `constants()`; `tests/cards/cats/test_cats_rules.py` plays what the manual says.
"""
from __future__ import annotations

from src.cards.cats.house import BREED_TEXT, CATS, DECKS, HEADS
from src.engine import cat_house as E

from . import render, schema

_RULES = "tests/cards/cats/test_cats_rules.py::"
_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen")
HEADS_GROUP = "Heads of the house"


def constants() -> dict[str, object]:
    size, = {len(d.cats) for d in DECKS.values()}
    return {
        "ROUNDS": _WORDS[E.ROUNDS], "HAND": _WORDS[E.HAND], "HALF": _WORDS[E.HALF], "MORE": _WORDS[E.MORE], "DECK": _WORDS[size],
        "LEFT": _WORDS[size - E.HAND - E.MORE],
        "COUCH": E.Head.couch_gives, "SUN": E.SUN_POINTS, "BOWL": E.BOWL_POINTS, "HOLDS": _WORDS[E.BOWL_HOLDS], "ROOM": E.BOWL_HOLDS,
        "MANY": _WORDS[E.BOWL_HOLDS + 1], "SICK": -E.SICK_POINTS, "FULL": E.BOWL_POINTS * E.BOWL_HOLDS,
        "ILL": E.SICK_POINTS * (E.BOWL_HOLDS + 1), "SLEEK": E.SLEEK_LEADS, "KAREN": HEADS["karen"].couch_gives,
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("round", "A round", (
        "One of you leads: a cat, and the place it is played for. The other answers with a cat. The bigger number wins.",
        "The winner takes both cats home. They lie down at that place in the winner's house, and work for that house from now on.",
        "Then the other one leads. After {ROUNDS} rounds the house with more points wins.",
    ), (
        ("What if both numbers are the same?", "The cat that led wins."),
        ("Can I refuse to answer?", "No. But you may answer with a cat that loses."),
        ("Is it always good to win?", "No. Every cat you win at a bowl that is full makes your house sick."),
        ("What if the points are the same at the end?", "Nobody wins."),
    ), "test_a_round_as_the_wiki_tells_it"),
    ("places", "The three places", (
        "The couch gives no points. Each cat on it makes your cats {COUCH} better in every trick, when they lead and when they answer.",
        "The sunbeam gives {SUN} points for each cat in it.",
        "The bowl gives {BOWL} points for each cat, as long as no more than {HOLDS} eat there.",
    ), (
        ("Which cats does the couch make better?", "Every cat you play from then on."),
        ("Do the two cats we fight with already count?", "No. They lie down after the trick."),
        ("When are the points counted?", "All the time. The blue sign is what your house is worth now, and it can go down again."),
    ), "test_the_places_as_the_wiki_tells_it"),
    ("bowl", "Too many at the bowl", (
        "With {MANY} cats at the bowl everybody there is sick. Then each of them costs {SICK} point and gives nothing: {FULL} points become {ILL}.",
        "So lose a trick for the bowl when theirs is full. They have to take both cats home.",
    ), (
        ("How do they get well?", "At once, when few enough are left at the bowl. Some cats can move others away."),
        ("Does it get worse with more?", "Yes, by {SICK} point for each cat."),
        ("Can I lead for my own full bowl?", "Yes, with a cat you expect to lose."),
    ), "test_too_many_at_the_bowl_as_the_wiki_tells_it"),
    ("breeds", "The four breeds", (
        "A Sleek cat is {SLEEK} better when it leads.",
        "A Fluffy cat is too heavy to take. When it loses, it lies down in its owner's house, at the place they fought for.",
        "When a Scrappy cat leads, the smaller number wins.",
        "A Sneaky cat leads under a blanket. You see the place, and not the cat, until you have answered.",
    ), (
        ("What does the breed do when the cat answers?", "Only Fluffy counts then. The other three matter when the cat leads."),
        ("Does my couch help my Scrappy cat when it leads?", "No, it is in the way: it makes the number bigger."),
        ("What if a Scrappy lead and the answer have the same number?", "The cat that led wins, as always."),
        ("Can I tell who is under the blanket?", "Only that it is Sneaky. With Gary at the head of your house you see who it is."),
    ), "test_the_breeds_as_the_wiki_tells_it"),
    ("powers", "Powers", (
        "Every cat can do one thing no other cat can. A cat works for the house it lies in, whoever played it, so it can pay to lose a bad one to them.",
        "First comes what a cat does when it wins or loses. Then the loser's cat lies down, then the winner's. Then comes what they do when they lie down.",
    ), (
        ("Does the Brigadier stop everything the other cat does?", "He stops what it does in this trick. What it does later, by lying in a house, still works. So does its breed."),
        ("Where does a stolen cat lie down?", "At the same place, in your house."),
        ("Where is a cat that has run off?", "Gone for this match. It counts for nobody."),
        ("Must I use a power that asks me?", "Where it says “may”, no. The big button then says “Take nobody” or the like."),
    ), "test_powers_as_the_wiki_tells_it"),
    ("hand", "Your hand", (
        "You start with {HAND} cats. After {HALF} rounds you get {MORE} more.",
        "A deck is {DECK} different cats, so {LEFT} of them stay in the basket, unless another cat brings them.",
    ), (
        ("Can I keep a cat for later?", "Yes. You get one cat more than there are rounds, so one of them is never played. It counts for nothing."),
        ("What if a cat came back to my hand?", "Then you have one more to choose from."),
        ("Do I see their cats?", "Their hand sits behind the hedge. You see who it is only with Gary or Gary Junior in your house, or when a cat went back to their hand."),
    ), "test_your_hand_as_the_wiki_tells_it"),
    ("heads", "Heads of the house", (
        "Every deck has a cat at the head of the house. It is never played, and its rule holds for the whole match.",
    ), (
        ("Does Karen count the couch twice for powers too?", "She makes each cat on it give {KAREN}. What a cat adds by its own words is not doubled."),
        ("With Sir Reginald Loafington, where does my cat lie when it loses?", "In your sunbeam, when that is what you fought for. The winner's cat lies in theirs."),
        ("The Prima Donna wins against Greg. Who leads?", "She does."),
    ), "test_heads_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "A row of signs under a cat says what it does, from left to right: first when or where, then what. Point at them, or rest a finger on them, to read it in words.",
        "When: {{rosette}}it wins, {{torn}}it loses, {{arrow}}it leads, {{nap}}it lies down, {{behind}}your house has fewer points than theirs.",
        "Where: {{sofa}}the couch, {{sun}}the sunbeam, {{dish}}the bowl, {{quilt}}the hand. Behind a hedge it is their house: {{sofa:theirs}}their couch, {{head:theirs}}a cat of theirs. "
        "With an arrow somebody goes there: {{quilt:to}}back to the hand. With a plus {{sofa:also}}it counts there as well, and with a cross {{sofa:theirs none}}it helps nobody.",
        "How much: {{plate:+{SUN}}}on blue it is points, {{brass:+{SLEEK}}}on brass it is how much better in a trick, {{gift:+{SLEEK}}}with a bow it is for the next cat, "
        "{{room:{ROOM}}}on the bowl it is how many can eat there. {{plate:{SUN} each}}A small cat at the number means for each cat.",
        "Who: {{head}}one of your cats, {{friend}}one out of the basket, {{steal}}one of theirs comes over, {{off}}one runs off, {{on}}they run on to the next place, "
        "{{swap}}all at that place change houses, {{both}}it eats in both houses, {{home}}it stays with its owner.",
        "And: {{signpost}}you say where, {{peek}}you see their hand, {{peek:quilt}}they see yours, {{secret}}nobody is told the place, {{hushed}}the other cat's power does nothing.",
        "In a trick: {{tag:{ROOM}}}how good a cat is now. The four breeds: {{swift}}Sleek, {{heavy}}Fluffy, {{alley}}Scrappy, {{masked}}Sneaky. {{high}}The bigger number wins, "
        "or {{low}}the smaller, when a Scrappy cat leads. {{brass:=}}The numbers are the same: the cat that led wins. {{beats:{BOWL}/{FULL}}}Your cat beats {BOWL} of the {FULL} cats they may answer with.",
        "At a place: {{points:{BOWL}}}the points it gives now, {{helps:+{COUCH}}}how much better the couch makes the cats of its house, {{mouths}}how many eat at the bowl and how many it holds, "
        "{{ring}}the place this trick is for.",
        "Beside a house: {{points:{FULL}}}all its points, {{deeds:+{SUN}}}those of them that come from what cats do. By your hand: {{basket:{ROOM}}}how many cats still come to it, {{clock}}how far the match is.",
        "While you hold a cat over a place: {{ticket:+{SUN}}}what it brings, green when that is good for you and {{ticket:{ILL}}}red when it is not. "
        "When you lead, that is what you can count on, and on their side what their best answer brings them: you do not know who comes. {{ticket:~+{BOWL}}}Against a cat under a blanket it is what it mostly brings. "
        "{{rosette}}If you win the trick, {{torn}}if they do, {{head:?}}you choose something then, {{head:? theirs}}they choose.",
    ), (
        ("Why do the signs beside a fight go pale?", "This time they do not come true: a cat that wants to win has lost, or lies at another place."),
        ("Why does a cat of theirs show other signs than mine?", "Its words are told to you. Your Landlord counts the cats on their couch, and theirs counts the cats on yours."),
    ), "test_the_signs_as_the_wiki_tells_it"),
)

_ROUND, _PLACES, _BOWL, _BREEDS, _POWERS, _HAND, _HEADS, _SIGNS = (_RULES + section[4] for section in MANUAL)
# term, sentence, the test that plays it
GLOSSARY = (
    ("Lead", "Play the first cat of a round, and say for which place.", _ROUND),
    ("Answer", "Play the second cat of a round. The place is already known.", _ROUND),
    ("Trick", "The two cats of a round. The winner takes both home.", _ROUND),
    ("Couch", "Each cat on it makes your cats {COUCH} better. No points.", _PLACES),
    ("Sunbeam", "{SUN} points for each cat in it.", _PLACES),
    ("Bowl", "{BOWL} points for each cat, up to {HOLDS} cats. With more, all are sick.", _BOWL),
    ("Sick", "Too many ate at the bowl. Each costs {SICK} point until there are few enough.", _BOWL),
    ("Better", "Its number is that much bigger in a trick.", _PLACES),
    *((breed.capitalize(), BREED_TEXT[breed], _BREEDS) for breed in E.BREEDS),
    ("Runs off", "Leaves the house, and is gone for this match.", _POWERS),
)


def _key(name: str) -> schema.CardKey:
    return schema.CardKey(module="src.cards.cats.house", name=name)


def build() -> schema.WikiPayload:
    numbers = constants()
    cats = sorted(CATS.values(), key=lambda c: (E.BREEDS.index(c.breed), -c.number, c.name))
    cards = [render.card(_key(c.name).module, c.name, rules_text=c.power.says, cost=None, type_line="Cat", face_stats={"Number": c.number},
                         icons=[c.breed.capitalize()], flavor=c.flavor, art=f"cat:{c.key}", group=c.breed.capitalize()) for c in cats]
    cards += [render.card(_key(h.name).module, h.name, apart=True, rules_text=h.says, cost=None, type_line="Head of the house", flavor=h.flavor,
                          art=f"cat:{h.key}", group=HEADS_GROUP) for h in HEADS.values()]
    return schema.WikiPayload(
        game="cats", title="Cats", rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _RULES + proof, questions) for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[_word(numbers, term, sentence, proof) for term, sentence, proof in GLOSSARY],
        cards=cards,
        decks=[render.deck(d.name, {_key(c.name): 1 for c in d.cats}, line=f"{d.line} {d.head.name}: {d.head.text}", art=f"cat:{d.head.key}")
               for d in DECKS.values()],
    )


def _word(numbers: dict[str, object], term: str, sentence: str, proof: str) -> schema.GlossaryEntry:
    if term.lower() in BREED_TEXT:  # its words are the board's, their numbers filled in from the rules already
        return schema.GlossaryEntry(term=term, icon=None, sentence=sentence, proof=proof)
    return render.glossary_entry(numbers, term, sentence, proof)
