"""What people ask about the cards of the cube, while they draft and while they play. `tests/wiki/about/test_about_draft.py` plays it.

How good a card is, and what it goes with, is read out of what the drafters know (`ratings.json`, `plans.py`) for every card
alike; whom a spell may hit, and who is hurt in a fight a card makes, out of the cards' own text. The rest is written by hand.
"""
from __future__ import annotations

import re

from src.ai.draft.drafter import COLOURS, RATINGS
from src.cards.cube import CUBE
from src.cards.cube.plans import GIVES, PLANS, WANTS
from src.engine.draft_core import CARDS
from src.wiki.about import Row, in_general, listed
from src.wiki.magic_asks import played_when, price

_COLOUR = {"W": "white", "U": "blue", "B": "black", "R": "red", "G": "green"}

NINJAS = tuple(n for n in CUBE if "Ninjutsu {" in CARDS[n].text)
GROWING = tuple(n for n in CUBE if "\nEvolve" in f"\n{CARDS[n].text}")
#: What does something as it dies, and is better exiled or sent back.
DYING = tuple(n for n in CUBE if re.search(r"^When (this creature|\w+)( enters or)? dies", CARDS[n].text, re.M) and CARDS[n].creature)

# --------------------------------------------------------------------------------------- how good a card is

#: The cube from the card with which decks have won most often to the one with which they have won least.
RANKED = sorted(CUBE, key=lambda n: (-RATINGS[n], n))
BEST, BETTER, SOUND = 36, 84, 180       # of 240: the first few, the better third, and all but the last quarter
#: What a card asks for, in the order in which one says it.
_WANTED = {
    "gain": "cards that gain life", "sneak": "attackers that are hard to block", "spell": "cheap instants and sorceries",
    "counter": "creatures with +1/+1 counters", "enters": "creatures that do something as they arrive", "altar": "cards that let you sacrifice",
    "fodder": "small creatures you can spare", "dig": "cards that fill your graveyard", "big": "creatures with power 4 or more", "tokens": "many small creatures",
}


def rank(name: str) -> int:
    return RANKED.index(name)


def partners(name: str) -> tuple[str, list[str]]:
    """What the card asks for, and the best three that give it; or "" and the best three that ask for what it gives. All of them
    can be in one deck of two colours with it."""
    # A name with a comma or an "and" in it cannot be read in a list of names.
    plain = [n for n in RANKED if n != name and "," not in n and " and " not in n]
    for tag, says in _WANTED.items():
        giving = [n for n in plain if tag in GIVES.get(n, ()) and len(set(COLOURS[n]) | set(COLOURS[name])) <= 2]
        if tag in WANTS.get(name, ()) and len(giving) >= 3:
            return says, giving[:3]
    gives = set(GIVES.get(name, ()))
    asking = [n for n in plain if gives & set(WANTS.get(n, ())) and len(set(COLOURS[n]) | set(COLOURS[name])) <= 2]
    # First those that live on it: they ask for nothing else, and do not bring it themselves.
    return "", sorted(asking, key=lambda n: (bool(gives & set(GIVES.get(n, ()))), len(WANTS[n])))[:3]


def _take(name: str) -> Row:
    colours, at, (wants, with_) = [_COLOUR[c] for c in COLOURS[name]], rank(name), partners(name)
    of = listed(colours) if colours else ""
    if at < BEST:
        says = f"Yes, early. Few cards here win more often, so it is worth playing {of} for." if len(colours) == 1 else f"Yes, as soon as you play {of}: few cards here win more often."
    elif at < BETTER:
        says = f"Yes, {f'if you play {of}' if of else 'whatever you play'}. Decks that drew it have won more often than most."
    elif at < SOUND:
        says = f"{f'If you play {of} and' if of else 'If'} nothing stronger is in the pack. It is a sound card, no more."
    else:
        says = "Late, when little else is left. Decks that drew it have won less often than others."
    if with_:
        says += f" It wants {wants}, such as {listed(with_)}." if wants else f" It goes well with {listed(with_)}."
    return (name, f"Should I take {name}?", says, f"is {name} good", f"how good is {name}", f"{name} or another card", f"what goes well with {name}")


# --------------------------------------------------------------------------------------- when a card can be cast

#: What must be there before a card can be cast, in other words than the card's own.
_NEEDS = {
    "Target creature you control": "a creature of yours", "Target creature": "a creature to aim it at", "Target nonland permanent": "something on the table that is no land",
    "Target nonwhite creature": "a creature that is not white", "Target nonblack creature": "a creature that is not black", "Target spell": "", "Target creature spell": "",
    "Target attacking creature": "a creature that attacks", "Target creature that costs 2 or less (4 if something of yours left)":
    "a creature that costs 2 or less, or up to 4 when something of yours has left the table this turn",
    "A creature card that costs 3 or less in your graveyard": "a creature that costs 3 or less in your graveyard",
    "A creature card in your graveyard": "two creatures in your graveyard, and one on the table to give up for them", "A creature card in a graveyard": "a creature in one of the two graveyards",
    "+1/+1 counter on up to two creatures": "",
}


def quick(name: str) -> bool:
    return "Instant" in CARDS[name].types or "flash" in CARDS[name].kw


def needs(name: str) -> str:
    """What it must have on the table or in a graveyard: a spell that aims at something is not cast without it."""
    card = CARDS[name]
    if card.aura:
        return "a creature to put it on"
    first = [m.specs for m in card.modes or ()]
    if card.pay:
        return "a creature of yours to give up for it"
    if not first or not all(first) or first[0][0].players:
        return ""
    if len(first[0]) == 2 and "opponent" in first[0][1].label:
        return "a creature of yours and one of theirs"
    label = first[0][0].label
    what = label.removeprefix("Target ")
    return _NEEDS[label] if label in _NEEDS else f"{'an' if what[0] in 'aeiou' else 'a'} {what}"


def _play(name: str) -> Row:
    answers = [m.specs[0].label for m in CARDS[name].modes or () if m.specs and m.specs[0].where == "stack"]
    when = played_when(quick(name), answers[0] if answers else "")
    there = f" There must be {needs(name)}." if needs(name) else ""
    less = ", less 1 for each card you exile from your graveyard" if CARDS[name].delve else ""
    return (name, f"Why can’t I play {name}?", f"It costs {price(CARDS[name].printed_cost)}{less}. {when}{there}", f"{name} wont play", f"cant cast {name}", f"what does {name} cost", f"what mana for {name}")


# --------------------------------------------------------------------------------------- whom a card may hit

#: Spells that deal damage: what stands beside whom they may hit.
_BURNS = {
    "Lightning Bolt": "It deals 3 damage. Early it is best for a creature that would hurt you for many turns.",
    "Burst Lightning": "It deals 2 damage, or 4 if you pay 4 more.",
    "Arc Trail": "It deals 2 damage to one and 1 to another, so it often kills two small creatures.",
    "Banefire": "It deals as much damage as you pay for X. With 5 or more for X it cannot be countered.",
    "Electrolyze": "It deals 2 damage to one, or 1 each to two, and you draw a card.",
    "Fling": "It deals as much damage as the creature you give up for it has power. So use it when that creature is about to die anyway.",
    "Lightning Helix": "It deals 3 damage, and you gain 3 life whomever it hits.",
    "Flame Slash": "It deals 4 damage, and only in your own turn.",
    "Sunlance": "It deals 3 damage to a creature that is not white, and only in your own turn.",
}


def burnt(name: str) -> bool:
    """Whether it may hit a player."""
    return "any target" in CARDS[name].text or "or two targets" in CARDS[name].text


def _burn(name: str) -> Row:
    return (name, f"Can I aim {name} at the player?", f"{'Yes, at a player or at a creature.' if burnt(name) else 'No, only at a creature.'} {_BURNS[name]}",
            f"{name} on the player", f"what can {name} hit", f"how much damage does {name} do")


#: Cards that take a creature away, but not every one: whom they spare, and what one does then.
_SPARES = {
    "Doom Blade": ("Black creatures, and those of two colours when one of them is black.", "Everything else it destroys, however large."),
    "Throat Slitter": ("Black creatures, and those of two colours when one of them is black.", "It destroys one each time its damage reaches the player."),
    "Fatal Push": ("Creatures that cost more than 2.", "In a turn in which something of yours has left the table it takes one that costs up to 4: a creature that died, a Clue you used, an attacker you swapped for a ninja. A token costs nothing."),
    "Sunlance": ("White creatures, and those of two colours when one of them is white.", "It deals 3 damage, so what has more toughness lives."),
    "Valorous Stance": ("Creatures with a toughness below 4.", "Its other line saves a creature of yours from damage or from a spell that destroys it."),
    "Selesnya Charm": ("Creatures with a power below 5.", "It exiles, so nothing comes back. Its other lines bring a 2/2 Knight, or +2/+2 and trample for the turn."),
    "Claim the Firstborn": ("Creatures that cost more than 3.", "A token costs nothing, so you may borrow it."),
    "Putrefy": ("No creature: any one will do, and an artifact too.", "What regenerates cannot save itself."),
    "Terminate": ("No creature: any one will do.", "What regenerates cannot save itself."),
    "Condemn": ("Creatures that are not attacking.", "So keep a white land unused in their turn and wait for the attack. The creature goes under the library, and its owner gains life for its toughness."),
}


def _spare(name: str) -> Row:
    whom, then = _SPARES[name]
    return (name, f"Which creatures does {name} not get?", f"{whom} {then}", f"why cant i aim {name} at it", f"cant aim {name} at his creature", f"what can {name} kill", f"{name} does not work on it")


def fights(name: str) -> bool:
    """Whether the creature it sends is hurt too."""
    return "fight" in CARDS[name].text


def _fight(name: str) -> Row:
    mine = "it" if CARDS[name].creature else "my creature"
    says = ("Yes. Both deal their damage to each other, so send one that is large enough to live. It is no attack: nobody can block, and it does not tap." if fights(name) else
            "No. Only yours deals damage, as much as it has power, and theirs does not hit back. If they kill your creature in answer, nothing happens.")
    return (name, f"Does {mine} get hurt by {name}?" if mine != "it" else f"Does {name} get hurt when it fights?", says, f"{name} damage back", f"does {name} hit back", f"{name} which creature")


# --------------------------------------------------------------------------------------- how to get rid of a creature

#: A spell that deals so much damage, for each toughness it is just enough for.
ENOUGH = {2: "Burst Lightning", 3: "Lightning Bolt", 4: "Flame Slash"}
#: By hand below: what the table says of the others is not the whole truth about them.
_OWN_WAY = ("Adanto Vanguard", "Luminarch Aspirant", "Phantasmal Dragon", "Reassembling Skeleton", "Grave Titan", "Thragtusk", "Falkenrath Aristocrat", "Strangleroot Geist", "Lotleth Troll", "Angel of Invention")


def beaten() -> list[str]:
    """Every creature of the cube whose size stands on the card."""
    return [n for n in CUBE if CARDS[n].creature and not CARDS[n].enters and CARDS[n].t and n not in _OWN_WAY]


def holds(name: str) -> bool:
    """Whether it keeps something of theirs for as long as it is there."""
    return re.search(r"for as long as|until this creature leaves", CARDS[name].text) is not None


def spent(name: str) -> bool:
    """Whether it has done all it does once it has arrived, and is small."""
    lines = [re.sub(r" ?\(.*?\)", "", line) for line in CARDS[name].text.split("\n")]
    return CARDS[name].p <= 2 and any(re.match(r"When .* enters\b", line) for line in lines) and all(
        re.match(r"When .* enters\b", line) or line.lower() in CARDS[name].kw for line in lines)


def _beat(name: str) -> Row:
    c = CARDS[name]
    says = [f"It is a {c.p}/{c.t}, so " + (f"{'any damage' if c.t == 1 else f'{c.t} damage'} kills it{f', such as {ENOUGH[c.t]}' if c.t in ENOUGH else ''}." if c.t <= 4 else
                                          "a damage spell is hardly ever enough: destroy it, exile it, or send it back to the hand.")]
    if "B" in c.colors:
        says.append("Doom Blade does not get it, because it is black.")
    if "unblockable" in c.kw or name == "Tetsuko Umezawa, Fugitive":     # she makes herself so
        says.append("No creature can block it.")
    elif "shadow" in c.kw:
        says.append("Only a creature with shadow can block it.")
    elif "flying" in c.kw:
        says.append("Only a creature with flying or reach can block it.")
    elif "deathtouch" in c.kw:
        says.append("What it touches dies, so block it with your least creature.")
    elif c.t >= 4 and c.p:
        says.append("Or block it with two together.")
    if holds(name):
        says.append("When it leaves the table, what it took comes back.")
    elif name in DYING:
        says.append("It does something as it dies, so exile it or send it back if you can.")
    elif spent(name):
        says.append("What it does as it arrives is done by then, so keep your best spell for another.")
    elif re.search(r"[Ww]henever.*counter on (this|it)", c.text):
        says.append("It grows, so do it early.")
    return (name, f"How do I beat {name}?", " ".join(says), f"how do i get rid of {name}", f"what kills {name}", f"how do i kill {name}", f"how do i stop {name}", f"how do i block {name}")


# --------------------------------------------------------------------------------------- what makes a creature larger

def grows(name: str) -> tuple[str, bool] | None:
    """What makes it larger, and whether that stays; None for those that do not grow by themselves."""
    c = CARDS[name]
    if "evolve" in c.kw:
        return "Each creature with more power or more toughness that comes to its owner's side gives it a +1/+1 counter", True
    if "prowess" in c.kw:
        return "Each spell of its owner that is no creature gives it +1/+1", False
    m = re.search(r"Whenever you (cast an instant or sorcery spell|cast a noncreature spell|gain life), (?:this creature gets (\+\d/\+\d)|(put a \+1/\+1 counter) on this creature)", c.text)
    if m is None:
        return None
    by = {"cast an instant or sorcery spell": "Each instant and each sorcery of its owner", "cast a noncreature spell": "Each spell of its owner that is no creature", "gain life": "Every time its owner gains life"}[m[1]]
    return f"{by} {'it gets' if m[1] == 'gain life' else 'gives it'} {m[2] or 'a +1/+1 counter'}", bool(m[3])


def _grow(name: str) -> Row:
    why, stays = grows(name)
    return (name, f"Why does {name} get bigger?", f"{why}. {'The counters stay, so theirs is best killed early.' if stays else 'That lasts until the end of the turn, so aim at theirs when their lands are used.'}",
            f"why did {name} get bigger", f"{name} grows", f"{name} is suddenly larger")


# --------------------------------------------------------------------------------------- where a token comes from

TOKENS = tuple(c.name for c in CARDS.values() if c.token)


def makers(token: str) -> list[str]:
    """The cards whose text makes such a token."""
    other = "|".join(t for t in TOKENS if t != token and token in t)
    makes = re.compile(rf"(?:[Cc]reates?|[Pp]uts?)\b[^.]*\b{token}s?\b[^.]*\btokens?|[Cc]reate[^.]*token named {token}")
    return [n for n in CUBE if (text := re.sub(other, "", CARDS[n].text) if other else CARDS[n].text) and (makes.search(text) or token == "Clue" and "nvestigate" in text)]


def _token(token: str) -> Row:
    c, by = CARDS[token], makers(token)
    what = f"a {c.p}/{c.t}{' that flies' if 'flying' in c.kw else f' with {listed(sorted(c.kw))}' if c.kw else ''}" if c.creature else {
        "Clue": "pay 2 and give it up, and you draw a card", "Treasure": "give it up for one mana of any colour"}[token]
    ask = f"Where does {token} come from?" if token == "Ragavan" else f"Where does the {token} come from?"
    return (token, ask, f"From another card: {listed(by, 'or') if len(by) < 7 else listed([*by[:6], 'others'], 'or')}. It is {what}." if c.creature else
            f"From another card: {listed(by, 'or') if len(by) < 7 else listed([*by[:6], 'others'], 'or')}. What it is for: {what}.",
            f"{token} token", f"what is a {token} for", f"what does the {token} token do", f"why does he have a {token}", f"which card makes a {token}")


FIGHTS = ("Prey Upon", "Epic Confrontation", "Affectionate Indrik", "Ram Through", "Domri's Ambush")


# --------------------------------------------------------------------------------------- and by hand

def about() -> list[Row]:
    return in_general([
        *(_take(n) for n in CUBE), *(_play(n) for n in CUBE), *(_burn(n) for n in _BURNS), *(_spare(n) for n in _SPARES), *(_fight(n) for n in FIGHTS),
        *(_beat(n) for n in beaten()), *(_grow(n) for n in CUBE if grows(n)), *(_token(t) for t in TOKENS if makers(t)),

        # white
        ("Banisher Priest", "What happens when Banisher Priest leaves?", "The creature she took comes back at once, as if it had just been played: it does again what it does as it arrives, and its counters are gone. "
         "A token she took is gone for good. So to free yours, kill her: she is only a 2/2.",
         "killed banisher priest does my guy do his arrive thing again", "how do i get my creature back from banisher priest", "they exiled my creature with a priest"),
        ("Journey to Nowhere", "How do I get back what Journey to Nowhere took?", "Destroy the enchantment, with Mortify or Thrashing Brontodon, or send it back to the hand with Into the Roil. Then the creature comes back as if it had just been played.",
         "journey to nowhere my creature", "get rid of journey to nowhere", "destroy an enchantment"),
        ("Flickerwisp", "What should I send away with Flickerwisp?", "Before your attack the creature that would block you: it comes back at the end of the turn. Or one of your own that does something as it arrives, so that it does it again. A token does not come back.",
         "flickerwisp which target", "flickerwisp on a token", "flickerwisp on my own card"),
        ("Ephemerate", "When should I cast Ephemerate?", "In answer to a spell that would kill your creature: it goes away and comes back, and the spell finds nothing. It also does again what it does as it arrives. At the start of your next turn you may cast it once more for nothing.",
         "ephemerate save my creature", "ephemerate twice", "ephemerate second time", "save my creature from doom blade"),
        ("Restoration Angel", "When should I cast Restoration Angel?", "In their turn: when they aim at a creature of yours, or when an attacker comes that she can block. Your creature goes away and back, so the spell finds nothing, and it does again what it does as it arrives. Not with an Angel.",
         "restoration angel save a creature", "restoration angel in their turn", "restoration angel flash"),
        ("Swords to Plowshares", "Who gains life from Swords to Plowshares?", "The one whose creature it was, as much as its power. It is worth it: the creature is exiled, so nothing it does as it dies happens, and it never comes back.",
         "swords to plowshares life", "why did they gain life when i killed it"),
        ("Fumigate", "Does Fumigate kill my creatures too?", "Yes, all of them, and you gain 1 life for each that dies on either side. Cast it when they have two good creatures more than you, and hold your own back until then.",
         "fumigate my own creatures", "when should i cast fumigate", "board wipe"),
        ("Unbreakable Formation", "Unbreakable Formation in my main phase, or in the fight?", "In your main phase before you attack it also gives each creature a +1/+1 counter that stays, and they can still block afterwards. In the fight or in answer to a spell it only keeps them from being destroyed.",
         "unbreakable formation when", "unbreakable formation counters"),
        ("Selfless Spirit", "When should I give up Selfless Spirit?", "When a spell would destroy your creatures, or in a fight after the blocks are chosen: until the end of the turn nothing destroys them. Exile, -5/-5 and what goes back to the hand still work.",
         "selfless spirit sacrifice", "selfless spirit against fumigate"),
        ("Adanto Vanguard", "When should I pay 4 life for Adanto Vanguard?", "When it would die and you have life to spare: in a fight in which it kills the other creature, or in answer to a spell that destroys or burns it. It works until the end of the turn. Exile takes it all the same.",
         "adanto vanguard 4 life", "how do i kill adanto vanguard", "adanto vanguard does not die"),
        ("Kor Skyfisher", "What should I take back with Kor Skyfisher?", "A land you have already used this turn: if you have laid none yet, you lay it again and lose nothing. Or a creature that does something as it arrives, to play it once more.",
         "kor skyfisher return which", "skyfisher took my land"),
        ("Soul Warden", "Does Soul Warden count their creatures too?", "Yes, every other creature that comes, on either side, and tokens as well. So three Goblins from one card are 3 life.",
         "soul warden tokens", "does soul warden trigger for their creatures", "why does he gain life all the time", "soul warden my creatures or theirs"),
        ("Luminarch Aspirant", "How do I beat Luminarch Aspirant?", "Kill it at once. In each of its owner's turns it puts a counter on a creature before the attack, so it is a 3/3 when it first attacks and larger each turn after that.",
         "luminarch aspirant grows", "why does the aspirant get bigger every turn"),
        ("Angel of Invention", "Counters or two Servos with Angel of Invention?", "The Servos, mostly: the Angel gives each of them +1/+1, so you have three creatures. The counters make her a 4/3 that flies, which is better when you need to win the race or gain life.",
         "angel of invention choice", "fabricate"),
        ("Hero of Bladehold", "How much does Hero of Bladehold deal when it attacks?", "7, if nobody blocks: 3 from the Hero, and 2 each from the two Soldiers that come attacking with it. The Soldiers stay. So kill it before it attacks once.",
         "hero of bladehold attack", "battle cry"),
        ("Boros Elite", "Why did Boros Elite not grow?", "It must attack together with at least two others. Then it is a 3/3 until the end of the turn.",
         "boros elite battalion", "how many attackers for boros elite"),
        ("Archangel of Thune", "When does Archangel of Thune give counters?", "Each time you gain life, one to each of your creatures. She has lifelink, so every attack of hers does it, and each creature that Soul Warden sees does it too.",
         "archangel of thune counters", "all their creatures grow"),

        # blue
        ("Control Magic", "Can a creature I took attack at once?", "No. It counts as just arrived on your side, so it can attack from your next turn on, unless it has haste. It may block before that. If Control Magic leaves the table, the creature goes back to them.",
         "put control magic on his titan can it attack now", "control magic attack", "they stole my creature with control magic", "how do i get my creature back from control magic", "attack with a stolen creature"),
        ("Sower of Temptation", "Do I get my creature back when Sower of Temptation dies?", "Yes, as soon as she leaves the table, in whatever way. She is a 2/2 that flies, so nearly every spell will do. With your own Sower take their best creature, and then protect her.",
         "kill sower do i get my creature back", "sower stole my creature", "sower of temptation dies"),
        ("Pestermite", "When should I cast Pestermite?", "In their turn before they attack, to tap the creature that would. One that is already attacking goes on attacking when it is tapped. With “Ask me” beside the big button the match stops there. In your own turn tap a blocker before you attack.",
         "pestermite tap his attacker after he attacks did nothing", "pestermite in their turn", "tap an attacker", "pestermite did nothing"),
        ("Frost Lynx", "How long does a creature stay tapped by Frost Lynx?", "Through its owner's next turn: it does not stand up when that turn begins. So it neither blocks in your turn now nor attacks in theirs, and it does not block in your next turn either.",
         "frost lynx tapped", "the lock on my creature"),
        ("Claustrophobia", "What can a creature under Claustrophobia still do?", "It does not attack or block, but it is still there. What it does without being tapped still works, such as a sacrifice, and what it gives to others too. If it goes back to a hand, Claustrophobia is lost.",
         "claustrophobia my creature", "my creature does not stand up", "how do i get rid of claustrophobia"),
        ("Exclude", "Which spells does Exclude counter?", "Creature spells only. A creature that comes in another way cannot be countered with it: a ninja swapped in, a token, or one brought back from the graveyard.",
         "exclude an instant", "exclude a ninja", "exclude does not work"),
        ("Exclude", "Exclude, or a creature in my own turn?", "The creature, while your side of the table is empty: it blocks and attacks. Keep the mana for Exclude when you are ahead, or when they are about to have the mana for something large.",
         "exclude or jadelight ranger on turn 3", "hold up exclude or play a creature", "counterspell or creature"),
        ("Mana Leak", "How do I play around Mana Leak?", "Keep 3 mana more than your spell costs. When Mana Leak takes effect you are asked for 3, and if you pay, your spell happens. So it is strong early and weak late.",
         "mana leak pay 3", "play around mana leak", "when is mana leak good"),
        ("Phantasmal Dragon", "Why did my Phantasmal Dragon die?", "Something aimed at it. Then it is sacrificed at once, whatever the aim was: a spell of theirs, but also your own equipment, aura or helpful spell. So leave it alone, and against theirs any card that aims at a creature will do.",
         "my phantasmal dragon died when i gave him the sword", "how do i kill phantasmal dragon", "phantasmal dragon equipment", "why did my dragon die when i put <aura> on it", "my dragon died when i put <aura> on it", "my dragon died when i gave it a sword", "dragon is gone after i equipped it"),
        ("Serendib Efreet", "Why do I lose 1 life every turn?", "Serendib Efreet deals it to you at the start of each of your turns. A 3/4 that flies for three mana is worth it while you attack. Late, with little life left, give it up as a blocker.",
         "serendib efreet damage", "my own creature hurts me"),
        ("Reflector Mage", "Can they cast it again after Reflector Mage?", "Not in their next turn: they must wait until your next turn has begun, and so do all others of that name. A token is gone for good. So send back what cost them their whole turn.",
         "reflector mage which creature", "why cant i cast my creature again"),
        ("Mulldrifter", "Mulldrifter for 3, or wait for 5 mana?", "For 3 you draw two cards, and it leaves at once. For 5 you also keep a 2/2 that flies. Take the 3 when you need lands or have nothing else to do in that turn.",
         "mulldrifter evoke", "mulldrifter cheap or full", "why did my mulldrifter die"),
        ("Rapid Hybridization", "What should I aim Rapid Hybridization at?", "At something much better than a 3/3, because its owner gets one for it: a large creature, or one that does something every turn. At need also at your own small creature: then you have the 3/3.",
         "rapid hybridization frog lizard", "why did they get a frog"),
        ("Whirler Rogue", "May the Thopters be used in the turn they come?", "Yes, for the Rogue: it only taps them. So in the same turn two artifacts, whatever they are, let one creature of yours go past every blocker.",
         "whirler rogue thopters", "whirler rogue cant be blocked"),
        ("Mist-Syndicate Naga", "Can the copy of Mist-Syndicate Naga attack at once?", "No, it has just come. In your next turn both attack, and each that gets through brings another. So block her or kill the first one.",
         "mist syndicate naga token", "naga copies"),
        ("Treasure Cruise", "How much does Treasure Cruise cost?", "8, and 1 less for each card you exile from your graveyard, down to a single blue mana. You need not exile any that you still want.",
         "treasure cruise delve", "treasure cruise cheaper"),
        ("Gurmag Angler", "How much does Gurmag Angler cost?", "7, and 1 less for each card you exile from your graveyard, down to a single black mana. With four cards there it is a 5/5 for three.",
         "gurmag angler delve", "gurmag angler cheaper", "how many cards in my graveyard for gurmag angler"),

        # black
        ("Blood Artist", "Whose creatures count for Blood Artist?", "All of them, on both sides, tokens too, and Blood Artist itself. Each time one dies, its owner makes a player lose 1 life, mostly the other one, and gains 1. So kill it first: it is a 0/1.",
         "blood artist when my own tokens die who loses life", "why do i lose life when creatures die", "blood artist tokens"),
        ("Tragic Slip", "When does Tragic Slip kill a large creature?", "When a creature has died this turn, on either side, a token too: then it gives -13/-13. So let a fight or a sacrifice come first. Otherwise it is only -1/-1. Being indestructible does not help against it.",
         "tragic slip morbid", "tragic slip 13"),
        ("Vicious Offering", "Is it worth a creature to make Vicious Offering stronger?", "Yes, when a creature with a toughness of 3 to 5 is in your way and you have a token or one that is about to die. Without it the spell gives only -2/-2.",
         "vicious offering kicker", "vicious offering sacrifice"),
        ("Gatekeeper of Malakir", "Why did Gatekeeper of Malakir take my small creature?", "Whose turn it is to give up a creature chooses which. So it is best when they have only one, and you pay one more black mana for it, three in all.",
         "gatekeeper of malakir kicker", "gatekeeper which creature"),
        ("Gray Merchant of Asphodel", "How much life does Gray Merchant of Asphodel take?", "1 for each black mana sign in the costs of your cards on the table. Its own two count, so at least 2, and you gain as much.",
         "gray merchant damage", "why did i lose so much life at once", "devotion"),
        ("Reanimate", "Which creature should I bring back with Reanimate?", "The best one that lies in a graveyard, theirs too. You lose as much life as it costs: 6 for Grave Titan. So do not use it when you are low. It does what it does as it arrives.",
         "reanimate their creature", "reanimate life", "why did i lose life with reanimate"),
        ("Unearth", "What can Unearth bring back?", "A creature of your own graveyard that costs 3 or less, straight onto the table. With nothing there, pay 2 and throw it away to draw a card.",
         "unearth which creature", "unearth cycling"),
        ("Victimize", "Do I need three creatures for Victimize?", "Yes: two in your graveyard, which come back tapped, and one on the table that you give up for them. Give up a token or one that does something as it dies.",
         "victimize which creatures", "victimize sacrifice"),
        ("Reassembling Skeleton", "How often does Reassembling Skeleton come back?", "As often as you pay 2, in their turn too. It comes back tapped, so it cannot block before your next turn has begun. Feed it to every card of yours that wants a sacrifice.",
         "reassembling skeleton again", "how do i get rid of the skeleton"),
        ("Village Rites", "When should I cast Village Rites?", "When a creature of yours is about to die anyway: after it has blocked, or in answer to a spell that kills it. A creature you borrowed for the turn will do as well.",
         "village rites sacrifice", "village rites which creature"),
        ("Grave Titan", "How do I beat Grave Titan?", "It is black, so Doom Blade does not get it. Two Zombies stay when it dies, and each attack brings two more, so kill or exile it before it attacks. Until then keep small creatures to block it, because each it touches dies.",
         "grave titan answer", "beat grave titan", "the titan with zombies"),
        ("Ophiomancer", "How many Snakes does Ophiomancer bring?", "One at a time: at the start of every turn, theirs too, a new one if you have none. Any creature it fights dies. So block or sacrifice it each turn.",
         "ophiomancer snake", "the snake comes back every turn"),
        ("Hypnotic Specter", "Do I choose what I throw away for Hypnotic Specter?", "No, chance does. It happens each time it hurts you, so kill it at once or block it with something that flies.",
         "hypnotic specter discard", "why did i lose a card from my hand"),

        # red
        ("Claim the Firstborn", "What do I do with a creature I borrowed?", "Attack with it, for it has haste. Then sacrifice it before the turn ends, with Goblin Bombardment or Village Rites for example: it goes to its owner's graveyard and does not go back to the table. Otherwise it returns at the end of the turn.",
         "claim the firstborn then sacrifice it does he get it back", "claim the firstborn sacrifice", "sacrifice a stolen creature", "zealous conscripts sacrifice"),
        ("Zealous Conscripts", "What should I borrow with Zealous Conscripts?", "Their best creature, whatever it costs: it cannot block, and it attacks at once beside the Conscripts. It may also be another thing, such as an Equipment. It goes back when the turn ends, unless you sacrifice it.",
         "zealous conscripts which", "they took my creature and attacked me with it"),
        ("Flametongue Kavu", "Why did Flametongue Kavu hit my own creature?", "It must hit a creature as it comes. When they have none, it is one of yours, or itself. So keep it until they have one worth 4 damage.",
         "flametongue kavu killed itself", "flametongue kavu no target", "kavu my own creature"),
        ("Glorybringer", "Should I exert Glorybringer?", "Yes, when 4 damage kills a creature or two attacks will do. It then stays tapped through your next turn, so it attacks every other turn. If the next attack wins anyway, leave it.",
         "glorybringer exert", "why does glorybringer not stand up", "glorybringer 4 damage"),
        ("Goblin Bombardment", "When should I use Goblin Bombardment?", "At any moment, as often as you have creatures: when one is about to die, has blocked, or is only borrowed. The attacker it blocked stays blocked. Each gives 1 damage, so count whether all of them together win.",
         "goblin bombardment sacrifice", "goblin bombardment free"),
        ("Hellrider", "How much damage does Hellrider add?", "1 for each creature of yours that attacks, itself too, before they choose their blocks. So attack with everybody when it wins or nearly wins.",
         "hellrider damage", "why did i lose life before blocking"),
        ("Kari Zev, Skyship Raider", "Does the Monkey of Kari Zev stay?", "No, he is gone when the fight is over. He comes attacking each time. While he is there you may sacrifice him to another card.",
         "ragavan gone", "where is my monkey", "kari zev token"),
        ("Juggernaut", "Must Juggernaut attack?", "Yes, every turn, if it can. So they know what is coming. Theirs you stop with two blockers, or with one that has deathtouch.",
         "juggernaut cannot stay home", "why does it attack by itself", "the exclamation mark on my creature"),
        ("Fiery Cannonade", "Does Fiery Cannonade hit my own creatures?", "Yes: 2 damage to every creature on both sides except Pirates. In these packs only Kari Zev, Skyship Raider and Spectral Sailor are Pirates.",
         "fiery cannonade my creatures", "cannonade pirates"),
        ("Temur Battle Rage", "When should I cast Temur Battle Rage?", "After they have chosen their blocks, on your largest attacker. It deals its damage twice, and with a creature of power 4 or more on your side what is left goes through the blocker.",
         "temur battle rage blocked", "double strike when"),

        # green
        ("Strangleroot Geist", "Why did Strangleroot Geist not come back?", "It had a +1/+1 counter on it. It comes back only when it dies without one, and then with one, so mostly it returns once. Good-Fortune Unicorn or Travel Preparations put one on it too early.",
         "geist with +1 counter from unicorn didnt come back", "strangleroot geist died twice", "undying does not work", "how often does strangleroot geist come back"),
        ("Good-Fortune Unicorn", "Does Good-Fortune Unicorn help a creature with undying?", "No, it hurts it: Strangleroot Geist then has a counter from the start and does not come back when it dies.",
         "unicorn and geist", "unicorn with undying"),
        ("Overrun", "When should I cast Overrun?", "In your main phase, right before you attack with everybody. Each creature gets +3/+3 and what the blockers do not take goes through. Count first: three small ones add 9 damage and more.",
         "overrun before the attack", "overrun win"),
        ("Rancor", "Do I lose Rancor when the creature dies?", "No, it goes back to your hand, and you cast it again for one green mana. It is lost only when they counter it or kill the creature before it lands.",
         "rancor comes back", "when should i use rancor", "rancor on which creature"),
        ("Sakura-Tribe Elder", "When should I give up Sakura-Tribe Elder?", "Block with it first and then sacrifice it: the attacker stays blocked, you take no damage, and you get the land. Early you may do it at once, when you need the mana next turn.",
         "sakura tribe elder block", "sakura tribe elder block and then sacrifice", "sakura tribe elder land"),
        ("Steel Leaf Champion", "How do I block Steel Leaf Champion?", "Only with creatures of power 3 or more. Two of those together kill it. Otherwise use a spell.",
         "steel leaf champion cant block", "why cant my small creature block it"),
        ("Thragtusk", "Do I get the Beast when Thragtusk is exiled?", "Yes. It comes whenever Thragtusk leaves the table, also when it is exiled, sent back to the hand or sent away for a moment. Each time it arrives you gain 5 life.",
         "thragtusk exile", "thragtusk beast token", "how do i beat thragtusk"),
        ("Managorger Hydra", "Whose spells make Managorger Hydra grow?", "Everybody's, theirs and yours, creatures too. So kill it early, or it is too large for a damage spell.",
         "managorger hydra grows", "why does the hydra get bigger"),
        ("Tireless Tracker", "What do I do with a Clue?", "Pay 2 and give it up: you draw a card. It is never in a hurry: cast your other cards first, and use it when mana is left over. With Tireless Tracker each one also gives it a +1/+1 counter.",
         "clue token", "what is a clue", "how do i use the clue"),
        ("Verdurous Gearhulk", "Where should the four counters of Verdurous Gearhulk go?", "On creatures that can attack this turn, or all on the Gearhulk for an 8/8. When they have a spell that kills one, spread them.",
         "verdurous gearhulk counters"),

        # two colours
        ("Figure of Destiny", "Does Figure of Destiny stay large?", "Yes, each step is for good. For 1 mana it is a 2/2, then for 3 a 4/4, then for 6 an 8/8 that flies. The steps go in this order, and at any time, in their turn too.",
         "figure of destiny steps", "figure of destiny end of turn", "figure of destiny 8/8"),
        ("Mayhem Devil", "What counts for Mayhem Devil?", "Anything that anybody sacrifices: creatures, a Clue, a Treasure, a card that gives itself up. Each time it deals 1 damage wherever its owner likes. Kill it first.",
         "mayhem devil trigger", "why do i get damage when i use my clue"),
        ("Bloodbraid Elf", "What do I get with Bloodbraid Elf?", "The first card from the top of your library that is no land and costs less than 4, cast for nothing. You cannot choose it. The Elf has haste, so cast it before your attack.",
         "bloodbraid elf cascade", "cascade which card"),
        ("Falkenrath Aristocrat", "How do I kill Falkenrath Aristocrat?", "While it has creatures to give up, a spell that destroys or burns it does nothing. Exile it, send it back to the hand, or kill the small creatures around it first. It has only 1 toughness, so -1/-1 kills it too.",
         "falkenrath aristocrat indestructible", "falkenrath aristocrat does not die"),
        ("Armadillo Cloak", "Is it dangerous to put Armadillo Cloak on a creature?", "A little: when they kill the creature, both are lost, and in answer too. So wait until their lands are used, and take a creature that is hard to block. Each hit then gives you as much life as it deals.",
         "armadillo cloak on which creature", "aura lost with creature"),
        ("Fallen Shinobi", "What may I do with the cards Fallen Shinobi takes?", "Play them for nothing in this turn, a land too if you have not laid one. What you do not play is gone. So attack before you spend your mana or lay your land.",
         "fallen shinobi cards", "play cards from their library"),
        ("Soulherder", "What should Soulherder send away?", "The creature that does the most as it arrives: Cloudblazer draws two cards each turn. It comes back at once and Soulherder grows. Do not send one with counters on it, for they are lost, and no token.",
         "soulherder which creature", "soulherder end of turn"),
        ("Brago, King Eternal", "Which cards should I send away with Brago, King Eternal?", "All that do something as they arrive, and lands no: only things that are no lands. They come back ready to block, because they are no longer tapped. Tokens and counters are lost.",
         "brago which cards", "brago tokens"),

        # no colour
        ("Skullclamp", "Does Skullclamp kill a 1/1?", "Yes. It takes 1 toughness away, so a 1/1 dies as soon as it gets it, and you draw two cards for 1 mana. That is its best use. On a larger creature it gives +1 power, and the cards when that dies.",
         "skullclamp on a 1/1 token kills it", "skullclamp token", "why did my token die with skullclamp"),
        ("Smuggler's Copter", "Why can’t Smuggler’s Copter attack?", "It came this turn: it must wait a turn, like a creature. Or nobody has crewed it: tap a creature with power 1 or more for it before you attack. One that came this turn may do that. Crewed in their turn, it can block.",
         "copter crewed but wont attack", "copter does not attack", "how do i crew", "crew with a new creature"),
        ("Smuggler's Copter", "How do I kill Smuggler’s Copter?", "It is a creature only while it is crewed. So use an instant in the fight, or a card that destroys artifacts, at any time. A spell of your own turn that hits only creatures finds nothing there.",
         "cant aim at the copter", "kill a vehicle"),
        ("Walking Ballista", "Can Walking Ballista still shoot when I kill it?", "Yes. While your spell waits, its owner may take off all its counters, and each deals 1 damage. So kill it while it has few, or stop it with a counterspell before it arrives.",
         "if i kill walking ballista can it still shoot", "ballista shot me as it died", "how do i kill walking ballista without damage"),
        ("Walking Ballista", "How much should I pay for X in Walking Ballista?", "As much as you can. Each counter costs 2 mana: with two lands it is a 1/1, with four a 2/2. When it would die, take its counters off first and deal 1 damage with each.",
         "walking ballista x", "how do i beat walking ballista", "walking ballista died right away"),
        ("Hangarback Walker", "How much should I pay for X in Hangarback Walker?", "As much as you can. Each counter costs 2 mana: with two lands it is a 1/1, with four a 2/2. When it dies you get a 1/1 Thopter that flies for each counter, so they do not like to kill it. Exile or a trip to the hand brings no Thopters.",
         "hangarback walker x", "hangarback thopters", "how do i beat hangarback walker", "how do i get rid of hangarback walker", "hangarback walker died right away"),
        ("Triskelion", "When should I use the counters of Triskelion?", "When it kills something, at any time: each deals 1 damage. When Triskelion is about to die, use all three first. Without them it is a 1/1.",
         "triskelion counters", "triskelion three damage"),
        ("Loxodon Warhammer", "Who should carry Loxodon Warhammer?", "A creature that is hard to block, one that flies for example. It costs 3 each time to hand it over, only in your main phase. It stays on the table when its creature dies.",
         "loxodon warhammer equip", "equipment which creature", "how often can i move equipment"),
        ("Ornithopter", "What is Ornithopter good for?", "It costs nothing and flies, but deals no damage. So give it something to carry, such as Bonesplitter, or swap it for a ninja when nobody has blocked it. Alone it is only a blocker.",
         "ornithopter useless", "0/2 for nothing"),

        # about no one card
        ("#cards", "How does ninjutsu work?", "Attack with a small creature. If nobody blocks it, pay the ninja's ninjutsu cost: the creature goes back to your hand, and the ninja is there in its place, attacking, and deals its damage in this same fight. "
         "Mana Leak and Exclude cannot stop that, because nothing is cast. The creature you took back you can cast again, and it does again what it does as it arrives.",
         "if i swap in a ninja does it hit right away", "can he counter my ninja when it sneaks in", "how do i use a ninja", "ninja from my hand", "when do i play the ninja", *(f"{n} ninjutsu" for n in NINJAS)),
        ("#cards", "Are tokens real creatures?", "A creature token is: it attacks, blocks and dies like any other, can be sacrificed, and counts for every card that counts creatures, such as Overrun. When it leaves the table it is gone for good, so sent back to a hand it is as good as dead.",
         "do tokens count as creatures", "can i block with a token", "what is a token", "what happens to a token in my hand", "can a token attack", "what happens to a token when it goes back to my hand"),
        ("#cards", "What happens to a token I take back for a ninja?", "It is gone for good, because a token never goes to a hand. You may still pay with it, and the ninja comes. A creature that does something as it arrives is worth more: you cast it again.",
         "used a token for ninjitsu where is it", "ninjutsu with a token", "my token disappeared", "token returned to hand"),
        ("#cards", "Why did my creature with evolve not grow?", "The new creature must have more power or more toughness than it has now. One of the two is enough, the same size is not. So play the small ones first and then each time a larger one. A token counts, and a creature of theirs does not.",
         "does the shark grow if i play a creature the same size", "evolve did not work", "when does evolve happen", "when does evolve trigger", "do tokens trigger evolve", *(f"{n} did not grow" for n in GROWING)),
        ("#cards", "How do I get rid of an enchantment or an artifact?", "Thrashing Brontodon destroys either: pay 1 mana and sacrifice it. Mortify destroys an enchantment, Putrefy an artifact, and Meteor Golem anything but a land. "
         "Into the Roil only sends either back to their hand. When you have Journey to Nowhere destroyed, your creature comes back.",
         "how to get rid of <enchantment>", "how do i destroy <enchantment>", "what stops <enchantment>", "destroy an enchantment", "destroy an artifact", "remove their equipment", "how do i get rid of an aura on my creature", "how do i destroy an equipment"),
        ("#cards", "How do I get rid of a creature that does something as it dies?", "Exile it: Swords to Plowshares, Vraska's Contempt, Journey to Nowhere and Banisher Priest do. Or send it back to the hand, or take it with Control Magic. Then nothing has died, and nothing happens.",
         "it always leaves something behind when i kill it", "it leaves a token behind when it dies"),
        *(("#deck", f"What do {listed(sorted((_COLOUR[c] for c in pair), key=list(_COLOUR.values()).index))} do together?", f"{plan.line} The wiki calls such a deck {plan.name}.",
           f"is {_COLOUR[pair[0]]} {_COLOUR[pair[1]]} good", f"is {_COLOUR[pair[1]]} {_COLOUR[pair[0]]} good", f"a good deck for {_COLOUR[pair[1]]} {_COLOUR[pair[0]]}", f"which cards for {_COLOUR[pair[0]]} and {_COLOUR[pair[1]]}")
          for pair, plan in PLANS.items() if "".join(sorted(pair, key="WUBRG".index)) == pair),
        *(("#packs", f"Which {word} cards are the best?", f"{listed([n for n in RANKED if COLOURS[n] == c][:6])}: decks that drew them have won most often.", f"best cards for {word}", f"best {word} card", f"what should i take in {word}", f"is {word} good", f"should i play {word}") for c, word in _COLOUR.items()),
        ("#packs", "Which cards of two colours are the best?", f"{listed([n for n in RANKED if len(COLOURS[n]) == 2][:6])}: decks that drew them have won most often. But they fit only one pair, so take them once you play it.", "best two colour cards", "best gold cards", "is a two colour card worth it"),
        ("#packs", "Which cards without a colour are the best?", f"{listed([n for n in RANKED if not COLOURS[n]][:6])}: decks that drew them have won most often, and they fit every deck.", "best cards with no colour", "best artifact", "best grey card"),
        ("#cards", "Can one creature carry two Equipment?", "Yes, as many as you like, and auras besides. You pay the equip cost for each. When the creature dies, Equipment stays on the table and auras are lost.",
         "two swords on one creature", "equip the same creature twice", "do i lose bonesplitter when my creature dies", "what happens to equipment when the creature dies"),
        ("#cards", "Can I sacrifice a creature that is tapped?", "Yes, tapped or not, and in the turn it came too.",
         "sacrifice a tapped creature", "sacrifice a creature that attacked", "sacrifice a creature i just played"),
        ("#fight", "Does deathtouch count when a card makes two creatures fight?", "Yes. Any damage from a creature with deathtouch kills a creature, in a fight that a card makes too. So a 1/1 with deathtouch and Prey Upon kill anything.",
         "deathtouch with prey upon", "deathtouch and fight spell", "does deathtouch work with fight"),
        ("#cards", "How did a dead creature come back?", "A card brought it: Reanimate, Unearth and Victimize bring creatures from a graveyard to the table, and Eternal Witness brings a card back to the hand. Strangleroot Geist and Reassembling Skeleton come back by themselves. "
         "What is exiled does not come back that way, so exile what they want back.",
         "it came back from the graveyard", "i killed it and it is back", "how do i bring back a dead creature", "get a creature out of my graveyard"),
        ("#fight", "Can I sacrifice a creature that has blocked?", "Yes, and it is often right: the attacker stays blocked and deals you no damage, unless it has trample. So give up a creature that would die anyway for what it brings, such as a card, a land or 1 damage.",
         "sacrifice after blocking", "give up a blocker", "block and then sacrifice"),
        ("#casting", "What should I send back to their hand?", "What cost them the most mana, a token, because it is gone for good, or a creature that carries an aura. Not one that does something as it arrives: they do it again. In answer it also saves a creature of yours.",
         "return a creature to its hand", "man o war which creature", "bounce", "into the roil on what", "moonsnare specialist which creature"),
        ("#packs", "Do the others take cards so that I do not get them?", "No. Each takes what is best for the cards they already have, and does not look at yours. If a card you wanted is gone, they wanted it too.",
         "do the others take cards just so i dont get them", "do they hate draft", "does the computer know what i draft", "are they taking my colours on purpose", "does bruno take cards just so i dont get them", "does ada take my cards on purpose", "do they take cards away from me"),
        ("#matches", "Can I see their deck before we play?", "No. You know its two colours, what you passed on yourself, and what was missing from the packs that came back. When all three matches are over, the last page shows every deck.",
         "can i see whats in brunos deck before we play", "what is in adas deck", "look at the other decks"),
        ("#signs", "What is the number under my name in a match?", "The mana you can still make this turn: the colours your unused lands give, and how much it is in all. At 0 all of them are used. They are ready again when your next turn begins.",
         "0 under my name", "number beside the coloured circles by my name", "how much mana do i have left"),
    ])
