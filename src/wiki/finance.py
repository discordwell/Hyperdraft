"""The Finance wiki: the rules with their small questions, the words, every card with its balloon, the six decks.

`build()` reads the core (`src/engine/finance_core.py`) and the cards and decks (`src/cards/finance/floor.py`). Every number
comes through a `{NAME}` slot out of `constants()`. The sentences of `GLOSSARY` are the ones the board shows on hover
(`frontend/src/table/games/finance/terms.json`); `tests/finance/test_wiki.py` holds the two together and plays what the
manual says.
"""

from __future__ import annotations

from collections import Counter

from src.cards.finance import floor
from src.cards.finance.floor import DECK_FACE, DECK_LINE, DECKS
from src.engine import finance_core as C
from src.engine.finance_core import CARDS, Card
from src.table.games.finance import drawing

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_TOLD = "tests/finance/test_wiki.py::"
_KIND = {C.TRADER: "Trader", C.ORDER: "Order", C.HIDDEN: "Face-down order", C.FIXTURE: "Fixture", C.GEAR: "Gear"}
#: What the cards of a house are for: the decks that are built from them are named after it.
HOUSES = {"": "Anyone's", floor.BULL: "Bull Run", floor.BEAR: "Bear Raid", floor.CAT: "Old Money", floor.VULTURE: "Vulture Fund",
          floor.HARE: "Quick Money", floor.POOL: "The Deep End"}


def constants() -> dict[str, object]:
    size, = {sum(counts.values()) if isinstance(counts, dict) else len(counts) for counts in DECKS.values()}
    return {
        "CAPITAL": C.CAPITAL, "HAND": _WORDS[C.HAND], "MORE": _WORDS[C.SECOND_MORE], "HAND_MOST": _WORDS[C.HAND_MOST],
        "FIRST_CASH": C.FIRST_CASH, "CASH_MOST": C.CASH_MOST,
        "AHEAD": _WORDS[C.TAPE_SHOWN - 1], "RATE_LEAST": min(C.RATES), "RATE_MOST": max(C.RATES), "DECK": size, "FLOOR": _WORDS[C.FLOOR_MOST],
        "FIXTURES": _WORDS[C.FIXTURES_MOST], "HIDDEN": _WORDS[C.HIDDEN_MOST], "ZERO": 0, "ONE": 1, "TWO": 2, "THREE": 3, "SIX": 6,
        "BAG": ", ".join(str(r) for r in sorted(C.RATES)),
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("borrow", "Borrowing", (
        "Every Trader has Credit: the dashed slips under it. Fill one, and the Trader has a Debt. You get {ONE} Cash at once, and the Trader "
        "has {ONE} more Attack for as long as the Debt hangs there.",
        "You can borrow as often as you like in your turn, on every Trader of yours that has Credit left.",
    ), (
        ("Can I borrow on a Trader I have just played?", "Yes, at once. So it can pay for the next card."),
        ("Can I borrow on a Trader that has attacked?", "Yes. You get the Cash."),
        ("What happens to borrowed Cash I do not spend?", "It is gone when your turn ends, like all Cash. The Debt stays."),
        ("How do I get rid of a Debt?", "Pay it back: {ONE} Cash takes one Debt off, from the turn after you took it. The Attack goes with it."),
        ("Whose Debt is it when a Trader changes sides?", "Its new owner's. They pay for it from then on."),
    ), "test_borrowing_as_the_wiki_tells_it"),
    ("rate", "The Rate and the bill", (
        "The Rate is what one Debt costs you when you end your turn: {RATE_LEAST} in the sun, {RATE_MOST} in a storm. Your bill is your Debts "
        "times today's Rate, and it is paid in Capital.",
        "The flags over the street show today's Rate and the next {AHEAD} days'. The red slips under them are what each side would pay on that day "
        "for the Debts it has now.",
    ), (
        ("Who pays when?", "Each side at the end of its own turn. A day is one turn of each side, and both pay that day's Rate."),
        ("Can a bill beat me?", "Yes. At {ZERO} Capital you are out, whoever's turn it is."),
        ("How are the Rates chosen?", "The first two days are {ONE}. After that every {SIX} days have {BAG}, in any order."),
        ("Can a Rate change?", "Some cards change it, for both sides or for one. The flags and the slips change with it."),
    ), "test_the_bill_as_the_wiki_tells_it"),
    ("death", "When a Trader dies", (
        "A Trader with no Health left dies. Every Debt on it falls due at once: {ONE} Capital each, whatever the Rate.",
        "So a Trader that is blown up to the brim hits hard, and is worth bursting.",
    ), (
        ("What if a Trader goes back to a hand, or is destroyed?", "The same: its Debt falls due."),
        ("Does damage stay?", "No. What a Trader survives is gone when the turn ends."),
        ("What happens to the gear it wears?", "It goes to the discard with it."),
    ), "test_a_death_as_the_wiki_tells_it"),
    ("attack", "Attacking and blocking", (
        "You attack once a turn. Line up as many of your Traders as you like, then attack with all of them together. A Trader can attack from the turn "
        "after it came.",
        "The other side chooses the blocks: one Trader for each attacker, or none. An attacker and its blocker hit each other at the same time. An "
        "attacker nobody blocks takes its Attack off their Capital.",
        "Whoever has attacked is spent until its own side's next turn, and cannot block until then.",
    ), (
        ("Can I look first?", "Yes. Line them up, and both banners show where the attack would end and who would burst, if nobody blocks. Call them back as "
         "often as you like."),
        ("Can a Trader block in the turn after it came?", "Yes. Only a spent Trader cannot, or one a card forbids it."),
        ("Can one Trader block two attackers?", "No, and two cannot block the same one."),
        ("Can I play cards after the attack?", "Yes, in any order you like."),
    ), "test_an_attack_as_the_wiki_tells_it"),
    ("turn", "A turn", (
        "Your Cash fills up: {FIRST_CASH} on your first turn and {ONE} more every turn, up to {CASH_MOST}. You draw a card. Then play cards, borrow, pay back and "
        "attack, in any order.",
        "Cash you have not spent is gone when the turn ends.",
    ), (
        ("What if my hand is full?", "It holds {HAND_MOST} cards. One drawn beyond that goes to the discard."),
        ("What if I have no card left to draw?", "Each draw costs you Capital instead: {ONE} the first time, {TWO} the second, {THREE} the third, and so on."),
        ("Can I have more than {CASH_MOST} Cash?", "Yes, borrowed or from a card. Only what comes by itself each turn stops there."),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("cards", "The kinds of cards", (
        "A Trader stays on the street, attacks, blocks and borrows. There is room for {FLOOR} on a side. An order happens and is gone. A fixture stays "
        "and works all the time, up to {FIXTURES} of them. Gear is put on one of your Traders, and its numbers and Credit become the Trader's.",
        "A face-down order costs its Cash when you lay it. Then it waits, and springs by itself in the other side's turn when what it waits for happens. "
        "You can have {HIDDEN} of them waiting.",
    ), (
        ("Can they see my face-down order?", "They see that one lies there, and not which."),
        ("Can I hold a face-down order back?", "No. It springs at the first thing it waits for."),
        ("Can I lay the same one twice?", "Not while the first still lies there."),
        ("Why does a preview say it is not sure?", "Because something is still open: an order of theirs lies face down and may spring, or a card will be drawn."),
    ), "test_the_kinds_of_cards_as_the_wiki_tells_it"),
    ("start", "The start and the end", (
        "Both sides have {CAPITAL} Capital and a deck of {DECK} cards. Whoever begins draws {HAND}, the other side {MORE} more. Before the first turn "
        "you may swap any of your cards, once.",
        "Whoever has no Capital left is out.",
    ), (
        ("What if both reach {ZERO} at once?", "The side with more left wins. If they are even, the one whose turn it is not."),
        ("Is there another way to win?", "No. Every match ends when somebody has no Capital left."),
    ), "test_the_start_and_the_end_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, to read what it says at that moment.",
        "On a Trader: {{pin:{THREE}}}its Attack, {{patch:{THREE}}}its Health, {{slip}}a Debt, {{slip:{SIX}}}many of them, {{locked}}one that cannot be paid back "
        "this turn, {{room}}room for one more, {{star}}it dies in this fight.",
        "What a Trader can do: {{chevrons}}Fast, {{bend}}Slips past, {{stamp}}Tramples, {{umbrella}}Insured, {{barred}}it cannot block this turn, "
        "{{hourglass}}it dies when the turn ends.",
        "On a banner: {{gold:{CAPITAL}}}the Capital, {{black:{THREE}}}what an attack or a card takes, {{open:{THREE}}}what an attack takes if nobody blocks, "
        "{{red:{TWO}}}what the next bill takes. The small number is what is left then, and {{star}}says that nothing is.",
        "Over the street: {{sun}}{{fair}}{{rain}}{{storm}}the Rate of a day, {{rain:{ONE}}}one that a card has changed from the number struck out, "
        "{{mine:{TWO}}}what you pay that day, {{theirs:{TWO}}}what they pay.",
        "Beside it: {{coin:{THREE}}}Cash, or what a card costs, {{pump}}borrow, {{bell}}end your turn, {{crate}}a library, {{scraps}}a discard, {{balloon}}a card in their "
        "hand, {{envelope}}a face-down order, {{bet}}who bet against whom.",
    ), (
        ("What is red?", "Debt, and what it costs. Nothing else in the street is."),
        ("What is dashed?", "What is not there yet: a Debt you could take, or a loss that a block can still stop."),
    ), "test_the_signs_as_the_wiki_tells_it"),
)

GLOSSARY = (
    ("Capital", "What you live on. At {ZERO} you are out.", "test_the_start_and_the_end_as_the_wiki_tells_it"),
    ("Cash", "What you spend on cards. It fills up every turn, {ONE} more each time, up to {CASH_MOST}.", "test_a_turn_as_the_wiki_tells_it"),
    ("Debt", "Each one is {ONE} more Attack, and costs the Rate at the end of its side's turn.", "test_borrowing_as_the_wiki_tells_it"),
    ("Credit", "How much Debt a Trader can carry.", "test_borrowing_as_the_wiki_tells_it"),
    ("Rate", "What each Debt costs at the end of its side's turn. The next {AHEAD} days are known.", "test_the_bill_as_the_wiki_tells_it"),
    ("Attack", "What it hits for. Every Debt on it is {ONE} more.", "test_an_attack_as_the_wiki_tells_it"),
    ("Health", "What it can take in one turn before it dies.", "test_a_death_as_the_wiki_tells_it"),
    ("Spent", "It has attacked, and cannot block until its side's next turn.", "test_an_attack_as_the_wiki_tells_it"),
    *((name, said, "test_the_words_on_traders_as_the_wiki_tells_it") for name, said in C.KEYWORDS.values()),
)


def _key(card: Card) -> schema.CardKey:
    return schema.CardKey(module="src.cards.finance.floor", name=card.name)


def _art(draw: str) -> str:
    return f"/api/pic/finance/{draw}.0.webp"


def _card(card: Card) -> schema.WikiCard:
    plus = "+" if card.kind == C.GEAR else ""
    body = {"Attack": f"{plus}{card.attack}", "Health": f"{plus}{card.health}", "Credit": f"{plus}{card.credit}"} \
        if card.kind in (C.TRADER, C.GEAR) else {}
    return render.card(
        "src.cards.finance.floor", card.name, rules_text=card.text, cost=str(card.cost), type_line=_KIND[card.kind], face_stats=body,
        icons=[C.KEYWORDS[w][0] for w in C.KEYWORDS if w in card.keywords], art=_art(drawing(card)), group=HOUSES[card.house])


def served() -> list[Card]:
    """Every card of the six decks: anyone's first, then house by house, the cheap ones first."""
    names = {name for counts in DECKS.values() for name in counts}
    order = list(HOUSES)
    return sorted((CARDS[n] for n in names), key=lambda c: (order.index(c.house), c.cost, c.name))


def build() -> schema.WikiPayload:
    numbers = constants()
    cards = [_card(c) for c in served()]
    return schema.WikiPayload(
        game="finance",
        title="Finance",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _TOLD + proof, questions) for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[render.glossary_entry(numbers, term, sentence, _TOLD + proof) for term, sentence, proof in GLOSSARY],
        cards=cards,
        decks=[render.deck(name, {_key(CARDS[c]): n for c, n in sorted(Counter(counts).items(), key=lambda cn: CARDS[cn[0]].cost)},
                           line=DECK_LINE[name], art=_art(DECK_FACE[name])) for name, counts in DECKS.items()],
    )
