"""The Pokémon wiki: the rules with their small questions, the words, every served card and the six decks.

`build()` reads the core (`src/engine/pokemon_core.py`), the printed cards and the decks (`src/cards/pokemon/printed/`).
Every number comes through a `{NAME}` slot out of `constants()`. The sentences of `GLOSSARY` are the ones the board
shows on hover (`frontend/src/table/games/pokemon/terms.ts`).
"""

from __future__ import annotations

from src.cards.pokemon.printed import cards as printed
from src.cards.pokemon.printed.cards import CARDS
from src.cards.pokemon.printed.decks import DECKS, FACES, LINES, deck_list
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Card
from src.table.games.pokemon import KINDS, STAGES, TYPES, picture

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven")
_RULES = "tests/cards/pokemon/test_printed_cards.py::"

GROUPS = {C.POKEMON: "Pokémon", C.SUPPORTER: "Supporters", C.ITEM: "Items", C.TOOL: "Tools", C.STADIUM: "Stadiums", C.ENERGY: "Energy"}


def constants() -> dict[str, object]:
    copies = max(n for deck in DECKS.values() for card, n in deck.items() if CARDS[card].kind != C.ENERGY)
    ex = next(c for c in CARDS.values() if "ex" in c.tags)
    attacks, hit = [a for c in CARDS.values() for a in c.attacks], 30
    return {
        "PRIZES": _WORDS[C.PRIZES], "PRIZES_AT_FIRST": _WORDS[C.PRIZES].capitalize(), "BENCH": _WORDS[C.BENCH], "HAND": _WORDS[C.HAND],
        "EX_PRIZES": _WORDS[ex.prizes], "COPIES": _WORDS[copies], "DECK": len(deck_list(next(iter(DECKS)))),
        "TIMES": {2: "twice"}[C.WEAKNESS], "RESISTANCE": C.RESISTANCE,
        "STAGE_1": STAGES[1], "STAGE_2": STAGES[2],
        "POISON": C.POISON, "BURN": C.BURN, "CONFUSION": C.CONFUSION, "COUNTER": 10,
        # the numbers of the signs in the chapter about them
        "HIT": hit, "DOUBLED": hit * C.WEAKNESS, "COUNTERS": 10 * max(a.counters for a in attacks), "BEHIND": 10 * max(a.spread for a in attacks),
        "N_PRIZES": C.PRIZES, "N_EX": ex.prizes, "N_PILE": len(deck_list(next(iter(DECKS)))) - C.HAND - C.PRIZES, "N_LOW": 3,
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("winning", "Winning", (
        "Each side has {PRIZES} of its own cards lying face down: its Prize cards. Knock Out a Pokémon and you take one of yours into "
        "your hand; for a Pokémon ex you take {EX_PRIZES}. Take your last one and you win.",
        "You also win when the other side has no Pokémon left in play, and when it has no card to draw as its turn begins.",
    ), (
        ("What if both sides win at the same moment?", "Whoever wins in more ways at once wins: the last Prize card taken and nobody left "
         "on the other side beats the last Prize card alone. If that is equal too, nobody wins.", "both win at once", "who wins when both take the last prize", "sudden death", "what happens if both have no pokemon"),
        ("Do I choose which Prize card I take?", "No. They lie face down, and none is better than another until you see it.", "pick a prize card", "can i look at my prize cards", "which prize card should i take"),
        ("What are the Prize cards?", "The blue cards at the top: {PRIZES} of your own, face down. For each Pokémon you Knock Out you take one into your hand, for a Pokémon ex "
         "{EX_PRIZES}. Whoever takes the last one wins.",
         "what are the prize cards", "row of blue cards at the top with a number", "the blue cards", "how do i get a prize card", "how do i get prize cards", "how do i take a prize card"),
        ("Why did they take {EX_PRIZES} Prize cards?", "Your Pokémon was an ex. Whoever Knocks one out takes {EX_PRIZES}. The two red and white boxes beside its Hit Points say so.",
         "why did i lose two prize cards", "they took 2 prizes for one pokemon", "two prizes at once",
         "my pokemon died and they got 2 cards", "they got two cards for it"),
        ("Why did I lose while Prize cards were left?", "You had no Pokémon left in play, or no card to draw when your turn began. Both lose the match at once.",
         "i lost but they still had prizes left", "why did i lose", "the match was over at once"),
        ("What happens when my deck is empty?", "If you have no card to draw as your turn begins, you lose the match.",
         "what happens when my deck is empty", "no cards left in my deck", "run out of cards", "i have no more cards to draw", "deck ran out", "no cards left to draw do i lose", "my deck is empty", "what if i run out of cards to draw", "do i lose if my library is empty", "deck is at 0", "why do i lose when my deck is empty"),
    ), "test_the_game_ends_by_prizes_by_an_empty_table_and_by_an_empty_deck"),
    ("beginning", "Before the first turn", (
        "The winner of a coin flip says who goes first. Each side draws {HAND} cards and puts a Basic Pokémon in front, and as many "
        "more on its Bench as it likes. They lie face down until both sides are ready. Then the Prize cards are laid out.",
    ), (
        ("What if there is no Basic Pokémon in my hand?", "The hand is shown, shuffled into the deck and dealt again. For each time "
         "that only you had to, the other side draws one more card.", "no basic at the start", "hand without a pokemon", "why did they get an extra card at the start", "mulligan"),
        ("What does going first cost?", "On the very first turn there is no attack and no Supporter.",
         "go first or second", "why do they go first", "is it good to go first", "attack in the first turn", "why cant i attack in the first turn", "why cant i attack on turn one"),
    ), "test_the_first_turns"),
    ("turn", "A turn", (
        "Draw a card. Then do as much as your cards allow, in any order: put Basic Pokémon on the Bench, evolve, use Abilities, play "
        "Items and Tools. Once in a turn each: attach an Energy card from your hand, play a Supporter, play a Stadium, retreat.",
        "Attack last. An attack ends the turn; you may also end it without one.",
    ), (
        ("Can I attach two Energy cards in one turn?", "Only one from your hand by yourself. What a card or an Ability attaches does not count, such as Electric Generator or Infernal Reign of Charizard ex.",
         "can i give 2 energy in one turn", "how many energy per turn", "attach more than one energy", "does energy from a card count as the one for the turn"),
        ("How many cards may I hold?", "As many as you like.",
         "hand limit", "how many cards can i hold", "hand size", "maximum hand size", "too many cards in my hand", "my hand is full", "what if my hand is full", "do i have to throw cards away at the end of the turn", "is there a maximum number of cards in hand"),
        ("How do I put a Pokémon on the Bench?", "Drag a Basic Pokémon from your hand onto it, as many a turn as there is room for. The Bench holds {BENCH}.",
         "how do i get more pokemon on the bench", "how do i play a pokemon", "bench is full what now", "how many pokemon can i have",
         "how many fit on the bench", "can i play two pokemon in one turn", "how many pokemon can i play in a turn", "how many basics can i put down in a turn"),
        ("Why did my turn end?", "You attacked. An attack always ends the turn, so do everything else first.",
         "why did my turn end after attacking", "my turn was over after the attack", "can i attack twice", "why did my turn just end", "why is it their turn now", "my turn ended by itself", "can i play cards after i attack", "is my turn over after an attack", "play more cards after the attack", "can i still do something after attacking", "after the attack can i go on", "does attacking end my turn", "is my turn over when i attack"),
        ("How do I draw more cards?", "You draw one when your turn begins. More come from Supporters and Abilities that say so.",
         "how do i draw more cards", "no cards left in hand", "my hand is empty", "get more cards", "i have no cards left in my hand", "how do i get cards"),
        ("Why did all my cards change?", "A card such as Iono was played: both sides put their hand under their deck and draw as many cards as they have Prize cards left.",
         "all my cards got swapped", "i have different cards now", "where did my hand go", "they changed my hand", "all my cards got swapped for new ones", "they shuffled my hand away", "my hand is different now", "why did they shuffle my hand", "why is my hand gone", "they shuffled my hand", "where are my cards"),
    ), "test_what_a_turn_allows_once"),
    ("energy", "Energy", (
        "An attack needs the Energy that is printed beside it to lie on the Pokémon. It is not used up: it stays there turn after turn, "
        "until a retreat, a card or a Knock Out takes it away.",
        "The star, Colorless, is paid by any Energy. Every other sign needs its own kind.",
    ), (
        ("How much Energy can one Pokémon hold?", "Any amount, of any kinds.", "how many energy can a pokemon have", "energy limit", "too much energy on one pokemon", "can i put more energy than the attack needs"),
        ("Can I move Energy to another Pokémon?", "Only with a card or an Ability that says so.", "move energy", "take energy off a pokemon", "energy on the wrong pokemon"),
        ("How do I attack?", "Drag the attack from your Pokémon in front onto theirs. It needs the Energy that stands beside the attack, and it ends your turn.",
         "how do i attack", "how does attacking work", "use an attack", "hit their pokemon"),
        ("Why can’t I attack?", "The Pokémon in front lacks Energy for it: the dashed circles show what is missing, and a coloured sign needs its own kind. Or it is Asleep or "
         "Paralyzed. Whoever goes first cannot attack in the first turn.",
         "why cant i attack", "my attack is dark", "have 2 energy but it still says needs lightning", "not enough energy", "my pokemon cannot attack",
         "my attack is grey", "it wont let me attack", "my pokemon wont attack", "the pokemon is grey", "attack button does nothing", "nobody of mine can attack", "my pokemon just stands there", "pokemon cannot attack this turn", "why cant my <basic|stage> attack"),
        ("How do I give Energy?", "Drag an Energy card from your hand onto a Pokémon, once each turn. It stays there and pays for its attacks every turn.",
         "how do i put energy on", "how do i use energy", "attach energy", "what is energy for", "how do i use an energy card", "how do i attach energy"),
        ("Why can’t I give a second Energy card?", "One from your hand is all you may attach in a turn. Some cards and Abilities attach more.",
         "cant put a second energy on", "how many energy can i play", "how do i get more energy faster", "more energy",
         "wont let me put another energy on", "not enough energy", "i never have enough energy", "need more energy", "where does energy come from", "why do i have so little energy", "out of energy", "how to get energy faster", "too little energy"),
        ("Does an attack use up the Energy?", "No, unless the attack says so. It stays on the Pokémon.",
         "do my attacks use up energy", "is energy gone after an attack", "energy used up"),
        ("Where did my Energy go?", "Retreating is paid with it. When a Pokémon is Knocked Out, everything on it goes to the discard pile too.",
         "my energy disappeared when i switched", "energy gone after my pokemon died", "my energy is gone"),
        ("What are the round signs under a Pokémon?", "The Energy it holds. It pays for the attacks and stays there.",
         "round thing with a water drop under my pokemon", "the balls under my pokemon", "the circles under a pokemon", "what do the colors mean", "which color is which energy", "what does the color of the card mean", "why are cards different colors", "why is this card blue", "color of the frame", "what do the different borders mean", "how do i see what energy i have", "how many energy does my pokemon have"),
    ), "test_an_attack_needs_its_energy_and_keeps_it"),
    ("evolving", "Evolving", (
        "A {STAGE_1} card goes on top of the Pokémon it names, and a {STAGE_2} on top of that {STAGE_1}. The Pokémon keeps its Energy, its "
        "Tool and its damage. Special Conditions end.",
        "A Pokémon evolves once a turn at most, never on the turn it came into play, and nobody evolves on their own first turn.",
    ), (
        ("Can I still use the attacks of the card underneath?", "No. Only the card on top counts.", "attacks of the old pokemon", "can charizard still use charmanders attack", "use the attack of the basic after evolving"),
        ("What does Rare Candy change?", "It puts a {STAGE_2} straight onto the Basic. The Pokémon must have been in play since before this turn all the same.", "skip stage 1", "evolve twice at once"),
        ("How do I evolve?", "Drag the evolved Pokémon from your hand onto the one it names. It keeps its Energy and its damage.",
         "how do i evolve", "how does evolving work", "make my pokemon evolve",
         "how do you evolve", "put the bigger one on top"),
        ("When can I evolve?", "From your second turn on, and only a Pokémon that was in play before this turn. Each evolves once a turn at most.",
         "when can i evolve", "why cant i evolve", "wont let me evolve", "cannot evolve yet", "why cant i evolve him i have the card", "why cant i evolve my pokemon", "my pokemon wont evolve", "evolve button does nothing", "can i use rare candy on turn one", "how long must i wait to evolve", "why cant i evolve this turn", "why cant i put charmeleon on charmander", "<basic|stage 1> wont evolve, i have the next one in my hand", "i have the next one in my hand and it wont evolve"),
    ), "test_a_pokemon_does_not_evolve_on_the_turn_it_came_or_twice"),
    ("damage", "Damage and Knock Outs", (
        "Damage stays on a Pokémon until something heals it. When it has no Hit Points left it is Knocked Out: it goes to the discard pile "
        "with everything on it, the other side takes its Prize cards, and its owner sends in a new Active Pokémon from the Bench.",
        "In front, a Pokémon takes {TIMES} the damage from attacks of the type it is weak to, and {RESISTANCE} less from the type it resists.",
    ), (
        ("Do Weakness and Resistance count on the Bench?", "No. Only for the Active Pokémon.", "weakness on the bench", "does the bench take double damage"),
        ("In which order is it counted?", "First what a Tool or another card adds, then Weakness, then Resistance.", "how is damage counted", "weakness and tool which first", "how do they work out the damage"),
        ("Is a damage counter the same as damage?", "It is {COUNTER} damage that is put there, not done by a blow. Weakness, Resistance and what "
         "protects from attack damage do not change it.", "what is a damage counter", "put damage counters", "counters or damage"),
        ("Can one attack Knock Out several Pokémon?", "Yes, and you take the Prize cards for all of them.", "knock out two at once", "two knock outs in one attack", "take two prizes at once"),
        ("What happens when my Pokémon is Knocked Out?", "It goes to the discard pile with everything on it, they take a Prize card, and you choose who comes to the front from your Bench.",
         "what happens when my pokemon is knocked out", "my pokemon died", "why did my pokemon die", "where did my pokemon go", "my pokemon is gone", "what killed my pokemon", "my pokemon disappeared", "why was my pokemon destroyed", "what happened to my pokemon", "they knocked out my pokemon do i lose", "one of my pokemon died", "is my pokemon gone for good", "is it bad when my active gets knocked out", "what do i lose when a pokemon is knocked out", "what happens to the cards on it", "does bravery charm stay after knock out"),
        ("Why did it do double damage?", "The Pokémon in front is weak to that type. It then takes {TIMES} the damage.",
         "why did my attack do double damage", "why did it do so much damage", "double damage",
         "the attack says 40 but it did 80"),
        ("Why did my attack do nothing?", "Something protects that Pokémon: an Ability, such as Mimikyu’s against a Pokémon ex, or a card. Point at the number of the attack, and it says why.",
         "my attack did 0 damage", "no damage", "why did my attack do no damage", "why did it do less damage", "why did my pokemon not get damage", "why is there no damage", "my attack did no damage", "no damage at all", "why does it take no damage"),
        ("How do I heal a Pokémon?", "Only with cards and Abilities that say so. Or retreat it to the Bench, where most attacks do not reach it.",
         "how do i heal", "heal my pokemon", "get hit points back", "does it heal by itself", "can i heal", "i am low on hit points what can i do", "restore hit points", "get my hit points up again", "is there any healing", "how to recover hit points", "can i heal my charizard", "how do i get hit points back", "which card heals"),
        ("What is the bar over a Pokémon?", "Its Hit Points, the health that is left. It turns from green to red. At nothing the Pokémon is Knocked Out.",
         "green bar over the pokemon", "the green bar", "what are hit points", "what is hp", "how much health does it have", "the number over a pokemon",
         "the damage numbers on my pokemon", "how many hit points do i have", "how much life does my pokemon have", "where do i see its health", "how much life does it have left", "how much hp does it have"),
    ), "test_weakness_doubles_the_active_and_never_the_bench"),
    ("retreating", "Changing who stands in front", (
        "Once a turn you may retreat: discard as much Energy from your Active Pokémon as its Retreat Cost says, and send in another from the "
        "Bench. It keeps everything else, and its Special Conditions end.",
        "Cards like Switch cost no Energy, and are not your retreat for the turn. Boss's Orders, Counter Catcher and Prime Catcher bring one "
        "of theirs to the front.",
    ), (
        ("Can a Pokémon that is Asleep or Paralyzed go back?", "Not by retreating. A card like Switch moves it.", "retreat while asleep", "my pokemon is asleep what can i do", "get rid of paralyzed", "switch a sleeping pokemon"),
        ("How do I switch my Pokémon?", "Drag the one in front onto one on your Bench. It costs as much Energy as its Retreat Cost says, once a turn. A card like Switch does it for nothing.",
         "how do i switch my pokemon", "how do i retreat", "change the pokemon in front", "two arrows button", "swap my pokemon", "how do i swap the front one with one from the side"),
        ("Why can’t I retreat?", "It lacks Energy for its Retreat Cost, or you retreated already this turn, or your Bench is empty. Asleep and Paralyzed Pokémon cannot retreat either.",
         "why cant i retreat", "cant swap my pokemon out", "retreat does not work", "my <basic|stage> cant retreat"),
        ("How do I block?", "Nobody blocks here: an attack hits the Pokémon in front. Put one there that you can best lose, or that holds the most.",
         "how do i block", "how do i defend", "protect my pokemon", "protect the bench"),
        ("Why did my Pokémon come to the front?", "They played a card such as Boss’s Orders: it brings one from your Bench to the front. In your turn you can switch it back for its Retreat Cost.",
         "they pulled my weak one to the front", "who moved my pokemon", "my bench pokemon is in front now", "they pulled one of my waiting pokemon to the front"),
    ), "test_what_a_turn_allows_once"),
    ("conditions", "Special Conditions", (
        "They only touch the Active Pokémon. Going to the Bench or evolving ends them all.",
        "Asleep: it can neither attack nor retreat. Between turns a coin is flipped, and heads wakes it. Paralyzed: the same, until the end of its own next turn. "
        "Confused: when it attacks, a coin is flipped, and on tails it hurts itself for {CONFUSION} instead.",
        "Poisoned: it loses {POISON} between turns. Burned: it loses {BURN} between turns, and then a coin is flipped: heads puts the fire out.",
    ), (
        ("Can it have several at once?", "Asleep, Confused and Paralyzed push each other out: the newest stays. Poison and burns come on top.", "asleep and poisoned together", "two conditions at once", "burned and poisoned"),
        ("Can a Pokémon be Knocked Out between turns?", "Yes, and the other side takes its Prize cards as always.", "can poison knock out", "dies of poison", "knocked out by burn"),
        ("How do I wake my Pokémon?", "A coin is flipped between turns, and heads wakes it. Sending it to the Bench with a card or evolving it wakes it at once.",
         "how do i wake up my pokemon", "my pokemon sleeps", "asleep what now", "how do i cure my pokemon", "get rid of poison", "what if my active is asleep", "my pokemon is asleep what now", "how long does it sleep", "does it wake up by itself"),
    ), "test_conditions_between_turns"),
    ("trainers", "Items, Supporters, Tools and Stadiums", (
        "Items: as many a turn as you like. Supporters: one a turn. A Tool goes on one of your Pokémon and stays there; each can hold one. "
        "A Stadium is the place you both play in, and stays until another is played.",
    ), (
        ("Can I play the Stadium that is already there?", "No, only one with another name.", "two stadiums", "second stadium", "what happens to the old stadium", "replace their stadium"),
        ("What is a Technical Machine?", "A Tool that gives its Pokémon one more attack. It is discarded at the end of the turn.", "technical machine tool", "what does a tm do"),
        ("What is the difference between an Item and a Supporter?", "You may play as many Items a turn as you like, but only one Supporter. Nobody plays a Supporter on the very first turn.",
         "whats the difference between item and supporter", "why can i only play one of the people cards", "how many supporters can i play",
         "the cards with people", "what is a supporter", "item or supporter", "what is an item card", "why cant i play another trainer", "why can i play only one trainer", "a second trainer in one turn", "how many trainers can i play"),
        ("Why can’t I play this card?", "You have played your Supporter or your Stadium for this turn, or your Bench is full, or the card finds nothing to do. Rest the mouse on it, or a "
         "finger, and it says why. The cards you can play now have a gold edge.",
         "why cant i play this card", "my card does not work", "cant play my card", "card goes back to my hand", "card is grey", "it wont let me play this", "my card is not lit up", "nothing happens when i click the card", "cant use this card", "the card is dark", "clicking the card does nothing", "why is my card greyed out", "card cannot be played"),
        ("What is the card between us?", "A Stadium. What it says holds for both of you, until another is played.",
         "what is the card with a place on it in the middle", "the card in the middle", "what is a stadium"),
        ("How do I use an Ability?", "Press the red label on the Pokémon. Most work once a turn or under a condition. Some always work and are never pressed.",
         "red ability button does nothing", "what is an ability", "how do i use an ability", "the red button on my pokemon", "what is the ability button", "what is the red box with a name on a card", "which button is the ability"),
        ("How do I find a certain Pokémon?", "Play an Item that searches your deck, such as Ultra Ball or Nest Ball.",
         "how to find a certain pokemon in my deck", "search my deck", "find a card"),
    ), "test_what_a_turn_allows_once"),
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, to read what it says there and why.",
        "Energy: {{fire}}Fire, {{water}}Water, {{grass}}Grass, {{bolt}}Lightning, {{mind}}Psychic, {{dark}}Darkness, {{fist}}Fighting, {{metal}}Metal, "
        "{{dragon}}Dragon, {{any}}of any kind, {{lacks}}still missing.",
        "An attack: {{force:{HIT}}}the damage it does if you make it now, {{doubled:{DOUBLED}}}doubled by Weakness, {{force:{HIT}+{HIT}}}it hits twice, "
        "{{counters:{COUNTERS}}}in damage counters, {{behind:{BEHIND}}}in damage counters on the Bench, {{out}}it Knocks Out.",
        "On a white plate it can be made, on a {{not:{HIT}}}dark one it cannot. {{power}}A red plate is an Ability.",
        "On a Pokémon, round: {{sleep}}Asleep, {{shock}}Paralyzed, {{dizzy}}Confused, {{venom}}Poisoned, {{burn}}Burned. Square, until a turn is over: "
        "{{nofight}}it can't attack, {{noback}}it can't retreat, {{dearer}}either costs one Energy more.",
        "Beside its Hit Points: {{worth:{N_EX}}}it gives {EX_PRIZES} Prize cards. Under it: {{waits}}an Energy card from your hand can still go here.",
        "By your hand, once a turn each: {{once}}an Energy card, {{person}}a Supporter, {{flag}}a Stadium, {{swap}}retreating. {{person::can}}With a rim "
        "you can do it now, {{person::used}}grey you no longer can.",
        "Numbers: {{prizes:{N_PRIZES}}}Prize cards left, {{pile:{N_PILE}}}cards in a pile, {{low:{N_LOW}}}a deck that is nearly empty, {{heap:{N_LOW}}}so many "
        "alike in your hand, or so many you would draw.",
        "While you lay things down: {{less}}takes one back. The coin: {{heads}}heads, {{tails}}tails.",
    ), (
        ("What is the number behind the Hit Points?", "What is left after the move you are about to make. With a question mark, a coin or a card "
         "that nobody has seen yet decides.", "second number on the hp bar", "small number at the hit points"),
        ("Why is the number on an attack not the printed one?", "Weakness, Resistance, Tools and all that is in play are in it. Point at it to read "
         "how it came to be.", "attack number changed", "why does it do more damage than the card says", "why does my attack do less"),
        ("What are the round signs by my hand?", "What you may do once a turn: give an Energy, play a Supporter, play a Stadium, retreat. A grey one is done, or cannot be done now.",
         "round buttons bottom right with a person", "the flag and the arrows by my hand", "the four little signs"),
    ), "test_weakness_doubles_the_active_and_never_the_bench"),
    ("decks", "The decks", (
        "A deck has {DECK} cards, and no more than {COPIES} of one name, except basic Energy. It holds one ACE SPEC card and at most one Radiant Pokémon.",
    ), (), "test_every_deck_is_legal"),
)

# term, sentence, the test that plays it
GLOSSARY = (
    ("Knocked Out", "It has no Hit Points left. It leaves play with everything on it, and the other side takes a Prize card.", "test_the_game_ends_by_prizes_by_an_empty_table_and_by_an_empty_deck"),
    ("Prize card", "{PRIZES_AT_FIRST} of your own cards, face down at the start. Take one for each Pokémon you Knock Out. Take the last and you win.", "test_the_game_ends_by_prizes_by_an_empty_table_and_by_an_empty_deck"),
    ("Active Pokémon", "The one in front. Only it attacks, and most attacks hit only it.", "test_weakness_doubles_the_active_and_never_the_bench"),
    ("Bench", "Up to {BENCH} Pokémon behind the Active one.", "test_what_a_turn_allows_once"),
    ("Energy", "Attach one a turn. It stays on the Pokémon, and an attack needs its Energy to be there.", "test_an_attack_needs_its_energy_and_keeps_it"),
    ("Weakness", "Attacks of that type do {TIMES} the damage to it while it is the Active Pokémon.", "test_weakness_doubles_the_active_and_never_the_bench"),
    ("Resistance", "Attacks of that type do {RESISTANCE} less damage to it while it is the Active Pokémon.", "test_weakness_doubles_the_active_and_never_the_bench"),
    ("Special Condition", "Asleep, Burned, Confused, Paralyzed or Poisoned. Going to the Bench or evolving ends it.", "test_conditions_between_turns"),
    ("Asleep", "It can neither attack nor retreat. Between turns a coin is flipped: heads wakes it.", "test_conditions_between_turns"),
    ("Paralyzed", "It can neither attack nor retreat until the end of its own next turn.", "test_conditions_between_turns"),
    ("Confused", "When it attacks, a coin is flipped: on tails it hurts itself for {CONFUSION} instead.", "test_a_confused_attacker_may_hit_itself"),
    ("Poisoned", "It loses {POISON} between turns.", "test_conditions_between_turns"),
    ("Burned", "It loses {BURN} between turns. Then a coin is flipped: heads puts it out.", "test_conditions_between_turns"),
    ("damage counter", "{COUNTER} damage. Counters that are put on a Pokémon are not changed by Weakness or Resistance.", "test_phantom_dive_puts_each_counter_where_it_is_told"),
    ("Retreat Cost", "The Energy you discard to send in another Pokémon, once a turn.", "test_what_a_turn_allows_once"),
    ("Ability", "Is used in your turn without ending it, or always works.", "test_cursed_blast_costs_the_pokemon_that_uses_it"),
    ("Tool", "One on each Pokémon. It stays until the Pokémon leaves play.", "test_what_a_turn_allows_once"),
    ("Supporter", "One a turn, and none on the very first turn.", "test_the_first_turns"),
    ("Stadium", "The place, for both sides, until another is played. One a turn.", "test_what_a_turn_allows_once"),
    ("Basic Pokémon", "Can be put on your Bench from the hand.", "test_a_pokemon_does_not_evolve_on_the_turn_it_came_or_twice"),
    ("Rule Box", "The box with a rule of its own on a Pokémon ex and a Radiant Pokémon. No other Pokémon of these decks has one.", "test_every_deck_is_legal"),
    ("ex", "When it is Knocked Out, the other side takes {EX_PRIZES} Prize cards.", "test_amp_takes_one_prize_more_and_only_for_a_knock_out_by_its_damage"),
    ("Tera", "Takes no damage from attacks while it is on the Bench.", "test_a_tera_pokemon_takes_no_attack_damage_on_the_bench_but_counters_reach_it"),
    ("ACE SPEC", "A deck holds only one of these.", "test_every_deck_is_legal"),
)


def _cost(letters: str) -> str:
    return ", ".join(f"{letters.count(c)} {TYPES[c]}" for c in dict.fromkeys(letters)) or "no Energy"


def _rules_text(card: Card) -> str:
    lines = []
    if card.ability is not None and card.kind == C.POKEMON:
        lines.append(f"{card.ability.name} (Ability): {card.ability.text}")
    for a in card.attacks:
        does = " ".join(filter(None, (f"{a.damage}{a.sign} damage." if a.damage else "", a.text)))
        lines.append(f"{a.name} ({_cost(a.cost)}): {does}")
    return "\n".join([*([card.text] if card.text else []), *lines])


def _key(name: str) -> schema.CardKey:
    return schema.CardKey(module=printed.__name__, name=name)


def _card(card: Card) -> schema.WikiCard:
    stats: dict[str, int | str] = {}
    line = [KINDS[card.kind]]
    if card.kind == C.POKEMON:
        line = [STAGES[card.stage], TYPES[card.type]]
        if card.evolves_from:
            stats["Evolves from"] = card.evolves_from
        if card.weak:
            stats["Weakness"] = TYPES[card.weak]
        if card.resist:
            stats["Resistance"] = TYPES[card.resist]
        stats |= {"Retreat Cost": card.retreat, "Prize cards": card.prizes}
    line += [words for tag, words in (("tera", "Tera"), ("radiant", "Radiant"), ("ace", "ACE SPEC")) if tag in card.tags]
    if card.artist:
        stats["Picture by"] = card.artist
    return render.card(
        printed.__name__, card.name, rules_text=_rules_text(card), cost=None, type_line=" · ".join(line),
        face_stats={"HP": card.hp} if card.hp else None, stats=stats, art=picture(card), group=GROUPS[card.kind])


def build() -> schema.WikiPayload:
    numbers = constants()
    served = {name for cards_in in DECKS.values() for name in cards_in}
    cards = [_card(c) for kind in GROUPS for c in CARDS.values() if c.kind == kind and c.name in served]
    return schema.WikiPayload(
        game="pokemon",
        title="Pokémon",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, sid, heading, paragraphs, _RULES + proof, questions)
                for sid, heading, paragraphs, questions, proof in MANUAL],
        glossary=[render.glossary_entry(numbers, term, sentence, _RULES + proof) for term, sentence, proof in GLOSSARY],
        cards=cards,
        decks=[render.deck(name, {_key(n): k for n, k in cards_in.items()},
                           line=LINES[name], art=picture(CARDS[FACES[name]])) for name, cards_in in DECKS.items()],
    )
