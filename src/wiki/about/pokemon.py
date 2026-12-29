"""What people ask about the Pokémon cards while they play.

The first half is made for every card of the decks out of its data and what the core says may not be done; `RULES` and `ADVICE` are written."""
from __future__ import annotations

import re
from collections.abc import Callable, Iterator
from functools import lru_cache

from src.cards.pokemon.printed.cards import CARDS
from src.cards.pokemon.printed.decks import DECKS
from src.engine import pokemon_core as C
from src.engine.pokemon_core import Ability, Card
from src.table.games.pokemon import STAGES, TYPES
from src.wiki.about import Row, of, when

SERVED = [CARDS[name] for name in dict.fromkeys(n for deck in DECKS.values() for n in deck)]
MONS = [c for c in SERVED if c.kind == C.POKEMON]
_SO_MANY = {1: "one", 2: "two", 3: "three"}

SAYS = {
    "No Supporter on the very first turn": "", "One Supporter a turn": "", "One Stadium a turn": "",  # said of the kind
    "Your deck is empty": "",
    "Your Bench is full": "There must be room on your Bench.",
    "Their Bench is empty": "They need a Pokémon on the Bench for it.",
    "Your Bench is empty": "You need a Pokémon on your Bench for it.",
    "Needs 1 other card to discard": "You need one other card in your hand to discard.",
    "Needs 2 other cards to discard": "You need two other cards in your hand to discard.",
    "Needs 3 other cards to discard": "You need three other cards in your hand to discard.",
    "Nothing evolves on a player's first turn": "It does not work in your first turn.",
    "Needs a Stage 2 in your hand for a Basic of yours": "You need the Stage 2 card in your hand, and the Basic it grows from must have been in play since an earlier turn: not one you have just put down.",
    "No Pokémon or Energy in your discard pile": "There must be a Pokémon or an Energy card in your discard pile.",
    "No Energy in your discard pile": "Energy must already lie in your discard pile: what you discard for it does not count.",
    "Only while you have more Prize cards left": "You may play it only while you have more Prize cards left than they do, that is while you are behind.",
    "Needs a Lightning Pokémon on your Bench": "You need a Lightning Pokémon on your Bench: the Energy goes only there, and not to the one in front.",
    "None of yours was Knocked Out last turn": "It works only if one of your Pokémon was Knocked Out in their last turn.",
    "None of yours has Energy": "One of your Pokémon must have Energy, and there must be another to take it.",
    "Every Pokémon of yours holds a Tool": "",
    "Only while it is Active": "It must stand in front.",
    "Only from the Bench": "It must be on the Bench.",
    "No Water Energy in your hand": "You need Water Energy in your hand.",
    "Needs an Energy to discard": "You need an Energy card in your hand to discard.",
    "You hold 3 cards or more": "It works only with fewer than three cards in your hand.",
    "Only on your first turn": "It works only in your first turn.",
    "Needs a card to discard": "You need a card in your hand to discard.",
    "No Psychic Energy in your discard pile": "Psychic Energy must lie in your discard pile, and the Pokémon that gets it must have more than 20 Hit Points left.",
    "Needs a Darkness Energy on it": "It needs a Darkness Energy on it.",
    "None of yours has damage": "One of yours must have damage to move.",
    "Your Active needs Festival Lead": "The Pokémon in front must have Festival Lead: [Dipplin], [Goldeen] or [Seaking].",
}
"""What the core answers when a card or an Ability may not be used, as the rule it stands for; nothing where the rule is that of its kind."""

ALWAYS = {
    "Skyliner": "All the time, from the Bench as well: your Basic Pokémon retreat for nothing. Stage 1 and Stage 2 Pokémon still pay.",
    "Excited Heart": "All the time: Combustion Blast costs one Energy less for each Prize card they have taken. After four of them one Fire Energy is enough.",
    "Seasoned Skill": "All the time: Blood Moon costs one Energy less for each Prize card they have taken. After four of them one Energy is enough, after five it is free.",
    "Safeguard": "All the time, in front and on the Bench. Damage from the attacks of a Pokémon ex does not get through. Damage counters do, and so does any Pokémon that is no ex.",
    "Wave Veil": "All the time, from the front as well as from the Bench. It keeps the damage of attacks off your Bench, but no damage counters.",
    "Initialization": "Only while it stands in front. Then no Pokémon ex and no Radiant Pokémon has its Ability, on either side, but for Future Pokémon such as itself.",
    "Festival Lead": "Whenever it attacks while [Festival Grounds] is in play, whoever played that. If the first attack Knocks Out the one in front, they send in another and you attack that one.",
}
"""The Abilities that nobody presses: when they hold."""


@lru_cache
def _positions() -> tuple[C.Game, ...]:
    """Positions in which one thing after another is missing, for the core to say what a card needs."""
    front, small, bolt = "Dreepy", "Pidgey", "Raikou"
    out = []
    for bench, theirs, hand, discard, turn, energy in (
            ((), (), 0, (), 5, ""), ((small,) * C.BENCH, (small,), 4, ("Fire Energy",), 5, "R"), ((small,), (small,), 4, (), 5, "R"),
            ((small,), (small,), 4, ("Pidgey",), 5, ""), ((), (small,), 4, ("Fire Energy",), 5, "R"), ((small,), (small,), 1, ("Fire Energy",), 2, "R"),
            ((bolt,), (small,), 4, ("Psychic Energy",), 5, "D")):
        cards: dict[str, Card] = {}

        def new(name: str) -> str:
            cards[f"c{len(cards)}"] = CARDS[name]
            return f"c{len(cards) - 1}"

        g = C.Game(cards, ([], []), 1)
        for seat, names in zip(g.seats, ((front, *bench), (front, *theirs))):
            mons = [C.Mon(new(n), 1) for n in names]
            for m in mons:
                m.own = g.own
            seat.active, seat.bench = mons[0], mons[1:]
            seat.active.energy = [new({"R": "Fire Energy", "D": "Darkness Energy"}[e]) for e in energy]
            seat.deck, seat.prizes = [new("Fire Energy") for _ in range(9)], [new("Fire Energy") for _ in range(6)]
        g.seats[0].hand, g.seats[0].discard = [new("Pidgey") for _ in range(hand)], [new(c) for c in discard]
        g.turn, g.phase = turn, "main"
        out.append(g)
    return tuple(out)


def _needs(why: Callable[[C.Game], str | None]) -> str:
    """All that the core ever answers to ``why``, each once, as sentences."""
    said = dict.fromkeys(SAYS[word] for g in _positions() if (word := why(g)) is not None)
    return " ".join(s for s in said if s)


#: What a card does, where its own first sentence says only what it costs or what to point at: a list of answers shows the first sentence of each, and
#: "Choose 1 of your Basic Pokémon in play." stood under "What does Rare Candy do, and when can I play it?" (2026-12-29).
DOES = {
    "Ultra Ball": "Discard two other cards of your hand and take any Pokémon out of your deck.",
    "Rare Candy": "It puts a Stage 2 from your hand straight onto its Basic, without the Stage 1, if that Basic was in play before this turn. It does not work in your first turn.",
    "Counter Catcher": "While you have more Prize cards left than they do, it brings one of their Benched Pokémon to the Active Spot.",
    "Superior Energy Retrieval": "Discard two other cards of your hand and take back up to four Basic Energy from your discard pile. The two you have just discarded do not count.",
    "Earthen Vessel": "Discard another card of your hand and take up to two Basic Energy out of your deck.",
    "Bug Catching Set": "Of the top seven cards of your deck you take up to two that are Grass Pokémon or Basic Grass Energy. The others are shuffled back.",
    "Unfair Stamp": "If one of yours was Knocked Out in their last turn, both hands are shuffled into the decks: you draw five cards and they draw two.",
    "Secret Box": "Discard three other cards of your hand and take an Item, a Tool, a Supporter and a Stadium out of your deck.",
    "Kieran": "Either switch your Active Pokémon with one on your Bench, or your attacks do 30 more damage to their Active Pokémon ex in this turn.",
}


def _when(card: Card) -> Row | None:
    if card.kind == C.TOOL and card.attacks:
        return None  # Technical Machine: Evolution, which `RULES` explains
    short = card.name.removesuffix(" ex")
    also = [f"why cant i play {short}", f"{short} wont work", f"{short} is grey", f"it wont let me play {short}", f"can i play {short} now", f"{short} does nothing"]
    if card.kind == C.POKEMON:
        if card.stage == 0:
            return None
        also = [f"why cant i put {short} down", f"{short} wont go on", f"it wont let me play {short}", f"can {short} attack right away"]
        rare = f" Or play [Rare Candy] on a [{card.root}] that came in an earlier turn." if card.stage == 2 else ""
        fire = " That way its Ability works too, but not when [Technical Machine: Evolution] takes it out of the deck." if card.ability and card.ability.entry else ""
        an = lambda name: f"an [{name}]" if name[0] in "AEIO" else f"a [{name}]"
        put = f"Put it on {an(card.evolves_from)} that was there before this turn and has not evolved in it.{rare}{fire}" if CARDS.get(card.evolves_from) in SERVED else (
            f"Play [Rare Candy] on {an(card.root)} that came in an earlier turn. No deck here has {card.evolves_from}, which stands between the two.")
        return (card.name, f"When can I evolve into {card.name}?", f"{put} Nobody evolves in their own first turn.",
                f"{short} wont go on my {card.evolves_from}", f"why cant i evolve {card.evolves_from}", f"put {short} on {card.evolves_from}", f"i just put {card.root or card.evolves_from} down", *also)
    does = DOES.get(card.name) or re.sub(r" ?\([^)]*\)| Then, (that player shuffles their|shuffle your) deck\.", "", card.text).strip()
    also += [f"what does {short} do", f"how does {short} work", f"how do i use {short}", f"what does {short} do to me", f"what is {short} for", f"they played {short}"]
    needs = _needs(lambda g: card.can(g, 0) if card.can is not None else None) if "only if" not in card.text and "can't use this card" not in card.text else ""
    ask = f"What does {card.name} do, and when can I play it?"
    if card.kind == C.SUPPORTER:
        when = "It is a Supporter: one a turn, before you attack, and none in the very first turn of the match."
        also += [f"why cant i play {short} after another person", f"{short} after another supporter", f"{short} greyed out", "two supporters in one turn", f"{short} in the first turn"]
    elif card.kind == C.STADIUM:
        when = "It holds for both sides until another Stadium takes its place. You may play one a turn, before you attack, but not onto one of the same name."
        also += [f"how long does {short} stay", f"get rid of {short}", f"{short} was replaced"]
    elif card.kind == C.TOOL:
        when = "Put it on any Pokémon of yours that has no Tool yet, before you attack. It stays until that Pokémon leaves play."
        also += [f"can i take {short} off", f"does {short} stay", f"does {short} stack", f"when does {short} go away"]
    elif card.kind == C.ENERGY:
        return (card.name, f"When can I play {card.name}?", "Once a turn from your hand, onto any Pokémon of yours, in front or on the Bench. Energy that cards and Abilities attach does not count against that.",
                f"why cant i play {short}", f"where does {short} go", f"how do i use {short}")
    else:
        when = "It is an Item: as many a turn as you like, before you attack."
        also += [f"can i play two {short}", f"{short} greyed out", f"is it worth playing {short}"]
    return (card.name, ask, " ".join(filter(None, (does, needs, when))), *also)


def _paid(cost: str) -> str:
    """"two Water and one Energy of any kind"."""
    many = ("no", "one", "two", "three", "four", "five")
    kinds = [f"{many[cost.count(k)]} {TYPES[k]}" for k in dict.fromkeys(cost) if k != "C"]
    if n := cost.count("C"):
        return " and ".join([*kinds, f"{many[n]} Energy of any kind"])
    return f"{' and '.join(kinds)} Energy" if kinds else "no Energy"


def _does(card: Card) -> Row | None:
    """What its attacks need and do, and how much where that is not always the same."""
    short = card.name.removesuffix(" ex")
    if not card.attacks:
        return None
    said = []
    varies = False
    for a in card.attacks:
        more = re.search(r"for each|\bmore damage", a.text)
        varies |= bool(more)
        does = f" and does {a.damage}" if a.damage and not (more and "more damage" not in a.text) else ""
        said.append(f"{a.name} needs {_paid(a.cost)}{does}." + (" " + re.sub(r" ?[(][^)]*[)]", "", a.text) if more or not a.damage else ""))
    if card.ability and re.search(r"\bcosts?\b.*\bless\b", card.ability.text):
        said.append(card.ability.text)
    return (card.name, f"How much damage does {card.name} do?", " ".join(said), f"how strong is {short}", f"{short} damage", f"{short} how much damage", f"{short} attack", f"what does {short} attack with", f"how much energy does {short} need",
            *([f"why did {short} do so much", f"why does {short} do so little"] if varies else []), *(way for a in card.attacks for way in (a.name, f"how much does {a.name} do")))


def _ability(card: Card, a: Ability) -> Row:
    short = card.name.removesuffix(" ex")
    ruled = card.tags & {"ex", "radiant"} and "future" not in card.tags
    off = " It is switched off while [Iron Thorns ex] stands in front, yours or theirs." if ruled else ""
    also = [f"{a.name}", f"how often can i use {a.name}", f"{a.name} does not work", f"why cant i use {a.name}", f"{short} ability wont work", f"{short} red button does nothing", f"{a.name} twice in one turn",
            f"how often can i use {short}", f"{short} every turn", f"two {short} at once"]
    if a.entry is not None:
        says = f"Only when you put it from your hand onto [{card.evolves_from}], or onto [{card.root}] with [Rare Candy]. [Technical Machine: Evolution] takes it out of the deck, and then nothing happens.{off}"
        also += [f"evolved to {short} and got no energy", f"{short} came and nothing happened"]
    elif a.use is None:
        says = ALWAYS[a.name] + (off if a.name != "Initialization" else "")
        also += [f"does {a.name} work on the bench", f"what does {a.name} do"]
    else:
        so = ("As often as you like in your turn." if not a.once else f"Once in your turn, however many {short} you have." if a.shared else "Once in your turn, and each one you have may use its own.")
        does = a.text.split("Knocked Out")[0] if "this Pokémon is Knocked Out" in a.text else ""
        cost = " It Knocks itself Out, and they take a Prize card for it." if does else ""
        says = f"{so} {_needs(lambda g: a.can(g, 0, g.seats[0].active) if a.can is not None else None)}{cost}{off}".replace("  ", " ")
    return (card.name, f"When does the Ability of {card.name} work?", says, *also)


def _beats(card: Card) -> Row:
    short = card.name.removesuffix(" ex")
    said = [f"It has {card.hp} Hit Points and gives {_SO_MANY[card.prizes]} Prize card{'s' if card.prizes > 1 else ''}."]
    strong = [m.name for m in MONS if m.type == card.weak and any(a.damage or a.amount or a.most for a in m.attacks) and m.name != card.name]
    strong.sort(key=lambda n: -CARDS[n].hp)
    if card.weak and strong:
        said.append(f"In front it takes twice the damage from {TYPES[card.weak]} Pokémon: {of(strong, 5, 'and')}.")
        if "Charizard ex" in strong:
            said.append("[Charizard ex] is one of them, though it uses Fire Energy.")
    elif card.weak:
        said.append("Nothing in these decks does double damage to it.")
    else:
        said.append("Nothing does double damage to it.")
    if card.ability is not None and card.ability.name == "Safeguard":
        said.append("Damage from a Pokémon ex does not get through: attack with one that is no ex, put damage counters on it, or bring another one to the front.")
    if "tera" in card.tags:
        said.append("On the Bench no attack damage reaches it, only damage counters do.")
    return (card.name, f"What beats {card.name}?", " ".join(said), *([f"how do i beat {short}", f"how do i stop {short}", f"what do i do against {short}"] if short not in DECKS else []), f"how do i kill {short}", f"how do i knock out {short}", f"what is {short} weak to", f"{short} weakness",
            f"who does double damage to {short}", f"how many prize cards for {short}", f"how many prizes does {short} give", f"how much hp has {short}", f"how many hit points does {short} have", f"how big is {short}", f"how much damage do i need for {short}", f"why did my {short} take double damage")


def _strong(card: Card, weak: list[str]) -> Row:
    short = card.name.removesuffix(" ex")
    by = {letter for a in card.attacks for letter in a.cost if letter != "C"}
    said = f"It is a {TYPES[card.type]} Pokémon" + (f", whatever Energy it uses" if by - {card.type} else "") + f". In front, {of(weak, 6, 'and')} take{'s' if len(weak) == 1 else ''} twice the damage from it."
    return (card.name, f"Against whom does {card.name} do double damage?", said, f"why did {short} do double damage", f"why did {short} do so much damage", f"{short} hit for double", f"what is {short} good against",
            f"what type is {short}")


def _reaches(card: Card) -> Row | None:
    """Whether it can hurt a Pokémon on the Bench, and what keeps it off."""
    short = card.name.removesuffix(" ex")
    hits, spread = [a.name for a in card.attacks if a.anywhere], [a.name for a in card.attacks if a.spread]
    counts = card.ability is not None and card.ability.aims is not None and "of your opponent's Pokémon" in card.ability.text
    if hits:
        says = (f"Yes, {hits[0]} can hit any of them. [Manaphy] on that side keeps it off the Bench. A Tera Pokémon there, such as [Charizard ex], is safe as well.")
    elif spread or counts:
        what = f"{spread[0]} puts damage counters there" if spread else f"{card.ability.name} can put damage counters on any of them"
        says = f"Yes, {what}. Neither [Manaphy] nor being Tera keeps counters off: only [Battle Cage] does."
    else:
        return None
    return (card.name, f"Can {card.name} hurt a Pokémon on the Bench?", says, f"can {short} hit my bench", f"how did {short} hurt my pokemon on the bench", f"protect my bench from {short}",
            f"{short} against manaphy", f"{short} against battle cage", f"does {short} damage tera pokemon on the bench")


def _rests(card: Card) -> Row | None:
    short = card.name.removesuffix(" ex")
    tired = [a.name for a in card.attacks if "During your next turn, this Pokémon can't attack" in a.text]
    if not tired:
        return None
    return (card.name, f"Can {card.name} attack two turns in a row?", f"Not after {tired[0]}: if it stays in front, it rests in your next turn. Once it has gone to the Bench it may attack again, so retreat "
            "and bring it back with [Switch], or attack with another in between.", f"{tired[0]} two turns in a row", f"{tired[0]} twice", f"why cant {short} attack again", f"{short} cant attack this turn",
            f"{short} attacks every turn")


RULES: tuple[Row, ...] = (
    ("Boss's Orders", "What brings one of theirs to the front besides Boss's Orders?", "[Counter Catcher] while you are behind, and [Prime Catcher]. Both are Items, so they work even after you have played a Supporter. "
     "[Iron Bundle] pushes away the one in front, but they choose who comes.", "pull up a pokemon without boss", "already played a supporter and want to pull one up", "get their bench pokemon to the front"),
    ("Switch", "When should I play Switch?", "When the one in front cannot pay to retreat, is Asleep or Paralyzed, or when another can attack this turn. It costs no Energy, and you may still retreat in the same turn.", "keep switch", "switch and retreat in one turn",
     "switch or retreat"),
    ("Technical Machine: Evolution", "How do I use Technical Machine: Evolution?", "Put it on your Pokémon in front, with any one Energy, and attack with it: up to two Pokémon on your Bench evolve from the deck. That is your attack, so your turn is over, and the card is thrown away. "
     "Best in your second turn, to make two [Kirlia] or [Drakloak].", "when can i play technical machine", "how long does technical machine stay", "technical machine in the first turn", "the cd", "what is the disc card", "evolve two at once", "technical machine did nothing", "when does technical machine go away", "can i use tm evolution on the first turn", "tm evolution first turn", "evolution disc ended my turn and now its gone", "where did the evolution disc go", "the evolution card is gone after my attack", "why did technical machine evolution end my turn"),
    ("Rare Candy", "Can I use Rare Candy on a Pokémon I just put down?", "No. The Basic must have been in play since an earlier turn, and it does not work in your first turn. Put the Basic down now and use the candy in your next turn.",
     "rare candy on charmander i just played", "rare candy right away", "skip the stage 1", "do i need the middle one"),
    ("Bravery Charm", "Who can wear Bravery Charm?", "Any Pokémon may hold it, but only a Basic gets the 50 Hit Points. A Basic Pokémon ex counts too, such as [Miraidon ex] or [Iron Hands ex]. When it evolves, the 50 are gone.", "bravery charm on ex", "bravery charm on charizard",
     "bravery charm gone after evolving"),
    ("Sparkling Crystal", "Who should get Sparkling Crystal?", "[Dragapult ex]: Phantom Dive then needs only one Energy, Fire or Psychic. It does nothing for a Pokémon that is not Tera.", "sparkling crystal on dragapult", "crystal which energy", "why does dragapult only need one energy", "phantom dive with one energy", "sparkling crystal for whom", "sparkling crystal on whom", "which pokemon wears the crystal"),
    ("Defiance Band", "Why does Defiance Band do nothing?", "It adds its 30 only while you have more Prize cards left than they do, and only against the one in front.", "defiance band not working", "defiance band no bonus"),
    ("Night Stretcher", "How do I bring back a Pokémon that was Knocked Out?", "With Night Stretcher, which takes it from the discard pile into your hand. It then has to be put down and evolved like any other. [Super Rod] shuffles it into your deck.",
     "revive a pokemon", "get my pokemon back", "can i play a dead pokemon again"),
    ("Electric Generator", "Why did Electric Generator find nothing?", "It looks only at the top five cards of your deck. If no Lightning Energy is among them, you get none, and the cards are shuffled back.", "electric generator gave me no energy", "generator failed"),
    ("Buddy-Buddy Poffin", "Which Pokémon does Buddy-Buddy Poffin find?", "Basic Pokémon with 70 Hit Points or less, two at once, straight onto the Bench: [Charmander], [Frigibax], [Ralts], [Dreepy], [Applin] and other small ones. Not a Pokémon ex. Best in your first turn.", "poffin what can i take", "poffin finds nothing"),
    ("Charmeleon", "Do I need Charmeleon for Charizard ex?", "No. [Rare Candy] puts [Charizard ex] straight onto [Charmander]. Charmeleon is the way without the candy, one turn slower.", "charmeleon or rare candy", "skip charmeleon", "do i need charmeleon"),
    ("Artazon", "How do I use Artazon?", "Press it once in your turn: you take a Basic Pokémon from your deck onto your Bench, but no Pokémon ex and no Radiant one. They may do the same in their turn, whoever played it.", "who can use artazon", "can i use their artazon"),
    ("Energy Switch", "Can I move Energy from the Bench to the front?", "With Energy Switch: it moves one Energy from any of your Pokémon to any other. Your Energy card of the turn is not used up by it.", "move energy to another pokemon", "energy from bench to active", "can i move energy to another pokemon", "can i move energy to dragapult", "energy switch from the bench"),
    ("Mimikyu", "Why does my attack do nothing to Mimikyu?", "No damage from a Pokémon ex gets through to it. Attack with one that is no ex, put damage counters on it, for example with [Dusknoir] or on the Bench with Phantom Dive, or bring another one to the front.",
     "my attack does 0 on mimikyu", "charizard ex against mimikyu", "how do i get past mimikyu", "no damage to mimikyu", "the ghost blocks everything"),
    ("Charizard ex", "How do I get past Mimikyu with Charizard ex?", "Not with its attack: Mimikyu takes no damage from a Pokémon ex. [Radiant Charizard] is no ex, and one Combustion Blast is enough. Or use the Ability of [Dusknoir], attack with [Chi-Yu], or bring another one to the front with [Boss's Orders].", "charizard does no damage to mimikyu"),
    ("Iron Thorns ex", "Why do my Abilities not work?", "[Iron Thorns ex] stands in front, yours or theirs. Then no Pokémon ex and no Radiant Pokémon has its Ability, except Future ones. Knock it Out or bring another one to the front, and they work again.",
     "all my ability buttons are dead", "my red buttons are grey", "abilities switched off", "why is my ability gone", "miraidon ability does not work", "charizard brought no energy"),
    ("Iron Thorns ex", "How do I get Iron Thorns ex out of the front?", "It retreats for four Energy, whatever [Latias ex] says, because it switches her Ability off as well. [Switch] or [Prime Catcher] moves it for nothing.", "iron thorns stuck in front", "iron thorns with latias", "retreat iron thorns"),
    ("Dusknoir", "Who gets the Prize card when Dusknoir blows itself up?", "They take one for Dusknoir. You take yours for whatever its damage counters Knock Out. So use it when it finishes a Pokémon ex, and never while they need only one more Prize card.",
     "dusknoir kills himself", "is cursed blast worth it", "when should i use dusknoir", "dusclops blows up", "dusknoir boom when they have one prize left", "dusknoir on their last prize", "can i lose by using dusknoir"),
    ("Dusknoir", "Does it count double when Dusknoir puts counters on a weak Pokémon?", "No. Damage counters are never doubled and nothing is taken off them. They also get past [Mimikyu], [Manaphy] and Tera. Only [Battle Cage] keeps them off the Bench.", "cursed blast weakness", "dusknoir against mimikyu"),
    ("Dipplin", "Does Dipplin attack again after a Knock Out?", "Yes. They send in another Pokémon first, then you may attack that one too, and you take the Prize cards for both. [Festival Grounds] must be in play the whole time.", "festival first hit kills do i get the second", "second attack after knock out",
     "attack twice festival", "festival lead twice"),
    ("Dipplin", "Why did Dipplin attack only once?", "[Festival Grounds] was not in play when it had attacked. They can play another Stadium in its place, or discard it with the attack of [Chi-Yu]. Between the two attacks you can do nothing else.", "dipplin did not attack twice", "why no second attack"),
    ("Chi-Yu", "Can Chi-Yu get rid of Festival Grounds?", "Yes, if they played it: Scorching Earth discards their Stadium, and they cannot play another in their next turn. A Stadium you played yourself stays.", "remove their stadium", "discard their stadium", "get rid of a stadium"),
    ("Manaphy", "Does Manaphy stop Phantom Dive?", "It stops only damage of attacks on your Bench, such as Moonlight Shuriken of [Radiant Greninja]. Phantom Dive puts damage counters there, and those get through. [Battle Cage] stops them.", "manaphy against dragapult", "why did my bench get hurt with manaphy",
     "manaphy or battle cage"),
    ("Battle Cage", "Battle Cage or Manaphy?", "Battle Cage keeps damage counters off both Benches, those of [Dragapult ex] and [Dusknoir]. Manaphy keeps the damage of attacks off your own Bench, that of [Radiant Greninja]. Neither does the work of the other.", "does battle cage stop damage", "protect my bench"),
    ("Gardevoir ex", "Can Psychic Embrace Knock Out my own Pokémon?", "No. You may use it only on one with more than 20 Hit Points left. It costs that Pokémon 20 each time, and you may go on as long as there is Psychic Energy in your discard pile.", "how often can i do psychic embrace", "psychic embrace before she dies",
     "gardevoir hurts herself", "why did my pokemon lose 20"),
    ("Drifloon", "How do I make Drifloon hit harder?", "Hurt it yourself: each Energy from the Ability of [Gardevoir ex] puts two damage counters on it, and Balloon Blast does 30 for each. [Bravery Charm] lets it hold more.", "drifloon and gardevoir", "drifloon does no damage", "drifloon damage", "drifloon how many counters for a big hit", "drifloon does only 30", "how do i damage my own drifloon"),
    ("Scream Tail", "How do I make Scream Tail hit harder?", "Roaring Scream does 20 for each damage counter on it. Put Energy on it with the Ability of [Gardevoir ex]: each brings two counters. It may hit the Bench as well.", "scream tail does no damage", "scream tail and gardevoir"),
    ("Munkidori", "What is Munkidori good for?", "With a Darkness Energy on it, it takes up to three damage counters from one of yours and puts them on one of theirs, every turn. So it heals your [Gardevoir ex] and finishes what an attack left over.", "munkidori and gardevoir", "darkness energy for whom", "how do i use munkidori"),
    ("Iron Hands ex", "When does Iron Hands ex take an extra Prize card?", "When the damage of Amp You Very Much itself Knocks Out the one in front: a small Pokémon gives two then, a Pokémon ex three. Damage counters or poison do not count.", "extra prize card", "why did they take 2 prizes for a small one",
     "why did they get 3 prizes", "iron hands two prizes how", "iron hands three prizes", "how do i take more prizes with iron hands"),
    ("Latias ex", "Who retreats for nothing with Latias ex?", "All your Basic Pokémon, also Pokémon ex, and she may stay on the Bench for it. Not those that have evolved, and nobody while [Iron Thorns ex] stands in front.", "free retreat", "latias on the bench", "latias free retreat"),
    ("Baxcalibur", "How much Energy can I attach with Baxcalibur?", "All the Water Energy in your hand, one after the other, to any of your Pokémon. Your one Energy card for the turn comes on top.", "attach all my water energy", "more than one energy with baxcalibur"),
    ("Radiant Greninja", "Does Radiant Greninja hit Weakness on the Bench?", "No. Its 90 stay 90 there. In front it does double damage to what is weak to Water. With [Manaphy] on their side it does nothing to the Bench.", "moonlight shuriken weakness"),
    ("Radiant Charizard", "Why does Radiant Charizard need so little Energy?", "Combustion Blast costs one Energy less for each Prize card the other side has taken. After four of them one Fire Energy is enough. Before the first it asks for five.",
     "combustion blast cost", "how much energy does radiant charizard need", "when can radiant charizard attack", "radiant charizard cheap"),
    ("Bloodmoon Ursaluna ex", "Why does Bloodmoon Ursaluna ex need so little Energy?", "Blood Moon costs one Energy less for each Prize card the other side has taken. After four of them one Energy is enough, after five it is free.", "why does the bear only need 1 energy", "blood moon cost", "blood moon for free", "attack with one energy", "ursaluna when is it cheap", "how much energy does ursaluna need", "when can ursaluna attack for free"),
    ("Charizard ex", "Does Charizard ex get stronger when I am behind?", "Yes. Burning Darkness does 30 more for each Prize card the other side has taken. The Energy it needs stays the same.", "why does charizard hit so hard", "charizard 330 damage", "burning darkness damage"),
    ("Mew ex", "What can Mew ex copy?", "Any attack of the Pokémon in front of it, for three Energy of any kind. If that attack makes its user discard or rest, Mew ex does so too.", "genome hacking", "mew copies an attack"),
    ("Thwackey", "How do I use Thwackey?", "Put [Dipplin], [Goldeen] or [Seaking] in front. Then each Thwackey finds any card of your deck, every turn, whether Festival Grounds is in play or not.", "thwackey does nothing", "boom boom groove does not work"),
    ("Iron Bundle", "What happens to Iron Bundle after Hyper Blower?", "It is discarded with everything on it. That is no Knock Out, so they take no Prize card. They choose who comes to the front.", "iron bundle gone", "hyper blower prize card", "do they take a prize when i discard iron bundle"),
    ("#turn", "Can I still attack after changing the Pokémon in front?", "Yes. Retreat once a turn, or play a card like [Switch], and the new one may attack if it has its Energy. Only an attack ends the turn.", "can i still attack after i swap the front guy", "attack after retreating", "retreat and attack in one turn",
     "switch and then attack", "does retreating end my turn"),
    ("#turn", "What if I have only one Pokémon left?", "If it is Knocked Out you lose at once, however many Prize cards are left. Put a Basic on the Bench before you end your turn: from your hand, or with [Nest Ball], [Buddy-Buddy Poffin] or [Ultra Ball].", "only one pokemon left", "my bench is empty",
     "i have no pokemon on the bench", "no basic pokemon in my hand"),
    ("#beginning", "Why can’t I do anything in my first turn?", "Whoever goes first may not attack in that turn, nor play a Supporter. And nobody evolves in their own first turn. Put Pokémon on the Bench and attach an Energy.", "why cant i attack on turn 1", "nothing works in the first turn", "cant evolve in the first turn"),
    ("#damage", "Does damage go away on the Bench?", "No. Damage stays until a card or an Ability heals it, also when the Pokémon evolves. Going to the Bench only ends conditions such as Confused or Poisoned.", "does it heal on the bench", "do pokemon heal between turns", "does evolving heal", "does damage stay when i switch", "is it healed on the bench", "is damage gone next turn", "does my pokemon heal by itself"),
    ("#turn", "Can a Pokémon attack in the turn I put it down?", "Yes, if it stands in front and has its Energy: [Switch] or a retreat brings it there from the Bench. Only evolving has to wait a turn. In the very first turn of the match nobody attacks.", "can it attack right away", "put down and attack",
     "does a new pokemon have to wait", "summoning sickness", "when can i put a pokemon down", "can i attack with it right away", "i just played it can it attack", "why cant my new pokemon attack", "does a fresh pokemon have to wait", "when can my new pokemon attack", "can it attack the turn i play it", "pokemon played this turn cannot attack"),
    ("#turn", "Can a Pokémon on the Bench attack?", "No, only the one in front attacks. Those on the Bench can use their Abilities and be given Energy.", "attack with a benched pokemon", "attack from the bench", "can i attack with one from the bench"),
    ("#evolving", "Can a Pokémon evolve twice in one turn?", "No, once a turn. Only [Rare Candy] goes from the Basic straight to the Stage 2.", "evolve two times", "evolve again this turn"),
    ("#evolving", "What happens to Energy and damage when it evolves?", "Both stay on it, and so does its Tool. Only conditions such as Asleep or Poisoned end.", "energy when i evolve", "is the energy lost when evolving"),
    ("#damage", "Does Weakness count for damage counters?", "No. Counters that a card or an Ability puts on a Pokémon are never doubled, and Resistance takes nothing off them. Weakness counts only for the attack on the one in front.", "are damage counters doubled", "weakness and counters"),
    ("#damage", "Why did my attack do 30 less?", "The Pokémon in front resists your type: that takes 30 off every attack of that type.", "minus 30", "why is there a minus 30", "resistance"),
    ("#retreating", "Can I retreat twice in a turn?", "No, once. But [Switch] and [Prime Catcher] do not count as a retreat, so with them you can change once more.", "retreat again", "how often can i retreat"),
    ("#conditions", "Does poison Knock Out a Pokémon?", "Yes. Poison and burns take Hit Points between turns, and if none are left it is Knocked Out and the other side takes its Prize cards.", "can poison kill", "die from poison"),
    ("#trainers", "Can a Pokémon hold two Tools?", "No, one. It stays until the Pokémon leaves play, and you cannot take it off.", "two tools on one pokemon", "change the tool", "take a tool off"),
    ("#trainers", "Can I use a Stadium that they played?", "Yes. It holds for both sides, whoever played it, and one that is pressed once a turn, such as [Artazon], may be pressed by each of you.", "their stadium", "does the stadium help me too", "how do i use artazon every turn", "how do i use the stadium", "how often can i use the stadium"),
    ("#winning", "What if we both take the last Prize card at the same time?", "Then nobody wins, unless one side has no Pokémon left as well: that side loses.", "both take the last prize", "is it a draw", "tie", "can it be a draw", "what if we both lose at the same time", "can we tie", "is there a tie", "what if both of us are at zero", "both dead at the same time who wins", "nobody won what happened"),
    ("#retreating", "How do I get my Active Pokémon back to the Bench without Energy?", "Play [Switch] or [Prime Catcher]: they cost no Energy. With [Latias ex] in play your Basic Pokémon retreat for nothing. Or give it the Energy of this turn and retreat with that.", "my active pokemon cannot pay to go back",
     "my pokemon is stuck in front", "cannot retreat no energy", "get out of the active spot", "how do i get him out of the front", "can i switch without paying", "switch for free", "how do i swap for free"),
    ("#conditions", "How do I get rid of Confused, Poisoned or Burned?", "Send the Pokémon to the Bench or evolve it, and all of them are gone. A Confused one may retreat; one that is Asleep or Paralyzed needs a card like [Switch]. Playing [Festival Grounds] also takes them off every Pokémon with Energy, and keeps new ones off.", "how do i get rid of confused",
     "how do i cure poison", "remove burn", "heal confusion", "how do i stop the poison"),
    ("#conditions", "Should I attack while Confused?", "A coin decides: on heads the attack works as always, on tails it does nothing to them and 30 damage to your own Pokémon. Retreat first if you can pay for it.", "attack with a confused pokemon", "my attack failed", "why did my pokemon hurt itself", "how does confusion work", "what does confused do"),
    ("#trainers", "Can I play a Supporter and an Item in the same turn?", "Yes: one Supporter, one Stadium, one Energy card, and as many Items and Tools as you like, all before you attack.", "how many cards can i play in a turn", "how many items", "how many trainers", "can i play the same supporter twice", "how do i use a supporter", "two supporters in one turn"),
    # ---- what a first evening asks of the rules
    ("#turn", "Can I do something in their turn?", "Only choose, when you are asked: above all who comes to the front after a Knock Out. You play no card and block nothing in their turn.", "can i play something in their turn", "react to their card", "answer their move", "defend in their turn", "can i react to what they do", "can i do anything while they play", "respond to their card", "can i interrupt them", "what can i do when its not my turn", "do i just watch during their turn", "is there anything to do on the opponents turn"),
    ("#turn", "How many cards do I draw each turn?", "One, as your turn begins. Supporters such as [Professor's Research] and [Iono] bring many more.", "how many cards do i draw", "when do i draw", "one card a turn", "how many cards per turn", "do i draw every turn", "cards each turn", "do i get a new card every turn", "how often do i draw", "do i draw after i attack"),
    ("#damage", "Does the Pokémon I attack hit back?", "No. Only the Pokémon whose turn it is does damage. It strikes in their own turn, if it still stands.", "does the defender hit back", "does my pokemon get hurt when it attacks", "do both get damage", "do i take damage when i attack", "does it hurt me when i attack", "do i take damage when i attack a pokemon", "does the one i attack fight back", "why did my pokemon get hurt when it attacked", "do both pokemons take damage", "who takes damage in a fight"),
    ("#damage", "Can I attack more than once a turn?", "No. One attack, by the Pokémon in front, and it ends your turn. So do everything else first. Only with [Festival Grounds] in play may [Dipplin], [Goldeen] and [Seaking] attack twice.", "attack twice", "second attack this turn", "can two of my pokemon attack", "attack with all my pokemon", "can i attack twice", "how often can i attack", "why only one attack per turn", "can the same pokemon attack again", "how many attacks do i have", "one attack per turn"),
    ("#turn", "Do I have to attack?", "No, you may end your turn without it. But attack whenever you can: most attacks use up nothing, and the damage stays.", "can i end my turn without attacking", "can i skip the attack", "must i attack", "do i have to play all my cards", "can i skip attacking", "is it ok not to attack", "can i just stay back and not attack", "what if i dont attack", "forced to attack"),
    ("#beginning", "How many Pokémon can I have?", "Six: one in front and five on the Bench. For the next one there is room when one of them is Knocked Out.", "how many pokemon can i put down", "is my bench full", "limit of pokemon", "how big is the bench"),
    ("#beginning", "Can I swap cards at the start?", "No. You play with the seven you are dealt. Only a hand with no Basic Pokémon is shuffled back and dealt again.", "which cards should i keep at the start", "bad starting hand", "new hand at the start", "can i put cards back at the start", "mulligan", "can i change my first hand", "my first hand is bad", "redraw at the start", "throw back cards at the beginning", "get new cards at the start", "trade in my opening hand", "good starting hand", "what to keep in the opening hand", "what do i mulligan", "which cards do i want first", "what is a good first hand", "which cards to throw back"),
    ("#evolving", "What is a Stage 2?", "The third card of a line. A Basic such as [Charmander] is put down, a Stage 1 such as [Charmeleon] goes on it in a later turn, and a Stage 2 such as [Charizard ex] on that, one more turn later. [Rare Candy] skips the middle one.", "what is a stage 1", "go from basic to stage 2", "what does stage mean", "how do i get charizard out"),
    ("#evolving", "Can the Pokémon in front evolve too?", "Yes, in front as well as on the Bench. Damage and Energy stay on it, and Poison, Sleep and the like are gone.", "evolve the active pokemon", "evolve the one in front", "can i evolve a hurt pokemon", "does evolving heal poison", "when can the front pokemon evolve"),
    ("#trainers", "Where do used cards go?", "To the discard pile: played Trainers, spent Energy and whoever was Knocked Out, with all that lay on it. You can open both piles and look through them.", "where do my used cards go", "can i look at the discard pile", "where is my knocked out pokemon", "what have they used", "where did my card go after i played it", "what happens to a card i played", "where are my dead pokemons", "card went away after i used it", "what is in the graveyard", "can i see which cards were played", "where is the discard pile", "show me the graveyard", "see what was played already", "look at used cards", "what cards did they use", "can i see their graveyard", "open the discard pile", "how do i see the discard pile", "can i look at their discard pile", "can i discard a card"),
    ("#beginning", "How many copies of a card are in a deck?", "Four at the most, in a deck of 60. Of Basic Energy there can be more.", "how many cards are in a deck", "deck size", "do i have that card twice", "is there another one in my deck", "how many of the same card", "is there a second one of this card in my deck", "do i have another one of these", "duplicates in the deck", "how often is a card in the deck"),
    # ---- what a second evening asks
    ("#turn", "Does an Ability or a Trainer card end my turn?", "No. Only an attack ends it, or your own click on the end of the turn. So use every Ability and play every card you want first, and attack last.", "does the ability end my turn", "does infernal reign end my turn", "can i attack after using an ability", "can i still attack after playing a supporter", "can i play boss and then retreat", "attack after an item", "does playing a card end my turn", "what ends my turn"),
    ("#trainers", "How many Items can I play in a turn?", "As many as you have, one after the other, before you attack. Only of Supporters there is one a turn, of Stadiums one, and of Energy cards one.", "can i use two items in one turn", "two items", "how many trainers per turn", "limit of items", "play several items", "how many cards can i play each turn"),
    ("#damage", "Can I attack a Pokémon on their Bench?", "Only with an attack that says so: Moonlight Shuriken of [Radiant Greninja], Cruel Arrow of [Fezandipiti ex], Roaring Scream of [Scream Tail], and Phantom Dive of [Dragapult ex] puts counters there. Every other attack hits the one in front. [Boss's Orders] brings one of them to the front first.", "can i attack the pokemon on their bench", "hit the bench", "attack behind the active one", "choose which pokemon i attack", "how do i reach their bench", "which attacks hit the bench", "does the bench get hit", "can my bench be hit", "how do i protect my bench", "is the bench safe"),
    ("#energy", "How do I get Energy out of the discard pile?", "[Night Stretcher] puts one card into your hand, [Superior Energy Retrieval] up to four. [Super Rod] shuffles three into your deck. [Gardevoir ex] attaches Psychic Energy straight from there, as often as you like, and Motivate of [Squawkabilly ex] two of any kind.", "energy from the discard pile", "get my energy back", "energy back from the trash", "my energy is all in the discard", "recycle energy", "bring back energy"),
    ("#trainers", "What are Tools good for?", "A Tool stays on one Pokémon and helps it: [Bravery Charm] gives a Basic 50 more Hit Points, [Vitality Band] and [Defiance Band] more damage, [Sparkling Crystal] a cheaper attack. Each Pokémon holds one, and it goes when the Pokémon goes.", "what do the tools do", "what is a tool for", "which tools are there", "who should wear a tool", "do i need tools", "tool cards"),
    ("#evolving", "Can a Pokémon attack in the turn it evolves?", "Yes, if it stands in front and has its Energy. Its damage, Energy and Tool stay on it when it evolves. What must wait a turn is evolving: not in the turn it was put down.", "can i attack with a pokemon i just evolved", "evolve and attack the same turn", "attack right after evolving", "does evolving cost my attack", "just evolved can it attack"),
    ("Iono", "How many cards does Iono give?", "Each side as many as it has Prize cards left: six at the start, two when two are left. The old hands go under the decks, so they are not drawn again soon.", "what does my opponent draw after iono with 2 prizes", "iono with two prizes left", "how many cards do they draw after iono", "iono when they have one prize", "iono late in the match"),
    ("Super Rod", "Do I get the cards of Super Rod into my hand?", "No, they are shuffled into your deck, and you must draw or search them again. [Night Stretcher] gives you one card into your hand at once.", "super rod do i get the cards now", "super rod where do the cards go", "super rod did not give me the card", "super rod hand or deck"),
    ("Chien-Pao ex", "From whom can Chien-Pao ex discard Energy for Hail Blade?", "From any of your Pokémon, those on the Bench too, and as much as you like: 60 damage for each Water Energy. Take it first from those that will not attack any more.", "hail blade energy from the bench", "hail blade throw away energy from the bench too", "does hail blade need energy on chien-pao", "how does hail blade work", "hail blade how much damage"),
    ("Electric Generator", "Can Electric Generator charge the Pokémon in front?", "No, only Lightning Pokémon on your Bench. So play it while your next attacker still sits there, and bring it to the front afterwards.", "generator on my active guy", "electric generator active pokemon", "generator on the front", "where does the energy of the generator go", "electric generator only bench"),
    ("Munkidori", "Does Munkidori need Darkness Energy?", "For its Ability, yes: without one Darkness Energy on it, it cannot move any counters. Its attack Mind Bend needs Psychic Energy instead. [Earthen Vessel] finds the Darkness Energy.", "munkidori without dark energy", "why cant munkidori move counters", "munkidori which energy", "adrena-brain does not work"),
    ("Prime Catcher", "Must I switch my own Pokémon with Prime Catcher?", "Yes, if you have one on the Bench: first you bring one of theirs to the front, and then one of yours goes there too. If the one in front shall attack, play [Boss's Orders] instead.", "prime catcher do i have to switch mine", "prime catcher without switching", "prime catcher both sides", "prime catcher my active went back"),
    ("Dipplin", "How much damage does Do the Wave do with a full Bench?", "20 for each Pokémon on your Bench, so 100 with five. While [Festival Grounds] lies there [Dipplin] may do it twice, for 200 together.", "do the wave how much with full bench", "do the wave damage", "do the wave twice", "dipplin with five on the bench", "how much does dipplin hit for"),
    ("#evolving", "What is a Basic Pokémon?", "One you may put down straight from your hand, such as Charmander or [Miraidon ex]. A Stage 1 is laid on the Basic it names and a Stage 2 on that Stage 1. In front or on the Bench a match always starts with Basics.", "what does basic mean", "what is a stage 1", "which pokemon can i put down",
     "why cant i put this pokemon on the bench", "why cant i play charizard from my hand", "how do i choose my first pokemon", "which pokemon can i start with"),
    ("#turn", "What is the difference between the Active Pokémon and the Bench?", "The Active Pokémon stands in front: only it attacks, and nearly every attack hits it. Up to five wait on the Bench. They can evolve, be given Energy and use most Abilities, and one of them comes to the front when yours is Knocked Out.", "what is the bench",
     "what is the active pokemon", "difference between bench and active", "what is the bench good for", "what does active mean", "what do the pokemon behind do"),
    ("#turn", "Can I have two of the same Pokémon?", "Yes, as many as you draw, in front and on the Bench. Each has its own Energy, damage and Tool.", "same pokemon twice", "two of the same on the bench", "can i play a second one of the same"),
    ("#damage", "How do I see how much damage I will do?", "The white label at an attack says it, with Weakness, Tools and all else already counted. Point at it, and it says how it is made up. A dark label means that the Pokémon cannot attack now.", "how do i know how much damage i will do", "how much damage does my attack do",
     "will my attack knock it out", "how is the damage counted", "is it enough for a knock out"),
    ("#winning", "Which Pokémon give only one Prize card?", "All that have no “ex” in their name, such as [Baxcalibur], [Dipplin] or [Mimikyu]. A Pokémon ex gives two, however little it can do. The two red and white boxes beside the Hit Points say so.", "which pokemon gives only one prize", "why did i only take one prize",
     "how many prize cards for a knock out", "how many prizes do i get", "when do i get two prize cards"),
    ("#turn", "Can I use an Ability from the Bench?", "Yes, nearly all of them work there as well as in front. Only those of [Chien-Pao ex] and [Iron Thorns ex] need the front, and [Iron Bundle] must be on the Bench.", "does an ability work on the bench", "do i have to be active to use an ability", "can i use two abilities in one turn",
     "which abilities work on the bench", "how many abilities can i use in a turn"),
    ("#damage", "Why does their attack do more than mine?", "It may be their type: Weakness doubles it. Some attacks grow, with Energy, with the Bench or with the Prize cards you have taken. A Tool such as [Vitality Band] adds to it. And evolved Pokémon hit harder than Basics.", "why does his attack do more", "why do they hit so hard",
     "why did it do so much damage", "how can they do 300 damage", "why am i knocked out in one hit"),
    ("#winning", "Can I look at my Prize cards?", "No. All twelve lie face down, and you see one only when you take it. So a card you miss may lie there: if a search does not find it in the deck, it does.", "do i see my prize cards", "what is under my prize cards", "is my card among the prizes", "why cant i find my card in the deck",
     "do i have to take a prize card", "when do i take a prize card"),
    ("#trainers", "How do I get rid of a Stadium?", "Play another one with a different name, and the old one is gone, whoever played it. [Chi-Yu] can discard it with an attack.", "how do i remove their stadium", "get rid of the card between us", "how long does a stadium stay", "destroy the stadium", "replace the stadium"),
    ("#evolving", "What does Future mean?", "A word on some Pokémon: [Iron Hands ex], [Iron Thorns ex] and [Iron Bundle]. It does nothing by itself. But the Ability of [Iron Thorns ex] leaves Future Pokémon theirs, and takes it from every other Pokémon ex.", "what is a future pokemon", "what is an ancient card",
     "what does ancient mean", "what does the word future on a card do"),
    ("#energy", "Can I attack without Energy?", "Hardly ever: every attack here costs at least one. But it stays on the Pokémon and pays again in the next turn. [Sparkling Crystal] takes one off for a Tera Pokémon, so Jet Headbutt of [Dragapult ex] is free with it, and Blood Moon of [Bloodmoon Ursaluna ex] costs one less for each Prize card they have taken.", "is there an attack that costs nothing", "attack for free",
     "how many energy do i need", "how many energy does an attack need"),
    ("#energy", "Can I give Energy to a Pokémon on the Bench?", "Yes, to any of yours, in front or on the Bench, and also in the turn you put it down. Those on the Bench are the best place for it once the one in front has enough.", "can i put energy on the bench", "energy for a benched pokemon", "attach energy to the bench",
     "which energy goes on what", "can i put any energy on any pokemon"),
    ("#conditions", "What does a coin decide?", "Who goes first, whether a Pokémon wakes up or stops burning, and whether the attack of a Confused one works. Of the cards here only [Applin] needs one for its attack.", "what does the coin do", "when is a coin flipped", "why is there a coin", "is there luck in it", "why did they flip a coin", "the coin"),
    ("#damage", "Does Weakness count for a Pokémon ex?", "Yes, for every Pokémon in front: an attack of the type it is weak to does double damage. It is the best way through 200 Hit Points and more.", "does weakness work on ex", "are ex pokemon weak too", "how do i beat a pokemon ex", "how do i knock out a pokemon ex",
     "it has 300 hit points how do i beat it"),
    ("#trainers", "Can I take a Pokémon back into my hand?", "No card here does that. You can bring it from the front to the Bench, and there it stays with its damage, its Energy and its Tool until it is Knocked Out.", "can i put a pokemon back into my hand", "can i take energy back", "can i take a tool back", "can i remove my own pokemon", "take a pokemon off the bench"),
)
"""What follows from the rules when two things meet. The test plays each."""


ADVICE: tuple[Row, ...] = (
    ("Boss's Orders", "Should I play Boss's Orders now or keep it?", "Keep it for a turn in which you can Knock Out what you bring to the front: a hurt Pokémon ex, or the last Prize cards you need. Play it early "
     "only for a small one that their whole deck grows from. It is also your one Supporter of the turn.", "use boss now or save it", "when should i use boss's orders", "hold boss's orders", "is it a waste to play boss now"),
    ("Iono", "Iono or Professor's Research?", "Professor's Research when your own hand is poor: it is thrown away, and you draw seven. Iono when they hold many cards or have few Prize cards left: each side draws only as many as it "
     "has Prize cards left.", "which supporter should i play", "iono or professor", "research or iono"),
    ("Iono", "When should I play Iono?", "When they are ahead: with two Prize cards left they draw two cards. When you are ahead yourself it leaves you as few, so first play what you hold.", "save iono for later", "iono now or later", "when is iono good"),
    ("Professor's Research", "What should I do before Professor's Research?", "Play all you can use: put Pokémon down, attach your Energy, play Items. The rest of the hand is thrown away. Pokémon and Energy can come back with "
     "[Super Rod] or [Night Stretcher].", "does professor throw my cards away", "professor now or later", "keep my hand or professor", "should i use professors research if i still have good cards", "i played the professor lady and all my cards are gone"),
    ("Ultra Ball", "What should I throw away for Ultra Ball?", "What you have twice, or cannot use for some turns. Energy in the discard pile is no loss for Gardevoir and Chien-Pao, whose cards bring it back.", "which cards to discard", "what to discard"),
    ("Fezandipiti ex", "Should I put Fezandipiti ex down or keep it?", "Keep it until one of yours was Knocked Out in their last turn. Then put it down and draw three cards at once. On the Bench without use it is two easy Prize cards for them.",
     "put fezandipiti down now", "when should i play fezandipiti", "hold fezandipiti in hand"),
    ("Counter Catcher", "What do I do with Counter Catcher while I am ahead?", "Nothing: it waits. Keep it for a turn after they have taken a Prize card more than you, or throw it away for an [Ultra Ball].", "counter catcher while ahead", "counter catcher useless"),
    ("Unfair Stamp", "When should I play Unfair Stamp?", "In the turn after they Knocked one of yours Out, and best when they hold many cards: they are left with two, and you draw five. Play what you need from your hand first, for it is shuffled away.",
     "unfair stamp now or later", "keep unfair stamp", "unfair stamp when", "best time for unfair stamp"),
    ("Super Rod", "Super Rod or Night Stretcher?", "Night Stretcher puts one card into your hand, to be used at once. Super Rod shuffles up to three into your deck: that is for later, or when your deck runs low.", "get a pokemon back from the discard pile", "bring back a dead pokemon",
     "get energy back from the discard pile"),
    ("Arven", "What should I take with Arven?", "He finds an Item and a Tool. In most decks that is [Rare Candy] or [Buddy-Buddy Poffin] with [Technical Machine: Evolution] or a [Bravery Charm]; with Miraidon an [Electric Generator].", "what do i search with arven", "arven which cards"),
    ("Ultra Ball", "Which Pokémon should I take with Ultra Ball?", "The one your deck is named for, or the piece that is missing under it. In your first turn that is the small Basic it grows from, or [Miraidon ex].", "what do i search for", "which pokemon should i search", "how do i find my main pokemon", "which card should i take with ultra ball"),
    ("Dragapult ex", "Where should I put the damage counters of Phantom Dive?", "Where they Knock something Out, now or together with the next six: not evenly over all. A small Pokémon with 60 Hit Points falls to all six, and with it goes what it would have become.", "six counters all on one or spread",
     "how do i spread the counters", "which bench pokemon should i hit", "phantom dive target"),
    ("Boss's Orders", "Whom should I bring to the front with Boss's Orders?", "One you can Knock Out in this turn: a hurt Pokémon ex, or the small Pokémon their deck grows from, such as [Ralts] or [Frigibax]. If you cannot Knock anything Out, one that costs much to retreat holds them up.", "best target for boss's orders",
     "who should i pull up", "gust effect", "gust target", "who to pull to the front"),
    ("Manaphy", "When should I put Manaphy down?", "As soon as you can when they play Chien-Pao or Miraidon attackers that reach the Bench, above all [Radiant Greninja]. Against the Dragapult deck it does nothing.", "do i need manaphy", "manaphy now"),
    ("Frigibax", "How do I keep Frigibax, Ralts or Dreepy alive?", "Put down two or three at once, so that one is left, and evolve them in your next turn. [Manaphy] keeps [Radiant Greninja] off your Bench, [Battle Cage] the damage counters of [Dragapult ex].", "my frigibax keeps dying", "they always kill my small ones",
     "the computer always kills my ralts", "protect my small pokemon"),
    ("Iron Hands ex", "Miraidon ex or Iron Hands ex: who should get the Energy?", "The one that can attack sooner; both need three. [Miraidon ex] does 220 and then rests a turn. Iron Hands ex does 160 every turn, and with four Energy it takes one Prize card more for what it Knocks Out.", "energy on miraidon or iron hands",
     "who should attack miraidon or iron hands"),
    ("Chien-Pao ex", "How much Energy should Chien-Pao ex throw away?", "Only as much as the Knock Out needs: each does 60. Take it from Pokémon that will not attack any more. It lies in the discard pile then, and [Superior Energy Retrieval] brings up to four back.", "hail blade how many", "chien pao energy gone",
     "do i have to discard the energy"),
    ("Pidgeot ex", "Which should I evolve first, Charizard ex or Pidgeot ex?", "[Charizard ex]: with it in play by your second turn the deck wins most. The first [Rare Candy] belongs to it. Pidgeot ex then finds you any card, every turn.", "pidgeot or charizard", "who gets the rare candy", "is pidgeot worth it", "charizard or pidgeot"),
    ("Kirlia", "Should I evolve every Kirlia into Gardevoir ex?", "No. One [Gardevoir ex] is enough at first. Each Kirlia left draws you two cards every turn.", "evolve kirlia or keep it", "keep kirlia"),
    ("Squawkabilly ex", "Is Squawkabilly ex of any use later on?", "Hardly. Its Ability works only in your first turn, and later it is two easy Prize cards on your Bench. Throw it away for an [Ultra Ball] or leave it in your hand.", "squawkabilly later"),
    ("#turn", "I am behind in Prize cards. What helps?", "[Counter Catcher] works only then, and [Unfair Stamp] after a Knock Out. [Iono] leaves them few cards. [Charizard ex], [Radiant Charizard] and [Bloodmoon Ursaluna ex] get stronger with every Prize card they have taken.", "i am losing what can i do", "how do i come back",
     "they are far ahead", "catch up", "how do i win from behind", "come back from behind", "i am losing", "they have much more than me", "how do i turn this around", "is it lost already", "help i am losing", "they are winning what can i do", "how to survive", "can i still win this", "i am losing what do i do", "i keep losing"),
    ("#beginning", "Should I go first or second?", "Whoever goes first may evolve a turn sooner, but neither attacks nor plays a Supporter in the first turn. Second you may do both at once. So a deck that needs no evolving, such as Miraidon, likes to go second.", "go first or second", "is it better to go first",
     "is it good to go second", "is it bad to go second", "do i want to start", "advantage of going first", "does the second player get something extra", "is starting good", "should i go first or second"),
    ("#energy", "Which Energy is needed in the dashed circles?", "The one whose sign stands in the circle, and any kind where there is a star. Each dashed circle is an Energy that is still missing. When none is left you can attack.", "dotted circles next to the attack", "empty circles beside my attack"),
    ("#energy", "What if I have no Energy?", "Draw or search for it: [Earthen Vessel] and [Crispin] take it out of the deck, [Night Stretcher] and [Superior Energy Retrieval] out of the discard pile. Until then put in front whom you can best lose.", "no energy in my hand", "i draw no energy", "need more energy cards"),
    ("#damage", "Should a hurt Pokémon stay in front?", "Yes if it Knocks theirs Out now, or cannot get away. If another one can attack in this turn, bring the hurt one to the Bench: there most attacks do not reach it, though [Boss's Orders] can bring it back.", "hurt ex stay or go back", "my pokemon is nearly dead",
     "retreat a hurt pokemon", "save my hurt pokemon"),
    ("#damage", "Should I attack even if it does not Knock Out?", "Nearly always. Damage stays, and your turn ends anyway. Hold back only if attacking costs Energy you need, or if the attack makes your Pokémon rest in the turn when it could win.", "is a small attack worth it", "attack or wait", "when is the right time to attack", "when should i attack", "should i attack now", "attack now or wait", "should i wait with the attack", "is it a good time to attack", "how do i know if i should attack", "when is it safe to attack"),
    ("#turn", "Which Pokémon should I put on the Bench first?", "Two of the small one your deck grows from, so that one is left if the other falls. With Miraidon, [Miraidon ex], which brings two more.", "what do i put on the bench first", "who should go on the bench", "first turn what to do"),
    ("#turn", "Is a full Bench bad?", "Hardly: five are the most, and a full one means no room for the next you draw. Leave out a Pokémon ex you do not need, because it is two easy Prize cards for them.", "should i fill my bench", "how many on the bench are good", "is it good to have five pokemon on the bench", "five pokemon on the bench"),
    ("#winning", "Should I go for the Pokémon ex or for the small ones?", "Count the way to your last Prize card: three Knock Outs of a Pokémon ex are enough, or six of small ones. Take what you can Knock Out in this turn, first of all a hurt ex.", "attack the ex or the small one", "who should i knock out first", "which one should i attack"),
    ("#turn", "Will the computer pull a weak Pokémon off my Bench?", "Yes, when it holds a card for it, such as [Boss's Orders]. It likes one it can Knock Out in the same turn, a small one you want to evolve, or a Pokémon ex. Have two of what you cannot do without.",
     "will it go for my bench", "does the computer use boss's orders", "will he pull my charmander", "is my bench safe"),
    ("#turn", "Why does the computer not Knock Out my hurt Pokémon?", "It may lack the Energy, or its Pokémon must rest this turn. If it could and did not, it has found something better: one on your Bench, or leaving one in front that cannot attack. So give the hurt one Energy, or bring it back with [Switch].", "why wont it knock out my hurt charizard",
     "why did the computer not attack", "why does the computer not finish my pokemon", "the computer could have won", "it leaves my damaged pokemon alone"),
    ("#turn", "How many cards are left in my deck?", "The number on the deck at your side says it. Watch it: whoever has no card to draw as the turn begins has lost.", "cards left in my deck", "how big is my deck still", "how many cards do they have left", "where do i see how many cards i have left", "count cards in deck", "how many cards remain", "what is still in my deck", "which cards are left in my deck"),
    ("#winning", "I am ahead. How do I finish it?", "Look for the quickest Prize cards left: a hurt Pokémon ex on their Bench gives two, and [Boss's Orders] brings it to the front. Keep that card for the last turn. And draw no more than you need, for an empty deck loses.", "how do i finish when i am ahead", "how do i end the match", "how do i get the last prize card", "one prize card left", "i am winning how do i close it out", "how do i end the game", "finish them off", "they are almost dead", "how to win from here", "i have more than them what now"),
    ("#beginning", "My only Pokémon is weak. What do I do?", "Put another Basic on the Bench in this turn, whichever you have: if your only Pokémon is Knocked Out you lose at once. [Nest Ball] and [Buddy-Buddy Poffin] fetch one out of the deck.", "my only pokemon is weak", "i have only one pokemon", "bad pokemon in front at the start", "i have no good pokemon"),
    ("#winning", "How long does a match take?", "Most end between the fifth and the eighth turn of each side.", "how many turns does a match take", "how long is a game", "when is it over", "short or long match", "how many turns does a match last", "is it a long game", "when is the game usually over", "how many minutes is a match", "how many rounds until somebody wins"),
    ("#winning", "What is the strongest card?", "None wins alone. In 540 matches of the computer against itself whoever had held a [Professor's Research] won a little more often: a new hand helps in every deck. Of the attackers, best is the one that hits their Weakness.", "what is the best card", "which card is the best", "most powerful card", "which cards are good", "which card wins", "best card", "best card in the game", "which card is op", "which card wins games", "what card should i look for", "top cards"),
    ("#winning", "Which deck is the strongest?", "Dragapult and Festival won 56 of 100 when the computer played against itself, Miraidon 46 and Chien-Pao 42. The others won about half.", "what is the best deck", "which deck wins most", "strongest deck", "are the decks even"),
    ("#turn", "In which order do I do things in my turn?", "First Items and Abilities that search your deck. Then Basics onto the Bench, evolve, give the Energy. Then the Supporter: Professor's Research and Iono take what is left in your hand. Attack last, for an attack ends the turn.", "what should i do first in my turn", "what do i do first", "order of a turn", "when in my turn do i attack"),
    ("Charizard ex", "How do I get Charizard ex out quickly?", "Two [Charmander] on the Bench in your first turn, with [Buddy-Buddy Poffin] or [Nest Ball]. In your second turn [Rare Candy] on one of them, and [Arven] finds the Candy. In play by the second turn it wins about six matches in ten, from the fourth on about four.", "how do i get my charizard out fast", "charizard faster", "charizard on turn two", "quickest way to charizard", "i never get charizard", "charizard comes too late"),
    ("Arven", "Arven or Iono first?", "You may play only one Supporter a turn. [Arven] while you still build up: he finds an Item such as [Rare Candy], and a Tool. [Iono] when they hold many cards or have few Prize cards left, for then they draw few.", "arven or iono", "iono or arven", "which supporter first", "which supporter should i play"),
    ("Irida", "What should I take with Irida?", "[Baxcalibur] and [Rare Candy], if a [Frigibax] lies on your Bench since an earlier turn: that puts Baxcalibur down at once. Before that [Chien-Pao ex] or a second Frigibax, and an Item that finds more.", "irida which item", "what do i search with irida", "irida best cards", "irida rare candy", "which pokemon with irida"),
    ("#winning", "My deck is almost empty. What do I do?", "Stop drawing more than you must: leave [Professor's Research] and drawing Abilities alone. [Super Rod] shuffles three cards back in, and that is up to three turns more. Whoever cannot draw as the turn begins has lost, so go for the last Prize cards.", "my deck is almost empty what now", "deck running low", "i am running out of cards", "few cards left in my deck", "red number on my deck what do i do", "do i lose without cards"),
    ("#damage", "Which attack should I use?", "The one that Knocks Out. If neither does, the one with more damage, for damage stays. Unless it throws away Energy you need, or makes the Pokémon rest in the turn when it could win.", "it has two attacks which one", "first or second attack", "which attack is better", "is the bigger attack always better"),
    ("#retreating", "They only stand there with a wall in front. What do I do?", "Bring another one to the front: [Boss's Orders] and [Prime Catcher] do it, and [Counter Catcher] while you are behind. Against [Mimikyu] attack with a Pokémon that is no ex. Or hit the Bench with [Dragapult ex] or [Radiant Greninja].",
     "what do i do when they have a wall in front", "how do i get past the pokemon in front", "how do i get at the ones on the bench", "i cannot hurt the one in front", "they hide behind one pokemon", "how do i hit the weak ones behind"),
    ("#winning", "How do I win faster?", "Attack every turn, from the second on, and always have the next attacker ready on the Bench with Energy. Go for Pokémon ex: three Knock Outs of them are six Prize cards. [Boss's Orders] fetches a hurt one from the Bench.", "how do i take prize cards faster", "how do i get more prize cards",
     "it takes too long to win", "what is the quickest way to win", "what is the best start"),
)
"""Which of two, and now or later: out of the guides of the decks and the matches counted for them (`src/table/guides/pokemon`)."""


WHEN = {
    "Arven": "As early as you may: he brings [Rare Candy] or [Buddy-Buddy Poffin], and [Technical Machine: Evolution] with it. Later take what finishes the turn, such as a [Night Stretcher].",
    "Professor's Research": "When your hand is poor, or when you have played all you can use: the rest is thrown away and you draw seven. If the hand is good, keep it and play another Supporter.",
    "Irida": "In your first turns: she finds [Baxcalibur] and the [Rare Candy] that brings it down. Later take [Superior Energy Retrieval] when your Energy lies in the discard pile.",
    "Crispin": "When [Dragapult ex] lacks both kinds of Energy: one comes into your hand and the other goes onto a Pokémon at once, besides the one you attach yourself. So it can attack a turn earlier.",
    "Black Belt's Training": "In the turn in which 40 more damage Knocks Out the Pokémon ex in front of you. With [Dipplin], which attacks twice, it counts for both attacks.",
    "Buddy-Buddy Poffin": "In your first turn if you can, while there is room for two: two of the small ones your deck grows from. Late in the match there is seldom one left to find.",
    "Nest Ball": "In your first turns, for the Basic that is still missing on your Bench. With the Miraidon deck that is [Miraidon ex], which brings two more.",
    "Rare Candy": "In your second turn if you can: the small one must have been there before that, and the Stage 2 must be in your hand. Do not spend the first one on [Pidgeot ex] or [Dusknoir].",
    "Super Rod": "Late, when several you need again lie in the discard pile or your deck runs low. For one card at once [Night Stretcher] is better.",
    "Night Stretcher": "When one card in the discard pile lets you attack or evolve in this turn: a Pokémon that was Knocked Out, or an Energy card. It comes into your hand at once.",
    "Counter Catcher": "While you are behind in Prize cards, in a turn in which you can Knock Out the one it brings to the front. It is no Supporter, so you may play one besides.",
    "Superior Energy Retrieval": "Once four Water Energy lie in the discard pile, with [Baxcalibur] in play: it brings them into your hand and you attach all four at once.",
    "Electric Generator": "In your first two turns, after [Miraidon ex] has put Lightning Pokémon on the Bench: the Energy goes only there. Later it still helps to charge the next attacker.",
    "Earthen Vessel": "When you lack an Energy card and hold one card you do not need: it finds two. With the Gardevoir deck it brings the Darkness Energy for [Munkidori].",
    "Bug Catching Set": "In any early turn, before you choose your Supporter: it costs you nothing and may find two Grass Pokémon or Energy among the top seven.",
    "Energy Switch": "In the turn in which one Energy is missing for the attack and one on your Bench has it to spare.",
    "Prime Catcher": "In the turn in which it wins you a Knock Out that counts, such as a hurt Pokémon ex or the last Prize cards. There is only one in your deck. It also brings your own out of the front without paying.",
    "Secret Box": "When you hold three cards you can do without: it finds four that you choose. Psychic Energy is the best to throw away, for [Gardevoir ex] takes it out of the discard pile.",
    "Hyper Aroma": "When two or three small ones of yours can evolve now: it finds [Dipplin] and [Thwackey] for all of them. There is only one in your deck.",
    "Defiance Band": "On the one that attacks, once you are behind in Prize cards: it then does 30 more to the one in front. While you are level or ahead it does nothing.",
    "Bravery Charm": "On a Basic Pokémon that stands in front or will soon, such as [Iron Thorns ex] or [Mimikyu]: 50 more Hit Points. If it evolves, the Charm does nothing any more.",
    "Vitality Band": "On [Dipplin] or [Seaking], when 10 more makes the Knock Out: with [Festival Grounds] it counts for both attacks.",
    "Artazon": "Early: once a turn it finds a Basic Pokémon that is no ex and puts it on your Bench. It serves them as well, so use it yourself in the turn you play it.",
    "Festival Grounds": "In the turn in which [Dipplin], [Goldeen] or [Seaking] attacks, for only with it do they attack twice. Hold a second one, for they will put another Stadium in its place.",
    "Battle Cage": "Against Dragapult before its first Phantom Dive, and against [Dusknoir] and [Munkidori]: no damage counters reach the Bench while it is in play. It keeps yours off theirs as well.",
    "Technical Machine: Evolution": "In your second turn, with two on the Bench that can evolve, when you have no better attack: both evolve at once. It is an attack, so it ends your turn.",
    "Mew ex": "When your hand is nearly empty: once a turn you draw until you hold three cards. As long as your hand is full, keep it, because on the Bench it is two easy Prize cards.",
    "Radiant Greninja": "Early, for two cards a turn in exchange for one Energy card. Attack with it when two of theirs have 90 Hit Points or less left: it hits both, on the Bench too.",
    "Iron Bundle": "In the turn in which you want the one in front of you gone, before you attack: they choose who comes. After that Iron Bundle is gone too, without a Prize card.",
    "Radiant Charizard": "When they have taken two or three Prize cards: it does 250 and gives only one Prize card, and it Knocks Out [Mimikyu], which your Pokémon ex cannot hurt. After it attacked it rests a turn.",
    "Bloodmoon Ursaluna ex": "Late: when they have taken four Prize cards it attacks for one Energy, and for nothing after five. It does 240 and then rests a turn.",
    "Chi-Yu": "In the first turns in front, while your [Charmander] wait on the Bench: it attacks for one Energy and gives only one Prize card. It also throws out their Stadium.",
    "Raikou": "When you do not want to give two Prize cards at once. With four Lightning Energy in play it does 120 for two Energy.",
    "Iron Thorns ex": "In front by the end of your second turn, but use Tandem Unit of [Miraidon ex] before that, for it silences your own Pokémon ex as well.",
    "Latias ex": "When your Pokémon in front would have to pay much to retreat: with it in play all your Basic Pokémon retreat for nothing.",
    "Mimikyu": "In front from the start, against decks that attack with Pokémon ex: they cannot hurt it, and your [Kirlia] have time to draw cards.",
    "Munkidori": "As soon as you have a Darkness Energy for it: every turn it takes three damage counters off one of yours and puts them on one of theirs.",
}
"""When a card is best, out of the guides of the decks (`src/table/guides/pokemon`)."""


def about() -> Iterator[Row]:
    weak = {letter: [m.name for m in sorted(MONS, key=lambda m: -m.hp) if m.weak == letter] for letter in {m.weak for m in MONS}}
    for card in SERVED:
        if row := _when(card):
            yield row
        if card.kind != C.POKEMON:
            continue
        if card.ability is not None:
            yield _ability(card, card.ability)
        yield _beats(card)
        if prey := [n for n in weak.get(card.type, ()) if n != card.name]:
            if any(a.damage or a.amount or a.most for a in card.attacks):
                yield _strong(card, prey)
        yield from filter(None, (_does(card), _reaches(card), _rests(card)))
    mons = {name for name in WHEN if CARDS[name].kind == C.POKEMON}
    yield from when({k: v for k, v in WHEN.items() if k in mons}, "when do i put {} down", "should i bench {}", "is {} good")
    yield from when({k: v for k, v in WHEN.items() if k not in mons}, "who gets {}", "{} on whom", "is {} good")
    yield from (*RULES, *ADVICE)
