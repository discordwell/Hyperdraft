"""The Kindling wiki: the rules with their small questions, the words, every creature with what it becomes, the six decks.

`build()` reads the core (`src/engine/kindling_core.py`) and the cards (`src/cards/kindling/`). Every number comes through a
`{NAME}` slot out of `constants()`; a card's text is made by `words.py` from what the card does, as on the table.
`tests/table/test_kindling_rules.py` plays what the manual says.
"""

from __future__ import annotations

from src.cards.kindling import BOOK, DECKS, words
from src.engine import kindling_core as C

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_RULES = "tests/table/test_kindling_rules.py::"
_MODULE = "src.cards.kindling.cards"
_CRYSTAL = max(len(c.lights) for c in BOOK.cards.values())
_FOE, _BLOW = BOOK.cards["skyfork"], BOOK.cards["chainhound"].attacks[0].hit  # who stands in the chapter of the signs, and what strikes it


def constants() -> dict[str, object]:
    return {
        "CANDLES": _WORDS[C.CANDLES], "BENCH": _WORDS[C.BENCH], "HAND": _WORDS[C.HAND], "DRAW": _WORDS[C.DRAW],
        "SMALL": _WORDS[1], "GROWN": _WORDS[2], "VAST": _WORDS[3], "GROWN_STEP": _WORDS[2 - 1], "VAST_STEP": _WORDS[3 - 1],
        "CRYSTAL": _WORDS[_CRYSTAL], "LIGHTS": _WORDS[len(C.LIGHTS)], "NAMED": f"{', '.join(C.LIGHTS[:-1])} and {C.LIGHTS[-1]}",
        "HEALTH": _FOE.health, "BLOW": _BLOW, "LEFT": _FOE.health - _BLOW, "ONE": 1, "RAGE": BOOK.cards["temper"].does[0].n, "GUARD": BOOK.cards["holdfast"].does[0].n,
        "BURN": next(d.n for a in BOOK.cards["cogbubble"].attacks for d in a.does if d.op == "burn"),
        "HAUNTS": " ".join(f"{{{h.name.lower()}}}{h.name}: {words.haunt(h)[0].lower()}{words.haunt(h)[1:]}" for h in BOOK.haunts.values()),
        "DECK": len(DECKS["storm"].cards), "COPIES": _WORDS[max(n for d in DECKS.values() for n in d.counts.values())],
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("feeding", "Feeding", (
        "Once a turn you may burn a card from your hand at one of your creatures. The card is used up, and its light stays in the creature.",
        "There are {LIGHTS} lights: {NAMED}. Every card gives one, and a crystal gives {CRYSTAL}.",
    ), (
        ("Which cards can I burn?", "All of them. A card you burn does nothing else."),
        ("Which light does a card give?", "The one on the round sign at its lower left corner. A crystal has {CRYSTAL} of them.",
         "what light does a card give when i feed it", "the light of a card", "where do i see the light of a card", "which light is in a card", "what do the round signs on the cards mean"),
        ("Can I feed a creature on the bench?", "Yes, and one you have only just laid."),
        ("How many lights can one creature hold?", "As many as you give it.",
         "too many lights", "how many cups"),
        ("How does a creature lose its lights?", "By stepping back, and by cards that take them. The newest goes first.",
         "it went to the back and lost its light", "why did my creature lose its light", "where did my light go",
         "how do i put out his lights", "take his lights away"),
        ("Why can I only feed one card a turn?", "A side feeds one card or one ghost a turn. Some cards and places give you one more.",
         "it only lets me burn one card", "burn a second card", "feed two cards", "cant burn another card", "one card a turn",
         "how many lights can i play a turn", "how many cards can i feed a turn"),
        ("Can I feed any colour?", "Yes, any card to any creature. But to grow it needs the lights of the shadow behind it.",
         "can i use any color", "does the color matter", "which color", "wrong colour"),
        ("Where do I get a light of one colour?", "From a card or a ghost that shows it. A shadow whose lights are not in your deck is one you will not reach.",
         "where do i get the blue drop", "i need a rain light", "get a sun light", "get a leaf", "find the missing color", "get the moon"),
        ("How do I feed a creature?", "Drag a card of your hand onto it and let go. If the card could also be played on that creature, you are asked which you mean. The card is gone, and its light stays in the creature.",
         "how do i feed", "how do i burn a card", "how do i give it a light"),
    ), "test_feeding_as_the_wiki_tells_it"),
    ("growing", "Growing", (
        "The larger forms are in no deck. The shadows on the wall are what your creature can become.",
        "When it holds all the lights a shadow wants, it can step into it. It keeps its lights, and it keeps its damage.",
    ), (
        ("When can a creature not grow?", "In the turn it came, and a second time in one turn.",
         "why cant it grow", "cups are full but it wont grow", "it has all the lights and does not grow", "why wont it evolve", "grow twice in one turn",
         "i just put him down why cant he grow", "he came this turn and cannot grow",
         "why did my creature not grow"),
        ("Can it grow on the bench?", "Yes."),
        ("Does growing heal it?", "No, its damage stays. But the larger form has more health in all, so more is left before it falls.",
         "is it healed when it grows",
         "does he heal when he evolves", "full health after growing", "is the damage gone when it grows", "does damage go away when he evolves", "does growing remove the damage", "is he healthy again when he evolves", "does the damage stay when it grows"),
        ("Must I draw the card of the larger form first?", "No. The larger forms are in no deck and never come to your hand. Any creature that holds the lights of a shadow behind it can become that form.",
         "do i need to draw the big dragon card first", "do i need the big card in my hand", "where is the card of the big one", "why do i never draw a big creature", "are there big creatures in my deck"),
        ("Must I have exactly those lights?", "At least those. More do no harm."),
        ("Can every creature grow?", "No. One with no shadow behind it stays as it is."),
        ("How does a creature grow?", "Feed it until it holds every light the shadow behind it wants. Then press the shadow, or drag the creature onto it.",
         "how do i grow my creature", "make my creature bigger", "evolve", "upgrade a creature", "become the shadow", "how does my creature get larger",
         "my creature suddenly turned into another one", "it changed into something bigger",
         "turned into a knight with a spear", "my chick turned into something"),
        ("What are the shadows on the wall?", "What your creature can become. The cups at a shadow are the lights it wants, and a full cup is one your creature has.",
         "the shadow behind my creature", "the big coloured shadow", "the dark shapes on the wall", "shadow on the wall",
         "what is the big creature behind mine",
         "which light do i need", "which lights does it need"),
        ("Does a creature get smaller when it loses its lights?", "No, a form stays, whatever lights are taken. But then it may lack the lights to attack or to step back. Only cards that say so make it smaller.",
         "does it shrink without lights", "they took all its lights", "lights gone what now", "does the form go away when i give away the lights"),
    ), "test_growing_as_the_wiki_tells_it"),
    ("candles", "The candles", (
        "You have {CANDLES} candles. When a creature of yours falls, some go out: {SMALL} for a small one, {GROWN} for a grown one, {VAST} for a "
        "vast one. With none left, you have lost.",
        "One also goes out when you are attacked while your front is empty, and one at the start of each of your turns while your deck is empty.",
    ), (
        ("Does it matter how my creature falls?", "No. A burn, a power or its own attack counts just the same. Only when a Mirewyrm swallows it does no candle go out."),
        ("Can a candle burn again?", "Only when a card says so.",
         "light a candle again", "get a candle back", "relight a candle"),
        ("What if both sides have none left?", "Whoever’s turn it is has won, so mostly the one who attacked.",
         "both on the last candle and both die who won", "both fall at the same time", "is there a draw"),
        ("Why did I lose more than one candle?", "For a small creature that falls {SMALL} goes out, for a grown one {GROWN}, for a vast one {VAST}.",
         "why did i lose two candles", "lose 2 candles for one creature", "three candles went out", "why did so many candles go out",
         "two candles went out why two",
         "my creature died and 2 candles went out"),
        ("Why did a candle go out?", "A creature of yours fell, or you were attacked with nobody in front, or your turn began with an empty deck.",
         "how do candles go out", "a candle went out and nobody attacked", "candle went out by itself", "what are the candles", "what are the candles for"),
        ("How do I win?", "Put out their {CANDLES} candles. When a creature of theirs falls, some go out: {SMALL} for a small one, {GROWN} for a grown one, {VAST} for a vast"
         " one. One also goes out when you attack while nobody stands in front on their side.",
         "what are the candles for", "do i lose when all my candles are out",
         "are the candles our lives", "is a candle a life",
         "do i lose when they are all out"),
    ), "test_the_candles_as_the_wiki_tells_it"),
    ("attacking", "Attacking", (
        "The creature in front attacks the one across from it, and that ends your turn.",
        "A small creature attacks for free. A larger one must hold as many lights as the attack asks for, of any kind. It uses none of them up.",
    ), (
        ("Does the other one hit back?", "No, unless a card says so.",
         "do they hit back when i attack", "do i take damage when i attack"),
        ("What if their front is empty?", "Then a candle goes out.",
         "nobody in front of them", "attack an empty front"),
        ("Does damage left over go on to somebody else?", "No."),
        ("Can I attack in the first turn of the match?", "No. The other side is the first who can."),
        ("Can a creature attack in the turn it came?", "Yes, if it is in front."),
        ("Does attacking use up its lights?", "No, unless the attack itself says that it loses some.",
         "does the attack cost lights", "do i lose the lights when i attack", "lights are used up"),
        ("Can I attack more than once a turn?", "No. One attack, and your turn is over.",
         "attack twice", "two attacks",
         "why can he attack twice"),
        ("Why can't I attack?", "Only the one in front attacks, and only with the lights its attack asks for. Nobody attacks in the first turn of the match, or while asleep.",
         "why cant my creature attack", "the big one cant attack", "it has an attack but i cant use it", "dragon has an attack but i cant use it",
         "the paw is grey", "attack does not work", "not enough lights to attack",
         "why cant i attack on my first turn", "attack does not work in the first turn", "why cant my <small|grown|vast> attack"),
        ("Why did my turn end?", "An attack ends your turn. Do everything else first.",
         "my turn ended after i attacked", "turn just ended after i hit him", "turn is over after attacking", "attack and then play a card",
         "can i do something after attacking",
         "i attacked and then it wouldnt let me play my other cards", "cant play cards after the attack"),
        ("Why did my attack do less than it says?", "Something takes damage off each attack against that creature: a shield, a haunt, its own power or a place.",
         "my attack did so little", "attack did less damage", "my attack did nothing", "damage is lower"),
        ("Who fights whom?", "Only the two in front. Those on the bench wait.",
         "why dont the ones at the back fight", "the bench does not attack", "can the bench attack", "who attacks whom", "who gets hit",
         "attack the ones behind",
         "why cant the little ones at the back attack", "only one of mine attacks"),
        ("How do I attack?", "Drag your creature in front onto theirs. A small one attacks for free, a larger one when it holds as many lights as its attack asks for. It ends "
         "your turn, so do it last.",
         "how do i strike", "make my creature fight"),
        ("Why is a paw grey?", "The creature does not hold the lights that attack asks for. Each dot under the paw is one of them, gold when it is there. Feed the creature until "
         "all are gold.",
         "the paw is greyed out", "the grey paw", "the bigger paw number is grey", "how do i use the stronger attack", "how do i get the bigger attack",
         "second attack is grey"),
        ("Why did their attack do more than it says?", "Something adds to it: the haunt Claw, Temper, a place, or a creature beside it, as Ringmistress does for small ones. And some attacks grow, with "
         "their lights, their hand or the ghosts there.",
         "why did he hit for so much", "why did they hit so hard", "attack did more damage", "how did he do so much damage"),
    ), "test_attacking_as_the_wiki_tells_it"),
    ("bench", "In front, and on the bench", (
        "One creature stands in front, and up to {BENCH} wait on the bench. You lay small creatures from your hand, as many as there is room for.",
        "Once a turn the one in front may step back, and one from the bench comes forward. That costs it its newest lights: none for a small "
        "one, {GROWN_STEP} for a grown one, {VAST_STEP} for a vast one.",
    ), (
        ("What if the one in front falls?", "You choose who comes forward. It costs nothing, and you can still step back in your turn.",
         "my creature died who comes next",
         "who comes to the front", "it asks who comes to the front what do i do",
         "what happened to mine in front", "i have to choose who comes to the front",
         "what do i do when my front one dies", "my front creature died"),
        ("And if my bench is empty?", "Then your front is empty until you lay a creature. It goes straight there.",
         "what happens if i have nobody in front", "no creatures left", "nobody on the bench"),
        ("Can I step back without the lights for it?", "No."),
        ("Is the bench safe?", "Not from everything. Some attacks and powers reach it, and say so."),
        ("How do I change who stands in front?", "Drag one from the bench onto the one in front, once a turn.",
         "swap the creature in front", "switch the front creature", "step back", "retreat", "bring another one forward", "put my creature on the bench",
         "change places",
         "swap the one in front with one from the back", "get the one in front out of there"),
        ("Why can't it step back?", "It is asleep or held, one has stepped back this turn already, or it holds too few lights: a grown one leaves {GROWN_STEP}, a vast one {VAST_STEP}.",
         "cant swap the one in front", "cannot step back", "cant retreat", "cant change the front", "my <small|grown|vast> cant step back", "why cant <small|grown|vast> go back to the bench"),
        ("How many creatures can I have?", "One in front and {BENCH} on the bench.",
         "cant put any more creatures down", "no more room for a creature", "bench is full", "how many creatures fit on the bench",
         "cant lay another creature",
         "it wont let me put down another one", "no room for another creature"),
        ("How do I block?", "Nobody blocks here: an attack hits the creature in front. Put one there that can take it, and let a hurt one step back to the bench.",
         "protect my creature", "defend my creature"),
        ("Can I change who is in front twice in one turn?", "You step back once a turn. What a card or a power brings to the front does not count: Slip Away, Changing of the Guard and Capelet do it besides, "
         "and cost no light.",
         "already stepped back this turn", "step back a second time", "change the front twice", "swap again this turn"),
    ), "test_the_bench_as_the_wiki_tells_it"),
    ("ghosts", "Ghosts", (
        "What falls leaves a ghost on the table. You may feed it to a creature instead of a card, and so may the other side.",
        "It gives as many lights as the creature was large: {SMALL}, {GROWN} or {VAST}. And it leaves its haunt, a small power that stays for good.",
        "Whoever lost the creature draws a card.",
    ), (
        ("Does a ghost count as the card I may feed in a turn?", "Yes. With The Wake or Dreamthief’s power you can feed one besides."),
        ("How long does a ghost stay?", "Until somebody feeds it to a creature."),
        ("Can one creature carry several haunts?", "Yes. The same one twice counts twice, and all of them stay when it grows.",
         "ate two of the same ghost does it count twice", "two times claw", "two of the same haunt"),
        ("What happens to the haunts when it falls?", "They are gone. Its ghost leaves only its own."),
        ("Why did my creature come back into my hand?", "Its own power brings it back when it falls. It leaves no ghost then, and your candle goes out all the same.",
         "bird died and its card is back in my hand", "the card of my dead creature is in my hand"),
        ("How do I use a ghost?", "Drag it onto one of your creatures. That is your feeding for this turn: it leaves its lights and its haunt.",
         "what is a ghost for", "what do i do with a ghost", "feed a ghost", "take their ghost",
         "what does a ghost give",
         "what is a haunt good for", "what does a haunt do"),
        ("Can I feed their ghost to my creature?", "Yes, a ghost of either side, as your feeding for this turn. Then they cannot feed it to theirs any more. After their attack your turn comes first.",
         "can i eat the ghost on their side", "take the ghost of the enemy", "whose ghost is it", "can they eat my ghost",
         "how do i stop him feeding my ghost", "should i feed the ghost"),
    ), "test_ghosts_as_the_wiki_tells_it"),
    ("charms", "Charms and places", (
        "A charm does what it says and is used up. Play as many in a turn as you like.",
        "A place lies on the table and counts for both sides, until somebody lays another.",
    ), (
        ("Can I lay the same place again?", "Not while it lies there."),
        ("What are crystals for?", "To be fed. By themselves they do nothing."),
        ("Why can't I play this card?", "It would do nothing now, such as a charm that heals while nobody is hurt. Or it is a creature and your bench is full. You can still feed it.",
         "card in my hand is dark", "my card is grey", "card does nothing", "cant play my charm", "why is my card dark",
         "why cant i play my creature", "why cant i lay my creature"),
        ("How do I heal a creature?", "With cards that say they heal, or with a ghost whose haunt does. Stepping back and growing heal nothing.",
         "how to heal", "get health back", "heal my creature", "does the bench heal"),
        ("What is a card without a heart and a paw?", "A charm or a place, and not a creature. Play it for what it says, or feed it to a creature for the light in its corner. A place stays on the "
         "table, a charm is used up.",
         "card has no heart and no paw what do i do with that", "a card with no numbers", "what kind of card is this", "the cards that are not creatures"),
        ("How do I get rid of a place?", "Lay another one: there is room for only one. No other card takes it away, and it counts for both sides as long as it lies there.",
         "remove a place", "get rid of the house on the wall", "change the place", "their place is bad for me"),
    ), "test_charms_and_places_as_the_wiki_tells_it"),
    ("asleep", "Asleep, held, burning", (
        "A creature that is asleep cannot attack, step back or use a power on its next turn. One that is held cannot step back.",
        "One that burns takes that much damage at the end of each of its own turns, and one less each time.",
    ), (
        ("Can I wake a creature?", "Yes. It wakes when it grows, and can attack in the same turn. A card can also bring another one to the front.",
         "my creature fell asleep", "how do i wake it up", "it is sleeping",
         "it was asleep and hit me anyway", "asleep and still attacked", "a sleeping creature attacked me"),
        ("Can I put out a burn?", "Yes. It stops when the creature leaves the front.",
         "stop the burning", "stop the fire"),
        ("What if it burns already?", "The new burn is added to the old one."),
        ("Can it be fed while it sleeps?", "Yes."),
        ("Why does it lose health every turn?", "It burns. That gets one less each time, and it stops when the creature leaves the front.",
         "my creature lost health at the end of the turn", "loses health by itself", "damage every turn", "it is on fire"),
    ), "test_asleep_held_and_burning_as_the_wiki_tells_it"),
    ("turn", "The start, and a turn", (
        "Chance says who begins. Each side has {HAND} cards and puts a small creature in front.",
        "At the start of your turn you draw {DRAW} cards. Whoever begins draws only one in the first turn.",
        "Then lay, feed, grow, play and step back in any order. An attack is the last thing you do, or you ring the bell without one.",
        "A deck is {DECK} cards, and at most {COPIES} are the same.",
    ), (
        ("What if I begin without a creature?", "That cannot happen. There are always at least two in your first hand."),
        ("How many cards can I hold?", "As many as you like."),
        ("How do I get more cards?", "You draw {DRAW} at the start of each turn, and one when a creature of yours falls. Some cards draw more.",
         "draw more cards", "i have no cards left in my hand", "how many cards do i draw"),
        ("What happens when my deck is empty?", "A candle of yours goes out at the start of each of your turns.",
         "run out of cards", "no more cards in the deck", "deck runs out", "empty deck"),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "Point at a sign on the table, or hold a finger on it, and it says what it means there.",
        "The lights are " + ", ".join(f"{{{{seal {x}}}}}{x}" for x in C.LIGHTS) + ". On a card or a ghost it is what you can feed. {{cup ember}}In a cup, a creature holds it. "
        "{{cup rain empty}}An empty cup in front of a shadow: this one is still missing. {{cup any empty}}Here any light will do.",
        "At a creature: {{heart {HEALTH}}}its health, {{heart {HEALTH} {LEFT}}}what a blow would leave it, {{heart {LEFT} falls}}it would fall, and its paper tears. {{burst {BLOW}}}The damage it takes. "
        "{{paw {BLOW}}}The damage its attack does now. {{dots {BLOW}}}A dot for each light the attack asks for, gold for those the creature has. {{paw ?}}The attack counts something that is not known yet.",
        "{{hand}}It has a power you can still use this turn. {{zz}}It is asleep. {{web}}It is held. {{fire {BURN}}}It burns: this much at the end of its turn, and one less each turn after that. "
        "{{shield {GUARD}}}Attacks do this much less to it until its next turn. {{arrow {RAGE}}}Its attacks do this much more this turn.",
        "The haunts, on a ghost and at the creature it was fed to. {HAUNTS}",
        "{{candle}}A candle that burns, {{candle out}}and one that is out. {{candle goes −{ONE}}}Nobody stands in front: an attack puts out a candle. "
        "{{match}}A card you may still feed this turn. {{pile {DECK}}}How many cards lie in a pile. {{bell}}Ends your turn. {{spool}}Takes back what you did last.",
    ), (), "test_feeding_as_the_wiki_tells_it"),
)

_PROOF = {id: proof for id, _, _, _, proof in MANUAL}
# term, sentence, the section whose test plays it
GLOSSARY = (
    ("Light", "What a creature holds when it has been fed.", "feeding"),
    ("Feed", "Burn a card from your hand, or a ghost from either side, at a creature: its lights stay in that creature.", "feeding"),
    ("Crystal", "A card that gives {CRYSTAL} lights when it is fed, and does nothing else.", "charms"),
    ("Grow", "A creature that holds all the lights a shadow wants can step into it. Not in the turn it came, and once a turn.", "growing"),
    ("Small", "Laid from the hand. Its attack is free, and when it falls {SMALL} candle goes out.", "candles"),
    ("Grown", "Grown from a small creature. When it falls, {GROWN} candles go out.", "candles"),
    ("Vast", "Grown from a grown creature. When it falls, {VAST} candles go out.", "candles"),
    ("In front", "Where a creature attacks and is attacked. There is room for one.", "attacking"),
    ("Bench", "Where the others wait. There is room for {BENCH}.", "bench"),
    ("Step back", "The one in front and one on the bench change places, once a turn.", "bench"),
    ("Ghost", "What is left of a creature that fell. Either side may feed it to one of its own.", "ghosts"),
    ("Haunt", "What a ghost leaves for good with the creature it is fed to.", "ghosts"),
    ("Charm", "A card that does what it says once.", "charms"),
    ("Place", "Lies on the table for both sides, until another is laid.", "charms"),
    ("Asleep", "It cannot attack, step back or use a power on its next turn, unless it grows.", "asleep"),
    ("Held", "It cannot step back on its next turn.", "asleep"),
    ("Burns", "It takes this much at the end of each of its own turns, and one less each time, until it leaves the front.", "asleep"),
)


def _key(name: str) -> schema.CardKey:
    return schema.CardKey(module=_MODULE, name=name)


def _of_its_ghost(h: C.Haunt) -> str:
    """Of the ghost, and not of the creature whose page it stands on: "It has 3 more health" was read of Twiglet itself (a new player, 2026-12-29)."""
    said = words.ghost(h).split(": ", 1)[1]
    return said[0].upper() + said[1:]


def _card(card: C.Card) -> schema.WikiCard:
    if card.kind != C.KIN:
        crystal = len(card.lights) == _CRYSTAL
        return render.card(
            _MODULE, card.name, rules_text="" if crystal else words.text(card), cost=None, type_line="Crystal" if crystal else card.kind.capitalize(),
            stats={"Fed, it gives": words.lights(card.lights)}, face_stats={"Gives": words.lights(card.lights)}, art=card.art,
            group="Crystals" if crystal else "Charms" if card.kind == C.CHARM else "Places")
    haunt = BOOK.haunts[card.haunt]
    said = [words.text(card), words.becomes(card, BOOK.grows.get(card.id, ())), f"Its ghost leaves Haunt: {haunt.name}."]
    return render.card(
        _MODULE, card.name, apart=bool(card.needs), rules_text=" ".join(filter(None, said)), cost=words.lights(card.needs) or None,
        type_line=words.size(card).capitalize(), face_stats={"Health": card.health, **({} if card.needs else {"Gives": words.lights(card.lights)})},
        stats={} if card.needs else {"Fed, it gives": words.lights(card.lights)}, art=card.art, group=card.family)


def build() -> schema.WikiPayload:
    numbers = constants()
    order = list(BOOK.cards.values())  # a small one, then what it grows into
    cards = [_card(c) for kind in (C.KIN, C.CHARM, C.PLACE) for c in order if c.kind == kind]
    cards.sort(key=lambda c: c.group == "Places")
    cards.sort(key=lambda c: c.group == "Crystals")
    return schema.WikiPayload(
        game="kindling",
        title="Kindling",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _RULES + proof, questions)
                for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[*(render.glossary_entry(numbers, term, says, _RULES + _PROOF[where]) for term, says, where in GLOSSARY),
                  *(schema.GlossaryEntry(term=f"Haunt: {h.name}", icon=None, sentence=_of_its_ghost(h), proof=_RULES + "test_each_haunt_does_what_it_says")
                    for h in BOOK.haunts.values())],
        cards=cards,
        decks=[render.deck(d.name, {_key(BOOK.cards[c].name): n for c, n in d.counts.items()}, line=d.line, art=d.art) for d in DECKS.values()],
    )
