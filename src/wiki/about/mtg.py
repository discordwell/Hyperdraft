"""What people ask about the cards of Magic's eight decks while they play. `tests/wiki/about/test_about_mtg.py` plays it.

Whom a burn spell may hit, what a spell counters, which lands a Verge needs and who is an outlaw is read out of the cards'
own text and types for all of them alike; the rest is written by hand.
"""
from __future__ import annotations

import re

from src.ai.mtg import registry
from src.cards import ALL_CARDS
from src.table.games.mtg import DECKS
from src.wiki.about import Row, in_general, listed
from src.wiki.magic_asks import played_when, price

OUTLAWS = ("Assassin", "Mercenary", "Pirate", "Rogue", "Warlock")
_COLOUR = {"W": "white", "U": "blue", "B": "black", "R": "red", "G": "green"}
_IN = {key: list(dict.fromkeys(registry.deck_list(key))) for key in DECKS}
_ALL = list(dict.fromkeys(n for names in _IN.values() for n in names))


def _subtypes(name: str) -> set[str]:
    return ALL_CARDS[name].characteristics.subtypes


# --------------------------------------------------------------------------------------- what the cards themselves say

#: A spell that deals damage and does nothing else worth a question: what stands beside whom it may hit.
_BURNS = {
    "Shock": "It deals 2 damage, best early to a creature that gives them mana or grows. Damage in one turn adds up, so a second spell brings down a larger one.",
    "Lightning Strike": "It deals 3 damage. Keep it for a creature that blocks well, and for the player from about 8 life on.",
    "Lightning Helix": "It deals 3 damage, and you gain 3 life whomever it hits.",
    "Sear": "It deals 4 damage. A planeswalker loses that much loyalty.",
    "Firebending Lesson": "It deals 2 damage, or 5 if you pay 4 more.",
    "Combustion Technique": "It deals 2 damage, and 1 more for each Lesson that already lies in your graveyard. What dies by it is exiled.",
}


def burnt(name: str) -> str:
    """Whom it may hit: "any target", "target creature or planeswalker" or "target creature", as its text says."""
    return re.search(r"any target|target creature(?: or planeswalker)?", ALL_CARDS[name].text)[0]


def _burn(name: str) -> Row:
    whom = {"any target": "Yes. It may hit a player, a creature or a planeswalker.", "target creature or planeswalker": "No, only a creature or a planeswalker.",
            "target creature": "No, only a creature."}[burnt(name)]
    return (name, f"Can I aim {name} at the player?", f"{whom} {_BURNS[name]}", f"{name} on the player", f"can {name} hit a creature",
            f"what can {name} hit", f"how much damage does {name} do", f"{name} now or keep it", f"when should i use {name}")


_COUNTERS = {
    "Disdainful Stroke": ("A spell that costs 4 or more.", "Keep it for their large creatures."),
    "Spell Snare": ("A spell that costs exactly 2, such as Badgermole Cub or No More Lies.", "Nothing else, so do not wait for it with a weak hand."),
    "Negate": ("A spell that is no creature: an instant, a sorcery, an artifact, an enchantment or a planeswalker.", "Keep it for what stays when their creatures die."),
}


def _counter(name: str) -> Row:
    what, more = _COUNTERS[name]
    cost = " What counts is the printed cost: Quantum Riddler counts 5, also when it is cast for 2 with warp." if "mana value" in ALL_CARDS[name].text else ""
    return (name, f"What can {name} counter?", f"{what}{cost} It can be cast only while such a spell of theirs waits to happen. {more}", f"when should I use {name}", f"{name} on a creature", f"{name} and warp",
            f"why cant i cast {name}", f"{name} wont play", f"what does {name} cost")


#: What must be there before a spell can be cast: it aims at something. None but these aim as they are cast.
NEEDS = {
    "Sear": "a creature or planeswalker to aim it at", "Bitter Triumph": "a creature or planeswalker to aim it at", "The End": "a creature or planeswalker to aim it at",
    "Requiting Hex": "a creature that costs 2 or less", "Shoot the Sheriff": "a creature that is no outlaw", "Maelstrom Pulse": "something on the table that is no land",
    "Combustion Technique": "a creature to aim it at", "Firebending Lesson": "a creature to aim it at", "Get Lost": "a creature, enchantment or planeswalker to aim it at",
}
#: Whose cost is more, or less, than what is printed in the corner.
_COSTS = {
    "Bitter Triumph": "You also throw away a card or pay 3 life for it.", "The End": "With 5 life or less it costs you 2 less.", "Sapling Nursery": "It costs 1 less for each Forest you have.",
    "Insatiable Avarice": "On top of that you pay for each of its two lines you choose, and one you must: 2 more for the first, two black for the second.",
    "Three Steps Ahead": "On top of that you pay for each of its three lines you choose, and one you must.",
}


def spells() -> list[str]:
    return [n for n in _ALL if ALL_CARDS[n].mana_cost and n not in _COUNTERS]


def quick(name: str) -> bool:
    return any(t.name == "INSTANT" for t in ALL_CARDS[name].characteristics.types) or re.search(r"^Flash\b", ALL_CARDS[name].text or "", re.M) is not None


def _play(name: str) -> Row:
    text = ALL_CARDS[name].text or ""
    warp, half = re.search(r"^Warp ((?:\{.+?\})+)", text, re.M), re.search(r"Adventure — (.+?) ((?:\{.+?\})+)", text)
    more = [_COSTS[name]] if name in _COSTS else []
    if warp:
        more.append(f"With warp it costs only {price(warp[1])}, and leaves at the end of the turn.")
    when = "Cast it at any time, in their turn too." if name == "Three Steps Ahead" else played_when(quick(name), "a spell" if re.match(r"Counter target", text) else "")
    if name in NEEDS:
        when += f" There must be {NEEDS[name]}."
    if half:
        when += f" Its other half, {half[1]}, costs {price(half[2])}, and can be cast at any time."
    return (name, f"Why can’t I play {name}?", " ".join([f"It costs {price(ALL_CARDS[name].mana_cost)}.", *more, when]), f"{name} wont play", f"cant cast {name}", f"what does {name} cost", f"what mana for {name}", f"dragging {name} does nothing")


def verge(name: str) -> tuple[str, str, tuple[str, str]]:
    """The colour it always gives, the one it gives only sometimes, and the two kinds of land it then wants."""
    first, second, a, b = re.search(r"Add \{(.)\}\.\n\{T\}: Add \{(.)\}\. Activate only if you control an? (\w+) or an? (\w+)", ALL_CARDS[name].text).groups()
    return first, second, (a, b)


def _verge(name: str) -> Row:
    first, second, kinds = verge(name)
    beside = [n for key in _IN for n in _IN[key] if name in _IN[key] and _subtypes(n) & set(kinds) and n not in kinds]
    others = list(dict.fromkeys(beside))[:3]
    return (name, f"Why does {name} give only {_COLOUR[first]} mana?", f"For {_COLOUR[second]} you need {'an' if kinds[0] == 'Island' else 'a'} {kinds[0]} or {'an' if kinds[1] == 'Island' else 'a'} {kinds[1]} beside it. "
            f"{listed(others)} {'count' if len(others) > 1 else 'counts'} as one too: what matters is the kind that stands on the land. It never comes tapped.",
            f"{name} no {_COLOUR[second]} mana", f"{name} second colour")


def _paid(name: str) -> Row:
    kinds = sorted(_subtypes(name))
    return (name, f"Pay 2 life for {name}?", f"Only if you need its mana this turn, or if a Verge or another card waits for it. Otherwise let it come tapped, best in a turn in which you have no use for it. It counts as {listed(kinds)}, but it is not a basic land.",
            f"{name} 2 life", f"{name} tapped or pay")


def _early(name: str) -> Row:
    return (name, f"Why does {name} come tapped?", "You have three other lands or more. With two or fewer it comes ready, so lay it in your first three turns, and before your basic lands.", f"{name} tapped", f"when should i lay {name}")


def outlaws() -> list[str]:
    return [n for n in _ALL if _subtypes(n) & set(OUTLAWS)]


# --------------------------------------------------------------------------------------- what takes each of them away

#: The least burn that brings down so much toughness.
ENOUGH = {1: "Shock", 2: "Shock", 3: "Lightning Strike", 4: "Sear"}
#: What there is to mind about a creature besides its size.
_MIND = {
    "Hexing Squelcher": "Aiming at it costs you 2 life, and at each other creature of theirs too, so it goes first.",
    "The Unagi of Kyoshi Island": "Aiming at it costs you 4 mana more, or your spell is countered. Day of Judgment and Ultima aim at nobody.",
    "Ouroboroid": "Kill it at once: at each attack of theirs it makes all their creatures bigger, and those counters stay.",
    "Badgermole Cub": "Kill it early: it gives them mana. The land it woke stays.", "Llanowar Elves": "Kill it in the first turns or not at all: later the mana it gives matters little.",
    "Bristly Bill, Spine Sower": "Kill it early: with each land of theirs a creature grows.", "Sazh's Chocobo": "Kill it early: it grows with each land of theirs, and that stays.",
    "Deep-Cavern Bat": "When it is gone, you get back the card it took.",
    "Nova Hellkite": "Cast with warp it leaves by itself at the end of the turn, so spend nothing on it then.",
    "Quantum Riddler": "Cast with warp it leaves by itself at the end of the turn, so spend nothing on it then.",
    "Mightform Harmonizer": "Cast with warp it leaves by itself at the end of the turn. Otherwise kill it before their next land doubles something.",
    "Craterhoof Behemoth": "What it gave the others stays to the end of that turn all the same. So kill the small ones before it comes, for it counts them.",
    "Qarsi Revenant": "In their graveyard it can still make another creature strong, so The End, which exiles it, is best.",
    "Doomsday Excruciator": "It gives them a card more each turn, so do not wait.",
    "Demon Wall": "Without a counter on it it cannot attack, so you can leave it alone.",
    "Keen-Eyed Curator": "With four kinds of cards exiled it is a 7/7, so kill it early.",
}


def creatures() -> list[str]:
    return [n for n in _ALL if any(t.name == "CREATURE" for t in ALL_CARDS[n].characteristics.types)]


def takes(name: str) -> list[str]:
    """The spells that take one creature away, whatever its toughness, and may be aimed at this one."""
    small = sum(int(s) if s.isdigit() else 1 for s in re.findall(r"\{(.+?)\}", ALL_CARDS[name].mana_cost)) <= 2
    return ["Bitter Triumph", "Get Lost", *(["Requiting Hex"] if small else []), *(["Shoot the Sheriff"] if name not in outlaws() else [])]


def _beat(name: str) -> Row:
    c, text = ALL_CARDS[name].characteristics, ALL_CARDS[name].text or ""
    first = text.split("\n")[0].lower()
    says = [f"It is a {c.power}/{c.toughness}" + (f": {ENOUGH[c.toughness]} is enough for it, and so {'are' if len(takes(name)) > 1 else 'is'} {listed(takes(name))}." if c.toughness in ENOUGH else
                                                  f", too large for most burn. Use {listed(takes(name), 'or')}.")]
    if name in outlaws():
        says.append("Shoot the Sheriff does not get it, because it is an outlaw.")
    if any(t.name == "ARTIFACT" for t in c.types):
        says.append("Vivien Reid destroys it too, because it is an artifact.")
    if re.match(r"flying", first):
        says.append("Vivien Reid destroys it too, because it flies, and only a creature with flying or reach can block it.")
    elif re.search(r"^menace", text, re.I | re.M):
        says.append("It takes two creatures to block it.")
    elif c.toughness >= 4 and name not in _MIND:
        says.append("Or block it with two together.")
    if name in _MIND:
        says.append(_MIND[name])
    return (name, f"How do I beat {name}?", " ".join(says), f"how do i get rid of {name}", f"what kills {name}", f"how do i kill {name}", f"what removes {name}", f"how do i stop {name}", f"how do i block {name}")


def _rid(name: str) -> Row:
    """Of an enchantment."""
    small = len(re.findall(r"\{[WUBRG]\}", ALL_CARDS[name].mana_cost)) == 1 and "{2}" not in ALL_CARDS[name].mana_cost
    by = ["Get Lost", "Maelstrom Pulse", "Aang's Iceberg", "Vivien Reid", *(["Seam Rip"] if small else [])]
    back = " What it took comes back then." if "until this enchantment leaves" in ALL_CARDS[name].text else " The Treefolk that are there stay." if name == "Sapling Nursery" else ""
    return (name, f"How do I get rid of {name}?", f"With {listed([n for n in by if n != name], 'or')}. Marang River Regent sends it back to their hand, and Negate stops it while it is cast. What kills creatures does nothing to it.{back}",
            f"what destroys {name}", f"how do i beat {name}", f"how do i stop {name}")


# ------------------------------------------------------------------------------------------------ and by hand

def about() -> list[Row]:
    return in_general([
        *(_play(n) for n in spells()), *(_burn(n) for n in _BURNS), *(_counter(n) for n in _COUNTERS), *(_verge(n) for n in _ALL if n.endswith(" Verge")),
        *(_paid(n) for n in _ALL if "you may pay 2 life" in (ALL_CARDS[n].text or "") and _subtypes(n)),
        *(_early(n) for n in _ALL if "unless you control two or fewer other lands" in (ALL_CARDS[n].text or "")),
        *(_beat(n) for n in creatures()), *(_rid(n) for n in _ALL if any(t.name == "ENCHANTMENT" for t in ALL_CARDS[n].characteristics.types)),
        ("Vivien Reid", "How do I get rid of Vivien Reid?", "Attack her: each point of damage takes 1 of her loyalty, and at 0 she is gone. Sear takes 4 at once. Bitter Triumph, Get Lost, The End and Maelstrom Pulse take her away whole.",
         "how do i beat vivien reid", "what stops vivien reid", "what kills vivien reid"),

        # red
        ("Hired Claw", "Does Hired Claw deal its damage when it stays home?", "Yes. As soon as one Lizard of yours attacks, each Hired Claw deals 1 damage to the opponent, whether it attacks itself or not. When they have lost life this turn, "
         "you may pay 2 once a turn for a +1/+1 counter on it.",
         "does the second claw shoot too if it stays home", "two hired claws", "hired claw damage without attacking", "why did i lose 1 life when they attacked"),
        ("Burnout Bashtronaut", "Why does Burnout Bashtronaut hit for twice its power?", "Its owner has a speed of 4, the yellow arrows at the flag, and that gives it double strike: it deals its damage twice, once before the others and once with them. "
         "It also gets +1/+0 for each 2 mana its owner pays. Only two creatures together can block it.",
         "goblin says 2/1 but hits for 4", "goblin hits twice", "bashtronaut max speed", "how do i block burnout bashtronaut"),
        ("Burnout Bashtronaut", "How does my speed go up?", "It begins at 1 when Burnout Bashtronaut comes. Once in each of your own turns it goes up by 1 when the other side loses life, to 4 at most. "
         "Damage you do in their turn does not count for it. The yellow arrows at the flag show it.",
         "shocked him in his turn but speed didnt go up", "my speed did not go up", "how do i get to max speed", "speed is still 1", "what is speed"),
        ("Burst Lightning", "Burst Lightning for 2 damage, or later for 4?", "Now, if 2 damage kills a creature that hurts you or gives them mana. With five lands it deals 4, to the player too. So keep it late in a match, or when they are nearly dead.",
         "burst lightning for 2 now or keep it till 5 lands", "burst lightning kicker", "can burst lightning hit the player", "should i wait with burst lightning", "burst lightning now or keep it"),
        ("Hexing Squelcher", "Does Hexing Squelcher stop their counterspells?", "Yes. Hexing Squelcher cannot be countered, and while it is on the table none of your spells can. So cast it before the expensive ones. Whoever aims at a creature of yours also pays 2 life for it, or nothing happens.",
         "blue player counters everything does squelcher stop that", "how do i stop them from countering", "against counterspells", "squelcher ward 2 life"),
        ("Nova Hellkite", "Nova Hellkite with warp for 3, or wait for 5 mana?", "For 3 it attacks at once for 4, deals 1 damage to a creature and leaves at the end of the turn. On a later turn you cast it out of exile for 5: then it stays, and deals its 1 damage again. So with 3 mana it is mostly right to begin with warp.",
         "warp the dragon or wait", "nova hellkite left at the end of the turn", "nova hellkite for 3", "cast the dragon again from exile"),
        ("Sunspine Lynx", "Why did my own Sunspine Lynx hurt me?", "As it comes, each player takes 1 damage for each land of theirs that is not basic, you too: Soulstone Sanctuary counts, a Mountain does not. Basic are only Plains, Island, Swamp, Mountain and Forest themselves. "
         "A land that has only become a Swamp, such as Multiversal Passage, still counts.",
         "my lynx hurt me", "sunspine lynx damage lands", "what are nonbasic lands", "lynx and multiversal passage", "a land that became a swamp and sunspine lynx"),
        ("Sunspine Lynx", "Can anybody gain life while Sunspine Lynx is there?", "No, neither they nor you. Lifelink, Lightning Helix and Food give nothing then. The damage itself is dealt as always. When it leaves the table, life can be gained again.",
         "lynx on table can his lifelink guy still heal", "why cant i gain life", "my life does not go up", "lifelink does not work"),
        ("Tersa Lightshatter", "Which cards should I throw away with Tersa Lightshatter?", "Lands you do not need any more, and spells you cannot use: up to two, and you draw as many. They help later: with seven cards in your graveyard each attack gives you one of them at random, to play this turn.",
         "tersa discard", "tersa attack card from graveyard"),

        # white, and white and blue
        ("Aang's Iceberg", "How do I get back what Aang's Iceberg took?", "Destroy the Iceberg, with Get Lost or Maelstrom Pulse for example: then the card comes back as if it had just been cast. A token is gone for good. Your own Iceberg you can cast in their turn, when their attacker is on its way.",
         "iceberg took my creature", "when should i cast aangs iceberg", "iceberg on a token", "sacrifice the iceberg"),
        ("Day of Judgment", "What does Day of Judgment leave standing?", "Everything that is no creature: lands, artifacts, enchantments and planeswalkers. All creatures die, yours too. A land that earthbend has made a creature dies as well, but comes back at once, tapped and as an ordinary land.",
         "day of judgment and my walking forest is the land lost", "does day of judgment kill lands", "what survives a board wipe", "day of judgment my own creatures", "do i lose my land when all creatures are destroyed"),
        ("Day of Judgment", "Day of Judgment now, or wait one more turn?", "Now, when they have two good creatures more than you, or when their next attack would leave you nearly dead. Wait when you survive that attack well and they will probably add another creature. Never cast a creature of your own right before it.",
         "wipe the board now or wait one more turn", "when should i destroy all creatures", "kill everything now or later"),
        ("Get Lost", "What can Get Lost destroy?", "A creature, an enchantment or a planeswalker, in their turn too. No artifact, and no land unless it is a creature at that moment. They get two Maps for it, so do not spend it on something small.",
         "get lost on a land", "get lost now or keep it", "why did they get two maps"),
        ("Seam Rip", "What can Seam Rip take?", "Anything of theirs that costs 2 or less, but no land. A token costs nothing, so it can take one. What counts is the cost printed on the card: Quantum Riddler counts 5, also when they cast it for 2 with warp. When Seam Rip is destroyed, the card comes back.",
         "he warped the riddler for 2 can seam rip take it", "seam rip on a warped creature", "seam rip on a token", "how do i get my card back from seam rip", "does warp change the mana value"),
        ("Stock Up", "When should I cast Stock Up?", "In a turn when nothing of theirs needs an answer. It costs 3 mana and can be cast only in your own turn, so you may lack that mana for a counterspell in theirs. A hand of nothing but lands is mended by it.",
         "stock up now or a creature", "stock up on turn three"),
        ("Stock Up", "Does Stock Up count as drawing cards?", "No. You look at the top five, take two into your hand and put the rest under your library. So The Unagi of Kyoshi Island gives them nothing for it, and Quantum Riddler gives you no third one. With a nearly empty library leave it: it takes two cards more.",
         "stock up", "stock up which cards"),
        ("No More Lies", "How do I play around No More Lies?", "Keep 3 mana more than your spell costs. When No More Lies takes effect you are asked for 3, and if you pay, your spell happens. If you do not, it is exiled. Hexing Squelcher makes all your spells safe from it.",
         "how to play around no more lies", "no more lies pay 3", "they counter everything i cast", "beat no more lies"),

        # blue
        ("Marang River Regent", "Marang River Regent as a creature, or Coil and Catch?", "Coil and Catch while you need lands or answers: for 4 mana you draw three cards and throw one away, in their turn too. The card is not lost by that, it goes back into your library. "
         "With 6 mana cast the creature: up to two other things that are no lands go back to their owners’ hands.",
         "coil and catch", "marang river regent second half", "regent sends back two cards", "can regent return my own card"),
        ("Quantum Riddler", "Quantum Riddler with warp, or wait for 5 mana?", "With warp as soon as 2 mana are left over: you draw a card, and it goes into exile at the end of the turn. On a later turn you cast it from there for 5, draw again and keep it. It has no haste, so with warp it does not attack. "
         "With one card or none in your hand you draw one more each time.",
         "warp the riddler now or wait", "riddler warp", "why did i draw two cards with quantum riddler", "quantum riddler left"),
        ("The Unagi of Kyoshi Island", "When do I draw two cards for The Unagi of Kyoshi Island?", "When they draw their second card in one turn, whoever’s turn it is. The card at the start of their turn is the first. It has flash, so cast it in their turn, after an attacker is on its way for example. Whoever aims at it pays 4 more.",
         "unagi draw", "unagi flash", "why did they draw two cards"),
        ("Three Steps Ahead", "Can I choose several lines of Three Steps Ahead?", "Yes, as many as you can pay for, and at least one. Countering a spell costs 3 in all, drawing two cards 3, copying a creature 4. With 5 mana you counter and draw.",
         "three steps ahead cost", "three steps ahead counter and draw", "spree more than one"),
        ("Consult the Star Charts", "When should I cast Consult the Star Charts?", "At the end of their turn, when nothing needed an answer. You see as many cards as you have lands and take one, so it gets better later. For 2 mana more you take two.",
         "consult the star charts how many cards", "star charts kicker"),
        ("Gran-Gran", "When do I draw with Gran-Gran?", "Each time she becomes tapped, so when she attacks: you draw a card and throw one away. She is a 1/2, so attack when they have no good blocker. With three Lessons in your graveyard your spells that are no creatures cost 1 less.",
         "gran gran draw", "gran gran attack", "why are my spells cheaper"),
        ("Stormchaser's Talent", "What do the levels of Stormchaser's Talent give?", "It brings an Otter as it comes. For 4 mana it reaches level 2 and gives you back an instant or a sorcery from your graveyard. For 6 more it reaches level 3: each of those spells then brings another Otter. One level after the other, in your main phase.",
         "stormchasers talent level up", "talent level 2", "how do i raise the level"),

        # several colours
        ("Jeskai Revelation", "What can Jeskai Revelation send back?", "A creature, a land or anything else on the table, and also a spell that is just being cast, even one that cannot be countered. They can cast it again later. A token is gone for good. In their turn it is best against an expensive creature.",
         "jeskai revelation on a spell", "jeskai revelation in their turn", "revelation on my own card"),
        ("Maelstrom Pulse", "What does Maelstrom Pulse destroy?", "One thing that is no land, and everything else with the same name, yours too. So it takes all Treefolk or all Otters at once.",
         "maelstrom pulse tokens", "maelstrom pulse my own", "get rid of many tokens"),

        # black
        ("Bitter Triumph", "Bitter Triumph: throw a card away, or pay 3 life?", "Throw a card away when you hold one you do not need, such as a land too many, or Qarsi Revenant, which still works from the graveyard. Pay life when every card counts and your life is high. It destroys any creature or planeswalker.",
         "bitter triumph discard or life", "bitter triumph cost"),
        ("Deep-Cavern Bat", "Do I get my card back from Deep-Cavern Bat?", "Yes, into your hand, as soon as the Bat leaves the table. It is a 1/1, so any damage spell is enough. It cannot take a land. With your own Bat take the card that would stop you next turn.",
         "bat took my card do i get it back if i shock it", "the bat stole a card from my hand", "which card should i take with the bat", "my card is under the bat"),
        ("Demon Wall", "How can Demon Wall attack?", "It needs a counter on it, of any kind. For 6 mana it puts two +1/+1 counters on itself. It is cheaper with a Map, when the card it shows is no land, or with the -1/-1 counter of Requiting Hex. Two creatures together are needed to block it.",
         "demon wall cant attack", "demon wall counter", "attack with a defender"),
        ("Qarsi Revenant", "What can Qarsi Revenant do in the graveyard?", "In your main phase you exile it from there for 3 mana, and a creature gets flying, deathtouch and lifelink for good. So it is a good card to throw away, and killing it is not the end of it.",
         "renew", "qarsi revenant graveyard", "qarsi revenant died"),
        ("Requiting Hex", "Should I put the -1/-1 counter for Requiting Hex?", "Only if a creature of yours bears it: one with toughness 1 dies by it. For it you gain 2 life. Demon Wall can attack after that, because any counter will do. Requiting Hex destroys a creature whose printed cost is 2 or less, so also a token.",
         "requiting hex blight", "requiting hex on my own creature", "what can requiting hex kill", "requiting hex on a warped creature"),
        ("Shoot the Sheriff", "Which creatures can Shoot the Sheriff not kill?", f"Outlaws: Assassins, Mercenaries, Pirates, Rogues and Warlocks. In these decks that is only {listed(outlaws())}, and Soulstone Sanctuary once it is a creature, because it is of every kind.",
         "shoot the sheriff outlaw", "why cant i aim shoot the sheriff at it"),
        ("The End", "When does The End cost less?", "It costs 2 and not 4 once you have 5 life or less. It exiles a creature or a planeswalker, and every card of that name out of their graveyard, hand and library. For each one out of their hand they draw a card.",
         "the end cheaper", "the end exiles all copies"),
        ("Unholy Annex", "Why do I lose 2 life every turn?", "Unholy Annex: at the end of each of your turns you draw a card and lose 2 life. With a Demon on your side they lose 2 and you gain 2. Demon Wall is one, and Ritual Chamber, the other half, brings a 6/6 Demon for 5 mana.",
         "unholy annex life", "annex takes my life", "ritual chamber", "demon with unholy annex"),
        ("Deadly Cover-Up", "What do I get for the evidence at Deadly Cover-Up?", "It destroys all creatures in any case. When you exile cards worth 6 mana from your graveyard, you also choose a card in theirs, and all cards of that name go from their hand, their graveyard and their library.",
         "deadly cover up evidence", "is deadly cover up better with evidence"),
        ("Doomsday Excruciator", "How long do I live after Doomsday Excruciator?", "Each library has six cards left, so you can draw six more times and lose with the seventh. Draw nothing extra. Its owner draws one more each turn while it is there, so their library is empty first: survive until then, or kill it, a 6/6 that flies.",
         "demon left me 6 cards in library how long do i have", "only 6 cards in my library", "doomsday excruciator who loses first", "my library is nearly empty what now"),
        ("Harvester of Misery", "Does Harvester of Misery hit my own creatures?", "Yes, all others get -2/-2 for this turn, on both sides, and whoever has 2 toughness or less dies. Or throw it away for 2 mana: then only one creature gets -2/-2, in their turn too.",
         "harvester of misery discard", "harvester kills my own"),
        ("Insatiable Avarice", "Who should draw the three cards of Insatiable Avarice?", "You mostly: three cards for 3 life. Let them draw when 3 life is all they have left, or when their library has fewer than three cards. For 5 mana you do both lines: the card you search is then the first of the three.",
         "insatiable avarice on the opponent", "insatiable avarice both lines", "kill them with insatiable avarice"),

        # green
        ("Badgermole Cub", "Why does one elf give two mana?", "Badgermole Cub is there: whenever its owner taps a creature for mana, one green mana more comes. That counts for a land too, once earthbend has made it a creature. Kill the Cub, and it is over.",
         "why did one elf give him 2 mana", "too much mana from one creature", "badgermole cub mana", "how do they have so much mana"),
        ("Llanowar Elves", "Is Llanowar Elves worth a kill spell?", "Early, yes: it gives one mana every turn, so their large creatures come a turn sooner. A cheap spell like Shock is right for it. Once they have five lands, keep the spell for what hits you.",
         "his elf is too small to matter should i kill it", "kill the mana elf", "should i shock the elf", "kill the small creature that gives mana"),
        ("Bristly Bill, Spine Sower", "When should I pay 5 mana for Bristly Bill, Spine Sower?", "When several +1/+1 counters lie on your side: every creature of yours gets as many again. Each land you get gives one counter, to any creature you choose. So put them on one that attacks, and double before the attack.",
         "bristly bill double", "bristly bill counters"),
        ("Earthbender Ascension", "When does Earthbender Ascension start to give counters?", "With the fourth land, and the one it fetches as it comes is the first. From then on each land gives a creature of yours a +1/+1 counter, and trample for this turn. So lay the land before you attack.",
         "earthbender ascension quest counters", "how many lands for earthbender ascension"),
        ("Fecund Greenshell", "Which creatures bring a card with Fecund Greenshell?", "Those of yours whose toughness is greater than their power as they come, Fecund Greenshell itself too. If the top card of your library is a land, you may put it on the table, otherwise it goes to your hand. "
         "Every 3/4 Treefolk of Sapling Nursery counts, and so do Icetill Explorer and Sazh's Chocobo.",
         "fecund greenshell draw", "greenshell ten lands"),
        ("Icetill Explorer", "Which lands can I lay with Icetill Explorer?", "Two in each of your turns, from your hand or your graveyard. So Fabled Passage can be used and laid again every turn. Each land puts the top card of your library into your graveyard: look at your library late in the match.",
         "icetill explorer two lands", "play a land from the graveyard", "icetill explorer mill"),
        ("Mightform Harmonizer", "Do two lands in one turn double twice with Mightform Harmonizer?", "Yes. Each land doubles the power as it is at that moment: 4 becomes 8, then 16, until the end of the turn. Fabled Passage gives two lands. So here you lay your land before the attack.",
         "2 lands in one turn does harmonizer double twice", "harmonizer double power", "why is their creature so strong suddenly", "harmonizer and fabled passage"),
        ("Sapling Nursery", "How much does Sapling Nursery cost?", "8, and 1 less for each Forest you have, but at least the two green ones. So with six Forests it costs 2. Then each land you get brings a 3/4 Treefolk, which can also block what flies.",
         "sapling nursery cheaper", "sapling nursery treefolk"),
        ("Sazh's Chocobo", "Does Fabled Passage count once or twice for Sazh's Chocobo?", "Twice: once as you lay it, and once more as the land comes that you fetch with it. It gets a counter each time, and the counters stay.",
         "fabled passage counts as one or two for the chocobo", "chocobo two counters", "sazhs chocobo grow"),
        ("Vivien Reid", "What should I do first with Vivien Reid?", "Destroy what hurts you, if it flies or is an artifact or an enchantment: that costs 3 of her 5 loyalty. Otherwise take the first line each turn, for a creature or a land. Keep a blocker, because they can attack her.",
         "vivien reid which line", "vivien minus 3"),
        ("Craterhoof Behemoth", "How much does Craterhoof Behemoth give?", "Each of your creatures gets +1/+1 for every creature you have, itself counted, and trample, for this turn. With five it is +5/+5 each, often enough to win. So cast it before you attack. Nature's Rhythm fetches it with 8 for X.",
         "craterhoof behemoth attack", "when do i cast craterhoof"),
        ("Formidable Speaker", "What is Formidable Speaker good for?", "As it comes you may throw a card away and take any creature out of your library. Later you pay 1 and tap it to untap something else: Llanowar Elves for more mana, or a creature that attacked, so that it can block.",
         "formidable speaker untap", "formidable speaker which creature"),
        ("Gene Pollinator", "How does Gene Pollinator give mana?", "You tap it and one more thing of yours that is not tapped: 1 mana of any colour. The other may be a creature that came this turn, Gene Pollinator itself may not.",
         "gene pollinator tap another", "gene pollinator does not work"),
        ("Keen-Eyed Curator", "When does Keen-Eyed Curator get +4/+4?", "Once four kinds of cards are exiled with it, for example a creature, a land, an instant and a sorcery. For 1 mana it takes a card out of any graveyard, theirs too. That also stops what they still wanted to use from there.",
         "keen eyed curator graveyard", "curator exile"),
        ("Nature's Rhythm", "How much should I pay for X in Nature's Rhythm?", "As much as the creature costs that you want: 4 for Ouroboroid, 8 for Craterhoof Behemoth. It comes straight onto the table. From your graveyard you can cast it once more with four green signs, and a creature you tap for it pays as much as its power.",
         "natures rhythm x", "natures rhythm from the graveyard", "natures rhythm harmonize"),
        ("Ouroboroid", "When do the counters of Ouroboroid come?", "At the start of your attack in each of your turns, also in the turn it came. Each creature of yours gets as many +1/+1 counters as Ouroboroid has power: 1, next turn 2, then 4. The counters stay when it dies. So kill it before their attack.",
         "ouroboroid counters", "ouroboroid makes everything huge", "cast ouroboroid before the attack"),
        ("Spider Manifestation", "When does Spider Manifestation untap?", "Whenever you cast a spell that costs 4 or more. So tap it for that spell, and it gives mana once more in the same turn, or stands ready to block. It blocks what flies.",
         "spider manifestation mana twice",),
        ("Sentinel of the Nameless City", "When does Sentinel of the Nameless City bring a Map?", "As it comes, and again with each attack. It has vigilance, so it attacks and can still block in their turn. With a Map you make it stronger, or find a land: pay 1 in your main phase.",
         "sentinel map", "sentinel of the nameless city attack"),
        ("Analyze the Pollen", "What does Analyze the Pollen find?", "A basic land. When you also exile cards worth 8 mana from your graveyard, any creature or land you like.",
         "analyze the pollen evidence"),
        ("Iroh's Demonstration", "Which line of Iroh's Demonstration should I take?", "1 damage to each of their creatures, when several with toughness 1 stand there: elves, Otters, bats. Otherwise 4 damage to one creature. It hits only creatures, in your own turn.",
         "irohs demonstration",),

        # gold and large
        ("Ultima", "What does Ultima do besides destroying?", "It ends your turn on the spot, so attack and lay your land before. All artifacts and creatures are destroyed. Enchantments, planeswalkers and lands stay, unless they are creatures.",
         "ultima ends the turn", "ultima my turn is over"),
        ("Ugin, Eye of the Storms", "How do I get rid of Ugin, Eye of the Storms?", "Get Lost, Maelstrom Pulse, Bitter Triumph or The End is enough. Or attack him: he begins with 7 loyalty, and each damage takes 1. Countering him does not save what he exiles, for that happens as he is cast. He takes only what has a colour, so no ordinary land.",
         "ugin exiled my card", "beat ugin", "how do i kill ugin", "how do i beat ugin", "ugin 7 loyalty", "what can ugin take"),

        # lands
        ("Fabled Passage", "When does the land from Fabled Passage come ready?", "When you have four lands or more with it. Otherwise it comes tapped. For cards that count lands coming to you it counts twice.",
         "fabled passage land tapped", "fabled passage four lands"),
        ("Soulstone Sanctuary", "Does Soulstone Sanctuary stay a creature?", "Yes. Once you have paid 4, it is a 3/3 for good and still gives mana, but it now dies like a creature. It has vigilance, so after an attack it can still block or give mana. It is of every kind, so it counts as a Lizard and as a Demon.",
         "soulstone sanctuary creature", "soulstone sanctuary end of turn", "soulstone sanctuary lizard"),
        *((name, f"How do I attack with {name}?", f"Pay {cost}, and until the end of the turn it is a creature that can attack, if it came in an earlier turn. {gives} It is tapped by the attack, so take the mana from other lands. In their turn you can do it too, to block.",
           f"{name} attack", f"{name} creature", f"when should i use {name}")
          for name, cost, gives in (
              ("Restless Anchorage", 3, "It is a 2/3 that flies, and each attack brings you a Map."),
              ("Restless Cottage", 4, "It is a 4/4, and each attack brings a Food and exiles a card from a graveyard."),
              ("Restless Reef", 4, "It is a 4/4 with deathtouch, and each attack puts four cards of a library into the graveyard, which wins matches when libraries are small."))),
        ("Demolition Field", "What can Demolition Field destroy?", "A land of theirs that is not basic, such as Restless Reef or Soulstone Sanctuary. It costs 2 and Demolition Field itself. Then both of you may fetch a basic land, so neither has fewer.",
         "demolition field", "destroy a land"),
        *((name, f"What does the choice as {name} comes mean?", f"{name} shows you the top card of your library. Leave it there if you want to draw it next, otherwise put it into your graveyard. "
           f"The land comes tapped, so lay it in a turn in which you need no mana from it. It counts as {listed(sorted(_subtypes(name)))}, but it is not a basic land.",
           f"{name} top card", f"{name} surveil", f"when should i lay {name}")
          for name in _ALL if "Land" in str(ALL_CARDS[name].characteristics.types).title() and "surveil 1" in ALL_CARDS[name].text),
        ("Mistrise Village", "How do I use Mistrise Village against a counterspell?", "Pay a blue mana and tap it, before you cast: the next spell you cast this turn cannot be countered. So it costs you two lands more.",
         "mistrise village", "my spell cannot be countered"),
        ("Multiversal Passage", "Is Multiversal Passage a basic land?", "No. It has the kind you choose, so a Verge counts it, but it is still not basic: Sunspine Lynx deals damage for it, and Demolition Field can destroy it. Choose the colour you lack.",
         "multiversal passage which type", "multiversal passage"),
        ("Ba Sing Se", "Can a land I wake with Ba Sing Se attack at once?", "Yes, it has haste. It still gives mana, but not in the turn in which it attacks. When it dies or is exiled it comes back as an ordinary land. Returned to your hand it does not.",
         "ba sing se earthbend", "attack with a land"),
        ("Escape Tunnel", "What is Escape Tunnel good for?", "Early it fetches a basic land, which counts once more for everything that counts lands. Late you give it up so that a creature with power 2 or less cannot be blocked. Power you add after that is no longer looked at.",
         "escape tunnel cant be blocked"),

        # about no one card
        ("Promising Vein", "When should I use Promising Vein?", "When you have a card with landfall. Lay it, pay 1 and give it up: a basic land comes out of your library, tapped, and that counts as a second land this turn. By itself it gives no coloured mana.",
         "does promising vein count as landfall", "promising vein now or later", "sacrifice promising vein"),
        ("Agna Qel'a", "When should I use Agna Qel'a?", "When 3 more mana are left over, in their turn too: you draw a card and then throw one away, a land you do not need for example. It comes tapped unless you have a basic land, so lay an Island or a Mountain first.",
         "why does agna qela enter tapped", "agna qela discard what", "draw a card with agna qela"),
        ("#cards", "Are tokens real creatures?", "A creature token is: it attacks, blocks and dies like any other, and in the turn it comes it can attack only with haste. When it leaves the table it is gone for good, so sent back to a hand it is as good as dead.",
         "do tokens count as creatures", "can i block with a token", "what is a token", "what happens to a token in my hand", "can a token attack"),
        ("#cards", "Which lands count for landfall?", "Every land that comes onto your side of the table: the one you lay, one a card fetches out of your library, and one that comes back after earthbend. "
         "So with Fabled Passage it happens twice in a turn. A land that goes to your hand does not count, and neither does one of theirs.",
         "what triggers landfall", "landfall twice in one turn", "does a fetched land count", "how do i get more landfall"),
        ("#cards", "What happens to a land that earthbend has woken?", "It is a land and a creature with haste: if it is not tapped it can attack at once, and it still gives mana. When it dies or is exiled it comes back tapped, as an "
         "ordinary land. Sent back to your hand it stays there, and you have to lay it again.",
         "he put my land creature back in my hand why doesnt it come back", "my land became a creature", "my woken land died", "is my land lost", "do i lose a land that was a creature", "my forest is a creature"),
        ("#cards", "Can I kill a land that has become a creature?", "Yes, as long as it is one. Restless Reef and the other Restless lands are creatures only until the end of the turn, so use an instant when they attack "
         "you. Soulstone Sanctuary stays one, so any spell for creatures will do. A land woken by earthbend comes back when it dies.",
         "can i kill the land that turns into a monster", "how do i stop restless reef", "kill a land creature", "destroy a land that attacks me"),
        ("#cards", "What do I do with a Map?", "Pay 1 in your main phase and give it up: a creature of yours explores. You see the top card of your library. A land goes to your hand. Otherwise the creature gets a +1/+1 "
         "counter, and you say whether the card stays on top or goes to your graveyard.",
         "how do i use a map token", "what does explore do", "what is the map for"),
        ("#cards", "Why did the Otter or the Monk grow?", "They have prowess: each spell of its owner that is no creature gives +1/+1 until the end of the turn. So attack first and cast such a spell after they have chosen "
         "their blocks.",
         "why did the otter grow", "monk got bigger", "how does prowess work", "tokens with the star sign"),
        ("#cards", "How do I get rid of an enchantment or an artifact?", "An enchantment with Get Lost, Maelstrom Pulse, Vivien Reid or Aang's Iceberg, and one that costs 2 or less with Seam Rip. An artifact with all of these but Get Lost, "
         "or with Ultima. While they cast it, Negate stops either.",
         "how do i get rid of an enchantment", "destroy an enchantment", "how do i destroy an artifact", "remove an artifact", "my kill spell cannot hit the enchantment"),
        ("#cards", "Where did this token come from?", "A Map from Sentinel of the Nameless City, Restless Anchorage, or Get Lost, which gives two to whoever lost the card. An Otter from Stormchaser's Talent, two Monks from Jeskai Revelation, "
         "a Treefolk from Sapling Nursery with each land, the 6/6 Demon from Unholy Annex once its second door is open, and Food from Restless Cottage. Three Steps Ahead can make a copy of a creature or an artifact.",
         "which card makes the otter", "where do the monks come from", "where does the treefolk come from", "where does the demon come from", "what made this token", "why do they have a map"),
        ("#fight", "Attack the planeswalker or the player?", "The planeswalker, when your attack brings its loyalty to 0 or close to it, because it helps them every turn. The player, when that wins this turn or the "
         "next. You may send some creatures at one and some at the other.",
         "attack ugin or his face", "attack vivien or the player", "should i attack the planeswalker", "hit the planeswalker or go for the player"),
    ])
