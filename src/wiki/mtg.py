"""Magic's wiki: the rules in plain words, the words on the cards, and every card of the eight decks with its picture.

`build()` reads the decks the table deals (`src/table/games/mtg.py`, `src/ai/mtg/registry.py`) and the cards the engine
runs. Every number comes through a `{NAME}` slot out of `constants()`. What a word means is said once for both Magic games:
the common ones stand in `src/wiki/draft.py`, the ones only these decks use here, and all of them in what a card says on
hover (`frontend/src/table/magic/terms.json`). `tests/table/test_mtg_rules.py` holds them together and plays what is said here.
"""

from __future__ import annotations

import re
from collections import Counter

from src.ai.mtg import registry
from src.cards import ALL_CARDS
from src.engine.game import Game
from src.table.games._mtg_board import _kinds
from src.table.games.mtg import DECKS

from . import draft, magic_asks, render, schema

_RULES = "tests/table/test_mtg_rules.py::"
BASICS = ("Plains", "Island", "Swamp", "Mountain", "Forest")
SPEED = 4  # `Max speed` on the cards


def _lists() -> dict[str, Counter]:
    return {key: Counter(registry.deck_list(key)) for key in DECKS}


def constants() -> dict[str, object]:
    state, lists = Game(mode="mtg").state, _lists()
    return {
        "LIFE": state.starting_life, "HAND": state.max_hand_size, "DECK": min(sum(n.values()) for n in lists.values()),
        "COPIES": max(n for deck in lists.values() for name, n in deck.items() if name not in BASICS),
        "SPEED": SPEED, "ZERO": 0, "ONE": 1, "TWO": 2, "THREE": 3,
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("start", "How a match begins", (
        "Each side has {LIFE} life, a deck of {DECK} cards and {HAND} of them in hand. Chance says who begins, and that player does not draw on the "
        "first turn.",
        "Don’t like your hand? Shuffle it in and draw {HAND} new ones. For each time you did, you put a card of your choice under your library.",
    ), (
        ("Which hand should I keep?", "One with two to four lands of the right colours and something to play by the third turn. Otherwise draw {HAND} new ones: each time costs you one card, "
         "which you put under your library.",
         "which starting hand should i keep", "how many lands should i start with",
         "should i keep my hand", "should i keep this hand", "is my hand good", "new hand or keep",
         "should i mulligan"),
        ("How often may a card be in a deck?", "{COPIES} times. Plains, Island, Swamp, Mountain and Forest as often as you like."),
        *magic_asks.START,
    ), "test_the_start_as_the_wiki_tells_it"),
    ("lands", "Lands and mana", (
        "Each land gives one mana of its colour a turn. The signs in a card’s corner say what it costs: a colour must be paid with that colour, the "
        "number with any. The table taps your lands for you.",
        "Lay one land a turn. It costs nothing.",
    ), (
        ("Does mana last until the next turn?", "No. A land you did not use is only ready again."),
        ("May I choose which lands pay?", "Yes. Tap them yourself first, then cast the card. You can take it back."),
        ("What if a sign shows two colours?", "Either of them pays for it."),
        ("Why does my land come tapped?", "Its card says so. Some come ready if you pay {TWO} life, others look at the lands you have.",
         "my new land gives no mana"),
        ("Can a land be a creature?", "Some become one. It still gives mana, and it dies like any creature."),
        *magic_asks.lands("With Icetill Explorer on your side it is one more. "),
    ), "test_lands_as_the_wiki_tells_it"),
    ("turn", "A turn", (
        "Your tapped cards stand up again, and you draw a card. Then lay a land, cast what you can pay for, attack once, and cast more if you like.",
    ), (
        ("Before the attack or after it?", "Cast a creature after the attack, mostly: they have to block without knowing it.",
         "play creatures before or after attacking", "cast first or attack first"),
        ("What if I hold too many cards?", "At the end of your turn you throw cards away until you hold {HAND}.",
         "how many cards can i hold", "had to throw cards away", "hand limit"),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("cards", "What the cards are", (
        "A creature stays on the table, attacks and blocks. An artifact or an enchantment stays and does what it says. An instant or a sorcery happens "
        "once and goes to your graveyard.",
        "A planeswalker stays too. Once in each of your turns you use one of its lines, and its loyalty goes up or down by the number in front.",
    ), (
        ("How do I get rid of a planeswalker?", "Attack it instead of the player. Damage takes its loyalty away, and at {ZERO} it is gone."),
        ("What if I have the same legendary card twice?", "You choose which of the two stays. The other goes to the graveyard.",
         "two legendary cards", "second legendary creature", "why did my legendary creature go"),
        ("What if a creature leaves and comes back?", "It is a new one: no counters, no damage, and it cannot attack this turn. What it does when it enters, "
         "it does again."),
        ("What if a card has two halves?", "Each has its own cost. Of a room you pay for one door now and for the other later. Of a creature with a second "
         "spell you cast one or the other."),
        ("Can I use what lies in my graveyard?", "Only what says so.",
         "how do i use my graveyard"),
        *magic_asks.CARDS,
        ("What is a planeswalker?", "A card that stays on the table like a helper. Once in each of your turns you use one of its lines, and its loyalty, the number in the white "
         "shield, goes up or down by it.",
         "the card with plus and minus lines", "number on the planeswalker", "how do i use a planeswalker"),
        ("Why did my creature leave at the end of the turn?", "You cast it with warp, for the cheaper price beside the moon. Later you may cast it again from exile and keep it.",
         "moon sign with a second price on a card", "why did my creature disappear at the end of the turn", "my creature went away", "what is the moon next to the cost", "moon beside the cost",
         "two costs on a card",
         "my dragon vanished at the end of my turn"),
    ), "test_the_cards_as_the_wiki_tells_it"),
    ("casting", "Casting and answering", (
        "Creatures, sorceries, artifacts and enchantments are cast on your own turn, before or after the attack. An instant can be cast at any time, "
        "on their turn too.",
        "What is cast does not happen at once: the other side may answer. Answers happen first, the last one cast before the others.",
        "You are asked when you hold something that can answer.",
    ), (
        ("What if a spell’s target is gone when it happens?", "Then nothing happens. The spell is spent."),
        ("Can I still use a creature’s ability when they kill it?", "Yes, in answer. What you used happens even when the creature is gone."),
        ("What are the “More buttons” in the menu?", "“To combat”, to go to the fight before you say who attacks, and the open hand: with it you are asked after "
         "your own spells too. They stand beside the big button once they are on.",
         "what does the open hand do", "where is the button to go to combat", "how am i asked every time", "stop after my own spells"),
        ("Do they get to answer a land?", "No. Laying a land and tapping for mana happen at once."),
        ("What does it mean to counter a spell?", "It does not happen, and goes to the graveyard. A creature that was countered never came. You can counter only while a spell of theirs waits to happen, and you are asked then.",
         "why cant i cast my counterspell", "how do i counter a spell", "when can i counter", "how do counterspells work"),
        *magic_asks.CASTING,
        ("Why does my spell cost more now?", "What you aim it at has ward: whoever aims at it pays that too, or nothing happens.",
         "why does the spell cost 2 more when i aim at that one", "it costs more when i aim at it", "pay extra for a target"),
    ), "test_casting_as_the_wiki_tells_it"),
    ("fight", "The fight", (
        "Drag creatures to the middle to attack. They tap, and go for the player or a planeswalker, never for a creature. A creature cannot attack in the "
        "turn it came.",
        "The other side chooses who blocks whom. Only a creature that is not tapped can block. Those that fight hurt each other at the same moment, "
        "each by its power. An attacker nobody blocks hurts the player.",
        "Damage as high as its toughness kills a creature. What survives is whole again at the end of the turn.",
    ), (
        ("May two of mine block one attacker?", "As many as you like. A creature blocks only one attacker."),
        ("What if I block and the blocker is killed before the damage?", "The attacker stays blocked and does not hurt you, unless it has trample."),
        ("Can a creature that attacked block on their next turn?", "No, it is still tapped, unless it has vigilance. It stands up when its owner’s next turn begins.",
         "why cant he block he only attacked last turn", "my creature attacked and now it cannot block"),
        ("Can a creature that just came block?", "Yes."),
        ("Do I see how it will end?", "Yes: who will die has a skull and its threads come apart, and both lives after it stand there before you agree. A card they play in answer can "
         "still change it."),
        *magic_asks.FIGHT,
    ), "test_the_fight_as_the_wiki_tells_it"),
    ("winning", "Winning", (
        "Bring the other side from {LIFE} life to {ZERO}. Whoever has to draw a card and has none left loses too.",
    ), (
        ("Can I have more than {LIFE} life?", "Yes, as much as you can gain."),
        ("What if both fall to {ZERO} at once?", "Nobody wins."),
        *magic_asks.WINNING,
    ), "test_winning_as_the_wiki_tells_it"),
    # Drawn by `frontend/src/table/games/mtg/manual.tsx`, which has every sign of the table by its name.
    ("signs", "The signs", (
        "Each sign of the table and what it means. In a match, point at one or rest a finger on it, and it says what it means there.",
        "Mana: {{W}}\u00a0white, {{U}}\u00a0blue, {{B}}\u00a0black, {{R}}\u00a0red, {{G}}\u00a0green, {{C}}\u00a0no colour. {{{TWO}}}\u00a0is two mana of any colour, {{X}}\u00a0is as much as you choose to pay, {{R/G}}\u00a0is either of the two, and {{T}}\u00a0"
        "means that the card is tapped for it.",
        "A land: {{open}}open, it has mana for you. {{closed}}Closed, it is tapped. {{fetches}}With an arrow it gives none: you give it up for another land.",
        "On a card in your hand: {{cheaper:{ONE}}}what it costs with warp, {{either:{TWO}}}what its other half costs.",
        "A player: {{flag:{LIFE}}}life. Beside it stands what an attack, or the card you hold, will leave of it: {{later:{TWO}:down}}less, {{later:{LIFE}:up}}more. "
        "{{speed:{TWO}}}The speed, for cards that say “Max speed”.",
        "A creature: {{plate:{TWO}/{THREE}}}how much damage it deals, and how much kills it. {{plate:{THREE}/{THREE}:grown}}Green is more than printed, "
        "{{plate:{TWO}/{ONE}:hurt}}red is less, or damage it has taken. {{after:{THREE}/{ONE}}}Above it stands what it will be, and {{falls}}the skull when it dies. {{gone}}It is exiled.",
        "On a creature: {{coin:{TWO}}}its +{ONE}/+{ONE} counters, which are in its numbers already. {{alike:{THREE}}}So many of the same stand here. {{snail}}It came this "
        "turn and cannot attack yet. {{leaves}}It leaves when this turn ends.",
        "What a creature has: {{isFlying}}flying, {{isReach}}reach, {{isDoubleStrike}}double strike, {{isDeathtouch}}deathtouch, {{isLifelink}}lifelink, "
        "{{isTrample}}trample, {{isVigilance}}vigilance, {{isHaste}}haste, {{isMenace}}menace, {{isIndestructible}}indestructible, {{isDefender}}defender, "
        "{{isProwess}}prowess, {{isWard}}ward, {{isCantBeBlocked}}nobody can block it.",
        "Beside the creatures: {{loyal:{THREE}}}the loyalty of a planeswalker, {{seal:{TWO}}}the level of an enchantment, or the counters on it.",
        "What a spell does to what it is aimed at: {{doesBurn:{THREE}}}damage, {{doesKill}}it is taken from the table, {{doesCounter}}it does not happen, "
        "{{doesBack}}it goes back to where it came from, {{doesGrow:+{TWO}}}it grows stronger, {{doesAim}}something else. {{tick}}This one is chosen.",
        "An attack: {{blade:{THREE}}}so much damage gets through.",
        "The turn: {{dawn}}it begins, {{first}}the first main phase, {{swords}}the attack, {{second}}the second main phase, {{dusk}}it ends. The small beads are the steps "
        "between. {{mine}}A red flag stops the match there in your own turn, {{theirs}}a blue one in theirs. {{palm}}You are asked after your own spells too. "
        "On a phone {{staff}}opens all of this.",
    ), (
        ("Why is the skull on a mana sign?", "There it is black mana. What dies has the skull on its numbers."),
        ("Why do the numbers change while I hold a card?", "They show what they will be if you play it there."),
        ("What are the round signs above the big button?", "The steps of a turn, from its beginning to its end. The one that is lit is now. A flag at one says that the match stops there for you.",
         "row of dots with sun and moon bottom right", "what are the flags for", "the beads", "the string of beads", "the round signs above end turn"),
        ("What are the flowers on the tree?", "Your lands, and the sign in each is the colour of its mana. An arrow: it gives none, and you give it up for another land. Open, they have mana for you. Closed, they have been used, and open again when your next turn begins.",
         "flowers on the tree", "flowers in the branches", "the tree at the bottom", "the blossoms"),
    ), "test_the_signs_as_the_wiki_tells_it"),
)

_PROOF, _WORD = {id: proof for id, _, _, _, proof in MANUAL}, "test_the_words_as_the_wiki_tells_them"
_SECTION = {"Tap": "fight", "Exile": "cards", "Graveyard": "cards", "Counter target spell": "casting", "Mana value": "lands"}
#: Words only these decks use.
WORDS = (
    ("Ward", "Whoever aims at it pays this too, or nothing happens."),
    ("Landfall", "Happens each time a land comes to your side."),
    ("Earthbend", "A land of yours becomes a creature with haste and gets this many +{ONE}/+{ONE} counters. When it dies, it comes back as a land."),
    ("Waterbend", "Pay this. Every artifact and creature you tap for it pays {ONE}."),
    ("Surveil", "Look at the top cards of your library, and leave each there or put it into your graveyard."),
    ("Mill", "Put cards from the top of a library into the graveyard."),
    ("Spree", "Choose one or more of its lines, and pay for each."),
    ("Warp", "Cast it for this, and it leaves at the end of the turn. Later you may cast it again from exile."),
    ("Harmonize", "Can be cast once more from your graveyard, for this cost. A creature you tap for it pays as much as its power."),
    ("Collect evidence", "Exile cards from your graveyard whose mana values add up to this much."),
    ("Renew", "From your graveyard: pay this and exile the card, and it does what stands here."),
    ("Blight", "Put this many -{ONE}/-{ONE} counters on a creature of yours."),
    ("Start your engines!", "You have a speed of {ONE}. Once in each of your turns it goes up when they lose life, to {SPEED} at most."),
    ("Max speed", "Works while your speed is {SPEED}."),
    ("Affinity", "Costs {ONE} less for each of these you have."),
    ("Level", "Pay for the next one in your main phase. What the ones before it do goes on."),
    ("Lesson", "Does nothing by itself. Other cards count them."),
    ("Planeswalker", "Once in each of your turns you use one of its lines, and its loyalty, the number in its corner, goes up or down by as much. Creatures can attack it, and at no loyalty it is gone."),
    ("Basic land", "Plains, Island, Swamp, Mountain or Forest."),
    ("Map", "A token. Pay {ONE}, tap it and give it up: a creature of yours explores."),
    ("Food", "A token. Pay {TWO}, tap it and give it up to gain {THREE} life."),
)

_COLOUR = {"W": "White", "U": "Blue", "B": "Black", "R": "Red", "G": "Green"}
_GROUPS = (*_COLOUR.values(), "Two or three colours", "No colour", "Lands")
_KINDS = ("Creature", "Planeswalker", "Artifact", "Enchantment", "Instant", "Sorcery", "Land")


def _types(card) -> list[str]:
    return sorted((t.name.title() for t in card.characteristics.types), key=lambda t: -_KINDS.index(t) if t in _KINDS else 1)


def _value(card) -> int:
    return sum(int(s) if s.isdigit() else s != "X" for s in re.findall(r"\{([^}]*)\}", card.mana_cost or ""))


def _group(card) -> str:
    colours = [c.value for c in card.characteristics.colors]
    if "Land" in _types(card):
        return "Lands"
    return "No colour" if not colours else _COLOUR[colours[0]] if len(colours) == 1 else "Two or three colours"


def _key(name: str) -> schema.CardKey:
    return schema.CardKey(module="src.cards", name=name)


def _card(name: str) -> schema.WikiCard:
    card = ALL_CARDS[name]
    printed, line = card.characteristics, " ".join([*sorted(card.characteristics.supertypes), *_types(card)])
    return render.card(
        "src.cards", name, rules_text=card.text or "", cost=card.mana_cost or None,
        type_line=f"{line} — {_kinds(sorted(printed.subtypes))}" if printed.subtypes else line,
        face_stats={"Power": printed.power, "Toughness": printed.toughness} if printed.power is not None else None,
        art=f"mtg/art/{name}", group=_group(card))


def _order(name: str) -> tuple:
    card = ALL_CARDS[name]
    return _GROUPS.index(_group(card)), name in BASICS, _value(card), name


def _said(cards: list[schema.WikiCard]) -> str:
    return "\n".join(f"{c.rules_text}\n{c.face.type_line}" for c in cards)


def build() -> schema.WikiPayload:
    numbers, lists = constants(), _lists()
    cards = [_card(name) for name in sorted({n for deck in lists.values() for n in deck}, key=_order)]
    said = _said(cards)

    def used(term: str) -> bool:
        return re.search(rf"(?<!\w){re.escape(render.render(term, term, numbers))}(s|es)?(?!\w)", said, re.IGNORECASE) is not None

    words = [(term, says, _PROOF[_SECTION[term]] if term in _SECTION else _WORD)
             for term, says, *_ in (*draft.THINGS, *WORDS, *draft.KEYWORDS)]
    return schema.WikiPayload(
        game="mtg",
        title="Magic",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _RULES + proof, questions)
                for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[render.glossary_entry(numbers, term, says, _RULES + proof) for term, says, proof in words if term == "Tap" or used(term)],
        cards=cards,
        decks=[render.deck(name, {_key(n): count for n, count in sorted(lists[key].items(), key=lambda kv: _order(kv[0]))},
                           line=line, art=f"mtg/art/{sign}")
               for key, (name, line, sign) in DECKS.items()],
    )
