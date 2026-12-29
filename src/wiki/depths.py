"""The wiki of Depths: the rules with their small questions, the words, every card with its picture, the four fleets.

`build()` reads the core (`src/engine/depths_core.py`) and the cards and fleets (`src/cards/depths/fleets/`). Every number
comes through a `{NAME}` slot out of `constants()`. The keywords are the ones the board shows on hover
(`frontend/src/table/games/depths/terms.json`); `tests/table/test_depths_rules.py` holds the two together and plays what
the manual says.
"""

from __future__ import annotations

from src.cards.depths.fleets import CARDS, FLEETS, KEYWORDS
from src.engine import depths_core as C
from src.engine.depths_core import DEPTH_NAMES, Card

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_TOLD = "tests/table/test_depths_rules.py::"
_MODULE = "src.cards.depths.fleets.cards"
SHARED = "In more than one fleet"


def constants() -> dict[str, object]:
    hull, = {f.flagship.hull for f in FLEETS.values()}
    deck, = {len(f.cards) for f in FLEETS.values()}
    return {
        "DEPTHS": _WORDS[len(C.DEPTHS)], "NAMES": f"{', '.join(DEPTH_NAMES[:-1])} and {DEPTH_NAMES[-1]}", "ROOM": _WORDS[C.ROOM], "ROOM_FIRST": _WORDS[C.ROOM].capitalize(),
        "LIGHT_EVERY": _WORDS[C.LIGHT_EVERY], "TOP": DEPTH_NAMES[C.SURFACE], "BOTTOM": DEPTH_NAMES[C.CRUSH], "ALL_LIT": C.CRUSH * C.LIGHT_EVERY + 1,
        "TORPEDOES": C.TORPEDOES, "SONAR": C.SONAR, "CAP": C.CAP, "HAND_FULL": _WORDS[C.HAND_FULL], "DEALT_FIRST": _WORDS[C.HAND],
        "DEALT_SECOND": _WORDS[C.HAND + C.SECOND_CARDS], "MORE_TORPEDOES": C.SECOND_TORPEDOES, "MORE_SONAR": C.SECOND_SONAR,
        "HULL": hull, "DECK": deck, "STARTS": DEPTH_NAMES[C.FLAG_STARTS], "ONE": 1, "SURFACE": DEPTH_NAMES[C.SURFACE], "PERISCOPE": DEPTH_NAMES[C.PERISCOPE], "MID": DEPTH_NAMES[C.MID], "DEEP": DEPTH_NAMES[C.DEEP],
        "PERISCOPE_AT": C.PERISCOPE, "MID_AT": C.MID, "DEEP_AT": C.DEEP, "CRUSH_AT": C.CRUSH,
        "PERISCOPE_LIT": C.PERISCOPE * C.LIGHT_EVERY + 1, "MID_LIT": C.MID * C.LIGHT_EVERY + 1, "DEEP_LIT": C.DEEP * C.LIGHT_EVERY + 1,
        "REACH_BOTTOM": ", ".join(sorted({f"[{c.name}]" for f in FLEETS.values() for c in (f.flagship, *(card for card, _ in f.list)) if c.kind == C.BOAT and c.floor == C.CRUSH})),
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("dark", "Dark and seen", (
        "You cannot shoot what you cannot see. An enemy boat you have not found is a dark shape: you see how deep it lies and what was paid "
        "for it, and nothing else.",
        "You see a boat when you look at it, when it fires or guards, and when it lies in the light. It stays seen until it dives.",
        "To look costs {ONE} Sonar for each depth between the boat and the light.",
    ), (
        ("Do they see my boats?", "By the same rules. An eye on your boat is open while they see it, and shut while it is dark to them."),
        ("A boat I found has dived. Do I still know which one it is?", "Yes. The shape keeps its name, but you cannot fire at it before you have found it again.",
         "i found their boat and now its hidden again", "where did their boat go"),
        ("How does a boat hide at the lowest depth it can reach?", "It must rise first, and dive on a later turn."),
        ("Does a dive hide a boat that is still in the light?", "No. It must go below the light."),
        ("Can I look on their turn?", "Only at a boat that has just fired at you from the dark."),
        ("Are some boats never a secret?", "Yes. A boat that changes others around it, as Pack Leader does, is known from the start. It is still dark, "
         "and cannot be fired at, until it is seen."),
        ("How do I find their boats?", "Press the green circle on a dark shape, and then once more. It costs as much Sonar as the number says, and then you see the boat, and can fire at it.",
         "how do i see their boats", "how do i find their boats", "how do i use sonar", "how do i look", "spend sonar", "search for a boat",
         "how do i find his flagship", "find their flagship", "where is their flagship",
         "how do i see what is dark"),
        ("What are the dark shapes?", "Boats of theirs that you have not found. You see how deep they lie and what was paid for them. To fire at one, find it first: press the green circle on it and pay the Sonar it asks for.",
         "what is the dark shape", "black submarine shadows", "the shadows in the water", "the black boats", "cant shoot the black submarines", "why cant i shoot at the dark ones", "how do i shoot a black boat"),
        ("Why can they see my boat?", "It fired or guarded, or it lies in the light, or they spent Sonar on it. Dive below the light, and it is dark again.",
         "why can they see me", "why can they see my sub now", "i never fired and they still see my boat", "the eye on my boat is open"),
        ("How long do I see a boat that I found?", "Until it dives below the light, or Whisper Below hides it. They can dive on their next turn, for {ONE} Sonar, so fire at it now if you can.",
         "found their flagship will i still see it next turn", "does a found boat stay found", "does it hide again", "how long does finding last"),
        ("How do I hide my Flagship again?", "Dive with it after it has fired. That costs {ONE} Sonar, and it is dark again unless the light reaches that far. At the lowest depth it can reach it cannot dive any more: rise one depth, which is free, "
         "and dive again next turn.",
         "hide my flagship again after shooting", "they found my flagship what now", "my flagship is seen", "hide after firing", "get my flagship out of sight", "my flagship is at the bottom and they found it", "my big ship cant go deeper how do i hide it", "hide my big ship again"),
        ("How do I hide a boat?", "Dive with it to a depth below the light. It stays dark until it fires or guards, the light reaches it, or they find it.",
         "how do i hide my boat", "make my boat dark", "hide from them",
         "they always sink me first", "my boats keep getting sunk", "how do i keep my boats alive", "when should i dive"),
    ), "test_dark_and_seen_as_the_wiki_tells_it"),
    ("light", "The water and the light", (
        "The sea has {DEPTHS} depths: {NAMES}. The light begins at the {TOP} and sinks one depth every {LIGHT_EVERY} rounds.",
        "Both sides see everything that lies in the light. The deeper the light comes, the less it costs to look below it.",
    ), (
        ("What is a round?", "One turn of each side."),
        ("When does the light reach each depth?", "{PERISCOPE} in round {PERISCOPE_LIT}, {MID} in round {MID_LIT}, {DEEP} in round {DEEP_LIT}, {BOTTOM} in round {ALL_LIT}. From then on nothing can hide. Dawn Sortie brings it one depth further at once, and [Nightfall] takes it "
         "back by one.",
         "when does the light reach the bottom", "does the light reach the bottom", "how fast does the light sink", "how many rounds until the light is at deep", "when will they see my flagship"),
        ("Can the light come back up?", "By one card: [Nightfall]."),
        ("How many boats fit at one depth?", "{ROOM_FIRST} of yours, and {ROOM} of theirs.",
         "how many boats can i have", "how many boats can i launch"),
        ("What does the sun with the number mean?", "Down to there the light reaches, and both sides see everything in it. In so many rounds as the number says it goes one depth deeper.",
         "what is the sun with the number", "small sun on the left with a number", "why does the light move", "what does the sun mean"),
        ("What are the depths?", "{NAMES}, from the top to the bottom. A shot loses {ONE} for each depth it crosses, and the light comes down from above.",
         "what is crush", "what does crush mean", "what happens at the bottom of the sea", "what are the flags on the left", "the levels of the sea",
         "the coloured flags on the rope", "the flags on the rope on the left",
         "what does surface mean", "what does periscope mean"),
    ), "test_the_light_as_the_wiki_tells_it"),
    ("turn", "A turn", (
        "You draw a card, get {TORPEDOES} Torpedoes and {SONAR} Sonar, and each of your boats loads a torpedo. Then do as much as you can pay for, in any "
        "order: launch boats, play orders, move, look, fire.",
        "What you do not spend you keep, up to {CAP} of each.",
    ), (
        ("What if my hand is full?", "It holds {HAND_FULL} cards. While it is full you draw nothing, and the card stays in your deck.",
         "how many cards can i hold", "hand limit"),
        ("What if my deck is empty?", "Nothing happens. You play on with what you have.",
         "what happens when the deck is empty", "no cards left"),
        ("How do I get more Torpedoes and Sonar?", "{TORPEDOES} Torpedoes and {SONAR} Sonar come each turn, and what you do not spend you keep. Some cards bring more, such as Resupply Run.",
         "how do i get more torpedoes", "how do i get more sonar", "ran out of torpedoes", "not enough sonar", "what are the bullets at the bottom left",
         "gold bullets bottom left",
         "how many torpedoes do i get each turn", "how much ammo do i get every turn", "how much sonar do i get a turn", "what do i get every turn",
         "do unused torpedoes carry over",
         "ran out of torpedos", "no torpedoes left"),
        ("How do I draw more cards?", "You draw one each turn. More come only from cards that say so, such as Chart Plot.",
         "how do i draw cards", "how to draw more cards", "get more cards", "my hand is empty",
         "how many cards do i draw", "how many cards do i get a turn"),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("launch", "Boats and orders", (
        "A boat is launched at a depth its card can reach. From your next turn on it moves and fires. It can guard at once.",
        "An order does what it says and is gone. A standing order stays, and works for as long as the match goes on.",
    ), (
        ("What do they see when I launch a boat?", "A dark shape, its depth and its price. In the light they see the boat."),
        ("Do they see which order I play?", "Yes."),
        ("Can a standing order be taken away?", "No."),
        ("What if a card must choose something and there is nothing to choose?", "A boat is launched all the same, and the rest does not happen. An order cannot be played."),
        ("Is a mine a boat?", "It lies in the water as a dark shape, and can be found and fired at. It does not move, fire or guard."),
        ("Why can’t I play this card?", "It costs more Torpedoes or Sonar than you have, or there is no room at its depths, or it finds nothing to do now. The cards you can play now are "
         "bright, the others dark.",
         "why cant i play this card", "cant play my card", "what can i pay for", "why cant i launch a boat"),
        ("How do I launch a boat?", "Drag its card to a depth. Under the card you see which depths it can go to. It costs Torpedoes, the golden number.",
         "how do i play a boat", "how do i use a card", "put a boat in the water"),
        ("Why did my boat explode at the start of their turn?", "It lay at the depth of a Magnetic Mine. That hits the boat of yours with the most hull there, and is gone.",
         "something exploded next to my boat at the start of their turn", "what is a mine", "hit by a mine"),
        ("What is the number on a standing order?", "So much damage it does to the other side’s Flagship when its own side’s turn ends, as things lie now.",
         "the number on a doctrine", "the number on the card that stays"),
    ), "test_boats_and_orders_as_the_wiki_tells_it"),
    ("moving", "Rising and diving", (
        "Once a turn each boat can go one depth up or down. To rise is free. To dive costs {ONE} Sonar, and makes the boat dark again.",
    ), (
        ("Can a boat move and fire in one turn?", "Yes, in either order. One that fires and then dives is dark again."),
        ("Does a boat that rises go dark?", "No. If it was seen, it is still seen."),
        ("Can every boat go down to {BOTTOM}?", "No. The card says how high and how deep it can go. These reach {BOTTOM}: {REACH_BOTTOM}.",
         "which boats can go to crush", "boats that reach the bottom", "why cant this boat go to crush"),
        ("How do I dive?", "Drag the boat one depth down. That costs {ONE} Sonar, once a turn, and not in the turn it was launched. To rise is free.",
         "does it cost something to go down", "what does diving cost", "is going up free",
         "how do i dive", "how do i move a boat", "how do i rise", "go deeper",
         "how do i go deeper",
         "make my submarine go deeper"),
        ("Why can’t my boat go deeper?", "It has moved this turn, or was launched this turn, or you have no Sonar, or its card does not let it go lower.",
         "boat wont go any deeper", "cant put my boat at the bottom", "why cant i dive", "my boat does not move",
         "my boat wont go down to where the other one is", "it does not go down to that depth",
         "it wont go down to where my other boat is",
         "my boat wont go down to where their sub is", "wont go as deep as my other boat", "why cant <boat|flagship> go deeper", "my <boat> wont dive"),
    ), "test_rising_and_diving_as_the_wiki_tells_it"),
    ("firing", "Firing", (
        "A boat holds one torpedo. It can fire at any enemy boat you see, at any depth. The torpedo hits with the boat’s power, {ONE} less for each depth "
        "between the two.",
        "A boat that fires is seen. A Silent one may stay dark, for {ONE} Sonar: then you must find it before anybody can guard.",
    ), (
        ("When does it load again?", "At the start of your next turn.",
         "do my boats reload", "how do i reload a boat",
         "how do i get my torpedo back"),
        ("What if the distance takes all of its power?", "Then it cannot fire at that boat."),
        ("Does damage go away?", "Only when a card repairs it.",
         "do boats heal", "can i repair my big ship", "repair a boat"),
        ("Can it fire in the turn it is launched?", "Only with Quick."),
        ("Which of my boats can fire now?", "Those with a gold edge round their red number. One under a sandglass was launched this turn, and waits. A hollow one "
         "has fired."),
        ("How do I fire?", "Drag your boat onto one of theirs that you see. It hits with its power, {ONE} less for each depth between the two. Firing costs no Torpedoes.",
         "how do i attack", "how do i shoot", "how do i fire", "hit their boat", "how does firing work"),
        ("Why can’t I fire at it?", "You do not see it: find it with Sonar first. Or your boat was launched this turn or has fired. Or the distance takes all of its power, so move closer.",
         "why cant i shoot", "why cant i fire at it", "why cant i shoot the shadow", "why cant my new boat fire", "my new boat wont fire",
         "their ship is right there but i cant hit it", "why cant i attack"),
        ("Why did my shot do less damage?", "It loses {ONE} for each depth between your boat and the other. Fire from the same depth, and nothing is lost.",
         "why did my shot do less damage", "my shot did less damage than the number says", "what does the minus with the arrow mean",
         "my sub did less than its attack", "it hit for less than its number", "why did my torpedo only do 1 damage", "why so little damage",
         "it says 3 damage but did only 1"),
        ("Why did my boat sink?", "The damage on it reached the number of its hull, and what they did to it in earlier turns still counts. A boat that guards takes the whole hit, "
         "and one that fires is hit back by the guard.",
         "why did my boat die", "my boat is gone", "i lost my boat",
         "why did my drone die", "why did my <boat> sink"),
    ), "test_firing_as_the_wiki_tells_it"),
    ("guarding", "Guarding", (
        "A torpedo that comes at one of your boats can be taken by another. The guard must lie at a depth the torpedo passes, from the boat that fired to the "
        "one it is meant for, and it must be loaded.",
        "The guard is hit in place of the other. At the same moment it fires back, and that uses up its torpedo.",
    ), (
        ("Can the boat that is fired at guard itself?", "Yes, if it is loaded. It is hit, and fires back."),
        ("How hard is the guard hit?", "With the power that is left at its own depth. What it fires back loses {ONE} for each depth too."),
        ("Can two boats guard against one torpedo?", "No, one."),
        ("Can a boat guard that fired on my turn?", "No. It has one torpedo for both, and loads again when your next turn begins, or by a card such as Quick Reload. If you want a guard, leave a boat that has not fired.",
         "can i still block if i already shot this turn", "fire and guard with the same boat", "does firing use up my guard", "i fired with everything and could not guard"),
        ("Can a dark boat guard?", "Yes, and it is seen then."),
        ("What if I do not see who fired?", "A Silent boat can fire and stay dark. You must pay to look at it before anybody can guard."),
        ("Can anybody guard against the shot of a guard?", "No."),
        ("Does a guard do what its card does “when you fire it”?", "No. It fires back, and that is all."),
        ("Why was I not asked about a shot?", "No boat of yours could have changed what came of it: none that was loaded lay where the shot passed. Or it was fired dark, and you had too little Sonar to look at who fired. "
         "Or they played Saturation Strike.",
         "they shot me and i didnt get to defend", "i could not guard", "it did not let me defend",
         "it didnt ask me if i want to block"),
        ("How do I guard?", "When they fire, drag a boat with a green shield into the way of the torpedo. It takes the hit for the other boat, and fires back.",
         "how do i block", "how do i defend", "how do i protect my flagship", "stop a torpedo", "step in the way"),
        ("Why can’t my boat guard?", "It has fired and has no torpedo. Or it does not lie at a depth that the shot passes. Or it is an aircraft: those never guard.",
         "why cant my boat guard", "why cant i block", "cant block with my planes", "drones cannot guard", "my <boat|flagship> wont guard", "why cant <boat> block"),
        ("Why was my boat hit when I fired?", "A loaded boat of theirs guarded, perhaps the one you fired at. It took your torpedo, and fired back at the same moment.",
         "i shot and my own boat got hit", "my boat was hit in my own turn", "they fired back",
         "i fired first and my own sub got damaged",
         "i fired and lost health myself"),
    ), "test_guarding_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "On the table stand signs and numbers. Point at one, or rest a finger on it, to read what it says there.",
        "On a boat: {{plate}}how much hull it has left, and the water in it is what it has lost. {{head}}its power. {{ready}}With a gold edge it can fire now. "
        "{{sand}}Under a sandglass it was launched this turn, and waits for the next. {{hollow}}Hollow, it has fired. A Flagship burns once more than half its hull is gone. With less than a quarter left it hangs by the bow, and smoke or air streams out of it.",
        "Who sees it: {{open}}they see your boat, {{shut}}they see only a shadow. On a shadow of theirs {{glass}}is what a look costs, and {{torn}}the torn corner says what they paid for it.",
        "What will come of it: {{to}}stands between what is and what will be, {{skull}}means that a boat sinks. {{dashed}}Dashed is what may come of it, if another boat steps in. "
        "{{depths}}is what a shot loses on its way. {{again}}Nothing has happened yet: one more tap there does it.",
        "At a shot: {{shield}}this boat can take it and fire back. {{back}}This one is hit in any case, and fires back if you press it. {{asks}}Perhaps this one can: nobody knows what lies there. {{later}}This one can as soon as you have found who fired. "
        "{{nobody}}Nobody can guard this turn. While you point at “End turn”, {{shield}}stands on each of your own boats that can guard on their turn.",
        "The water: {{sun}}the light reaches down to here, and in so many rounds it goes one depth deeper. {{pennant:{PERISCOPE_AT}}}{PERISCOPE}, {{pennant:{MID_AT}}}{MID}, "
        "{{pennant:{DEEP_AT}}}{DEEP}, {{pennant:{CRUSH_AT}}}{BOTTOM}.",
        "Beside it: {{glass}}Sonar, {{brass}}Torpedoes, {{chart}}a deck, or a hand, {{wreck}}boats that have sunk and orders that are done. "
        "On a card {{reach}}says which depths the boat can go to, from the {SURFACE} on the left to {BOTTOM} on the right.",
    ), (
        ("Which of my boats can guard on their turn?", "Those with a green shield while you point at “End turn”. One that fires has no torpedo left, so it cannot guard before your next turn."),
        ("Why does a dashed number stand on my own boat while I aim?", "Somebody of theirs may step in and fire back. It is the hull that your boat may be left with."),
    ), "test_the_signs_as_the_wiki_tells_it"),
    ("winning", "Winning", (
        "Sink the enemy Flagship, and you have won, whatever else is still in the water. It has {HULL} hull, and is a boat like the others: it hides, moves, fires and guards.",
    ), (
        ("What if both Flagships would sink in one exchange of fire?", "The side that fired first wins. Its shot lands first, and nothing is fired back."),
        ("Do I see their Flagship at the start?", "You know that it lies at {STARTS}. To fire at it you must find it."),
        ("Why did my Flagship lose hull without a shot?", "A card did it. Black Sea Doctrine takes {ONE} for each of their dark boats when their turn ends, and Crush-Depth Doctrine {ONE} for each of their "
         "dives. Black Demon hits it as it dives, a Magnetic Mine when their turn begins, and an order such as [Implosion] or Charge Pattern in the middle of it.",
         "my flagship lost life and nobody shot", "why did my boat take damage at the end of the turn", "why do i lose life each turn",
         "it says sunk by a doctrine but no boat hit me", "a doctrine hit me"),
        ("What is my life?", "The hull of your Flagship, the white number on your largest boat. It starts at {HULL}. When the Flagship sinks, you have lost.",
         "how much life do i have", "what is a flagship", "where is my life", "the hull of my big ship", "hull of my flagship",
         "my flagship",
         "do i have to sink all of them or only the big one"),
    ), "test_winning_as_the_wiki_tells_it"),
    ("start", "The start", (
        "Chance says who begins. That side is dealt {DEALT_FIRST} cards, the other {DEALT_SECOND}, with {MORE_TORPEDOES} Torpedo and {MORE_SONAR} Sonar more. "
        "Both Flagships lie at {STARTS}.",
        "A fleet is a Flagship and {DECK} cards.",
    ), (
        ("What does the side that goes second get?", "One card more, {MORE_TORPEDOES} Torpedo more and {MORE_SONAR} Sonar more.",
         "they went second and have more stuff", "is it bad to go second"),
    ), "test_the_start_as_the_wiki_tells_it"),
)

_DARK, _LIGHT, _TURN, _LAUNCH, _, _FIRING, _GUARDING, _, _WINNING, _START = (section[4] for section in MANUAL)
GLOSSARY = (
    ("Torpedoes", "What boats and orders cost. {TORPEDOES} more each turn, up to {CAP}.", _TURN),
    ("Sonar", "What it costs to look and to dive. {SONAR} more each turn, up to {CAP}.", _TURN),
    ("Dark", "Not seen by the other side. Nobody can fire at it.", _DARK),
    ("Look", "Pay Sonar to see a dark boat: {ONE} for each depth between it and the light.", _DARK),
    ("Find", "See a dark boat by a look, or by a card that says so. It stays seen until it dives. What only the light shows is not found.", _DARK),
    ("The light", "Everything in it is seen by both sides. It sinks one depth every {LIGHT_EVERY} rounds.", _LIGHT),
    ("Load", "Put a torpedo in the tube. Each boat loads at the start of its side’s turn.", _FIRING),
    ("Power", "How hard its torpedo hits at its own depth.", _FIRING),
    ("Hull", "How much damage it can take before it sinks.", _FIRING),
    ("Guard", "A loaded boat that a shot passes can take the hit in place of the target, and fires back.", _GUARDING),
    ("Flagship", "The boat you must not lose.", _WINNING),
    ("Standing order", "Stays for the rest of the match.", _LAUNCH),
)
KEYWORD_TEST = "test_the_words_on_boats_as_the_wiki_tells_it"

_KINDS = {C.BOAT: "Boat", C.ORDER: "Order", C.STANDING: "Standing order", C.MINE: "Mine"}


def _key(card: Card) -> schema.CardKey:
    return schema.CardKey(module=_MODULE, name=card.name)


def _price(card: Card) -> str:
    """As the board says it, and draws it: "3 Torpedoes and 1 Sonar"."""
    said = [f"{card.torpedoes} {'Torpedo' if card.torpedoes == 1 else 'Torpedoes'}"] if card.torpedoes else []
    return " and ".join([*said, f"{card.sonar} Sonar"] if card.sonar else said) or "Free"


def _card(card: Card, group: str) -> schema.WikiCard:
    flag = "flagship" in card.keys
    floats = card.kind in (C.BOAT, C.MINE)
    where = "" if not floats else f"{DEPTH_NAMES[card.top]} only" if card.top == card.floor else f"{DEPTH_NAMES[card.top]} to {DEPTH_NAMES[card.floor]}"
    apart = flag or "token" in card.keys
    return render.card(
        _MODULE, card.name, apart=apart, rules_text=card.text, cost=None if apart else _price(card),
        type_line=" · ".join(filter(None, ("Flagship" if flag else _KINDS[card.kind], where))),
        face_stats={**({"Power": card.power} if card.kind == C.BOAT else {}), **({"Hull": card.hull} if floats else {})},
        icons=[name for key, (name, _) in KEYWORDS.items() if key in card.keys], art=card.art, group=group)


def _served() -> list[tuple[Card, str]]:
    """What the page shows, fleet by fleet: the Flagship, its cards by price, what they bring into play; what several fleets hold comes last."""
    homes: dict[str, list[str]] = {}
    for fleet in FLEETS.values():
        for card in (fleet.flagship, *(card for card, _ in fleet.list)):
            homes.setdefault(card.name, []).append(fleet.name)
    homes["Drone"] = [FLEETS["carrier"].name]
    order = [*(f.name for f in FLEETS.values()), SHARED]
    shown = [(CARDS[name], at[0] if len(at) == 1 else SHARED) for name, at in homes.items()]
    return sorted(shown, key=lambda cg: (order.index(cg[1]), "flagship" not in cg[0].keys, "token" in cg[0].keys, cg[0].torpedoes + cg[0].sonar, cg[0].name))


def build() -> schema.WikiPayload:
    numbers = constants()
    cards = [_card(card, group) for card, group in _served()]
    return schema.WikiPayload(
        game="depths",
        title="Depths",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _TOLD + proof, questions)
                for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[*(render.glossary_entry(numbers, term, sentence, _TOLD + proof) for term, sentence, proof in GLOSSARY),
                  *(schema.GlossaryEntry(term=name, icon=None, sentence=says, proof=_TOLD + KEYWORD_TEST) for name, says in KEYWORDS.values())],
        cards=cards,
        decks=[render.deck(f.name, {_key(card): n for card, n in sorted(f.list, key=lambda cn: cn[0].torpedoes + cn[0].sonar)},
                           line=f"{f.line} {f.flagship.name}{': ' + f.flagship.text if f.flagship.text else '.'}", art=f.art) for f in FLEETS.values()],
    )
