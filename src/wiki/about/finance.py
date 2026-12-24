"""What people ask about the cards of Finance while they play. `tests/wiki/about/test_about_finance.py` plays it.

The first half is made for every card of the decks out of its data and what the core does with it; `RULES` and `ADVICE` are written."""
from __future__ import annotations

import re
from collections.abc import Iterator

from src.cards.finance.floor import DECKS
from src.engine import finance_core as C
from src.engine.finance_core import CARDS, Card, Floor, Piece
from src.wiki.about import Row, when

SERVED = [CARDS[name] for name in dict.fromkeys(n for deck in DECKS.values() for n in deck)]
NEEDS = {"Merger": "You need two Traders for it.", "Bailout": "You need Debt for it.", "Margin Call": "They must have Debt.", "Audit": "It may be a fixture of yours or theirs, but only an order of theirs.",
         "Dividend": "You need one without Debt.", "Lemmings": "As many come as there is room for.", "After Hours": "It must be one that has attacked this turn.", "Buyout": "You need room for it on your side.",
         "Stock Split": "You need room for one more.", "Dead Cat Bounce": "You need room for it on your side.", "To the Moon": "It must have some already.", "Downgrade": "Only one of theirs."}
"""What an order cannot do without, where its words do not say it."""
MOMENT = {"attack": "attack", "borrow": "borrow", "comes": "play a Trader from their hand"}


def dies_of(order: str, trader: Card, debt: int) -> bool:
    """Whether this order kills this Trader while it owes so much, by the core itself."""
    f = Floor()
    f.phase, f.turn, f.tape = "main", 3, [0] * 9
    p = Piece("p", trader, 1, 1)
    p.debt, f.seats[1].floor = debt, [p]
    f.seats[0].cash, f.seats[0].hand = 9, [("o", CARDS[order])]
    aims = CARDS[order].aim(f, 0) if CARDS[order].aim else [()]
    return bool(aims) and C.apply(f, ("play", "o", aims[0])) is None and p not in f.seats[1].floor


def _use(card: Card) -> Row:
    """What it does and when: its words, and the rule of its kind that they do not say."""
    name, text = card.name, card.text
    also = [f"what does {name} do", f"how do i use {name}", f"how does {name} work", f"why cant i play {name}", f"what is {name} for", f"{name} did nothing", f"does {name} hit my own"]
    also += [] if card.kind in (C.TRADER, C.HIDDEN) else [f"how do i stop {name}"]
    advised = name in WHEN or any(where == name and re.search("[Ww]hen should|before or after", " ".join(row)) for where, *row in (*RULES, *ADVICE))
    also += [] if advised else [f"when can i play {name}", f"{name} before or after the attack"]
    if card.kind == C.TRADER:
        words = " ".join(said for w, (_, said) in C.KEYWORDS.items() if w in card.keywords)
        when = "" if C.FAST in card.keywords else "It can attack from the turn after it came, and block at once."
        lends = f"You can borrow {card.credit} on it, in the turn it comes too." if card.credit else "It has no Credit, so you cannot borrow on it."
        return (name, f"What does {name} do, and when can it attack?", " ".join(filter(None, (text, words, when, lends))), *also, f"can {name} attack right away", f"can {name} block",
                f"why cant {name} attack", f"can i borrow on {name}", f"how much can i borrow on {name}")
    if card.kind == C.ORDER:
        when = "You can play it before your attack or after it."
        return (name, f"What does {name} do?" if advised else f"What does {name} do, and when can I play it?", " ".join(filter(None, (text, NEEDS.get(name), when))), *also, f"what can i use {name} on")
    if card.kind == C.HIDDEN:
        when = f"You lay it in your turn. In theirs it goes off by itself the first time they {MOMENT[card.springs]}, and then it is gone. You cannot hold it back, and not lay a second one beside it."
        return (name, f"What does {name} do, and when does it go off?", f"{text} {when}", *also, f"when does {name} go off", f"why did my {name} not go off", f"can i choose when {name} goes off", f"two {name}")
    if card.kind == C.FIXTURE:
        second = " A second one beside it does nothing more." if card.single else ""
        return (name, f"What does {name} do, and how long does it stay?", f"{text} It stays for the whole match, unless they destroy it with [Audit].{second}", *also, f"how do i get rid of their {name}", f"what beats {name}", f"two {name}")
    gives = [f"+{card.attack}/+{card.health}"] if card.attack or card.health else []
    gives += [f"room for {card.credit} more Debt"] if card.credit else []
    words = " ".join(said for w, (_, said) in C.KEYWORDS.items() if w in card.keywords)
    return (name, f"What does {name} do, and who can wear it?", f"Drag it onto one of your Traders. The wearer has {' and '.join(gives)}. {text or words} It stays on that Trader until it is gone.", *also, *([] if name in WHEN else [f"who should wear {name}"]),
            f"can i take {name} off", f"put {name} on a trader")


def _beats(card: Card) -> Row:
    """What gets rid of a Trader."""
    name = card.name
    crash = dies_of("Crash", card, 0)
    owing = [n for n in range(1, 4) if dies_of("Short Sale", card, n)]
    said = [f"It dies of {card.health} damage in one turn."]
    if C.SLIPS in card.keywords:
        said.append("You cannot block it.")
    sale = "[Short Sale] only while it has " + ("Debt." if owing == [1, 2, 3] else "just 1 Debt.")
    said.append("[Short Sale] kills it at once, and so does [Crash]." if dies_of("Short Sale", card, 0) else "Neither [Short Sale] nor [Crash] is enough." if not owing and not crash else
                f"[Crash] kills it, {sale}" if crash else sale.replace("only", "kills it only"))
    said.append("[Forced Sale] destroys it always, and [Foreclose] once it has 3 Debt.")
    said.append("When it dies, the other side of it pays its Debt." if C.DEFAULTS in card.keywords else "Whoever owns it pays 1 Capital for each Debt it dies with.")
    return (name, f"What beats {name}?", " ".join(said), f"how do i kill the {name}", f"how do i beat {name}", f"they have {name} on their side what do i do", f"how do i stop {name}", f"what do i do against {name}", f"how do i get rid of {name}", f"does short sale kill {name}",
            f"does crash kill {name}", f"how much health has {name}", f"{name} is too strong", f"my {name} died and i lost capital")


def _past(card: Card) -> Row:
    """How to set off a face-down order of theirs at the least cost."""
    first = {"attack": "Attack with one weak Trader alone. It goes off at that attack, and in your next turn the others are safe from it.",
             "comes": "Play a cheap Trader first: it goes off at the next one that comes from your hand. Lemmings and what [Dead Cat Bounce] brings back do not set it off.",
             "borrow": "Borrow 1 on your weakest Trader first. [Overdraft] and [To the Moon] do not set it off."}[card.springs]
    return (card.name, f"How do I get past {card.name}?", f"{first} Or destroy it with [Audit], and it does nothing.", f"how do i beat {card.name}", f"how do i stop {card.name}", f"what do i do against {card.name}",
            f"get rid of {card.name}", f"avoid {card.name}")


RULES: tuple[Row, ...] = (
    # ---- a Trader that dies, comes back or changes sides, and what it owes
    ("Umbrella", "Does the Umbrella wipe out the Debt too?", "Yes. The first time its wearer would die it stays, all its Debt is gone, and you pay nothing for it. The Umbrella is used up by that.", "umbrella and debt", "does the umbrella wipe the loan",
     "umbrella gone", "how often does the umbrella work"),
    ("Umbrella", "Does the Umbrella help against Forced Sale and Black Swan?", "Yes, against everything that kills: damage, [Forced Sale], [Foreclose] and [Black Swan]. Not against [Riptide], [Buyout] or [Undertow], which kill nobody.", "umbrella against forced sale",
     "umbrella and riptide", "umbrella black swan", "umbrella foreclose"),
    ("Pump and Dump", "What if I use Pump and Dump on a Trader with an Umbrella?", "They lose its Attack, and you keep the Trader: only the Umbrella and the Debt are gone.", "pump and dump umbrella", "umbrella and pump and dump together", "default and umbrella"),
    ("Pump and Dump", "Should I play Pump and Dump before or after attacking?", "After. The Trader hits first and then takes its Attack from them once more, whoever could block. You pay for the Debt it still has when it dies.", "pump and dump before the attack", "when do i play pump and dump",
     "pump and dump on a trader that has attacked"),
    ("Golden Parachute", "What does Golden Parachute do with Default or Zombie Company?", "With [Default] they still pay the Debt and 2 more, and you draw 2 cards. On [Zombie Company] they pay its Debt anyway, so there it brings only the 2 cards.", "parachute and default", "golden parachute on zombie company"),
    ("Golden Parachute", "Does Golden Parachute save my Trader?", "No, it dies all the same: only the [Umbrella] keeps it alive. But you do not pay its Debt, and you draw 2 cards. If it only goes back to your hand, you pay the Debt and draw nothing.", "parachute my trader died anyway", "parachute riptide", "parachute or umbrella", "umbrella or parachute which is better", "umbrella or golden parachute"),
    ("Zombie Company", "Do they pay twice with Zombie Company and Default?", "No, once. [Default] takes its Debt off and makes them pay it and 2 more. Then it dies without Debt. If it dies any other way, they pay the Debt alone.", "zombie company and default", "zombie plus default double",
     "default on zombie company"),
    ("Zombie Company", "Who pays the Debt of a Zombie Company that I kill?", "You do, if it is theirs: 1 Capital for each Debt. So block it with a small Trader that does not kill it, or send it back with [Riptide]: then they pay.", "i killed the zombie and lost capital", "what do i do about the zombie",
     "should i kill zombie company", "what happens when the zombie dies", "what happens when zombie company dies"),
    ("Dead Cat Bounce", "Can I keep the Trader that Dead Cat Bounce brings back?", "Yes: play [Chapter Eleven] on it in the same turn. It starts over, does not die when the turn ends, and you draw a card. Let it attack first. An [Umbrella] keeps it for one turn more only.", "keep the one the dead cat brings back",
     "dead cat bounce and chapter eleven", "stop it from dying at the end of the turn", "hourglass how do i keep it"),
    ("Dead Cat Bounce", "Does “when it comes” count again with Dead Cat Bounce or Chapter Eleven?", "Yes for [Night Owl], [Black Swan], [Whale] and [Anglerfish]. No for those that need a target or a choice: [Weasel], [Bloodhound] and [Groundhog] do nothing then.", "night owl draws again",
     "chapter eleven on night owl", "dead cat bounce black swan", "dead cat bounce whale", "when it comes a second time"),
    ("Chapter Eleven", "What is left on a Trader after Chapter Eleven?", "Nothing: its Debt, damage, gear and everything it had gained are gone. It has just come, so it cannot attack this turn unless it is Fast. You pay nothing for the Debt.", "chapter eleven and gear",
     "does chapter eleven keep the umbrella", "chapter eleven cannot attack", "chapter eleven before or after the attack"),
    ("Undertow", "What sets off Undertow?", "Only a Trader played from the hand. One that comes by [Dead Cat Bounce], [Chapter Eleven], [Lemmings], [Stock Split] or [Buyout] does not set it off.", "undertow and a trader brought back", "undertow dead cat bounce", "undertow lemmings",
     "does undertow take a trader that comes back", "piranhas and dead cat bounce", "does undertow work on buyout"),
    ("Undertow", "What if my side is full when Undertow goes off?", "Then it brings you nothing, and it is gone all the same. Eight Traders are the most on a side.", "undertow floor full", "undertow did nothing"),
    ("Undertow", "Who gets what the Trader does when it comes, if Undertow takes it?", "They do: it does that first, for whoever played it, and then it comes to you. So their [Night Owl] still draws them a card. It can block at once and attack in your next turn.", "undertow night owl", "undertow black swan",
     "undertow whale", "when can the stolen trader attack"),
    ("Undertow", "What if Undertow and Piranhas both lie there?", "Then the one you laid first goes off first. If Undertow takes the Trader, the Piranhas leave it alone and wait for the next one.", "undertow and piranhas together", "two orders for the same trader"),
    ("Riptide", "Do I still pay the Debt when a Trader goes back to my hand?", "Yes, at once: 1 Capital for each, the same as if it had died. What it wore goes to your discard. You must pay for the card again.", "riptide and debt", "they sent my guy back do i still owe", "whale and debt",
     "back to my hand what about the umbrella"),
    ("Riptide", "What if Riptide and Poison Pill both lie there?", "Both go off at the same attack, the one you laid first before the other. If Riptide comes second, their strongest goes back to the hand and they pay 3 more for it.", "riptide and poison pill together", "two orders at one attack"),
    ("Tripwire", "What does Tripwire do when they borrow?", "The Trader they borrow on dies at once and they pay for its Debt. The Cash they keep. [Overdraft], [To the Moon] and Debt you put there yourself do not set it off.", "tripwire and overdraft", "tripwire to the moon", "do they keep the cash with tripwire"),
    ("Poison Pill", "Why do all my attackers have Debt?", "[Poison Pill] went off: 3 Debt on each attacker, no Cash, and no Attack from it this turn. From your next turn on you can pay it back, and until then each hits for 3 more. [Bailout] takes it off at once.", "attacked and now all of mine owe 3",
     "what gave my traders debt", "where does this debt come from", "poison pill what now"),
    ("Buyout", "When can the Trader I bought with Buyout attack?", "In your next turn, or at once if it is Fast. It can block in their turn already. Its Debt is yours now: the Debt it had, and as much more as it costs.", "buyout trader attack", "how much debt after buyout", "buyout who pays the debt",
     "can i buy a trader with debt"),
    ("Merger", "Which Trader should come first in a Merger?", "The one that can attack now. The second goes into it with its Attack, Health, Credit, signs, gear and Debt, even if it came only this turn. So its Attack strikes at once. Nobody dies by it.", "merger order", "merger with a trader i just played",
     "merger can it attack", "what happens to the second one in a merger", "merge hare and unicorn", "which one first in the merger", "merger on two that owe money", "merger with debt", "what happens to the debt in a merger", "does merger add the debt together"),
    ("Stock Split", "What does the second Trader of Stock Split have?", "The same Attack, Health and Credit, the same gear and signs, and half of the Debt. If the first could attack, so can the second. Damage stays on the first.", "stock split umbrella", "stock split can both attack", "stock split debt", "stock split spent trader"),
    # ---- the Rate, and who changes it for whom
    ("Too Big to Fail", "Why did Too Big to Fail stop working?", "It counts only while you have 8 Debt or more in all. When a Trader with Debt dies, goes back to your hand or is paid off and you fall under 8, you pay the Rate again for all that is left.", "too big to fail not working", "too big to fail stopped working",
     "too big to fail and i still pay", "how much debt for too big to fail"),
    ("Landlord", "I have Dove or Too Big to Fail. Why do I still pay?", "They have a [Landlord]: with him your Rate is never below 1, whatever makes it lower. What you pay goes to them on top. Destroy him, or owe nothing.", "i have the dove so why do i still pay", "landlord and dove", "landlord and too big to fail",
     "the rate is 0 and i still pay 1"),
    ("Dove", "Does a second Dove lower the Rate again?", "Yes, each Dove by 1, but never below 0. It counts for your own bill only. A [Hawk] raises the Rate by 1 for both sides.", "two doves", "does dove help them too", "dove and hawk", "does hawk cost me too"),
    ("Rate Hike", "Does Rate Hike make my own Debt dearer too?", "Yes. The Rate is 2 higher at the end of this turn of yours and at the end of their next one. So pay your Debt back first, and play it when they owe much.", "rate hike do i pay more", "when do i play rate hike", "how long does rate hike last"),
    ("Groundhog", "Does Groundhog change the Rate for both sides?", "Yes, tomorrow's Rate is then the same for both. You may also leave it as it is, when today is dearer than tomorrow.", "groundhog leave it", "does groundhog help them", "do i have to use groundhog"),
    ("Bailout", "When should I play Bailout?", "After your attack and before you end the turn, best on a day with a high Rate. It also takes off what you borrowed this turn, and you keep the Cash. The Attack of the Debt goes with it, so attack first.", "bailout before or after the attack", "when do i play bailout",
     "does bailout work on debt from this turn", "do i keep the cash after bailout", "overdraft then bailout"),
    ("Overdraft", "Can I use Overdraft on a Trader without Credit?", "Yes, on any Trader of yours: it goes over the Credit. You get 3 Cash at once and it hits for 3 more. You can pay it back from your next turn on, like any Debt.", "overdraft on hare", "overdraft credit is used up", "overdraft over the credit"),
    ("Loan Shark", "What does Loan Shark count?", "Every Debt their Traders get, borrowed or put there by you: 1 Capital for each, at once. A [Poison Pill] on three attackers is 9. Two Loan Sharks take it twice.", "loan shark and poison pill", "loan shark toxic loan", "two loan sharks", "why do i lose capital when i borrow"),
    ("Compound Interest", "Whom does Compound Interest choose?", "Their Trader with the most Attack among those without Debt, at the start of each turn of yours. If all of them have Debt, nothing happens.", "compound interest which trader", "how do i avoid compound interest"),
    # ---- attacks, and whom an order helps
    ("After Hours", "Do all my Traders attack again with After Hours?", "Only the one you play it on is ready again. But you may attack a second time, and others that have not attacked yet this turn may go with it.", "after hours everybody", "after hours who can attack", "attack twice in one turn", "second attack"),
    ("After Hours", "Does Lone Wolf get its bonus twice with After Hours?", "Yes. Each time it attacks alone it gets 3 more for the turn, so the second time it has 6 more.", "lone wolf after hours", "lone wolf twice"),
    ("Lone Wolf", "When does Lone Wolf get its 3 more Attack?", "When it is the only one that attacks. How many Traders stay at home does not matter.", "lone wolf bonus not working", "lone wolf with others"),
    ("Fox", "Does a face-down order count for Fox, Grasshopper and Ticker?", "Yes, laying one counts as playing an order. Gear, fixtures and Traders do not count.", "what counts as an order", "does umbrella count for fox", "does gear count as an order", "grasshopper did not slip past", "ticker did not draw"),
    ("Squirrel", "Why did my Squirrel not grow?", "It grows at the start of your turn only if none of your Traders has any Debt. One on anybody stops it, also one that they put there. What it has grown it keeps.", "squirrel didnt grow", "squirrel and debt", "why did golden goose not draw", "fat cat gave me nothing"),
    ("Black Swan", "Does Black Swan kill my own Traders too?", "Yes, every other Trader with Debt dies, on both sides, and you pay for the Debt of yours. Pay it back first, or play it when only they owe.", "black swan my own", "black swan both sides", "how do i protect myself from black swan", "does black swan kill my own too", "black swan and my own traders"),
    ("Crash", "Does Crash hit my own Traders too?", "Yes, every Trader on both sides takes 3 damage. Play it when they have more that die of it than you do.", "crash my own", "crash both sides", "when to play crash"),
    ("Weasel", "Who must kill the Trader that Weasel bets on?", "Nobody in particular: they lose 4 Capital whenever it dies, by you, by them or in a fight, as long as Weasel is still there. If it only goes back to the hand, they lose nothing.", "weasel bet", "weasel dotted line", "how does the bet work"),
    ("Hummingbird", "Does Hummingbird give Cash when it is blocked?", "Nobody can block it. It gives 1 Cash each time it takes Capital, in your turn, so you can spend it at once.", "hummingbird cash", "how often does hummingbird give cash"),
    ("Magpie", "When can I use Magpie?", "Once in each turn of yours, from the turn after it came. Any other Trader of yours will do, one that has attacked too. You pay for the Debt of the one that dies.", "magpie does nothing", "how do i use magpie", "magpie the turn it comes"),
    ("Piggy Bank", "When should I break the Piggy Bank?", "It is gone when you break it, so wait until much is in it: 6 at most. Then give it to a Trader that slips past or tramples, before your attack. The Cash goes in by itself when you end your turn.", "how do i break the piggy bank",
     "piggy bank full", "how does money get into the piggy bank", "can i take the cash out of the piggy bank"),
    ("Elephant", "How cheap can Elephant get?", "It costs 7, and 1 less for each Trader of yours without Debt: with seven of them nothing. One with Debt does not count.", "elephant cost", "why is elephant so expensive", "elephant cheaper"),
    ("Audit", "Can Audit destroy my own fixture?", "Yes, any fixture, yours or theirs, or a face-down order of theirs. Their order does not go off then. You draw a card either way.", "audit on a face down card", "audit does it set it off", "what can audit hit"),
    ("Hedgehog", "Does Hedgehog hurt whoever it fights when it dies?", "Yes. Whoever fights it takes its 1 Attack and 2 more, whether it lives or not. [Jellyfish] puts 2 Debt on whoever fights it in the same way.", "hedgehog damage", "how much damage does hedgehog do", "jellyfish when it dies"),
    ("Hyena", "Which deaths count for Hyena, Vulture and Grizzly?", "[Hyena]: your own other Traders. [Grizzly]: theirs. [Vulture]: everybody's but its own. When several die at once, each counts.", "does vulture grow when mine die", "does hyena count itself", "grizzly my own traders", "does a baby roach count", "does vulture grow from theirs", "vulture grows when their traders die", "does hyena count their deaths", "what makes vulture bigger"),
    ("Downgrade", "Can a Trader still borrow after Downgrade?", "No, it has no Credit left. The Debt it has stays, and each still gives it 1 Attack. Gear with Credit gives it some again.", "downgrade and debt", "downgrade how long", "is downgrade for good"),
    ("Pike", "When does Pike slip past?", "As long as at least one order of yours lies face down. If it goes off before the attack, Pike can be blocked again.", "pike can be blocked", "pike needs an order"),
    ("Crocodile", "How cheap can Crocodile get?", "It costs 5, and 1 less for each order you have face down: with three of them 2.", "why is crocodile cheap", "crocodile cheaper"),
    ("Monopoly", "Does Monopoly count when the attacker is blocked?", "Yes: 1 Capital from them to you for every Trader that attacks, blocked or not.", "monopoly blocked", "monopoly how much"),
    ("Bear Market", "Why are all my Traders so weak?", "They have a [Bear Market]: your Traders without Debt have 2 less Attack. Borrow 1 on a Trader and it has its full Attack again, and 1 more. Or destroy it with [Audit]. If only one is weak, [Downgrade] took 3 from it for good.", "bear market my traders are weak", "my traders have less attack", "minus 2 attack", "my trader has 0 attack", "why has my trader no attack", "attack is lower than on the card", "my trader got weaker", "two bear markets"),
    ("Golden Calf", "Does Golden Calf help itself?", "No, only your other Traders, and only those with Debt. The first Debt on a Trader beside it is worth 2 Attack and 2 Health.", "golden calf own debt", "golden calf not working"),
    ("To the Moon", "Can To the Moon go over the Credit?", "Yes. It doubles the Debt whatever the Credit, and you get the Cash for the new half. With [Bailout] in the same turn all of it is gone again before the bill.", "to the moon credit", "to the moon with bailout", "to the moon and bailout together"),
    # ---- chapters
    ("#cards", "Do two of the same add up?", "Yes, each does its work by itself: with two [Golden Calf] the others get +2/+4, and two [Dove] lower your Rate by 2. Only a second [Too Big to Fail] does nothing.", "two of the same card", "does it stack", "stack", "two trust funds", "two landlords",
     "second copy", "do two fixtures of the same name add up", "does a second one help"),
    ("#attack", "Do I have to block?", "No. Go on without a blocker, and what attacks takes its Attack from your Capital. No Trader of yours steps in by itself.", "can i choose not to block", "let them hit me", "skip the block"),
    ("#borrow", "Can I borrow after I see who blocks?", "No. When you attack they choose their blocks and it is fought at once. Borrow for the Attack before you attack. Afterwards you can borrow again, but only for the Cash.", "borrow more after they block", "borrow during the attack", "borrow in their turn",
     "can i borrow when they attack me"),
    ("#borrow", "Why did my Trader’s Attack go down when I paid back?", "Each Debt is also 1 Attack, so paying it back takes that away. Attack first, and pay back afterwards.", "attack went down after i payed it back", "my trader got weaker", "attack is lower than before", "why is my trader weaker now", "why did my attack get smaller"),
    ("#attack", "Can I attack one of their Traders?", "No. You attack the other side, and they choose which of their Traders steps in the way. For one that you choose you need a card, such as [Short Sale] or [Forced Sale].", "can i attack their animal directly", "attack a trader of theirs", "choose which trader i hit",
     "how do i kill a trader that does not block"),
    ("#attack", "They attacked with everything. Can I hit back?", "Yes. Whoever attacked you is spent and cannot block in your turn. Only those that stayed at home can, and those that came after the attack.", "they swung with everything can i just hit back", "are they open now", "who can block after they attacked"),
    ("#attack", "Does a fight carry over what is left?", "Only with a Trader that Tramples: what its blocker cannot take hits their Capital. All others hit the blocker alone, however weak it is.", "blocked by a tiny trader and no damage", "chump block", "why did my big trader do nothing"),
    ("#cards", "Does a face-down order stay if it does not go off?", "Yes, it waits as long as it takes, over many turns. It goes off once and only in their turn.", "how long does a face down order stay", "does it go off in my turn", "do face down cards expire"),
    # ---- what a first evening asks of the rules
    ("#turn", "How many cards do I draw each turn?", "One, as your turn begins. More come only from cards that say so, such as [Night Owl] or [Hot Tip].", "how many cards do i draw", "when do i draw", "one card a turn", "do i draw every turn", "how many cards per turn", "cards each turn", "do i get a new card every turn", "how often do i draw"),
    ("#turn", "Can I do something in their turn?", "Only block, when they attack. A face-down order goes off by itself, without your doing. All else belongs to your own turn.", "can i play something in their turn", "react to their card", "answer their move", "play a card when they attack", "can i react to what they do", "can i do anything while they play", "respond to their card", "can i interrupt them", "what can i do when its not my turn", "do i just watch during their turn", "is there anything to do on the opponents turn", "can they borrow in my turn", "can the opponent do something in my turn", "can they play cards in my turn"),
    ("#attack", "Can I attack more than once a turn?", "Only with [After Hours]: it makes one Trader ready again and lets you attack once more. Otherwise there is one attack a turn, with as many Traders as you like.", "second attack this turn", "how many times can i attack", "attack with one and later with another", "can i attack twice", "how often can i attack", "why only one attack per turn", "can the same trader attack again", "how many attacks do i have", "one attack per turn"),
    ("#attack", "Do I have to attack?", "No. A Trader that stays at home can block in their turn, and one that attacked cannot.", "do my traders have to attack", "can i skip the attack", "must i attack", "can i skip attacking", "is it ok not to attack", "can i just stay back and not attack", "what if i dont attack", "forced to attack"),
    ("#attack", "Does the blocker hit back?", "Yes. Both deal their Attack to each other at the same moment, so both can die.", "does the defender hit back", "do both traders get damage", "does my trader get hurt when i attack", "what if both die", "does it hurt me when i attack", "do i take damage when i attack a trader", "does the one i attack fight back", "why did my trader get hurt when it attacked", "do both traders take damage", "who takes damage in a fight", "can two traders kill each other", "both traders died", "do they both die", "is it a trade when both die", "they killed each other"),
    ("#attack", "What happens when nobody blocks?", "The whole Attack comes off their Capital, and nothing hits back.", "where does the damage go if nobody blocks", "unblocked trader", "does it hit them directly", "what if they dont block", "unblocked attack", "nobody is in the way who gets hit", "what happens when i attack and they have nothing", "empty board and i attack"),
    ("#attack", "Does what is left over go through a blocker?", "Only from [Bull Calf] and [Elephant], for they Trample. The Attack of any other is stopped whole, however small the blocker is.", "is the rest of the damage lost when they block", "can a small trader stop a big one", "blocked by a small one", "does damage go through the blocker"),
    ("#cards", "Where do used cards go?", "To the discard pile, orders and dead Traders both. You can open yours and theirs and look through them.", "where do my used cards go", "can i look at the discard pile", "where is my dead trader", "what have they used", "where did my card go after i played it", "what happens to a card i played", "where are my dead traders", "card went away after i used it", "what is in the graveyard", "can i see which cards were played", "where is the discard pile", "show me the graveyard", "see what was played already", "look at used cards", "what cards did they use", "can i see their graveyard", "open the discard pile"),
    ("#cards", "How do I get rid of a fixture?", "With [Audit]: it destroys a fixture, or a face-down order of theirs. No attack reaches one.", "destroy a fixture", "remove their piggy bank", "can i attack a fixture", "how do i destroy a card on their side that is no trader"),
    ("#start", "How many copies of a card are in a deck?", "Two at the most, in a deck of 30.", "how many cards are in a deck", "deck size", "do i have that card twice", "is there a second one in my deck", "how many of the same card", "is there a second one of this card in my deck", "do i have another one of these", "duplicates in the deck", "how often is a card in the deck"),
    ("#turn", "Can I end my turn without doing anything?", "Yes, at any time, and nobody makes you play a card. But Cash you do not spend is gone, and the Rate for your Debt falls due all the same.", "do i have to play all my cards", "end my turn without doing anything", "can i skip my turn", "can i pass", "do i have to use everything", "skip my turn", "can i do nothing", "end turn early", "nothing to do this turn", "pass the turn", "can i keep cards for later", "should i empty my hand", "must i play everything", "is it ok to hold cards back", "do unplayed cards go away"),
    # ---- what a second evening asks
    ("Bull Calf", "Does Bull Calf lose Health when I pay back its Debt?", "Yes, 1 Attack and 1 Health for each Debt that goes. If it was hurt in this turn's fight it can die of that, so pay it back before the attack or in a later turn.", "bull calf pay back", "bull calf health went down", "bull calf died when i paid back", "does the calf shrink when i repay", "bull calf without debt"),
    ("#rate", "What if I cannot pay the bill?", "It is never refused: the bill is taken from your Capital and not from your Cash. If it takes more than you have left, you have lost. The red number at your flag says beforehand how much it will be.", "cant pay my bill", "not enough cash for the rate", "what happens if i cant pay", "is the bill paid with cash", "do i need cash for the bill", "can i go bankrupt", "bill higher than my capital", "do i pay the rate from cash or capital", "no money for the bill"),
    ("#borrow", "Can I pay back only a part of the Debt?", "Yes, one by one, as many as you have Cash for: each red slip is 1. The ones you took this turn stay until your next turn.", "pay back only one", "pay back one of three", "do i have to pay back everything", "pay back half", "repay some of it", "can i pay back one debt at a time", "partly pay back"),
    ("#borrow", "How much can I borrow on one Trader?", "As much as its Credit: from 1 on [Day Trader] to 8 on [Unicorn], and nothing on some, such as [Hare]. The dashed slips under it are what is left of it. [Overdraft] and [To the Moon] go over it, and gear such as [Rocket Boots] gives more room.", "how much credit does a trader have", "maximum debt on a trader", "how many debts can one trader have", "debt limit", "how many times can i borrow on the same one", "how much can i borrow", "how often can i borrow", "is there a limit to borrowing", "which trader can carry the most debt"),
    ("#borrow", "Can I put Debt on their Traders?", "Only with cards: [Toxic Loan] puts 3 on one, [Compound Interest] 2 every turn, [Poison Pill] 3 on each attacker, and whoever fights [Jellyfish] gets 2. They get no Cash for it. But each Debt also makes that Trader hit for 1 more until they pay it back.", "give my debt to them", "can i give my debt to them", "make them owe", "put debt on their guy", "can i give debt to the enemy", "how do i make them pay", "push debt onto them", "debt on enemy traders", "transfer debt", "move my debt to them", "can i borrow for the opponent", "can i borrow on their trader", "make them owe something", "how do i give them debt"),
    ("#attack", "Why did their Trader get stronger?", "They borrowed on it: each Debt is 1 more Attack. Some also grow by a card, as [Fox] does when they play an order and [Lone Wolf] when it attacks alone. Before you count on your blocks, look how many dashed slips are left under their Traders: they can borrow until they attack.", "why did their trader get stronger when it attacked", "their attack went up", "his guy hits harder than it says", "why does it have more attack now", "their trader has more attack than on the card", "suddenly their trader is bigger", "it did more damage than its number"),
    ("#attack", "Can a Trader attack and then block in their turn?", "No. Whoever attacks is spent until your next turn begins, and cannot block until then. So leave at home whom you need as a blocker.", "can i block with a trader that attacked", "attack and block with the same trader", "can it block after attacking", "my attackers cant block", "does attacking stop me from blocking", "trader attacked last turn can it block"),
    ("#cards", "Do I get to see their face-down order?", "Yes, when it goes off: it turns over, and then it lies in their discard. One you destroy with [Audit] lies there too. What is still face down when the match is over is shown to you then.", "can i see what they laid", "what was their hidden card", "which order was it", "what was in the envelope", "do they show the envelope", "see their envelopes", "do i see what audit destroyed", "what did they lay", "what is under their face down card", "how do i find out what their envelope is", "what could their envelope be"),
    ("Anglerfish", "Do they see what Anglerfish draws?", "No. They see that you drew a card, and not which. It is the next face-down order from the top of your deck; if none is left in it, you draw nothing.", "does anglerfish show them the card", "anglerfish nothing drawn", "is the anglerfish card secret", "which order does anglerfish take"),
    ("Phoenix", "Do I pay for Phoenix again when it comes back?", "Yes, its 5 Cash each time you play it from your hand. You also pay 1 Capital for each Debt it died with, and it returns without Debt and without gear.", "phoenix again", "is phoenix free the second time", "phoenix comes back", "phoenix debt when it dies", "how often does phoenix come back", "phoenix in my hand again", "crash with phoenix", "does phoenix survive crash", "what if i kill phoenix", "does crash kill phoenix"),
    ("Lone Wolf", "What if two Lone Wolves attack together?", "Then neither has its 3 more: each gets it only when it attacks alone. After [Stock Split] send one of them each turn, and keep the other as a blocker.", "stock split on lone wolf", "two lone wolves", "two wolves together", "is stock split good with lone wolf"),
    ("Magpie", "Do Magpie and Estate Sale both draw?", "Yes: the Trader you give up for [Magpie] dies, so you draw one card for each of them. [Estate Sale] does it only for the first of your Traders that dies in a turn.", "estate sale and magpie", "magpie with estate sale", "two cards from one death"),
    ("Fat Cat", "Does Debt on another Trader stop Fat Cat and Golden Goose?", "Yes. One Debt on any of your Traders as your turn ends, also one that they put there, and neither gives you anything. Pay everything back before you end the turn. [Cash Cow] works all the same.", "fat cat and debt", "golden goose and debt", "golden goose doesnt draw", "fat cat gives nothing", "no capital from fat cat", "goose did not draw", "does cash cow care about debt", "can i borrow with fat cat"),
    ("#death", "Can I sell or give up a Trader of my own?", "You cannot sell one. A few cards let one of yours die for something: [Magpie] draws you a card for it, [Default] makes them pay its Debt and 2 more, and [Pump and Dump] takes its Attack from their Capital.", "can i sell a trader", "sacrifice a trader", "kill my own trader", "get rid of my own trader", "sell for cash", "destroy my own trader", "remove my own trader"),
    ("#attack", "Can they attack a certain Trader of mine?", "No. An attack goes at your Capital, and you choose who blocks. So a Trader you want to keep is hurt only if you send it into a fight or by a card.", "can they attack my best trader", "do they choose whom to attack", "can they kill my trader by attacking it", "is my trader safe if i dont block", "can they pick on my weak trader", "how can they kill my trader"),
    ("#turn", "Why did my card do nothing?", "Look at its words for a condition. [Squirrel], [Golden Goose] and [Fat Cat] give nothing while you have any Debt, [Too Big to Fail] nothing below 8 Debt, and [Compound Interest] nothing when all of theirs have Debt. Most orders cannot even be played while there is nothing for them to work on. The clock at the top lists what each move did.", "my card did nothing", "it didnt work", "nothing happened when i played it", "the card has no effect", "why does my fixture do nothing", "card without effect", "i played it and nothing happened"),
    ("#start", "Can I attack in my first turn?", "Only with a Trader that is Fast, such as [Hare], or one that wears [Rocket Boots]. All others can attack from your second turn on.", "can i attack on turn one", "can i attack on my first turn", "attack right at the start",
     "can they attack me in the first turn", "when is the first attack"),
    ("#cards", "What do the numbers and signs on a card mean?", "The gold coin on top is what the card costs in Cash. On a Trader the black ball is its Attack and the white patch its Health. Each dashed slip is room for one Debt.", "numbers on the card corner",
     "what does the coin on top of a card mean", "number at the top of the card", "how do i read a card", "what do the numbers on the card mean", "where do i see what a card costs", "the number in the corner of a card"),
    ("#rate", "How much do I pay tonight?", "All your Debt times today's Rate: 6 Debt on a day with Rate 3 cost you 18 Capital when your turn ends, on a day with Rate 0 nothing. The red end of your banner shows it before.", "how is the bill worked out",
     "how much capital do i lose tonight", "what will my debt cost me", "6 debt at rate 3", "what does my debt cost when the rate is 3", "how expensive is debt", "how much does one debt cost", "how much interest do i pay", "what happens at rate 0"),
    ("#attack", "Does Tramples count when I block?", "No. A blocker hits only the Trader it blocks. Tramples counts when that Trader attacks: what its blocker cannot take hits the Capital behind it.", "blocker with tramples", "does my elephant trample when it blocks",
     "tramples as a blocker"),
    ("#cards", "Can one Trader wear two pieces of gear?", "Yes, as many as you like, and all of them count: with an [Umbrella] and [Rocket Boots] it is Insured and Fast.", "two gears on one trader", "umbrella and rocket boots together", "how much gear can a trader wear",
     "more than one gear on the same trader", "second gear on a trader"),
    ("#cards", "Do fixtures count as Traders?", "No. They have four places of their own beside your eight Traders, cannot attack, block or borrow, and are not hurt by [Crash] or [Forced Sale]. Only [Audit] destroys them.", "does a fixture take a trader's place", "can a fixture attack",
     "can a fixture block", "can i borrow on a fixture", "does crash destroy fixtures", "does a fixture take up room"),
    ("#attack", "Can my Trader die when it does not fight?", "Only by a card: [Forced Sale], [Foreclose], [Short Sale], [Margin Call], [Crash], [Black Swan] and such. An attack hurts only those that attack and those that block.", "can my trader die at home", "is a trader safe when it stays back",
     "can they hit a trader that does not block", "my trader died without a fight", "is my trader safe"),
    ("#attack", "Does playing a card use up my attack?", "No. You have one attack each turn, and as many cards as you can pay for, before it and after it.", "does an order cost my attack", "can i play an order and still attack", "how many cards can i play in one turn", "can i play cards and attack in the same turn",
     "how many orders can i play"),
    ("#attack", "How do I stop a Trader that slips past?", "You cannot block it, so destroy it: none of them has more than 3 Health. [Short Sale] kills [Hummingbird], [Pike] and [Grasshopper], and [Hawk] when it has Debt; [Crash] kills them all. [Riptide] sends their strongest attacker back.",
     "how do i stop slips past", "what helps against slips past", "how do i block something that slips past", "they have a trader i cannot block", "against hawk and hummingbird", "it cannot be blocked what now", "their bird hits me every turn"),
    ("Toxic Loan", "How do I get rid of the Debt from Toxic Loan?", "In your next turn you can pay it back, 1 Cash for each, or [Bailout] wipes it out. Until then your Trader has 3 more Attack, so attack with it first.", "they put toxic loan on my trader", "how do i get rid of toxic loan",
     "can i pay back toxic loan", "they gave my trader 3 debt", "my trader has debt that i did not take", "why does my trader have debt i did not borrow", "do i have to pay the debt they gave me"),
    ("#cards", "Can I have two of the same Trader?", "Yes, as many as you draw. Each has its own Debt, its own gear and its own numbers.", "two traders of the same name", "same trader twice", "can i play the same trader twice", "is a second one of the same allowed"),
    ("#attack", "Is a Trader spent after it blocked?", "No. Blocking costs nothing: if it lives, it can attack in your next turn as always. Only an attack leaves a Trader spent until your next turn.", "can my trader attack after it has blocked", "does blocking use up my trader", "attack in the turn after blocking",
     "is it tired after blocking"),
    ("#borrow", "Do I have to pay the Cash back?", "No. You may keep a Debt as long as you like. But it costs you the Rate each time your turn ends, and 1 Capital when its Trader dies.", "do i have to pay my debt back", "do i ever have to pay it back", "what if i never pay back", "can i keep the debt",
     "is there a deadline for the debt", "do i have to give the money back", "what happens if i dont pay the loan"),
    ("#cards", "What is the difference between an order and a fixture?", "An order does its work once and is gone. A fixture stays on your side and works every turn. Gear stays too, but on one of your Traders, and is gone with it.", "order or fixture", "which cards stay on the table", "what kinds of cards are there",
     "difference between gear and fixture", "why is my card gone after i played it", "does an order stay"),
)
"""What follows from the rules when two things meet. The test plays each."""


ADVICE: tuple[Row, ...] = (
    ("Forced Sale", "Should I keep Forced Sale for something big?", "Yes: it kills anything, so keep it for a [Whale], an [Elephant], a [Grizzly] or a Trader with gear. For a small one, or one with Debt, [Short Sale] is enough and costs 1.", "hold forced sale", "forced sale now or later", "what is worth a forced sale",
     "short sale or forced sale"),
    ("Hare", "Hare or Hummingbird first?", "[Hare] in your first turn, because it can attack at once for 2. [Hummingbird] is better later: nobody can block it and it brings 1 Cash with each hit, but one damage kills it.", "hare or hummingbird", "which quick trader first"),
    ("Hummingbird", "When should I put Debt on Hummingbird?", "In the turn in which it attacks, not before: with 1 Health it dies of the first [Short Sale], and then you pay for the Debt. [Overdraft] gives it 3 Attack that nobody can block.", "overdraft on hummingbird", "protect hummingbird", "umbrella on hummingbird"),
    ("Groundhog", "Should I keep Groundhog or play it now?", "Play it on a day with Rate 0 or 1 when tomorrow is dearer: then tomorrow is as cheap as today. On a dear day keep it, or play it and leave tomorrow as it is.", "keep groundhog", "when do i play groundhog", "groundhog now or later"),
    ("Short Sale", "When should I use Short Sale?", "At once on what grows or is hard to block, such as [Squirrel] and [Hummingbird]. Otherwise wait until their Trader has Debt: then it does 4 damage, and they pay for the Debt as well.", "keep short sale", "short sale now or later", "best target for short sale"),
    ("Crash", "Should I keep Crash?", "Until it kills at least two of theirs more than of yours. Hold your next Traders back in the turn before.", "crash now or later", "hold crash"),
    ("Umbrella", "Who should get the Umbrella?", "The Trader that owes most or that they will want to kill first: its Debt is gone when it would die. Not one that is cheap and owes nothing.", "umbrella on whom", "who should wear the umbrella", "best trader for the umbrella"),
    ("Rocket Boots", "Who should get Rocket Boots?", "A Trader with much Attack that has just come: it attacks at once, and has 3 more Credit to borrow on. Keep them for the turn in which you play such a one.", "rocket boots on whom", "best trader for the boots"),
    ("Audit", "Should I keep Audit?", "Keep it for the fixture their deck lives on, such as [Too Big to Fail], [Trust Fund] or [Ticker], or for a face-down order you are afraid of. If nothing of the kind comes, use it on anything: you draw a card.", "audit now or later", "what is audit good for"),
    ("Toxic Loan", "When should I play Toxic Loan?", "On a Trader that has just attacked, or in the turn in which you kill it: 3 Debt are also 3 Attack for them. With [Foreclose] after it the Trader is dead for 2 Cash, and they lose 3 Capital.", "toxic loan makes it stronger", "toxic loan on whom",
     "toxic loan and foreclose"),
    ("Foreclose", "How do I get 3 Debt on a Trader for Foreclose?", "[Toxic Loan] puts them there at once. [Poison Pill], [Jellyfish] and [Compound Interest] bring some too, and many borrow that much by themselves.", "foreclose no target", "foreclose how"),
    ("Bluff", "When should I play Bluff?", "Before an attack that would win or hit hard, on the one Trader that could block it. It draws a card, so it is never lost.", "bluff now or later", "best target for bluff", "bluff on whom"),
    ("Stock Split", "Whom should I split with Stock Split?", "One that slips past or has much Debt: both have the full Attack of the card and share the Debt. Best before you attack with a Trader that is ready.", "best trader for stock split", "when to play stock split"),
    ("Magpie", "Whom should I give up for Magpie?", "[Cockroach], because a Baby Roach takes its place, a Lemming, or a Trader that has just attacked and would die anyway.", "best target for magpie", "which trader should die"),
    ("Default", "When should I play Default?", "After you have borrowed all you can on the Trader and attacked with it. They pay the whole Debt and 2 more. [Zombie Company] carries most: with 6 Debt that is 8 Capital.", "best trader for default", "default now or later"),
    ("Undertow", "Which face-down orders should I lay?", "Different kinds, for each waits for something else: [Piranhas] and [Undertow] for a Trader, [Riptide] and [Poison Pill] for an attack, [Tripwire] for borrowing. With a [Dark Pool] lay one a turn, because only the first of a turn draws a card.",
     "which order should i lay first", "should i lay all my face down cards", "should i play face down cards first"),
    ("Whale", "When should I play Whale?", "When they have several Traders that cost 3 or less: they all go back to the hand and pay their Debt. Play it before your attack, for then hardly anybody is left to block.", "whale before or after the attack", "keep whale"),
    ("Golden Calf", "Should I protect Golden Calf?", "Yes. When it dies, all others with Debt lose 1 Attack and 2 Health at once. Attack with the others and leave it at home.", "golden calf attack or stay", "golden calf died and all the others too"),
    ("#cards", "How do I set off their face-down orders without losing much?", "Give them something small: attack with one weak Trader alone, play a cheap one before a dear one, and borrow 1 on your weakest first. Each goes off once. [Audit] destroys one before it does anything.",
     "how do i set off their hidden cards", "what are they hiding", "scared of the face down cards", "envelopes what do i do", "attack into face down cards", "should i attack when they have envelopes", "piranhas went off on my small one", "they wasted their order on my weak trader", "is it good when their order goes off early", "should i attack into a face down card", "they have a face down card should i attack", "they have an envelope should i attack", "is it dangerous to attack into a face down card", "what do i do about their face down card"),
    ("#cards", "Does the computer attack into my face-down orders?", "Yes, mostly. It often sends only one Trader into them and keeps the others at home, so a [Riptide] may catch only a small one.", "will the computer attack into my face down cards", "does the computer fear my envelopes", "why does the computer not attack"),
    ("To the Moon", "When should I play To the Moon?", "On a Trader with 4 Debt or more, on a day with Rate 0 or with [Bailout] in hand: 4 more Attack, and 2 Cash over its price. Attack in the same turn.", "to the moon now or later", "best trader for to the moon", "to the moon when"),
    ("Unicorn", "What is Unicorn good for?", "It can carry 8 Debt: that is up to 8 Cash in one turn and 10 Attack. Put the [Umbrella] or the [Golden Parachute] on it, for one that owes so much is the first they will want to kill.", "is unicorn any good", "unicorn 8 credit", "how do i use unicorn"),
    ("Hawk", "What goes well with Hawk?", "Having no Debt yourself: it raises the Rate for both, and then only they pay. With a [Landlord] beside it what they pay comes to you.", "hawk and landlord", "is hawk bad for me"),
    ("Hyena", "What should I play first, Hyena or the ones that die?", "[Hyena] and [Vulture] first, the deaths after: they count only what dies while they are there. The same goes for [Grizzly] before [Margin Call].", "hyena before lemmings", "vulture first", "grizzly before margin call"),
    ("Hot Tip", "When should I play Hot Tip?", "Early in your turn, before you spend your Cash, because what you take may be the card you want to play. With a [Ticker] keep it for a turn with a second order.", "hot tip now or later", "best time for hot tip"),
    ("#start", "Which cards should I swap before the first turn?", "Those that cost 4 or more, but for one. You begin with 2 Cash and have 3 in the next turn, so you want a Trader for the first turn and one for the second. Swapping costs nothing.", "should i swap my first hand", "which cards to keep", "keep or swap",
     "mulligan", "what do i send back", "can i change my first hand", "my first hand is bad", "redraw at the start", "throw back cards at the beginning", "get new cards at the start", "trade in my opening hand", "good starting hand", "what to keep in the opening hand", "what do i mulligan", "which cards do i want first", "what is a good first hand", "which cards to throw back"),
    ("#rate", "Should I pay back all my Debt every turn?", "No. At Rate 0 a Debt costs nothing tonight, at 1 little, and each is 1 Attack as well. Pay back before you end a turn at Rate 2 or 3, and on a Trader that is about to die.", "pay back everything", "when should i pay back", "pay back now or later", "keep the debt or pay it", "is it good to pay back early", "should i pay back or play a card", "pay back or keep the debt"),
    ("#rate", "Tomorrow is a dear day. What do I do?", "Today only today's Rate counts, so what you owe tonight is not dearer yet. Keep Cash in your next turn and pay back before you end it, or have the ones that owe attack and get rid of them.", "storm tomorrow what do i do", "rate 3 tomorrow", "a storm is coming"),
    ("#borrow", "Does the computer borrow much?", "Yes, above all on days with Rate 0. Before a dear evening it has mostly paid back.", "does the computer go into debt", "how much does the computer borrow", "why does the computer borrow so much"),
    ("#rate", "What is the best day to borrow much?", "A day with Rate 0: what you owe that evening costs nothing. Look at the next days too, and pay back before a 2 or a 3 comes, or win by then.", "best day to borrow a lot", "borrow today or tomorrow", "is today a good day to borrow", "the rate is 0 today", "what does rate 0 mean", "no rate today", "free borrowing", "sun with a 0"),
    ("#rate", "I owe too much. How do I get out?", "Attack with the Traders that owe, then pay back what you can: 1 Cash takes 1 Debt off, and unspent Cash is lost anyway. [Bailout] and [Chapter Eleven] wipe it out. A Trader with Debt that dies costs only 1 for each, once, and that is less than two dear days.",
     "too much debt what now", "how do i get out of debt", "i will die from the bill", "my bill is too high", "bill kills me next turn"),
    ("#death", "What do I do with a Trader that is about to die?", "Use it first: borrow what it can still carry if you need Cash, attack with it, and then let it go. [Pump and Dump], [Default] and [Magpie] get something for it. Do not leave much Debt on it, for you pay for that.", "my trader will die anyway",
     "about to lose my trader"),
    ("#start", "I am far behind. What can I do?", "Keep enough blockers at home and owe nothing, so that only their attack can hurt you. A lead in the first turns says little: whoever was ahead then won hardly more often than the other.", "i am losing what now", "can i still win", "how do i come back", "way behind on capital", "what do i do when i am behind", "i am behind", "i am losing", "they have much more than me", "how do i turn this around", "is it lost already", "help i am losing", "they are winning what can i do", "how to survive", "can i still win this", "i am losing what do i do", "i have almost no capital left", "i keep losing", "i always lose"),
    ("#turn", "No Cash left but still cards in my hand. What now?", "You do not lose by it. Borrow: a Trader with a dashed slip left gives 1 Cash for each Debt, at once. If that is not worth the Rate, attack and end the turn. The cards stay in your hand.", "no money left but still cards in my hand", "do i lose if i have 0 cash", "out of cash", "nothing i can pay for"),
    ("#turn", "How many cards are left in my deck?", "The number on the crate at your side says it. Theirs has one too.", "cards left in my library", "how big is my deck still", "how many cards do they have left", "where do i see how many cards i have left", "count cards in deck", "how many cards remain", "what is still in my deck", "which cards are left in my deck"),
    ("#attack", "I am ahead. How do I finish it?", "Count first: line your Traders up, and their banner shows where the attack would end if nobody blocks. Borrow for the last Attack only then, for a Debt pays when it wins the match. Until that turn owe little, so that no bill brings you down.", "how do i finish when i am ahead", "how do i end the match", "they have little capital left", "how do i get the last points", "i am winning how do i close it out", "how do i end the game", "finish them off", "they are almost dead", "how to win from here", "i have more than them what now"),
    ("#start", "How long does a match take?", "Most end between the sixth and the ninth turn of each side.", "how many turns does a match take", "how long is a game", "when is it over", "short or long match", "how many turns does a match last", "is it a long game", "when is the game usually over", "how many minutes is a match", "how many rounds until somebody wins"),
    ("#start", "What is the strongest card?", "None wins alone, and in 360 matches of the computer against itself no card made a win much more likely. Best is the card that fits what lies there: ask here about one, and it says when it is good.", "what is the best card", "which card is the best", "most powerful card", "which cards are good", "which card wins", "best card", "best card in the game", "which card is op", "which card wins games", "what card should i look for", "top cards"),
    ("#start", "Which deck is the strongest?", "They are close together. In 360 matches of the computer against itself each deck won between 46 and 56 of 100.", "what is the best deck", "which deck wins most", "strongest deck", "are the decks even"),
    ("#attack", "How do I deal with many small Traders?", "Block with those that have the most Health: a small Trader dies on them, and yours stays whole, for damage is gone when the turn ends. [Crash] does 3 damage to every Trader, yours too. And attack back, for whoever attacked with everybody has nobody left to block.", "how do i deal with many small ones", "they have many traders", "too many small traders", "they attack with everything every turn", "they have so many traders", "swarmed", "their board is full of little guys", "how to clear the board", "kill all their traders at once", "how do i kill many small ones at once", "they have so many small ones", "kill several traders at once", "lemmings everywhere what do i do"),
    ("#turn", "In which order do I do things in my turn?", "Draw what you can first, such as [Hot Tip]. Then play new Traders and borrow. Line up the attack and read both banners before you confirm it. Pay back Debt last, with the Cash that is left.", "what should i do first in my turn", "what do i do first", "order of a turn", "borrow first or play first", "order of things in a turn", "what do i do now", "whats the best order", "play first or attack first", "should i attack before i play cards", "what comes first in my turn"),
    ("#rate", "How much Debt is too much?", "Your Debt times today's Rate is what tonight costs you: the red number at your flag says it. At Rate 0 any amount is fine, at 3 five Debts take 15 Capital. Do not owe more than you can pay back or win with before the next 2 or 3.", "is it bad to have a lot of debt", "is much debt bad", "is it ok to end the turn with debt", "ending the turn with 5 debt", "too much debt", "how much debt is ok", "is debt bad", "should i worry about debt", "how much should i owe"),
    ("#borrow", "On which Trader should I borrow?", "On one that attacks this turn and will get through: it hits for 1 more with each Debt. Not on one that will block or die soon, for its Debt then costs you 1 Capital each. Against [Foreclose] keep each Trader below 3 Debt, so spread it.", "which trader should i borrow on", "who should get the debt", "where do i put my debt", "whom do i borrow on", "best trader to borrow on", "one trader or spread the debt", "borrow on the strong one or the weak one"),
    ("#death", "How do I protect my best Trader?", "Do not block with it and do not send it into a stronger blocker: nobody can attack it at home. An [Umbrella] saves it once from whatever kills it. Owe little on it, for [Short Sale] and [Foreclose] kill the ones with Debt.", "protect my best trader", "keep my trader alive", "stop them from killing my trader", "how do i save my trader", "they always kill my best one", "keep my strong one alive"),
    ("#turn", "When should I play a big Trader?", "On a day with Rate 0 or 1 even before you have the Cash: borrow on the others for it. It cannot attack before your next turn, so do not wait until you need it. If they have an order face down, play a cheap Trader first, for [Piranhas] and [Undertow] take whoever comes next.", "when do i play my big trader", "when to play expensive traders", "how do i get a big trader out early", "expensive card too soon", "should i save cash for a big trader", "how do i afford the big ones"),
    ("Cash Cow", "Cash Cow or Golden Goose first?", "[Cash Cow]: 1 Cash more every turn from the next one on, and Debt does not stop it. [Golden Goose] draws only when you end a turn without any Debt, so it is for a deck that owes nothing, and one is enough.", "cash cow or golden goose", "golden goose or cash cow", "is cash cow better than goose", "which one first cow or goose"),
    ("#start", "They never borrow. How do I win?", "That is Old Money, and it gets stronger every turn, so hurry: attack from the first turns and borrow on the cheap days. One Debt anywhere on their side stops [Squirrel], [Golden Goose] and [Fat Cat]: [Toxic Loan] and [Jellyfish] put it there.", "how do i win against someone who never borrows", "they have no debt what now", "against a player without debt", "their traders keep growing", "they dont borrow", "enemy never takes debt"),
)
"""Which of two, and now or later: out of the guides of the decks and the matches counted for them (`src/table/guides/finance`)."""


WHEN = {
    "Merger": "When one of yours can attack and another cannot: the second goes into the first, and its Attack strikes in the same turn. Best on one that slips past. Until you have two such, put it back before the match.",
    "Bull Calf": "Early, and borrow on it before you borrow on others: each Debt gives it 1 Health as well, so Debt makes it safe where it makes others weak.",
    "Golden Parachute": "On the Trader that owes most, before it fights: when it dies you pay nothing for its Debt and draw two cards.",
    "Charging Bull": "Before others of yours that can borrow. When it attacks, each of yours beside it with Debt hits for 2 more, so borrow 1 on every one of them before the attack.",
    "Rate Hike": "When they owe much and you owe nothing: they pay 2 more for each Debt they still have at the end of their turn. It costs no Cash, but the Rate is higher for you too, tonight.",
    "Bear Cub": "In the first turn. It has 3 Health to block with, and 3 Attack as soon as one of theirs has Debt.",
    "Margin Call": "When several of theirs have as much Debt as Health. With [Grizzly] on your side first, each one that dies costs them 3 Capital more.",
    "Bear Market": "Early. Then they either attack with 2 less or go into Debt, and Debt is what your other cards punish.",
    "Compound Interest": "As early as you can: at the start of each turn of yours their strongest Trader without Debt gets 2 Debt, and they get no Cash for it.",
    "Black Swan": "In the turn in which most of theirs have Debt and none of yours. She is worth holding for that. Pay your own Debt back first.",
    "Trust Fund": "Early, before your Traders: as long as it lies there, everybody of yours without Debt has 1 more Attack and 1 more Health.",
    "Cash Cow": "In your second turn, when you have just the 3 Cash for it: from then on you have 1 Cash more every turn.",
    "Golden Goose": "Early, if you mean to have no Debt: it draws a card every turn. One is enough, for a hand holds nine cards.",
    "Fat Cat": "As soon as you have 4 Cash and no Debt: it brings 3 Capital every turn. One Debt anywhere on your side stops it, also one that they put there.",
    "Chapter Eleven": "On a Trader that has attacked and has much Debt: the Debt is gone and you draw a card. On [Night Owl] you draw two.",
    "Dead Cat Bounce": "When one of your strong Traders has died and the way is open: it can attack at once. Best in the turn in which that wins, or together with [Chapter Eleven], for then it stays.",
    "Estate Sale": "Before your Traders begin to die. It draws one card a turn at most, so let one die in each turn rather than two in the same.",
    "Zombie Company": "On a day with a low Rate: borrow all 6 on it at once, play other cards with the Cash, and attack with it from the next turn on. When it dies, they pay its Debt.",
    "After Hours": "After your attack, on whoever hits hardest or slips past: [Hummingbird] hits and pays again, and [Lone Wolf] has its 3 more a second time.",
    "Pump and Dump": "As the last blow, or on a Trader that would die anyway: it hits for all its Attack once more, past every blocker. Count your own Capital first, for its Debt falls due.",
    "Lone Wolf": "As soon as you have the 3 Cash. Then let it attack alone, for 7, and leave the others at home to block.",
    "Pilot Fish": "In your first turn, with other cheap Traders after it: it gives 1 Cash in every turn that begins with more Traders on your side than on theirs.",
    "Poison Pill": "When they are about to attack with several. With [Loan Shark] on your side they lose 3 Capital for each attacker at once. Keep blockers for the turn after, for then each hits for 3 more.",
    "Tripwire": "Against a deck that borrows much, best before a day with Rate 0. Old Money hardly borrows, and there it waits in vain.",
    "Riptide": "When they have one strong attacker, best one with much Debt: it goes back to their hand, and they pay for its Debt. Against many small ones it does little.",
    "Piranhas": "When they have the Cash for something good: the next Trader they play takes 5 damage. You cannot choose which, so a cheap one may set it off.",
    "Dark Pool": "Before your first face-down order: the first one you lay in each turn draws you a card. So lay one a turn, not three at once.",
    "Loan Shark": "Before they borrow much, or before your [Poison Pill] goes off: every Debt on one of theirs takes 1 Capital from them at once. Old Money borrows little, so there it is only a 3/3.",
    "Too Big to Fail": "In the turn in which you can go well past 8 Debt. Before that it does nothing. Leave room to spare, for when a Trader dies and you fall under 8 you pay for everything again.",
    "Night Owl": "In any early turn: it draws a card as it comes, and stays to block.",
    "Anglerfish": "Early: it brings the next face-down order out of your deck, and has 3 Health to block with.",
    "Phoenix": "When you want one that may fight without care: it attacks at once, and when it dies it is back in your hand. Do not leave Debt on it, for you pay for that each time.",
    "Lemmings": "With [Hyena] or [Vulture] there first, or [Magpie], who makes a card of each. Otherwise when you need three blockers for one turn.",
    "Cheetah": "When they have no blocker ready: it attacks at once and draws a card each time it takes Capital.",
    "Crocodile": "With three orders of yours face down it costs 2, with none 5. So lay the orders first.",
    "Jellyfish": "Early, and leave it at home to block: it has 5 Health, and whoever fights it gets 2 Debt and no Cash.",
    "Dividend": "With three Traders without Debt: that is three cards for 2 Cash. Pay back 1 on a Trader first if that makes it one more.",
    "Bloodhound": "On one of theirs with Debt: 1 damage, and 1 more for each Debt. After [Toxic Loan] it deals 4.",
    "Grizzly": "Before the cards that kill: each Trader of theirs that dies while it is there costs them 3 Capital.",
    "Squirrel": "In your first turn, for it grows in every turn that begins without Debt on your side. Late it is only a 1/2.",
    "Landlord": "In your second turn, for then no day is free for them any more. Best against decks that borrow much.",
    "Monopoly": "Before many of theirs attack: each attacker costs them 1 Capital, blocked or not. Against one large Trader it does little.",
    "Ticker": "As early as you can, and then save the cheap orders for one turn: every order after the first of a turn draws a card.",
    "Overdraft": "In the turn in which the Trader hits, before the attack: 3 more Attack and 3 Cash at once. Best on one that nobody can block, such as [Hummingbird].",
    "Downgrade": "On a Trader with much Attack or much Credit, before they borrow on it. Against Old Money it does little.",
    "Buyout": "On a day with Rate 0, when its new Debt costs nothing tonight. Take the one they have built up: its gear comes with it.",
    "Fox": "In a turn before one with several orders: each order gives it 2 more Attack for that turn, so play them before the attack.",
    "Hedgehog": "Early, and leave it at home to block: it has 4 Health, and whoever fights it takes 2 more damage.",
    "Dove": "Early, if you mean to borrow: each evening every Debt of yours costs 1 less, and on a day with Rate 1 nothing.",
    "Rocket Boots": "In the turn in which you play a Trader with much Attack: with them on it can attack at once, and you can borrow 3 more on it.",
    "Stag": "Early, in your second turn if you can: it draws a card the first time you borrow in each turn. So borrow 1 before you decide the rest.",
    "Unicorn": "On a day with Rate 0: you can borrow 8 on it at once, more than it costs, and play the rest of your hand with that.",
    "Weasel": "In the turn in which you kill one of theirs, before you do: the bet on that one costs them 4 Capital.",
    "Hawk": "When you have no Debt and they have much: the Rate is 1 higher for both, and only they pay.",
    "Cockroach": "In your first turn. It is good to block with, for when it dies a Baby Roach takes its place.",
    "Grasshopper": "In your first turn. Later play an order before you attack, for then nobody can block it.",
    "Hare": "In your first turn, because it can attack at once for 2. Late it is only a small blocker.",
    "Stock Split": "Before your attack, on one that can attack now and slips past or has much Debt: both hit with its full Attack.",
    "Undertow": "When they have the Cash for something large: the next Trader they play from their hand is yours. A cheap one sets it off as well.",
    "Pike": "With an order of yours face down, for then nobody can block it.",
}
"""When a card is best, out of the guides of the decks (`src/table/guides/finance`)."""


def _size(card: Card) -> Row:
    """Its numbers, for whoever asks how strong it is without having it before them."""
    name = card.name
    if card.kind != C.TRADER:
        return (name, f"What does {name} cost?", f"{card.cost} Cash.", f"how much does {name} cost", f"{name} cost", f"how much cash do i need for {name}")
    owing = f" With all the Debt it can carry it has {card.attack + card.credit} Attack." if card.credit else " It can carry no Debt."
    return (name, f"How strong is {name}?", f"It has {card.attack} Attack and {card.health} Health, and costs {card.cost} Cash.{owing}", f"how much damage does {name} do", f"{name} how much damage", f"how much health does {name} have", f"{name} attack and health", f"how big is {name}", f"what does {name} cost", f"how much does {name} cost", f"{name} cost", f"how much debt can {name} have", f"how much can i borrow on {name}")


def about() -> Iterator[Row]:
    for card in SERVED:
        yield _use(card)
        yield _size(card)
        if card.kind == C.TRADER:
            yield _beats(card)
        elif card.kind == C.HIDDEN:
            yield _past(card)
    gear = {name: said for name, said in WHEN.items() if CARDS[name].kind == C.GEAR}
    yield from (*when({name: said for name, said in WHEN.items() if name not in gear}), *when(gear, "who should wear {}", "who should carry {}", "put {} on which trader"), *RULES, *ADVICE)
