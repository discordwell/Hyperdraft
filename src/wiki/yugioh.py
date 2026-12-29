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
        ("What becomes of the card when I let it happen?", "It stays where it is, and waits for the next chance. What it let pass is written on it, for both of you.",
         "let it happen or answer"),
        ("Do they learn that I could have answered?", "No. Every card that lay there is marked, whether it could have answered or not."),
        ("Am I asked when I have nothing to answer with?", "Against our bot, no. Against a person, yes, so that the wait tells them nothing."),
        ("Can I play a face-down card without being asked?", "On your own turn, yes: a spell at once, a Quick spell or a trap from the turn after you "
         "set it. A trap that waits for an attack or a summon of theirs only answers."),
        ("Do all answers lie on the field?", "Nearly. Of the cards in your hand only Kuriboh answers on their turn. On your own turn Quick spells do too.",
         "can i use a spell from my hand in his turn", "play a card from my hand on their turn", "answer from my hand"),
        ("What is a face-down card?", "A spell or a trap that waits. It may answer your attack or your summon, and nobody sees what it is before that. A monster can lie face-down too: "
         "that one defends.",
         "what is a face down card", "their hidden card", "the card with its back up"),
        ("How do I use a trap?", "Drag it into your small row, face-down. From the next turn on you are asked whenever it can answer what they do.",
         "how do i use a face down card", "why cant i use my trap", "my trap does nothing when i drag it", "when does a trap go off", "how do i play a trap",
         "how do i lay a card face down",
         "keep my traps in hand or lay them down"),
        ("What did they do in the middle of my attack?", "They turned up a card that lay face-down: a trap or a Quick spell. Such a card may answer an attack or a summon.",
         "they flipped a card in the middle of my attack", "my attack was stopped", "they stopped my attack", "why did nothing happen when i attacked",
         "they played a card in my turn"),
        ("How do I get rid of a face-down card?", "Guess what it is, or destroy it with a spell such as Heavy Storm or Mystical Space Typhoon. Or attack with a monster you can spare: most traps "
         "answer once and are gone.",
         "how do i get rid of a face down card", "destroy their trap", "remove a trap",
         "how do i destroy a trap", "destroy a spell or trap"),
        ("Why has the match stopped?", "They did something that you can answer. Play the card that is lit, or press the button and let it happen.",
         "game stopped and says let it happen", "it is waiting for me", "what does let it happen mean", "what do i have to do now"),
        ("They let my attack pass. Is their card no trap?", "You cannot be sure. They may let a small attack through and keep Mirror Force for a bigger one. The number on the card says how strong the attack "
         "was that it let pass. A card that let your strongest attack pass is most likely none against attacks.",
         "it didnt do anything when i attacked so its not a trap right", "their face down card did nothing", "they did not use their face down card",
         "is their face down card a bluff", "can i attack safely now"),
        ("Does the computer fear my face-down cards?", "Only on Hard. There it thinks of what may lie there, and may hold an attack back. On Regular it plays as if they were nothing, and attacks into "
         "them. On neither level does it know which card it is.",
         "will the computer attack into my face down cards", "can i bluff the computer", "does the computer know what i set",
         "computer attacks into my trap", "does bluffing work"),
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
        ("How do I guess?", "Touch their face-down card on your turn and say what it waits for: an attack, a summon, or neither. Right, and it is destroyed. Wrong, and you "
         "lose {COST}.",
         "how does guessing work", "what happens if i guess wrong", "what happens if i guess right",
         "red question mark on their card what does it do", "the question mark on their face down card"),
        ("Why can’t I guess at their card?", "You can guess once a turn, and only at a card that has let an attack or a summon pass.",
         "why cant i guess their face down card", "guess does not work"),
        ("Why did I lose {COST} life?", "You guessed wrong. That is its price.",
         "lost 1500 life for nothing", "why did i lose 1500"),
    ), "test_a_guess_as_the_wiki_tells_it"),
    ("turn", "Your turn", (
        "Draw a card. Then, in any order: summon or set one monster, play spells, lay cards face-down, turn your monsters, use what they can do.",
        "The first attack opens the battle. After it you may go on attacking, play Quick spells and traps, and guess. Anything else closes the battle for this turn.",
        "When your turn ends you keep {KEEP} cards at most.",
    ), (
        ("What is different on the first turn?", "Whoever begins draws nothing and cannot attack.",
         "cant attack on my first turn", "attack in the first turn"),
        ("Can I still summon or lay cards after my attacks?", "Yes, but it ends your attacks for this turn, also for monsters that have not attacked yet. Quick spells and traps end nothing. So summon first if "
         "everybody shall attack.",
         "lay a trap after attacking",
         "can i still summon after i attacked", "summon after attacking", "can i play a monster after the battle", "set a trap after my attack"),
        ("What if I have too many cards?", "You choose which to discard, as your turn ends.",
         "how many cards can i hold", "max cards in hand", "why do i have to throw a card away"),
        ("How do I play a spell?", "Drag it onto the table and let go. It works at once and goes to the graveyard. Equip and Continuous spells stay.",
         "how do i play a spell", "where did my spell go after i used it", "how do i use a spell", "how do i play a card"),
        ("How do I draw more cards?", "You draw one when your turn begins. More come only from cards that say so.",
         "how many cards do i draw", "how do i draw more cards", "get more cards", "my hand is empty"),
        ("Should I summon first or attack first?", "Summon first. After the first attack you can go on attacking, play Quick spells and traps, and guess. Anything else ends your attacks for this turn.",
         "attack first or summon first", "what comes first", "when do i summon"),
        ("How do I lay a card face-down?", "Drag it onto your side and let go where it says “Face-down”. A monster lies there in defence, and is your one monster of the turn. A spell or a "
         "trap lies in the small row.",
         "how to put a card face down", "set a card", "set a monster", "how do i set a trap", "play a card upside down"),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("monsters", "Monsters", (
        "Your one monster a turn comes from your hand, standing in attack or lying face-down in defence.",
        "Up to level {FREE} it is free. Level {COSTS_ONE} cost a Tribute, one of your own monsters given up. Level {COSTS_TWO} and up cost two.",
        "Once a turn each monster can change between attack and defence, but not in the turn it came, and not after it attacked.",
    ), (
        ("Does a monster that a card summons count as my one?", "No. You still have your one summon of the turn besides.",
         "does marauding captain count as my summon", "is a special summon my one monster"),
        ("How does a face-down monster turn up?", "By your own hand, from the turn after, and then it stands in attack. Or when it is attacked, and then it stays in defence.", "flip my monster i just put face down", "when can i turn my face down monster up", "how do i flip my face down monster", "turn my hidden monster face up", "why cant i flip my monster"),
        ("When does a Flip happen?", "When the monster is turned up: by an attack, by your own hand from the turn after, or by Swords of Revealing Light. After an attack it happens even if the monster fell. Only Ceasefire turns monsters up without it.",
         "does the flip effect still happen when the monster dies", "i attacked a flip monster and killed it", "does flip work when attacked"),
        ("How many monsters can I have?", "Up to {PLACES}. With a full row you can still summon one that costs a Tribute."),
        ("Can I give up a face-down monster?", "Yes."),
        ("Whose graveyard does a stolen monster go to?", "Its owner’s."),
        ("How do I summon a strong monster?", "Give up your own monsters for it: one for level {COSTS_ONE}, two from level {COSTS_TWO} on. Drag it onto the table, and you say whom you give up. "
         "Some cards bring one out without that.",
         "how do i summon a big monster", "how do i summon a strong monster", "blue eyes wont go on the table", "why cant i summon this", "summon a dragon",
         "what do the slots on a card in my hand mean", "two little chests on the card in my hand",
         "what are the 2 small things next to my dragon", "two small black boxes by my monster", "why does my dragon need two monsters",
         "how do i get the big strong monsters out"),
        ("Why can’t I play a second monster?", "One monster a turn, summoned or face-down. Only cards that bring one out themselves make it more.",
         "why cant i play a second monster", "how do i get more than one monster out per turn", "two monsters in a turn", "why cant i summon",
         "how many monsters can i summon", "why cant i summon two monsters", "summon twice"),
        ("How do I turn a monster to defence?", "Pick it up, and beside it stands “To defence”: let go there. Not in the turn it came, and not after it attacked.",
         "how do i switch to defence", "how do i switch to attack", "change to defence", "turn my monster",
         "how do i put my monster in defence", "put my guy in defence", "turn my monster sideways",
         "cant change position", "why cant i turn my monster", "change how it stands"),
        ("What is defence for?", "A monster in defence costs you no life when it falls, unless the attacker pierces, as Airknight Parshath and Spear Dragon do. It lies on its side, uses its DEF, and cannot attack.",
         "what does defence do", "what is defence for", "why does my monster lie on its side", "monster is sideways",
         "a card lying sideways", "the card lying sideways with a blue shield"),
        ("What do ATK and DEF mean?", "ATK counts while a monster stands in attack, DEF while it lies in defence. The higher number wins the fight.",
         "what is atk", "what is def", "the numbers on a monster", "how strong is my monster"),
        ("What does the level of a monster mean?", "How much it costs to summon the monster. Up to level {FREE} it is free, level {COSTS_ONE} cost one of your monsters, higher ones two.",
         "what is a level", "what are the stars on a card"),
        ("Why can’t I play this card?", "You have summoned a monster already this turn, or this one is too strong to come without giving up others. Or a spell has nothing to do now. A "
         "trap is laid face-down first, and works from the next turn on. The cards you can play now have a gold edge."),
        ("Where did my monster go?", "To the graveyard, when it was destroyed or given up. Or it was banished, by D.D. Warrior Lady for one: it lies at the card with a cross and does "
         "not come back. Or they took it: Brain Control and Enemy Controller for a turn, and Thousand-Eyes Restrict swallows it.",
         "they took my monster", "my monster is on their side", "they stole my monster", "my monster disappeared", "my monster is stuck to theirs",
         "my monster is gone and not in the graveyard", "it is not in the graveyard"),
        ("Why did the ATK of my monster change?", "Another card makes it stronger, such as The A. Forces or Command Knight, and its number falls when that card is gone. Blade Knight is stronger "
         "only while you hold one card or none. Breaker the Magical Warrior gives up what it came with.",
         "my monster was stronger before", "my monster lost attack", "why is my monster weaker now", "its number went down again",
         "monster was 1700 and now only 1500 again"),
    ), "test_monsters_as_the_wiki_tells_it"),
    ("attack", "An attack", (
        "Each monster that stands in attack can attack once a turn. The higher number stands.",
        "Against a monster in attack, ATK meets ATK. The weaker one is destroyed, and its side loses the difference.",
        "Against a monster in defence, ATK meets DEF. If the ATK is higher, the monster is destroyed and nobody loses life. If it is lower, nothing is destroyed, and "
        "the attacker’s side loses the difference.",
        "With no monster in the way, the whole ATK hits the player.",
    ), (
        ("What if both numbers are the same?", "Two monsters in attack both fall, and nobody loses life. Against one in defence nothing happens.",
         "1500 against 1500 who wins", "both monsters have the same attack", "same atk who dies", "a tie between monsters"),
        ("What if I attack a face-down monster?", "It is turned up first, and you see what you have run into. Until then its DEF is a question mark."),
        ("What if the target is gone before the blow?", "Your monster may attack again."),
        ("What if my attacker is turned to defence on the way?", "Its attack is over, and it does not get another."),
        ("Can a monster I take attack in the same turn?", "Yes, also when it attacked you the turn before."),
        ("What is the small number beside a life?", "The most the other side’s monsters can take from it in battle, as they stand and if nothing answers. A skull says that it is enough to win."),
        ("How do I attack?", "Drag a monster that stands in attack onto one of theirs. If they have none, drag it onto their life points.",
         "how do i attack", "how do i attack directly", "hit their life", "attack the player", "how do i fight"),
        ("Why can’t my monster attack?", "It attacked already, or it lies in defence. Or you summoned or laid a card after your first attack: that ends your attacks for this turn. Or a "
         "card holds it back. On the first turn of the match nobody attacks.",
         "why cant i attack", "it says the battle is over for this turn", "monster is sideways and wont attack", "my monster does not attack",
         "cannot attack any more",
         "why cant i attack with my new monster", "can my new monster attack at once", "my <level> wont attack"),
        ("Why can’t I attack their life?", "They have a monster. While one of theirs is there, you attack the monsters.",
         "why cant i hit their life directly", "why cant i attack the player", "attack directly does not work"),
        ("How do I block?", "You do nothing for it: as long as you have a monster, they must attack your monsters and not you, and they choose which one. A monster in defence costs you no life when it falls, unless the attacker pierces, as Airknight Parshath and Spear Dragon do.",
         "how do i block", "protect my life", "stop their attack"),
        ("Why did my monster die?", "Its number was lower than the one it fought, or the same while both stood in attack. Or a card of theirs destroyed it. The clock at the top of the"
         " table shows it again.",
         "why did my monster die", "i attacked and my own monster died", "both monsters got destroyed", "my monster was destroyed", "my monster is gone", "why did my <level> die"),
        ("Why did I lose life when I attacked?", "Their monster’s number was higher than yours, and you lost the difference. A face-down monster shows its DEF only then.",
         "why did i lose life when i attacked", "attacked a face down card and i lost life", "i attacked and lost life points",
         "why did i take damage from my own attack"),
        ("Why did they lose no life?", "Their monster stood in defence. Then it is destroyed, and the life is spared, unless your monster Pierces.",
         "beat their monster but they lost no life", "why no damage", "i destroyed a monster and nothing happened"),
        ("Do monsters heal?", "They are never hurt: a monster loses a fight and is destroyed, or it stands there as before.",
         "do monsters heal", "does damage stay on a monster", "health of a monster"),
    ), "test_an_attack_as_the_wiki_tells_it"),
    ("cards", "Spells and traps", (
        "Play a spell from your hand on your turn, or lay it face-down first. A trap always lies face-down first.",
        "Most do what they say and go to the graveyard. Continuous and Equip cards stay, and work for as long as they lie there.",
    ), (
        ("How many can lie in the small row?", "Up to {PLACES}, face-up and face-down together. With a full row you cannot play a spell from your hand.",
         "can i set two traps", "how many traps can i lay"),
        ("What if a card that stays is destroyed?", "What it did is over. A monster it brought back goes with it, and a stolen one goes home."),
        ("What if the monster an Equip card holds is turned face-down?", "The Equip card falls off and goes to the graveyard."),
        ("What is the difference between a spell and a trap?", "A spell can be played from your hand on your turn. A trap is laid face-down first, and works from the next turn on, on their turn too.",
         "difference between spell and trap", "spell or trap", "what is a trap", "what is a spell"),
        ("What are the cards beside my deck for?", "They wait outside it until one of your cards brings them. Metamorphosis turns a monster of yours into one of them.",
         "how to use the cards in the extra pile next to the deck", "the second pile", "what is a fusion monster", "extra deck",
         "the little dragon picture by my deck"),
        ("How do I get a monster back?", "Some cards bring one back from the graveyard, such as Monster Reborn. What is banished does not come back.",
         "get a monster back from the dead", "bring a monster back", "monster back from the graveyard"),
        ("What do the signs on my spell or trap mean?", "They say what it answers while it lies face-down: a sword an attack, an arrow into a box a summon, a setting sun the end of a turn, a pin a card "
         "that stays, a star with spikes a card that is about to hit it, a chain another card. Three dots mean that it answers no attack and no summon.",
         "little sun pin and star on top of my spell", "the small signs on a spell", "black signs over my card", "signs on a trap card",
         "what do the pictures over my card mean"),
    ), "test_spells_and_traps_as_the_wiki_tells_it"),
    ("chain", "An answer to an answer", (
        "An answer is a card being played, so it can be answered too. When nobody adds another, they work one by one, the last one first.",
    ), (
        ("If a card is destroyed before it works, does it still work?", "A card that would have gone to the graveyard anyway does. One that stays must still be there."),
        ("So what does stop a card?", "One that says it undoes it."),
    ), "test_an_answer_to_an_answer_as_the_wiki_tells_it"),
    ("end", "The start and the end", (
        "Both sides have {LIFE} life, a deck of {DECK} cards, and begin with {HAND} in hand. A few decks have some fusion monsters more, which wait beside the deck. Chance says who goes first.",
        "You win when the other side has no life left, or must draw from an empty deck.",
    ), (
        ("What if both lose their last life at once?", "Nobody wins."),
        ("Can I have more than {LIFE} life?", "Yes."),
        ("How do I get life back?", "Only through cards that say so. Spare it instead, with a monster in defence.",
         "how to get more life back", "gain life", "heal"),
        ("How much life do we have?", "{LIFE} each at the start. The blue number on the left is yours, the red one theirs.",
         "how much life do we have", "what is the big blue number on the left", "where is my life", "the red number on the left"),
        ("What happens when my deck is empty?", "Whoever has to draw a card and has none left loses the match.",
         "what happens when my deck is empty", "no cards left", "run out of cards"),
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
