"""What people ask about the cards of Nine Fires while they play.

The first half is made for every card of the decks out of its data and what the core does with it; `RULES` and `ADVICE` are written."""
from __future__ import annotations

import re
from collections.abc import Callable, Iterator

from src.cards.hearth.decks import LISTS
from src.engine.hearthstone_core import CARDS, KEYWORDS, MINION, SPELL, WEAPON, Def, Game, Minion, Side, Stone, words
from src.wiki.about import Row, of

SERVED = [CARDS[key] for key in dict.fromkeys(k for deck in LISTS.values() for k in deck)]
AIMS = {"any:minion": "It needs a minion, yours or theirs.", "foe:minion": "It needs a minion of theirs.", "any:character": "You may choose any minion and either hero.", "own:stone": "It needs a stone of yours.",
        "foe:stone": "It needs a stone of theirs.", "foe:character": "You may choose their hero or any minion of theirs."}
"""What a card may be aimed at."""
PAST = {
    "snare": "Attack with your smallest minion first. It goes back to your hand and costs 2 more, and the Trap is used up. A Retainer, a Spirit or another minion that no card stands for is gone. An attack of your hero does not set it off.",
    "powder_keg": "Attack their minions and not their hero, and it stays still. When you do attack the hero, begin with one minion before you play the others: it deals 2 damage to each one you have, and to your hero.",
    "ambush": "Attack their hero and not their minions, and it stays still. If you attack a minion, the two Hounds come first and can attack you next turn, so keep something that hits several at once.",
    "jaws": "Play your cheapest minion first: it takes the 4 damage, and the Trap is used up. A minion that another card or a hero power summons does not set it off, and a Shield takes the whole hit.",
}
"""How one gets past each Trap."""
GLOW = {"cloud_reader": "Your spells deal 1 more damage.", "field_marshal": "Your Retainers arrive with Rush.", "forest_kirin": "Your cards that cost 7 or more cost 2 less."}
"""The Glows whose words lean on what stands before them."""


def fire(d: Def) -> tuple[str, str]:
    """The Ember or the Glow of a card: which it is, and its words."""
    found = re.search(r"(Ember|Glow): (.*)", words(d))
    return (found[1], found[2]) if found else ("", "")


def falls_to(by: Def, d: Def) -> bool:
    """Whether this card alone gets rid of this minion, fresh on the table, by the core itself."""
    g = Game()
    g.sides = [Side("Mage"), Side("Warrior")]
    for i, s in enumerate(g.sides):
        s.hero_id, s.mana = g.new_id(), 10
        s.hearth = [Stone(g.make("old_river")) for _ in range(6 * (i == 1))]
    g.phase, g.active, g.turn = "main", 0, 9
    m = Minion(g.new_id(), d)
    g.sides[1].board.append(m)
    g._sized(1, m)
    card = g.make(by.key)
    g.sides[0].hand = [card]
    if g.play_refusal(0, card):
        return False
    aims = [x for x in g.plays(0, card) if x.target == m.id] or [x for x in g.plays(0, card) if not x.target]
    if not aims:
        return False
    g.do(aims[0])
    return g.minion(m.id)[0] != 1


def killers(d: Def) -> list[str]:
    """The cards that get rid of a minion in one go, first those that cost least."""
    return [by.name for by in sorted(SERVED, key=lambda c: (c.cost, c.name)) if by.kind == SPELL and not by.is_trap and falls_to(by, d)]


def _use(d: Def) -> Row:
    """What it does and when: its words, and the rule of its kind that they do not say."""
    name, text = d.name, words(d)
    also = [f"what does {name} do", f"how do i use {name}", f"how does {name} work", f"why cant i play {name}", f"what is {name} for"]
    if d.is_trap:
        return (name, f"How do I use {name}, and when does it go off?", f"{text} You do not play it, you burn it: it lies face down in your hearth, gives 1 mana like any stone, and springs by itself in their turn, once.", *also,
                f"when does {name} go off", f"why did my {name} not go off", f"how do i set {name}", f"how do i play {name}", f"can i use {name} again")
    advised = name in BURN or any(where == name and re.search("[Ww]hen should|before or after", " ".join(row)) for where, *row in (*RULES, *ADVICE))
    also += [] if advised else [f"when can i play {name}", f"when should i play {name}", f"is {name} good", f"when is {name} good"]
    if d.kind == MINION:
        now = "It can attack in the turn it comes." if d.kw & KEYWORDS["Charge"] else "In the turn it comes it can attack minions, not the hero." if d.kw & KEYWORDS["Rush"] else "It can attack from your next turn on."
        if d.key in ("anvil_brute", "shape_walker"):
            now = {"anvil_brute": "If it melts a stone it can attack minions at once, and otherwise from your next turn on.", "shape_walker": "With Charge it can attack in the turn it comes, and otherwise from your next turn on."}[d.key]
        once = "“When played” counts only when you play it from your hand." if "When played" in text else ""
        return (name, f"What does {name} do, and when can it attack?", " ".join(filter(None, (text, now, once))), *also, f"can {name} attack right away", f"why cant {name} attack")
    if d.kind == WEAPON:
        return (name, f"What does {name} do?", f"{text} Your hero can attack with it once a turn, at once and {d.hp} times in all. A minion it attacks hits back at your hero.", *also)
    when = "You can play it before or after your attacks."
    return (name, f"What does {name} do?" if advised else f"What does {name} do, and when can I play it?", " ".join(filter(None, (text, AIMS.get(d.target), when))), *also, f"what can i use {name} on", f"why has {name} nothing to use it on", f"can i use {name} on my own minion",
            f"can i use {name} on the hero")


def _burn(d: Def) -> Row:
    """What it does in the hearth."""
    name, (kind, said) = d.name, fire(d)
    first = {"Ember": f"Its Ember, at once and each time you burn it: {said}", "Glow": f"Its Glow, for as long as it lies there: {GLOW.get(d.key, said)}", "": "Nothing but the mana."}[kind]
    rest = "What it does on the table it does not do there." if kind == "Glow" and d.key not in ("cloud_reader",) else ""
    turns = 7  # by then a hearth has stones to spare: taken back sooner it costs more than it brings (whole matches played on both ways, 2026-12-29)
    later = max(0, d.cost - turns * d.mellow)
    price = f"It gives 1 mana now and in every turn. Taken back after seven turns it costs {f'{later}, not {d.cost}' if later else 'nothing'}."
    advised = name in BURN or any(where == name and re.search("[Ss]hould I burn|on the table or in|[Bb]urn .* or keep", " ".join(row)) for where, *row in (*RULES, *ADVICE))
    also = [f"burn {name}", f"{name} in the fire", f"{name} in the hearth", f"what does {name} do in the fire"]
    also += [] if advised else [f"should i burn {name}", f"burn {name} or keep it", f"burn {name} or play it", f"{name} in the fire or on the table"]
    return (name, f"What happens when I burn {name}?", " ".join(filter(None, (first, rest, price))), *also)


def _beats(d: Def) -> Row:
    """What gets rid of a minion."""
    name, health = d.name, d.hp or "as much Health as they have stones"
    said = [f"It dies of {health} damage{', and damage stays on it from turn to turn' if d.hp > 1 else ''}." if d.hp else "It dies of as much damage as they had stones when it came, and damage stays on it."]
    kw = {w for w, bit in KEYWORDS.items() if d.kw & bit}
    if "Shield" in kw:
        said.append("Its Shield takes the first hit, so begin with a small one.")
    if "Stealth" in kw:
        said.append("Until it has attacked you cannot attack or choose it: only what hits all minions reaches it.")
    if "Poison" in kw:
        said.append("It kills any minion it fights, so attack it with your smallest one, or with one that has a Shield.")
    if "Lifesteal" in kw:
        said.append("When it hits your minion back, its hero is healed as well.")
    if "Charge" in kw or "Rush" in kw:
        said.append("It can attack in the turn it comes, so a Taunt must stand there before it does.")
    by = killers(d)
    said.append(f"One card gets rid of it: {of(by, most=5)}.")
    if (d.hp or 9) > 4 and "Shield" not in kw:
        said.append("[Lay Down Arms] or [Frog Song] makes it small, and [Finishing Cut] destroys it once it is hurt.")
    if d.dies is not None or "When this dies" in words(d):
        said.append({"ashborn_falconer": "When it dies it is a stone in their hearth, except as a Frog.", "moon_queen": "When she dies she is a stone in their hearth, except as a Frog."}.get(d.key, "What it does when it dies happens each time, unless [Frog Song] has made it a Frog."))
    return (name, f"What beats {name}?", " ".join(said), f"how do i kill {name}", f"how do i beat {name}", f"how do i stop {name}", f"what do i do against {name}", f"how do i get rid of {name}", f"best thing to do against {name}",
            f"{name} is too strong", f"how much health has {name}")


def _past(d: Def) -> Row:
    return (d.name, f"How do I get past {d.name}?", f"{PAST[d.key]} [Stone Breaker] and [Everything Burns] melt it while it lies face down.", f"how do i beat {d.name}", f"how do i stop {d.name}", f"what do i do against {d.name}", f"avoid {d.name}", f"what beats {d.name}",
            f"how do i play around {d.name}")


def dealt(d: Def) -> int:
    """How much this card deals to each of several minions at once, by the core itself; 0 when it does not."""
    g = Game()
    g.sides = [Side("Mage"), Side("Warrior")]
    for s in g.sides:
        s.hero_id, s.mana = g.new_id(), 10
    g.phase, g.active, g.turn = "main", 0, 9
    g.sides[1].board = [Minion(g.new_id(), CARDS["old_river"]) for _ in range(3)]
    card = g.make(d.key)
    g.sides[0].hand = [card]
    if g.play_refusal(0, card) or d.key == "last_one_standing":
        return 0
    g.do(g.plays(0, card)[0])
    return min((m.top - m.hp for m in g.sides[1].board if m.hp > 0), default=0)


def _hold(d: Def) -> Iterator[Row]:
    """What to do against a card that hits all minions at once."""
    if n := dealt(d):
        said = f"It deals {n} to each of your minions, so those with {n + 1} Health or more live. Keep one or two minions in your hand when you are ahead, and put the others out again afterwards." if n > 1 else "It deals 1 to each of your minions, so only the ones with 1 Health die."
        yield (d.name, f"How do I play against {d.name}?", said, f"how do i play around {d.name}", f"how do i stop {d.name}", f"what do i do against {d.name}", f"how do i beat {d.name}", f"{d.name} killed all my minions", f"{d.name} cleared my side",
               f"how do i protect my minions from {d.name}")


def _power(d: Def) -> Row:
    """A hero power: what it does and costs, and what it is good for."""
    cost = "It costs no mana" if not d.cost else f"It costs {d.cost} mana"
    whose = f"the {d.cls}'s hero power"
    return (d.name, f"What does {whose} do, and when do I use it?", f"{words(d)} {cost}, once a turn. {USE[d.cls]}", f"what does {d.name} do", f"when do i use {whose}", f"how do i use {whose}", f"{d.cls} hero power", f"{d.cls} power", f"is {whose} good", f"when do i use {d.name}",
            *(("which spirit should i take", "which spirit is best", "what do the four spirits do") if d.cls == "Shaman" else ()))


USE = {
    "Mage": "Finish a small minion with it, or break a Shield.",
    "Warrior": "Use it after you melted a stone: the burned card takes its place, without an Ember that needs a target.",
    "Hunter": "Use it in every turn in which 2 mana are left over: no Taunt stops it.",
    "Paladin": "Use it every turn. Glows in your hearth make it cheaper and the Retainers better.",
    "Priest": "Heal a hurt minion before your hero when [Bell Ringer] is there, and nobody who is not hurt.",
    "Rogue": "Take a card back, play it or burn it again for its Ember, and you have lost no stone.",
    "Shaman": "Take the Stone Spirit to hide behind, the Storm Spirit before a spell that deals damage, the Rain Spirit when several of yours are hurt, and the Flame Spirit to attack.",
    "Warlock": "Use it when 2 mana are left over and you have more than about 12 Health.",
    "Druid": "Use it whenever you have nothing better for 3 mana: each time is one more stone. It only burns, and an Ember that needs a target does nothing.",
}
"""What each hero power is good for, out of the guides (`src/table/guides/hearthstone/`)."""


HEROES = {
    "Mage": (("Star Charts", "Rising Tide", "Moonlit Warden"), ("Mirror Twin",), ("Moonlit Warden", "Lantern Goblin", "Temple Guardian"),
             "Have [Sky Dancer] or [Mirror Twin] on the table before you burn, and [Cloud Reader] in the hearth. Clear their side with [Rising Tide]. You need time: late in the match [Falling Star] and [The Moon Queen] finish it."),
    "Warrior": (("Red Sky Dragon", "Ashborn Falconer"), (), ("Red Sky Dragon", "The Old River"),
                "Burn the dearest cards first, for you melt them later: [Smelt] and [Molten Steel] count what is printed on them. Hold the table with [Ring of the Hammer] and [Finishing Cut]. End it before your tenth turn, with [Molten Steel] or [Shield Rush]."),
    "Hunter": (("Beetle Keeper",), ("Aimed Shot", "Beast Friend"), ("Snare", "Powder Keg", "Ambush", "Jaws"),
               "Burn a Trap early and put a minion beside it. Make your Beasts larger with [Old Fox] and [Beast Friend], and attack the hero whenever a fight is not clearly good for you. Your hero power and the minions with Charge do the rest."),
    "Paladin": (("Lord of the Castle",), ("Lay Down Arms", "Muster"), ("Lord of the Castle", "Candle Priestess"),
                "Burn your Glows first. Then call Retainers every turn, and make them larger with [Drill Captain]. Keep a [Muster] in the hand for the day they clear your side. The long matches are yours."),
    "Priest": (("Last Rites",), ("Mercy Turned",), ("The Whisper", "Morning Star"),
               "Stay alive first: the longer the match, the better for you. What they burn is yours to use, with [Ash Reader], [Steal the Fire] and [Speaker for the Ashes]. [The Whisper] takes the one you cannot beat."),
    "Rogue": (("Night Smuggler", "Silent Visitor"), ("Red Cut",), ("Out of the Dark", "Smoke Bomb"),
              "Change a card with your hero power every turn, and play a cheap card before [Red Cut], [Twin Knives] and [Silent Visitor]. Attack the hero whenever a fight is not clearly good for you: the short matches are yours."),
    "Shaman": (("Eye of the Storm",), ("Stone Elder", "Five Stars"), ("Mirror Maiden", "Eye of the Storm"),
               "Do more each turn than they can, and pay for it in the next one. With [Eye of the Storm] on the table you do not pay at all. [Five Stars] and [Tide Dragon] end it. Win early: time is against you."),
    "Warlock": (("Feed the Fire", "Pyre Tender"), (), ("Pit Lord",),
                "Burn several cards a turn and win within about seven turns. [Lord Under the Fire] calls your large minions out of the hearth, and [The Last Fire] ends the match. Look at your own Health before each card that hurts you."),
    "Druid": (("Sapling Rite",), ("Shape Walker",), ("Awaken", "The Old River", "The Green Star"),
              "Have more stones than they, with [Sapling Rite] and your hero power. Burn the largest minions first, for they get cheap there. Hold the table with [Wild Swing] and [The Woods Walk], and then play a very large one each turn."),
}
"""Of each hero, out of its guide: what to keep at the start, what to put back, what to burn first, and how it wins."""


def _hero(cls: str) -> Iterator[Row]:
    keep, back, burn, plan = HEROES[cls]
    said = f"Keep {of(keep, last='and')}." + (f" Put {of(back, last='and')} back." if back else "") + f" Burn {of(burn)} first."
    yield ("#start", f"As the {cls}: what do I keep at the start, and what do I burn first?", said, f"{cls} what do i keep at the start", f"{cls} mulligan", f"{cls} starting hand", f"what do i burn first as the {cls}", f"{cls} which cards do i put back", f"{cls} first turn",
           *(f"should i keep {name} at the start" for name in keep + back))
    yield ("#winning", f"How do I win with the {cls}?", plan, f"how do i play the {cls}", f"how do i play {cls}", f"how does the {cls} win", f"{cls} plan", f"tips for the {cls}", f"i always lose with the {cls}", f"is the {cls} good")


def on(name: str, those: list[str]) -> list[str]:
    """One card's ways to be asked about together with each of these."""
    return [w for other in those for w in (f"{name} on {other}", f"{name} and {other}")]


def of_deck(cls: str, test: Callable[[Def], object]) -> list[str]:
    return [CARDS[key].name for key in LISTS[cls] if test(CARDS[key])]


EMBERS = of_deck("Mage", lambda d: d.ember is not None)
GLOWS = [d.name for d in SERVED if fire(d)[0] == "Glow" and d.cls == "Paladin"]
HIT_ALL = ["Rising Tide", "Break of Day", "Black Storm", "Wild Swing", "Everything Burns", "Red Sky Dragon"]
DEAR = [d.name for d in SERVED if d.cost >= 7 and "Druid" in {c for c, deck in LISTS.items() if d.key in deck}]

DEAR_STEEL = of_deck("Warrior", lambda d: d.cost >= 5)

RULES: tuple[Row, ...] = (
    # ---- the hearth
    ("#hearth", "Is a card gone for good when I burn it?", "No. It lies in your hearth as a stone, gives 1 mana every turn, and you can take it back into your hand later, cheaper than before.", "is a card gone when i burn it", "is a burned card lost", "do i lose the card when i burn it",
     "can i get a burned card back", "burn a card forever", "what happens to a burned card"),
    ("#hearth", "Can I burn two cards in one turn?", "One card a turn, in or out. With [Hearth Keeper] on your side it is one more. What a card burns by itself does not count, as with [Star Charts], [Feed the Fire] or [Sapling Rite].", "burn 2 cards in a turn", "can i burn twice",
     "burn a second card", "how do i burn more cards", "more than one burn a turn"),
    ("#hearth", "Can I burn a card and take one back in the same turn?", "Only with [Hearth Keeper] on your side, in any order. The Rogue's hero power does it too: it takes a stone back for 1 mana, and you may burn one more card.", "can i still burn when i already took one out",
     "burn and take back in one turn", "take one out and put one in", "swap a card in the hearth", "burn after taking back"),
    ("#hearth", "How many cards can I take back in one turn?", "One, in place of your burn. With [Hearth Keeper] you may take one back and burn one. The Rogue takes more: one with the hero power, two with [Quick Hands] and two with [The Grandmaster].", "take back two cards in one turn", "can the rogue take back two cards",
     "take several cards back", "can i take back more than one"),
    ("#hearth", "Does a card stay cheap when I burn it again?", "Yes. It keeps every mana it has become cheaper, and goes on from there. Only a minion that died or was sent back from the table has its full price again.", "does it stay cheap if i throw it in the fire again", "does it stay cheap",
     "is it still cheap in my hand", "does a card lose its lower cost", "burn it a second time does it cost full again", "why does it cost the full price again"),
    ("#hearth", "The first turn: everything is too expensive. What can I do?", "Burn a card first, the most expensive one. It gives 1 mana at once, so you have 2, and whoever goes second has 3 in that turn. Then play something small.", "first turn everything is too expensive", "i cant play anything on turn one",
     "what do i do in the first turn", "how do i start", "best first turn", "what is a good first turn", "i cant do anything in turn one"),
    ("#hearth", "How can their large minion be so cheap?", "It lay in their hearth and got 1 cheaper with each of their turns. [Tide Dragon], [Ember Mountain] and [The Moon Queen] get cheaper in other ways too: rest on the card to see how. The number on each of their open stones is what it costs them now.",
     "how was that dragon so cheap", "why was that so cheap", "how can they play that already", "why did their giant cost so little", "how do i see what they can play next turn", "what can they play next turn"),
    ("#hearth", "Do their Glows help me, or mine them?", "No. A Glow helps only whoever burned the card, for as long as it lies open in the hearth. Melt it with [Stone Breaker], and it stops.", "how do i stop a glow", "how do i get rid of a glow", "get rid of a stone of theirs", "destroy their stone"),
    ("#words", "Do two of the same Glow count twice?", "[Banner Bearer], [Drill Captain], [Cloud Reader], [Forest Kirin] and [Eye of the Storm] add up. The others do no more the second time, but every Glow makes the Paladin's hero power 1 cheaper.", "do glows stack", "two glows of the same card",
     "two banner bearers in the fire", "does it add up"),
    ("#words", "When do my Traps go off?", "Only in their turn, by themselves, the first time what they wait for happens. You cannot hold one back or choose the moment. A Trap that finds nothing to do waits on.", "can i choose when my trap goes off", "does my trap go off in my turn", "why did my trap not go off",
     "why did my trap go off so early", "is it good to keep a trap for later", "how long does a trap wait", "does my trap stay if nothing sets it off", "should i keep a trap in my hand", "can i put a trap in the hearth and use it the same turn", "does a trap work right away", "can they play traps in my turn", "when does a trap spring", "does my trap go off in my own turn"),
    ("#words", "What is the safest way to attack into Traps?", "Attack with your smallest minion first, and play your cheapest minion before the dear one. Each Trap goes off only once, so the small one is what [Snare] or [Jaws] takes. [Stone Breaker] melts a Trap before it springs.", "safest way to attack into hunter traps",
     "how do i attack into traps", "how do i deal with traps", "how do i get rid of a trap", "they have a question mark in the fire what do i do"),
    ("#turn", "When does my deck run out?", "After your thirteenth turn if you began, after your twelfth if you did not, and sooner when cards draw or burn more. Then every draw takes back the stone you burned first, and with no stone left it costs you 1 Health, then 2, then 3.", "how long until my deck is empty",
     "how many turns until my deck is empty", "how many cards do i draw", "how long does a match last"),
    ("#playing", "Why is my hero power grey?", "You used it this turn already, or you have too little mana for it. The Paladin's costs 3 and 1 less for each Glow in the hearth. The Paladin's and the Shaman's need room on your side, and the Rogue's needs a stone and room in the hand.", "hero power grey",
     "why cant i use my hero power", "hero power does not work", "how do i make my hero power cheaper", "how often can i use my hero power"),
    # ---- fights
    ("#fighting", "Why can't the minion I just played attack?", "A minion waits until your next turn. Only one with Charge can attack at once, and one with Rush can attack minions at once, but not the hero.", "why cant i attack with the guy i just played", "attack with a new minion", "can i attack in the turn i play it",
     "just played cannot attack", "how long until it can attack", "can i attack with it right away", "i just played it can it attack", "why cant my new minion attack", "does a fresh minion have to wait", "when can my new minion attack", "can it attack the turn i play it", "minion played this turn cannot attack"),
    ("#fighting", "Why was their hero healed when I attacked?", "The minion you attacked has Lifesteal, and that counts when it hits back too: its hero gets as much Health as it hurts your minion. Attack it with a minion that has a Shield, and it heals nothing.", "why did morning star heal him when i attacked it",
     "why did he heal when i attacked", "lifesteal when i attack it", "they got life from my attack"),
    ("#fighting", "How do I get past a large minion with Taunt?", f"Spells, hero powers and Embers hit whatever you like, Taunt or not. To be rid of it, destroy it, send it back with [Smoke Bomb], or make it 1/1 with [Lay Down Arms]. It cannot stop you after [The Whisper]. A Frog from [Frog Song] has Taunt too, but 1 Health.",
     "best thing to do against a 7/9 taunt", "big taunt in the way", "how do i get past taunt", "how do i beat a big taunt", "their taunt is too big", "7/9 taunt"),
    ("#fighting", "How do I get rid of their Armor?", "Hit them: every damage takes Armor off first and Health only after it. Nothing else takes it away. It stays from turn to turn, and there is no limit to it.", "how do i get rid of armor", "why does he have so much armor", "why does he have ten armor", "how did they get so much armor",
     "my attack did not take any life", "what does armor do", "does armor go away", "their hero has 12 armor how do i win", "how do i win against armor", "they have so much armor"),
    ("#fighting", "Does Lifesteal count for my spells?", "No, only for what the minion with that sign deals itself, when it attacks and when it is attacked. [Drink the Heart] heals because it says so.", "lifesteal and spells", "whom does lifesteal heal", "does lifesteal heal the minion", "does lifesteal heal my minions"),
    # ---- the hunter's
    ("Jaws", "Does Jaws hit a minion that another card brings?", "No, only one that is played from the hand. Retainers, Spirits, copies and minions that step out of the hearth are safe. The minion does first what it does when played, and then takes the 4 damage.", "jaws and summoned minions", "does jaws work on tokens",
     "why did jaws not go off", "jaws retainer"),
    ("Snare", "Does the minion still hit when Snare sends it back?", "No. It goes back to the hand before it hits, costs 2 more, and has lost everything it had gained. One that no card stands for, such as a [Retainer] or a [Hound], is gone.", "snare on a retainer", "does snare stop the attack", "snare and tokens",
     "snare how much more does it cost"),
    ("Snare", "What if Snare and Ambush both wait for the attack?", "Both go off: the attacker goes back, and you still get the two Hounds. [Powder Keg] with [Snare] is the same when your hero is attacked: everything takes 2 damage and the attacker goes back.", "snare and ambush together", "snare and powder keg together",
     "two traps at one attack"),
    ("Powder Keg", "Am I still hit when Powder Keg kills the attacker?", "No. The damage comes first, and a minion that dies of it does not hit any more. One that lives hits your hero.", "powder keg kills the attacker", "does powder keg save me"),
    ("Ambush", "Do the Hounds of Ambush take the attack for my minion?", "No, the attack goes on against the minion it was made on. The Hounds have Charge and can attack in your next turn. If your side is full, Ambush waits.", "ambush does it protect my minion", "ambush full side", "why did ambush not go off"),
    ("Patient Trapper", "Which Traps can Patient Trapper and The Old Tracker set again?", "Traps of yours that have sprung and lie open in your hearth: [Patient Trapper] one, [The Old Tracker] all. If none has sprung, they are only minions.", "patient trapper no trap", "when do i play patient trapper", "when should i play the old tracker",
     "set a trap again", "can i use a trap again"),
    ("Beetle Keeper", "Which Trap does Beetle Keeper bring?", "One by chance out of your deck. It lies face down at once and gives mana from your next turn. With no Trap left in the deck, or nine stones, nothing comes.", "beetle keeper which trap", "beetle keeper nothing came"),
    ("Chain Fang", "How often can Chain Fang attack?", "Again and again, as long as each attack kills a minion and it lives. An attack on the hero ends it.", "chain fang attack twice", "chain fang attack the hero", "chain fang how many times"),
    ("Old Fox", "Which minions are Beasts?", "[Old Fox], [Blade Rat], [Chain Fang], [Mother of the Pack], [The Horned King] and every [Hound]. They get +1 Attack from [Old Fox], and with one of them on your side [Aimed Shot] deals 5.", "what is a beast", "who is a beast", "is hound a beast",
     "aimed shot beast", "does old fox help hounds", "old fox and beetle keeper"),
    # ---- the mage's
    ("Cloud Reader", "Does Cloud Reader make Embers stronger?", "No, only the spells you play. An Ember is no spell. One card is an exception: burning [Thunderbolt] is the same as playing it, so it gets the 1 more there too. Hero powers get nothing.", "does spell damage count for burned cards", "spell damage and embers",
     "does +1 spell damage count when i burn", "cloud reader and embers", "cloud reader hero power", "cloud reader moon spark"),
    ("Cloud Reader", "Cloud Reader: on the table or in the hearth?", "It does the same in both places. In the hearth nothing can kill it, and it gives mana. The table and the hearth add up, and so do two of them.", "cloud reader on the table or in the fire", "should i burn cloud reader", "two cloud readers", "burn or play cloud reader"),
    ("Mirror Twin", "What does Mirror Twin do with Star Charts and Echo?", "[Star Charts] with him does the Ember three times, [Echo] twice. Two Mirror Twins make each Ember happen three times.", "mirror twin and star charts", "mirror twin and echo", "star charts and mirror twin together", "two mirror twins"),
    ("Mirror Twin", "Should I burn before or after I play Mirror Twin?", "After: he must stand on the table when you burn. In the hearth he does nothing but give mana.", "mirror twin before or after burning", "does mirror twin work in the fire", "mirror twin first"),
    ("Echo", "What can I use Echo on?", "On any stone of yours that has an Ember. It happens again and you choose anew where it goes. The stone stays where it is.", "echo what does it repeat", "echo which cards", "echo moon spark", "echo on falling star", "does echo use up the stone", *on("echo", EMBERS)),
    ("Sky Dancer", "Does Sky Dancer count each card I burn?", "Yes, 3 damage for each: your own burn of the turn, [Star Charts], and a second one with [Hearth Keeper]. Play her before you burn. In the hearth she does nothing but give mana.", "sky dancer before or after burning", "sky dancer and star charts",
     "when should i play sky dancer", "sky dancer how much damage"),
    ("Scroll Keeper", "What does Scroll Keeper copy?", "A spell that lies in your hearth. The stone stays. The copy costs 3 less than is printed on it, however long the stone has lain there.", "scroll keeper and falling star", "scroll keeper no spell", "scroll keeper cost of the copy", "does scroll keeper take the stone", *on("scroll keeper", of_deck("Mage", lambda d: d.kind == SPELL)), "does the copy of scroll keeper stay cheaper", "scroll keeper 3 less forever"),
    ("The Moon Queen", "What does The Moon Queen repeat?", "Every Ember that lies in your hearth, each at an enemy by chance, and with [Mirror Twin] each twice. She costs 1 less for each of them. When she dies she is a stone of yours, and you can take her back and play her again.", "moon queen embers", "moon queen and mirror twin",
     "why does moon queen cost less", "what happens when moon queen dies", *on("the moon queen", EMBERS), "when is moon queen cheap enough", "how many embers for the moon queen"),
    ("Moonlit Warden", "What does Moonlit Warden freeze?", "Whatever he hurts, a hero too, whether he attacks or is attacked. A frozen minion misses its next turn. In the hearth he makes your Embers freeze the minions they hurt, but not the hero.", "moonlit warden when he is attacked", "moonlit warden and embers",
     "does moonlit warden freeze the hero", "moonlit warden rising tide"),
    ("Star Charts", "Does Star Charts use up my burn of the turn?", "No. You can burn another card besides. If the card you choose has no Ember, it is only a stone. It cannot be played without another card in the hand.", "star charts and burning", "star charts burn count", "star charts which card", *on("star charts", EMBERS)),
    # ---- the paladin's
    ("Drill Captain", "Muster or Drill Captain first?", "[Muster] first: his +1/+1 is only for Retainers that stand there when he is played. In the hearth it is the other way round: burn him first, and each new Retainer comes with 1 more Health.", "3 soldiers first or the captain first", "drill captain before or after muster",
     "when should i play drill captain", "captain and soldiers which first", "drill captain and retainers"),
    ("Banner Bearer", "Banner Bearer: on the table or in the hearth?", "With Retainers in the hearth: all of them have +1 Attack there, those already standing too, and nothing can kill it. On the table it helps every other minion of yours, but it has 2 Health.", "banner bearer in the fire or on the table", "should i burn banner bearer",
     "banner guy in the fire", "banner bearer burn or play", "banner bearer or keep"),
    ("The Field Marshal", "Why can't my Retainers attack after I burned The Field Marshal?", "Her Rush is only for Retainers that come after her. Burn or play her first, then call them. They can attack minions at once, but not the hero.", "burned the marshal and my soldiers still cant attack", "field marshal retainers cannot attack",
     "field marshal before or after muster", "field marshal and retainers"),
    ("The Field Marshal", "The Field Marshal: on the table or in the hearth?", "Both let new Retainers attack minions at once. Only on the table does she give them a Shield as well, and she is a 5/5 there.", "field marshal burn or play", "should i burn the field marshal", "field marshal in the fire"),
    ("Retainer", "Which Retainers do my Glows help?", "Each one that comes later, whatever brings it: the hero power, [Muster], [Candle Priestess] or [Lord of the Castle]. Only [Banner Bearer] helps those that stand there already.", "do glows help old retainers", "retainers and glow", "do my soldiers get the glow"),
    ("Call a Retainer", "What makes Call a Retainer cheaper?", f"Each Glow in your hearth, 1 mana each: {of(GLOWS, most=9, last='and')}. With three of them it costs nothing. [Lord of the Castle] there makes it call two.", "hero power of the paladin cheaper", "how do i get free retainers", "paladin hero power cost",
     "why does my hero power cost less"),
    ("Candle Priestess", "When does Candle Priestess call the two Retainers?", "From the hearth, when their turn ends and you have no minion at all. It happens every time, and one minion left alive is enough to stop it. On the table she heals and calls nobody.", "candle priestess no retainers", "candle priestess in the fire",
     "why did two soldiers come", "where did the two retainers come from"),
    ("Loyal Hound", "Does Loyal Hound grow with each Retainer?", "Yes, +1/+1 for each one that comes while he stands there, whatever brings it. [Muster] makes him 4/5. So play him first.", "loyal hound and muster", "loyal hound before muster", "when should i play loyal hound", "loyal hound does he keep it"),
    ("Lord of the Castle", "Who gets a Shield from Lord of the Castle?", "Every Retainer of yours, those that stood there before him too. He himself gets none. The fewer minions you have, the more he calls, up to six in all.", "lord of the castle and retainers", "lord of the castle full side", "how many retainers does lord of the castle call"),
    ("Lord of the Castle", "Take Lord of the Castle back now, or wait until he is cheaper?", "Take him back in the turn in which you can also play him. Waiting makes him 1 cheaper a turn, but in your hand he gives no mana and gets no cheaper.", "take lord back for 5 now or wait", "take the lord back or wait till hes cheaper", "when should i take lord of the castle back"),
    ("Lay Down Arms", "What is left of a minion after Lay Down Arms?", "Attack 1 and Health 1. Taunt, Shield, Poison and Lifesteal stay, and so does what it does when it dies. What it gains afterwards counts as usual.", "lay down arms and taunt", "lay down arms and shield", "does lay down arms take away taunt",
     "lay down arms on ashborn falconer", "lay down arms morning star"),
    ("Golden Oath", "Is Golden Oath for one turn or for good?", "For as long as the minion lives. If it goes back to a hand, it is as printed again. Its Ember is +1/+1 on the same terms.", "does golden oath last", "golden oath permanent", "golden oath snare", "golden oath one turn"),
    ("Sworn Brothers", "Does the copy of Sworn Brothers have a Shield too?", "Yes, both are 3/3 with a Shield. The copy brings no third one. With a full side the second does not come.", "sworn brothers copy shield", "sworn brothers third"),
    # ---- the priest's
    ("The Whisper", "Do I get my minion back that The Whisper took?", "No, it is theirs for good. It can't attack in the turn it is taken, so you have one turn to kill it or to make it small. Only one with Charge or Rush attacks at once.", "priest took my lord do i get him back", "they took my minion", "they stole my minion",
     "how long does the whisper last", "when can i attack with a minion i took", "whisper attack the same turn", "priest took my minion"),
    ("Speaker for the Ashes", "What does Speaker for the Ashes copy?", "Any minion that lies open in their hearth, whatever it costs. The stone stays with them. The copy does not do what it does when played, and it can attack from your next turn on.", "speaker for the ashes when played", "speaker for the ashes what can i choose",
     "how do i stop speaker for the ashes", "why did they get my minion out of my fire", "they copied my minion", "the priest copied my river", "the priest copied my minion"),
    ("Ash Reader", "What does the copy from Ash Reader cost?", "What is printed on it, even if the stone has become cheaper. The stone stays with them. A Trap that lies face down cannot be copied.", "ash reader price", "ash reader trap", "does ash reader take the stone"),
    ("Steal the Fire", "What do I get with Steal the Fire?", "The stone, its 1 mana at once and every turn, and the lower price it has reached. They have 1 mana less from then on. A Trap you take lies open with you and does not spring.", "steal the fire mana", "steal the fire trap", "steal the fire price",
     "they stole my stone", "why have i one stone less"),
    ("Morning Star", "Does Mercy Turned work with Morning Star?", "Yes. Lifesteal heals your hero, so [Mercy Turned] deals the enemy hero as much damage, but only for Health you really got back. At 30 Health there is nothing to heal.", "mercy turned and morning star", "mercy turned lifesteal", "morning star and mercy turned together"),
    ("Mercy Turned", "Why did Mercy Turned deal no damage?", "Nothing was healed. It counts only the health that was missing, on heroes and minions, and only what you restore yourself. [Mercy] on a hero with 29 Health is 1 damage.", "mercy turned did nothing", "mercy turned at full life", "mercy turned full health",
     "mercy turned and open heart"),
    ("Bell Ringer", "Why did Bell Ringer draw nothing?", "No minion was healed. Your hero does not count, nor does a minion that is not hurt. A hurt minion of theirs that somebody heals counts too.", "bell ringer no card", "bell ringer hero", "how do i draw with bell ringer", "bell ringer and mercy"),
    ("Call Them Back", "Whom can Call Them Back bring?", "Any minion card that lies in either graveyard, those that were melted or lost out of a full hand too. A Retainer, a Hound or a Spirit is no card and cannot come. The copy does not do what it does when played.", "call them back retainer", "call them back nobody has died",
     "call them back when played", "what is in the graveyard"),
    ("Last Rites", "Does a minion still do its last thing with Last Rites?", "Yes. What a card does when it dies happens however it is killed: [Mother of the Pack] still leaves two Hounds, and [Ashborn Falconer] is still a stone. A Shield does not help against it.", "last rites and shield", "last rites when this dies", "last rites on falconer",
     "does destroy work through a shield"),
    # ---- the rogue's
    ("Red Cut", "What counts as another card played this turn?", "Any card played from the hand before it, [Throwing Stars] for no mana too. Burning a card, the hero power and attacks do not count.", "does burning count as a card played", "red cut hero power", "how do i get 4 damage with red cut", "does the hero power count as a card",
     "why did red cut deal only 2", "twin knives did nothing", "silent visitor did nothing", "silent visitor didnt destroy", "twin knives did no damage", "why did my combo not work", "does the order of my cards matter"),
    ("The Lone Shadow", "How large can The Lone Shadow become?", "+2/+2 for each card you played before it this turn, for good. After two cards it is 6/6. Cards you play after it do not count.", "lone shadow how big", "lone shadow later cards", "when should i play the lone shadow"),
    ("Out of the Fire", "What is the Rogue's hero power good for?", "For 1 mana you take a stone back and may burn one more card, which gives the mana back at once. So each turn you can change a card for another and have its Ember again. Your own burn of the turn is still free.", "how do i use the rogue hero power",
     "out of the fire what for", "does out of the fire use up my burn", "rogue hero power"),
    ("Night Smuggler", "Does the card stay cheaper when Night Smuggler dies?", "Yes, the 2 are off for good, also when you burn it again. With [The Grandmaster] it is 5 less in all.", "night smuggler and grandmaster", "night smuggler dies", "night smuggler and quick hands", "night smuggler does it stay cheap", "night smuggler and out of the fire"),
    ("Smoke Bomb", "What does a minion cost after Smoke Bomb?", "Its printed cost, however cheap it was before, and it has lost all it gained. One that no card stands for is gone. What it does when played happens again when they play it.", "smoke bomb on a retainer", "smoke bomb token", "smoke bomb full price",
     "smoke bomb when played again"),
    ("Out of the Dark", "How many Shades does Out of the Dark bring?", "One for each card you've taken back in the whole match, by the hero power, by cards or out of an empty deck, as far as there is room: six on your side. They can attack at once.", "out of the dark how many", "out of the dark nothing", "how do i get more shades"),
    # ---- the shaman's
    ("Five Stars", "Five Stars before or after Clear Sky?", "[Five Stars] first: it gives the mana of all your stones again and dims them for the next turn. Then [Clear Sky] lights them again, so it has cost you nothing.", "five stars and clear sky", "clear sky before or after five stars", "clear sky and five stars together",
     "when should i play clear sky"),
    ("Five Stars", "What does Five Stars do with Eye of the Storm?", "You get the mana a second time, and nothing is dimmed as long as she stands there. If she only lies in the hearth, one stone fewer is dimmed.", "five stars and eye of the storm", "eye of the storm and five stars together"),
    ("Tide Dragon", "Why was Tide Dragon so cheap?", "It costs 1 less for each stone dimmed for the next turn. So after [Five Stars], [Black Storm] or [Four Winds] it can come in the same turn, and it hits twice at once: 8 damage.", "how was that dragon so cheap shaman", "tide dragon cost", "how do i make tide dragon cheaper",
     "tide dragon and five stars", "when should i play tide dragon", "when does tide dragon come", "tide dragon and black storm", "tide dragon killed me from nowhere"),
    ("Tide Walker", "Does Tide Walker grow with Eye of the Storm?", "No: with her on the table nothing is dimmed, so he gains nothing. Without her he gains +1/+1 for each stone, also for more than you have. After [Five Stars] he gains as many as your stones.", "tide walker and eye of the storm", "tide walker and five stars",
     "tide walker does not grow", "tide walker and stone elder"),
    ("Eye of the Storm", "Eye of the Storm: on the table or in the hearth?", "On the table nothing of yours is dimmed, and what was dimmed shines again when you play her. In the hearth each card dims one stone fewer, so [Thunderbolt] and the hero power cost you nothing there.", "eye of the storm burn or play",
     "should i burn eye of the storm", "eye of the storm in the fire", "eye of the storm and call a spirit"),
    ("Frog Song", "What if Frog Song hits a minion that does something when it dies?", "That is gone: a Frog simply dies. [Ashborn Falconer] and [The Moon Queen] do not become stones then, and the card does not go to the graveyard.", "falcon guy into a frog does he still go in their fire", "frog and ashborn falconer",
     "frog song and when this dies", "frog song on moon queen", "turn it into a frog does it still"),
    ("Frog Song", "Can a Frog turn back?", "No. If it goes back to a hand it is gone. It has 0 Attack, 1 Health and Taunt, so it stands in your way until you kill it.", "does the frog turn back", "how long is it a frog", "frog taunt"),
    ("Storm Spirit", "What does Storm Spirit make stronger?", "Every spell of yours that deals damage, by 1 for each target: [Black Storm] deals 4 to each. [Thunderbolt] also when you burn it. Two of them make it 2 more.", "storm spirit and black storm", "storm spirit and thunderbolt", "two storm spirits", "what does storm spirit do"),
    ("Wind Singer", "Can the spirits attack with Wind Singer?", "Yes. She gives the 0/2 spirits 1 Attack, so from the turn after they came they can attack, and they hit back too.", "wind singer and spirits", "why cant my stone spirit attack", "stone spirit attack", "wind singer and four winds"),
    # ---- the warlock's
    ("Feed the Fire", "Which cost counts for Feed the Fire?", "The printed one, even if the card has become cheaper. The minion and your own hero both take it. The card becomes a stone, and its Ember happens too.", "feed the fire cost", "feed the fire how much damage", "feed the fire and embers", "feed the fire my own hero", *on("feed the fire", of_deck("Warlock", lambda d: d.key != "feed_the_fire"))),
    ("Everything Burns", "Who wins when Everything Burns kills both heroes?", "Nobody: both fall at the same moment, and the match is a draw. It does 3 damage to both, so it wins only if you have more than 3 Health.", "everything burns when both have 2 life who wins", "everything burns both dead", "both heroes die at once", "everything burns draw"),
    ("Everything Burns", "Does Everything Burns set off their Traps?", "No, it melts every stone of theirs that lies face down, before the damage. So play it before you attack.", "everything burns and traps", "everything burns before or after attacking", "when should i play everything burns"),
    ("Ash Fiend", "Which burns count for Ash Fiend?", "Every card of yours that goes into the hearth while he stands there: your own burn, [Feed the Fire], [Midnight Rite], [Burning Mare] and [Pyre Tender]. Theirs do not count. He keeps it.", "ash fiend before or after burning", "ash fiend and feed the fire",
     "when should i play ash fiend", "ash fiend and pyre tender"),
    ("Lord Under the Fire", "Do the minions Lord Under the Fire calls do what they do when played?", "No. [Red Sky Dragon] burns nobody then, and [Pit Lord] costs you no Health. They can attack from your next turn on. Their stones are gone, so you have less mana.", "lord under the fire and red sky dragon", "lord under the fire when played",
     "can they attack at once lord under the fire", "lord under the fire and pit lord", "who should i call with lord under the fire", *on("lord under the fire", of_deck("Warlock", lambda d: d.kind == MINION and d.key != "demon_gate"))),
    ("The Last Fire", "How much damage does The Last Fire do?", "2 for each stone in your hearth, 18 at the most, and Armor takes its part first. Taunt does not stop it. Afterwards your hearth is empty, so play it to win.", "last fire damage", "last fire and armor", "when should i play the last fire", "how do i finish with the last fire"),
    ("Pyre Tender", "Does the card Pyre Tender burns do its Ember?", "Only if you need not choose a target: [Lantern Goblin] draws a card, [Coal Thrower] does nothing, for your turn is over. When the Druid's or the Warrior's hero power or [Sapling Rite] burns the top card, you choose the target.", "pyre tender ember", "ember of the top card", "sapling rite ember", "bark and claw ember",
     "plate up ember", "top card burned no ember"),
    ("Drink the Heart", "Can I use Drink the Heart on a small minion?", "Yes, and you get the full 3 Health, however little it had left. If it has a Shield, you get nothing.", "drink the heart shield", "drink the heart small minion", "drink the heart how much health"),
    # ---- the warrior's
    ("Shield Rush", "How can the Warrior deal so much damage at once?", "[Iron Wall] gives 3 Armor for each minion you have, and [Shield Rush] turns all Armor into damage, for 3 mana together. With much Armor over there, keep fewer minions out and your Health above it.", "warrior did 21 damage out of nowhere", "iron wall and shield rush",
     "shield rush how much damage", "where did all that damage come from", "how do i stop shield rush", "how do i see shield rush coming"),
    ("Molten Steel", "Which cost counts when I melt a stone?", "The printed one, for [Smelt], [Molten Steel] and [Anvil Brute]. An old cheap stone counts as much as a new one, so melt the dearest you will not need: [The Old River] counts 10.", "molten steel cost", "smelt cheap stone", "how much damage does molten steel do", "which stone should i melt",
     *on("smelt", DEAR_STEEL), *on("molten steel", DEAR_STEEL), *on("anvil brute", DEAR_STEEL), "molten steel on the old river", "melt an old cheap stone"),
    ("Master of the Forge", "What does Master of the Forge do with a melted stone?", "Its card goes to your hand, as cheap as it had become, instead of the graveyard. So [Smelt] on [The Old River] gives you 10 Armor and the card. With [Stone Breaker] a card of theirs comes to you. What the enemy melts goes to the graveyard.", "master of the forge and smelt", "master of the forge and molten steel",
     "master of the forge and stone breaker", "does the melted card come back"),
    ("Forge Maiden", "How many cards can I burn with Forge Maiden?", "One more for each stone you melt while she stands there, in that turn, a stone of theirs with [Stone Breaker] too. So one of your own is replaced at once.", "forge maiden and smelt", "forge maiden second burn", "when should i play forge maiden", "two forge maidens"),
    ("Finishing Cut", "How do I get a minion hurt for Finishing Cut?", "Any damage will do: attack it, or play [Ring of the Hammer], or burn it for 1. A Shield takes that first hit, and then the minion is not hurt yet.", "finishing cut cannot be played", "finishing cut not hurt", "finishing cut and ring of the hammer", "why cant i use finishing cut"),
    ("The Wounded General", "How do I make The Wounded General strong?", "Hurt him by 1, for example with [Ring of the Hammer]: he has 10 Attack at once and can attack in the turn he comes. Healed fully he has 4 again.", "wounded general and ring of the hammer", "wounded general 10 attack", "how do i stop the wounded general", "wounded general healed", "wounded general wont attack hard", "wounded general has only 4 attack", "general is weak"),
    ("Red Mask", "Whom does Red Mask count?", "Every minion that is hurt, yours and theirs and itself. [Ring of the Hammer] with four minions about gives it +4. It keeps the Attack. A hit on a Shield does not count.", "red mask and ring of the hammer", "red mask own minions", "red mask does it keep it"),
    ("Last One Standing", "Whom should I choose with Last One Standing?", "Your own best minion: all others die, yours too, whatever Health or Shield they have. You may also choose one of theirs. What they do when they die happens.", "last one standing own minion", "last one standing shield", "last one standing which one", "when should i play last one standing", "last one standing on my own minion", "can i pick my own minion with last one standing", "who survives last one standing"),
    ("Ember Blade", "Which stones does Ember Blade count?", "All that you have melted in this match before you play it, by any card, theirs with [Stone Breaker] too. Stones you melt later don't make it stronger.", "ember blade melted stones", "ember blade how much attack", "when should i play ember blade", "ember blade already equipped does it still grow", "ember blade grows later", "melting after ember blade"),
    # ---- the druid's
    ("Forest Kirin", "Which cards does Forest Kirin make cheaper?", f"Those with a printed cost of 7 or more: {of(DEAR, most=6, last='and')}. On the table 4 less, in the hearth 2 less, and both add up. It is not off for good: when he goes, the price rises again.", "forest kirin and the old river", "forest kirin ember mountain",
     "two forest kirins", "forest kirin does it stay cheap", *on("forest kirin", DEAR)),
    ("Forest Kirin", "Forest Kirin: on the table or in the hearth?", "In the hearth it is 2 less every turn, and nothing can kill him. On the table it is 4 less, for as long as he lives, so play him in the turn before a very large minion or in the same one.", "should i burn forest kirin", "forest kirin burn or play", "forest kirin in the fire"),
    ("Awaken", "What does Awaken not do?", "The minion does not do what it does when played, and one that asks you to choose, such as [Shape Walker], comes plain. It can attack minions at once. Its stone is gone.", "awaken and the green star", "awaken shape walker", "awaken when played", "whom should i awaken", *on("awaken", of_deck("Druid", lambda d: d.kind == MINION))),
    ("Petal Beast", "Does Petal Beast shrink when I take a stone back?", "No. It is counted once, when it comes. Later stones make it neither larger nor smaller.", "petal beast grows", "petal beast stones later", "how big is petal beast", "petal beast gets smaller", "petal beast lost attack"),
    ("Spring Rain", "Do the cards stay 2 cheaper after Spring Rain?", "Yes, for good: every card that lies in your hearth when you play it, also when you take it back or burn it again. So the more stones, the better.", "spring rain how long", "spring rain does it last", "when should i play spring rain"),
    # ---- everybody's
    ("Ashborn Falconer", "What happens when Ashborn Falconer dies?", "It lies in its owner's hearth as a stone and gives 1 mana every turn. Taken back it costs its 3 again. With nine stones there, it goes to the graveyard.", "ashborn falconer dies", "falcon guy", "why did my minion go into the fire", "ashborn falconer price"),
    ("Hearth Keeper", "What if Hearth Keeper dies?", "Then you have your one burn again. If you have him, burn twice in the turn he comes: he counts at once. Two of them make three burns.", "hearth keeper dies", "two hearth keepers", "hearth keeper the same turn", "hearth keeper take back and burn", "how do i use hearth keeper"),
    ("Stone Breaker", "What can Stone Breaker melt?", "Any stone of theirs, a face-down Trap too. The card goes to their graveyard and they have 1 mana less from their next turn. Take the one that has a Glow, or a large minion that is nearly cheap enough.", "stone breaker trap", "stone breaker which stone", "stone breaker what do i choose",
     "when should i play stone breaker"),
    ("Mirror Maiden", "What does Mirror Maiden copy?", "The minion as it stands there: its Attack, Health, damage and signs, and what it does. It does not do again what it does when played. You may choose one of yours or theirs, or leave her a 3/3.", "mirror maiden copy damage", "mirror maiden and golden oath",
     "mirror maiden when played", "mirror maiden which minion"),
    ("Cellar Scorpion", "Does Cellar Scorpion's Poison kill through a Shield?", "No. The Shield takes the whole hit, Poison too. Break the Shield with something small first, then attack with the Scorpion. It also kills what attacks it.", "does poison kill through a shield", "poison and shield", "scorpion and shield", "scorpion when it is attacked", "poison hero"),
    ("Smoke Drinker", "Whose burns does Smoke Drinker count?", "Yours and theirs, Traps too, and he keeps the Attack for good. Play him before you burn. He gets no Health, so any hit of 3 kills him.", "smoke drinker both players", "smoke drinker before or after burning", "when should i play smoke drinker", "smoke drinker their burns"),
    ("Silver Lancer", "Is Silver Lancer hurt when she attacks at once?", "Not the first time: her Shield takes the blow back. So she kills a minion with 3 Health in the turn she comes, and still stands there.", "silver lancer shield", "silver lancer attack at once", "when should i play silver lancer"),
    ("Red Sky Dragon", "Does Red Sky Dragon hurt my own minions?", "Yes, every other minion on both sides, but no hero. That happens only when you play it from the hand.", "red sky dragon own minions", "red sky dragon friendly fire", "does red sky dragon hit the hero"),
    ("Spirit Steed", "When should I burn Spirit Steed?", "In the turn in which you attack with several minions, before you attack: each of them has +1 Attack until the turn ends. Minions that come later get nothing.", "spirit steed now or later", "spirit steed ember", "spirit steed before or after attacking", "should i burn spirit steed", "spirit steed burn or play"),
    ("Ember Mountain", "Why does Ember Mountain cost 1 more when I take it back?", "It costs 1 less for each stone you have, and it was one of them itself. The number on its stone already counts that.", "ember mountain price", "ember mountain got dearer", "ember mountain cost", "how do i make ember mountain cheaper"),
    ("Ash Gleaner", "Do I have to burn a card with Ash Gleaner?", "Only if you take one back. You may burn the same card again for its Ember. Neither counts as your burn of the turn.", "ash gleaner must i burn", "ash gleaner same card", "ash gleaner and my burn", "how do i use ash gleaner"),
    # ---- what a first evening asks of the rules
    ("#turn", "Can I do something in their turn?", "No. A Trap that lies in your hearth springs by itself when what it waits for happens. All else belongs to your own turn.", "can i play something in their turn", "react to their card", "answer their move", "play a card when they attack", "can i react to what they do", "can i do anything while they play", "respond to their card", "can i interrupt them", "what can i do when its not my turn", "do i just watch during their turn", "is there anything to do on the opponents turn"),
    ("#fighting", "Do I have to attack?", "No. But a minion that stays back does not protect your hero: only one with Taunt stands in the way.", "do my minions have to attack", "must i attack every turn", "keep a minion back", "do my minions block if they stay", "must i attack", "can i skip attacking", "is it ok not to attack", "can i just stay back and not attack", "what if i dont attack", "forced to attack"),
    ("#fighting", "Does the minion I attack hit back?", "Yes, at the same moment, with its whole Attack, so both can die. A hero you attack does not hit back.", "does the defender hit back", "do both minions get hurt", "what if both die", "does their hero hurt my minion", "why did my minion get damage when it attacked", "does it hurt me when i attack", "do i take damage when i attack a minion", "does the one i attack fight back", "why did my minion get hurt when it attacked", "do both minions take damage", "who takes damage in a fight", "can two minions kill each other", "both minions died", "do they both die", "is it a trade when both die", "they killed each other"),
    ("#fighting", "Does what is left of a hit go on to the hero?", "No. A minion with 8 Attack that hits one with 2 Health does no more than kill it.", "is the rest of the damage lost", "does damage go through a minion", "big minion against a small one", "damage left over"),
    ("#hearth", "Can I see what they burned?", "Yes. Their stones lie before them, and each one tells which card it is. Only a Trap lies there face down.", "see what they burned", "what lies in their hearth", "can they see what i burned", "which cards are in their hearth", "look at their stones"),
    ("#hearth", "Can I burn my last card?", "Yes. You draw two new ones as your next turn begins.", "burn the only card in my hand", "what if my hand is empty", "no cards left in my hand"),
    ("#hearth", "Can I take a Trap back?", "Yes, like any other stone, in place of your burn. In your hand it is a card again, and you may burn it once more later.", "take back a trap", "get my trap back", "trap back in my hand", "wrong trap burned"),
    ("#playing", "Where do used cards go?", "Played spells, dead minions and stones that melted go to the graveyard. A card you burned lies in your hearth instead, and from there you can have it back.", "where do my used cards go", "what is the graveyard", "can i look at the discard pile", "where is my dead minion", "get a card back from the graveyard", "where did my card go after i played it", "what happens to a card i played", "where are my dead minions", "card went away after i used it", "what is in the graveyard", "can i see which cards were played", "where is the discard pile", "show me the graveyard", "see what was played already", "look at used cards", "what cards did they use", "can i see their graveyard", "open the discard pile"),
    ("#start", "Is it bad to go second?", "No. Whoever goes second is dealt six cards instead of four, and has 1 more mana in the first turn.", "is it better to go first", "is it better to go first or second", "what does the second player get", "why did they get more cards than me", "is it bad to go second", "do i want to start", "advantage of going first", "does the second player get something extra", "is starting good", "should i go first or second"),
    ("#turn", "Can I end my turn without doing anything?", "Yes, at any time. But mana you do not spend is lost, and a turn without a burn costs you a mana in every later turn.", "do i have to play all my cards", "end my turn without doing anything", "can i skip my turn", "can i pass", "do i have to use everything", "skip my turn", "can i do nothing", "end turn early", "nothing to do this turn", "pass the turn", "can i keep cards for later", "should i empty my hand", "must i play everything", "is it ok to hold cards back", "do unplayed cards go away"),
    ("#fighting", "Can I play cards after I attack?", "Yes. Burning, playing and attacking come in any order, until you end the turn. So attack first where it shows you which card you need.", "play a card after attacking", "is my turn over after an attack", "attack first or play cards first", "play more cards after the attack", "can i still do something after attacking", "after the attack can i go on", "does attacking end my turn", "is my turn over when i attack"),
    # ---- what a second evening asks
    ("Star Charts", "How much does an Ember do with Star Charts?", "Twice what it does alone: [Falling Star] then takes 4 from their hero, [Lantern Goblin] draws 2 cards and [Temple Guardian] gives 6 Armor. Use it on a strong Ember, and burn a card without one by hand.", "star charts on falling star how much", "which card for star charts", "star charts best card", "star charts with lantern goblin", "what should i burn with star charts"),
    ("Anvil Brute", "What if Anvil Brute melts no stone?", "Then he comes as he is printed, a 2/6, and attacks from your next turn on. You may always leave your stones alone, and with an empty hearth there is nothing to melt.", "anvil brute without melting", "do i have to melt with anvil brute", "anvil brute has only 2 attack", "anvil brute no rush"),
    ("Tide Walker", "What makes Tide Walker grow?", "Each stone you Dim while he stands there gives him +1/+1: [Thunderbolt], [Fox Spirits] and [Four Winds] give 1, [Black Storm] and [Stone Elder] 2, and [Five Stars] as many as you have stones. Your hero power Dims 1 too, and so does burning [Thunderbolt].", "tide walker with thunderbolt", "tide walker grows", "how do i make tide walker bigger", "which cards dim", "tide walker five stars", "tide walker hero power"),
    ("Pyre Tender", "Does Pyre Tender empty my deck too fast?", "Seldom. You then lose 3 cards a turn and not 2, so a deck that lasts about thirteen turns lasts about ten, and most matches are over by then. What he burns are stones, and you can take those cards back.", "pyre tender killing my deck", "pyre tender burns my deck", "is pyre tender bad", "pyre tender deck empty", "pyre tender good cards burned"),
    ("Lord Under the Fire", "Which minions step out with Lord Under the Fire?", "You choose, up to three of the minions that lie in your hearth, and fewer if your side is full. Take the largest ones. The stones they were are gone.", "lord under the fire which minions come", "can i choose who comes out", "who steps out of the fire", "lord under the fire less than three"),
    ("Bell Ringer", "How many cards does Bell Ringer draw with Candle Priestess?", "One for each hurt minion of yours, at the end of every turn. A minion with full Health is not healed and draws nothing.", "bell ringer with candle priestess", "bell ringer and candle priestess together", "bell ringer combo", "how do i draw a lot as priest"),
    ("Call Them Back", "Can the Priest bring back a minion that I killed?", "Yes, with [Call Them Back]: a copy of any minion card that has died, theirs or yours, with all its Health, for 5 mana or less. So keep a card for the second time that gets rid of a large minion.",
     "if i kill <minion> does the priest get it back", "does a dead minion come back", "i killed it and it is there again", "they brought back what i killed", "can they revive <minion>"),
    ("Open Heart", "How many minions are too many against the Priest?", "Four. [Open Heart] deals 2 to each and costs 1 less for each, so with four there it costs only 2. Keep the next ones in your hand, above all Retainers: only what has 3 Health or more lives through it.",
     "how many soldiers is too many against the priest", "how many minions against the priest", "how many retainers against the priest", "the priest killed all my soldiers", "too many small minions against the priest"),
    ("Call Them Back", "Can Call Them Back bring one of their minions?", "Yes. You choose among the minions that died on both sides, and the copy is yours. Take the best one, whoever it belonged to.", "call them back their minion or mine", "call them back enemy minion", "whose graveyard", "can i bring back their dead minion"),
    ("Awaken", "Is Awaken good on The Horned King?", "Yes: he costs you 5 mana and not 8, and he has Charge of his own, so he can attack their hero at once. Any other minion gets Rush by [Awaken] and attacks only minions in the turn it comes.", "awaken on the horned king", "awaken best minion", "which minion for awaken", "awaken then attack the hero", "awaken with charge"),
    ("#hearth", "Can a minion attack in the turn it comes out of the hearth?", "Only with Charge or Rush, just as if you had held it in your hand: [The Horned King] can attack their hero at once. The turns in the hearth make it cheaper, not ready. The others attack from your next turn on.", "horned king from the hearth can he attack at once", "attack with a minion i took back", "minion from the hearth is sleeping", "does it have to wait after the hearth", "take back and attack the same turn", "why cant my minion from the hearth attack"),
    ("#hearth", "What if I have no stone left in the hearth?", "You still have 1 mana each turn, and each card you burn gives 1 more at once. Your next turns are weak, so empty the hearth only when it wins the match, as with [The Last Fire].", "whole hearth melted what now", "what happens when the hearth is empty", "my hearth is empty", "no stones left", "i melted everything", "zero stones", "do i have mana without stones"),
    ("#hearth", "Can I burn a minion that is on the table?", "No, only cards from your hand. A minion on the table stays until it dies, and then it goes to the graveyard. Two become stones when they die: [Ashborn Falconer] and [The Moon Queen].", "burn a minion on the board", "put a minion back into the hearth", "can i burn a played card", "burn my own minion", "move a minion from the table to the hearth", "do retainers burn too", "can i burn a retainer"),
    ("#hearth", "Does a burned card come back by itself?", "No, you must take it back: that is your burn of the turn, unless a card does it for you. Only when your deck is empty does each draw bring you your oldest stone.", "do burned cards return", "will i get the burned card again", "when do i get my burned card back", "is the burned card drawn again", "do stones come back to my hand"),
    ("#hearth", "Can I use my hero power twice in a turn?", "No, once a turn. It is ready again in your next one. Mana you have left over is lost, so use the power whenever 2 mana remain.", "hero power twice", "can i use my hero power again", "how often can i use the hero power", "power is used up", "hero power every turn"),
    ("#abilities", "How do I get rid of a Shield?", "Hit it with anything small first: a hero power, a Retainer or an Ember of 1 damage. The Shield takes that one hit, however large, and then it is gone. [Smoke Bomb], [Last Rites], [The Whisper] and [Lay Down Arms] deal no damage and work through it.", "how do i kill something with a shield", "break a shield", "get through the shield", "shield blocks everything", "how do i remove the divine shield", "jaws and shield", "how much does a shield stop", "minion with a shield does not die", "the shield ate my big spell", "how do i kill a minion with taunt and shield", "what is the shield around the minion", "why does my minion do no damage to the shield"),
    ("#abilities", "Can a hero be frozen?", "Yes, when [Moonlit Warden] hurts it, or an Ember of yours does while he lies in your hearth. A frozen hero misses its next attack with a weapon. It can still play cards and use its power.", "does freeze work on heroes", "freeze the hero", "my hero is frozen", "frozen hero", "can i freeze their face", "hero with ice on it"),
    ("#fighting", "Why did my minion go back to my hand?", "[Snare] or [Smoke Bomb] sent it there. Everything it had gained is gone, and you pay for it again: its full price, and 2 more after [Snare].", "my minion went back to my hand", "minion returned to hand", "why is my minion in my hand again", "they sent my guy back", "my minion disappeared from the table and is in my hand", "why does my minion cost 2 more"),
    ("#fighting", "Can my hero and my minions attack in the same turn?", "Yes, in any order. Each minion that was there before this turn attacks once, and your hero once, if it has Attack.", "can i attack with a weapon and a minion", "attack with everything", "how many attacks do i have in a turn",
     "how many of my minions can attack", "can all my minions attack"),
    ("Ember Blade", "How long does Ember Blade last?", "For two attacks of your hero, then it breaks. The number on the grey square says how many are left.", "do weapons break", "when does my weapon break", "how often can i hit with my weapon", "why is my weapon gone", "how long does a weapon last"),
    ("#hearth", "What can I burn?", "Any card in your hand: a minion, a spell, a weapon or a Trap. Not what already lies on the table.", "can i burn a weapon", "can i burn a spell", "can i burn every card", "which cards can i burn", "are there cards i cannot burn", "can i burn a minion"),
    ("#winning", "How much life does a hero have?", "30, all nine of them. Healing never goes above it. Armor comes on top and is lost first.", "which hero has the most life", "how much life do i start with", "do all heroes have the same life", "maximum life", "how much health does the enemy hero have"),
    ("#hearth", "How much mana do I have next turn?", "One for each stone in your hearth, and one more that you always have. Burn a card then, and it is another one at once. A dimmed stone gives nothing that turn.", "how do i know how much mana i have next turn", "how is my mana counted", "how much mana does the hearth give",
     "what is the most mana i can have", "how many mana per stone", "how does mana work", "where does mana come from"),
    ("#fighting", "How do I stop a minion that attacks at once?", "With a minion of your own with Taunt: it must be attacked before your hero, with Charge too. As the Hunter, [Snare] sends the attacker back to their hand.", "how do i stop a charge minion", "what helps against charge", "what helps against rush",
     "they play a minion and it hits me right away"),
    ("#hearth", "Can the enemy do something to my hearth?", "Yes. [Stone Breaker] melts a stone of yours. The Priest takes one with [Steal the Fire], and copies what lies there with [Ash Reader] and [Speaker for the Ashes]. The Warlock's [Everything Burns] melts your face-down ones.", "can the enemy steal my hearth",
     "can they destroy my stones", "are my stones safe", "can they take my stones", "can i lose a stone to the enemy", "how do i attack their hearth", "can i destroy their stones"),
    ("#playing", "Which cards make a minion larger for good?", "[Golden Oath] gives one +4/+4, [Beast Friend] a Beast +2/+2, [Drill Captain] your Retainers +1/+1 and [Paper Ward] 2 Health. That stays as long as the minion is there. What says “this turn” is gone when the turn ends.",
     "can a retainer get bigger for good", "make a minion stronger forever", "does the bonus stay", "how long does plus one attack last", "is the buff permanent", "how do i make my minion bigger"),
    ("#playing", "Can I hit my own minion with a spell?", "Yes, if the card says “a minion” or “any target”. The Warrior wants it: [Ring of the Hammer] makes [The Wounded General] strong. What says “enemy” cannot touch yours.", "does a spell hit my own minions", "can i damage my own minion", "can i aim at my own minion", "friendly fire"),
    ("#words", "What is the difference between Rush and Charge?", "Both attack in the turn they come. With Rush a minion can attack only minions in that turn, with Charge their hero too.", "rush or charge", "can rush attack the hero", "can charge attack the hero", "what does charge do", "what does rush do"),
    ("#turn", "How many cards can I play in one turn?", "As many as your mana pays for. Only tending the hearth and your hero power go once a turn.", "how many spells can i play", "how many minions can i play in one turn", "how often can i use what in a turn", "what can i do only once a turn", "is there a limit of cards per turn"),
    ("#hearth", "Do both players burn cards?", "Yes. Each has a hearth of its own and may burn one card a turn. You see the stones of the other side, and what they cost; only a Trap lies face down.", "does the enemy have a hearth too", "does the computer burn too", "can i see their hearth", "whose fire is that",
     "what are the stones on their side"),
    ("#playing", "Which Traps are there?", "Four, and only the Hunter has them. [Snare] sends an attacker back, [Powder Keg] hits all your minions when you attack the hero, [Ambush] calls two Hounds when you attack a minion, and [Jaws] does 4 damage to a minion you play.", "how do i see which traps they have",
     "which hero has traps", "what could their trap be", "what is that face down stone", "what traps can they have", "do all heroes have traps", "is it a trap"),
    ("#fighting", "Does the order of my attacks matter?", "You choose the order, one after the other, and each blow is over before the next. So clear a minion with Taunt first, and send the others at the hero after it.", "in which order do my minions attack", "do they all attack at the same time", "who should attack first"),
    ("#abilities", "Is there Silence?", "No. What comes nearest is [Frog Song]: the minion is a [Frog], and nothing else is left of it. [Lay Down Arms] takes only its numbers: what else it can do stays.", "how do i silence a minion", "what does silence do", "does it work when it is silenced", "a silenced minion", "how do i take away what a minion does", "remove the ability of a minion", "remove its text"),
)

ADVICE: tuple[Row, ...] = (
    ("#fighting", "Does the computer attack my hero or my minions?", "Both. Where it may choose, more than half of its attacks go at your hero, and nearly all of them once you have 12 Health or less. So have a minion with Taunt by then.", "does the computer go for my face or my minions", "does the computer attack my hero", "how does the computer play",
     "will the computer attack me or my minions", "what does the computer attack first"),
    ("#start", "Which cards do I keep at the start, and which do I put back?", "Keep what costs 3 or less and one very expensive card to burn first. Put back cards that wait for something: a minion of yours, a card played before them, or many stones.", "which cards do i throw back",
     "what do i keep at the start", "mulligan", "which cards should i keep", "should i put it back at the start", "good starting hand", "what to keep in the opening hand", "what do i mulligan", "which cards do i want first", "what is a good first hand", "which cards to throw back"),
    ("#hearth", "Should I take a card back now, or wait until it is cheaper?", "Take it back in the turn in which you can also play it. Waiting makes it 1 cheaper a turn. In your hand it gives no mana and gets no cheaper.", "take it back now or wait", "wait till its cheaper", "when is a card cheap enough", "take back now or later"),
    ("#fighting", "They have more minions than I can fight. What now?", f"Hit them all at once: {of(HIT_ALL, most=6)} is best when three or more stand there. Keep a minion with Taunt before your hero until you have it. If your Health is low, kill what hits hardest first.", "they have too many minions", "i am losing the table",
     "how do i come back", "i am behind what do i do", "too many small minions", "what do i do against a full board", "which spell hits everything", "how do i kill all minions", "their side is full of minions"),
    ("Retainer", "How do I beat many little Retainers?", f"Kill [Banner Bearer] and [Loyal Hound] first. When four or more stand there, hit all at once: {of(HIT_ALL, most=6)}. If [Candle Priestess] lies in their hearth, leave one weak one alive, or two new ones come.", "how to beat paladin with all those little guys",
     "how do i beat paladin", "too many little soldiers", "all those retainers", "how do i stop retainers", "what beats many small minions", "they have so many minions", "swarmed", "too many small minions", "their board is full of little guys", "how to clear the board", "kill all their minions at once", "retainers and break of day", "kill all the retainers at once", "how do i deal with many small ones"),
    ("Red Sky Dragon", "Should I burn Red Sky Dragon or keep it?", "Early, burn it: 2 damage now, and it gets cheaper there until you can pay for it. Take it back and play it when their side is full of minions with 3 Health or less and yours is not.", "burn red dragon for 2 damage or keep him", "red dragon burn or keep", "red sky dragon burn or play",
     "when should i play red sky dragon"),
    ("Falling Star", "When should I play Falling Star?", "On their hero for the last 6 Health, or on a minion you can kill in no other way. Early, burn something else first: its 2 damage and its 6 count for more at the end.", "should i burn falling star", "falling star on a minion or the hero"),
    ("Rising Tide", "When should I play Rising Tide?", "When three or more of their minions have 4 Health or less. With [Cloud Reader] in the hearth it deals 5. Until then its Ember is 1 damage to each of them.", "should i burn rising tide", "rising tide and cloud reader", "rising tide now or later"),
    ("Cold Moon", "When should I play Cold Moon?", "When their side is full and would hurt you: nothing there attacks in their next turn. It wins you a turn, so use it to build your own side or before [Rising Tide].", "cold moon now or later", "cold moon and rising tide"),
    ("Finishing Cut", "When should I play Finishing Cut?", "Keep it for their largest minion. It costs 1 whatever it kills, and any small hit first is enough.", "keep finishing cut", "finishing cut now or later"),
    ("Last Rites", "When should I play Last Rites?", "Keep it for a minion you cannot beat in a fight. For the small ones the Ember is enough, 2 damage for no mana.", "keep last rites", "last rites now or later", "should i burn last rites"),
    ("Lay Down Arms", "When should I play Lay Down Arms?", "On their largest minion, before you attack: then any [Retainer] kills it. Do not spend it on a small one.", "lay down arms before or after the attack", "keep lay down arms", "lay down arms now or later"),
    ("Frog Song", "When should I play Frog Song?", "On what you cannot kill, before you attack, for the Frog has Taunt and something small must kill it first. Keep it for a very large minion or for one that does something when it dies.", "keep frog song", "frog song now or later", "frog song before or after the attack"),
    ("The Whisper", "When should I play The Whisper?", "On the largest minion they have, and with room on your side. Burn it early: at 8 mana it is too dear for a long time, and it gets cheaper there.", "whisper now or later", "should i burn the whisper", "whisper which minion"),
    ("Snare", "When should I burn Snare?", "When they have one large minion that will attack: it costs them a whole turn to play it again. Against many small ones [Powder Keg] is better.", "should i burn snare", "which trap should i burn", "which trap first", "snare or powder keg", "snare or jaws first", "snare or powder keg first"),
    ("Powder Keg", "When should I burn Powder Keg?", "When several small minions of theirs are about to attack your hero. It deals 2 to each of them and to their hero.", "should i burn powder keg", "powder keg now or later"),
    ("Jaws", "When should I burn Jaws?", "When their side is empty or weak and they must play a minion. It is lost on a cheap one, and you cannot choose which.", "should i burn jaws", "jaws now or later"),
    ("Ambush", "When should I burn Ambush?", "When you have a minion on the table that they want to attack, and room for two more.", "should i burn ambush", "ambush now or later"),
    ("Muster", "Should I burn Muster or play it?", "Play it when you have three stones, best after [Loyal Hound] and before [Drill Captain]. Burned it brings one soldier at once, and three turns later the card costs nothing.", "should i burn muster", "burn muster or keep it", "muster now or later", "muster burn or play",
     "when should i play muster"),
    ("Lord of the Castle", "Should I burn Lord of the Castle?", "Yes, in the first turn if you have him. From there your hero power calls two Retainers and costs 1 less. Later take him back and play him.", "burn lord of the castle first", "lord of the castle burn or play", "lord of the castle first turn", "burn field marshal or lord of the castle first"),
    ("Candle Priestess", "Candle Priestess: on the table or in the hearth?", "In the hearth, and early. She makes your hero power cheaper there, and whoever clears your side only makes room for two new Retainers.", "should i burn candle priestess", "candle priestess burn or play"),
    ("The Old River", "Should I burn The Old River?", "Yes, as early as you can. It gets 2 cheaper each turn, so after three turns the 9/9 costs 4. The Warrior melts it for 10 besides.", "should i burn the old river", "the old river burn or keep it", "the old river when do i take it back"),
    ("Sapling Rite", "When should I play Sapling Rite?", "In your first two turns, whenever you have it: it is a second stone in that turn, and one that is 3 cheaper already.", "sapling rite now or later", "keep sapling rite"),
    ("Five Stars", "When should I play Five Stars?", "When you have five stones or more and a hand full of cards for the mana. You have next to nothing to spend in the turn after, so use it to win the table or the match.", "five stars now or later", "keep five stars"),
    ("Black Storm", "When should I play Black Storm?", "When three or more of their minions have 3 Health or less. You have 2 mana less in the next turn, so do not play it against a single one.", "black storm now or later", "keep black storm"),
    ("Everything Burns", "Do I play Everything Burns when I have minions too?", "Yes, when theirs are more, or when yours have more than 3 Health. Look at your own Health first: it hurts both heroes.", "everything burns my own minions", "everything burns now or later"),
    ("Dark Bargain", "When should I use Dark Bargain?", "When 2 mana are left over and you have more than about 12 Health. Below that each card may cost you the match.", "dark bargain too dangerous", "how often should i use dark bargain", "is dark bargain worth it"),
    ("Pit Lord", "Should I play Pit Lord early?", "Better burn him first. His 4 damage to yourself hurt most in the first turns, and later he costs next to nothing.", "should i burn pit lord", "pit lord burn or play", "pit lord on turn three"),
    ("Steal the Fire", "When should I play Steal the Fire?", "When they have more stones than you, for then it is cheap. Take the stone they are waiting for, the turn before it is cheap enough for them.", "steal the fire which stone", "steal the fire now or later"),
    ("Open Heart", "When should I play Open Heart?", "When four or more of their minions stand there: then it costs 2 and hits them all. With [Mercy Turned] on your side the healing hurts their hero as well.", "open heart now or later", "open heart and mercy turned"),
    ("Silent Visitor", "When should I play Silent Visitor?", "Right after another card, and on their largest minion. [Throwing Stars] costs nothing and is enough as the card before it.", "silent visitor now or later", "silent visitor and throwing stars", "keep silent visitor"),
    ("Smoke Bomb", "When should I play Smoke Bomb?", "On a minion that came cheap out of the hearth or was made large: it goes back at its full price. On a small one it is wasted.", "smoke bomb now or later", "smoke bomb which minion"),
    ("Shield Rush", "When should I play Shield Rush?", "When your Armor is enough to kill the hero, or a minion you cannot let live. Afterwards you have no Armor left.", "shield rush now or later", "should i burn shield rush", "keep shield rush"),
    ("Iron Wall", "When should I play Iron Wall?", "When they have three minions or more. With [Shield Rush] in your hand it is as much damage as Armor.", "iron wall now or later", "keep iron wall"),
    ("Golden Oath", "When should I play Golden Oath?", "On a minion that can attack this turn, best on one with a Shield. Not on one that they can easily send back or destroy.", "golden oath now or later", "golden oath on which minion", "should i burn golden oath"),
    ("Mirror Maiden", "When should I play Mirror Maiden?", "When a minion larger than 3/3 stands there, on either side. Early she is a good first card to burn.", "mirror maiden now or later", "should i burn mirror maiden"),
    ("#turn", "How many cards are left in my deck?", "The number on the deck at your side says it. Theirs has one too.", "cards left in my deck", "how big is my deck still", "how many cards do they have left", "where do i see how many cards i have left", "count cards in deck", "how many cards remain", "what is still in my deck", "which cards are left in my deck"),
    ("#winning", "I am ahead. How do I finish it?", "Go for the hero with everything as soon as your minions, your weapon and the spells in your hand are enough for two turns. Until then kill only what is dangerous to you. Do not wait long: their hearth grows each turn, and big cards come back out of it.", "how do i finish when i am ahead", "how do i end the match", "their hero is almost dead", "how do i get the last damage in", "i am winning how do i close it out", "how do i end the game", "finish them off", "they are almost dead", "how to win from here", "i have more than them what now"),
    ("#winning", "I am behind. How do I come back?", "Clear the table first, one spell for many minions where you can, and put a Taunt before your hero. Take back an old stone: a big card that has lain long is cheap now. Hit the hero again when the table is even.", "i am losing what do i do", "how do i come back", "they are stronger than me", "my hero is low", "what do i do when i am behind", "i am losing", "they have much more than me", "how do i turn this around", "is it lost already", "help i am losing", "they are winning what can i do", "how to survive", "can i still win this", "i keep losing", "i have only a little life left"),
    ("#winning", "How long does a match take?", "Most end between the seventh and the eleventh turn of each side.", "how many turns does a match take", "how long is a game", "when is it over", "short or long match", "how many turns does a match last", "is it a long game", "when is the game usually over", "how many minutes is a match", "how many rounds until somebody wins"),
    ("#winning", "What is the strongest card?", "None wins alone, and in 950 matches of the computer against itself no card made a win much more likely. Best is the card that fits what lies there: ask here about one, and it says when to play it and when to burn it.", "what is the best card", "which card is the best", "most powerful card", "which cards are good", "which card wins", "best card", "best card in the game", "which card is op", "which card wins games", "what card should i look for", "top cards"),
    ("#winning", "Which hero is the strongest?", "The Paladin. In 950 matches of the computer against itself he won 63 of 100, the Rogue and the Druid 43, and all the others about half.", "what is the best deck", "which deck wins most", "strongest deck", "are the decks even", "which class is the best", "which hero wins most"),
    ("#turn", "In which order do I do things in my turn?", "Burn first, for the stone gives its mana at once. Then play what makes the others stronger, attack, and play last what comes to stay behind. A spell that clears the table comes before your own new minions.", "what should i do first in my turn", "what do i do first", "order of a turn", "burn first or play first", "order of things in a turn", "what do i do now", "whats the best order", "play first or attack first", "should i attack before i play cards", "what comes first in my turn"),
    ("#turn", "I have much mana and no good cards. What do I do?", "Take a large card back from your hearth and play it in the same turn: it got 1 cheaper with every turn it lay there. Then use your hero power, 2 mana each turn. A hand of small cards is best played two or three a turn.", "what do i do with ten mana and no good cards", "too much mana", "mana left over", "what do i spend my mana on", "nothing to play late in the match", "my hand is empty and i have mana"),
    ("#abilities", "How do I stop them from healing?", "You cannot forbid it. Kill the minions that do it first, [Candle Priestess] and [Morning Star], and hit their hero hard in a single turn at the end, so that there is no turn left to heal. Nobody gets above 30 Health, so healing early is worth little.", "stop them from healing", "they keep healing", "their hero always heals", "how do i beat healing", "enemy gains life back every turn", "against the healer"),
    ("#fighting", "How do I protect my hero?", "Kill their minions while they are small: each one hits you every turn from then on. Put a minion with Taunt before you, such as [Temple Guardian] or [The Old River], for they must attack it first. Armor and healing buy a turn or two.", "protect my hero", "my hero takes too much damage", "they always hit my face", "how do i stay alive", "defend my hero", "how do i stop them from attacking me", "losing life too fast"),
    ("Grandfather Tree", "Grandfather Tree: draw or heal?", "Draw, as long as they cannot finish you in the next two turns: 3 cards are more than the 8 Health. Heal when the minions they have could take you within two turns.", "grandfather tree draw or heal", "grandfather tree which choice", "three cards or eight health"),
    ("#fighting", "Many small minions or a few large ones?", "Against the Mage, the Shaman and the Paladin a few large ones, for [Rising Tide], [Black Storm] and [Break of Day] hit your whole side at once. Against the Rogue and the Priest two middling ones: [Smoke Bomb] and [The Whisper] take only one, the best.",
     "is it better to have many or big minions", "one big minion or many small ones", "how many minions should i have on the table", "should i play all my minions"),
    ("#winning", "Should I hurry, or play for a long match?", "Hurry against the Mage and the Priest: they win most of the long matches. The Druid does little in the first three turns, so win then or have it low. Last out against the Rogue, who wins most of the short ones.", "should i play fast or slow", "is it better to win fast",
     "how do i win quickly", "how do i win faster", "who is strong late", "which hero wins long matches", "is time on my side"),
    ("#turn", "How do I slow the enemy down?", "Freeze a minion with [Cold Moon] or [Moonlit Warden], and it misses its next attack. [Snare] and [Smoke Bomb] send one back, and it costs more. [Stone Breaker] takes a stone, so they have 1 mana less from then on.", "how do i make the enemy waste his turn",
     "how do i stop them from attacking", "how do i win time", "make them lose a turn", "how do i take away their mana"),
)


BURN = {
    "Moon Spark": "Play it: 3 damage to a minion against the 1 of its Ember. Burn it when no minion is worth it and you have nothing dearer to burn.",
    "Echo": "Burn it early for 1 damage. Later play it, when a strong Ember lies in your hearth to repeat, such as [Rising Tide] or [Red Sky Dragon].",
    "Star Charts": "Play it, with a good Ember in your hand: the card it burns does its Ember twice. In the hearth it only gives mana.",
    "Cold Moon": "Burn it when one strong minion is about to attack: its Ember freezes that one. Play it when there are several.",
    "Sky Dancer": "Play her, and burn a card after that: each burn is 3 damage. In the hearth she only gives mana.",
    "Moonlit Warden": "Burn it, and early: from then on every Ember of yours freezes what it damages. Take it back late, when you need a 3/5 on the table more.",
    "Mirror Twin": "Play him before you burn: on the table he lets every Ember happen twice. In the hearth he only gives mana.",
    "Scroll Keeper": "Play it once a good spell lies in your hearth: it copies that spell into your hand, 3 cheaper. In the hearth it only gives mana.",
    "The Moon Queen": "Burn her when she comes early, she gets cheaper there. Play her when four Embers or more lie in your hearth, for all of them happen again.",
    "Lantern Goblin": "Burn it: its Ember draws a card, so you have a stone and lose nothing. On the table it is only a 2/2.",
    "Coal Thrower": "In the first turns play it if you have nothing else for the mana. Later burn it for 1 damage.",
    "Silver Lancer": "Play it: it can attack a minion at once, and its Shield takes what hits back. In the hearth it only gives mana.",
    "Temple Guardian": "Play it when you need something to hide behind: 7 Health with Taunt. Burn it for 3 Armor when you have better things to play.",
    "Stone Breaker": "Play it, and wait for a stone that is worth melting: a Glow, a Trap or a large card that has become cheap. In the hearth it only gives mana.",
    "Mirror Maiden": "Burn her early. Take her back when a large minion stands on either side: she becomes a copy of it, for 5 mana or less.",
    "Ember Mountain": "Keep it in the hand if you can: every stone in your hearth makes it 1 cheaper, so with seven stones the 8/8 costs 4. Burn it early only when you have nothing else to burn.",
    "Smoke Drinker": "Play it, and early: every card that either of you burns makes it 1 stronger. In the hearth it only gives mana.",
    "Hearth Keeper": "Play it: with it you may burn a second card every turn. In the hearth it only gives mana.",
    "Smelt": "Play it, with a dear card in your hearth: [The Old River] is 10 Armor and a card for 1 mana. Do not burn it, for it is worth only 1 there.",
    "Finishing Cut": "Play it, and keep it for a large one: it destroys any minion of theirs that has been hurt, even by 1. In the hearth it only gives mana.",
    "Ring of the Hammer": "Burn it when 1 damage finishes a minion or hurts one for [Finishing Cut]. Play it when it kills several at once, or together with [Red Mask] or [The Wounded General].",
    "Shield Rush": "Burn it early for 3 Armor. Take it back when you have much Armor: all of it becomes damage, best at the hero to end the match.",
    "Forge Maiden": "Play her, in the first turns or in the turn in which you melt stones: each one you melt lets you burn one more card.",
    "Molten Steel": "Play it: it deals as much damage as the stone you melt had printed on it, 10 with [The Old River]. Early on a strong minion, late on the hero.",
    "Red Mask": "Play it, before the damage comes: every minion that is hurt, yours or theirs, makes it 1 stronger. In the hearth it only gives mana.",
    "Ember Blade": "Burn it early. Take it back when you have melted three stones or more: it has 1 more Attack for each.",
    "Iron Wall": "Play it when they have three minions or more: 3 Armor for each, and a card. In the hearth it only gives mana.",
    "Anvil Brute": "Burn it early. Play it when a dear card lies in your hearth to melt: with [The Old River] it has 12 Attack and can attack a minion at once.",
    "Last One Standing": "Play it when their side is full, and choose who lives: one of your own if you have one. In the hearth it only gives mana.",
    "Master of the Forge": "Play him, before you melt: then the cards you melt go to your hand and are not lost. In the hearth he only gives mana.",
    "The Wounded General": "Burn him first, 8 mana is far away. Take him back when [Ring of the Hammer] can hurt him in the same turn: then he attacks at once with 10.",
    "Ashborn Falconer": "Play it. When it dies it is a stone in your hearth all the same, so you get both.",
    "Old Fox": "Play it when another Beast stands there or comes next, for each has 1 more Attack. In the hearth it only gives mana.",
    "Beetle Keeper": "Play it in your second turn and let it die: that lays a Trap out of your deck, besides the card you burn.",
    "Patient Trapper": "Play it once a Trap of yours has sprung: it sets that one again. In the hearth it only gives mana.",
    "Blade Rat": "Play it: 4 damage at once, at a minion or at the hero. In the hearth it only gives mana.",
    "Aimed Shot": "Play it with a Beast on your side: then it is 5 damage and not 3. When their hero is low, keep it for the end.",
    "Open the Pit": "Burn it, unless they have three minions or more: one Hound comes for each of them.",
    "Beast Friend": "Play it when one of your Beasts stands there, best one that can attack now: it gets +2/+2 and Taunt. In the hearth it only gives mana.",
    "Chain Fang": "Play it when they have several small minions: it attacks at once, and again after each one it kills. If it comes in the first turns, burn it and take it back.",
    "Mother of the Pack": "Burn her early: a Hound comes at once and can attack. Take her back three turns later for 3 mana.",
    "The Old Tracker": "Play it once two Traps of yours or more have sprung: it sets them all again. In the hearth it only gives mana.",
    "The Horned King": "Burn him if he comes in the first turns. Take him back when you can pay for him in the same turn: 7 damage at once.",
    "Ash Gleaner": "Play it when a stone of yours has become cheap enough to play: it takes that one back and burns another card, so you lose no stone. In the hearth it only gives mana.",
    "Loyal Hound": "Play it, before you call Retainers: each one makes it +1/+1. In the hearth it only gives mana.",
    "Fox Guard": "Play it beside a strong minion, which gets a Shield. Burn it when you call Retainers every turn, for then each comes with Taunt.",
    "Lay Down Arms": "Play it, and keep it for their largest minion: it becomes a 1/1. In the hearth it only gives mana.",
    "Golden Oath": "Burn it when +1/+1 wins a fight now. Play it on a minion that can attack in this turn, or on one with Taunt.",
    "Break of Day": "Play it when three or more of theirs have 2 Health or less. It leaves yours alone. In the hearth it only gives mana.",
    "Drill Captain": "Burn him early, for every Retainer after that has 1 more Health. Play him when three Retainers or more stand there already.",
    "Sworn Brothers": "Play it: two 3/3 with a Shield each for 5 mana. In the hearth it only gives mana.",
    "Wandering Healer": "Burn it when your hero has lost 3 Health or more and you have better things to play. Play it when 4 Health save a good minion.",
    "Bell Ringer": "Play it, before you heal minions: each one healed draws you a card. In the hearth it only gives mana.",
    "Paper Ward": "Play it on a minion that will fight: 2 more Health, and you draw a card. Burn it when your hero needs the 3 Health more.",
    "Ash Reader": "Play it once something good lies in their hearth: you get a copy of it. In the first turn there is hardly anything to copy.",
    "Burning Prayer": "Play it on a minion with 3 Health or less, when your hero has lost some Health. In the hearth it only gives mana.",
    "Steal the Fire": "Play it when they have more stones than you, for it costs 1 less for each. Take a Glow, or a large card that has become cheap.",
    "Mercy Turned": "Burn it early. Play it when you have healing in the hand for the same turn, for every point you heal hurts their hero.",
    "Call Them Back": "Burn it early, for nobody has died yet. Play it when a large minion lies in either graveyard: you get a copy of it for 5 mana.",
    "Speaker for the Ashes": "Burn it early. Play it once a large minion lies in their hearth: you get that one and a 5/5.",
    "The Whisper": "Burn it early, 8 mana is far away. Take it back when they have put down the minion you cannot beat: it is yours for good.",
    "Morning Star": "Burn it first: each turn it costs 1 less. Take it back when you are under attack and can pay for it in the same turn.",
    "Cellar Scorpion": "Keep it for a large minion: it can attack at once and kills whatever it hits. In the hearth it only gives mana.",
    "Throwing Stars": "Play it: it costs nothing, and it counts as the other card for [Red Cut], [Twin Knives] and [Silent Visitor].",
    "Quick Hands": "Play it when two of your stones are cheap enough to play in the same turn. In the hearth it only gives mana.",
    "Red Cut": "Play it as the second card of a turn: then it is 4 damage and not 2. Burn it only when you have nothing better to burn.",
    "Ring of Blades": "Play it when two or more of theirs have 1 Health left: it draws a card as well. In the hearth it only gives mana.",
    "Night Smuggler": "Play it early: every card you take back while it stands there costs 2 less. In the hearth it only gives mana.",
    "Roof Runner": "Play it early: nobody can attack or choose it until it has attacked, and it draws a card each time it does. In the hearth it only gives mana.",
    "Twin Knives": "Play it as the second card of a turn, for only then does it deal its 2 damage. In the hearth it only gives mana.",
    "The Lone Shadow": "Burn it early. Play it in a turn after two other cards or more: each makes it 2/2 larger.",
    "Out of the Dark": "Burn it early: one Shade comes at once. Take it back late, when you have taken many cards back in the match: one Shade comes for each.",
    "Silent Visitor": "Burn it early. Later play it as the second card of a turn: it destroys any minion of theirs.",
    "The Grandmaster": "Burn it early. Play it when two good cards lie in your hearth: both come back 3 cheaper still.",
    "Thunderbolt": "Burn it: its Ember does just the same, and you pay no mana for it. Play it when you have burned a card already in this turn.",
    "Clear Sky": "Play it in a turn in which you have dimmed stones: they shine again, and you draw a card. Burn it early if you have nothing else to burn.",
    "Wind Singer": "Play it beside other minions, for each of them has 1 more Attack. In the hearth it only gives mana.",
    "Tide Walker": "Play it, before the cards that dim your stones: each dimmed stone makes it +1/+1. In the hearth it only gives mana.",
    "Fox Spirits": "Play it: two 2/3 with Taunt for 3 mana. In the hearth it only gives mana.",
    "Frog Song": "Play it, and keep it for their largest minion or one that does something when it dies. In the hearth it only gives mana.",
    "Black Storm": "Play it when two or more of theirs have 3 Health or less. It leaves yours alone. In the hearth it only gives mana.",
    "Four Winds": "Burn it early: a Stone Spirit with Taunt comes at once. Take it back later and all four spirits come.",
    "Stone Elder": "Play it: a 6/6 with Taunt for 4 mana, and two stones less in your next turn. With [Eye of the Storm] on the table you lose none.",
    "Tide Dragon": "Burn it early. Take it back for the turn in which you dim many stones, with [Five Stars] or [Black Storm]: it costs 1 less for each, and hits twice at once.",
    "Grinning Goblin": "Burn it: an Imp comes at once, and you take no damage. Played, the 3/2 costs you 2 Health.",
    "Feed the Fire": "Play it on a strong minion, with a dear card in your hand to burn. Your hero takes the same damage, so not when you are low.",
    "Midnight Rite": "Play it: you draw two cards and have one more stone. Burn the cheaper of the two when your Health is low.",
    "Ash Fiend": "Play it early, before you burn: every card you burn after that makes it +1/+1. In the hearth it only gives mana.",
    "Pyre Tender": "Play it early: at the end of each turn of yours it burns one more card, for 1 Health. In the hearth it only gives mana.",
    "Drink the Heart": "Play it on a minion with 3 Health, or on the hero when that ends the match, and best when you have lost 3 Health yourself. In the hearth it only gives mana.",
    "Everything Burns": "Play it when more of theirs than of yours have 3 Health or less. When your side is the stronger one, burn it.",
    "Burning Mare": "Play it: 5 damage at once, and after each attack it burns one more card. In the hearth it only gives mana.",
    "The Last Fire": "Burn it if it comes early, it gets cheaper there. Take it back when twice your stones are enough to end the match, for your hearth is empty after it.",
    "Lord Under the Fire": "Play it when three large minions lie in your hearth: all three step out at once. If he comes early, burn him and take him back.",
    "Spring Rain": "Play it: it draws a card, and every card in your hearth is 2 cheaper for good. So the more lie there, the better, but it is never lost.",
    "Sapling Rite": "Play it in the first turn you can: it is one more stone, 3 cheaper besides. In the hearth it only gives mana.",
    "Thorn or Seed": "Play it on a minion with 3 Health, or on one with 1 and draw a card. Burn it early if nobody is there to hit.",
    "Wild Swing": "Play it when one of theirs has 4 Health or less and small ones stand beside it. In the hearth it only gives mana.",
    "Petal Beast": "Burn it early. Take it back when you have seven stones or more, for it is as large as their number.",
    "Shape Walker": "Play it: with Charge when 4 damage at once are worth it, with Taunt as a 4/7 when you are under attack. In the hearth it only gives mana.",
    "The Woods Walk": "Burn it early: one Treant comes at once and can attack a minion. Take it back later for three of them.",
    "Awaken": "Burn it early. Play it when a very large minion lies in your hearth: it steps out for 5 mana and can attack a minion at once.",
    "Grandfather Tree": "Play it: three cards when your hand is empty, 8 Health when you are under attack. In the hearth it only gives mana.",
    "The Green Star": "Burn it first, 10 mana is far away. Take it back when you can pay for it in the same turn: with eight stones it deals 8 damage as it comes.",
}
"""Whether to burn a card or play it: its words, the guides, and what the computer does with it in 1,200 matches on Regular."""


def _either(name: str) -> Row:
    """Burn it or play it."""
    return (name, f"Should I burn {name} or play it?", BURN[name], f"should i burn {name}", f"burn {name} or keep it", f"{name} in the fire or on the table", f"when should i play {name}", f"is {name} good", f"should i keep {name}", f"burn {name} or cast it", f"what do i do with {name}")


def _size(d: Def) -> Row:
    """Its numbers, for whoever asks how strong it is without having it before them."""
    name = d.name
    costs = f"{d.cost} mana" + (f", and {d.mellow} less for each turn it has lain in the hearth" if d.cost and d.mellow else "")
    if d.kind != MINION:
        return (name, f"What does {name} cost?", costs[0].upper() + costs[1:] + ".", f"how much does {name} cost", f"{name} cost", f"how much mana do i need for {name}")
    return (name, f"How strong is {name}?", f"It has {d.atk} Attack and {d.hp} Health. It costs {costs}.", f"how much damage does {name} do", f"{name} how much damage", f"how much health does {name} have", f"{name} attack and health", f"how big is {name}", f"what does {name} cost", f"how much does {name} cost", f"{name} cost")


def about() -> Iterator[Row]:
    for d in SERVED:
        yield _use(d)
        if not d.is_trap:
            yield _size(d)
        if d.is_trap:
            yield _past(d)
        else:
            yield _burn(d)
            yield from _hold(d)
        if d.name in BURN:
            yield _either(d.name)
        if d.kind == MINION:
            yield _beats(d)
    for cls in LISTS:
        yield _power(CARDS[cls])
        yield from _hero(cls)
    yield from RULES
    yield from ADVICE
