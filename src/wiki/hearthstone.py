"""The wiki of Nine Fires (`hearthstone`): the rules with their small questions, the words, every card with its picture, the nine decks.

`build()` reads the core (`src/engine/hearthstone_core.py`), the cards and the decks (`src/cards/hearth/`). Every number
comes through a `{NAME}` slot out of `constants()`. The sentences of `GLOSSARY` are the ones the board shows on hover
(`frontend/src/table/games/hearthstone/terms.json`); `tests/table/test_hearthstone_rules.py` holds the two together and
plays what the manual says.
"""

from __future__ import annotations

import re

from src.cards.hearth import decks
from src.cards.hearth.decks import CLASSES, LISTS
from src.engine import hearthstone_core as C
from src.engine.hearthstone_core import CARDS, Def
from src.table.games.hearthstone import GAME, picture

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_RULES = "tests/table/test_hearthstone_rules.py::"
NEUTRAL = "Neutral"


def constants() -> dict[str, object]:
    return {
        "LIFE": C.LIFE, "HAND": _WORDS[C.HAND_MAX], "BOARD": _WORDS[C.BOARD_MAX], "HEARTH": _WORDS[C.HEARTH_MAX], "FIRE": C.FIRE,
        "DRAWS": _WORDS[C.DRAWS], "DEALT_FIRST": _WORDS[C.OPENING[0]], "DEALT_SECOND": _WORDS[C.OPENING[1]],
        "DECK": len(decks.deck(CLASSES[0]).cards), "COPIES": _WORDS[max(n for cards in LISTS.values() for n in cards.values())],
        "LESS": C.MELLOW, "LATE": C.LATE_FIRE, "ZERO": 0, "ONE": 1, "TWO": 2, "THREE": 3,
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("hearth", "The hearth", (
        "Nobody gives you mana. Your hearth burns for {FIRE} mana a turn, and every card you burn in it becomes a stone that gives {ONE} more.",
        "Once a turn you tend the hearth, in one of two ways. Burn a card from your hand, and it is a stone. Or take a stone back, and "
        "it is a card in your hand again.",
        "With every turn in the hearth a card costs {LESS} less, down to {ZERO}. It stays that cheap when you take it back.",
    ), (
        ("Does a stone give mana in the turn I burn it?", "Yes, at once."),
        ("What does taking a card back cost?", "The burn of this turn, and the stone's {ONE} mana from then on. Its own cost you pay when you play it."),
        ("Do I lose that mana at once?", "Not if you have spent some of your mana first."),
        ("Can I play a card straight from the hearth?", "Yes. Drag it onto the table: it is taken back and played in one go."),
        ("When does a card get cheaper?", "At the start of each of your turns."),
        ("What if the hearth is full?", "It holds {HEARTH} stones, and you can burn no more. If a card burns another one for you, that one goes "
         "to the graveyard, and its Ember still happens."),
        ("Does it count as my burn when a card burns something?", "No. You can still tend the hearth yourself."),
    ), "test_the_hearth_as_the_wiki_tells_it"),
    ("words", "What a burned card does", (
        "Ember happens when the card is burned, and costs nothing. Glow works for as long as the card is a stone.",
        "A Trap is never played. It is burned face down, gives its mana like every other stone, and springs once, on the enemy's turn. "
        "Then it lies there face up.",
        "When a stone melts, its card goes to the graveyard and its mana is gone. When stones Dim, they give no mana next turn.",
    ), (
        ("Can the enemy see my Trap?", "They see that a stone lies face down, and not which Trap it is."),
        ("Does an Ember happen again?", "Every time the card is burned. Take it back, burn it again, and it does."),
        ("Can a Trap spring twice?", "Not by itself. Take it back and burn it again, and it waits once more."),
        ("What if two Traps wait for the same thing?", "They spring in the order you burned them, if there is still something to spring at."),
        ("Can I Dim more stones than I have?", "Yes, and only those you have go dark. The hearth's own fire always gives its mana."),
    ), "test_what_burned_cards_do_as_the_wiki_tells_it"),
    ("turn", "A turn", (
        "You draw {DRAWS} cards. Then do as much as you like, in any order: tend the hearth once, play cards, use your hero power once, attack.",
        "Mana you have not spent is lost when the turn ends.",
    ), (
        ("What if my hand is full?", "It holds {HAND} cards. One drawn into a full hand goes to the graveyard."),
        ("What if my deck is empty?", "Every draw takes back your oldest stone instead. Without a stone it hurts your hero: {ONE} the first time, then {TWO}, then "
         "{THREE}, and so on."),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("playing", "Playing cards", (
        "A card costs the mana in its corner. A minion joins your side of the table. A spell does what it says and goes to the graveyard. "
        "A weapon gives your hero Attack, for as many blows as it has uses.",
    ), (
        ("How many minions can I have?", "Up to {BOARD}. With a full side you can play no other, and what a card would summon does not come."),
        ("What if I take up a second weapon?", "The first one breaks."),
        ("Can I play a card that has nothing to aim at?", "A minion, yes: it comes, and the rest does not happen. A spell, no."),
        ("What if a card would cost less than {ZERO}?", "It costs {ZERO}."),
    ), "test_playing_cards_as_the_wiki_tells_it"),
    ("fighting", "Fighting", (
        "Each of your minions can attack once a turn, but not in the turn it comes. It attacks an enemy minion or the enemy hero.",
        "Two minions that fight hurt each other at the same moment, each by its Attack. Damage stays until something heals it. A minion "
        "with no health left dies.",
        "Your hero can attack once a turn too, while it has Attack.",
    ), (
        ("Is my hero hurt when it attacks?", "By a minion, yes, as much as its Attack. An enemy hero does not hit back, whatever attacks it."),
        ("Can healing give more health than before?", "No. A minion heals up to its own health, a hero up to {LIFE}."),
        ("Two minions die at once, and both do something then. Which is first?", "Those of the player whose turn it is, from left to right."),
    ), "test_fighting_as_the_wiki_tells_it"),
    ("abilities", "Words on minions", (
        "Taunt, Rush, Charge, Shield, Lifesteal, Poison, Stealth, Windfury and Freeze mean the same on every card. Each is explained "
        "under Words.",
    ), (
        ("Does Taunt stop spells?", "No. It only stops attacks, of minions and of heroes."),
        ("Does a minion with Taunt and Stealth stand in the way?", "Not before it has attacked and is seen."),
        ("Does Stealth keep a minion safe from everything?", "From being attacked or chosen by the enemy. What hits all minions hits it too, and you can "
         "choose it yourself."),
        ("Does Poison work through a Shield, or on a hero?", "Neither. It must hurt a minion."),
        ("Does Lifesteal count damage the minion had no health for?", "Yes, all of it."),
        ("When does a frozen minion thaw?", "At the end of its owner's next turn."),
    ), "test_words_on_minions_as_the_wiki_tells_it"),
    ("winning", "Winning", (
        "Each hero has {LIFE} life. Bring the other one to {ZERO} and you win. Armor is lost before life.",
    ), (
        ("What if both heroes fall at once?", "Nobody wins."),
        ("Is there a limit to Armor?", "No."),
    ), "test_winning_as_the_wiki_tells_it"),
    ("start", "The start", (
        "Chance says who begins. That player is dealt {DEALT_FIRST} cards. The other one is dealt {DEALT_SECOND}, and has {LATE} more "
        "mana in the first turn. Each may put back any of the cards, once, and draws as many new ones.",
        "A deck is {DECK} cards, no more than {COPIES} of each. Every class has one, and a hero power of its own.",
    ), (
        ("Can a card I put back come straight back?", "No. The new ones are drawn first. If your deck holds a second copy, that one can come."),
    ), "test_the_start_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, to read what it says there and why.",
        "Numbers: {{mana:{THREE}}}mana, {{attack:{THREE}}}Attack, {{life:{THREE}}}Health, {{plate:{THREE}}}Armor, {{uses:{TWO}}}blows left in a weapon.",
        "Not as printed: {{mana:{TWO}:down}}{{attack:{THREE}:up}}gold is better, {{mana:{THREE}:up}}{{attack:{ONE}:down}}red is worse, and the small point "
        "says more or less. {{mana:{THREE}:next}}Unlit is the mana of a turn still to come.",
        "At a hero's life: {{deals:-{THREE}}}so much the other side can deal to him in its turn, {{adds:-{TWO}}}so much more with one card out of its fire, "
        "{{kills:{THREE}}}and it kills him.",
        "On the edge of a card: {{flame}}Ember, {{shines}}Glow, {{jaws}}Trap.",
        "On a spell: {{spark:{THREE}}}damage, {{all:{TWO}}}damage to many, {{skull}}destroys one, {{splinters}}destroys all but one, {{snow}}freezes, "
        "{{body:{TWO}}}summons, {{up:+{TWO}/+{TWO}}}makes larger, {{sword:+{ONE}}}gives Attack, {{heart:{THREE}}}heals, {{guard:{THREE}}}gives Armor, "
        "{{card:{TWO}}}draws, {{back}}takes back, {{molten}}melts.",
        "On a minion: {{drop}}Lifesteal, {{venom}}Poison, {{gust}}Windfury, {{dash}}Rush, {{gallop}}Charge, {{bell}}it does something while it stands there, "
        "{{broken}}it does something when it dies.",
        "Round a minion: {{aglow}}it can attack now, {{iron}}Taunt, {{double}}Shield, {{curtain}}Stealth, {{frost}}frozen, {{cracked}}hurt.",
        "In a hearth: {{blind}}a Trap of theirs, {{grille}}one of yours, both face down, {{lit}}a Glow that works, {{taken}}the next draw takes this stone back.",
        "In the kiln: {{kindle}}one card you may still burn. By the button: {{sun}}your turn, {{moon}}theirs.",
    ), (
        ("What is the small number that comes over another?", "What that one will be after the move you are about to make."),
        ("What if a spell counts something?", "The number on it is what it comes to if you play it now."),
        ("Why is the diamond on a card dark?", "You do not have the mana for it now."),
    ), "test_the_signs_as_the_wiki_tells_it"),
)

# term, sentence, the test that plays it
_HEARTH, _BURNED, _MINIONS = MANUAL[0][4], MANUAL[1][4], MANUAL[5][4]
GLOSSARY = (
    ("Hearth", "Where the burned cards lie. It holds {HEARTH}, and gives {ONE} mana a turn for each, and {FIRE} for its own fire.", _HEARTH),
    ("Stone", "A card in the hearth: {ONE} mana a turn. With each turn there it costs {LESS} less, if it is taken back.", _HEARTH),
    ("Burn", "Put a card from the hand into the hearth. One card a turn goes in or out: burn one, or take one back.", _HEARTH),
    ("Ember", "Happens when the card is burned.", _BURNED),
    ("Glow", "Works while the card lies in the hearth.", _BURNED),
    ("Trap", "Is burned face down, and springs once, never on its owner’s turn.", _BURNED),
    ("Melt", "The stone is gone, and its mana with it.", _BURNED),
    ("Dim", "That many stones give no mana next turn.", _BURNED),
    ("Taunt", "Whoever attacks must attack this first.", _MINIONS),
    ("Rush", "Can attack minions the turn it comes.", _MINIONS),
    ("Charge", "Can attack the turn it comes.", _MINIONS),
    ("Shield", "The first damage it takes does nothing.", _MINIONS),
    ("Lifesteal", "Its damage heals the hero of its side as much.", _MINIONS),
    ("Poison", "Destroys any minion it hurts.", _MINIONS),
    ("Stealth", "Cannot be attacked or chosen until it attacks.", _MINIONS),
    ("Windfury", "Can attack twice each turn.", _MINIONS),
    ("Freeze", "It misses its next attack.", _MINIONS),
    ("Armor", "Is lost before life.", MANUAL[6][4]),
)

_KINDS = {C.MINION: "Minion", C.SPELL: "Spell", C.WEAPON: "Weapon", C.POWER: "Hero power"}
_PART = re.compile(r" (?=(?:Ember|Glow|Trap): )")


def _key(d: Def) -> schema.CardKey:
    return schema.CardKey(module=f"src.cards.hearth.{d.cls.lower()}", name=d.name)


def _card(d: Def) -> schema.WikiCard:
    body = {"Attack": d.atk, {C.MINION: "Health", C.WEAPON: "Uses"}[d.kind]: d.hp} if d.kind in (C.MINION, C.WEAPON) else None
    key = _key(d)
    return render.card(
        key.module, key.name, apart=d.token or d.kind == C.POWER, rules_text=_PART.sub("\n", C.words(d)), cost=str(d.cost),
        type_line=" · ".join(filter(None, (d.tribe, "Trap" if d.is_trap else _KINDS[d.kind]))),
        face_stats=body, art=picture(d), group=d.cls)


def _served() -> list[Def]:
    """What the page shows, class by class: the hero power, the cards of the decks by cost, what they bring into play."""
    played = {key for cards in LISTS.values() for key in cards}
    order = [*CLASSES, NEUTRAL]
    shown = [d for d in CARDS.values() if d.key in played or d.token or d.kind == C.POWER]
    return sorted(shown, key=lambda d: (order.index(d.cls), d.kind != C.POWER, d.token, d.cost, d.name))


def build() -> schema.WikiPayload:
    numbers = constants()
    cards = [_card(d) for d in _served()]
    return schema.WikiPayload(
        game="hearthstone",
        title="Nine Fires",  # The owner, 2026-12-22: "Nine Fires is a good name." Do not change it without them.
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _RULES + proof, questions)
                for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[render.glossary_entry(numbers, term, sentence, _RULES + proof) for term, sentence, proof in GLOSSARY],
        cards=cards,
        decks=[render.deck(cls, {_key(CARDS[k]): n for k, n in sorted(LISTS[cls].items(), key=lambda kn: CARDS[kn[0]].cost)},
                           line=f"{CARDS[f'hero_{cls}'].name}. {CARDS[f'hero_{cls}'].text}", art=picture(CARDS[f"hero_{cls}"]))
               for cls in CLASSES],
    )
