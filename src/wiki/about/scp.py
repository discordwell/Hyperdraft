"""What people ask about the cards of SCP while they play.

The first half is made for every card of the decks out of its data and what the core does with it; `RULES` and `ADVICE` are written."""
from __future__ import annotations

from collections.abc import Iterator

from src.cards.scp.site import CREWS, FRONT, SITES
from src.engine import scp_core as C
from src.engine.scp_core import ALARM, CREW, DOOR, GEAR, GUARDS, JOB, MONSTER, ORDER, POST, SHOT, THIEVES, TRAP, WALL, Card, Run, Site
from src.wiki.about import Row, listed, of

SERVED = [*dict.fromkeys(c for deck in (*SITES, *CREWS) for c in (deck.boss, *deck.cards)), FRONT]
KINDS = {WALL: "walls", SHOT: "shots", ALARM: "alarms"}
PAST = {WALL: ("borrowedlock", "sideways", "redline"), SHOT: ("borrowedlock", "sideways", "king", "redline"), ALARM: ("borrowedlock", "sideways", "redline")}
"""The cards that go past a closed door of each kind and pay no money for it."""
NEEDS = {
    "rotation": "You need two laid cards.", "rewrite": "They must have stolen a monster, and you need an empty cell.", "drill": "It cannot go above 5 heat.", "coldtrail": "The card must have some heat.",
    "sprint": "You need five cards in your deck.", "injury": "You need another card in your hand.", "god": "You need another card in your hand.", "shepherd": "You need something in your discard pile.",
    "embassy": "You must have the money for the one you choose.", "photograph": "It must be a card you have not seen yet.", "press": "It must be a card you have not seen yet.", "fire": "Every door but [The Front Desk].",
}
"""What an order or a job cannot do without, where its words do not say it."""


def money(n: int) -> str:
    return f"{n} money" if n else "nothing"


def priced(pays: list[tuple[int, str]], before: str, last: str) -> str:
    """"2 money with [Sato], and 4 with [Helix] or [Defector]": names by what they pay, the cheapest first."""
    by: dict[int, list[str]] = {}
    for n, name in sorted(pays):
        by.setdefault(n, []).append(f"[{name}]")
    return listed([f"{money(n) if not i else n} {before} {listed(names, last)}" for i, (n, names) in enumerate(by.items())], last="and")


def points(n: int) -> str:
    return f"{n} point" + "s" * (n != 1)


def corridor(door: Card, crew: tuple[str, ...]) -> tuple[Site, list[int]]:
    """A break-in that stands before this door, closed and alone, with these of the crew on the table and five cards in each hand."""
    s = Site.__new__(Site)
    s.cards = (door, *(C.BOOK[key] for key in crew), *[C.BOOK["bell"]] * 5, SITES[0].boss)
    n = len(crew)
    s.table, s.hand = [[], list(range(1, n + 1))], [[], list(range(n + 1, n + 6))]
    s.cells, s.shut, s.plus, s.once, s.money, s.turn = [C.Cell() for _ in range(C.CELLS + 1)], {0}, {}, set(), [20, 20], 4
    s.cells[1] = C.Cell(n + 5, 0, [0], 1)
    s.run, s.log, s.seat = Run(1, [0]), None, THIEVES
    s.run.met = 1
    return s, s.table[THIEVES]


def price(door: Card, crew: Card) -> int | None:
    """What this one of the crew pays to break this door with nothing else about; None when it breaks no door of the kind."""
    s, (who,) = corridor(door, (crew.key,))
    return s.toll(0, who, 1) if who in s.breakers(0) else None


def _use(card: Card) -> Row:
    """What it does and when: its words, and the rule of its kind that they do not say."""
    name, text = card.name, card.text
    also = [f"what does {name} do", f"how do i use {name}", f"how does {name} work", f"what is {name} for"]
    advised = card.key in WHEN or card.key in LAY
    also += [f"what does {name} cost", f"how much does {name} cost", f"{name} cost"] if card.kind in (POST, CREW, GEAR, JOB, ORDER) else []
    also += [] if advised else [f"when should i play {name}", f"when can i play {name}", f"is {name} good", f"when is {name} good"]
    if card.kind == C.BOSS:
        return (name, f"What does {name} do?", f"{text} Your leader is there from the start and stays to the end.", *also, f"{name} ability")
    if card.kind == MONSTER:
        return (name, f"What does {name} do?", f"It is worth {points(card.worth)} to whoever gets it. {text}", *also, f"how many points is {name} worth", f"i stole {name}", f"what happens when they steal {name}")
    if card.kind == DOOR:
        cost = "It costs no money to close, so you can always close it." if not card.cost else f"You pay {card.cost} money when they stand before it and you close it."
        stays = "Then it opens again when their turn ends." if card.key == "vault" else "Then it stays closed for the rest of the match, also when they broke it." if card.key != "lattice" else "Then it stays closed until they break it."
        does = {WALL: "Nobody walks on through it.", SHOT: f"Whoever walks on through it loses {'a card for each heat behind it, one at the least' if card.key == 'rook' else 'a card' if card.bite == 1 else f'{card.bite} cards'}.", ALARM: "Whoever walks on through it puts 1 heat on what lies behind it."}[card.door]
        if card is FRONT:
            return (name, f"What does {name} do?", f"It is a wall with strength {card.strength} before the office. It is closed from the start and cannot be wrecked. {does}", *also)
        return (name, f"What does {name} do, and what does it cost to close?", " ".join(filter(None, (does, "" if card.key in ("vault", "rook") else text, cost, stays))), *also, f"how much does {name} cost", f"why did {name} not close",
                f"does {name} stay closed")
    if card.kind == POST:
        pays = f"It costs {card.cost} money and one action. Then it stays for the rest of the match."
        return (name, f"What does {name} do, and how long does it stay?", f"{text} {pays}", *also, f"why cant i play {name}", f"how do i get rid of their {name}", f"can the thieves destroy {name}")
    if card.kind == TRAP:
        return (name, f"What does {name} do, and how do I use it?", f"{text.replace('A lie. It', 'It is a lie: it')} It works only when the thieves open it in a cell, so lay it there like a monster. You do not play it, and in your hand it does nothing.", *also, f"why cant i play {name}",
                f"when does {name} work", f"how do i play {name}")
    if card.kind == CREW:
        what = f"{listed(KINDS[k] for k in card.breaks)}, with power {card.power}" if card.breaks else "no door at all"
        pays = "Each time you pay in money what the door is stronger than that." if card.breaks else ""
        return (name, f"Which doors does {name} break?", " ".join(filter(None, (f"Breaks {what}.", text if text != "Breaks every kind of door." else "", pays, f"Costs {money(card.cost)} once and stays for the rest of the match." if card.key != "king" else ""))),
                *also, f"why cant {name} break this door", f"how strong is {name}", f"what power does {name} have")
    one = f"It costs {money(card.cost)} and one action." if card.cost else "It costs one action and no money."
    if card.kind == GEAR:
        return (name, f"What does {name} do, and how long does it stay?", f"{text} {one} " + ("It stays until you use it." if card.key == "borrowedlock" else "Then it stays for the rest of the match."), *also, f"why cant i play {name}", f"two {name}", f"how do i stop {name}")
    return (name, f"What does {name} do?" if advised else f"What does {name} do, and when can I play it?", " ".join(filter(None, (text, NEEDS.get(card.key), one))), *also, f"why cant i play {name}", f"how do i stop {name}")


def _lock(card: Card) -> Row:
    """How long a monster takes to be locked up."""
    name, n = card.name, card.need
    least = {"clockwork": " It needs 1 less for each of your turns it has lain there, but always 1.", "moon": " It needs 1 less for each other cell with heat in it, but always 1."}.get(card.key, "")
    spare = C.ACTIONS[GUARDS] - 1
    plan = f"Lay it and put {'the heat' if n > 1 else '1 heat'} on it in one turn, and lock it up in the next." if n <= spare else f"Lay it and put {spare} heat on it in one turn, then the rest in the next, and lock it up."
    return (name, f"When can I lock up {name}?", f"When it has {n} heat, and not before your next turn after you laid it.{least} {plan if not least else 'So lay it early and wait.' if card.key == 'clockwork' else 'So heat what lies in the other cells first.'}", f"how much heat does {name} need", f"why cant i lock up {name}",
            f"how do i lock up {name}", f"{name} has enough heat", f"when is {name} ready")


def _past(card: Card) -> Row:
    """What gets the thieves past a door."""
    name = card.name
    pays = [(p, c.name) for c in SERVED if c.kind == CREW and (p := price(card, c)) is not None]
    said = f"Breaking it costs {priced(pays, 'with', 'or')}" + (", when you hold five cards." if card.key == "labyrinth" else ", when it is the only closed door there." if card.key == "lastdoor" else ".")
    walk = {WALL: "Nobody can walk on through it.", SHOT: "Or walk on, and lose " + ("a card for each heat behind it, one at the least." if card.key == "rook" else f"{card.bite} cards." if card.bite > 1 else "a card."), ALARM: "Or walk on, and what lies behind it gets 1 heat more" + {
        "choir": ", and another for each other closed alarm on the site.", "siren": ", and so does every other laid card.", "theater": ". After it you cannot turn back."}.get(card.key, ".")}[card.door]
    free = f"{of((C.BOOK[k].name for k in PAST[card.door]))} gets you past without breaking it" + ("." if card is FRONT else ", and [The Burning Elevator] wrecks it.")
    return (name, f"How do I get past {name}?", " ".join(filter(None, (said, walk, free))), f"how do i break {name}", f"how do i beat {name}", f"what beats {name}", f"cant get past {name}", f"who breaks {name}", f"how strong is {name}", f"how do i stop {name}", f"what do i do against {name}",
            f"get rid of {name}", f"cant get through the {card.door} with the {card.strength}", f"the {card.door} with {card.strength}", *(w for who in (c.name for c in SERVED if c.kind == CREW) for w in (f"{who} and {name}", f"can {who} break {name}")))


def _pays(card: Card) -> Row:
    """What one of the crew pays at each door."""
    said = priced([(n, d.name) for d in SERVED if d.kind == DOOR and (n := price(d, card)) is not None], "at", "and")
    said = said[0].upper() + said[1:] + "."
    note = " That is at the first closed door of a break-in. At every one after it they pay 3 less." if card.key == "helix" else ""
    return (card.name, f"What does {card.name} pay at each door?", f"{said}{note} Some doors grow stronger, and then it is more.", f"{card.name} price of the doors", f"how much does {card.name} pay to break a door", f"what does it cost {card.name} to break")


RULES: tuple[Row, ...] = (
    # ---- cells, heat and locking up
    ("#site", "Do I pay for a door when I put it down?", "No, that takes one action and no money. You pay the number on it when the thieves stand before it and you want it closed. From then on it stays closed.", "do i have to pay for a door when i put it down", "what does a door cost", "when do i pay for a door",
     "setting a door costs", "door price", "do doors cost anything"),
    ("#site", "Which door do the thieves meet first?", "The one you set last. Each new door goes to the outside, before those that are there already.", "which door do they hit first the new one or the old one", "order of the doors", "where does a new door go", "outer door inner door", "in what order do doors come"),
    ("#site", "Can I put a door before an empty cell?", "Yes, up to three. They stay there when the card behind them is stolen or locked up, and guard the next one.", "door before an empty cell", "what happens to the doors when the monster is gone", "do doors stay", "move a door"),
    ("#site", "Does heat go away by itself?", "No. It stays until the card is opened, stolen, locked up or taken away. Only [The Cold Trail] takes it off.", "does the heat go down", "how do i take heat off", "does heat stay", "heat disappears"),
    ("#guards", "Can I lock up a monster that I swapped in this turn?", "Not with [The Night-Shift Archivist]: the card counts as laid now, so it waits for your next turn. The heat stays in the cell. With [Rotation Drill] each card keeps the time it has lain, so one from an earlier turn can be locked up at once.", "swapped a card in with the archivist cant lock it now",
     "archivist and lock up", "rotation drill lock up at once", "traded card cannot be locked", "does heat stay when i swap the card", "heat after swapping"),
    ("#guards", "Can I lay a card on a cell that is full?", "No. A cell holds one card. [The Night-Shift Archivist] changes it for another, and [Witness Relocation] takes it back into your hand.", "replace a card in a cell", "take a lie out of a cell", "all my cells are full", "get my card back out of a cell", "take a laid card back into my hand", "two cards in one cell", "can i put two cards behind each other", "second card in the same cell"),
    ("#guards", "They have two actions more or less. What happened?", "[Patient Zero of Yesterday] takes 2 actions from the side that did not get it, in its next turn. [The Midnight Directive] gives the guards 3 more. Nobody has fewer than one.", "why do i have only one match", "why do i have fewer actions", "why do they have so many actions", "only two lamps",
     "less actions this turn", "seven actions"),
    # ---- the break-in
    ("#thieves", "What happens when I break into the office?", "You must get past [The Front Desk], once a turn. Then you see one card of the guards' hand at random. A monster is yours at once with its points, but [The Basement Ocean] stays if you cannot pay 3 money, and [The Concrete Saint] first burns 2 of your cards. Anything else stays there and burns nothing, unless you walked through an alarm on the way: then one card for each heat.", "can i attack the office", "can i break into the office", "what do i get in the office", "steal from their hand",
     "break into the office", "is the office worth it"),
    ("#thieves", "Why did cards burn in the office?", "You walked through an alarm there. In the office its heat hangs on the break-in itself: if the card you see is no monster, one of your cards burns for each heat. If it is one, none burns.", "i walked through an alarm at the office and cards burned", "alarm at the office", "heat in the office", "does the office have heat", "is there heat in the office"),
    ("#thieves", "It opened right away. Why could I not turn back?", "You are asked before the last door only if you met a closed door on the way. With none closed, the break-in goes straight through and the card is opened. After [The Blindfold Theater] there is no turning back either.", "it opened right away and i couldnt turn back",
     "why was i not asked", "i wanted to turn back", "cant turn back", "it did not ask me"),
    ("#thieves", "Which doors can the guards close without money?", "[The Night Desk] and [The Low Alarm] cost nothing. With [Warden Vela Cross] the first door each turn costs 2 less, so for her most are free once a turn. Doors that are closed already stay closed anyway.", "guards have 0 money can they still shut a door on me", "no money can they close a door",
     "close a door for free", "they have no money"),
    ("#thieves", "I broke that door last turn. Why is it closed again?", "Breaking gets you past it this once. It stays closed, and you pay again the next time. Gone for good is only a door that is wrecked: by [Captain Ferro Kane], by [The Burning Elevator], or [The Silver Lattice] when it is broken.", "i broke that door last turn why is it closed again",
     "door is closed again", "do i have to break it again", "broken door closed", "how do i destroy a door"),
    ("#behind", "I stole the monster and still lost cards. Why?", "The monster does that. [The Concrete Saint] burns 2 of your cards before you can carry it out, and [The Helpful Knife] 2 after it. You have the points all the same.", "i stole the monster and still lost 2 cards why", "why did cards burn when i stole a monster", "stole it and lost cards"),
    ("#behind", "Is it safe to steal a monster with one card in my hand?", "Not if it is [The Concrete Saint]: its 2 cards burn first, and you lose before you have the points. With [The Helpful Knife] the points come first, so it is safe if they win you the match. Any lie with heat on it ends it for you.", "stealing with only 1 card in hand when i need 2 more points safe",
     "break in with one card", "i have one card left can i break in", "break in with an empty hand"),
    ("#behind", "I opened it, and it went back to their hand. Why?", "That was [The Mirror That Interviews You]. The first time it is found in a cell it goes back to the guards' hand. The next time it is yours, and in the office at once.", "opened it and it just went back to their hand", "the monster went back", "why did i not get the monster", "it disappeared when i opened it"),
    ("#behind", "I opened a monster, and it stayed there. Why?", "[The Basement Ocean] costs 3 money to carry out. With less than that it stays where it is, with its heat.", "the monster stayed in the cell", "why did i not steal it", "i found a monster but did not get it"),
    ("#end", "Why did the thieves lose with an empty hand?", "They had to burn a card and had none. An empty hand alone loses nothing, but the next card they must burn ends the match, whatever the points. Lies, shots, [The Amnestic Broadcast], [The Concrete Saint] and [The Helpful Knife] burn cards.", "why did i lose i only had 2 points",
     "burned out", "i had no cards left and lost", "lost with an empty hand"),
    # ---- two monsters, two effects
    ("The Concrete Saint", "Does The Crowded Safehouse help against The Concrete Saint?", "No. [The Crowded Safehouse], [The Hostile Benefactor] and [The Counterfeit Oracle] help only against lies. The 2 cards burn in any case, so come with three.", "crowded safehouse vs concrete saint", "safehouse and concrete saint", "how do i steal the concrete saint",
     "counterfeit oracle and concrete saint", "hostile benefactor and concrete saint", "the helpful knife and the crowded safehouse"),
    ("The Helpful Knife", "Who loses cards by The Helpful Knife?", "Always the thieves, 2 cards, whether they steal it or the guards lock it up. So locking it up can end the match when they have one card or none.", "helpful knife lock up", "helpful knife when i steal it", "lost cards when they locked something up"),
    ("The Borrowed Moon", "How can The Borrowed Moon be locked up with less than 5 heat?", "It needs 1 heat less for each other cell that has heat in it. With two other hot cells 3 is enough, with three only 2.", "borrowed moon says 5 but they locked it with 3", "borrowed moon and heat", "borrowed moon needs less"),
    ("The Clockwork Saint", "How much heat does The Clockwork Saint need?", "5 in the turn it is laid, and 1 less with each of your turns after that, down to 1. If it moves by [The Night-Shift Archivist], it starts again.", "clockwork saint and waiting", "clockwork saint needs less", "clockwork saint and archivist"),
    ("The Paperclip Colony", "What is a second Paperclip Colony worth?", "2 points, and the third 3: 1 more for each one its owner has already. Three locked up win the match. That counts for the thieves as well, so do not let them steal the first.", "paperclip colony points", "two colonies", "three colonies", "how do colonies score", "rewritten report on a colony how many points"),
    ("Red Room Static", "What does the 2 heat of Red Room Static do?", "Every card that still lies in a cell gets 2 heat, whoever got it. For the guards that can make other monsters ready to be locked up. For the thieves it makes the lies there burn 2 more.", "red room static when stolen", "red room static and lock up", "static heat on other cards"),
    ("Rain Inside the Elevator", "Do I lose my money when I steal Rain Inside the Elevator?", "Yes, all of it, at once. So spend it before you break in, on crew or on jobs. If the guards lock it up, nothing happens to your money.", "why is my money gone", "rain inside the elevator and money", "lost all my money"),
    ("The Basement Ocean", "How much money do I need for The Basement Ocean?", "3, and it must be left when you have passed the doors. The money from [The Getaway Tunnel] pays only for doors. If you cannot pay, it stays there.", "basement ocean and money", "basement ocean cannot carry", "basement ocean and getaway tunnel"),
    ("Unlicensed Heaven", "What can I take back with Unlicensed Heaven?", "Up to 2 cards of your own discard pile, whichever side you are: orders and jobs you played, burnt cards, opened lies. Not what the other side threw away.", "unlicensed heaven which cards", "unlicensed heaven when stolen"),
    ("Captain Nora Rem", "Does Captain Nora Rem's heat come when the thieves turn back?", "Yes. It comes when the break-in begins: 1 heat on every laid card but the one they go for. A break-in into the office heats them all.", "nora rem and the office", "nora rem turn back", "why did all cards get hotter", "where does the heat come from"),
    # ---- doors
    ("The Black Vault", "Can Sister Redline walk through The Black Vault?", "Yes, through any closed door, however strong, once a turn. Two of your cards burn at random, so you need two in your hand, and more for what lies behind it.", "sister redline can she walk through the black vault", "sister redline and walls", "sister redline and the front desk", "sister redline twice"),
    ("The Black Vault", "Why must I pay for The Black Vault again?", "It opens again when the thieves' turn ends. All other doors stay closed.", "black vault opened again", "black vault pay twice", "why is the black vault open", "black vault keeps opening", "the black vault is open again"),
    ("Last-Door Protocol", "Does a door they have broken still count for Last-Door Protocol?", "Yes. A broken door stays closed, so it counts: 2 stronger for each other closed door before the same place. A wrecked one is gone and counts no more.", "last-door protocol and broken doors", "last-door protocol how strong", "where do i put last-door protocol"),
    ("The Recursive Hallway", "Does The Recursive Hallway stay stronger?", "Yes, 1 for each time it was broken, for the rest of the match. Going past it with [The Borrowed Lock] or [Sister Redline] is no breaking, and it does not grow.", "recursive hallway how strong", "recursive hallway and borrowed lock", "recursive hallway grows"),
    ("The Bureaucratic Labyrinth", "How do I make The Bureaucratic Labyrinth weaker?", "Hold fewer cards when you stand before it: it has strength 1 and 1 more for each card in your hand. Play your cards first. For the guards it holds best while their hand is full.", "bureaucratic labyrinth how strong", "labyrinth and cards in hand", "labyrinth too strong"),
    ("The Silver Lattice", "What happens when The Silver Lattice is broken?", "It is wrecked and gone for good. If somebody goes past it without breaking it, it stays.", "silver lattice gone", "silver lattice broken", "silver lattice and borrowed lock"),
    ("The Reality Anchors", "Do The Reality Anchors stop The Volunteer King?", "No. He still takes a shot for the others, [The Borrowed Lock] still opens a door and [Sister Redline] still walks through one. The Anchors only stop you from walking on and taking what a shot or an alarm does.", "do reality anchors stop the volunteer king", "reality anchors and sister redline",
     "reality anchors and the borrowed lock", "reality anchors and shots", "how do i beat the reality anchors", "how do i get past the reality anchors"),
    ("The Blindfold Theater", "What does no turning back mean at The Blindfold Theater?", "If you walk on through it, you must go on and open what lies there. You can leave only at a door that nothing gets you past. If you break it, you can still turn back.", "blindfold theater turn back", "blindfold theater broken"),
    ("The Camera Choir", "How much heat does The Camera Choir add?", "1, and 1 more for each other closed alarm on the whole site, before any cell or the office.", "camera choir and low alarm", "camera choir how much heat", "camera choir and other alarms"),
    ("Commander Slate Rook", "How many cards does Commander Slate Rook burn?", "As many as there is heat behind him, one at the least. An alarm that you walked through before him counts already.", "slate rook how many cards", "slate rook and heat", "slate rook at the office"),
    ("The Doorbreaker Team", "Who is arrested by The Doorbreaker Team?", "One of your crew that the guards choose, when you walk on through it. Break it, and nobody is. Without crew only a card burns.", "doorbreaker team arrested", "why did my crew disappear", "where did my crew go", "my crew is gone", "one of my crew is gone", "my guy is gone", "they arrested my crew", "how do i lose crew"),
    ("The Front Desk", "How do I get rid of The Front Desk?", "You cannot: [Captain Ferro Kane] and [The Burning Elevator] do not wreck it either. [Chief Sato] breaks it for 1 money each time.", "front desk gone", "wreck the front desk", "captain ferro kane and the front desk", "burning elevator front desk"),
    # ---- the guards' posts and orders
    ("Warden Vela Cross", "Which door is cheaper with Warden Vela Cross?", "The first one you close in each turn of the thieves: 2 less, wherever it stands. The second costs its full price.", "vela cross second door", "vela cross which door", "how does vela cross close doors for free"),
    ("Director Ana Vale", "What does Director Ana Vale do when I look at a card?", "If it is no monster, the guards draw a card. If it is one, nothing. When you open a lie they gain 2 money.", "ana vale and ilya", "ana vale and the leaked photograph", "looking at a lie", "why did they draw a card when i looked"),
    ("The Rewritten Report", "When can I lock up the monster that The Rewritten Report brought back?", "In your next turn, if it has its heat by then: it comes with 2, and most need 1 more. It lies face up, and the thieves have lost its points. Until then they can steal it again.", "rewritten report lock up", "they took my monster back", "rewritten report points", "why did i lose points", "my stolen monster is gone"),
    ("The Rewritten Report", "Does a monster pay again when it is locked up after The Rewritten Report?", "Yes. Whatever it does for whoever gets it happens again, when it is stolen again too.", "rewritten report and oracle mold", "rewritten report and patient zero", "rewritten report twice"),
    ("The Amnestic Broadcast", "How many cards does The Amnestic Broadcast burn?", "1, and 1 more for each break-in of the thieves' last turn, 3 at the most. Turning back counts as a break-in too.", "amnestic broadcast how many", "how do i play around the amnestic broadcast", "amnestic broadcast three cards"),
    ("The Midnight Budget", "Do lies count for The Midnight Budget?", "Yes, every card that lies in a cell when your turn begins, monster or not.", "midnight budget how much money", "midnight budget and lies", "two midnight budgets"),
    ("The Intake Wing", "Can I lay a card with no action left?", "With [The Intake Wing], if it is the first card you lay this turn. A door is not a laid card and still takes its action.", "intake wing and doors", "intake wing no action left", "intake wing second card"),
    ("The Janitor Who Knows Too Much", "When does The Janitor Who Knows Too Much pay?", "Each time the thieves turn back, whatever the reason: a card and 2 money. [The Quiet Motorcade] pays them for the same thing, the first time each turn.", "janitor and quiet motorcade", "janitor when they turn back"),
    ("Witness Relocation", "What does Witness Relocation pay?", "2 money, and 2 more for each heat on the card. It goes back to your hand and leaves the cell cold and empty. With 5 heat on it that is 12.", "witness relocation how much money", "witness relocation and heat", "witness relocation lie"),
    ("Rotation Drill", "What moves with Rotation Drill?", "Only the two cards. The heat and the doors stay with their cells, so a cold monster can come to where the heat is. The thieves see that two cards changed, and no longer which one they had seen.", "rotation drill heat", "rotation drill doors", "what does rotation drill do with heat"),
    ("The Cover Story", "Is The Cover Story bad for me?", "It gives 6 money, and the thieves see your whole hand for that moment. They then know which monsters may come, and that the office is worth a break-in. So play it when you hold lies.", "cover story what do they see", "cover story and the office"),
    ("The Night-Shift Archivist", "Do the thieves see it when The Night-Shift Archivist trades a card?", "They see that the card was changed, and not for which. What they had seen in that cell counts for nothing any more.", "archivist what do they see", "archivist and ilya", "they swapped the card i looked at", "did they swap the card"),
    # ---- the guards' traps
    ("The Quiet Recital", "Does The Counterfeit Oracle stop The Quiet Recital?", "Only the burning. You get the heat as money, but your turn is over all the same. [The Blank Folder] still arrests one of your crew too, and [The Carbon-Copy Ghost] still goes back.", "counterfeit oracle on the quiet recital does my turn still end", "counterfeit oracle and traps",
     "counterfeit oracle and the blank folder", "counterfeit oracle and the answer box", "why is my turn over", "why did my turn end"),
    ("The Answer Box", "How many cards does The Answer Box burn?", "3 with no heat on it, and 1 more for each heat. With 2 heat it is 5, which is a whole hand.", "answer box how many cards", "answer box and heat", "why did a cold card burn three cards", "why did it burn so many cards"),
    ("The Blank Folder", "Who is arrested by The Blank Folder?", "One of the crew, and the guards choose. It is gone from the table, and its card goes to your discard pile.", "blank folder crew", "blank folder arrested"),
    ("The Carbon-Copy Ghost", "Can I lay The Carbon-Copy Ghost again?", "Yes, every time it was opened it comes back to your hand. The thieves have seen it, so they know that you hold it.", "carbon-copy ghost comes back", "carbon-copy ghost again"),
    # ---- the crew and their gear
    ("Rook Team Helix", "Does Rook Team Helix get the bonus when the first door was open?", "No. Only closed doors that you meet in this break-in count. The 3 more begin at the second closed one, whoever got you past the first.", "helix 2nd door bonus if the first one was open", "rook team helix second door", "rook team helix bonus", "helix and open doors"),
    ("The Volunteer King", "What can The Volunteer King do?", "Take one shot for the others: nobody burns, and he is gone. He goes past no wall and no alarm.", "volunteer king and walls", "volunteer king and alarms", "volunteer king gone", "volunteer king and the paper guillotine"),
    ("The Borrowed Lock", "Which doors does The Borrowed Lock open?", "One closed door of any kind, however strong, [The Black Vault] and [The Front Desk] too. It is then used up. The door stays where it is.", "borrowed lock and the black vault", "borrowed lock front desk", "is the borrowed lock gone", "borrowed lock walls"),
    ("The Broken Curfew", "Does The Broken Curfew open doors that are closed already?", "No. The guards cannot close any more doors during this break-in. One that is closed already, like [The Front Desk], you still have to break or pass.", "does broken curfew open the front desk", "broken curfew and closed doors", "broken curfew front desk", "when should i play the broken curfew"),
    ("The Door That Opens Sideways", "Which door should I skip with The Door That Opens Sideways?", "The one you have nobody for. You may choose a closed one or one that is still open. The guards cannot close it for this break-in, and all others are met as usual.", "door that opens sideways which door", "door that opens sideways closed door", "door that opens sideways front desk"),
    ("The Crowded Safehouse", "What does The Crowded Safehouse save me from?", "One card of each lie that you open, so a cold lie burns nothing, except [The Answer Box], which still burns 2. Not from shots, not from [The Concrete Saint] or [The Helpful Knife], and not from [The Amnestic Broadcast]. Two of them save two.", "two crowded safehouses", "crowded safehouse and shots", "crowded safehouse and the answer box",
     "crowded safehouse cards in hand", *(f"{w} {name}" for name in ("The Amnestic Broadcast", "The Helpful Knife", "The Paper Guillotine", "The Night Desk", "Commander Slate Rook", "The Doorbreaker Team") for w in ("does the crowded safehouse help against", "crowded safehouse and"))),
    ("The Hostile Benefactor", "Can I choose to burn cards instead of paying with The Hostile Benefactor?", "No. It takes your money by itself, 2 for each card, as far as the money goes. If you need the money afterwards, spend it before you open the card.", "hostile benefactor can i choose to burn instead of paying", "hostile benefactor took my money",
     "hostile benefactor and shots", "why is my money gone after a lie", "do i have to pay with the hostile benefactor"),
    ("The Red-String Office", "Do I draw with The Red-String Office before or after the cards burn?", "After. If the lie burns more cards than you hold, you have lost before you draw. A cold lie costs you one card and gives you two.", "red-string office when do i draw", "red-string office with an empty hand", "red-string office and lies"),
    ("The Debt Chapel", "Which cards does The Debt Chapel pay for?", "Every card of yours that burns: by a lie, a shot, a monster, [Sister Redline], [The Moral Injury] or [The Twelve-Minute God]. 1 money for each. A card you throw away at the end of your turn does not count.", "debt chapel and sister redline", "debt chapel and moral injury", "debt chapel when"),
    ("The Broken Auction", "Does The Broken Auction take an action?", "No. Once a turn you throw away a card of your hand and gain 3 money, for no action. Only the auction itself costs one, when you play it.", "broken auction action", "broken auction how often", "sell a card"),
    ("The Getaway Tunnel", "Can I keep the money of The Getaway Tunnel?", "No. Each break-in starts with 2 money that pays only for breaking doors, and what is left is gone. It comes again with the next break-in.", "getaway tunnel money", "getaway tunnel and crew", "getaway tunnel twice"),
    ("The Quiet Motorcade", "How do I earn with The Quiet Motorcade?", "Break in, let them pay for a door, and turn back before it: 3 money for you, once a turn. You can turn back only where a closed door stands.", "quiet motorcade turn back", "quiet motorcade how often", "quiet motorcade open cell"),
    # ---- jobs
    ("The Counterfeit Oracle", "What if there is a monster behind The Counterfeit Oracle?", "Then you steal it as in any break-in, and what it does to you happens. The doors before it must be passed as usual. A lie burns nothing, and its heat is yours as money.", "counterfeit oracle on a monster", "counterfeit oracle and doors", "counterfeit oracle hot cell", "when should i play the counterfeit oracle"),
    ("The Press Conference", "Can the guards refuse with The Press Conference?", "Only by paying you 4 money. With less than 4 they must show the card.", "press conference guards have no money", "press conference pay or show", "must they show it"),
    ("The Moral Injury", "What if I burn The Volunteer Bell with The Moral Injury?", "You gain the 4 money, and the burnt Bell draws you 2 cards. Burning [The Twelve-Minute God] with it brings that card back to your hand.", "moral injury and volunteer bell", "moral injury + volunteer bell", "moral injury and twelve-minute god", "which card should i burn with the moral injury", "what do i burn"),
    ("The Volunteer Bell", "Does The Volunteer Bell cost anything when it burns?", "No. When it burns you draw 2 cards at once, for no money and no action. Played it draws 3 for 1 money and an action. If you throw it away at the end of your turn, it draws nothing.", "volunteer bell burned", "volunteer bell throw away", "volunteer bell and sister redline"),
    ("The Twelve-Minute God", "What do Bells and Injuries do when The Twelve-Minute God burns them?", "What they do when they burn: each [The Volunteer Bell] draws 2 and each [The Moral Injury] gives 4 money, on top of the new hand.", "twelve-minute god and volunteer bell", "twelve-minute god and moral injury", "twelve-minute god hand"),
    ("The Anomalous Embassy", "What do I pay with The Anomalous Embassy?", "The price of the crew you choose, and nothing for the job itself. You see all of your crew that is still in the deck and that you can pay for.", "anomalous embassy cost", "anomalous embassy which crew", "anomalous embassy no money"),
    ("The Burning Elevator", "Can The Burning Elevator wreck an open door?", "Yes, open or closed, before any cell. You need not break in for it. Only [The Front Desk] cannot be wrecked.", "burning elevator open door", "burning elevator which door", "burning elevator and the black vault"),
    ("The Leaked Photograph", "What does The Leaked Photograph show?", "The card in one cell and every door before it, open ones too. You need not break in. If it is a lie, [Director Ana Vale] draws a card.", "leaked photograph doors", "leaked photograph and break in", "how do i look into a cell"),
    ("The Cold Trail", "What does The Cold Trail do for me?", "The heat goes off the card and is yours as money. A monster that was ready must be heated again, and an ordinary lie there burns only one card.", "cold trail monster", "cold trail lie", "how do i stop them from locking up", "how do i stop a lock up", "they will lock it up next turn"),
    # ---- the leaders of the thieves
    ("Sister Redline", "What does it cost to walk through a door with Sister Redline?", "Two cards of your hand, chosen by chance, once a turn. No money. You need two for it, and if the lie behind the door then burns more than you have left, you have lost.", "sister redline how many cards", "sister redline which cards burn", "sister redline and lies"),
    ("Captain Ferro Kane", "Which door does Captain Ferro Kane wreck?", "The first one you break in each turn, whoever breaks it. Going past a door is no breaking. [The Front Desk] is broken but stays, and it uses up the turn's first.", "ferro kane which door", "ferro kane and the borrowed lock", "ferro kane second door"),
    ("Serpent-Speaker Ilya", "Does Serpent-Speaker Ilya's look take an action?", "No, only 1 money, once a turn. You see the card, not the doors before it. A card that is changed or moved afterwards is unseen again.", "ilya look action", "ilya how often", "how do i look at a card", "ilya and doors"),
    ("Felicity Graves", "Does Felicity Graves pay for a monster from the office too?", "Yes, 3 money for each monster you steal, wherever it was.", "felicity graves office", "felicity graves money"),
    # ---- what a first evening asks of the rules
    ("#behind", "Can they see my hand?", "No, only how many cards you hold. The thieves see one card of the guards' hand each time they break into the office, and all of it when [The Cover Story] is played.", "do the guards see my hand", "do the thieves see my cards", "does the other side see my hand", "are my cards secret", "does the opponent know my hand", "is my hand hidden", "can the enemy look at my hand", "does the ai know what i have", "does the computer see what i draw", "is the computer cheating", "can the guards see which crew i have in my hand"),
    ("#thieves", "Can I break into two cells in one turn?", "Yes, into as many as you have actions: each break-in costs one. The first is over, with all it stole or burned, before the second begins.", "can i open two cells in one turn", "several break-ins in a turn", "can i break in again this turn", "how many cells can i open in a turn", "break in twice in the same turn", "break in more than once a turn", "can i break in twice in the same turn", "can i break in twice", "how often can i break in", "why only one break in per turn", "can the same crew member break in again", "how many attacks do i have", "one attack per turn"),
    ("#behind", "Do burned cards come back?", "They go to your discard pile. When your deck is empty, that pile is shuffled and is your deck again. [The Last Shepherd] takes two back before that.", "what happens to burned cards", "are my burned cards gone for good", "where do burned cards go", "get burned cards back"),
    ("#break-in", "What does arrested mean?", "One of your crew leaves the table and lies in your discard pile. [The Doorbreaker Team] does it when you walk on through it, and [The Blank Folder] when you open it. The guards choose who.", "why is one of my crew gone", "crew member gone what happened", "my crew disappeared", "they took my agent",
     "who arrested my guy", "where is my crew", "someone of my crew vanished", "why did one of my crew disappear", "where did my crew go", "my crew is gone"),
    ("#guards", "Why is there heat on a card I did not heat?", "It is warmed from outside: by an alarm that the thieves walk through, by [Captain Nora Rem] at each break-in, by [The Leaked Siren], or when somebody gets [Red Room Static]. With [The Aftercare Ward] a new card may come in warm.", "why did i get heat on a card i didnt touch",
     "where does the heat come from", "heat came by itself", "why is my card hotter", "why does this card have heat i never put any on it"),
    ("#break-in", "What does breaking a door cost?", "In money, what the door is stronger than the power of whoever breaks it, and nothing if the power is as high. You pay it each time you come, for the door stays closed.", "how much does it cost to break a door", "price for breaking a door", "why did breaking the door cost money", "how much money do i need for the door", "how much do i pay to get through a door", "what do i pay to open a door"),
    ("#end", "Do I keep my money for the next turn?", "Yes, all of it, through the whole match. Only actions you have not used are gone.", "do i lose the money at the end of my turn", "does money carry over", "can i save money", "is money lost at the end of the turn", "do i lose money i dont use", "is unused money lost", "keep money for later", "leftover money", "what happens to money i dont spend", "save up money for a big turn"),
    ("#guards", "Can I put a door before a cell later?", "Yes, in any turn of yours, for one action, also when a card or other doors are there already. The new one stands outside them. Three before each place are the most.", "can i put more doors in front of a cell later", "add a door later", "door after the card", "do i lay the door or the monster first"),
    ("#break-in", "Can I break in without a crew?", "Yes. An open door lets you through unless the guards pay to close it, and through a closed shot or alarm you may walk and take what it does. A closed wall stops you, and with [The Reality Anchors] every closed door does.", "break in with no crew", "do i need a crew to break in", "i have nobody on the table", "can i break in with nobody", "steal without any crew members", "can i steal without a crew"),
    ("#break-in", "Can one of my crew break several doors?", "Yes, as many as you can pay for, in one break-in and in the next. Nobody of the crew is used up or tired.", "use the same crew member twice", "does my crew get tired", "can i use sato twice", "same agent for two doors", "can one guy break two doors", "one person breaks two doors"),
    ("#break-in", "What happens to the doors when the cell is empty?", "They stay, and those that are closed stay closed. The next card laid there has them before it.", "do the doors stay after a monster is stolen", "doors of an empty cell", "are my doors gone when they steal it", "do i lose my doors"),
    ("#behind", "Can the guards get a stolen monster back?", "Only with [The Rewritten Report]: it takes one back with its points and puts it into an empty cell, face up. Otherwise what is stolen stays stolen.", "get a stolen monster back", "steal the monster back", "can i lose points again", "can points be taken away"),
    ("#guards", "Can I move a door to another cell?", "No. A door stays where you set it for the whole match, unless it is wrecked. With [Rotation Drill] you change the laid cards behind the doors.", "move a door", "take a door back", "door on the wrong cell", "swap two doors", "i put the door before the wrong cell", "can i move a door"),
    ("#end", "Do I win at once when I have enough points?", "Yes, in the middle of the turn, as soon as the last monster is locked up or stolen.", "do i win right away", "does the match end at once", "do i have to end the turn to win", "when do points count", "do i win immediately with 9 points"),
    ("#thieves", "Do I have to use all my actions?", "No, you may end the turn whenever you like. What is left is lost, so take 2 money or a card with it.", "can i end my turn early", "action left over what do i do with it", "what do i do with the last action", "can i pass", "end my turn without doing anything", "do i have to play all my cards", "skip my turn", "can i do nothing", "end turn early", "nothing to do this turn", "pass the turn", "can i keep cards for later", "should i empty my hand", "must i play everything", "is it ok to hold cards back", "do unplayed cards go away"),
    ("#thieves", "Can my leader be arrested or taken away?", "No. The leader is there from the start to the end and is no card of your crew.", "can i lose my leader", "is the boss safe", "can the leader break doors"),
    ("#guards", "Can I look at my own laid cards?", "Yes, whenever you like: you always see what you laid and set. Only the thieves see its back until they open it or walk up to it.", "do i see my own cards face down", "i forgot what i laid in that cell", "which of my cells has the monster", "look at my own cells", "see my own doors"),
    ("#behind", "Can I hold more than 6 cards?", "During your turn, yes. At its end you throw away down to 6, and you choose which.", "how do i get a bigger hand", "is there a hand limit", "how many cards can i hold", "why did i have to throw a card away", "hand size limit", "how many cards can i keep in my hand", "hand size", "maximum hand size", "hand limit", "too many cards in my hand", "my hand is full", "what if my hand is full", "do i have to throw cards away at the end of the turn", "is there a maximum number of cards in hand"),
    ("#break-in", "Can they close the doors when I am already inside?", "Each door only once in a break-in, at the moment you stand before it. Once you are past it, it cannot stop you any more.", "can a door close behind me", "when do the guards close a door", "do they choose before or after i come", "can the guards close a door after i went through"),
    ("#behind", "Can I do something in their turn?", "As the guards, one thing: when the thieves stand before an open door of yours, you may pay and close it. As the thieves, nothing. All else belongs to your own turn.", "can i play something in their turn", "react to their card", "answer their move", "what can the guards do in the thieves turn", "can i react to what they do", "can i do anything while they play", "respond to their card", "can i interrupt them", "what can i do when its not my turn", "do i just watch during their turn", "is there anything to do on the opponents turn", "can i play cards in their turn", "can the guards do something in my turn"),
    ("#thieves", "Can a new crew member break doors at once?", "Yes, in the very turn you play them, as often as you can pay for.", "can a new crew member break in at once", "does my crew have to wait a turn", "is my new agent ready", "how many crew members can i have", "is there a limit of crew members", "my side is full", "no more room on my side", "maximum crew members on the table", "no space for another crew member", "how many crew members fit on the board", "why cant i put down another crew member", "can i break in with it right away", "i just played it can it break in", "why cant my new crew member break in", "does a fresh crew member have to wait", "when can my new crew member break in", "can it break in the turn i play it", "crew member played this turn cannot break in"),
    ("#thieves", "Do I have to break in?", "No, but only stolen monsters bring points, and the guards need nothing but time. A turn without a break-in should bring you crew, money or cards.", "must i break in every turn", "can i wait as the thieves", "can i skip the break-in", "must i break in", "can i skip attacking", "is it ok not to break in", "can i just stay back and not break in", "what if i dont break in", "forced to break in"),
    ("#guards", "Can I swap cards at the start?", "No. You begin with the five you are dealt.", "which cards should i keep at the start", "bad starting hand", "new hand at the start", "mulligan", "put cards back at the start", "can i change my first hand", "my first hand is bad", "redraw at the start", "throw back cards at the beginning", "get new cards at the start", "trade in my opening hand", "good starting hand", "what to keep in the opening hand", "what do i mulligan", "which cards do i want first", "what is a good first hand", "which cards to throw back"),
    ("#guards", "How many copies of a card are in a deck?", "Four at the most, in a deck of 30. The deck pages here show how many of each.", "how many cards are in a deck", "deck size", "do i have that card twice", "is there another one in my deck", "how many of the same card", "is there a second one of this card in my deck", "do i have another one of these", "duplicates in the deck", "how often is a card in the deck"),
    ("#behind", "Where do used cards go?", "To your pile of thrown-away cards, burned and arrested ones too. It becomes your deck again when that is empty.", "where do my used cards go", "can i look at the discard pile", "what is the discard pile", "thrown away cards", "where did my card go after i played it", "what happens to a card i played", "where are my dead crew members", "card went away after i used it", "what is in the graveyard", "can i see which cards were played", "where is the discard pile", "show me the graveyard", "see what was played already", "look at used cards", "what cards did they use", "can i see their graveyard", "open the discard pile"),
    ("#guards", "Can I heat a door?", "No, only a laid card. [Commander Slate Rook] alone gains by it: he burns a card for each heat behind him.", "can i put heat on a door", "does heat make a door stronger", "heat on a door", "make my door stronger"),
    ("#guards", "Are my doors open until the thieves come?", "Yes, that is how it should be. A door stands open and costs you nothing until they stand before it and you pay to close it. From then on it stays closed.", "my doors are all open is that normal", "why is my door open", "do i have to close my doors", "how do i close a door before they come", "my doors do not close by themselves", "can i close a door in my own turn"),
    ("#thieves", "Why do the guards not close their doors?", "They need not: they are asked at each door and may leave it open, to save money or because you walk towards a lie. What an open door is you do not see.", "the guards never close their doors are they broke", "why did they leave the door open", "they did not close the door is it a trap", "open door trap", "why was that so easy"),
    ("#thieves", "Does a shot burn my cards before I open the cell?", "Yes, as you walk on through it. A lie behind it then takes its own from the cards you have left, so count both together.", "does the paper guillotine burn before or after i open the cell", "shot and lie together", "do i lose cards at the door or in the cell", "do door and lie both burn cards"),
    ("#thieves", "Can the thieves break in in their first turn?", "Yes, into any cell where the guards have laid a card, and into the office.", "can the thieves break in on the first turn", "can i break in right away", "is it too early to break in in the first turn", "break in turn 1"),
    ("#game", "Can I see how much money they have?", "Yes. Money, points and the number of cards in the hand lie open on both sides. What is in the hand and in the cells does not.", "can i see their money", "how much money do they have", "where do i see their money", "how many cards do they have in hand", "what can i see of the other side"),
    ("#guards", "Can I lock up two monsters in one turn?", "Yes, if both have their heat and were laid before this turn. Each takes one action.", "lock up two monsters at once", "how many can i lock up in a turn", "lock up both"),
    ("#guards", "Do monsters in my hand count?", "No. A monster counts once you have locked it up. In your hand it can still be stolen, out of the office.", "do i get points for monsters in my hand", "points for cards in hand", "does a monster in my hand give points", "do laid monsters count"),
    ("#game", "How many monsters do I need to win?", "Most are worth 2 points, the others 1, 3 or 4. So about three for the guards, who need 6, and four or five for the thieves, who need 9.", "how many monsters does it take to win", "how many monsters for the guards", "how many do i have to steal", "how many do i have to lock up"),
    ("The Hostile Benefactor", "Do The Hostile Benefactor and The Crowded Safehouse work together?", "Yes. The lie first burns 1 card less, and then your money pays for the others, 2 for each, as far as it goes.", "hostile benefactor and crowded safehouse together", "benefactor and safehouse", "safehouse and money"),
    ("Captain Ferro Kane", "What if Captain Ferro Kane breaks The Recursive Hallway?", "If it is the first door he breaks in that turn, it is wrecked. It is gone for good and grows no more.", "ferro kane vs recursive hallway", "kane and the hallway", "wreck the recursive hallway"),
    ("The Auditor", "Does The Auditor pay when they turn back?", "Yes. It pays as soon as they break in, however that ends, and for the office too.", "auditor and turning back", "when does the auditor pay", "auditor and the office"),
    ("The Last Shepherd", "Can The Last Shepherd take itself back?", "No. It takes only what lay in your discard pile before.", "last shepherd takes itself back", "last shepherd twice", "two last shepherds"),
    ("The Anomalous Embassy", "What if there is no crew left in my deck for The Anomalous Embassy?", "Then you cannot play it. Keep it for something else, such as [The Broken Auction] or [The Moral Injury].", "embassy but no crew left in my deck", "why cant i play the embassy", "embassy does nothing"),
    ("#break-in", "What is the difference between a wall, a shot and an alarm?", "Through a closed wall nobody walks: you break it or turn back. Through a shot you may walk on, and it burns cards of yours. Through an alarm too, and it puts heat on the card behind it. Only [The Reality Anchors] make all three hold like walls.", "difference between a wall and a shot",
     "what kinds of doors are there", "which door is dangerous", "what does this door do to me", "what happens when i walk through a door", "what does an alarm do", "what does a shot do", "what does a wall do"),
    ("#break-in", "When can I turn back?", "Before each closed door you stand at. And once more before the card is opened, if you have met a closed door on the way. After [The Blindfold Theater] you cannot. It costs you the action and nothing else.", "can i walk out before i open the cell", "can i leave before i open the card", "can i stop a break in", "can i run away",
     "how do i turn back", "can i change my mind in a break in"),
    ("#break-in", "Does a closed door work every time?", "Yes, at every break-in until it is wrecked, and the guards pay nothing more for it. Only [The Black Vault] opens again when the turn ends. A shot burns and an alarm heats each time somebody walks on through it.", "does the fire alarm go off twice", "does a door work twice", "how often does a door work", "is a door used up",
     "does the alarm ring again", "do they pay again for the same door"),
    ("#guards", "Do I get my money back when a door is wrecked?", "No. The door and what you paid to close it are gone. Nothing in these decks pays for it, so do not close a door they can wreck for a card that is worth little.", "money back when the door is wrecked", "they wrecked my door", "what do i get for a wrecked door", "my door is gone"),
    ("#site", "How do I see how hot a card is?", "The flame on the cell says it, for both sides. For the thieves it is a danger: a lie there burns one card, and one more for each heat. The guards also see how much their monster needs, 5 heat at most.", "how do i know which cell is hot", "can the thieves see how hot it is", "where do i see the heat", "is this cell hot", "the monster has a red number what for", "what does the red number on the monster mean", "how much heat does it have", "what does the flame number under a room mean", "number with a flame under a cell", "the flame under the cell", "what does the number at the flame mean for me"),
    ("#site", "How much heat does a monster need?", "Most that are worth 2 points need 3, those worth 1 point 1 or 2, and those worth 3 or 4 points 4 or 5. The number after the flame on the card says it.", "how much heat for a monster", "when is a monster ready", "how many turns until i can lock it up", "which monster is locked up quickest",
     "how long does it take to lock up a monster"),
    ("#site", "How many cells are there?", "Four, and the office beside them. A cell holds one card, with up to three doors before it.", "can i have more than 4 cells", "how many cards can i lay", "how many doors can i put before a cell", "how many places are there", "can i build another cell"),
    ("#game", "Is a monster worth the same to both sides?", "Yes, its points go to whoever ends up with it, stolen or locked up. Only [The Paperclip Colony] is worth more to whoever has some already.", "how much is a stolen monster worth", "how many points do i get for a monster", "what do i get for stealing", "do i lose the points again",
     "what happens when they steal my monster"),
    ("#thieves", "Is there a limit for crew, gear and posts?", "No. They lie beside each other and take no place from anything. You only need the money and an action for each.", "do gear cards take a place", "how many crew can i have", "how many posts can i have", "do posts take up a cell", "is there room for more crew"),
    ("#thieves", "How do I stop the guards from locking up a monster?", "Steal it before their turn, or take its heat away with [The Cold Trail]. In their own turn nothing stops them.", "is there something that stops locking up", "can i stop them from locking it up", "how do i keep them from getting points", "they lock up a monster every turn"),
    ("#end", "Can I see what was burned?", "Yes. Burned cards lie in the thieves' pile of thrown-away cards, and both sides can look through it.", "which cards did i lose", "where do i see the burned cards", "what did they burn", "what cards are gone"),
    ("#break-in", "How do I steal a monster?", "Drag a match onto its cell, get past the doors and open the card. If it is a monster, its points are yours at once. The office works the same way with a card of the guards' hand.", "how do i take a monster", "how do i get points as the thieves", "what do i do with a match",
     "how do thieves score"),
)

BREAKERS = {kind: [c.name for c in SERVED if c.kind == CREW and kind in c.breaks] for kind in (WALL, SHOT, ALARM)}
HURT = ("The Concrete Saint", "The Helpful Knife", "The Basement Ocean", "Rain Inside the Elevator", "Red Room Static", "Patient Zero of Yesterday")
"""The monsters that cost the thieves something when they carry them out."""

RULES += (
    ("#break-in", "Who breaks walls, who shots and who alarms?", f"Walls: {of(BREAKERS[WALL], last='and')}. Shots: {of(BREAKERS[SHOT], last='and')}. Alarms: {of(BREAKERS[ALARM], last='and')}. They pay what the door is stronger than they are.", "who breaks walls", "who can break a shot", "who breaks alarms",
     "nobody in my crew breaks walls", "which crew do i need", "i have no breaker", "best crew", "how do i break a wall", "who can break this door", "which crew do i need for this door"),
    ("#break-in", "What gets past a door that nobody can break?", f"{of((C.BOOK[k].name for k in ('borrowedlock', 'sideways', 'fire')))}, and [Sister Redline] for two cards. [The Volunteer King] takes a shot. Without them turn back from a wall. A shot or an alarm you can walk on through.", "how do i get past a strong door",
     "door too strong what now", "nobody can break this door", "how do i get past a wall without a crew", "stuck at a door", "how do the thieves get past a wall without breaking it", "get past a wall without crew"),
    ("#break-in", "Do cards burn when I walk on through an alarm?", "Not at once. It puts 1 heat on the card behind it, [The Camera Choir] more, and if that is a lie, each heat burns one card more. If it is a monster, the heat costs you nothing.", "what does an alarm do", "walked through an alarm", "is an alarm bad", "alarm and heat"),
    ("#behind", "Which monsters cost me something when I steal them?", "[The Concrete Saint] and [The Helpful Knife] burn 2 cards, [The Basement Ocean] costs 3 money and [Rain Inside the Elevator] all you have. [Red Room Static] puts 2 heat on what still lies there. [Patient Zero of Yesterday] takes 2 of the guards' actions, not yours.",
     "which monsters hurt the thieves", "dangerous monsters", "bad monsters to steal", "what can go wrong when i steal a monster"),
    ("#behind", "Which cards burn more than one of mine?", "Every lie with heat, [The Answer Box] with 2 more, [The Paper Guillotine] with 3, [Commander Slate Rook] with one for each heat, [The Amnestic Broadcast] with up to 3, and the monsters [The Concrete Saint] and [The Helpful Knife] with 2.", "what burns my cards", "what makes me lose cards",
     "how can the guards burn my cards", "which card burns the most", "biggest burn", "what burns the most cards"),
    ("#thieves", "Which cards bring the thieves money?", "[The Moral Injury] 4, [The Broken Auction] 3 for a card each turn, [The Quiet Motorcade] 3 for turning back, [The Cold Trail] and [The Counterfeit Oracle] what heat they find, [The Debt Chapel] 1 for each burnt card. [Felicity Graves] brings 3 for each stolen monster, and [The Press Conference] 4 if the guards will not show their card. Else an action gives 2.", "cards that give the thieves money",
     "how do the thieves earn money", "no money as the thieves", "i am out of money as the thieves"),
    ("#guards", "Which cards bring the guards money?", "[The Cover Story] 6, [Witness Relocation] 2 and 2 more for each heat, [The Midnight Budget] 1 a turn for each laid card, [The Auditor] 1 for each break-in, [The Singing Vending Machine] 5 when you lock it up. [Director Ana Vale] brings 2 when the thieves open a lie, [Chairwoman Inez Salt] 2 when they steal a monster, and [The Janitor Who Knows Too Much] 2 when they turn back. Else an action gives 2.", "cards that give the guards money", "how do the guards earn money",
     "no money as the guards", "i am out of money as the guards", "i cant pay for my doors"),
    ("#thieves", "How can I see what is in a cell before I break in?", "[The Leaked Photograph] shows a cell and its doors, [The Press Conference] shows it or pays you, [Serpent-Speaker Ilya] looks once a turn, and [Agent Lucid Marr] sees into the cell with each door she breaks. Otherwise you see only the heat and how long it has lain there.",
     "look at a card before breaking in", "can i peek into a cell", "which cards let me look", "how do i see what is behind the curtain", "look at a card without opening it"),
    ("#site", "Which doors grow stronger?", "[Last-Door Protocol] by 2 for each other closed door there, [The Bureaucratic Labyrinth] by 1 for each card in the thieves' hand, and [The Recursive Hallway] by 1 each time it was broken. All others stay as they are.", "why is the door stronger now", "the door got stronger", "why does the door cost more now",
     "why is the number on the door higher", "strongest door", "which wall is the strongest"),
    ("#guards", "Can I lay two monsters in one turn?", "Yes, as many cards as you have actions and empty cells. Each takes one action, monster or lie.", "can i lay two cards in a turn", "how many monsters can i lay", "how many cards can i lay in a turn", "more than one monster"),
    ("#site", "Which monster is worth the most?", "[The Borrowed Moon] with 4 points, then [The Basement Ocean] and [The Clockwork Saint] with 3. The others are worth 2 or 1. The third [The Paperclip Colony] of one owner is worth 3 too.", "best monster", "biggest monster", "how many points are the monsters worth", "which monster should i steal first",
     "which monster gives the most points", "the best card for the guards"),
    ("#behind", "Does a lie give anybody points?", "No. It burns the thieves' cards and is thrown away. Only monsters score, for whoever ends up with them.", "do lies count as points", "points for a lie", "do i get points for burning cards"),
    ("#game", "What if both sides have enough points?", "It cannot happen. The match ends the moment one side has its points, the guards 6 or the thieves 9.", "what if both reach points at the same time", "is there a draw", "can it end in a tie", "who wins if both have enough points", "can it be a draw", "tie", "what if we both lose at the same time", "can we tie", "is there a tie", "what if both of us are at zero", "both dead at the same time who wins", "nobody won what happened"),
    ("#behind", "Can a post or gear be taken off the table?", "No, no card in these decks does that. Posts and gear stay for the whole match, and so do the leaders. [The Borrowed Lock] goes when it is used. Crew can be arrested, by [The Doorbreaker Team] and [The Blank Folder].", "can i remove their post", "how do i get rid of a post", "destroy their gear", "how do i remove their gear",
     "can i destroy a card on the table", "get rid of their safehouse"),
    ("#thieves", "Does a second one of the same crew help?", "Hardly. One of the crew breaks a door, and their powers are not added. It is a spare in case the first is arrested, or 3 money with [The Broken Auction]. Two of the same gear do add up.", "what do i do with a second sato", "two of the same crew", "i have chief sato twice", "do powers add up", "can two of the crew break a door together",
     "is a second one useful"),
    ("#guards", "How do I put heat on a card faster?", "[The Breach Drill] puts 3 on at once. [The Aftercare Ward] warms every card you lay by 1 for each stolen monster, [Captain Nora Rem] all others at each break-in, and alarms that they walk through add 1. Else it is 1 for an action.", "heat a monster faster", "cards that give heat", "more heat",
     "lock up a monster faster", "lock it up in one turn"),
)

FIRST = {  # what a deck wants early: the guides in src/table/guides/scp
    "corridor": (("vault", "lastdoor", "zero"), "One cell behind three doors: put two doors down, lay a monster behind them, and close one door each time they come. [Warden Vela Cross] makes the first cheaper. Two monsters of 3 points are the match."),
    "blackfiles": (("siren", "hallway", "vault"), "Half of what you lay is a lie. Heat lies and monsters alike, in three or four cells, and trade a hot lie for a monster with [The Night-Shift Archivist]. Half of the wins come when the crew has no cards left."),
    "nightshift": (("mold", "hallway", "desk"), "Small monsters in two or three cells. Each break-in warms all the others, so lock one up nearly every turn. Three of [The Paperclip Colony] in a row win the match."),
    "secondchance": (("mold", "heaven", "guillotine"), "Lose a monster early if you must: it pays 2 money and a card. Take it back with [The Rewritten Report] and lock it up the turn after. Keep one Report for when they have 6 points or more."),
    "graves": (("redstring", "sprint", "embassy", "sato"), "One breaker for each kind of door: [Chief Sato], [Marshal Rane Cross] and [Agent No-Name]. Then break into several cells in one turn. Each theft pays 3 money for the next door."),
    "redrite": (("borrowedlock", "bell", "chapel"), "Break in from the first turn on and pay with cards: burn 2 a turn to walk through a door. Hold cards that like to burn, [The Volunteer Bell], [The Moral Injury] and [The Twelve-Minute God], and never let your hand reach zero."),
    "wreckers": (("briefcase", "motorcade", "embassy"), "Make them close doors and break them: the first one each turn is gone for good. By the middle of the match the cells stand open and their money is spent."),
    "serpent": (("coldtrail", "borrowedlock", "photograph"), "Look at a card for 1 money each turn, and go in where a monster lies. You know what you open, so keep your money for the doors. A card that was changed counts as unseen."),
}


def _deck(key: str) -> Iterator[Row]:
    first, plan = FIRST[key]
    deck = next(d for d in (*SITES, *CREWS) if d.key == key)
    short = deck.name.removeprefix("The ")
    side = "guards" if deck in SITES else "thieves"
    yield ("#game", f"How do I win with {deck.name}?", plan, f"how do i play {short}", f"{short} plan", f"how does {short} win", f"tips for {short}", f"i always lose with {short}", f"is {short} good", f"how do i play {deck.boss.name}", f"how do i win as the {side} with {short}")
    yield ("#game", f"What do I play first with {deck.name}?", f"{of((C.BOOK[k].name for k in first), last='and')} are the best cards to have early.", f"{short} first turn", f"{short} best cards", f"{short} opening", f"what should i do first with {short}", f"which cards are good in {short}",
           *(f"is {C.BOOK[k].name} good early" for k in first))


# When a card is worth its action and where a lie belongs: the lines and traps of the guides in src/table/guides/scp.
WHEN = {
    "borrowedlock": "Early, so that it lies ready on the table. Then keep it for a closed door before a big monster, or for [The Black Vault], and do not spend it on a door that your crew breaks for 1 or 2 money.",
    "blackout": "Keep it for a hot cell with doors that are still open: the guards cannot close them this time. Early in the match, with few doors about, it is worth little.",
    "sideways": "When one door before a hot cell is of a kind that nobody in your crew breaks. If you can break them all, keep it.",
    "oracle": "On the hottest cell that you have not looked into. A lie there costs you nothing and pays its heat, and a monster is yours.",
    "coldtrail": "On a hot monster just before they can lock it up: it stops them for a turn. On a hot lie you know of, it is simply money.",
    "embassy": "When they show a kind of door that nobody in your crew breaks yet. Have the money for the one you want.",
    "photograph": "On a card that got heat or was laid in their last turn, and best with a few doors before it. In the first turns it has little to show.",
    "press": "On a card you have not seen, at best a hot one. You see it, or you have 4 money for the doors.",
    "benefactor": "When you have more money than cards. It pays for lies only, so keep 2 money for each card you do not want to lose.",
    "chapel": "Before the first of your cards burns. It pays for each one.",
    "redstring": "As your first card if you can. Every lie you open after that gives you two cards.",
    "safehouse": "Early, above all against [The Blank Folder] and [The Answer Box] in The Black Files: they lie a lot. Against The Long Corridor it does little.",
    "god": "When your hand is bad, and best with [The Volunteer Bell] or [The Moral Injury] in it: burnt, they still pay.",
    "shepherd": "After two good cards have burnt or were played, [The Counterfeit Oracle] or [The Volunteer Bell] for example. You choose which come back.",
    "fire": "On a door before a hot cell that nobody in your crew breaks, open or closed. It is gone for good.",
    "king": "Keep him for [The Paper Guillotine] or for a hot [Commander Slate Rook]. A shot that burns one card you can take yourself.",
    "helix": "Against cells with two closed doors: let somebody else break the outer one, and Helix the inner one, 3 stronger.",
    "injury": "When you need money for a door or a card. Burn what you need least, or [The Volunteer Bell], which then draws 2 cards.",
    "vault": "For the turn in which you must hold a monster: it is the strongest wall, but you pay for it again each turn.",
    "lastdoor": "Set it first, so that it stands inside. It is 2 stronger for each other closed door there.",
    "anchor": "When two of your shots or alarms are closed already. With walls alone it does nothing.",
    "rook": "Before the cell with the most heat: he burns a card for each.",
    "guillotine": "Before the cell with your best monster, if you can keep 3 money for it.",
    "broadcast": "After a turn in which they broke in twice or more: then it burns 3. If their hand is small it can end the match.",
    "directive": "When two monsters lie there and still need heat: with 7 actions you heat both and lock them up.",
    "rewrite": "Best when they have 6 points or more, or when you can lock the monster up in your next turn. Keep an empty cell for it.",
    "ward": "Once they have stolen something. Before that it does nothing.",
    "relocation": "On a hot lie that has lain there for two turns and fools nobody any more. You get the card and 2 money for each heat.",
    "archivist": "Heat a lie, and when they leave it alone trade it for a monster: the heat stays, and in your next turn you lock it up.",
    "rotation": "When a hot lie and a cold monster lie there: after it the monster lies in the heat and can be locked up at once.",
    "drill": "On a monster that was laid last turn: 3 heat and the lock take two actions together.",
    "intake": "In your first turns: it saves you an action every turn from then on.",
    "zero": "Early, before the cell with your monster: it is strong for its 2 money, and once it is closed it stays closed.",
    "lattice": "Before a cell that must hold for one turn: 6 strong for 1 money. When it is broken it is gone, so do not lean on it twice.",
    "hallway": "Early, and where they come often: each time they break it, it is 1 stronger the next time.",
    "team": "When they have a breaker on the table that they need: if they walk on through it, one of the crew is arrested.",
    "choir": "When other alarms of yours are closed already: it gives 1 more heat for each. Alone it is still a strong door for 1 money.",
    "theater": "Before a hot lie: once they are past it they cannot turn back, and must open the card.",
    "budget": "Early, if you mean to have three or four cells full: it pays 1 money for each laid card in every turn. For one cell it is too slow.",
    "coverstory": "When you need money for a door or a lock-up in the same turn. Better not with monsters in your hand, for then they know what to look for in the office.",
    "lowalarm": "At any time: it costs nothing to close, so it still guards a cell when your money is gone.",
    "desk": "At any time: it costs nothing to close, so it still guards a cell when your money is gone.",
    "siren": "When several cards of yours lie there: if they walk on through it, each of the others gets 1 heat as well.",
    "theatre": "Early, in a deck that lies much: each lie they open draws you 2 cards.",
    "labyrinth": "While they hold many cards, for it is 1 stronger for each. Once their hand is small it is hardly a door any more.",
    "janitor": "When your doors make them turn back again and again. It is a poor first card, for early on there is little to turn back from.",
    "auditor": "In your first turns: it pays 1 money for every break-in, and there is one nearly every turn.",
    "deepwell": "When one card is missing, a door or the monster that ends the match: you see six and take one.",
    "sato": "When they close a wall that nobody in your crew breaks. If you can choose, wait until you have the money to go on in the same turn.",
    "cross": "When they close a door that shoots and nobody in your crew breaks it. If you can choose, wait until you have the money to go on in the same turn.",
    "noname": "When they close an alarm that you do not want to walk through. It is the cheapest of the crew, so have it early.",
    "defector": "When doors of a kind bar the way that nobody in your crew breaks: he breaks every kind, but he costs 3.",
    "van": "Early, if you mean to break in more than once a turn: each time you have 2 money more for the doors.",
    "briefcase": "Early: every turn a card you do not need is 3 money, a second [Chief Sato] for example. Do not sell so many that a lie finds your hand empty.",
    "sprint": "In your first turns, to find somebody who breaks doors: you see five cards and take two, for one action and no money.",
    "bell": "When your hand is small: three cards for 1 money. As the Red Rite you may keep it, for when it burns it still draws 2.",
    "motorcade": "Early. Then go for a cell, let them pay for a door and turn back: that is 3 money for you, once a turn.",
    "lucid": "When you do not know what lies in the cells: every door she breaks shows her the card, before you decide to go on.",
}
LAY = {
    "answerbox": "Where they are sure to open it, even cold: it burns 3 cards. With 2 heat it takes a whole hand.",
    "folder": "When their best breaker is on the table: you choose who is arrested.",
    "curfew": "In the cell they will open first, so that their other actions are lost.",
    "ghost": "In any cell, again and again: it comes back each time and costs you only the action.",
    "mirror": "Where they are sure to look: the first time it only goes back to your hand.",
    "clockwork": "Early, behind your best door or in a cell nobody cares for, and leave it alone: each turn takes 1 heat off its need.",
    "colony": "Keep the first until you have a second. Then lock them up one after the other: 1, 2 and 3 points win the match.",
    "ocean": "Behind two doors that you can pay to close. An empty purse of theirs does not guard it, they can take 4 money and still come.",
    "mold": "As early as you can: 1 heat is enough, and locked up it draws 3 cards.",
    "moon": "When two or three other cells are warm. Alone it needs 5 heat.",
    "patient": "Behind doors: if they steal it, you lose half of your next turn.",
    "saint": "Where they will come anyway: they lose 2 cards before they can carry it out, and with fewer than two in the hand they have lost. If they have many, put a door before it, for it is 2 points for them.",
    "rain": "When they have saved much money: if they steal it, all of that is gone. It is 2 points for them all the same, so put a door before it.",
    "vending": "Early: it is only 1 point, but it brings you 5 money when you lock it up.",
    "knife": "When their hand is small: whoever gets it, they lose 2 cards, also when you lock it up. If they hold only one, that wins you the match.",
    "static": "When other cards of yours lie there: whoever gets it, each of them has 2 more heat. So lock it up first, and the next one is ready.",
    "heaven": "When something good lies in your discard pile, such as [The Rewritten Report]: whoever gets it takes two cards back, so keep it from them.",
}


def _when(key: str) -> Row:
    name = C.BOOK[key].name
    if key in LAY:
        return (name, f"Where and when should I lay {name}?", LAY[key], f"when should i play {name}", f"where do i put {name}", f"best use of {name}", f"should i keep {name}", f"what do i do with {name}")
    return (name, f"When should I play {name}?", WHEN[key], f"should i keep {name}", f"best use of {name}", f"when do i use {name}", f"is it time for {name}", f"should i play {name} now or wait", f"what do i do with {name}")


# From the guides, and from 160 matches of the computer against itself (Regular, all pairs of decks).
ADVICE: tuple[Row, ...] = (
    ("#behind", "How do I know if a hot card is a lie?", "Look at how long it has lain there. A monster is locked up as soon as it is hot enough, so a card that has lain two turns is mostly a lie. From the computer, a card laid last turn with 3 heat or more is nearly always a monster, and a cold one every second time.",
     "how do i know if a hot card is a bluff", "is it a bluff", "how do i spot a lie", "monster or lie", "how do i read a cell", "does heat mean a monster", "is the hot one a trap", "old card in a cell", "how do i know if they are lying", "how do i know what card they laid", "is it a lie or a monster", "how do i find out if they lie", "is that a trap or a monster"),
    ("#guards", "Does the computer lay lies?", "Yes, about every third card it lays is one. It seldom heats them much.", "does the computer bluff", "how often does the computer bluff", "computer guards", "does the computer put heat on lies"),
    ("#break-in", "Does the computer break into a cell with no heat and no doors?", "In about every second turn, and into the others just as often: heat and doors hardly keep it away. So lay a lie or a trap where nothing guards it, and a monster only behind a door you can pay for.", "will the computer break into a cell with no fire and no doors",
     "which cell does the computer break into", "does the computer attack empty cells", "what does the computer break into", "will they come for an open cell", "is a cold cell safe", "is a cell without doors safe", "will they open a cold card"),
    ("#break-in", "Does the computer break into the office?", "Seldom, about every sixth turn. Mostly it goes for the cells.", "will the computer go into my office", "is my hand safe from the computer"),
    ("The Press Conference", "They paid me 4 money instead of showing it. Is it a monster?", "It may be either. The computer paid for every second lie and for only one monster in four, so paying speaks for a lie a little more than for a monster. With less than 4 money they must show it.", "they paid me 4 instead of showing it is it real", "they paid instead of showing the card",
     "why did they pay for the press conference"),
    ("#break-in", "Should I walk on through an alarm, or pay to break it?", "Walk on if you know that a monster lies there: the heat hurts only when it is a lie. If you do not know, each heat is one more card that may burn, so pay when your hand is small.", "should i walk thru the alarm or pay", "walk on or break the door", "should i take the alarm", "is it worth breaking an alarm"),
    ("#break-in", "Should I walk on through a shot, or pay to break it?", "Walk on if it burns one card and you hold more than the lie behind it could burn as well. Break [The Paper Guillotine] and a hot [Commander Slate Rook], or turn back.", "should i take the shot", "walk through a shot", "is it worth losing a card"),
    ("#guards", "Should I pay to close this door?", "Before a monster yes, if you can stop them there or make it dear. Before a lie leave it open: you want them inside, and who meets no closed door cannot turn back.", "close the door or leave it open", "should i close the door", "when should i close a door", "is it worth closing a door"),
    ("#guards", "Should I heat a lie or a monster?", "The monster you can lock up next turn comes first. Then a lie, when their hand is small: each heat burns one card more, and makes it look like a monster. As soon as only monsters are hot, they know where to go.", "how much heat on a lie", "should i heat my lie", "where do i put the heat", "what should i heat first",
     "is it worth heating a lie"),
    ("#thieves", "I have only two cards left. What now?", "Draw before you break in. Open only cards without heat, or what you have looked at: with two cards a lie with 2 heat ends the match, and [The Answer Box] even without heat. [Archive Sprint], [The Volunteer Bell] and [The Last Shepherd] bring more than one card for an action.", "i have few cards what do i do", "my hand is nearly empty",
     "i am running out of cards as the thieves", "low on cards", "how do i not burn out", "i have no money and no cards", "i have nothing left what do i do"),
    ("#guards", "The thieves are close to 9 points. How do I hold them?", "Lay no monster worth what they still lack, unless it lies behind two doors you can pay for. Lay lies instead, and count what gets them past a door. [The Rewritten Report] takes a monster and its points back.", "they have 7 points what now", "how do i stop them from winning", "the thieves are nearly winning",
     "i am losing as the guards", "how do i come back as the guards"),
    ("#thieves", "The guards are close to 6 points. How do I stop them?", "Break in where a card was laid last turn and has 3 heat: that is what they lock up next. [The Cold Trail] cools it and gives you a turn. A theft from the office takes one before it is laid.", "they are about to win what do i do", "the guards are nearly winning", "i am losing as the thieves", "how do i come back as the thieves",
     "they have 4 points what now"),
    ("#thieves", "Is it worth breaking into the office?", "It finds a monster one time in three, against The Night Shift every second time, against The Long Corridor and The Black Files one time in five. Anything else burns nothing there, unless an alarm stands before it, so go when [The Front Desk] is cheap for you.", "when should i go into the office", "should i break into the office", "office or cell"),
    ("#guards", "How do I protect my hand from the thieves?", "Do not hold several monsters: lay them, or lies and doors instead. [The Front Desk] costs them 1 to 3 money. Another door before the office helps, but it is worth more before a cell with points.", "protect my office", "how do i protect the office", "they steal from my hand", "should i put a door before the office", "should i put doors in front of the office", "is the office important", "how do i guard the office", "they keep stealing from my office"),
    ("#guards", "What do I do in my first turn as the guards?", "Lay a monster that needs 3 heat or less, put a door before it, and heat it with what is left. Keep the money to close that door. In your next turn you heat the rest and lock it up.", "first turn as the guards", "how do i start as the guards", "opening as the guards", "what do i do first as the guards", "order of things in a turn", "what do i do now", "whats the best order", "play first or break in first", "should i break in before i play cards", "what comes first in my turn", "<monster> or <monster> first", "which monster should i lay first"),
    ("#thieves", "What do I do in my first turn as the thieves?", "Break into a cell with little heat while few doors stand, and play one card that works for the whole match, crew or gear. Keep more cards than the lie could burn.", "first turn as the thieves", "how do i start as the thieves", "opening as the thieves", "what do i do first as the thieves"),
    ("#thieves", "Which cards should the thieves keep for later?", "[The Broken Curfew], [The Door That Opens Sideways], [The Burning Elevator] and [The Counterfeit Oracle], for a hot cell behind doors you cannot break. Crew, [The Red-String Office] and what draws cards go first.", "what should i hold back as the thieves", "which cards do i save as the thieves"),
    ("#guards", "Which cards should the guards keep for later?", "[The Amnestic Broadcast] until they have broken in twice in a turn, [The Rewritten Report] until they have a good monster of yours, and [The Reality Anchors] until shots and alarms are closed. Doors and the other posts go first.", "what should i hold back as the guards", "which cards do i save as the guards"),
    ("#guards", "How do I burn out the thieves?", "Count their hand. A lie burns 1 card and 1 more for each heat, [The Answer Box] 2 more, and [The Amnestic Broadcast] up to 3. When they have three cards or fewer, lay hot lies and leave the doors before them open.", "win by burning their hand", "how do i make them lose all cards", "thieves with few cards",
     "they have two cards left"),
    ("#behind", "How many cards are left in my deck?", "The number on your deck says it. An empty deck is no danger: what you have thrown away is shuffled into a new one.", "cards left in my deck", "how big is my deck still", "how many cards do they have left", "where do i see how many cards i have left", "count cards in deck", "how many cards remain", "what is still in my deck", "which cards are left in my deck"),
    ("#thieves", "How do I finish when I am ahead?", "As the thieves go where the last points surely lie: a card with much heat that has waited, or the office with two or three break-ins. As the guards lay your last monster behind doors you can pay for twice, and lies beside it. Neither side needs to take risks while it leads.", "how do i end the match", "i am ahead what now", "one more monster to win", "how do i get the last points", "i am winning how do i close it out", "how do i end the game", "finish them off", "they are almost dead", "how to win from here", "i have more than them what now"),
    ("#behind", "I am behind. How do I come back?", "As the thieves, break in more than once a turn, best where a card has three heat and was laid last turn, and into the office. As the guards, lay lies and heat them: one hot lie can burn half their hand, and they need a turn or two to fill it again.", "i am losing what do i do", "how do i come back", "what do i do when i am behind", "they are far ahead", "i am losing", "they have much more than me", "how do i turn this around", "is it lost already", "help i am losing", "they are winning what can i do", "how to survive", "can i still win this", "i keep losing", "i always lose"),
    ("#game", "How long does a match take?", "Most last six to eleven rounds, and one in ten more than sixteen.", "how many turns does a match take", "how long is a game", "when is it over", "short or long match", "how many turns does a match last", "is it a long game", "when is the game usually over", "how many minutes is a match", "how many rounds until somebody wins"),
    ("#game", "What is the strongest card?", "None wins alone, and in 290 matches of the computer against itself no card made a win much more likely. Best is the card that fits what lies there: ask here about one, and it says when it is good.", "what is the best card", "which card is the best", "most powerful card", "which cards are good", "which card wins", "best card", "best card in the game", "which card is op", "which card wins games", "what card should i look for", "top cards"),
    ("#game", "Which deck is the strongest?", "None by much. In 254 matches of the computer against itself The Long Corridor won most, 57 of 100, and The Serpent's Hand least, 44 of 100: too few matches to call one of them stronger. The guards won 51 of 100.", "what is the best deck", "which deck wins most", "strongest deck", "are the decks even", "who wins more often guards or thieves"),
    ("#guards", "I have no monster in my hand. What do I do?", "Lay a lie or a trap and heat it: from outside it looks like a monster. Set doors, and draw with what is left.", "what if i have no monster in my hand", "no monsters in hand", "i only have doors and lies", "my hand has no monsters"),
    ("#thieves", "What do I do with a lot of money?", "As the thieves spend it on doors, and break in two or three times in one turn. As the guards keep it for closing doors, and take cards instead of more money.", "what should i do with 12 money", "too much money", "i have lots of money", "what is money good for", "what do i spend my money on", "what do i do with my money as a thief", "i have too much money"),
    ("#thieves", "Which of the crew should I play first?", "Somebody for the walls, such as [Chief Sato], for a closed wall lets nobody walk on. Shots and alarms you can walk through at a price, so whoever breaks those can come later. The Long Corridor, The Night Shift and The Second Chance have mostly walls, The Black Files mostly alarms and shots.", "which crew first", "who should i play first", "no-name or sato first", "which crew member is best", "best crew", "marshal cross or agent no name", "which crew is the best", "<crew> or <crew> first", "sato or cross first against long corridor", "which crew against walls"),
    ("#guards", "They play The Press Conference on my card. Do I show it or pay?", "Pay if it is a monster they can get at, or a hot lie they may still open. Show it if it is cold and worth little. With less than 4 money you have to show it.", "show it or pay", "press conference show or pay 4", "they point at my card what do i do", "should i pay the 4 money"),
    ("#thieves", "Is it worth paying 4 money for a door?", "4 money are two actions. That is worth it for a monster you know of, or for a hot cell that waits to be locked up, with enough cards in your hand. For a cold cell go where the door is cheaper.", "is it worth breaking a door that costs 4 money", "expensive door", "door is too expensive", "pay a lot for a door", "should i pay for this door"),
    ("#guards", "Small monsters or one big one?", "Both win. One that needs 1 heat takes three actions in all, so you can bring two along at once, and a theft costs you little. One worth 3 points takes six actions: lay it only behind a door you can pay to close.", "is it better to lock up small monsters or wait for a big one",
     "big monster or many small ones", "should i lay a big monster", "which monster should i lay first", "how do i get to 6 points fastest"),
    ("#guards", "How many doors does a cell need?", "One that you can pay to close is enough for most monsters. Before one worth 3 points, or the last you need, set two of different kinds: whoever breaks walls seldom breaks alarms. A door you cannot pay for stops nobody.", "is one door enough", "one door or two",
     "how many doors should i set", "what do i do with a cell without doors", "do i need doors"),
    ("#guards", "How much money should I keep for doors?", "Add up the numbers on the open doors before the monster you want to keep: that much, mostly 1 to 4. What is closed already costs nothing more. Money beyond that scores nothing, so spend it.", "how much money do i need as the guards", "should i save money for doors",
     "how much money should i have", "is it good to save money", "should i draw or take money"),
    ("#guards", "Which doors are the best for their money?", "[The Silver Lattice] is a wall of strength 6 for 1 money, and breaking it wrecks it. [The Black Vault] has strength 8 for 2 money, but opens again when the turn ends: with Chief Sato it still costs them 5 to break. [The Night Desk] and [The Low Alarm] close for nothing.", "which wall is the cheapest one that nobody breaks",
     "strongest door", "cheapest door", "best door", "which door should i play", "which door stops them", "which wall is the strongest"),
)


TWICE = {
    "budget": "Yes: 2 money for each laid card.", "archivist": "Yes, you may trade twice a turn, for one action each time.", "theatre": "Yes, you draw 4 cards when they open a lie.",
    "auditor": "Yes, 2 money for each break-in.", "janitor": "Yes: 2 cards and 4 money each time they turn back.", "ward": "Yes, a card you lay comes with 2 heat for each monster they have stolen.",
    "intake": "No. It is still only the first card of the turn that takes no action. A second one is no use.",
    "van": "Yes, each break-in starts with 4 money for its doors.", "briefcase": "Yes, you may throw away two cards a turn, for 3 money each.", "borrowedlock": "Each gets you past one door, so with two you pass two.",
    "safehouse": "Yes, a lie burns 2 cards less.", "redstring": "Yes, you draw 4 cards when you open a lie.", "chapel": "Yes, 2 money for each card that burns.",
    "motorcade": "No. It still pays 3 money, once a turn. A second one is no use.", "benefactor": "No. A second one saves no more cards.", "anchor": "No. One does it all."}
"""What a second of the same card that stays on the table does."""


def _twice(key: str) -> Row:
    name = C.BOOK[key].name
    return (name, f"Do two of {name} add up?", TWICE[key], f"is a second {name} worth it", f"two {name}", f"do both {name} count", f"can i play {name} twice", f"another {name}")


def about() -> Iterator[Row]:
    for card in SERVED:
        yield _use(card)
        if card.key in TWICE:
            yield _twice(card.key)
        if card.kind == MONSTER:
            yield _lock(card)
        if card.kind == DOOR:
            yield _past(card)
        if card.breaks:
            yield _pays(card)
    for key in (*WHEN, *LAY):
        yield _when(key)
    for key in FIRST:
        yield from _deck(key)
    yield from RULES
    yield from ADVICE
