"""What people ask about the cards of Minecraft while they play. `tests/table/test_minecraft_cards.py` plays what the cards print.

The first half is made for every card of the decks out of its data; `RULES` and `ADVICE` are written."""
from __future__ import annotations

from collections.abc import Iterator
from itertools import combinations_with_replacement

from src.cards.minecraft.world import DECKS, KEYWORDS
from src.engine import minecraft_core as C
from src.engine.minecraft_core import BLOCK, BUILDING, EVENT, FOLK, GEAR, MONSTER, Card
from src.wiki.about import Row, listed, of

DECK_CARDS = [C.card(n) for n in dict.fromkeys(n for names in DECKS.values() for n in names)]
SERVED = [*DECK_CARDS, *(C.card(n) for n in ("Torch", "Wall", "Iron Sword", "Village Guard", "Zombie Child", "Hidden Creeper"))]
MOBS = [c for c in SERVED if c.mob]
NEEDS = {
    "Village Reinforcements": "The sun or a torch must light that lane, and it needs room.", "Explore Map": "Not a lane that is at the bottom already.",
    "Strip Mine": "Take your own trip first: after it no lane is left for you.", "Find Diamonds": "Any lane, also one you have mined this turn.",
    "Creeper Ambush": "By day too.", "TNT Blast": "A Bed is a building and takes 4.", "Blood Moon": "Play it before the monsters.",
    "Disfigure": "It may be a mob of yours too.", "Putrefy": "Not a wall, a torch or a door.", "Glistening Oil": "You need room in that lane.",
    "Fog Roll": "All of it for both sides.", "Drag to the Dark": "In a lane or in your base.", "Goatman's Hex": "In the lanes and in your base.",
}
"""What an event can be played on or what goes before it, where its words do not say it."""
SPARED = {"Phyrexian Crusader": "Events cannot be aimed at it.", "The Man from the Fog": "In the dark nothing can strike or aim at it: light its lane with a torch first, or wait for day."}


def amounts(price: tuple) -> str:
    """"1 iron and 2 redstone"."""
    return listed([f"{n} {name + 's' if name == 'diamond' and n > 1 else name}" for name, n in zip(C.MATERIALS, price) if n])


def words_of(card: Card) -> str:
    """Its signs in words, and its text."""
    out = []
    for key, (name, said) in KEYWORDS.items():
        if key in card.keys and key != "bed":
            out.append(f"Worker: it mines the ground of its lane instead of striking, and brings {amounts(card.work)} more." if key == "worker" else f"{name}: {said[0].lower()}{said[1:]}")
    return " ".join([*out, card.text]).strip()


def _use(card: Card) -> Row:
    """What it does, and the rule of its kind that its words do not say: where it may stand, and when it acts."""
    name = card.name
    advised = name in WHEN
    also = [f"what does {name} do", f"how does {name} work", f"how do i use {name}", f"what is {name} for", *([] if advised else [f"is {name} good", f"when should i play {name}", f"should i keep {name}"])]
    if card.mob:
        acts = "" if "quick" in card.keys else "It acts from your next turn on, and guards its lane at once."
        if name == "Hidden Creeper":
            acts = "It acts from your next turn on."
        if card.token:
            where = ""
        elif "both" in card.keys:
            where = "" if card.kind == FOLK else "At night it can also come onto a dark, empty square of their base."
        else:
            where = "Folk come only into a lit lane, so the cave needs a torch." if card.kind == FOLK else "Monsters come only into a dark lane, by day that is the cave, or at night onto a dark, empty square of their base."
        return (name, f"What does {name} do, and where can it come?", " ".join(filter(None, (words_of(card), where, acts))), *also,
                f"why cant i put {name} there", f"where can i put {name}", f"when can {name} attack", f"why cant {name} attack", f"cant put {name} in the lane")
    if card.kind in (BLOCK, BUILDING):
        where = "It goes into a lane, or onto any empty square of your base." if name == "Torch" else "It goes onto any empty square of your base."
        return (name, f"What does {name} do, and where can I build it?", " ".join(filter(None, (words_of(card), where, f"It has {card.hp} health."))), *also, f"where do i put {name}", f"best place for {name}")
    if card.kind == GEAR:
        kind = {"weapon": "weapon", "armor": "armor", "tool": "tool"}[card.slot]
        return (name, f"What does {name} do?", f"{card.text} You wear it from now on. It is your {kind}: a new {kind} takes its place, and when you wake in your Bed it is gone.", *also, f"how do i use the {name}", f"how long do i keep {name}")
    return (name, f"What does {name} do?" if advised else f"What does {name} do, and when can I play it?", f"{card.text} {NEEDS[name]}", *also, f"why cant i play {name}", f"what can i use {name} on")


def trips(price: tuple) -> tuple[int, ...] | None:
    """The fewest lanes to mine oneself, from nothing and with every lane fresh, that pay for it."""
    for n in range(1, 7):
        for lanes in sorted(combinations_with_replacement(range(3), n), key=lambda way: len(set(way))):
            depth, got = [0, 0, 0], [0] * 5
            for lane in lanes:
                depth[lane] = min(C.DEEPEST, depth[lane] + 1)
                got = [a + b for a, b in zip(got, C.GROUND[lane, depth[lane]])]
            if all(a >= b for a, b in zip(got, price)):
                return lanes
    return None


TIMES = ("", "once", "twice", "three times", "four times", "five times", "six times")


def _pay(card: Card) -> Row:
    """What it costs, and which lanes bring that."""
    lanes = trips(card.cost)
    way = listed([f"the {C.LANES[n]} {TIMES[lanes.count(n)]}" for n in range(3) if n in lanes])
    first = " You can pay that in your first turn." if all(a >= b for a, b in zip(C.START[0], card.cost)) else ""
    return (card.name, f"What do I need for {card.name}?", f"It costs {amounts(card.cost)}. If you mine alone and have nothing yet: {way}.{first}",
            f"what does {card.name} cost", f"how do i get the materials for {card.name}", f"where do i get what {card.name} costs", f"how long until i can play {card.name}", f"i cant pay for {card.name}")


TIMES_WORD = {2: "two", 3: "three"}
KILLS = {"TNT Blast": lambda c: c.hp <= C.card("TNT Blast").n, "Putrefy": lambda c: True, "Disfigure": lambda c: c.hp <= C.card("Disfigure").n, "Drag to the Dark": lambda c: True}
"""The events that destroy a whole mob at once, and which."""


def _rid(card: Card) -> Row:
    """How it is destroyed: its health, what hits back, and the cards that do it at once."""
    name, more = card.name, "at least " if card.own else ""
    hits = -(-card.hp // C.card("Iron Sword").atk)
    said = [f"It has {card.hp} health and hits back for {more}{card.atk}. With an [Iron Sword] you strike it down {'at once' if hits == 1 else f'in {TIMES_WORD[hits]} turns'}."]
    if name in SPARED:
        said.append(SPARED[name])
    else:
        at_once = [n for n, can in KILLS.items() if can(card)]
        said.append(f"One card does it: {listed([f'[{n}]' + (' if it stands in the dark' if n == 'Drag to the Dark' else '') for n in at_once], 'or')}.")
    if "flies" in card.keys:
        said.append("Only a guard that flies or has Reach stops it.")
    if "deadly" in card.keys:
        said.append("A mob that touches her is destroyed, so strike her yourself or with a Ranged one.")
    if "floats" in card.keys:
        said.append("A mob that strikes it goes back to its owner's hand, so strike it yourself.")
    if "bursts" in card.keys:
        said.append("It does not blow up when it is destroyed, but it does hit back.")
    if name == "Compleated Villager":
        said.append("It leaves you 1 oil.")
    return (name, f"How do I get rid of {name}?", " ".join(said), f"how do i kill {name}", f"how do i beat {name}", f"what stops {name}", f"what is good against {name}", f"how do i stop {name}", f"what can kill {name}", f"{name} is too strong")


def on(name: str, those: tuple[str, ...]) -> list[str]:
    """One card's ways to be asked about together with each of these."""
    return [w for other in those for w in (f"{name} and {other}", f"{name} against {other}")]


FLIES = tuple(c.name for c in MOBS if "flies" in c.keys)
REACH = tuple(c.name for c in MOBS if c.keys & {"flies", "reach"})
DIGS = tuple(c.name for c in MOBS if "digs" in c.keys)
BEGINS = tuple(c.name for c in SERVED if c.kind == BUILDING and c.turn_begins)
ENDS = tuple(c.name for c in SERVED if c.kind == BUILDING and c.turn_ends)
AIMED = ("TNT Blast", "Disfigure", "Putrefy", "Glistening Oil", "Drag to the Dark")
SUM = ("Furnace", "Farm Plot", "Chest", "Beacon", "Village Watchtower", "Monster Spawner", "Elder Guardian", "Panda Forager", "Pillager Patrol", "Sangromancer", "Mycosynth Garden", "Ravager")
ONCE = ("Crafting Table", "Enchanting Table", "Vorinclex, Voice of Hunger", "Sleep-Stealer")
"""The cards of which two do twice as much, and those of which the second adds nothing."""

RULES: tuple[Row, ...] = (
    # everybody's
    ("#mobs", "Does a mob that has struck still guard?", "No. It is tired and guards nothing until your next turn, an [Iron Golem] too. Whoever shall guard must neither strike nor mine.", "he attacked does he still block", "can it attack and guard", "can my mob strike and still defend", "iron golem attacked does he still block"),
    ("#mobs", "Can a mob step and then strike?", "No, a step is its one thing for the turn, but it guards its new lane. [Spider] may strike after a step, and [Shadow Crawler] in a dark lane.", "move and attack", "can i step and mine", "change the lane and strike", "why cant it attack after moving"),
    ("#mining", "Can my worker and I both mine the forest?", "No, each lane is mined once a turn, by you or by one worker. Go to another lane yourself.", "my helper and me both mining the forest", "two workers in one lane", "can two workers mine the same lane", "worker cant mine"),
    ("#mining", "Why does my worker always bring the same?", "Only your own trips dig a lane deeper, and [Explore Map] and [Find Diamonds]. A worker takes what is there. Mine the lane twice yourself, then leave it to him.", "worker keeps getting the same", "mine doesnt level up", "does a worker make the lane deeper", "my worker gets no more"),
    ("#mining", "Why can't my worker mine?", "It came this turn, or it has stepped. Or the lane was mined already this turn, by you or by another worker. Or it is dark there, and folk need light to work: put a torch there.", "why did my villager not mine", "my worker does nothing", "worker cant work"),
    ("#base", "Do buildings work in the turn I build them?", f"{listed([f'[{n}]' for n in BEGINS])} from your next turn on, when it begins. {listed([f'[{n}]' for n in ENDS])} already when this turn ends. The others at once.", "does chest work this turn", "when does my building start", "when does it start to work", "why is my farm not giving me anything", "my farm does nothing", "my chest gives nothing", "when does my farm start", "why does my chest do nothing"),
    ("#mining", "What is the quickest way to diamonds?", "The cave gives one from your third trip on. [Find Diamonds] digs it to the bottom at once and gives you one, and [Explore Map] saves one trip.", "how do i get diamonds fast", "fastest diamonds", "how many times must i mine for a diamond"),
    ("#turn", "Do I lose my materials at the end of the turn?", "No. What you do not spend stays, as much and as long as you like. Only cards take it, such as [Ratman] and [Pillager Patrol].", "do i lose my wood", "can i save wood for later", "does wood stay", "is there a limit for wood", "do materials carry over", "can i save wood and stone", "do i lose wood and stone i dont use", "is unused wood and stone lost", "keep wood and stone for later", "leftover wood and stone", "what happens to wood and stone i dont spend", "save up wood and stone for a big turn"),
    ("#you", "Is it dangerous to mine in the cave?", "As in every lane you stand there until your next turn. If no mob of yours guards that lane, they can strike you directly, past all your walls. In the cave their monsters can come by day as well.", "is it dangerous to mine", "my player is standing in the lane is that bad", "i am standing in the cave", "can they hit me when i mine", "is mining risky", "safe to mine", "my villager died in the cave why", "why did my worker die", "my worker was killed"),
    ("#strikes", "My strike was bigger than the mob. Where does the rest go?", "On into the base behind it: the front square, the middle one, the back one, then the player. So a big strike at a small guard wastes nothing. A [Phyrexian Walker] and an [Iron Door] stop all of it.", "where does the rest of the damage go", "does damage go through", "overkill damage", "too much damage on a small mob"),
    ("#strikes", "I hit the player and their health did not move. Why?", "They wear [Diamond Armor]: every hit on them deals 3 less. Use one hit of more than 3, or make them lose health without a hit. Or something in their base took the strike.", "hit him for 3 and his hearts didnt move", "my hit did nothing to the player", "no damage to the player", "he takes no damage"),
    ("#strikes", "Which mobs can guard against one that flies?", f"Those that fly or have Reach: {listed([f'[{n}]' if ',' not in n else n.partition(',')[0] for n in REACH])}. Your walls still take its hit, and in your turn anybody can strike it.", "who can block a flying mob", "flying mob goes past my guard", "phantom goes right past my golem", "what has reach", "can iron golem block the dragon", *(f"what guards against {n}" for n in FLIES)),
    ("#strikes", "Do walls stop a mob that flies?", "Yes. Flying helps it past guards only. Its hit goes into the front square, the middle and the back one like any other.", "does a flying mob fly over walls", "can the dragon fly over my wall", "wall against flying"),
    ("#strikes", "What gets past a guard?", "Mobs that fly pass all who neither fly nor have Reach. Nothing guards against [Shadow Crawler] in the dark, and no folk against [Phyrexian Crusader]. [Skeleton Archer] may pick any mob in its lane. A monster inside the base is past them all.", "how do i get past a guard", "go around the guard", "it always makes me hit the guard", "how do i get past the golem", "why did my guard not guard", "they hit me although i have a guard", "when is the right time to strike the player"),
    ("#strikes", "What gets past walls?", f"{of(DIGS, last='and')} destroy every block their hit meets and go on. [Spider] hits over blocks. A monster you put into their base at night stands behind them. [Ender Dragon] destroys all blocks there as it comes. An [Iron Door] holds all but the last two.", "how do i get past a wall", "how do i break walls", "too many walls", "they have walls everywhere", "what breaks a wall"),
    ("#light", "How do I put a torch out?", "One strike is enough: in a lane once no guard is awake there, in a base when the hit comes to its square. [Lost Soul] puts out the one in her lane as she comes, [Herobrine] all of them, and [Fog Roll] darkens them until your next turn.", "how do i get rid of their torch", "destroy a torch", "there is a torch in the cave and i cant play", "put out the light", "torch in the way of my monsters"),
    ("#light", "Does a torch in the cave keep monsters out?", "Yes, by day and by night, as long as it burns. It lights the cave for both sides, so your own monsters cannot come there either. Those who stand there already stay.", "torch in the cave", "should i light the cave", "torch in a lane monsters", "does my torch help them too"),
    ("#base", "Do my guards protect me from a monster in my base?", "No, it is past them all, and past the walls. It strikes you or something beside it. Strike it yourself, wherever it stands, or with a mob in the lane before its column.", "monster in my base hits me past my guard", "how do i kill the thing inside my base", "can my mob hit the monster in my base", "monster inside what can i do"),
    ("#bed", "Do I keep my sword when I wake in the Bed?", "No. You wake with 20 health, but sword, armor and tool are gone, and so is the Bed. Your materials, cards and mobs stay.", "do i keep my diamond sword when i wake up", "what do i lose when i wake up in bed", "do i lose my gear in the bed", "what happens when my bed wakes me"),
    ("#bed", "Can I get rid of oil?", "No, no card takes it off again. At 8 you lose, with a Bed or without. So destroy the mobs with the Oil sign before they reach you, and [Mycosynth Garden] early.", "how do i remove oil", "does oil go away", "heal oil", "what do i do against oil", "what does oil do", "how much oil is too much", "the enemy put oil on me"),
    # the village
    ("Wall", "What is a Wall good for?", "It stands in your base and takes the strikes that come down its lane before they reach what is behind it, or you. It also keeps monsters off its square at night. It hits nobody back.", "should i build a wall", "do walls help", "wall or torch", "where do i put a wall"),
    ("Alex's Scout", "Does the torch of Alex's Scout stay?", "Yes, it stays in that lane when she leaves or is destroyed, until somebody puts it out. She may come into the dark cave and mine there in the same turn.", "alex's scout in the cave", "alex's scout torch", "can alex's scout mine at once"),
    ("Villager Mason", "Where does the Wall of Villager Mason go?", "Onto any empty square of your base, at once and for nothing. It has 4 health, also with a [Crafting Table]: that one helps only Walls you craft.", "villager mason wall", "villager mason and crafting table"),
    ("Panda Forager", "Does Panda Forager heal me when a worker mines the forest?", "Yes, each time the forest is mined by you or a worker of yours, in whatever lane the panda stands. You never go over 20.", "panda forager worker", "panda forager in another lane"),
    ("Allay Courier", "Which gear does Allay Courier bring?", "The next one in your deck, you do not choose. If there is none left, or your hand is full, she brings nothing.", "allay courier which card", "can i choose what allay courier brings"),
    ("Wolf Pack", "Which mobs count for Wolf Pack?", "All others of yours in its lane, tired ones too, when it strikes. So first bring the others, then strike with the pack. It may act in the turn it comes.", "wolf pack how much attack", *on("Wolf Pack", ("Village Reinforcements",))),
    ("Snow Golem", "How long does Snow Golem hold a mob?", "What it strikes is tired at once, through its owner's next turn, and still in yours after that: it neither strikes nor guards. Only when the golem strikes, not when it is struck.", "snow golem frozen", "does snow golem freeze when it guards", "how long is my mob frozen", "how long does the ice last", "my mob is frozen", "why is my mob still tired"),
    ("Iron Golem", "What does Iron Golem stop?", "While he is awake, strikes in all three lanes must hit him or another guard there. Past him go mobs that fly, [Phyrexian Crusader], [Shadow Crawler] in the dark, and whatever stands in your base.", "iron golem three lanes", "why do i have to hit the iron golem in another lane", *on("Iron Golem", ("Phyrexian Crusader", "Phantom", "Wither", "Ender Dragon", "Shadow Crawler")), "does iron golem block for the whole base", "does iron golem guard everywhere"),
    ("Village Reinforcements", "Can Village Reinforcements come into a dark lane?", "No, the sun or a torch must light it. A [Beacon] is not enough for them. In a lane with three mobs only one guard finds room.", "village reinforcements at night", *on("Village Reinforcements", ("Beacon", "Torch"))),
    ("Crafting Table", "Do my old Walls get stronger from Crafting Table?", "No, only those you craft while it stands, and they keep it. An [Iron Sword] you wear deals 2 more at once, and only while the table stands.", "crafting table old walls", "crafting table iron sword", "crafting table destroyed"),
    ("Furnace", "When does Furnace give iron?", "Each time a lane is mined, by you or a worker: up to 3 iron a turn. [Strip Mine] counts for each lane it mines.", "furnace how much iron", *on("Furnace", ("Strip Mine", "Steve's Helper"))),
    ("Farm Plot", "Does Farm Plot heal my Bed and my walls?", "No, only you and your mobs, and nobody over the health they started with. The first time is when your next turn begins.", "farm plot heal bed", "when does farm plot heal"),
    ("Village Watchtower", "Whom does Village Watchtower hit?", "All their mobs in the lane before it, and the monsters in its column of your base, for 2 each time your turn ends. Also in the turn you build it, and also those nobody can aim at.", "village watchtower which lane", "village watchtower monster in my base", *on("Village Watchtower", ("Phyrexian Crusader", "The Man from the Fog")), "does the watchtower see in the dark", "what does the watchtower do at night", "does the watchtower hit in the dark"),
    ("Iron Door", "What gets past Iron Door?", "No strike does, not even the one that breaks it. Digging and climbing do not help: it must lose its 8 health. [TNT Blast] and [Ender Dragon] destroy it at once, and [Enderman] carries it off.", "how do i break the iron door", "iron door how much", *on("Iron Door", ("Ravager", "Creeper", "Spider", "TNT Blast", "Ender Dragon", "Enderman"))),
    ("Beacon", "Does Beacon keep monsters out of the lanes?", "No. It lights them only for your folk, so they can come and work there. For everybody else a lane without a torch is as dark as before. In your base it lights its square and those beside it.", "beacon monsters", "beacon at night", *on("Beacon", ("Shadow Crawler", "Drag to the Dark", "Fog Roll"))),
    ("Enchanting Table", "How hard do I strike with Enchanting Table?", "2 more than before: 3 with your bare hand, 5 with an [Iron Sword], 8 with a [Diamond Sword]. The sweep of the Diamond Sword stays at 2.", "enchanting table iron sword how much damage", "enchanting table without a sword", *on("Enchanting Table", ("Iron Sword", "Diamond Sword"))),
    # digging and gear
    ("Explore Map", "Can I still mine the lane after Explore Map?", "Yes, and it gives more already. Play it before your own trip.", "explore map before or after mining", "explore map then mine"),
    ("Strip Mine", "Should I mine before or after Strip Mine?", "Before. Take your own trip first, for it digs deeper, and let your workers and your strikes go before it too: after it all lanes are mined and all your mobs are tired. Strip Mine itself digs no lane deeper.", "strip mine before or after i mine", "strip mine order", "does strip mine make the lanes deeper", "strip mine workers"),
    ("Find Diamonds", "On which lane should I play Find Diamonds?", "On the cave: only there does the bottom give a diamond with every trip. The one it finds you get on any lane.", "find diamonds which lane", "find diamonds in the forest"),
    ("Iron Pickaxe", "When does Iron Pickaxe mine?", "When you strike in a lane that was not mined this turn: you get what lies there, and it gets one deeper. Not when you strike a monster in your own base.", "iron pickaxe strike and mine", "does the iron pickaxe dig deeper", "iron pickaxe did nothing"),
    ("Diamond Sword", "Whom does the sweep of Diamond Sword hit?", "All their other mobs in the lane you strike in, 2 each, tired ones too, even when you strike the base there. Only the one you aim at hits back.", "diamond sword other mobs", "does diamond sword hit all"),
    ("Diamond Armor", "What goes past Diamond Armor?", "What takes health without a hit: [Wither] as it comes, Sheoldred, your own [Carnophage] and [Phyrexian Arena]. And oil that no hit brings, from [Mycosynth Garden] and [Compleated Villager]. What strikes you for 3 or less does nothing.", "diamond armor oil", "does armor stop oil", *on("Diamond Armor", ("Wither", "Sheoldred, the Whispering One", "Blaze", "Compleated Steve", "Mycosynth Garden"))),
    ("Elder Guardian", "When does Elder Guardian hit?", "Each time you or a worker of yours mines a lane: all their mobs in it, and in that column of your base, take 1. [Strip Mine] counts for each lane it mines. It need not stand there itself.", "elder guardian which lane", *on("Elder Guardian", ("Strip Mine",))),
    ("Warden", "Does Warden hurt my own mobs?", "Yes, every other mob in the lanes takes 2, yours too, and those nobody can aim at. Monsters inside a base are spared.", "warden my own mobs", "warden friendly fire"),
    ("Ender Dragon", "What does Ender Dragon destroy?", "All walls, doors and torches in their base. Not the buildings, not the Bed, and not the torches in the lanes.", "ender dragon bed", "ender dragon buildings", *on("Ender Dragon", ("Iron Door", "Wall", "Torch"))),
    ("Shulker Sentry", "What happens to a mob that strikes Shulker Sentry?", "Its hit counts, and then it goes back to its owner's hand, even if the sentry is destroyed. A mob that was no card, such as a [Village Guard], is gone. You yourself can strike her and nothing happens to you.", "my mob went back to my hand", "why is my mob back in my hand", "shulker sentry strikes", *on("Shulker Sentry", ("Village Guard", "Zombie Child", "Iron Golem"))),
    # the raid
    ("Zombie", "Does a torch burn a Zombie?", "Not at once. It burns at daybreak if it stands in the light, and by day all but the cave is lit anyway. So a torch matters only for one in the cave.", "if i put a torch by the zombie does it burn", "torch next to a zombie", "when does a zombie burn", "how do i save my zombie", "zombie at daybreak"),
    ("Zombie", "When does Zombie bring a Zombie Child?", "When it strikes itself, destroys a mob and is still there. Not when it is struck and hits back, and not in a full lane.", "zombie child when", "zombie killed a mob and nothing came"),
    ("Skeleton Archer", "Can Skeleton Archer strike the base past a guard?", "No, only mobs: any in its lane, also a tired one behind the guard. The base and the player only when nobody guards. Nothing hits it back.", "skeleton archer base", "skeleton archer shoot the bed", "skeleton archer behind the guard"),
    ("Creeper", "Does Creeper blow up in the turn it comes?", "No, it strikes from your next turn on, so they have one turn to destroy it. [Blood Moon] before it lets it strike at once. Beside a Bed its 6 are just enough.", "creeper next to his bed does it explode right away", "when does the creeper explode", *on("Creeper", ("Blood Moon", "Bed"))),
    ("Creeper", "Does Creeper blow up when I destroy it?", "No, it bursts only when it strikes itself. But whoever strikes it takes 6 back, so use your cheapest mob, a Ranged one or a card.", "what happens if i kill the creeper", "is it safe to hit the creeper", "creeper hits back", "creeper explodes when it dies"),
    ("Creeper", "Does Creeper hurt my own mobs?", "No, only theirs: what it is aimed at takes 6, every other mob of theirs in the lane 2. The Creeper itself is gone.", "does the creeper hurt my own mobs too", "creeper explosion my mobs"),
    ("Spider", "What does Spider climb over?", "Walls and torches: its hit goes on to the building, the Bed or the player behind them. Not over an [Iron Door], and not over a guard.", "spider wall", *on("Spider", ("Wall", "Torch"))),
    ("Phantom", "Where does Phantom go at daybreak?", "If it stands in the light it flies to your end of the cave, out of their base too. If the cave is full, it stays where it is. It does not burn.", "phantom flies away", "why is my phantom in the cave", "phantom at daybreak"),
    ("Pillager Patrol", "What does Pillager Patrol count?", "All your mobs inside their base, itself too if it is there: 1 material each, of what they have most of, every time your turn ends.", "pillager patrol how much", "pillager patrol in the lane"),
    ("Ravager", "Does Ravager grow when a torch goes out?", "One in their base counts, for it is destroyed. One in a lane does not. Everything else of theirs that is destroyed counts: mobs, walls, buildings, the Bed if it is broken. Not what goes back to a hand.", "ravager torch", "what makes ravager grow", "does ravager grow when i put out a torch", *on("Ravager", ("Torch", "Wall", "Bed"))),
    ("Enderman", "What can Enderman carry off?", "A wall, a torch or an [Iron Door] of theirs, with the health it has left. If the same square of yours is not empty, it is simply gone. Not a building and not the Bed.", "enderman bed", "enderman which block", *on("Enderman", ("Iron Door", "Wall", "Torch")), "enderman took my wall can i get it back"),
    ("Blaze", "When does Blaze burn?", "Every time your turn ends, also in the turn it comes and when it is tired. It burns the first thing behind its lane for 2, past every guard. [Diamond Armor] stops it, for that hits the player.", "blaze end of turn", "does armor help against the blaze", "blaze and guards"),
    ("Wither", "Which monsters count for Wither?", "All others of yours, in the lanes and in their base, small ones too. For each they lose 1 as it comes, and no armor helps.", "wither how much damage", "wither when it comes"),
    ("Monster Spawner", "Where does Monster Spawner bring its Zombie Child?", "Onto the hindmost dark, empty square of its column in their base, so only at night. Otherwise into the lane before it, if that is dark: by day the cave.", "monster spawner which lane", "monster spawner by day", "why does monster spawner bring nothing"),
    ("Hidden Creeper", "Can Hidden Creeper strike at once?", "Only if you play [Blood Moon] before [Creeper Ambush]. Otherwise in your next turn, if they have not destroyed it by then.", "creeper ambush and blood moon", "blood moon and creeper ambush", "creeper ambush when does it explode"),
    ("TNT Blast", "What does TNT Blast do to a Bed?", "4 damage of its 6. A wall, a torch or an [Iron Door] it destroys whole.", "tnt blast bed", *on("TNT Blast", ("Bed", "Wall", "Iron Door"))),
    ("Blood Moon", "Is Blood Moon wasted when it is night already?", "Not quite. The night begins anew, for this round and the next, and the monsters you play this turn may act at once. Best with materials for two or three of them.", "blood moon at night", "blood moon when its already night", "blood moon during the night"),
    ("Blood Moon", "Which monsters may act with Blood Moon?", "Those you play after it in the same turn. Those that stood there act anyway, and theirs do not get it.", "blood moon before or after my monsters", "blood moon order"),
    # the compleated
    ("Compleated Steve", "How does Compleated Steve grow?", "2 attack, and 1 more for every 2 oil the other player has: 4 at 4 oil. What he brings through to the player leaves as much oil, so he grows.", "compleated steve attack", "why is compleated steve so strong"),
    ("Phyrexian Walker", "Does anything get past Phyrexian Walker?", "No strike aimed at it goes on, however big, even if it breaks. While it is the only one awake in its lane, all strikes there must hit it. Mobs that fly pass it.", "phyrexian walker big strike", *on("Phyrexian Walker", ("Creeper", "Ravager", "Iron Golem"))),
    ("Phyrexian Crusader", "Who can stop Phyrexian Crusader?", "A monster on guard, or a strike in your own turn, by you or by any mob. [Village Watchtower] and [Goatman's Hex] hit it as well, because they are not aimed. Folk cannot guard against it.", "phyrexian crusader goes past my guards", "phyrexian crusader events", *on("Phyrexian Crusader", (*AIMED, "Iron Golem", "Village Watchtower", "Goatman's Hex"))),
    ("Sangromancer", "Which mobs count for Sangromancer?", "All others that are destroyed, yours and theirs, in either turn: 1 health each time.", "sangromancer my own mobs"),
    ("Glissa, the Traitor", "What can strike Glissa without being destroyed?", "You yourself, for she only hits you back for 3, and mobs with Ranged, such as [Skeleton Archer] and [Blaze]. Every other mob that touches her is destroyed, however big.", "glissa and big mobs", *on("Glissa, the Traitor", ("Iron Golem", "Skeleton Archer", "Ender Dragon"))),
    ("Putrefy", "What does Putrefy not destroy?", "Walls, torches and doors, for they are blocks, and it cannot be aimed at them. A Bed only takes 2.", "putrefy wall", *on("Putrefy", ("Wall", "Iron Door", "Bed", "Beacon"))),
    ("Phyrexian Arena", "What if I have some of every material with Phyrexian Arena?", "Then you get nothing and still lose 2 health. So spend all you can before you end your turn. No armor helps against it.", "phyrexian arena gives nothing", "phyrexian arena when to spend"),
    ("Mycosynth Garden", "Do my own mobs count for Mycosynth Garden?", "Yes: whichever mob is destroyed, yours or theirs, in either turn, the player across from the garden gets 1 oil. A mob that goes back to a hand does not count.", "mycosynth garden my own mobs", "why did i get oil", "where does the oil come from"),
    ("Glistening Oil", "Why can I not take this mob with Glistening Oil?", "It must stand in one of the three lanes, not in a base, with 2 health or less, and you need room there. Hurt a big one first. It may act from your next turn on.", "glistening oil wont take the creeper in my base", "glistening oil monster in my base", *on("Glistening Oil", ("Phyrexian Crusader", "Creeper", "Iron Golem"))),
    ("Sheoldred, the Whispering One", "Do I lose health for the card of my turn with Sheoldred?", "Yes, 2 for every card you draw while theirs stands, that one too, and no armor helps. A [Chest] makes it 4 a turn. With an empty deck you lose nothing.", "sheoldred draw", "why do i lose 2 every turn", *on("Sheoldred, the Whispering One", ("Chest", "Diamond Armor"))),
    ("Vorinclex, Voice of Hunger", "Should I play Vorinclex before I mine?", "Yes, from then on every lane gives you and your workers twice as much, this turn too.", "vorinclex before mining", "vorinclex workers"),
    ("Atraxa, Grand Unifier", "Which materials count for Atraxa?", "What is left after you have paid for her: a card for each kind you still hold, up to five.", "atraxa how many cards", "atraxa draw", "what does atraxa draw with only wood", "how many cards does atraxa draw"),
    ("Compleated Villager", "Should I destroy Compleated Villager?", "It leaves you 1 oil, and it brings them 1 stone more each time it mines. Early yes. Not when you are close to 8 oil.", "is it worth killing compleated villager", "compleated villager oil"),
    # the horrors
    ("Lost Soul", "Which torch does Lost Soul put out?", "Only the one that stands out in the lane she comes into, guard or no guard. One on a square of a base stays. The next monster can come there in the same turn. When she is destroyed, by whomever, you draw a card.", "lost soul torch", "lost soul in the light"),
    ("Whispering Wraith", "Which card does Whispering Wraith take?", "The last one that came into their hand. Only when its strike reaches the player, not when walls or armor take it all.", "whispering wraith which card", "why did i lose a card"),
    ("Shadow Crawler", "What helps against Shadow Crawler?", "Light. In a lane with a torch guards stop it like any other, and it cannot strike after a step. In the dark strike it in your own turn: it has 2 health.", "shadow crawler goes past my guards", *on("Shadow Crawler", ("Torch", "Beacon"))),
    ("Sleep-Stealer", "Where must Sleep-Stealer stand?", "On any square of their base, not beside the Bed. She stays by day too, and as long as she is there their Bed does not wake them. In a lane she does nothing.", "sleep-stealer which square", "sleep-stealer by day"),
    ("Ratman", "What does Ratman take?", "Up to 2 of the one material they have most of, once, as he comes. If two are equal, the dearer one.", "ratman which material", "ratman steals"),
    ("Wither Skeleton", "Does Wither Skeleton weaken what strikes it?", "No, only what it strikes itself: 1 attack less for good, each time.", "wither skeleton guard", "wither skeleton attack less"),
    ("The Man from the Fog", "Why can I not strike The Man from the Fog?", "He stands in the dark, and there nothing can strike him or aim at him. Put a torch into his lane, or wait for day if he is not in the cave. What hits everybody in a lane hits him as well: [Village Watchtower], [Warden], [Goatman's Hex].", "man in the hat cant be targeted", "cant hit the man from the fog", *on("The Man from the Fog", (*AIMED, "Torch", "Village Watchtower", "Warden", "Goatman's Hex"))),
    ("The Man from the Fog", "Does The Man from the Fog guard?", "Only in the light. In the dark strikes go past him, as if he were not there.", "man from the fog block"),
    ("Cave Dweller", "When does Cave Dweller come back to my hand?", "When the mob it was aimed at is destroyed by its strike. Then nothing hits it back. Otherwise it stays, tired, and takes the hit.", "cave dweller back to hand", "cave dweller did not come back"),
    ("Herobrine", "What does Herobrine put out?", "Every torch, in the lanes and in both bases, yours too, and all else that glows is destroyed: [Beacon] and [Furnace]. New torches can be put up right away.", "herobrine beacon", "all my torches are gone", *on("Herobrine", ("Beacon", "Furnace", "Torch"))),
    ("Skinwalker", "Does Skinwalker do what the copied card does as it comes?", "No. As Atraxa it draws nothing, as [Warden] it hits nobody. It gets attack, health, signs and all that works later. It acts from your next turn on, and may stay what it is.", "skinwalker as atraxa do i draw the cards", "skinwalker copy", "which mob should skinwalker copy", *on("Skinwalker", ("Atraxa, Grand Unifier", "Warden", "Iron Golem", "Ender Dragon")), "what should skinwalker copy", "skinwalker copy what is best", "best copy for skinwalker"),
    ("Fog Roll", "Does Fog Roll turn off my torches?", "Yes, all light is off for both sides until your next turn begins. Then they shine again. Until then monsters can come into every lane and onto every empty square of the other base.", "does fog turn off my torches", "fog roll how long", "fog roll by day", *on("Fog Roll", ("Torch", "Beacon"))),
    ("Fog Roll", "Do Zombies burn in the fog?", "No. If day breaks while the fog lies there, nothing stands in the light and nothing burns.", *on("Fog Roll", ("Zombie",))),
    ("Drag to the Dark", "Which mobs stand in the dark?", "By day only those in a cave without a torch. At night all in a lane without a torch, and those on a square of a base with no torch on it or beside it. After [Fog Roll] everybody.", "drag to the dark by day", "drag to the dark who", "how do i save my mob from drag to the dark", *on("Drag to the Dark", ("Torch", "Fog Roll", "Beacon"))),
    ("Phyrexian Crusader", "Why can I not aim my card at this mob?", "Cards of the other side cannot be aimed at [Phyrexian Crusader], and at [The Man from the Fog] not while he stands in the dark. Or the card asks for something else: a lane, little health, or the dark.", "why cant i target this mob", "my event does not work on it", "tnt cant hit it"),
    # ---- what a first evening asks of the rules
    ("#turn", "Can I do something in their turn?", "No. Your mobs that neither struck nor mined stand guard by themselves. All else belongs to your own turn, so decide in it who stays awake.", "can i play something in their turn", "react to their card", "answer their move", "defend in their turn", "can i react to what they do", "can i do anything while they play", "respond to their card", "can i interrupt them", "what can i do when its not my turn", "do i just watch during their turn", "is there anything to do on the opponents turn"),
    ("#turn", "How many cards do I draw each turn?", "One, as your turn begins. A [Chest] gives one more every turn. Whoever goes first draws none in the first turn.", "how many cards do i draw", "when do i draw", "one card a turn", "do i draw every turn", "how many cards per turn", "cards each turn", "do i get a new card every turn", "how often do i draw"),
    ("#mobs", "Can a new mob strike at once?", "Not before your next turn. Only [Wolf Pack], [Alex's Scout] and [Cave Dweller] act in the turn they come, and after [Blood Moon] every monster you play in that turn. Any new mob guards its lane at once.", "can a new mob attack at once", "why cant my new mob strike", "mob i just played does nothing", "do mobs have to wait a turn", "can i strike with it right away", "i just played it can it strike", "does a fresh mob have to wait", "when can my new mob strike", "can it strike the turn i play it", "mob played this turn cannot strike", "can i attack with my mob the turn i play it"),
    ("#strikes", "Do I have to strike?", "No. A mob that does nothing stands guard, and one that has struck does not.", "do my mobs have to attack", "must i attack every turn", "can i skip the attack", "can i keep a mob back", "must i strike", "can i skip attacking", "is it ok not to strike", "can i just stay back and not strike", "what if i dont strike", "forced to strike"),
    ("#turn", "Can I play cards after I strike?", "Yes. Cards, crafting, your own trip and your mobs come in any order you like, until you end the turn.", "play cards after attacking", "in which order do i do things", "strike first or play cards first", "is my turn over after a strike", "play more cards after the attack", "can i still do something after attacking", "after the strike can i go on", "does attacking end my turn", "is my turn over when i strike"),
    ("#turn", "Can I swap cards at the start?", "No. You play with the five you are dealt.", "which cards should i keep at the start", "bad starting hand", "new hand at the start", "mulligan", "put cards back at the start", "can i change my first hand", "my first hand is bad", "redraw at the start", "throw back cards at the beginning", "get new cards at the start", "trade in my opening hand", "good starting hand", "what to keep in the opening hand", "what do i mulligan", "which cards do i want first", "what is a good first hand", "which cards to throw back"),
    ("#turn", "How many copies of a card are in a deck?", "Three at the most, in a deck of 30.", "how many cards are in a deck", "deck size", "do i have that card twice", "is there another one in my deck", "how many of the same card", "is there a second one of this card in my deck", "do i have another one of these", "duplicates in the deck", "how often is a card in the deck"),
    ("#turn", "Where do used cards go?", "To the graveyard beside your base: used events, dead mobs and broken buildings. You can open yours and theirs and look through them.", "where do my used cards go", "can i look at the discard pile", "where is my dead mob", "what have they used", "where did my card go after i played it", "what happens to a card i played", "where are my dead mobs", "card went away after i used it", "what is in the graveyard", "can i see which cards were played", "where is the discard pile", "show me the graveyard", "see what was played already", "look at used cards", "what cards did they use", "can i see their graveyard", "open the discard pile"),
    ("#turn", "Can I end my turn without doing anything?", "Yes, at any time. The materials you hold stay yours. But your own trip and each mob have one thing a turn, and what they did not do is lost.", "do i have to play all my cards", "end my turn without doing anything", "can i skip my turn", "can i pass", "do i have to use everything", "skip my turn", "can i do nothing", "end turn early", "nothing to do this turn", "pass the turn", "can i keep cards for later", "should i empty my hand", "must i play everything", "is it ok to hold cards back", "do unplayed cards go away"),
    ("#you", "How much health do I have?", "20, the number at the heart. At nothing you wake once in your Bed with 20 again. The next time you have lost.", "what is my health", "how much life do i have", "what is the heart", "when am i dead", "where do i see my health", "where is my health", "how much health do i start with", "what is my health total", "how much health do they have", "does my hero die", "when do i die"),
    ("#base", "Can they hit my buildings?", "Yes. A strike down a lane nobody guards goes through the squares behind it from front to back: walls, buildings and the Bed, and then you. A building that is broken is gone.", "can they hit my buildings", "do mobs attack buildings", "who hits my chest", "can buildings be destroyed", "how do they break my buildings", "is my chest safe"),
    ("#base", "What do I lose when I wake in my Bed?", "Your sword, your armor, your pickaxe and the Bed itself. Your health is 20 again, and your mobs, your buildings and your materials stay. The next time you have lost.", "what happens when i die", "what do i lose when i die", "i died what now", "what happens at 0 health", "do i keep my things when i die"),
    ("#bed", "Do I lose when my Bed breaks?", "Not at once. But then nothing wakes you: at 0 health you have lost.", "do i lose if my bed breaks", "my bed is broken did i lose", "my bed is gone", "is it over without a bed", "how bad is it to lose the bed"),
    ("#you", "Is a sword or armor used up?", "No. It stays on you for every strike and every hit, until you put on another of its kind or wake in your Bed.", "is armor used up", "does the sword break after a while", "how long does my sword last", "how long does armor last", "does the pickaxe break"),
    ("#bed", "How much oil is too much?", "8. Who has that much has lost, with a Bed or without. Long before that, destroy every mob with the Oil sign.", "the enemy has 8 oil on me is that bad", "is oil bad", "how much oil can i have", "i have 6 oil", "how many oil until i lose", "what is the oil number", "what does the number on the oil sign mean", "how much oil do i need to win"),
    ("#strikes", "Does Creeper blow up when it guards?", "No. It hits back for 6 at the one mob that strikes it, and the others in the lane are spared. So strike it with something small, or yourself with armor on.", "creeper on guard does he explode", "strike a creeper", "creeper hits back", "should i attack the creeper"),
    ("Spider", "How far can Spider go in a turn?", "One lane, to the next one beside it, and then it may still strike there. From the forest to the cave it takes two turns.", "spider two lanes over", "spider step and strike", "spider change lanes"),
    ("Blood Moon", "Do my monsters burn after Blood Moon?", "Yes, when day comes again: those that stand in the light then and have the sign for it burn, Zombies for example. It is night for this round and the next, so strike in that time.", "blood moon in the day my zombies burn after", "blood moon and burning", "what happens when blood moon ends"),
    ("#light", "How long does a day last?", "Two turns of each side, and then a night of two turns each. It is day or night for both of you at once. The moon at the top counts the turns until it changes.", "how long is it light", "when does night come", "is it night for both of us", "when is it night", "how many turns until night",
     "does the enemy have night too", "what does night do"),
    ("#turn", "Where do I stand?", "In the lane where you mined or struck this turn, until your next turn begins. Before that you are at home, behind your base. Where no mob of yours is on guard in that lane, they can hit you there.", "where is my hero standing now", "where is my figure", "where am i", "which one is me", "am i in the lane or at home",
     "can they hit me in the lane"),
    ("#crafting", "What do a torch, a wall and a sword cost?", "A Torch 1 wood, a Wall 2 stone, an Iron Sword 1 wood and 2 iron. You can make them in every turn, as often as you can pay. With a [Crafting Table] the Wall costs 1 stone less and the sword 1 iron less.", "how much stone for a wall", "price of a torch", "how much is a sword",
     "what can i craft without a card", "how do i make a sword", "what can i always build"),
    ("#light", "Does a torch burn out by itself?", "No. It stays, by day too, until somebody hits it, and then it is gone at once. [Lost Soul] and [Herobrine] put torches out as they come.", "does a torch burn out", "how long does a torch last", "what happens to my torch at day", "why is my torch gone", "does the torch stay"),
    ("#bed", "Do I still wake up with a monster beside my Bed?", "Yes, unless it is [Sleep-Stealer]: while she is inside your base, the Bed wakes nobody. Any other monster there can only break the Bed, so destroy it before it strikes.",
     "do i still wake up if theres a monster beside my bed", "does a monster next to the bed stop me from waking up", "monster beside my bed", "a monster stands at my bed what now"),
    ("Creeper Ambush", "Does a torch keep Creeper Ambush away?", "No. The [Hidden Creeper] comes onto any empty square of the other base, lit or not. It strikes from their next turn on: destroy it before that, or leave no empty square beside your Bed.",
     "does a torch stop creeper ambush", "creeper ambush came in although it is lit", "how do i stop creeper ambush", "how do i protect my bed from creeper ambush"),
    ("#bed", "Can I sleep in my Bed?", "No, it works by itself: the first time your health is gone you wake there with 20 again. Then it is used up, and no card makes a new one.", "can i sleep in the bed myself", "how do i use the bed", "how do i get my bed back", "can i skip the night", "what is the bed good for", "what does the bed do for me", "do i need the bed"),
    ("#bed", "How much health does a Bed have?", "6, and every hit counts until it is gone. Two strikes with an [Iron Sword] break it. Nothing makes it whole again, and your armor does not help it: that is only for you.", "how do i see how much life the bed has", "does armor protect my bed", "how many hits for the bed",
     "how strong is the bed", "tnt on the bed how much", "can i repair my bed"),
    ("#mobs", "Two or three mobs of mine stand in one lane. Who guards?", "All that are not tired. Whoever strikes there chooses which one he hits, and the others are spared. So they cannot strike your base before all of them are down or tired.", "can two mobs guard the same lane", "who guards when i have three mobs in one lane", "which of my mobs gets hit",
     "do i choose who guards", "can several mobs guard"),
    ("#mobs", "Do monsters attack each other?", "No, a mob strikes only what belongs to the other side. But [Warden] hits every other mob in the lanes as it comes, yours too.", "can my mobs hurt each other", "do my own monsters attack me", "do mobs fight by themselves", "do mobs strike by themselves"),
    ("#mobs", "Which monsters burn in the sun?", "Only [Zombie] and the Zombie Children, when night ends and they stand in the light. In the dark cave they are safe. [Phantom] flies back to the cave, and all others stand the day.", "do skeletons burn too", "do creepers burn", "which monsters burn at daybreak", "do my monsters survive the day",
     "do monsters die in the morning"),
    ("#mobs", "Can monsters strike by day?", "Yes, wherever they already stand, also inside your base. Only coming is bound to the dark: by day new ones can come only into the cave.", "do monsters attack at day", "are monsters weaker by day", "what do monsters do by day", "can i play monsters by day"),
    ("#base", "Can I put a wall in a lane?", "No. Walls and buildings stand only on the nine squares of your base, one on each square. In a lane stand mobs, up to four of each side, and one torch.", "can i place a wall in the lane", "can i put two blocks in a lane", "can two things stand on one square", "where can i build", "how many things fit into my base",
     "what is a square", "where does a building go"),
    ("#base", "Can I take back or move what I built?", "No. A wall, a torch or a building stays where it is until it is destroyed.", "can i take back a wall", "can i move a building", "can i remove my own torch", "can i tear down a wall", "can i swap two buildings"),
    ("#mobs", "What is the difference between tired and new?", "A new mob came this turn: it cannot strike yet, but it guards its lane. A tired one has struck, mined or stepped, and guards nothing. When your next turn begins both are ready.", "what does tired mean", "why is my worker tired", "how long is a mob tired", "when is my mob ready again",
     "why is my mob asleep", "does a tired mob guard"),
    ("#strikes", "Does my sword work when they strike me?", "No. You hit nobody back: what strikes you takes no damage. Your sword counts only when you strike yourself, once a turn. A mob on guard hits back.", "does the sword work when i guard", "do i hit back", "do i defend myself", "can i guard a lane myself", "am i a guard"),
    ("#crafting", "Which gear is there?", "Four pieces: [Iron Sword] and [Diamond Sword] as a weapon, [Diamond Armor] as armor, [Iron Pickaxe] as a tool. No axe, no bow and no shield.", "what does the axe do", "is there a bow", "is there a shield", "what can i wear", "which swords are there", "which weapons are there", "can i lose my tools"),
    ("#mobs", "Can a worker strike?", "Yes, in place of mining: one of the two each turn. But most have only 1 attack, and what they strike hits back.", "why did my villager not attack", "do workers fight", "can a villager attack", "can my worker guard", "does a worker defend"),
)

# How each deck wins: the guides in src/table/guides/minecraft.
PLANS = {
    "builder": ("A worker first, best [Alex's Scout], then a mob in each lane they can come down. Then what pays every turn: [Chest], [Farm Plot], [Furnace].",
                "Late, when you are whole and they are not. [Iron Golem] at home guards all lanes, so the others may strike. [Beacon] makes your folk stronger. [Village Reinforcements] and then [Wolf Pack] in one lane is a big strike out of nowhere."),
    "miner": ("Go to the cave yourself from the first turn on. [Explore Map] and [Find Diamonds] dig without using your trip. Before the first night two torches and a wall, so that no square of your base is dark.",
              "With your own hands. Turn the diamonds into [Warden], [Ender Dragon], [Diamond Armor] and [Diamond Sword], and break their Bed on the way. [Elder Guardian] and [Shulker Sentry] hold the lanes until then."),
    "raider": ("Mine the cave twice: nearly all your good cards want iron or redstone. By day your monsters gather there. Keep [Enderman], [Blaze] and [Wither] for the first night.",
               "Fast. In the first night a monster on a dark square beside the Bed and strikes down the hills should break it. Then keep hitting. Late in the match the others are stronger."),
    "compleated": ("Trade mobs early, for your cheap ones are bigger than theirs. In the first night put [Compleated Steve] or [Phyrexian Crusader] onto a dark square of their base.",
                   "About half of its wins are oil: 8 are enough, and no Bed helps. Steve, the Crusader and [Mycosynth Garden] bring it. The others come from one big monster: Vorinclex, Sheoldred or Atraxa."),
    "horrors": ("[Hollowed Villager] first, and mine the cave: it is dark all day, so gather there. Keep [Fog Roll] for a base full of torches.",
                "In the dark, and inside their base. [Sleep-Stealer] there makes their Bed useless, so 20 damage is enough. [Shadow Crawler] cannot be guarded against in the dark, and [Herobrine] puts out every torch on the night they feel safe."),
}
CALLED = {"builder": "Builder", "miner": "Miner", "raider": "Raider", "compleated": "Compleated Dominion", "horrors": "Box of Horrors"}


def _deck(key: str) -> Iterator[Row]:
    first, plan = PLANS[key]
    name = CALLED[key]
    yield ("#turn", f"What do I do in the first turns with the {name}?", first, f"{name} first turns", f"{name} start", f"how do i start with {name}", f"{name} opening")
    want = [sum(C.card(n).cost[i] for n in DECKS[key]) for i in range(len(C.MATERIALS))]
    order = sorted(zip(C.MATERIALS, want), key=lambda x: -x[1])
    much, some, none = ([("diamonds" if m == "diamond" else m) for m, n in order if a <= n / max(want) <= b] for a, b in ((0.7, 1), (0.001, 0.699), (0, 0)))
    yield ("#mining", f"Which materials does the {name} need?", f"Most of all {listed(much)}." + (f" Less {listed(some)}." if some else "") + (f" No {listed(none)} at all." if none else "") + " Wood is in the forest, stone in the hills, and iron, redstone and diamonds in the cave.", f"what does the {name} need most", f"what should i mine with {name}", f"which lane should i mine with {name}", f"{name} materials",
           *(f"does {name} need {m}" for m in C.MATERIALS), "what materials does my deck need", "which materials do i need")
    yield ("#bed", f"How do I win with the {name}?", plan, f"how do i play {name}", f"{name} plan", f"how does {name} win", f"tips for {name}", f"i always lose with {name}", f"is {name} good")


# When a card is worth its price, and where it belongs: the lines and traps of the same guides.
WHEN = {
    "Village Reinforcements": "When a lit lane has lost its guards, or right before a [Wolf Pack] in the same lane: the pack then strikes for 4 or more at once.",
    "Snow Golem": "Against their biggest mob: strike it, and it does nothing for a whole turn. It also guards against what flies.",
    "Iron Golem": "As soon as you have the iron, before anything else that costs iron. Leave him at home awake, and everybody else can strike.",
    "Crafting Table": "Before you wall up: from then on 1 stone is a wall of 6, and the sword costs 1 iron less and deals 5. Not as your only card in the first turns.",
    "Chest": "Early, when a worker stands and nothing presses: it pays a card every turn. Put it on a back square behind the forest or the cave, with a wall before it.",
    "Beacon": "Before the second night, on a back square behind the forest or the cave. From then on your folk need no torch. Look out for [Herobrine] and [TNT Blast].",
    "Village Watchtower": "Build it in the column they come through, on the back square, where strikes reach it last. The one with your Bed is a good place.",
    "Iron Door": "On the front square of the column that matters, best the hills before your Bed. Nothing goes past it, however big.",
    "Strip Mine": "Last in the turn, when your mobs have struck or nothing of theirs can reach you, and when an [Ender Dragon] or a sword becomes payable by it.",
    "Find Diamonds": "Early, on the cave. From then on each trip there brings a diamond.",
    "Warden": "When they have three small mobs out and you have none, for yours take 2 as well. Down open hills he breaks a Bed in one strike.",
    "Ender Dragon": "When their walls hold you up, or to finish: few mobs can guard against what flies.",
    "Shulker Sentry": "Strike their dearest mob with her in the turn after they have paid for it: they pay again, and lose a whole turn.",
    "Diamond Sword": "As soon as you can strike every turn. Not at 3 health, unless it wins the fight: when you wake in your Bed it is gone.",
    "Diamond Armor": "Against many small mobs, as soon as you have the diamonds: hits of 3 or less do nothing then, and what it stops leaves no oil.",
    "Creeper": "For a lane with a crowd, or with walls and something dear behind them. Aim at the big one, and the burst takes 2 from each of the others.",
    "Creeper Ambush": "Beside a Bed whose neighbours cannot answer, for it is the whole Bed. Or for 6 at the player. They have one turn to destroy it, unless [Blood Moon] comes first.",
    "TNT Blast": "For what would beat you: [Beacon], [Compleated Steve], or a Bed that has lost 2 already.",
    "Blood Moon": "In a turn in which you can pay for two monsters besides: they come onto the dark squares of the other base and strike at once.",
    "Phantom": "After their Bed is gone: then it strikes for 5. No walls help them if you put it inside.",
    "Enderman": "When a wall or a door stands before what you want to break, best on the hills before the Bed.",
    "Ravager": "After the others have struck, for it grows with everything of theirs that is destroyed. Its hits go through walls.",
    "Putrefy": "Keep it for what would beat you: [Iron Golem], [Ender Dragon], [Beacon].",
    "Disfigure": "To destroy a small mob at once, or to bring a big one down to 2 health and then take it with [Glistening Oil].",
    "Glistening Oil": "On a big mob that has been hurt down to 2 health. It is yours for good.",
    "Phyrexian Arena": "Early or not at all, for it takes 2 health every turn. Spend everything before you end your turn, then it gives five kinds.",
    "Mycosynth Garden": "Before you trade mobs, on a back square behind a wall: every mob destroyed is 1 oil. It has only 4 health.",
    "Atraxa, Grand Unifier": "When you still hold three or more kinds of material after paying for her: each is a card.",
    "Vorinclex, Voice of Hunger": "Before you mine that turn, and with a guard before him.",
    "Lost Soul": "Into the lane they keep lit, in a turn in which you can pay for the next monster too: a new torch costs them only 1 wood.",
    "Fog Roll": "By day, or against a base full of torches, when you can pay for two monsters besides: every empty square of theirs is open.",
    "Herobrine": "On a night when they feel safe behind torches, best when a [Beacon] stands.",
    "Drag to the Dark": "On their biggest mob, in the turn it stands in a dark lane. At night that is nearly every lane.",
    "Goatman's Hex": "After the torch in that lane is out: in the dark it takes 2 from each instead of 1.",
    "Skinwalker": "When something stands that works all the time, theirs or yours: [Iron Golem], Sheoldred. Not for what a card does as it comes.",
    "Sleep-Stealer": "In the first night, onto a dark square of their base where nothing of theirs stands before the column. While she lives, one fall is enough.",
    "The Man from the Fog": "At night or into the cave. On the last night turn bring him back to the cave, or leave him awake behind a guard.",
    "Steve's Helper": "In your first turns, in the forest: a worker is worth more there than any other card. He works without costing you your own trip, so take yours where he does not go.",
    "Villager Mason": "In your first turns: a worker and a Wall in one card. The Wall is worth most on the front hills square, before your Bed.",
    "Panda Forager": "In your first turns, in the forest: she brings wood, and you heal 1 each time you or a worker of yours mines the forest.",
    "Wolf Pack": "In the lane where most mobs of yours stand, and strike at once: 1 more attack for each of them. [Village Reinforcements] in the same lane first make it larger still.",
    "Farm Plot": "Early in a long match: you and all your mobs heal 2 every turn. Put it on a back square with a wall before it. When they are about to win it is too slow.",
    "Furnace": "Early, once a worker or two stand: every trip, yours and your workers', then brings 1 iron more. It also lights the squares beside it at night.",
    "Alex's Scout": "In your first turn if you have her: she may go into the dark cave too, lights that lane, and can mine at once.",
    "Allay Courier": "Early: it fetches a piece of gear out of your deck as it comes, and then mines redstone.",
    "Elder Guardian": "Early, in the lane they come down most, for it comes in any light. After that mine the lanes where their small mobs stand: each of those takes 1.",
    "Explore Map": "Early, on the cave: it is one deeper without costing you your own trip, and you draw a card.",
    "Iron Pickaxe": "When you mean to strike with your own hands every turn: then each strike also mines that lane.",
    "Enchanting Table": "Before you strike with your own hands turn after turn, best with a sword: each strike then deals 2 more. Put it on a back square, for it has only 4 health.",
    "Hollowed Villager": "In your first turn, in the cave: it works in the dark and brings stone every turn. It is worth more there than in their base.",
    "Zombie": "In the cave by day, or at night on a dark square of their base. When day comes it burns wherever it is lit, so strike with it before that.",
    "Skeleton Archer": "Against mobs with much attack: it strikes and takes nothing back, and it may choose any mob in its lane, past the guard.",
    "Spider": "When walls stand in the way: its hit passes over them. It may take a step and strike in the same turn.",
    "Pillager Patrol": "At night on a dark square of their base: at the end of every turn it steals 1 for each mob you have in there.",
    "Blaze": "In a lane behind which their Bed or a good building stands first: it burns that for 2 at the end of every turn, without a strike.",
    "Wither": "When several monsters of yours stand: as it comes they take 1 for each of the others. Then it flies past most guards.",
    "Monster Spawner": "Early, on a square behind the cave: a Zombie Child comes out every turn, by day into the cave, and at night into their base if that column is dark.",
    "Compleated Villager": "In your first turns, in the cave: it brings stone every turn, and when it dies it still leaves them 1 oil.",
    "Compleated Steve": "On the first night on a dark square of their base, for what reaches the player there leaves oil. The more oil they have, the stronger he is.",
    "Phyrexian Walker": "In the lane where their biggest mob strikes: nothing goes past it into your base. It comes in any light.",
    "Carnophage": "In your first turns, in the cave, when you mean to strike every turn. In a long match the 1 health a turn costs you more than it is worth.",
    "Phyrexian Crusader": "Against folk, for they cannot guard against it: every strike that reaches the player leaves oil. Best on the first night inside their base.",
    "Glissa, the Traitor": "In the lane where they have their biggest mobs: she destroys whatever she hits and whatever hits her. Awake she holds a lane against everything that does not fly.",
    "Sheoldred, the Whispering One": "As soon as you have the materials, best on the first night inside their base, for they lose 2 with every card they draw.",
    "Sangromancer": "Before the fights: you heal 1 for every other mob that is destroyed, yours or theirs.",
    "Shadow Crawler": "In the cave by day, or at night: in the dark nothing can guard against it, and it may take a step and strike in the same turn.",
    "Ratman": "When they have saved up for something: it takes up to 2 of what they have most of, just before they can pay.",
    "Cave Dweller": "When something small of theirs stands in a dark lane: it kills that at once and comes back to your hand for the next turn.",
    "Whispering Wraith": "In a dark lane where nobody of theirs flies or reaches it: each hit on the player costs them the card they drew last.",
    "Wither Skeleton": "On the first night inside their base, or against a mob with much attack: every hit takes 1 attack from it for good.",
}


def _when(name: str) -> Row:
    return (name, f"When should I play {name}?", WHEN[name], f"when do i play {name}", f"when is {name} good", f"is {name} worth it", f"should i save {name}", f"should i play {name} now", f"{name} early or late", f"where should i put {name}")


ADVICE: tuple[Row, ...] = (
    ("#bed", "Does the computer go for my Bed or for me?", "For whatever comes out best over the whole turn, and it does not hunt the Bed: of ten strikes at a base two went down the hills, and of its monsters only one in twenty came in beside the Bed. One that stands beside it does strike it. (Counted on Regular.)", "does hard go for my bed or my face", "does the computer attack my bed", "what does the computer attack", "will it break my bed", "how does the computer play"),
    ("#mobs", "Does the computer leave guards at home?", "Seldom. In two of three turns it strikes with every mob it can, and of the lanes in which you have a mob it leaves three of four open when its turn ends. So strike back where nobody is awake. (Counted on Regular.)", "does the computer guard", "does the computer block", "does the computer attack with everything", "will the computer attack me"),
    ("#light", "What does the computer do at night?", "It comes into your base: nearly every monster it plays at night goes onto a dark square of yours if there is one. Its own base it mostly leaves dark, six of nine squares when night falls, so your monsters find room too. (Counted on Regular.)", "does the computer put monsters in my base", "computer at night", "does the computer light its base", "when does the computer attack"),
    ("#crafting", "Sword or armor first with 2 diamonds?", "The armor against many small mobs, so against Raider, Horrors and the Compleated: a hit of 3 or less then does nothing. The sword when few stand in your way and you can strike every turn: 6 is nearly a third of their health.", "diamond sword or diamond armor", "diamond armor or diamond sword", "what do i do with 2 diamonds", "what do i spend diamonds on"),
    ("#crafting", "Is the Iron Sword worth it?", "Yes, if you mean to strike yourself: 3 instead of 1, every turn. Two strikes down open hills break the Bed. If you go mining each turn, spend the iron on mobs.", "should i craft the iron sword", "when should i make a sword", "sword or mob"),
    ("#mobs", "Who should strike and who should stay on guard?", "Look at each lane in which something of theirs can strike next turn, and leave one awake there, the one with the most health. Everybody else strikes. If they have nothing there, nobody need stay.", "should i attack with everything", "attack or guard", "how many guards do i need", "when should i strike", "leave somebody at home", "should i attack with all my mobs", "strike with all my mobs", "when is the right time to strike", "when should i strike with everything", "should i strike now", "strike now or wait", "should i wait with the strike", "is it a good time to strike", "how do i know if i should strike", "when is it safe to strike"),
    ("#mobs", "I am behind. What can I do?", "Stop striking with what you need as a guard. Take away what hits you most: strike it yourself, or use a card. Keep the hills shut before your Bed, for it is 20 health more. Then break their Bed in one good turn.", "i am losing what do i do", "how do i come back", "they are stronger than me", "they have more mobs than me", "what do i do when i am behind", "i keep losing", "i always lose"),
    ("#light", "Night is coming. What do I do?", "Against a deck with monsters: a torch on the middle forest square, one on the middle cave square and a wall on the front hills square, for 2 wood and 2 stone. If you play monsters yourself: save up for two of them, and put them beside their Bed.", "what do i do before night", "one turn until night", "prepare for the night", "what to do at night", "what do i do at night", "how do i get through the night"),
    ("#base", "Which square for which building?", "The dear ones on the back squares behind the forest and the cave: [Chest], [Beacon], [Mycosynth Garden]. Walls and doors on the front squares, first of all in the hills, where the Bed is. Torches in the middle row, for there they light most.", "where do i put my buildings", "best place for buildings", "where should things stand in my base", "how do i arrange my base", "how do i protect my chest", "how do i protect my buildings", "where do i put my chest", "where should i build"),
    ("#base", "A wall or a torch?", "Against monsters at night a torch in the middle row: for 1 wood it lights its own square and those beside it. Against strikes down a lane a wall: 4 health for 2 stone, where a torch takes only 1.", "should i put a wall or a torch", "wall or torch first", "should i spend my wood on a wall or a mob"),
    ("#turn", "Is it better to go first?", "It makes no difference: in 400 matches on Regular whoever went first won 198. Whoever goes second begins with 1 wood and 1 stone more, and draws a card in the first turn already.", "is it bad to go second", "first or second", "who has it better first or second", "do i want to start", "advantage of going first", "does the second player get something extra", "is starting good", "should i go first or second"),
    ("#turn", "How long does a match take?", "Most end between the fifth and the ninth turn of each side. The first night begins with the third.", "how long is the match", "how many turns does a match have", "how many turns does a match last", "how long is a game", "is it a long game", "when is the game usually over", "how many minutes is a match", "how many rounds until somebody wins"),
    ("#base", "Which of their buildings should I break first?", "What pays them every turn, and early: [Furnace], [Chest], [Farm Plot], then [Beacon]. But the Bed is worth more than all of them once the hills are open.", "what do i destroy first", "should i attack buildings", "which building is the most important"),
    ("#mining", "How many workers do I need?", "One or two in the first two turns. Each lane can be mined once a turn, so with your own trip a third has nothing left to do. After that build what fights.", "is another worker worth it", "should i play more workers", "do i need workers"),
    ("#mining", "Which lane do I leave to my worker?", "The forest or the hills, where it is light by day. Go to the cave yourself: folk cannot work in the dark, and only your own trips dig deeper.", "where should my worker stand", "worker in the cave", "where do i put my worker"),
    ("#turn", "Should I save materials for a big card?", "For one turn, yes. Longer only if your lanes are guarded, for they use the time. Ten unused materials at the end of a turn are a badly mined turn: take the lane your next card needs.", "should i save up", "save wood or spend it", "spend everything or save"),
    ("#strikes", "Whom should I strike first?", "First what does something every turn or grows, such as [Compleated Steve], [Ravager] or a worker early on. Then the guard before their Bed. Use a Ranged mob or your own strike on the guard, and send the big ones after it.", "which mob do i kill first", "what should i attack", "what do i attack first", "who is the most dangerous", "should i kill their worker"),
    ("#bed", "When is my health too low?", "With a Bed even 1 health is not the end: you wake with 20. So spend your gear's last strike before you fall. Without a Bed count what all their mobs can deal in one turn, lane by lane, and keep more than that.", "am i about to lose", "how low can i go", "do i have enough health"),
    ("#turn", "How many cards are left in my deck?", "The number on the deck at your side says it. For theirs, point at the sign with their cards.", "cards left in my deck", "how big is my deck still", "how many cards do they have left", "where do i see how many cards i have left", "count cards in deck", "how many cards remain", "what is still in my deck", "which cards are left in my deck"),
    ("#strikes", "I am ahead. How do I finish it?", "Break the Bed first if it still stands, for with it they get all their health back once. Then strike down the lane they guard least with everything you have, yourself too, and count before you leave your own lanes empty.", "how do i finish when i am ahead", "how do i end the match", "they have little health left", "how do i get the last damage in", "i am winning how do i close it out", "how do i end the game", "finish them off", "they are almost dead", "how to win from here", "i have more than them what now"),
    ("#mobs", "How do I stop a big mob?", "Do not meet it with your best one alone. Damage stays, so two or three strikes add up, your own among them. [Putrefy] destroys any mob, however big. Until then let something cheap stand guard before it.", "their mob is too strong", "how do i kill a big mob", "how do i kill the dragon", "the dragon came what now", "a huge mob is in my lane", "they have a huge mob", "how do i kill something that big", "i cant get rid of their big mob", "what to do against a giant mob", "one big mob is killing me"),
    ("#mobs", "How do I deal with many small mobs?", "One big mob on guard in their lane kills one of them with every strike they make, for it hits back. What goes past it, a wall takes. And light the lanes in which they come, if they are monsters.", "they have many small mobs", "too many mobs against me", "swarm of zombies", "they have more mobs than me", "they have so many mobs", "swarmed", "too many small mobs", "their board is full of little guys", "how to clear the board", "kill all their mobs at once"),
    ("#turn", "What is the strongest card?", "None wins alone, and in 660 matches of the computer against itself no card made a win much more likely. What counts is that you can pay for it when you need it, so look first at which materials your deck digs for.", "what is the best card", "which card is the best", "most powerful card", "which cards are good", "which card wins", "best card", "best card in the game", "which card is op", "which card wins games", "what card should i look for", "top cards"),
    ("#turn", "Which deck is the strongest?", "They are close together. In 660 matches of the computer against itself the Compleated Dominion won 54 of 100, and the Builder 45.", "what is the best deck", "which deck wins most", "strongest deck", "are the decks even"),
    ("#turn", "In which order do I do things in my turn?", "Mine first, you and your workers, so that you know what you can pay for. Then play and craft. Then strike, the small and the Ranged ones at the guard, the big ones after them. Before you end the turn look which lane has nobody awake.", "what should i do first in my turn", "what do i do first", "order of a turn", "mine first or play cards first", "order of things in a turn", "what do i do now", "whats the best order", "play first or strike first", "should i strike before i play cards", "what comes first in my turn"),
    ("#strikes", "Which lane is the most important?", "The hills: the Bed stands behind them on both sides. So keep a guard or a wall there, and strike down their hills when nobody guards them. The cave is where most of what is dear comes from.", "which lane is the most important", "which lane matters most", "where should i put my best guard", "which lane do i defend"),
    ("#base", "Should I spend my materials on a wall or on a mob?", "On a mob, while a lane of yours has no guard: it guards, strikes and mines. Then a [Wall] on the front hills square before the first night, for it costs only 2 stone and takes 4 of a hit.", "should i spend my wood on a wall or a mob", "wall or mob first", "more mobs or more walls", "is a wall better than a guard"),
    ("#mobs", "Which mob is the best guard?", "[Iron Golem]: 7 health for 1 stone and 2 iron, and it guards all three lanes. Cheaper are [Snow Golem] with 5 health for 2 stone, which stops flying mobs too, and [Phyrexian Walker] with 4 for 1 stone: a strike at it goes no further.", "best guard", "who should guard", "strongest guard",
     "who has the most health", "what is the strongest mob for 2 iron", "strongest cheap mob"),
    ("#turn", "What do I do in my very first turn?", "You hold a little wood and stone: enough for one cheap card, best a worker. Play it, and mine what the next card in your hand costs. The first night comes only with the third turn.", "what is a good first turn", "how do i start well", "first turn what do i do", "is the cave worth it on day one"),
    ("#strikes", "How do I get stronger?", "Mine a lane again: from the third time on it gives the most. Then what works every turn: a worker, a [Chest] or a [Furnace], and mobs in your lanes. For yourself an [Iron Sword]: 3 damage a turn and not 1.", "how do i get better cards", "how do i win faster", "i am too weak", "how do i do more damage"),
)


def _twice(name: str) -> Row:
    said = "Yes, each does what it says." if name in SUM else "No. One does it, and the second adds nothing."
    return (name, f"Does a second {name} add to the first?", said, f"do two {name} add up", f"is a second {name} worth it", f"two {name}", f"{name} twice", f"do both {name} count", f"can i stack {name}")


def _size(card: Card) -> Row:
    """Its numbers, for whoever asks how strong it is without having it before them."""
    name = card.name
    costs = "" if card.token else f" It costs {amounts(card.cost)}."
    return (name, f"How strong is {name}?", f"It strikes for {card.atk} and has {card.hp} health.{costs}{' ' + card.text if '+1 attack for e' in card.text else ''}", f"how much damage does {name} do", f"{name} how much damage", f"how much health does {name} have", f"{name} attack and health", f"how big is {name}", f"what does {name} cost", f"how much does {name} cost", f"{name} cost")


def about() -> Iterator[Row]:
    for card in SERVED:
        yield _use(card)
        if card.mob:
            yield _size(card)
        if not card.token:
            yield _pay(card)
        if card.mob:
            yield _rid(card)
    for name in WHEN:
        yield _when(name)
    for name in (*SUM, *ONCE):
        yield _twice(name)
    for key in PLANS:
        yield from _deck(key)
    yield from RULES
    yield from ADVICE
