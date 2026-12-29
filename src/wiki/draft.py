"""The draft's wiki: the packs, the deck, the three matches, Magic's rules in plain words, and every card with its picture.

`build()` reads the cube (`src/cards/cube/`), the draft (`src/engine/draft_run.py`, `src/ai/draft/run.py`) and the core
(`src/engine/draft_core.py`). Every number comes through a `{NAME}` slot out of `constants()`. The sentences of
`KEYWORDS` are the ones a card says on hover (`frontend/src/table/magic/terms.json`); `tests/draft/test_wiki.py` holds
the two together and plays what the manual says.
"""

from __future__ import annotations

from src.ai.draft.drafter import DECK, SPELLS
from src.ai.draft.run import LEAST, NAMES
from src.cards.cube import BASICS, CUBE
from src.cards.cube.decks import DECKS, listed
from src.cards.cube.plans import PLANS
from src.engine import draft_core as C
from src.engine import draft_run as R
from src.engine.draft_core import CARDS, Card
from src.table.games._draft_board import picture

from . import magic_asks, render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_RULES = "tests/draft/test_wiki.py::"


def constants() -> dict[str, object]:
    return {
        "CARDS": len(CUBE), "DEALT": R.SEATS * R.PACKS * R.SIZE, "SEATS": _WORDS[R.SEATS].capitalize(), "PACKS": _WORDS[R.PACKS], "PACK": R.SIZE,
        "TAKE": _WORDS[R.TAKE], "OTHERS": _WORDS[len(NAMES)], "SEEN": R.SEATS * R.TAKE, "POOL": R.PACKS * R.SIZE, "FIRST": NAMES[0], "SECOND": NAMES[1], "THIRD": NAMES[2],
        "LEAST": LEAST, "SPELLS": SPELLS, "LANDS": DECK - SPELLS, "LIFE": C.START_LIFE, "HAND": _WORDS[C.HAND_SIZE], "ENOUGH": C.ENOUGH,
        "BACK": _WORDS[len(range(R.SEATS * R.TAKE, R.SIZE, R.TAKE))], "LEFT": R.SIZE - R.SEATS * R.TAKE,
        "ZERO": 0, "ONE": 1, "TWO": 2,
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("packs", "The packs", (
        "{SEATS} of you sit at the table, and each opens a pack of {PACK} cards. Take {TAKE}, and hand the rest to your neighbour. "
        "Take {TAKE} of what comes to you, and so on until the packs are empty.",
        "There are {PACKS} packs each. The first goes round to the left, the second to the right, the third to the left. In the end "
        "you have {POOL} cards.",
    ), (
        ("Can the same card be there twice?", "No. There are {CARDS} different cards, one of each, and {DEALT} of them are in the packs of a draft.",
         "should i take a second copy"),
        ("Do I see a pack again?", "The first {BACK} packs you look at come back, once each of you has taken {TAKE} cards from them. So the very first is back with {LEFT} cards left, and the page shows which the others took.",
         "does this pack come back to me", "will the pack come back", "does the pack come round again", "take the other card later", "is the second best card still there later"),
        ("What do I know of the others?", "How many cards they have taken and, from the second pack on, the two colours most of those are. The signs of these colours stand beside the name, and mostly they play those two.",
         "little signs next to a name", "signs beside adas name", "which colours do the others play", "what do the others draft", "colour signs next to the people"),
        ("How many colours should I take?", "Two. With three you will too often hold a card and not the land for it.",
         "how many colors should i play", "how many colors should i pick", "one colour or two", "three colours"),
        ("What should I look for?", "Something to do with two mana, ways to kill a creature, and creatures. Then for what your two colours do together: "
         "the ready decks below show it for every pair."),
        ("What is a draft?", "{SEATS} players open packs, take cards from them and pass the rest on. Each builds a deck from what they took, and then you play the others, one "
         "after another.",
         "what do i do here", "what is drafting", "how does the draft work",
         "never done a draft", "what even is a draft"),
        ("How many cards do I take?", "Always {TAKE} from a pack, until it is empty: press those you want, then the button. After {PACKS} packs each you have {POOL} cards.",
         "how many cards do i pick", "why can i only take two cards", "take more than two", "how many packs are there", "how long does the draft take",
         "pressed a card and it says one more", "why must i take another one", "one more button",
         "the take two button does nothing", "i cant press take two"),
        ("Can I change my pick?", "Until you pass the pack on. After that what you took stays yours, and what you left is gone.",
         "cant change my pick anymore", "put a card back", "i took the wrong card"),
        ("Where are the cards I took?", "In front of you, below the pack, sorted by what they cost.",
         "can i see what i picked", "where are my cards", "what have i taken so far", "see my picks", "look at the cards i have"),
        ("Where did the other cards go?", "The others took them while the pack went round. When a pack comes back, the small pictures under it show which: so you see what they want.",
         "small pictures under the pack", "little cards below the pack", "row of small cards under the pack",
         "where did my card go in the pack", "the good card i saw is gone from the pack", "what did the others take", "can i see what the others took",
         "the card i wanted is gone now"),
        ("What do the arrows between the people mean?", "They show to whom you hand the pack. They turn with every new pack.",
         "arrows between the people", "which way do the packs go", "pass left or right"),
        ("Why did all the cards change?", "You took your {TAKE} cards, and the pack went on to your neighbour. What lies there now is the pack that your other neighbour has handed you.",
         "all the cards are different now", "the cards changed after i picked", "these are not the same cards"),
        ("What is the yellow label with the colours?", "What most of your cards would make together: a kind of deck, such as Evolve. Rest the mouse on it, or a finger, and it says how it is played.",
         "what does evolve mean next to my cards", "the yellow label at the bottom", "the name with three colours", "what does it say my deck is"),
        ("What are the landscapes at the top while I pick?", "The colours you have taken so far. The more cards you take of a colour, the more of the windows show its country, and the small card there says "
         "how many you have. The sun stands for white, the drop for blue, the skull for black, the flame for red and the tree for green.",
         "numbers in the windows with sun and tree", "what do the sun and the drop mean", "sun skull tree flame drop",
         "pictures of the sea and trees at the top", "the row of little pictures", "the landscapes between the people"),
    ), "test_the_packs_as_the_wiki_tells_it"),
    ("deck", "Your deck", (
        "A deck has at least {LEAST} cards. The usual is {SPELLS} of those you took and {LANDS} lands, and one like that is laid out for you.",
        "Change what you like: put cards in or out, and give or take lands. Lands cost nothing. There are as many as you want.",
    ), (
        ("May it have more than {LEAST}?", "Yes. But then you draw your best cards less often."),
        ("May I change it between two matches?", "Yes."),
        ("How do I build my deck?", "One is laid out for you already: play it, or touch a card to put it in or out. Two colours, {SPELLS} cards and {LANDS} lands. You can change it again between two matches.",
         "how do i make a deck", "change my deck", "can i change my deck", "can i change the deck it built", "change my deck after a match", "should i just use the deck it made", "is the deck good",
         "swap a card in my deck for one at the side", "how to swap a card in my deck after the packs", "put in a card from the side",
         "how many lands should i play"),
        ("How many cards must a deck have?", "At least {LEAST}, with the lands. The usual is {SPELLS} cards and {LANDS} lands.",
         "how many cards in the deck", "how many lands do i need", "how many lands should i have", "how big is a deck",
         "are 19 lands too many", "too many lands in my deck", "how many lands for 40 cards"),
        ("Why can’t I press Play?", "Your deck has too few cards. Put some in, or give it more lands, until there are {LEAST}.",
         "play button is grey", "cant start the match", "play does not work",
         "cant start with my deck"),
        ("How do I add lands to my deck?", "With the plus and the minus under each colour. They cost nothing. Until you do, the lands follow the colours of your cards by themselves.",
         "how do i get more lands in my deck", "lands changed when i added a card", "plus and minus under the windows", "more lands of one colour",
         "more forests and less islands",
         "should i take a land", "are there lands in the packs"),
        ("Why are some of my cards not in the deck?", "You took {POOL}, and a deck needs only about {SPELLS} of them, in two colours. Touch one to put it in.",
         "some of my cards are not in the deck why", "unused cards", "cards left over", "sideboard",
         "it left out half of my cards"),
        ("What does the magic wand do?", "It lays out the best deck of your cards in two colours, with its lands. Undo brings yours back.",
         "magic wand icon", "the wand", "build the deck for me"),
        ("What do the circles with numbers over the cards mean?", "What the cards under them cost. The number beside a circle says how many of your cards cost that.",
         "circles with 1 2 3 4 over the cards", "numbers over the piles", "the piles of cards"),
    ), "test_the_deck_as_the_wiki_tells_it"),
    ("matches", "Three matches", (
        "You play {FIRST}, {SECOND} and {THIRD} once each, and they play each other. Whoever stands nearest to you is next.",
        "Win, and you take a card out of the deck you beat. It starts your next match in your hand: an eighth card, and the other side sees it. While you hold it, you may keep eight cards at the end of a turn. The others do the same when they win.",
        "After three matches the draft is over, and what stays is your record.",
    ), (
        ("Is the card I won always in my first hand?", "Yes, as an eighth card, in every match from then on, until you win another. Then the new one takes its place, and the older one is yours to put into your deck.",
         "does the card i won stay", "the card i won is in my hand again", "how long do i keep the card i won",
         "opponent has 8 cards at the start", "why do they have eight cards", "the card with plus one", "plus 1 with a hand of cards",
         "an extra card at the start", "card i won from ada isnt in my deck", "where is the card i won", "the card i took is not in my deck"),
        ("What if I send that hand back?", "You keep the eighth card."),
        ("Do I have to throw a card away because of it?", "No. It does not count among the {HAND} you may keep at the end of a turn, for as long as you hold it.",
         "eighth card discard", "does the card i won count for my hand", "why do i keep eight cards"),
        ("Do they lose the card I take?", "No, you take a copy. Whoever beats you does the same, and you keep yours."),
        ("Is the draft over when I lose a match?", "No, you play all {OTHERS} matches, whatever happens. But only when you win do you take a card out of their deck, and whoever beats you takes a copy of one of yours. After the last match nobody does.",
         "i lost a match is the draft over", "i lost the first match", "what if i lose one", "lost against ada is it over now", "do i play again after losing"),
        ("And after the last match?", "No card. There is no match left to play it in."),
        ("Do I have to take a card?", "No."),
        ("Can I stop in the middle?", "At any point. The draft waits for you on its door."),
        ("What if a match ends with no winner?", "It counts as lost."),
        ("Who are {FIRST}, {SECOND} and {THIRD}?", "The three who draft with you. The computer plays them, and you meet each of them once.",
         "who are ada bruno and cleo", "who do i play against", "are the others real people"),
        ("Do I keep my cards for the next draft?", "No. Every draft starts with new packs.",
         "do i keep my cards for next time", "collect cards", "keep my deck", "start again"),
        ("Can I play without drafting?", "Yes: on the draft’s first page, choose a deck that is ready.",
         "can i play a deck without drafting", "skip the draft", "ready deck", "play at once"),
        ("How do I get a card of the deck I beat?", "Win a match, and right after it you take one card out of their deck. It starts your next match in your hand. After the last match there is none to"
         " take.",
         "i won how do i get one of their cards", "i beat ada where is my card", "when do i get the card"),
    ), "test_the_three_matches_as_the_wiki_tells_it"),
    ("start", "How a match begins", (
        "Each side has {LIFE} life and {HAND} cards. Chance says who begins, and that player does not draw on the first turn.",
        "Don’t like your hand? Shuffle it in and draw {HAND} new ones. For each time you did, you put a card of your choice under your library.",
    ), (
        ("Which hand should I keep?", "One with three or four lands and something to play by the third turn. Two lands will do when several of your cards cost one or two. With one land or six, take a new hand.",
         "keep a hand with two lands", "keep a hand with one land", "should i keep my hand", "should i keep this hand", "is my hand good",
         "should i mulligan"),
        *magic_asks.START,
    ), "test_the_start_as_the_wiki_tells_it"),
    ("turn", "A turn", (
        "Your tapped cards stand up again, and you draw a card. Then lay a land, cast what you can pay for, attack once, and cast more if you like.",
        "Each land gives one mana of its colour a turn. The signs in a card’s corner say what it costs: a colour must be paid with that colour, "
        "the grey number with any. The table taps your lands for you.",
        "One land a turn, no more.",
    ), (
        ("Does mana last until the next turn?", "No. A land you did not use is only ready again."),
        ("Before the attack or after it?", "Cast a creature after the attack, mostly: they have to block without knowing it.",
         "play creatures before or after attacking", "cast first or attack first"),
        ("What if I hold too many cards?", "At the end of your turn you throw cards away until you hold {HAND}. A card you won from a deck you beat does not count.",
         "how many cards can i hold", "had to throw cards away", "hand limit"),
        *magic_asks.lands(),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("casting", "Casting and answering", (
        "Creatures, sorceries, artifacts and enchantments are cast on your own turn, before or after the attack. An instant can be cast at any time, "
        "on their turn too.",
        "What is cast does not happen at once: the other side may answer. Answers happen first, the last one cast before the others.",
        "You are asked when you hold something that can answer: when they attack, at the end of their turn, and when an answer would do less afterwards. "
        "“More buttons” in the menu puts “Ask me” beside the big one: with it you are asked every time.",
    ), (
        ("What if a spell’s target is gone when it happens?", "Then nothing happens. The spell is spent."),
        ("Can I still use a creature’s ability when they kill it?", "Yes, in answer. What you used happens even when the creature is gone."),
        ("Why did I draw a card without being asked, when its text says “you may”?",
         "Drawing is never worse than not drawing while your deck lasts, so it is simply done. With {ENOUGH} cards or fewer left in your deck you are asked, and always when you would have to discard a card for it.",
         "drew a card without asking", "smuggler's copter drew by itself", "you may draw a card but i was not asked"),
        ("Do they get to answer a land?", "No. Laying a land and tapping for mana happen at once."),
        ("What does it mean to counter a spell?", "It does not happen, and goes to the graveyard. A creature that was countered never came."),
        *magic_asks.CASTING,
        ("Why can’t I play my counterspell?", "It answers a spell, so it can be played only while theirs is waiting to happen. Keep the lands for it unused: you are asked when they cast one.",
         "a card that counters a spell wont play", "counter target creature spell wont play", "cant cast exclude", "when can i counter something"),
    ), "test_casting_as_the_wiki_tells_it"),
    ("fight", "The fight", (
        "Drag creatures to the middle to attack. They tap, and always go for the player, never for a creature. A creature cannot attack in the turn "
        "it came.",
        "The other side chooses who blocks whom. Only a creature that is not tapped can block. Those that fight hurt each other at the same moment, "
        "each by its power. An attacker nobody blocks hurts the player.",
        "Damage as high as its toughness kills a creature. What survives is whole again at the end of the turn.",
    ), (
        ("May two of mine block one attacker?", "As many as you like. A creature blocks only one attacker."),
        ("What if I block and the blocker is killed before the damage?", "The attacker stays blocked and does not hurt you, unless it has trample."),
        ("Can a creature that attacked block on their next turn?", "No, it is still tapped, unless it has vigilance."),
        ("What does it mean that a creature is tapped?", "It lies on its side: it has been used. It stands up when its owner’s next turn begins."),
        ("Can a creature that just came block?", "Yes."),
        ("Do I see how it will end?", "Yes: who falls and both lives after it, before you agree. A card they play in answer can still change it."),
        *magic_asks.FIGHT,
    ), "test_the_fight_as_the_wiki_tells_it"),
    ("cards", "Where cards go", (
        "What has died, been used up or been thrown away goes to its owner’s graveyard. Some cards bring things back from there. Exiled cards are out of "
        "the match.",
        "A token is a creature or thing made by another card. When it leaves the table it is gone.",
    ), (
        ("What if a creature leaves and comes back?", "It is a new one: no counters, no damage, nothing attached, and it cannot attack this turn. What it does "
         "when it enters, it does again."),
        ("What if I have the same legendary creature twice?", "The older one goes to the graveyard."),
        ("What becomes of an aura when its creature dies?", "It goes to the graveyard too. Equipment stays on the table."),
        *magic_asks.CARDS,
        ("Why did my creature get bigger?", "Its card says when, or another card gave it something. With evolve it gets a counter each time a larger creature comes to your side. Counters "
         "stay, and what lasts until end of turn does not.",
         "my creature grew by itself", "my creature got bigger when i played another one", "my creature got bigger when i put another one down", "why does it have a plus one now"),
    ), "test_where_cards_go_as_the_wiki_tells_it"),
    ("winning", "Winning", (
        "Bring the other side from {LIFE} life to {ZERO}. Whoever has to draw a card and has none left loses too.",
    ), (
        ("Can I have more than {LIFE} life?", "Yes, as much as you can gain."),
        ("What if both fall to {ZERO} at once?", "Nobody wins."),
        *magic_asks.WINNING,
    ), "test_winning_as_the_wiki_tells_it"),
    # Drawn by `frontend/src/table/games/draft/manual.tsx`, which has every sign of the match by its name.
    ("signs", "The signs of a match", (
        "Each sign and what it means. In a match, point at one or rest a finger on it, and it says what it means there.",
        "Mana: {{W}}\u00a0white, {{U}}\u00a0blue, {{B}}\u00a0black, {{R}}\u00a0red, {{G}}\u00a0green. {{{TWO}}}\u00a0is two mana of any colour, {{X}}\u00a0is as much as you choose to pay, {{R/W}}\u00a0is either of the "
        "two, and {{T}}\u00a0means that the card is tapped for it.",
        "A land: {{open}}its window is open, it has mana for you. {{shut}}With the blind down it is tapped.",
        "A player: {{die:{LIFE}}}your life, {{die:{LIFE}:foe}}theirs. After the arrow stands what an attack, or the card you hold, will leave of it: "
        "{{later:{TWO}:down}}less, {{later:{LIFE}:up}}more, {{ends}}nothing. {{lamp}}The lamp is lit when the match waits for you.",
        "A creature: {{plate:{TWO}/{TWO}}}how much damage it deals, and how much kills it. {{plate:{TWO}/{TWO}:up}}Blue is more than printed, "
        "{{plate:{ONE}/{ONE}:down}}red is less. {{ball:{TWO}}}Its +{ONE}/+{ONE} counters, which are in its numbers already. {{wound:{ONE}}}Damage it has taken this turn.",
        "What a creature has: {{isFlying}}flying, {{isReach}}reach, {{isFirstStrike}}first strike, {{isDoubleStrike}}double strike, {{isDeathtouch}}deathtouch, "
        "{{isLifelink}}lifelink, {{isTrample}}trample, {{isVigilance}}vigilance, {{isHaste}}haste, {{isMenace}}menace, {{isIndestructible}}indestructible, "
        "{{isShadow}}shadow, {{isDefender}}defender, {{isProwess}}prowess, {{isEvolve}}evolve, {{isRegenerate}}regenerate.",
        "How it stands: {{snail}}it came this turn and cannot attack yet, {{isMustAttack}}it has to attack, {{isCantBlock}}it cannot block, {{isCantBeBlocked}}nobody can block it, "
        "{{isCantBeBlockedByPowerOrLess}}nobody with power {TWO} or less can block it, {{isStaysTapped}}it will not stand up next turn, "
        "{{isGoesBack}}it is only borrowed, {{isEvoked}}it leaves once it has done its thing.",
        "In a fight: {{damage:{TWO}}}so much gets through to you, {{damage:{TWO}:foe}}and so much to them. {{crack}}It dies. {{gone}}It is exiled. {{perhaps}}It may die: that depends on what "
        "is still to be chosen. {{takes:{ONE}}}It takes so much damage and lives.",
        "On a card: {{tick}}it is chosen, {{crossed}}the spell is countered.",
    ), (
        ("Why is the skull on a mana sign?", "There it is black mana. Behind the arrow at a player’s life it means that nothing is left.",
         "what does the skull mean", "the skull"),
        ("Why do the numbers change while I hold a card?", "They show what they will be if you play it there."),
        ("What are the windows with landscapes?", "Your lands. With the window open a land has mana for you, with the blind down it has been used this turn.",
         "what are the little windows with landscapes", "what are the windows", "why is the blind down", "the blinds", "blue curtains in the windows", "curtain in a window", "the curtains are closed", "blinds down in my windows"),
        ("What do the dice show?", "The blue die is your life, the red one theirs. At nothing a player has lost.",
         "what are the dice", "blue dice with 20", "red dice", "where do i see my life", "how much life do i have"),
    ), "test_the_signs_as_the_wiki_tells_it"),
)

_FIGHT, _CARDS, _CAST, _WORD = MANUAL[6][4], MANUAL[7][4], MANUAL[5][4], "test_the_words_as_the_wiki_tells_them"
#: What the rules call things: said here only.
THINGS = (
    ("Tap", "Turn a card on its side: it has been used. It stands up when its owner’s next turn begins.", _FIGHT),
    ("Token", "A creature or thing that another card made. When it leaves the table it is gone.", _CARDS),
    ("Exile", "Out of the match, and not in the graveyard.", _CARDS),
    ("Graveyard", "Where a player’s used and dead cards lie, face up.", _CARDS),
    ("Sacrifice", "Put one of your own things into the graveyard. Nothing can save it.", _CARDS),
    ("Counter target spell", "The spell does not happen and goes to the graveyard.", _CAST),
    ("+{ONE}/+{ONE} counter", "One more power and one more toughness, for as long as the creature is on the table.", _CARDS),
    ("Mana value", "What a card’s mana cost adds up to, whatever you really paid.", _CAST),
)
#: What a card says of itself on hover.
KEYWORDS = (
    ("Flying", "Only creatures with flying or reach can block it.", _WORD),
    ("Reach", "Can block creatures with flying.", _WORD),
    ("First strike", "Hits before creatures without it. What it kills does not hit back.", _WORD),
    ("Double strike", "Hits twice: once before the others, and once with them.", _WORD),
    ("Deathtouch", "Any damage it does to a creature kills it.", _WORD),
    ("Lifelink", "You gain as much life as the damage it does.", _WORD),
    ("Trample", "What is left over after killing the blockers hits the player.", _WORD),
    ("Vigilance", "Does not tap to attack, so it can still block.", _WORD),
    ("Haste", "Can attack and tap the turn it comes.", _WORD),
    ("Exert", "It does more now, and does not stand up when your next turn begins.", _WORD),
    ("Flash", "Can be cast at any time an instant could.", _WORD),
    ("Menace", "Only two or more creatures together can block it.", _WORD),
    ("Indestructible", "Damage and “destroy” do not kill it.", _WORD),
    ("Shadow", "Only creatures with shadow can block it, and it can block only those.", _WORD),
    ("Defender", "Cannot attack.", _WORD),
    ("Prowess", "Gets +{ONE}/+{ONE} until end of turn each time you cast a spell that is no creature.", _WORD),
    ("Evolve", "Gets a +{ONE}/+{ONE} counter when a creature with more power or more toughness comes to your side.", _WORD),
    ("Undying", "When it dies without a +{ONE}/+{ONE} counter, it comes back with one.", _WORD),
    ("Mentor", "When it attacks, another attacker with less power gets a +{ONE}/+{ONE} counter.", _WORD),
    ("Battle cry", "When it attacks, every other attacker gets +{ONE}/+{ZERO}.", _WORD),
    ("Ninjutsu", "When nobody blocks one of your attackers, pay this: the attacker returns to your hand and the ninja attacks in its place.", _WORD),
    ("Changeling", "Counts as every kind of creature.", _WORD),
    ("Delve", "Cards of your graveyard can be exiled to pay for it, {ONE} each.", _WORD),
    ("Cascade", "Turn cards up until one costs less. Cast that one free.", _WORD),
    ("Rebound", "Cast it a second time, free, at the start of your next turn.", _WORD),
    ("Flashback", "Can be cast once more from your graveyard, for this cost.", _WORD),
    ("Evoke", "Cast it for this cost instead: it comes, does its thing and leaves.", _WORD),
    ("Kicker", "Pay this too, and it does more.", _WORD),
    ("Cycling", "Pay this and throw the card away to draw one.", _WORD),
    ("Equip", "Pay this to put it on a creature of yours. Only in your main phase.", _WORD),
    ("Crew", "Tap creatures with this much power together, and it is a creature until end of turn.", _WORD),
    ("Outlast", "Pay this and tap it for a +{ONE}/+{ONE} counter. Only in your main phase.", _WORD),
    ("Adapt", "If it has no +{ONE}/+{ONE} counters, put this many on it.", _WORD),
    ("Monstrosity", "Once only: put this many +{ONE}/+{ONE} counters on it.", _WORD),
    ("Investigate", "Make a Clue: pay {TWO} and give it up to draw a card.", _WORD),
    ("Scry", "Look at the top cards of your library, and leave each there or put it on the bottom.", _WORD),
    ("Explore", "Turn up your top card. A land goes to your hand; for anything else the creature gets a +{ONE}/+{ONE} counter.", _WORD),
    ("Populate", "Make a copy of one of your creature tokens.", _WORD),
    ("Proliferate", "Everything of yours that has a counter gets one more.", _WORD),
    ("Regenerate", "The next time it would be destroyed this turn, it is tapped instead.", _WORD),
)

_COLOUR = {"W": "White", "U": "Blue", "B": "Black", "R": "Red", "G": "Green"}
_GROUPS = (*_COLOUR.values(), "Two colours", "No colour", "Tokens")
_ALONE = "In no ready deck"


def _group(c: Card) -> str:
    if c.token:
        return "Tokens"
    return "No colour" if not c.colors else _COLOUR[next(iter(c.colors))] if len(c.colors) == 1 else "Two colours"


def _key(c: Card) -> schema.CardKey:
    return schema.CardKey(module="src.cards.cube", name=c.name)


def _card(c: Card) -> schema.WikiCard:
    key = _key(c)
    return render.card(
        key.module, key.name, apart=c.token, rules_text=c.text, cost=c.printed_cost or None, type_line=c.type_line,
        face_stats={"Power": c.p, "Toughness": c.t} if c.creature else None, art=picture(c).removeprefix("/api/pic/"), group=_group(c))


def _served() -> list[Card]:
    """The cube, colour by colour and by cost, and what its cards make. Basic lands are not cards one takes."""
    shown = [CARDS[n] for n in CUBE] + [c for c in CARDS.values() if c.token]
    return sorted(shown, key=lambda c: (_GROUPS.index(_group(c)), c.mv, c.name))


def _ready(pair: str) -> schema.WikiDeck:
    plan, basics = PLANS[pair], [n for n in listed(pair) if n in BASICS.values()]
    lands = " and ".join(f"{basics.count(n)} {n}" for n in dict.fromkeys(basics))
    spells = sorted((CARDS[n] for n in DECKS[pair]), key=lambda c: (c.mv, c.name))
    return render.deck(plan.name, {_key(c): 1 for c in spells}, line=f"{plan.line} With {lands}.", art=picture(CARDS[plan.sign]).removeprefix("/api/pic/"))


def build() -> schema.WikiPayload:
    numbers = constants()
    cards = [_card(c) for c in _served()]
    played = {n for deck in DECKS.values() for n in deck}
    said = " ".join(c.text for c in _served()).lower()
    alone = sorted((CARDS[n] for n in CUBE if n not in played), key=lambda c: (_GROUPS.index(_group(c)), c.mv, c.name))
    return schema.WikiPayload(
        game="draft",
        title="Draft",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _RULES + proof, questions)
                for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[render.glossary_entry(numbers, term, sentence, _RULES + proof)
                  for term, sentence, proof in THINGS + tuple(k for k in KEYWORDS if k[0].lower() in said)],
        cards=cards,
        decks=[*(_ready(pair) for pair in DECKS),
               render.deck(_ALONE, {_key(c): 1 for c in alone}, line="The packs hold these too.")],
    )
