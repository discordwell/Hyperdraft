"""The Cats wiki: the rules with their small questions, the words, the forty cats and the six heads with their pictures,
and the six decks.

`build()` reads the rules (`src/engine/cat_house.py`) and the cats (`src/cards/cats/house.py`). Every number comes through
a `{NAME}` slot out of `constants()`; `tests/table/test_cats_rules.py` plays what the manual says.
"""
from __future__ import annotations

from src.cards.cats.house import BREED_TEXT, CATS, DECKS, HEADS
from src.engine import cat_house as E

from . import render, schema

_RULES = "tests/table/test_cats_rules.py::"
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
        "WIDE": _WORDS[E.BOWL_HOLDS + next(h.room for h in HEADS.values() if h.name == "Princess Mayhem the Third")],
        "MORE_ROOM": next(c.power.adds.room for c in CATS.values() if c.name == "Sergeant Snuggles"), "LESS_ROOM": -next(c.power.adds.room for c in CATS.values() if c.name == "Hairball"),
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("round", "A round", (
        "One of you leads: a cat, and the place it is played for. The other answers with a cat. The bigger number wins.",
        "The winner takes both cats home. They lie down at that place in the winner's house, and work for that house from now on.",
        "Then the other one leads, whoever won. After {ROUNDS} rounds the house with more points wins.",
    ), (
        ("What if both numbers are the same?", "The cat that led wins."),
        ("Can I refuse to answer?", "No. But you may answer with a cat that loses."),
        ("Is it always good to win?", "No. Every cat you win at a bowl that is full makes your house sick.",
         "do i have to win every round"),
        ("What if the points are the same at the end?", "Nobody wins.",
         "a draw", "same points at the end",
         "same score after the last round who wins", "both have the same points"),
        ("How do I win a round?", "Drag a cat onto a place. The bigger number wins, and both cats lie down at that place in the winner’s house. When a Scrappy cat leads, the smaller"
         " number wins.",
         "how do i attack", "how do i beat their cat", "who wins the round", "who gets the cats", "how do i play a cat", "how to get their cats",
         "can cats fight",
         "how do i win the bowl", "how do i win the couch", "how do i win the sunbeam",
         "how do i steal a cat", "how do i take his cat"),
        ("Why did my cat lose?", "Its number was smaller. Or a Scrappy cat led, and then the smaller number wins. Or it answered a cat with the same number: then the one that led "
         "wins. Or the other cat’s power decided it.",
         "why did i lose the round", "i had the bigger number and still lost", "why did the smaller number win", "the smaller number won",
         "same number but they won", "why did they win",
         "i had the bigger number and they still won", "mine was higher and they won the trick",
         "why did he win the round with a lower cat", "he won with a smaller number"),
        ("Where did my cat go?", "To the place you played for, in the house of the winner: whoever wins a round takes both cats home. A cat of yours that loses comes home all the same if it is Fluffy, if it is [Crumpet], or out of the sunbeam with Sir Reginald Loafington at the head of your house. The Alley Phantom comes back to your hand, and the cat that beats Knives runs off for good.",
         "why did my cat go to their house", "why did they keep the cat that lost", "where did my cat go after i lost", "they took my cat",
         "they kept my cat", "my cat is gone",
         "why did my cat go home with him", "why is my cat in his house"),
        ("Which cat can I play?", "Any cat of your hand. It costs nothing, and each of you plays one in every round.",
         "why cant i play two cats", "can i play more than one cat", "what does a cat cost", "why cant i play this cat",
         "can i play two cats"),
        ("Why can’t I choose the place?", "Whoever leads names it. When you answer, your cat goes to the place that is lit.",
         "why cant i choose where my cat goes", "why cant i play it there", "choose where the cat lies",
         "why cant i pick where the cats go"),
        ("Who leads the next round?", "You and they in turn, whoever won. Greg leads after each round he loses, and The Prima Donna leads again when she wins. A yellow arrow in the "
         "middle says that you lead. With a hedge under it, they do.",
         "why do they get to start this round", "how do i go first again", "who begins the round", "why is it their turn again", "why do they lead twice",
         "who goes first each round", "who starts the round", "does the winner lead"),
        ("How many rounds are there?", "There are {ROUNDS}. After the last one, the house with more points wins.",
         "how many rounds", "how long is a match", "when is the match over"),
        ("Can my cats attack?", "No, and nobody is hurt here. Play a cat for a place, and they answer with one. The bigger number wins, and the winner takes both cats home.",
         "why cant my cat fight", "can cats hurt each other"),
        ("How do I block?", "There is nothing to block: nobody attacks your house. To keep a place from them, win the round that is played for it. You need not win it if two "
         "more cats at their bowl make them sick.",
         "protect my cats", "defend my house"),
        ("Why do the cats of my hand lie down?", "They would lose against the cat that leads now. Those that sit up would win. You can play one that lies down all the same, and if all do you have to: take the "
         "one you mind losing least. A Fluffy cat comes home to you, and some do something good when they lose.",
         "all my cats are lying down", "can i play a cat that is lying down", "why cant i play a cat that lies down", "my whole hand is asleep", "the cats in my hand are lying down what now",
         "all my cats lie down and wont get up", "my cats turn their back", "some cats in my hand sit and others lie", "none of my cats can win",
         "i can not win this round what now"),
    ), "test_a_round_and_the_three_places"),
    ("places", "The three places", (
        "The couch gives no points. Each cat on it makes your cats {COUCH} better in every round, when they lead and when they answer.",
        "The sunbeam gives {SUN} points for each cat in it.",
        "The bowl gives {BOWL} points for each cat, as long as it has room for them all: for {HOLDS}, if no cat changes that.",
    ), (
        ("Which cats does the couch make better?", "Every cat you play from then on."),
        ("Do the two cats we fight with already count?", "No. They lie down after the round."),
        ("When are the points counted?", "All the time. The blue sign is what your house is worth now, and it can go down again."),
        ("How do I get points?", "From cats that lie in your house: {SUN} for each in the sunbeam, {BOWL} for each at the bowl while they are not too many. Some cats bring points "
         "by themselves. The numbers on the cats give none.",
         "how to get more points", "do the numbers on the cats count as points", "what gives points", "get a higher score", "score"),
        ("Do cats on the couch give points?", "No. They make your cats {COUCH} better each, or {KAREN} with Karen at the head of your house, so that you win more rounds. Two cats turn a couch into points: Mittens McSophisticated on it, and The Landlord, who counts the cats on theirs.",
         "cats on the couch and no points why", "what is the couch for", "why no points for the couch",
         "won the sofa but my points stay the same", "the couch gave me nothing"),
        ("How do I make my cats stronger?", "Get cats onto your couch: each makes every cat you play {COUCH} better, or {KAREN} with Karen at the head of your house. Lead with Sleek cats, which are {SLEEK} better then.",
         "how do i make my cats numbers higher", "make my cats better", "higher numbers on my cats", "my cats are too weak"),
        ("Why has my cat another number now?", "The couch, the breed and the cats in your house change it from round to round. With The Yowling Stranger in your house all your cats are worse. "
         "Rest the mouse on the cat, or a finger, and it says what counts.",
         "why is my cat weaker than last round", "the number on my cat changed", "my cat got weaker",
         "my cat was 11 now its 14", "the number went up by itself",
         "all my cats are worse", "why are all my cats weaker"),
    ), "test_a_round_and_the_three_places"),
    ("bowl", "Too many at the bowl", (
        "With {MANY} cats at the bowl everybody there is sick. Then each of them costs {SICK} point and gives nothing: {FULL} points become {ILL}.",
        "So lose a round for the bowl when theirs is full. They have to take both cats home.",
    ), (
        ("How do they get well?", "At once, when few enough are left at the bowl. Some cats can move others away."),
        ("Does it get worse with more?", "Yes, by {SICK} point for each cat."),
        ("Can I lead for my own full bowl?", "Yes, with a cat you expect to lose."),
        ("Why are my cats sick?", "More eat at your bowl than it holds: {HOLDS}, unless a cat or the head of your house changes that. Two Dinners in their house counts at yours too. As long as that is so, each costs you {SICK} point. "
         "They are well again as soon as few enough eat there: move one, send one away, or let Doctor Naptime come home.",
         "why did i lose points at the bowl", "the bowl turned green", "bowl says minus", "minus points", "green cats",
         "what happens with five cats at the bowl", "too many cats at the bowl",
         "why are my cats green and minus 5", "my bowl costs me points", "get my cats well again",
         "five at my bowl but i see only four", "one more cat at my bowl",
         "why did my cat get sick", "why are they sick"),
        ("How many cats can eat at a bowl?", "As a rule {HOLDS}, or {WIDE} with Princess Mayhem the Third at the head of the house. At the bowl where Sergeant Snuggles eats there is room for {MORE_ROOM} more, and where [Hairball] eats for {LESS_ROOM} fewer: with both there it is as if neither were. The row of dots under the bowl shows how many eat there.",
         "how many cats can eat", "can i make my bowl bigger", "bigger bowl", "how many fit at the bowl", "how many can eat with hairball and sergeant snuggles", "hairball and snuggles at the same bowl",
         "little circles under the food bowl", "the dots under the bowl"),
    ), "test_a_round_and_the_three_places"),
    ("breeds", "The four breeds", (
        "A Sleek cat is {SLEEK} better when it leads.",
        "A Fluffy cat is too heavy to take. When it loses, it lies down in its owner's house, at the place they fought for.",
        "When a Scrappy cat leads, the smaller number wins.",
        "A Sneaky cat leads under a blanket. You see the place, and not the cat, until you have answered.",
    ), (
        ("What does the breed do when the cat answers?", "Only Fluffy counts then. The other three matter when the cat leads."),
        ("Does my couch help my Scrappy cat when it leads?", "No, it is in the way: it makes the number bigger."),
        ("What if a Scrappy lead and the answer have the same number?", "The cat that led wins, as always."),
        ("Can I tell who is under the blanket?", "Only that it is Sneaky. The small faces beside it are the cats it may be. The bigger number wins as always, and after your answer you see who it "
         "was. With Gary at the head of your house, or Gary Junior in it, you see who it is.",
         "cant see what cat they played its under a blanket", "what is the cat with the blanket", "cat under a blanket",
         "what is under the blanket", "who is under the blanket", "the small faces beside the blanket"),
        ("What are the four breeds?", "A small sign on each cat says it. Sleek is better when it leads. Fluffy comes home when it loses. When Scrappy leads, the smaller number wins. "
         "Sneaky leads under a blanket.",
         "what do the four colors of cats mean", "what kinds of cats are there", "the small sign on a cat", "what is a breed",
         "what is a sneaky cat", "what is a sleek cat", "what is a fluffy cat", "what is a scrappy cat", "cat with a burglar mask icon"),
        ("Why did I not get the cat I beat?", "It is Fluffy, and too heavy to take: it lies down in its owner’s house though it lost. Your own cat comes home to you as always.",
         "i won but they kept their cat", "their cat went back to them", "why did their cat go home when i won", "i won why is their cat back at their house", "i beat the fluffy one and did not get it"),
        ("Why is the sign of my cat pale?", "Its breed does not count now. A Sleek, a Scrappy or a Sneaky cat has its strength only when it leads, and now it answers. A Fluffy cat’s counts "
         "either way.",
         "why is the +2 on my cat greyed out", "the plus is grey", "the sign on my cat is faded"),
    ), "test_the_four_breeds"),
    ("powers", "Powers", (
        "Every cat can do one thing no other cat can. A cat works for the house it lies in, whoever played it, so it can pay to lose a bad one to them.",
        "First comes what a cat does when it wins or loses. Then the loser's cat lies down, then the winner's. Then comes what they do when they lie down. "
        "What the winner may choose comes last, when both lie there. Only the place that Mister Whiskers picks comes before.",
    ), (
        ("Where does a stolen cat lie down?", "At the same place, in your house."),
        ("Where is a cat that has run off?", "Gone for this match. It counts for nobody. Maximum Carnage drives everyone off the couch he lands on, and the cat that beats Knives runs off. The "
         "clock at the top of the table shows whose power it was.",
         "all my cats ran off the couch", "the cats ran away",
         "they threw my cat out", "my cat was chased away", "my cat left the house",
         "threw my cat out on the grass",
         "one of my cats just ran off the couch", "a cat walked off the couch",
         "i won and my cat is gone"),
        ("Must I use a power that asks me?", "Where it says “may”, no. The big button then says “Take nobody” or the like."),
        ("When does the power of my cat happen?", "The first sign under it says when: a rosette when it wins, a torn one when it loses, an arrow when it leads, a sleeping cat when it lies down. "
         "With a place, it works while it lies there.",
         "my cat has a power when does it happen", "my cats power didnt do anything", "why did the power not work", "the power did nothing",
         "what does my cat do"),
        ("Why did their score jump?", "Both cats of a round count at once, and what they do can bring more. The clock at the top of the table shows it again.",
         "their score went up by 7 in one go what happened", "why did they get so many points", "lost the round but got 4 points",
         "where did the points come from"),
        ("Why did the cats change houses?", "A power did it. Princess Mayhem the Fourth trades every cat at the place she wins, once two of her own house lie there, The Cat Burglar takes one of theirs, and The Bedraggled Earl may send both cats of a round he wins to eat at the other house.",
         "all the cats in the sun swapped sides", "they took a cat out of my house", "my cats are in their house", "cats swapped"),
        ("Does a cat use its power again when it is moved?", "No. What it does when it lies down it does once, when it comes home from a round. Moved, stolen or traded to another house, it only counts where "
         "it lies now.",
         "does a stolen cat use its power", "kevin was moved and did nothing", "traded cats and their powers"),
        ("Does my cat work for them when they take it?", "Yes, for the house it lies in. What it does when it wins or loses, it did for you. What it does when it lies down, or by lying there, it does for "
         "them. So a cat that harms its house is best lost to them.",
         "they have my cat does its power still count for me", "does the power of a cat i won work for me", "whose cat is it now", "lose a bad cat to them",
         "my cat is in their house"),
    ), "test_every_cat_does_what_its_words_say"),
    ("hand", "Your hand", (
        "You start with {HAND} cats, and chance says who leads first. After {HALF} rounds you get {MORE} more.",
        "A deck is {DECK} different cats, so {LEFT} of them stay in the basket, unless another cat brings them.",
    ), (
        ("Can I keep a cat for later?", "Yes. You get one cat more than there are rounds, so one of them is never played. It counts for nothing.",
         "do cats left in my hand count at the end", "the last cat in my hand", "one cat is left over"),
        ("What if a cat came back to my hand?", "Then you have one more to choose from."),
        ("Do I see their cats?", "Their hand sits behind the hedge. You see who it is only with Gary or Gary Junior in your house, or when a cat went back to their hand.",
         "why cant i see their cat", "see their hand",
         "how do i know what he will play"),
        ("How do I get more cats?", "After {HALF} rounds {MORE} more come to your hand. Otherwise only a few cats bring one back to it.",
         "how do i get more cards", "how do i get more cats in my hand", "i have no cats left", "draw cards",
         "when do i get new cats"),
        ("How do I get a cat back?", "A cat that lies in a house stays there. Only a few powers bring one back to your hand, such as Midnight Pancake’s.",
         "how do i get my cat back", "take a cat back"),
    ), "test_nobody_is_ever_down_to_one_cat"),
    ("heads", "Heads of the house", (
        "Every deck has a cat at the head of the house. It is never played, and its rule holds for the whole match.",
    ), (
        ("Does Karen count the couch twice for powers too?", "She makes each cat on it give {KAREN}. What a cat adds by its own words is not doubled."),
        ("With Sir Reginald Loafington, where does my cat lie when it loses?", "In your sunbeam, when that is what you fought for. The winner's cat lies in theirs."),
        ("What is the sign beside the cat on my shelf?", "The rule of the cat at the head of your house. It holds for the whole match.",
         "box with a big eye under my cat top right", "the cat on the shelf", "the box with signs", "the cat at the top"),
    ), "test_every_head_does_what_its_words_say"),
    ("signs", "The signs", (
        "A row of signs under a cat says what it does, from left to right: first when or where, then what. Point at them, or rest a finger on them, to read it in words.",
        "When: {{rosette}}it wins, {{torn}}it loses, {{arrow}}it leads, {{nap}}it lies down, {{behind}}your house has fewer points than theirs.",
        "Where: {{sofa}}the couch, {{sun}}the sunbeam, {{dish}}the bowl, {{quilt}}the hand. Behind a hedge it is their house: {{sofa:theirs}}their couch, {{head:theirs}}a cat of theirs. "
        "With an arrow somebody goes there: {{quilt:to}}back to the hand. With a plus {{sofa:also}}it counts there as well, and with a cross {{sofa:theirs none}}it helps nobody.",
        "How much: {{plate:+{SUN}}}on blue it is points, {{brass:+{SLEEK}}}on brass it is how much better in a round, {{gift:+{SLEEK}}}with a bow it is for the next cat, "
        "{{room:{ROOM}}}on the bowl it is how many can eat there. {{plate:{SUN} each}}A small cat at the number means for each cat.",
        "Who: {{head}}one of your cats, {{friend}}one out of the basket, {{steal}}one of theirs comes over, {{off}}one runs off, {{on}}they run on to the next place, "
        "{{swap}}all at that place change houses, {{both}}it eats in both houses, {{home}}it stays with its owner.",
        "And: {{signpost}}you say where, {{peek}}you see their hand, {{peek:quilt}}they see yours, {{secret}}nobody is told the place, {{hushed}}the other cat's power does nothing.",
        "In a round: {{tag:{ROOM}}}how good a cat is now. The four breeds: {{swift}}Sleek, {{heavy}}Fluffy, {{alley}}Scrappy, {{masked}}Sneaky. {{high}}The bigger number wins, "
        "or {{low}}the smaller, when a Scrappy cat leads. {{brass:=}}The numbers are the same: the cat that led wins. {{beats:{BOWL}/{FULL}}}Your cat beats {BOWL} of the {FULL} cats they may answer with.",
        "At a place: {{points:{BOWL}}}the points it gives now, {{helps:+{COUCH}}}how much better the couch makes the cats of its house, {{mouths}}how many eat at the bowl and how many it holds, "
        "{{ring}}the place this round is for.",
        "Beside a house: {{points:{FULL}}}all its points, {{deeds:+{SUN}}}those of them that come from what cats do. By your hand: {{basket:{ROOM}}}how many cats still come to it, {{clock}}how far the match is.",
        "While you hold a cat over a place: {{ticket:+{SUN}}}what it brings, green when that is good for you and {{ticket:{ILL}}}red when it is not. "
        "When you lead, it goes from what you can count on to the best it may bring you, and on their side up to what their best answer brings them: you do not know who comes. {{ticket:~+{BOWL}}}Against a cat under a blanket it is what it mostly brings. "
        "{{rosette}}If you win the round, {{torn}}if they do, {{head:?}}you choose something then, {{head:? theirs}}they choose.",
    ), (
        ("Why do the signs beside a fight go pale?", "This time they do not come true: a cat that wants to win has lost, or lies at another place."),
        ("Why does a cat of theirs show other signs than mine?", "Its words are told to you. Your Landlord counts the cats on their couch, and theirs counts the cats on yours."),
        ("What is the window?", "Their house: their couch, their sunbeam and their bowl. Behind the hedge sit the cats of their hand.",
         "what is the window", "the hedge", "the ears behind the hedge", "where are their cats"),
    ), "test_the_page_shows_the_numbers_the_decks_and_the_signs_there_are"),
)

_ROUND, _PLACES, _BOWL, _BREEDS, _POWERS, _HAND, _HEADS, _SIGNS = (_RULES + section[4] for section in MANUAL)
# term, sentence, the test that plays it
GLOSSARY = (
    ("Lead", "Play the first cat of a round, and say for which place. You take turns at it, whoever won.", _ROUND),
    ("Answer", "Play the second cat of a round. The place is already known.", _ROUND),
    ("Round", "Each of you plays one cat. The winner takes both home.", _ROUND),
    ("Couch", "Each cat on it makes your cats {COUCH} better. No points.", _PLACES),
    ("Sunbeam", "{SUN} points for each cat in it.", _PLACES),
    ("Bowl", "{BOWL} points for each cat, up to {HOLDS} cats. With more, all are sick.", _BOWL),
    ("Sick", "Too many ate at the bowl. Each costs {SICK} point until there are few enough.", _BOWL),
    ("Better", "Its number is that much bigger in a round.", _PLACES),
    *((breed.capitalize(), BREED_TEXT[breed], _BREEDS) for breed in E.BREEDS),
    ("Runs off", "Leaves the house, and is gone for this match.", _POWERS),
    ("Next place", "After the couch comes the sunbeam, then the bowl, then the couch again.", _POWERS),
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
