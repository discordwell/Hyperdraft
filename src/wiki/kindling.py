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
        ("Can I feed a creature on the bench?", "Yes, and one you have only just laid."),
        ("How many lights can one creature hold?", "As many as you give it."),
        ("How does it lose them?", "By stepping back, and by cards that take them. The newest goes first."),
    ), "test_feeding_as_the_wiki_tells_it"),
    ("growing", "Growing", (
        "The larger forms are in no deck. The shadows on the wall are what your creature can become.",
        "When it holds all the lights a shadow wants, it can step into it. It keeps its lights, and it keeps its damage.",
    ), (
        ("When can it not grow?", "In the turn it came, and a second time in one turn."),
        ("Can it grow on the bench?", "Yes."),
        ("Does growing heal it?", "No, but the larger form has more health to lose."),
        ("Must I have exactly those lights?", "At least those. More do no harm."),
        ("Can every creature grow?", "No. One with no shadow behind it stays as it is."),
    ), "test_growing_as_the_wiki_tells_it"),
    ("candles", "The candles", (
        "You have {CANDLES} candles. When a creature of yours falls, some go out: {SMALL} for a small one, {GROWN} for a grown one, {VAST} for a "
        "vast one. With none left, you have lost.",
        "One also goes out when you are attacked while your front is empty, and one at the start of each of your turns while your deck is empty.",
    ), (
        ("Does it matter how my creature falls?", "No. A burn, a power or its own attack counts just the same."),
        ("Can a candle burn again?", "Only when a card says so."),
        ("What if both sides have none left?", "Whoever's turn it is has won."),
    ), "test_the_candles_as_the_wiki_tells_it"),
    ("attacking", "Attacking", (
        "The creature in front attacks the one across from it, and that ends your turn.",
        "A small creature attacks for free. A larger one must hold as many lights as the attack asks for, of any kind. It uses none of them up.",
    ), (
        ("Does the other one hit back?", "No, unless a card says so."),
        ("What if their front is empty?", "Then a candle goes out."),
        ("Does damage left over go on to somebody else?", "No."),
        ("Can I attack in the first turn of the match?", "No. The other side is the first who can."),
        ("Can a creature attack in the turn it came?", "Yes, if it is in front."),
    ), "test_attacking_as_the_wiki_tells_it"),
    ("bench", "In front, and on the bench", (
        "One creature stands in front, and up to {BENCH} wait on the bench. You lay small creatures from your hand, as many as there is room for.",
        "Once a turn the one in front may step back, and one from the bench comes forward. That costs it its newest lights: none for a small "
        "one, {GROWN_STEP} for a grown one, {VAST_STEP} for a vast one.",
    ), (
        ("What if the one in front falls?", "You choose who comes forward. It costs nothing, and you can still step back in your turn."),
        ("And if my bench is empty?", "Then your front is empty until you lay a creature. It goes straight there."),
        ("Can I step back without the lights for it?", "No."),
        ("Is the bench safe?", "Not from everything. Some attacks and powers reach it, and say so."),
    ), "test_the_bench_as_the_wiki_tells_it"),
    ("ghosts", "Ghosts", (
        "What falls leaves a ghost on the table. You may feed it to a creature instead of a card, and so may the other side.",
        "It gives as many lights as the creature was large: {SMALL}, {GROWN} or {VAST}. And it leaves its haunt, a small power that stays for good.",
        "Whoever lost the creature draws a card.",
    ), (
        ("Does eating a ghost count as feeding?", "Yes. It is that turn's feeding."),
        ("How long does a ghost stay?", "Until somebody eats it."),
        ("Can one creature carry several haunts?", "Yes, and the same one twice counts twice."),
        ("What happens to the haunts when it falls?", "They are gone. Its ghost leaves only its own."),
    ), "test_ghosts_as_the_wiki_tells_it"),
    ("charms", "Charms and places", (
        "A charm does what it says and is used up. Play as many in a turn as you like.",
        "A place lies on the table and counts for both sides, until somebody lays another.",
    ), (
        ("Can I lay the same place again?", "Not while it lies there."),
        ("What are crystals for?", "To be fed. By themselves they do nothing."),
    ), "test_charms_and_places_as_the_wiki_tells_it"),
    ("asleep", "Asleep, held, burning", (
        "A creature that is asleep cannot attack, step back or use a power on its next turn. One that is held cannot step back.",
        "One that burns takes that much damage at the end of each of its own turns, and one less each time.",
    ), (
        ("Can I wake it?", "Yes. It wakes when it grows."),
        ("Can I put out a burn?", "Yes. It stops when the creature leaves the front."),
        ("What if it burns already?", "The new burn is added to the old one."),
        ("Can it be fed while it sleeps?", "Yes."),
    ), "test_asleep_held_and_burning_as_the_wiki_tells_it"),
    ("turn", "The start, and a turn", (
        "Each side begins with {HAND} cards and puts a small creature in front.",
        "At the start of your turn you draw {DRAW} cards. Whoever begins draws only one in the first turn.",
        "Then lay, feed, grow, play and step back in any order. An attack is the last thing you do, or you ring the bell without one.",
        "A deck is {DECK} cards, and at most {COPIES} are the same.",
    ), (
        ("What if I begin without a creature?", "That cannot happen. There are always at least two in your first hand."),
        ("How many cards can I hold?", "As many as you like."),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "Point at a sign on the table, or hold a finger on it, and it says what it means there.",
        "The lights are " + ", ".join(f"{{{{seal {x}}}}}{x}" for x in C.LIGHTS) + ". On a card or a ghost it is what you can feed. {{cup ember}}In a glass, a creature holds it. "
        "{{cup rain empty}}An empty glass in front of a shadow: this one is still missing. {{cup any empty}}Here any light will do.",
        "At a creature: {{heart {HEALTH}}}its health, {{heart {HEALTH} {LEFT}}}what a blow would leave it, {{heart {LEFT} ×}}it would fall, and its paper tears. {{burst {BLOW}}}The damage it takes. "
        "{{paw {BLOW}}}The damage its attack does now. {{dots {BLOW}}}A dot for each light the attack asks for, gold for those the creature has. {{paw ?}}The attack counts something that is not known yet.",
        "{{hand}}It has a power you can still use this turn. {{zz}}It is asleep. {{web}}It is held. {{fire {BURN}}}It burns: this much at the end of its turn, and one less each turn after that. "
        "{{shield {GUARD}}}Attacks do this much less to it until its next turn. {{arrow {RAGE}}}Its attacks do this much more this turn.",
        "The haunts, on a ghost and at the creature that has eaten it. {HAUNTS}",
        "{{candle}}A candle that burns, {{candle out}}and one that is out. {{candle goes −{ONE}}}Nobody stands in front: an attack puts out a candle. "
        "{{match}}A card you may still feed this turn. {{pile {DECK}}}How many cards lie in a pile. {{bell}}Ends your turn. {{spool}}Takes back what you did last.",
    ), (), "test_the_signs_as_the_wiki_tells_it"),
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
    ("Haunt", "What a ghost leaves for good with the creature that eats it.", "ghosts"),
    ("Charm", "A card that does what it says once.", "charms"),
    ("Place", "Lies on the table for both sides, until another is laid.", "charms"),
    ("Asleep", "It cannot attack, step back or use a power on its next turn, unless it grows.", "asleep"),
    ("Held", "It cannot step back on its next turn.", "asleep"),
    ("Burns", "It takes this much at the end of each of its own turns, and one less each time, until it leaves the front.", "asleep"),
)


def _key(name: str) -> schema.CardKey:
    return schema.CardKey(module=_MODULE, name=name)


def _card(card: C.Card) -> schema.WikiCard:
    if card.kind != C.KIN:
        crystal = len(card.lights) == _CRYSTAL
        return render.card(
            _MODULE, card.name, rules_text="" if crystal else words.text(card), cost=None, type_line="Crystal" if crystal else card.kind.capitalize(),
            stats={"Fed, it gives": words.lights(card.lights)}, art=card.art,
            group="Crystals" if crystal else "Charms" if card.kind == C.CHARM else "Places")
    haunt = BOOK.haunts[card.haunt]
    said = [words.text(card), words.becomes(card, BOOK.grows.get(card.id, ())), f"Haunt: {haunt.name}."]
    return render.card(
        _MODULE, card.name, apart=bool(card.needs), rules_text=" ".join(filter(None, said)), cost=words.lights(card.needs) or None,
        type_line=words.size(card).capitalize(), face_stats={"Health": card.health},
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
                  *(schema.GlossaryEntry(term=f"Haunt: {h.name}", icon=None, sentence=words.haunt(h), proof=_RULES + "test_each_haunt_does_what_it_says")
                    for h in BOOK.haunts.values())],
        cards=cards,
        decks=[render.deck(d.name, {_key(BOOK.cards[c].name): n for c, n in d.counts.items()}, line=d.line, art=d.art) for d in DECKS.values()],
    )
