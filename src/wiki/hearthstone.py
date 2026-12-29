"""The wiki of Nine Fires (`hearthstone`): the rules with their small questions, the words, every card with its picture, the nine decks.

`build()` reads the core (`src/engine/hearthstone_core.py`), the cards and the decks (`src/cards/hearth/`). Every number
comes through a `{NAME}` slot out of `constants()`. The sentences of `GLOSSARY` are the ones the board shows on hover
(`frontend/src/table/games/hearthstone/terms.json`); `tests/table/test_hearthstone_rules.py` plays what the
manual says.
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
        ("How do I get more mana?", "Burn a card every turn. Each stone in your hearth gives {ONE} mana, now and in every later turn.",
         "get more mana faster", "not enough mana, only a little mana", "my mana is too low", "mana ramp", "not enough mana", "i never have enough mana", "need more mana", "where does mana come from", "why do i have so little mana", "out of mana", "how to get mana faster", "too little mana"),
        ("Why can't I burn or take back another card?", "One card a turn goes into your hearth or out of it. If you burned one this turn, you can take none back, and the "
         "other way round. A full hand can take none back either.",
         "cant burn another card", "burn two cards in a turn", "why can i only burn one card", "wont let me take a card back out of the fire", "cant take my stone back", "once a turn",
         "put a second card in the fire", "cant put a 2nd card in the fire"),
        ("Does a stone give mana in the turn I burn it?", "Yes, at once.", "mana from a card i just burned", "burn first or play first", "do i get the mana at once"),
        ("What does taking a card back cost?", "The burn of this turn, and the stone's {ONE} mana from then on. Its own cost you pay when you play it.",
         "why did i lose mana", "took my card back and now i have less mana"),
        ("Do I lose the mana at once when I take a card back?", "Not if you have spent {ONE} mana first. After it you can have at most {ONE} mana more than the stones you have left. From the next turn on you have {ONE} less.",
         "if i take a card back do i lose the mana now", "do i lose that mana at once", "take back before or after spending mana"),
        ("What is the small number on a stone?", "What its card costs if you take it back now. It gets {LESS} less with each of your turns.",
         "tiny number on the burned cards", "numbers in the row of stones", "number on the cards in the fire", "number on the cards in the hearth",
         "little number on the card i burned", "what does the number in the corner of a stone mean", "the number on a stone"),
        ("How do I take a card back?", "Drag its stone out of your hearth into your hand, in place of burning a card this turn. Drag it onto the table, and it is taken back and played "
         "in one go.",
         "get a burned card back", "drag a stone out", "take a stone out of the fire", "return a card from the hearth to my hand",
         "can i get a burned card back", "get it back out of the fire",
         "can i get a card back again and how", "get a card back to my hand", "return a card to hand", "put my minion back in my hand", "pick my card up again", "what does take back mean", "how do i get my burned card"),
        ("Can I play a card straight from the hearth?", "Yes. Drag it onto the table: it is taken back and played in one go.",
         "play a burned card", "use a card in the fire", "play a stone"),
        ("When does a card get cheaper?", "At the start of each of your turns.",
         "how did they play such a big card so early", "why was their big minion so cheap", "big dragon on an early turn",
         "how did he get out such an expensive card",
         "how did he get out a dragon that costs so much",
         "how did he get out a 10 mana dragon on turn 6", "why is my card cheaper today", "why did my card cost 0", "why does this card cost less now", "how do cards get cheaper"),
        ("What if the hearth is full?", "It holds {HEARTH} stones, and you can burn no more. If a card burns another one for you, that one goes "
         "to the graveyard, and its Ember still happens.", "what if i burn a card with a full hearth", "my hearth is full", "more than nine stones", "why cant i burn any more", "how many stones can i have", "is there a limit of stones", "too many stones"),
        ("Does it count as my burn when a card burns something?", "No. You can still tend the hearth yourself.", "a card burned something can i still burn", "burn twice in one turn", "second burn"),
        ("Why do I have less mana than last turn?", "A stone is gone from your hearth: you took it back, or a card used it up or stole it. Or a card Dimmed stones for this turn.",
         "where did my mana go", "my mana went down", "less mana than last turn", "why did i lose a stone", "where did my stone go", "a stone is gone", "why did i get only one mana this turn", "i have less mana now"),
        ("Why do they have more mana than I?", "They have more stones, and each gives one mana. Druid cards burn more of them from the top of the deck, besides the one card a turn. Burn a card "
         "every turn, and you keep up.",
         "they have way more mana than me", "druid has more mana", "is he cheating", "the other hero has more mana", "why is he ahead in mana",
         "how can he have 6 mana when i have 3", "he has twice as much mana"),
    ), "test_the_hearth_as_the_wiki_tells_it"),
    ("words", "What a burned card does", (
        "Ember happens when the card is burned, and costs nothing. Glow works for as long as the card is a stone.",
        "A Trap is never played. It is burned face down, gives its mana like every other stone, and springs once, on the enemy's turn. "
        "Then it lies there face up.",
        "When a stone melts, its card goes to the graveyard and its mana is gone. When stones Dim, they give no mana next turn.",
    ), (
        ("How do I play a Trap?", "Burn it. It lies face down in your hearth, gives its mana, and springs by itself on the enemy's turn.",
         "why cant i play my trap", "a trap is burned, not played", "how do traps work", "when does a trap go off"),
        ("What did their card in the hearth just do?", "It was a Trap. It lay there face down, and something you did in your turn set it off. It is used up now, and stays "
         "there as a stone like any other.",
         "one of their burned cards flipped over on my turn", "a card in their fire turned over", "why did my attack go wrong", "something happened when i attacked", "their stone hurt me"),
        ("Can the enemy see my Trap?", "They see that a stone lies face down, and not which Trap it is.", "do they know which trap i have", "is my trap secret", "can they see what i burned", "do my traps show in the hearth", "does the computer know my trap"),
        ("Does an Ember happen again?", "Every time the card is burned. Take it back, burn it again, and it does.", "does the ember work twice", "burn the same card again", "ember a second time"),
        ("Can a Trap spring twice?", "Not by itself. Take it back and burn it again, and it waits once more.", "is a trap used up", "use a trap again", "does my trap stay"),
        ("What if two Traps wait for the same thing?", "They spring in the order you burned them, if there is still something to spring at.", "two traps at once", "which trap goes first", "several traps"),
        ("Can I Dim more stones than I have?", "Yes. As many go dark as lie there when your next turn begins, also one you burn after it. The hearth's own fire always gives its mana.", "dim with no stones left", "not enough stones to dim", "what happens if i have too few stones"),
        ("What happened when I burned that card?", "It has an Ember, the tag with the flame: that happens each time the card is burned. A Glow, the tag with the sun, works for as long as the card "
         "lies in the hearth.",
         "burned a card and something happened", "the card did something in the fire", "got a soldier from burning a card",
         "i threw a card in the fire and a soldier came"),
    ), "test_what_burned_cards_do_as_the_wiki_tells_it"),
    ("turn", "A turn", (
        "You draw {DRAWS} cards. Then do as much as you like, in any order: tend the hearth once, play cards, use your hero power once, attack.",
        "Mana you have not spent is lost when the turn ends.",
    ), (
        ("How do I draw more cards?", "You draw {DRAWS} at the start of every turn. More come only from cards that say so.",
         "get more cards", "i have no cards in hand", "how many cards do i draw", "card draw", "how many cards do i draw each turn", "why did i draw two cards", "how many cards per turn", "when do i draw", "do i draw every turn", "cards each turn", "do i get a new card every turn", "how often do i draw", "how do i get cards when my hand is empty", "my hand is empty", "no cards left in my hand", "which cards draw"),
        ("Does mana I do not spend stay for the next turn?", "No, it is lost.", "do unspent mana carry over", "save mana", "keep mana for later", "leftover mana", "can i save mana", "do i lose mana i dont use", "is unused mana lost", "what happens to mana i dont spend", "save up mana for a big turn"),
        ("What if my hand is full?", "It holds {HAND} cards. One drawn into a full hand goes to the graveyard.",
         "how many cards can i hold", "hand size limit", "drew a card and it went straight to the graveyard", "card went to the discard", "my card was burned when i drew it", "hand size", "maximum hand size", "hand limit", "too many cards in my hand", "my hand is full", "what if my hand is full", "do i have to throw cards away at the end of the turn", "is there a maximum number of cards in hand", "what happens when i draw with a full hand"),
        ("What if my deck is empty?", "Every draw takes back your oldest stone instead. Without a stone it hurts your hero: {ONE} the first time, then {TWO}, then "
         "{THREE}, and so on.", "ran out of cards in my deck now what", "no cards left to draw", "deck runs out", "why do i lose life when i draw", "what happens when my deck is empty", "i have no more cards to draw", "deck ran out", "no cards left to draw do i lose", "my deck is empty", "what if i run out of cards to draw", "do i lose if my library is empty", "deck is at 0"),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("playing", "Playing cards", (
        "A card costs the mana in its corner. A minion joins your side of the table. A spell does what it says and goes to the graveyard. "
        "A weapon gives your hero Attack, for as many blows as it has uses.",
    ), (
        ("Why can't I play this card?", "It costs more mana than you have left, your side is full, or a spell has nothing to aim at. A Trap is never played: burn it. The cards you can "
         "play now are bright, the others dull.",
         "card wont play", "card goes back to my hand", "why was my card refused", "cant play anything", "cant afford a card", "card is grey", "it wont let me play this", "my card is not lit up", "nothing happens when i click the card", "cant use this card", "the card is dark", "clicking the card does nothing", "why is my card greyed out", "card cannot be played", "what does it mean when a card is grey", "my card is dark", "why is this card not bright", "it does not let me play it"),
        ("Why does a spell say 'Nothing to use it on'?", "It needs something to aim at, such as a minion, and there is none it may choose now.",
         "spell says nothing to use it on", "spell has no target", "why cant i use my spell", "nothing to aim at", "can i play it without a target", "card needs a target", "no valid target", "can i waste a card without a target"),
        ("How many minions can I have?", "Up to {BOARD}. With a full side you can play no other, and what a card would summon does not come.",
         "no room for more minions", "my side is full", "maximum minions", "board limit", "is there a limit of minions", "no more room on my side", "maximum minions on the table", "no space for another minion", "how many minions fit on the board", "why cant i put down another minion", "how many taunts can i have"),
        ("What is the round picture under my hero?", "The hero power. Pay the mana on it, once a turn, and it does what it says.",
         "how do i use my hero power", "the circle below my portrait", "round button under my hero", "hero ability", "what is a hero power", "can i use the hero power after attacking", "when can i use the hero power"),
        ("What if I take up a second weapon?", "The first one breaks.", "two weapons", "new weapon while i have one", "what happens to my old weapon"),
        ("Can I play a card that has nothing to aim at?", "A minion, yes: it comes, and the rest does not happen. A spell, no: one that makes a minion larger wants a minion, and you let go of it there.",
         "a card wont go on the table", "it lets me take the card but i cant put it down", "wont go on the table", "golden oath wont go on the table"),
        ("What if a card would cost less than {ZERO}?", "It costs {ZERO}.", "can a card cost nothing", "cost below zero", "is there a lowest price"),
    ), "test_playing_cards_as_the_wiki_tells_it"),
    ("fighting", "Fighting", (
        "Each of your minions can attack once a turn, but not in the turn it comes. It attacks an enemy minion or the enemy hero.",
        "Two minions that fight hurt each other at the same moment, each by its Attack. Damage stays until something heals it. A minion "
        "with no health left dies.",
        "Your hero can attack once a turn too, while it has Attack.",
    ), (
        ("Why can't my minion attack?", "It came this turn, it has attacked already, it is frozen, or it has no Attack. One with Rush or Charge can attack in the turn it comes.",
         "my minion wont attack", "why cant my new minion attack", "minion cant attack yet", "it arrived this turn", "summoning sickness", "it wont let me attack", "the minion is grey", "attack button does nothing", "nobody of mine can attack", "my minion just stands there", "minion cannot attack this turn", "my <minion> wont attack"),
        ("Why can't I attack their hero?", "A minion of theirs has Taunt: attack that one first. A minion with Rush can attack only minions in the turn it comes.",
         "cant hit the enemy hero", "cant attack the face", "something stands in the way", "a taunt stands in the way", "it cannot attack that", "why must i attack this minion"),
        ("Why did their minion attack at once?", "It has Charge, or Rush, which lets it attack minions in the turn it comes.",
         "why did their minion attack right away", "their minion attacked the turn it came"),
        ("Why did my minion die?", "It had no health left. When minions fight, both are hurt, the one that attacks as well: look at the Attack of the other one first.",
         "why did my minion die when i attacked with it", "my attack hurt my own minion", "do they hit back", "does the other one strike back", "my minion was killed", "attacked his guy and mine died too", "my minion died when it attacked", "where did my minion go", "my minion is gone", "what killed my minion", "my minion disappeared", "why was my minion destroyed", "what happened to my minion", "why did my minion die when it attacked", "my minion died though it attacked", "why did my <minion> die"),
        ("Do minions heal after the turn?", "No. Damage stays until something heals it.",
         "does damage heal", "does health come back", "do minions regenerate", "does damage stay", "do minions heal at the end of the turn", "is damage permanent", "does a hurt minion get better", "why is my minion still damaged", "does a wounded minion stay wounded", "do they recover next turn", "does my minion keep damage next turn", "is damage gone next turn", "what happens to minions when the turn ends", "does damage go away by itself", "do they heal by themselves"),
        ("Why did my hit do nothing?", "The minion had a Shield, and the first damage it takes does nothing. The next hit counts.",
         "hit it for 4 and nothing happened", "my attack did no damage", "damage did not work", "why did my minion lose its shield", "what does a shield do", "shield is gone"),
        ("Can a minion attack twice?", "One with Windfury, such as Tide Dragon. Chain Fang may attack again after it attacks and kills a minion. All others attack once a turn.", "attack two times", "can i attack again", "it has attacked", "can i attack more than once a turn", "attack twice", "how many times can a minion attack", "can i attack twice", "how often can i attack", "why only one attack per turn", "can the same minion attack again", "how many attacks do i have", "one attack per turn", "can i attack with a minion twice", "how often can a minion attack"),
        ("Can my hero attack?", "Yes, once a turn, while it has Attack from a weapon, a card or its power.",
         "can my hero hit too", "how do i attack with my hero", "your hero has no attack", "how do i use a weapon", "how do i get a weapon", "should i attack with my hero", "how does my hero get attack", "when can my hero hit"),
        ("How do I get health back?", "Some cards heal, and what a minion with Lifesteal deals heals your hero. A hero never has more than {LIFE}.",
         "how do i heal my hero", "get life back", "restore health", "heal myself", "how do i heal", "can i heal", "i am low on life what can i do", "restore life", "get my life up again", "is there any healing", "how to recover life", "i am low on life"),
        ("Is my hero hurt when it attacks?", "By a minion, yes, as much as its Attack. An enemy hero does not hit back, whatever attacks it.", "does my hero attack hurt me", "do i lose life when my hero attacks", "does my hero get hurt when he attacks", "does my hero lose life when he attacks", "does my weapon hurt me", "does the enemy hero hit back", "is my minion hurt when it attacks the hero"),
        ("Can healing give more health than before?", "No. A minion heals up to its own health, a hero up to {LIFE}.", "heal above the maximum", "how much life can a hero have", "can i have more than 30 life", "overheal", "can the enemy heal over 30"),
        ("Two minions die at once, and both do something then. Which is first?", "Those of the player whose turn it is, from left to right.", "order of last words", "which death effect happens first", "both minions die what comes first"),
        ("How do I attack?", "Drag a minion onto one of theirs, or onto their hero. Each can attack once a turn, from the turn after it came. If a minion of theirs has Taunt, "
         "attack that one first.",
         "drag my minion to attack", "hit their hero"),
        ("How do I block?", "You do nothing for it: in their turn they choose what each minion attacks. But a minion of yours with Taunt must be attacked first, before your "
         "hero and the others.",
         "protect my hero", "defend my hero", "guard my hero from attacks", "does taunt protect my other minions", "what does taunt do", "how do i protect a small minion", "can i choose who blocks"),
    ), "test_fighting_as_the_wiki_tells_it"),
    ("abilities", "Words on minions", (
        "Taunt, Rush, Charge, Shield, Lifesteal, Poison, Stealth, Windfury and Freeze mean the same on every card. Each is explained "
        "under Words.",
    ), (
        ("Does Taunt stop spells?", "No. It only stops attacks, of minions and of heroes.", "cast a spell past taunt", "can my spell hit behind a taunt minion", "does the hero power care about taunt"),
        ("Does a minion with Taunt and Stealth stand in the way?", "Not before it has attacked and is seen.", "taunt and stealth together", "hidden taunt minion"),
        ("Does Stealth keep a minion safe from everything?", "From being attacked or chosen by the enemy. What hits all minions hits it too, and you can "
         "choose it yourself. It ends when the minion attacks.", "how do i kill a stealth minion", "hit a hidden minion", "can i attack a minion in stealth", "is roof runner still hidden after it attacked", "when does stealth end", "does stealth stay after an attack", "i cannot attack that minion", "how do i hit an invisible minion"),
        ("Does Poison work through a Shield, or on a hero?", "Neither. It must hurt a minion.", "poison and shield", "does poison kill my hero", "poison on a hero", "does silent visitor kill a shield", "silent visitor against a shield"),
        ("Does Lifesteal count damage the minion had no health for?", "Yes, all of it.", "how much does lifesteal heal", "lifesteal on a small minion"),
        ("When does a frozen minion thaw?", "At the end of its owner's next turn.", "my guy is frozen how long", "how long does freeze last", "unfreeze my minion"),
    ), "test_words_on_minions_as_the_wiki_tells_it"),
    ("winning", "Winning", (
        "Each hero has {LIFE} Health. Bring the other one to {ZERO} and you win. Armor is lost before Health.",
    ), (
        ("What if both heroes fall at once?", "Nobody wins.", "can it be a draw", "both heroes dead", "tie", "who wins when both die", "what if we both lose at the same time", "can we tie", "is there a tie", "what if both of us are at zero", "both dead at the same time who wins", "nobody won what happened"),
        ("Is there a limit to Armor?", "No.", "how much armor can i have", "most armor"),
    ), "test_winning_as_the_wiki_tells_it"),
    ("start", "The start", (
        "Chance says who begins. That player is dealt {DEALT_FIRST} cards. The other one is dealt {DEALT_SECOND}, and has {LATE} more "
        "mana in the first turn. Each may put back any of the cards, once, and draws as many new ones.",
        "A deck is {DECK} cards, no more than {COPIES} of each. Every class has one, and a hero power of its own.",
    ), (
        ("How many cards are in a deck?", "{DECK}, no more than {COPIES} of each.", "deck size", "how big is my deck", "how many copies of a card", "how many cards in a deck", "how many of the same card", "is there a second one of this card in my deck", "do i have another one of these", "duplicates in the deck", "how often is a card in the deck"),
        ("Can a card I put back come straight back?", "No. The new ones are drawn first. If your deck holds a second copy, that one can come.", "do i get the same card again", "mulligan same card"),
    ), "test_the_start_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, to read what it says there and why.",
        "Numbers: {{mana:{THREE}}}mana, {{attack:{THREE}}}Attack, {{life:{THREE}}}Health, {{plate:{THREE}}}Armor, {{uses:{TWO}}}blows left in a weapon, "
        "{{burst:{THREE}}}damage a stone deals if you choose it.",
        "Not as printed: {{mana:{TWO}:down}}{{attack:{THREE}:up}}gold is better, {{mana:{THREE}:up}}{{attack:{ONE}:down}}red is worse, and the small point "
        "says more or less. {{mana:{THREE}:next}}Unlit is the mana of a turn still to come.",
        "At a hero's Health: {{deals:{THREE}}}so much the other side can deal to him in its turn, {{adds:+{TWO}}}so much more with one card out of its fire, "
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
        ("What is the small number that comes over another?", "What that one will be after the move you are about to make.", "little number above the health", "second number over a minion", "number shows up when i aim"),
        ("What if a spell counts something?", "The number on it is what it comes to if you play it now.", "number on the spell changes", "why does the number on my spell change", "how much damage will my spell do"),
        ("Why is the diamond on a card dark?", "You do not have the mana for it now.",
         "why is my card grey", "all my cards are grey", "greyed out card", "dark card in my hand", "dim card"),
    ), "test_the_hearth_as_the_wiki_tells_it"),
)

# term, sentence, the test that plays it
_HEARTH, _BURNED, _MINIONS = MANUAL[0][4], MANUAL[1][4], MANUAL[5][4]
GLOSSARY = (
    ("Hearth", "Where the burned cards lie. It holds {HEARTH}, and gives {ONE} mana a turn for each, and {FIRE} for its own fire.", _HEARTH),
    ("Stone", "A card in the hearth: {ONE} mana a turn. With each turn there it costs {LESS} less, if it is taken back.", _HEARTH),
    ("Burn", "The card goes into the hearth and is a stone from then on. Each turn one card goes in from the hand, or one stone back to it. A card or a hero power can burn more on top of that.", _HEARTH),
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
    ("Armor", "Is lost before Health.", MANUAL[6][4]),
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
