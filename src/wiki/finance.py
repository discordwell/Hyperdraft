"""The Finance wiki: the rules with their small questions, the words, every card with its balloon, the six decks.

`build()` reads the core (`src/engine/finance_core.py`) and the cards and decks (`src/cards/finance/floor.py`). Every number
comes through a `{NAME}` slot out of `constants()`. The sentences of `GLOSSARY` are the ones the board shows on hover
(`frontend/src/table/games/finance/terms.json`); `tests/table/test_finance_rules.py` holds the two together and plays what the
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
_TOLD = "tests/table/test_finance_rules.py::"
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
        "FIXTURES": _WORDS[C.FIXTURES_MOST], "HIDDEN": _WORDS[C.HIDDEN_MOST], "ZERO": 0, "ONE": 1, "TWO": 2, "THREE": 3, "SIX": 6, "FOUR": 4,
        "BAG": ", ".join(str(r) for r in sorted(C.RATES)),
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("borrow", "Borrowing", (
        "Every Trader has Credit: the dashed slips under it. Fill one, and the Trader has a Debt. You get {ONE} Cash at once, and the Trader "
        "has {ONE} more Attack for as long as the Debt hangs there.",
        "You can borrow as often as you like in your turn, on every Trader of yours that has Credit left.",
    ), (
        ("Can I borrow on a Trader I have just played?", "Yes, at once. So it can pay for the next card.", "borrow on a new trader", "debt on a trader that came this turn", "borrow at once"),
        ("Can I borrow on a Trader that has attacked?", "Yes. You get the Cash.", "borrow after the attack", "borrow on a spent trader"),
        ("What happens to borrowed Cash I do not spend?", "It is gone when your turn ends, like all Cash. The Debt stays.", "do i keep borrowed cash", "cash from a loan next turn", "save borrowed cash"),
        ("How do I get rid of a Debt?", "Pay it back: {ONE} Cash takes one Debt off, from the turn after you took it. The Attack goes with it.", "how do i pay back debt", "repay a debt", "pay off a loan", "remove debt from a trader", "what does it cost to pay back"),
        ("Whose Debt is it when a Trader changes sides?", "Its new owner's. They pay for it from then on.",
         "who pays when i steal a trader with debt", "they took my trader with its debt"),
        ("How do I borrow?", "Press a dashed slip under a Trader, or bring the Trader to the pump. You get {ONE} Cash, and the Trader hits for {ONE} more while it owes.",
         "how does borrowing work", "what does the pump do", "how do i use the pump", "give it a debt", "bicycle pump at the bottom left what does it do", "pump does nothing when i click it", "what is the pump for"),
        ("How do I pay back Debt?", "Press a red slip under the Trader, or bring the Trader to your Cash. Each Debt costs {ONE} Cash, and its Attack goes with it.",
         "how do i pay back debt", "how to get rid of debt", "pay a debt back", "remove debt", "get rid of the red slips", "how do i pay the debt back", "how do i give the money back", "how do i repay"),
        ("Why can’t I pay it back?", "You took it this turn: a slip with a lock on it can be paid back from your next turn on. Or you have no Cash left.",
         "why cant i pay it back", "cant pay back what i just borrowed", "what is the lock on the debt", "the loan i just took cant be paid back"),
        ("Why should I borrow?", "It gives you Cash and Attack now, and you pay for it a little every turn. That is good when it lets you play a card or hit hard today.",
         "why should i borrow", "is debt good", "is debt bad", "what is debt good for", "what do i get for a debt", "why would anyone take debt", "whats the point of borrowing"),
        ("Why can’t I borrow more?", "The Credit of this Trader is used up. Each can carry only so much Debt, and some none.",
         "it wont let me borrow more on this one", "cannot borrow", "no more credit", "cant borrow any more on the same animal"),
        ("How do I make a Trader hit harder?", "Borrow on it: each Debt is {ONE} more Attack while it hangs there. Or play a card that raises its Attack.",
         "how do i make my trader hit harder", "more attack", "make my trader stronger", "how do i make my trader stronger", "how do i get more attack", "make a trader bigger"),
    ), "test_what_is_borrowed_costs_the_rate_each_evening_until_it_is_paid_back"),
    ("rate", "The Rate and the bill", (
        "The Rate is what one Debt costs you when you end your turn: {RATE_LEAST} in the sun, {RATE_MOST} in a storm. Your bill is your Debts "
        "times today's Rate, and it is paid in Capital.",
        "The flags over the street show today's Rate and the next {AHEAD} days'. The red slips under them are what each side would pay on that day "
        "if nobody does anything more.",
    ), (
        ("Who pays when?", "Each side at the end of its own turn. A day is one turn of each side, and both pay that day's Rate.", "when is the rate paid", "when do i pay for my debt", "does the rate count for both", "do they pay too", "when does the bill come"),
        ("Can a bill beat me?", "Yes. At {ZERO} Capital you are out, whoever's turn it is.", "can i die from debt", "can i lose by paying", "what happens at 0 capital", "lose on my own turn", "can i kill myself", "did i just kill myself", "i lost in my own turn", "do my own cards hurt me"),
        ("How are the Rates chosen?", "The first two days are {ONE}. After that every {SIX} days have {BAG}, in any order.", "which rate comes next", "is the rate random", "how high can the rate go", "what rates are there", "what if the market has no more days", "what happens when the weather cards run out", "how many days does a match have", "how do i know what the rate is tomorrow", "is there a last day", "how often is the rate 0"),
        ("Can a Rate change?", "Some cards change it, for both sides or for one. The flag of today shows what the side whose turn it is pays. Where a side pays another Rate on a later day, that Rate hangs under the flag.", "why is my rate higher than theirs", "why did the rate go up", "change the rate", "why do i pay more than the rate says", "can i make the rate lower", "how do i lower the rate", "why is the rate different now"),
        ("Why did I lose Capital at the end of my turn?", "You paid today’s Rate for every Debt you have. The red end of your banner shows it before.",
         "why did i lose capital at the end of my turn", "why do i lose life when i end my turn", "red bit at the bottom of my flag",
         "what is the red number at my flag", "what is my bill", "how much will i pay at the end of my turn",
         "red piece at the end of my yellow flag", "the red end of my banner", "why did i lose capital when i pressed the bell", "i lost capital and nobody hit me"),
        ("What are the sun and the clouds for?", "They show the Rate, day by day: what each Debt costs you when you end your turn. Sun is cheap, a storm is dear.",
         "what is the weather for", "sun and rain clouds at the top with numbers", "what happens on a day with a storm", "what are the clouds",
         "the weather", "the weather signs at the top"),
    ), "test_what_is_borrowed_costs_the_rate_each_evening_until_it_is_paid_back"),
    ("death", "When a Trader dies", (
        "A Trader with no Health left dies. Every Debt on it falls due at once: {ONE} Capital each, whatever the Rate. So it does when a card sends it back to a hand.",
        "So a Trader that is blown up to the brim hits hard, and is worth bursting.",
    ), (
        ("What if a Trader goes back to a hand, or is destroyed?", "Then too you pay {ONE} Capital at once for each Debt on it.",
         "my trader went back to my hand", "what happens to the debt when a trader leaves", "trader with debt destroyed", "trader with debt back in my hand", "does forced sale make them pay the debt", "who pays when i kill their trader", "do they pay when their trader dies", "when i destroy a trader with debt what happens", "do they lose capital when i kill a trader"),
        ("Does damage stay?", "No. What a Trader survives is gone when the turn ends.",
         "do they heal", "does health come back", "do they get their health back", "does a trader heal", "is it healed", "damaged trader", "does damage stay", "do traders heal at the end of the turn", "is damage permanent", "does a hurt trader get better", "why is my trader still damaged", "does a wounded trader stay wounded", "do they recover next turn", "does damage carry over to the next turn", "are they healed after my turn", "is the damage still there next turn", "do balloons heal", "does health fill up again"),
        ("What happens to the gear it wears?", "It goes to the discard with it.", "what happens to gear when the trader dies", "is my gear lost", "get gear back", "does gear stay when the trader goes back to my hand", "umbrella after my trader died", "do i get my gear back", "where does the gear go"),
        ("Why did my Trader die?", "It took as much damage in one turn as its Health, or a card destroyed it. The clock at the top of the table shows it again.",
         "why did my trader die", "my balloon popped", "my trader burst", "both died when they fought", "my trader is gone", "where did my trader go", "what killed my trader", "my trader disappeared", "why was my trader destroyed", "what happened to my trader"),
        ("Why did I lose Capital when my Trader died?", "It had Debt: when a Trader dies, you pay {ONE} Capital at once for each Debt on it, and then that Debt is gone. A Grizzly of theirs takes {THREE} more, and a Weasel that bet on it {FOUR}.",
         "my balloon popped and i lost money too", "why did i lose capital", "my trader died and i lost life",
         "my animal popped do i still owe the money", "do i still owe the debt when my trader dies", "is the debt gone when the trader dies", "my guy died and then i lost even more", "who pays when my trader dies with debt", "do i still owe when my trader is dead", "debt of a dead trader", "what happens to the debt when a trader dies", "lost capital when my <trader> died why", "why did i lose so much when my <trader> died"),
    ), "test_what_a_death_costs"),
    ("attack", "Attacking and blocking", (
        "You attack once a turn. Line up as many of your Traders as you like, then attack with all of them together. A Trader can attack from the turn "
        "after it came.",
        "The other side chooses the blocks: one Trader for each attacker, or none. An attacker and its blocker hit each other at the same time. An "
        "attacker nobody blocks takes its Attack off their Capital.",
        "Whoever has attacked is spent until its own side's next turn, and cannot block until then.",
    ), (
        ("Can I look first?", "Yes. Line them up, and both banners show where the attack would end and who would burst, if nobody blocks. Call them back as "
         "often as you like.", "see the result before i attack", "try out an attack", "what happens if i attack", "preview of the attack"),
        ("Can a Trader block in the turn after it came?", "Yes. Only a spent Trader cannot, or one a card forbids it.", "can a new trader block", "can a trader block the turn i play it"),
        ("Can one Trader block two attackers?", "No, and two cannot block the same one.", "can two traders block one", "double block", "block with several traders", "block two with one"),
        ("Can I play cards after the attack?", "Yes, in any order you like.", "play a trader after attacking", "is my turn over after the attack", "play more cards after the attack", "can i still do something after attacking", "after the attack can i go on", "does attacking end my turn", "is my turn over when i attack"),
        ("How do I attack?", "Drag your Traders forward into the street, all that shall attack. Then press the big button. What nobody blocks takes its Attack off their Capital.",
         "how do i attack", "how does attacking work", "send my traders", "end turn doesnt work", "hit them"),
        ("Why can’t my Trader attack?", "It came this turn: it can attack from the next, unless it is Fast. Or you have attacked already: there is one attack a turn, with all of them "
         "together.",
         "why cant my trader attack", "why cant i attack", "why cant my new guy attack", "why cant i attack again i still have one left", "attack twice",
         "i just bought it and it wont attack", "i just played him why cant he attack", "can i play a trader and attack with it the same turn", "my new animal cant attack", "wont attack i just bought it", "my calf wont attack i just bought it", "it wont let me attack", "my trader wont attack", "the trader is grey", "attack button does nothing", "nobody of mine can attack", "my trader just stands there", "trader cannot attack this turn", "my <trader> wont attack"),
        ("How do I block?", "When they attack, drag one of your Traders onto the attacker: none does it by itself. The two hit each other, and your Capital is spared.",
         "how do i block", "how do i defend", "stop their attack", "put a trader in the way", "protect my capital",
         "they walked right past my trader and hit me", "my traders did not stop them", "nobody blocked for me", "how do i defend myself", "how do i protect my capital", "how do i stop their attack"),
        ("Why can’t my Trader block?", "It attacked in your turn, and is spent until your next one. Or the attacker Slips past, and nobody can block that one. Or the attacker has a "
         "blocker already.",
         "why cant i block", "my trader wont block", "my animals wont block", "cant block the hummingbird", "blocking does not work", "my <trader> wont block", "why cant <trader> block", "<trader> cannot block them", "can my <trader> block now"),
        ("Can they attack me directly?", "Yes. They always attack your Capital, and you choose who blocks. You cannot choose to attack one of their Traders either.",
         "can they attack me directly", "can i attack a trader", "attack their trader", "choose whom i attack",
         "they hit me though i had traders standing there"),
        ("Why did I lose Capital?", "What nobody blocked hits it. When you end your turn, the bill for your Debt comes off it. A Trader that dies in Debt costs it too, and so does "
         "drawing from an empty deck. The clock at the top of the table shows which.",
         "i lost points and nobody attacked me", "my number went down", "why is my flag lower now", "lost 3 at the end of my turn and nobody even attacked", "why did my money go down at the start of my turn", "my capital went down", "i lose life every turn", "why is my flag number smaller"),
        ("What do the two numbers on a Trader mean?", "The black ball is its Attack, what it hits for. The white patch is its Health, how much it can take in one turn before it dies.",
         "black ball and white patch", "numbers on the balloon animals", "which number is which", "what is the green number and the red number", "what do the numbers on the animals mean"),
    ), "test_an_attack"),
    ("turn", "A turn", (
        "Your Cash fills up: {FIRST_CASH} on your first turn and {ONE} more every turn, up to {CASH_MOST}. You draw a card. Then play cards, borrow, pay back and "
        "attack, in any order.",
        "Cash you have not spent is gone when the turn ends.",
    ), (
        ("What if my hand is full?", "It holds {HAND_MOST} cards. One drawn beyond that goes to the discard.", "how many cards can i hold", "hand limit", "too many cards in my hand", "max cards in hand", "hand size", "maximum hand size", "my hand is full", "what if my hand is full", "do i have to throw cards away at the end of the turn", "is there a maximum number of cards in hand", "my hand is full of cards i cant use", "i have lots of cards but cant play them", "too many cards not enough turns"),
        ("What if I have no card left to draw?", "Each draw costs you Capital instead: {ONE} the first time, {TWO} the second, {THREE} the third, and so on.",
         "what happens when i have no cards left", "what happens when i run out of cards", "empty library", "basket of balloons with a number", "what happens when my deck is empty", "my deck is empty", "no cards left in my deck", "i have no more cards to draw", "deck ran out", "no cards left to draw do i lose", "what if i run out of cards to draw", "do i lose if my library is empty", "deck is at 0"),
        ("Can I have more than {CASH_MOST} Cash?", "Yes, borrowed or from a card. Only what comes by itself each turn stops there.", "most cash", "why do i not get more cash", "is there a limit for cash"),
        ("How do I get more Cash?", "It grows by {ONE} each turn, up to {CASH_MOST}. Each Debt you take gives {ONE} at once.",
         "how do i get more cash", "more money", "not enough cash", "how do i get money", "i never have enough cash", "need more cash", "where does cash come from", "why do i have so little cash", "out of cash", "how to get cash faster", "too little cash", "how to get more cash per turn", "more cash each turn"),
        ("What happens to Cash I do not spend?", "It is gone when your turn ends. In your next turn you get all of it new.",
         "does cash carry over", "where did my left over cash go", "can i save cash", "keep my money", "do i lose cash i dont use", "is unused cash lost", "keep cash for later", "leftover cash", "what happens to cash i dont spend", "save up cash for a big turn", "do i keep my coins for next turn", "do my coins stay", "should i spend all my cash", "is it bad to leave cash"),
        ("How do I draw more cards?", "You draw one each turn. More come only from cards that say so, such as Night Owl or Hot Tip.",
         "how do i draw more cards", "get more cards", "my hand is empty", "how do i get more cards", "i have no cards left in my hand", "which cards let me draw"),
    ), "test_what_a_turn_brings"),
    ("cards", "The kinds of cards", (
        "A Trader stays on the street, attacks, blocks and borrows. There is room for {FLOOR} on a side. An order happens and is gone. A fixture stays "
        "and works all the time, up to {FIXTURES} of them. Gear is put on one of your Traders, and its numbers and Credit become the Trader's.",
        "A face-down order costs its Cash when you lay it. Then it waits, and springs by itself in the other side's turn when what it waits for happens. "
        "You can have {HIDDEN} of them waiting, and no two alike.",
    ), (
        ("Can they see my face-down order?", "They see that one lies there, and not which.",
         "can they see what i put in the envelope", "do they know my face down card", "does the opponent know what lies there", "do they know my secret card"),
        ("Can I hold a face-down order back?", "No. It springs at the first thing it waits for.", "can i choose when my order goes off", "when does my face-down card spring", "stop my own order"),
        ("Can I lay the same one twice?", "Not while the first still lies there.", "two of the same face-down order", "same order twice"),
        ("Why does a preview say it is not sure?", "Because something is still open: an order of theirs lies face down and may spring, or a card will be drawn.", "question mark on the banner", "preview with a question mark", "why is it not sure"),
        ("Why can’t I play this card?", "It costs more Cash than you have: borrow for it, or wait. Or your side is full: {FLOOR} Traders, {FIXTURES} fixtures, {HIDDEN} face-down orders. "
         "The coin is bright under every card you can pay for.",
         "why cant i play this card", "3 cash short", "cash short", "cant play my card", "what can i pay for",
         "the trader in my hand is grey and i cant buy it", "card is grey", "it wont let me play this", "my card is not lit up", "nothing happens when i click the card", "cant use this card", "the card is dark", "clicking the card does nothing", "why is my card greyed out", "card cannot be played", "why cant i play a second big one", "why does the card go back to my hand", "i cant put the trader down", "<trader> is grey and i cant buy it"),
        ("How many Traders can I have?", "As many as {FLOOR} on your side at the same time, and with them {FIXTURES} fixtures and {HIDDEN} face-down orders.",
         "how many traders can i have", "how many fixtures can i have", "how many face down orders can i have", "is my side full", "is there room for more traders", "is there a limit of traders", "my side is full", "no more room on my side", "maximum traders on the table", "no space for another trader", "how many traders fit on the board", "why cant i put down another trader", "is there a limit for fixtures", "how many cards can lie on my side"),
        ("Where does a new Trader stand?", "Where you let it go, if there is room. The place means nothing: no card asks who stands beside whom.",
         "can i choose where my trader stands", "who stands beside my trader", "can i put a trader between two others", "order of my traders", "move my traders around"),
        ("What is an order?", "A card that happens once and is gone. A face-down order waits first, and springs in their turn by itself.",
         "what is a order", "what is a face down order", "what is the envelope", "how do i use a face down order"),
        ("What is a fixture?", "A card that stays on your side and works all the time.",
         "what is a fixture", "what do fixtures do", "card that stays on my side"),
        ("What did they do with my Trader?", "A face-down order of theirs went off. Undertow takes the next Trader you play, and Riptide sends your strongest attacker back to your hand.",
         "i played a trader and it went to their side", "attacked and my strongest went back to my hand", "why did my trader go to them",
         "they took my trader", "my trader is on their side", "can they steal my trader"),
        ("Why did all my Traders die?", "A card did it. Black Swan kills every Trader with Debt, on both sides, and each side pays for that Debt. Crash does {THREE} damage to every Trader.",
         "black swan killed everything", "everything died", "all my traders are gone", "everything died at once", "they killed my whole side"),
        ("How do I put gear on a Trader?", "Drag it from your hand onto one of your Traders. Its numbers and its Credit become the Trader’s, for as long as the Trader is there.",
         "how to put the umbrella on him", "put a hat on my trader", "how do i use gear", "what do i do with a gear card", "equip a trader", "how to put the umbrella on the calf"),
    ), "test_every_card_does_what_it_prints"),
    ("start", "The start and the end", (
        "Both sides have {CAPITAL} Capital and a deck of {DECK} cards. Whoever begins draws {HAND}, the other side {MORE} more. Before the first turn "
        "you may swap any of your cards, once.",
        "Whoever has no Capital left is out.",
    ), (
        ("What if both reach {ZERO} at once?", "The side with more left wins. If they are even, the one whose turn it is not.", "can it be a draw", "both at zero", "who wins when both lose", "tie"),
        ("Is there another way to win?", "No. Every match ends when somebody has no Capital left.", "can i win without attacking", "other ways to win", "do i win when their deck is empty"),
        ("What is Capital?", "Your life, the number on the big yellow banner. You begin with {CAPITAL}. With nothing left you are out.",
         "how much life do you start with", "what is the big yellow flag", "yellow flag on the left going down", "my life", "what is my health",
         "what happens when my 40 runs out", "do i lose when the yellow flag is at 0", "how much capital do i have", "how much life do i have", "where do i see my capital", "where is my capital", "how much capital do i start with", "what is my capital total", "how much capital do they have", "what is the number on the banner", "is capital my life"),
        ("Can I get Capital back?", "Only through cards that give it, such as Fat Cat or Landlord.",
         "can i get my life back", "gain capital", "how do i heal", "can i heal", "i am low on capital what can i do", "restore capital", "get my capital up again", "is there any healing", "how to recover capital", "how do i get life back", "how do i gain capital", "can i get more than 40 capital"),
        ("Is it bad to go second?", "No. Whoever goes second begins with {MORE} cards more.",
         "is it bad to go second", "is it better to go first", "do i want to start", "advantage of going first", "does the second player get something extra", "is starting good", "should i go first or second", "why did i get an extra card", "why do i have more cards than they do", "why did they start with more cards"),
        ("How do I win?", "Bring their Capital from {CAPITAL} to {ZERO}. Attack with your Traders: what nobody blocks comes off it. Their own Debts cost them Capital too, "
         "and yours cost you.", "goal of finance", "when have i won", "whats the goal", "what do i have to do to win", "how does the match end", "how do i beat them", "when is the match over"),
    ), "test_what_a_turn_brings"),
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, to read what it says at that moment.",
        "On a Trader: {{pin:{THREE}}}its Attack, {{patch:{THREE}}}its Health, {{slip}}a Debt, {{slip:{SIX}}}many of them, {{locked}}one that cannot be paid back "
        "this turn, {{room}}room for one more, {{lying:{THREE}}}spent, {{skull}}it dies in this fight.",
        "What a Trader can do: {{chevrons}}Fast, {{bend}}Slips past, {{stamp}}Tramples, {{umbrella}}Insured, {{barred}}it cannot block this turn, "
        "{{hourglass}}it dies when the turn ends.",
        "On a banner: {{gold:{CAPITAL}}}the Capital, {{black:{THREE}}}what an attack or a card takes, {{open:{THREE}}}what an attack takes if nobody blocks, "
        "{{red:{TWO}}}what the next bill takes, {{more:{TWO}}}what your cards bring you beyond that. The small number is what is left then, and {{skull}}says that nothing is.",
        "Over the street: {{sun}}{{fair}}{{rain}}{{storm}}the Rate of a day, {{rain:{ONE}}}one that a card has changed from the number struck out, "
        "{{mine:{TWO}}}what you pay that day, {{theirs:{TWO}}}what they pay.",
        "Beside it: {{coin:{THREE}}}Cash, or what a card costs, {{pump}}borrow, {{bell}}end your turn, {{crate}}a library, {{scraps}}a discard, {{balloon}}a card in their "
        "hand, {{envelope}}a face-down order, {{bet}}who bet against whom.",
    ), (
        ("What is red?", "Debt, and what it costs. Nothing else in the street is.", "what does red mean", "why is it red", "red number", "what do the colors mean", "what does the color of the card mean", "why are cards different colors", "why is this card blue", "color of the frame", "what do the different borders mean"),
        ("What is dashed?", "What is not there yet: a Debt you could take, or a loss that a block can still stop.", "dashed line", "dotted number", "what does the dashed outline mean"),
    ), "test_the_wiki_and_the_page_have_the_same_words"),
)

GLOSSARY = (
    ("Capital", "What you live on. At {ZERO} you are out.", "test_what_a_turn_brings"),
    ("Cash", "What you spend on cards. It fills up every turn, {ONE} more each time, up to {CASH_MOST}. What you do not spend is gone.", "test_what_a_turn_brings"),
    ("Debt", "Each one is {ONE} more Attack, and costs the Rate at the end of its side's turn.", "test_what_is_borrowed_costs_the_rate_each_evening_until_it_is_paid_back"),
    ("Credit", "How much Debt a Trader can carry.", "test_what_is_borrowed_costs_the_rate_each_evening_until_it_is_paid_back"),
    ("Rate", "What each Debt costs at the end of its side's turn. The next {AHEAD} days are known.", "test_what_is_borrowed_costs_the_rate_each_evening_until_it_is_paid_back"),
    ("Attack", "What it hits for. Every Debt on it is {ONE} more.", "test_an_attack"),
    ("Health", "What it can take in one turn before it dies.", "test_what_a_death_costs"),
    ("Spent", "It has attacked, and cannot block until its side's next turn.", "test_an_attack"),
    *((name, said, "test_every_card_does_what_it_prints") for name, said in C.KEYWORDS.values()),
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
