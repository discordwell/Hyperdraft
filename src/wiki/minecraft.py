"""The Minecraft wiki: the rules with their small questions, the words, every card with its picture, the five decks.

`build()` reads the core (`src/engine/minecraft_core.py`), the cards and the decks (`src/cards/minecraft/world.py`). Every
number comes through a `{NAME}` slot out of `constants()`, and the keywords are the very sentences the cards show
(`KEYWORDS`). `tests/table/test_minecraft_rules.py` plays what the manual says.
"""

from __future__ import annotations

import re

from src.cards.minecraft.world import DECKS, KEYWORDS
from src.engine import minecraft_core as C
from src.table.games.minecraft import NAMES

from . import render, schema

_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_RULES = "tests/table/test_minecraft_rules.py::"
_MODULE = "src.cards.minecraft.world"


def _amounts(price: tuple, joint: str = " and ") -> str:
    *most, last = [f"{n} {name}" for name, n in zip(C.MATERIALS, price) if n]
    return f"{', '.join(most)}{joint}{last}" if most else last


def constants() -> dict[str, object]:
    bare = C.new_world(((), ()), 0)
    dug = {f"{name.upper()}_{word}": _amounts(C.GROUND[lane, depth])
           for lane, name in enumerate(C.LANES) for depth, word in enumerate(("FIRST", "THEN", "DEEP"), 1)}
    return {
        **dug, **{f"MINED_{name.upper()}": said for name, said in mined().items()}, "HEALTH": C.HEALTH, "OIL": C.OIL, "HAND": _WORDS[C.HAND], "HAND_LIMIT": _WORDS[C.HAND_LIMIT].capitalize(), "ROOM": _WORDS[C.LANE_ROOM].capitalize(),
        "SQUARES": _WORDS[C.SQUARES], "DAYS": _WORDS[C.DAYS], "NIGHTS": _WORDS[C.NIGHTS], "FIST": C.fist(bare, 0),
        "TORCH": _amounts(C.RECIPES["torch"]), "WALL": _amounts(C.RECIPES["wall"]), "SWORD": _amounts(C.RECIPES["sword"]),
        "SWORD_HITS": C.card("Iron Sword").atk, "WALL_HEALTH": C.card("Wall").hp, "BED_HEALTH": C.card("Bed").hp,
        "SLEEPLESS": next(d.name for d in C.CARDS.values() if "dreads" in d.keys),
        "MORE": re.sub(r"(\d+) ", r"\1 more ", _amounts(tuple(b - a for a, b in zip(*C.START)))), "DECK": len(DECKS["builder"]),
        "COPIES": _WORDS[max(names.count(n) for names in DECKS.values() for n in names)],
    }


def mined() -> dict[str, str]:
    """Where each thing one owns comes from: what a finger on it is told (`words.json`), and the wiki."""
    def where(kind: int) -> str:
        first = {lane: next((d for d in range(1, C.DEEPEST + 1) if C.GROUND[lane, d][kind]), None) for lane in range(3)}
        at = sorted((depth, C.LANES[lane]) for lane, depth in first.items() if depth)
        return "Mined " + ", and ".join(f"in the {name}" + ("" if depth == 1 else f"{',' if len(at) == 1 else ''} from the {('second', 'third')[depth - 2]} time on")
                                        for depth, name in at) + "."
    return {name: where(kind) for kind, name in enumerate(C.MATERIALS)}


def signs() -> dict[str, list[str]]:
    """The signs that stand on a card, which the wiki shows over its sentence (`words.json`). What a Bed is, stands on none."""
    can = {d.name: [name for key, (name, _) in KEYWORDS.items() if key in d.keys and key != "bed"] for d in _served()}
    return {name: keys for name, keys in can.items() if keys}


# id, heading, paragraphs, questions, the test that plays it. `{{blade}}` is a sign: `signs.tsx` of the table draws it
MANUAL = (
    ("you", "You", (
        "Once a turn you pick yourself up and put yourself down on one thing. On the ground of a lane, you mine it. On something in a lane, "
        "you strike it, for {FIST}, or for what your weapon deals.",
        "There you stand until your next turn. If no mob of yours guards that lane, the enemy can strike you past all your walls.",
    ), (
        ("Can I stay at home?", "Yes. Then every strike has to come through your base.", "do i have to go into a lane", "what if i dont go anywhere", "stay in my base", "do i have to leave the base"),
        ("Does a mob hit me back when I strike it?", "Yes, by its attack. Armor takes its share of that.",
         "i lost health when i attacked", "do i get hurt when i strike", "does it hit back", "why did i lose health when i struck"),
        ("What if I strike a monster inside my own base?", "You stay at home.", "hit a creeper in my base", "fight a monster at home", "monster in my base how do i hit it"),
        ("Can I mine and strike in one turn?", "One of the two, unless you carry an Iron Pickaxe. Your mobs do their own thing besides.",
         "dig and attack", "mine and strike in the same turn", "mine and hit in one turn", "can i mine and hit in one turn"),
        ("Why can I act only once?", "You yourself do one thing a turn: mine one lane, or strike once. Your mobs each do one thing too.",
         "why can i only dig once", "dig twice", "mine again this turn", "can i mine and attack in the same turn", "i cant strike any more", "how many things can i do in one turn", "strike more than once a turn", "can i strike twice", "how often can i strike", "why only one strike per turn", "can the same mob strike again", "how many attacks do i have", "one attack per turn", "can i mine twice", "how often can i mine"),
        ("Why was I hit though I have walls?", "Where you mined or struck you stand until your next turn. With no guard of yours in that lane they can hit you there, past your walls.",
         "i got hit and i have walls", "they hit me past my walls", "why am i standing in the lane", "how do i get home", "why can he hit me when i am at home", "he hits me at home"),
        ("How do I go to another lane?", "Pick your own figure up and put it down there: on the ground, and you mine; on something of theirs, and you strike it. You do it once a turn, and "
         "stand there until your next one.",
         "how do i move my guy", "how do i go down to the cave", "move my player", "walk to the cave", "how do i move", "move to the forest"),
    ), "test_you_as_the_wiki_tells_it"),
    ("mining", "Mining", (
        "Where you mine yourself you dig one deeper, and the next time there is more.",
        "The forest gives {FOREST_FIRST}, then {FOREST_THEN}, and from then on {FOREST_DEEP}. The hills give {HILLS_FIRST}, then {HILLS_THEN}, "
        "and from then on {HILLS_DEEP}. The cave gives {CAVE_FIRST}, then {CAVE_THEN}, and from then on {CAVE_DEEP}.",
        "Each lane is mined once a turn, by you or by one worker. What you do not spend, you keep.",
    ), (
        ("Does a worker dig deeper?", "No. It mines as deep as you have dug, and brings a little more of its own.", "do workers dig for me", "does my villager make the hole deeper", "does the tunnel get deeper by workers"),
        ("Can I mine where enemy mobs stand?", "Yes. They can strike you there, if no mob of yours guards you.", "mine next to enemy mobs", "can i dig when there are enemies in the lane", "is it safe to mine with enemies there"),
        ("Does the enemy get more where I have dug?", "No. Each side digs its own.", "can they use my hole", "does my digging help the other side", "is the depth for both players", "does he use my deep mine"),
        ("Do I need light to mine?", "You do not. Folk do.", "can i mine in the dark", "do i need a torch to dig", "torch in the cave"),
        ("Where do I get wood?", "{MINED_WOOD} It gives {FOREST_FIRST}, then {FOREST_THEN}, and from then on {FOREST_DEEP}.",
         "get more wood", "need more wood every turn", "i have no wood", "find wood", "not enough wood and stone", "i never have enough wood and stone", "need more wood and stone", "where does wood and stone come from", "why do i have so little wood and stone", "out of wood and stone", "how to get wood and stone faster", "too little wood and stone"),
        ("What are the materials for?", "They pay for your cards, and for the Torch, the Wall and the Iron Sword that you can always make.",
         "what is wood good for", "what do i do with stone", "what is iron for", "what is redstone for", "what are the five boxes at the bottom left", "how do i use diamonds", "what are diamonds good for", "what do i do with redstone", "how do i use redstone", "what do i need diamonds for", "what is iron good for", "what can i do with wood"),
        ("Where do I get stone?", "{MINED_STONE} The hills give {HILLS_FIRST}, then {HILLS_THEN}, and from then on {HILLS_DEEP}.",
         "get more stone", "i have no stone", "find stone", "where is stone"),
        ("Where do I get iron?", "{MINED_IRON}",
         "how do i get iron", "get more iron", "i have no iron", "find iron"),
        ("Where do I get redstone?", "{MINED_REDSTONE} The cave gives {CAVE_FIRST}, then {CAVE_THEN}, and from then on {CAVE_DEEP}.",
         "how do i get redstone", "i have no redstone", "find redstone", "red crystals where"),
        ("Where do I get diamonds?", "{MINED_DIAMOND}",
         "where are the diamonds", "how do i get diamonds", "find a diamond", "i need a diamond"),
        ("What are the small pictures over a lane?", "What you get if you mine there now.",
         "little pictures over the rocks", "pictures over the tree stump", "pictures over the cave", "the small blocks over the forest"),
        ("Why do I get more there the next time?", "You dug one deeper. Every lane gives more the second time you mine it yourself, and most from the third time on. The pictures over it show what it"
         " gives now.",
         "why is there more wood now", "there were 2 logs and now there are more", "does mining get better", "how deep should i dig", "is it worth digging deeper", "what does digging deeper bring"),
    ), "test_mining_as_the_wiki_tells_it"),
    ("mobs", "Mobs", (
        "From the turn after it comes, a mob does one thing a turn. It strikes down its lane, it mines if it is a worker, or it steps to the "
        "lane beside.",
        "Every mob that is not tired guards its lane. When it has struck or mined it is tired until your next turn.",
    ), (
        ("Can a mob guard in the turn it comes?", "Yes, at once.", "does a new mob guard at once", "can a mob i just played protect me", "guard straight away"),
        ("Does a mob still guard when it has stepped?", "Yes, in its new lane.", "guard after moving", "does it protect me after it changed lanes"),
        ("How many mobs fit into a lane?", "{ROOM} of each side.", "how many mobs can stand in a lane", "lane is full", "how many mobs can i have", "limit of mobs", "is there a limit of mobs", "my side is full", "no more room on my side", "maximum mobs on the table", "no space for another mob", "how many mobs fit on the board", "why cant i put down another mob"),
        ("Do mobs heal?", "Only when a card says so.",
         "do my mobs heal", "does damage stay", "does damage heal by itself", "does damage go away", "do mobs heal at the end of the turn", "is damage permanent", "does a hurt mob get better", "why is my mob still damaged", "does a wounded mob stay wounded", "do they recover next turn", "how do i heal my mob", "does my mob get healthy again"),
        ("Why can't my mob attack?", "It came this turn, or it is tired: it has struck, mined or stepped already. Each mob does one thing a turn.",
         "new monster wont attack", "my mob does nothing", "why cant my guy attack again", "moved my guy and now he cant attack", "it cannot strike",
         "why cant i attack", "my creature cant attack", "cant attack with the guy i just played",
         "i just put him there and he does nothing", "my skeleton wont shoot", "my <monster|folk> wont attack"),
        ("What is the difference between folk and monsters?", "Folk come into lit lanes, monsters into dark ones, unless their card says they come in both. At night monsters can also come into the enemy's base.",
         "folk or monster", "who is a monster", "why are some cards purple", "kinds of mobs"),
        ("What are the three rows in the middle?", "The three lanes: the forest, the hills and the cave. Each leads from your base to theirs. Mobs strike along them, and there you mine.",
         "what are the lanes", "the three paths", "what is the forest", "rows between the bases", "tree rocks and cave", "what is a lane"),
        ("How do I block?", "You do nothing for it. A mob that is not tired guards its lane, and their strikes there must hit it first. So leave one untired in each lane. "
         "Where nobody guards, walls take the hits before you do.",
         "guard my base", "defend my lane", "protect myself from mobs", "how do i defend", "how do i guard a lane", "how do i stop their strikes"),
        ("Where did my mob go?", "It was struck down, or what it struck hit back, or a card took it. A Creeper blows itself up as it strikes.",
         "my mob disappeared", "my monster is gone after it attacked", "my creeper is gone", "it exploded", "creeper attacked once and now hes gone", "why did my creeper disappear", "my mob is gone", "why is my mob dead"),
    ), "test_mobs_as_the_wiki_tells_it"),
    ("strikes", "Strikes", (
        "While an enemy mob guards the lane, a strike must be aimed at a guard. If none does, you choose: a mob there, the torch, their "
        "base, or the player, if that is where they stand.",
        "A strike goes on until it is used up. What the mob did not take goes into the base behind it: the front square, the middle one, the "
        "back one, and then the player.",
        "The mob you strike hits back by its attack, even when it is destroyed.",
    ), (
        ("Which guard must I strike?", "Any of them. You choose.", "who do i have to hit first", "can i choose which guard", "two guards in the lane"),
        ("Does a tired mob hit back?", "Yes.", "does a grey mob hit back", "does a sleeping mob defend itself", "do exhausted mobs fight back"),
        ("Do walls hit back?", "No.", "does a wall hurt me", "does a wall do damage", "do i lose health when i hit a wall"),
        ("Does a strike at a player who stands in the lane meet the walls?", "No. It hits them alone, and at once.", "do walls protect me in the lane", "does my wall help when i am outside", "hit the player outside"),
        ("What does armor do?", "It takes its number off every hit on you.",
         "the blue shirt under their heart", "blue shirt", "diamond armor on the player"),
        ("Why can't I strike the player?", "A mob of theirs is on guard in that lane, so you must strike it first. What is left of the hit goes on into the base behind it.",
         "it makes me hit the other guy first", "why cant i attack the player", "why must i attack this mob", "why cant i strike what i want",
         "cant hit the base", "it wont let me hit the player", "it wont let me strike", "my mob wont strike", "the mob is grey", "attack button does nothing", "nobody of mine can strike", "my mob just stands there", "mob cannot strike this turn"),
        ("Why did my attack do nothing?", "Walls and buildings behind the lane take the strike first, and armor takes its number off every hit on a player.",
         "my strike did nothing", "attack did no damage", "hit went into the wall not into him", "my attack did less", "why did the health not go down",
         "no damage to the player"),
        ("How do I strike their base?", "Strike down a lane in which no mob of theirs is on guard. The hit goes into the squares behind it from front to back, and then into the player.",
         "attack the enemy base", "hit the base", "how do i attack", "attack the player", "how do i hurt the other player"),
        ("Why did my mob die when it attacked?", "What it strikes hits back by its attack. Only a mob with Ranged takes no hit back, and a Cave Dweller when it kills.",
         "i attacked and my guy died", "my mob lost health when it attacked", "they hit back", "where did my mob go", "my mob is gone", "what killed my mob", "my mob disappeared", "why was my mob destroyed", "what happened to my mob", "why did my mob die", "my mob died when it hit something", "why did my <monster|folk> die"),
        ("How do I attack?", "Drag a mob onto what it should strike in its lane. A mob of theirs on guard comes first. If there is none, it can strike their base, and what is "
         "left of the strike goes through to the player. Once a turn you can strike yourself too.",
         "how do i strike", "make my mob fight", "how do i fight"),
    ), "test_strikes_as_the_wiki_tells_it"),
    ("light", "Light and dark", (
        "Each side has {DAYS} turns by day, then {NIGHTS} by night. By day everything is lit except the cave. By night only what glows gives light, "
        "such as a Torch.",
        "Folk come into a lit lane. Monsters come into a dark lane, or at night onto any dark, empty square of the enemy's base.",
        "A torch in a lane lights it for both sides. A torch in your base lights its square and the squares beside it.",
    ), (
        ("Does a torch light the squares across the corner?", "No. Only left, right, before and behind.", "how far does a torch light", "which squares does a torch light", "how many squares does a torch cover", "does light go diagonal"),
        ("What happens to folk when it gets dark around them?", "They stay, and can strike. They cannot mine until there is light.", "villager in the dark", "my villager stands in the dark", "do villagers die in the dark", "torch broke and my villager"),
        ("What happens to monsters in the light?", "Nothing, unless they burn or their card says so.", "do zombies burn in the light", "do monsters die when i light it up", "does light hurt monsters"),
        ("Does anything in my base keep monsters out?", "Each thing keeps them off its own square, lit or not.", "how do i keep monsters out of my base", "do blocks stop monsters from coming", "can they put a monster on my square", "does a wall keep creepers out"),
        ("How does a torch go out?", "One hit is enough. In a lane, once nobody guards it. Some monsters put it out as they come, guard or no guard.",
         "my torch is gone", "why did my torch go out", "who put out my torch"),
        ("Where can I put a mob?", "Drag it from your hand into one of the three lanes: folk where it is lit, monsters where it is dark. At night monsters can also go onto a dark, empty square of their base.",
         "how do i place a mob", "how do i play a mob", "where can i put my mobs"),
        ("Why can't I put this mob there?", "Folk need a lit lane, monsters a dark one, unless the card says light or dark. By day only the cave is dark, and at night everything is, except where a torch shines.",
         "why cant i play this monster", "why cant i put it there", "cant put my zombie in the forest", "cant put my villager in the cave",
         "monster does not go into the lane", "wont let me place it",
         "cant put my skeleton on the grass", "cant put my monster outside", "my monster wont go anywhere by day", "folk in the cave", "why can i only put him in the cave", "can monsters go into the forest", "monsters in the forest by day", "why cant i put my mob in the middle", "why cant i put my mob in a lane"),
        ("Why can't I put a monster into their base?", "It must be night, and the square empty and dark. A torch lights its own square and those beside it.",
         "cant put a monster in their base", "how do i get into their base", "monster in the enemy base"),
        ("Can they come into my base at night?", "Yes, monsters can come onto every empty square of it that is dark. Light it, or put something on it.",
         "a monster just appeared inside my base", "there is a monster in my house", "monsters in my base", "how did it get into my base",
         "monster came through the wall", "why is the square in my base dark", "how do i know if my base is safe"),
        ("What is a torch for?", "It lights a lane for both sides, or its square of your base and those beside it. Monsters cannot come where it shines, and folk can.",
         "what does the torch do", "what is the torch for", "why do i need light", "use a torch"),
        ("How long does night last?", "{NIGHTS} turns of each side, and day {DAYS}.",
         "how long is the night", "when is it day again", "when does night begin", "why is it dark", "day and night", "how long till night", "when does night come", "when is it night"),
        ("Why did my monster burn?", "It has the sign Burns: it is destroyed at daybreak if it stands in the light. In the dark cave it is safe.",
         "my zombie died at daybreak", "why did my zombie burn", "my zombie is gone", "skeleton burned", "zombie died in the morning", "why did my zombie die at daybreak"),
        ("Why did I lose health?", "A mob struck down a lane that nobody of yours guards. Or a monster stands inside your base: it strikes you past all walls. Or a card did it. The "
         "clock at the top of the table shows which.",
         "lost a heart and nobody hit me", "i took damage at night", "my health went down", "what if they dont block", "unblocked attack", "nobody is in the way who gets hit", "what happens when i attack and they have nothing", "empty board and i attack", "who hit me", "why am i hurt", "i lost health and saw nothing"),
    ), "test_light_as_the_wiki_tells_it"),
    ("base", "Your base", (
        "Your base is {SQUARES} squares, three behind each lane. What stands on them takes the strikes that come down that lane before you do.",
        "A monster inside your base is past all that. It strikes you, or something beside it.",
    ), (
        ("How do I get rid of a monster in my base?", "Strike it yourself, on any square, or with a mob in the lane before its column.",
         "how do i get rid of it", "monster in my base what now", "kill the monster in my base", "zombies are in my base help", "monsters in my base help", "they are inside my base"),
        ("Can a monster in my base strike in the turn it comes?", "No, unless it is quick or a card says so.", "can it act in the turn it comes", "does a monster in my base hit at once", "does the creeper explode at once"),
        ("Does a monster leave my base at daybreak?", "No, it stays until it is destroyed. Only a Zombie burns then, and a Phantom flies back to the cave.",
         "what happens to monsters in my base when it is day again", "do monsters go away by day"),
        ("Can I build where a monster stands?", "No.", "build on a square with a monster", "monster stands on my square", "block a square with a monster on it"),
    ), "test_the_base_as_the_wiki_tells_it"),
    ("crafting", "Crafting", (
        "Three things you can always make, without a card. A Torch for {TORCH}. A Wall with {WALL_HEALTH} health for {WALL}. An Iron Sword "
        "for {SWORD}, and your own strike deals {SWORD_HITS}.",
    ), (
        ("How often can I craft in a turn?", "As often as you can pay.", "how many walls can i build", "two torches in one turn", "craft several things", "is there a limit to crafting"),
        ("Where does a torch go?", "Onto an empty square of your base, or into a lane that has none, whoever stands there.",
         "can i put a torch in a lane where they stand", "can i play two torches", "where can i put a torch", "can i put two torches in one lane", "second torch in a lane"),
        ("Can I wear two weapons?", "No. You wear one weapon, one armor and one tool. A new one takes the old one's place.",
         "can i use the pickaxe and the sword together", "sword and armor together"),
        ("How do I make a torch, a wall or a sword?", "They stand beside your hand in every turn, with their price over them. Drag a torch or a wall to where it should stand. The sword you wear at once.",
         "the three pictures at the bottom left", "how do i build a wall", "how do i make a torch", "how do i craft", "how do i use a sword", "make a sword",
         "what can i craft", "put down a wall", "cant make the sword but i have 7 wood", "what does a sword cost", "how do i place a torch"),
        ("How do I hit harder myself?", "Wear a weapon. Your bare hand deals {FIST}, an Iron Sword {SWORD_HITS}, and some cards bring better ones.",
         "my own strike is weak", "do more damage myself", "stronger weapon", "get a better sword", "how much damage do i do", "how many damage do i do with my hand", "how strong am i", "how do i get a sword"),
        ("Where did my sword go?", "A new weapon takes the place of the old one, and when you wake in your Bed all your gear is gone.",
         "my armor is gone", "lost my sword", "gear is gone"),
    ), "test_crafting_as_the_wiki_tells_it"),
    ("bed", "The Bed, and the end", (
        "You have {HEALTH} health, and a Bed. The first time you would fall, you wake in it with {HEALTH} health again. Your gear is gone, and "
        "so is the Bed. The next time, you have lost.",
        "The Bed stands on the back square behind the hills. It has {BED_HEALTH} health, and can be broken like anything else.",
        "Whoever has {OIL} oil has lost, with a Bed or without.",
    ), (
        ("Does the rest of the blow hurt me when I wake?", "No.", "damage left over when the bed saves me", "big hit when i have little health and a bed"),
        ("Can I get a new Bed?", "No, no card makes one. With the Bed gone, you have lost the next time your health is gone.", "build another bed", "second bed", "my bed is gone can i make one", "what happens when the bed is gone"),
        ("Do I lose when my deck is empty?", "No. You draw no more, that is all.",
         "no cards left in the deck what happens", "my deck is empty", "deck runs out", "i have no more cards to draw", "deck ran out", "no cards left to draw do i lose", "what if i run out of cards to draw", "do i lose if my library is empty", "deck is at 0"),
        ("What if both fall at once?", "Nobody wins.", "both dead at the same time", "what if we both die", "draw game", "can it be a draw", "what if we both lose at the same time", "can we tie", "is there a tie", "what if both of us are at zero", "both dead at the same time who wins", "nobody won what happened"),
        ("Why do they have full health again?", "Their Bed woke them. It does so once: it is used up now, and their gear is gone.",
         "why did they come back to life", "he was at 0 and now has 20 again", "they did not die", "i killed him and he is alive", "what is the bed for",
         "what does the bed do"),
        ("How do I break their Bed?", "Strike down the hills: it stands on the back square there, behind any guard and whatever is built in front. Or put a monster beside it at night.",
         "how come i cant hit their bed", "destroy the bed", "hit their bed", "where is the bed", "attack the bed",
         "why wont my archer shoot their bed", "my mob does not hit the bed", "how do i break the bed", "how do i destroy the bed", "can i attack the bed directly"),
        ("How do I heal?", "Only through cards that say so. And the Bed gives you all your health again, once.",
         "get health back", "how to heal", "heal myself", "how do i heal", "can i heal", "i am low on health what can i do", "restore health", "get my health up again", "is there any healing", "how to recover health"),
        ("How do I win?", "Strike until they have no health left. The first time they wake up in their Bed with {HEALTH} health again, unless you have broken it. The next "
         "time you have won. You also win when they have {OIL} oil.",
         "do i win when his heart is at 0", "goal of minecraft", "when have i won", "how do i beat them", "whats the goal", "how does the match end", "what do i have to do to win"),
    ), "test_the_bed_as_the_wiki_tells_it"),
    ("turn", "The start, and a turn", (
        "Each begins with {HAND} cards. The second player has {MORE}, and the first player does not draw in their first turn.",
        "In your turn you draw a card. Then play cards, craft, act yourself and use your mobs, in any order.",
        "A deck is {DECK} cards, and at most {COPIES} are the same.",
    ), (
        ("How many cards can I hold?", "{HAND_LIMIT}. With a full hand you draw none, and the card stays in your deck.", "hand limit", "my hand is full", "maximum cards in hand", "why did i draw no card", "hand size", "maximum hand size", "too many cards in my hand", "what if my hand is full", "do i have to throw cards away at the end of the turn", "is there a maximum number of cards in hand"),
        ("How do I get more cards?", "You draw one at the start of each turn. More come only from cards that say so, such as a Chest.",
         "draw more cards", "no cards left in my hand", "how to get more cards", "i have no cards left what now", "my hand is empty", "how do i draw more", "do i get cards back"),
        ("Why can't I play this card?", "What is grey in its price you do not have yet: touch the card, and the lane that gives it lights up. Or it has no place now: folk need light, monsters the dark, and a building an empty square. The "
         "cards you can play now have a gold edge.",
         "cant play a card", "my card is grey", "card does not work", "not enough materials", "have 3 wood and it still wont let me play the big bull", "i have enough wood and it wont let me play it", "card is grey", "it wont let me play this", "my card is not lit up", "nothing happens when i click the card", "cant use this card", "the card is dark", "clicking the card does nothing", "why is my card greyed out", "card cannot be played", "why cant i build this"),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("signs", "The signs", (
        "On the table stand signs and numbers. Point at one, or rest a finger on it, to read what it says there.",
        "Under a mob, or what is built: {{blade}}its attack, {{heart}}its health, {{hurt}}darker once it has lost some. In the sword's place {{nap}}it is tired, "
        "{{ice}}it is frozen. {{gold}}With a gold edge it can act now. While you aim, {{red}}red is what you can strike, {{blue}}blue is what of yours you can choose.",
        "At the top of a card stands what it costs, at its side what it can do: {{pick}}Worker, it can mine. {{bolt}}Quick, it acts in the turn it comes. "
        "{{bow}}Ranged, nothing hits it back. {{feather}}Flies, past those who do not. {{arrow}}Reach, it guards against what flies. {{hook}}Climbs, over blocks. "
        "{{tunnel}}Digs, through blocks. {{drip}}Oil, it leaves some on a player. {{flame}}Burns, at daybreak in the light. {{lantern}}Glows, at night.",
        "By each player: {{life}}their health, {{crack}}with a crack once no Bed wakes them, {{drop}}so much oil. {{fan}}The cards in a hand, {{pile}}left in a deck, "
        "{{grave}}in a graveyard. The sword under a player is what their own strike deals.",
        "What you own: {{wood}}wood, {{stone}}stone, {{iron}}iron, {{redstone}}redstone, {{diamond}}diamond. Over the forest, the hills and the cave lies what they give. "
        "{{grey}}Grey there, it is mined this turn. Grey in a price, you lack it.",
        "In the sky: {{moon}}so many turns until night, {{sun}}until day, {{fog}}until the fog lifts. Your turns and theirs count.",
        "On the ground: {{eyes}}a dark, empty square of yours at night, where monsters can come. {{corners}}This player can be struck past all walls.",
        "Before you let go: {{then}}what a number will be, {{skull}}it will be destroyed, {{back}}it goes back to a hand, {{home}}what you bring home.",
    ), (
        ("Why is the heart cracked while the Bed still stands?", "A {SLEEPLESS} is inside that base. While it is there, the Bed wakes nobody.", "broken heart but i still have my bed", "cracked heart"),
    ), "test_the_signs_as_the_wiki_tells_it"),
)

_PROOF = {id: proof for id, _, _, _, proof in MANUAL}
# Words the cards and the signs use that are no keyword: term, sentence, the section whose test plays it. On the table they are
# told by the same sentences (`words.json`).
WORDS = (
    ("Folk", "Come into lit lanes only.", "light"),
    ("Monster", "Comes into dark lanes, and at night onto dark, empty squares of the enemy's base.", "light"),
    ("Mob", "Folk or a monster.", "mobs"),
    ("Guard", "While it is not tired, enemies must strike it before anything else in its lane.", "strikes"),
    ("Tired", "It does nothing more, and guards nothing, until its owner's next turn. Whoever strikes it is still hit back.", "mobs"),
    ("Frozen", "Tired, and still tired through its owner's next turn.", "words"),
    ("Dark", "The cave, and everything at night, where no torch shines.", "light"),
    ("Block", "Stands on a square of your base and takes strikes. Some monsters climb over blocks or dig through them.", "words"),
    ("Building", "Stands on a square of your base and takes strikes, and does what it says.", "base"),
    ("Gear", "You wear it: one weapon, one armor, one tool.", "crafting"),
    ("Graveyard", "Where cards lie once they are used, destroyed or discarded. Either side may look through both.", "words"),
)
_PLAYED = {**_PROOF, "words": "test_the_keywords_do_what_they_say"}

_GROUPS = {C.FOLK: "Folk", C.MONSTER: "Monsters", C.BLOCK: "Blocks and buildings", C.BUILDING: "Blocks and buildings", C.GEAR: "Gear",
           C.EVENT: "Events"}
_TYPES = {C.FOLK: "Folk", C.MONSTER: "Monster", C.BLOCK: "Block", C.BUILDING: "Building", C.GEAR: "Gear", C.EVENT: "Event"}
_ALWAYS = "Always yours"
_ORDER = [_ALWAYS, *dict.fromkeys(_GROUPS.values())]


def picture(name: str) -> str:
    """The card's picture, drawn by the board's own code (`scripts/minecraft-art/bake.mjs`)."""
    return f"/minecraft/{re.sub(r'[^a-z0-9]+', '-', name.lower().replace(chr(39), '')).strip('-')}.webp"


def _key(name: str) -> schema.CardKey:
    return schema.CardKey(module=_MODULE, name=name)


def _group(d: C.Card) -> str:
    return _ALWAYS if d.name == "Bed" or d.name in C.MADE.values() else _GROUPS[d.kind]


def _card(d: C.Card) -> schema.WikiCard:
    price = d.cost if any(d.cost) else next((C.RECIPES[r] for r, name in C.MADE.items() if name == d.name), ())
    face = {"Attack": d.atk, "Health": d.hp} if d.mob else {"Health": d.hp} if d.kind in (C.BLOCK, C.BUILDING) else {}
    if "worker" in d.keys and any(d.work):
        face["Mines"] = f"+{_amounts(d.work, ', ')}"
    return render.card(
        _MODULE, d.name, apart=d.token, rules_text=d.text, cost=_amounts(price, ", ") if price else None, type_line=_TYPES[d.kind], face_stats=face,
        icons=[name for key, (name, _) in KEYWORDS.items() if key in d.keys], art=picture(d.name), group=_group(d))


def _served() -> list[C.Card]:
    dealt = {name for names in DECKS.values() for name in names}
    shown = [d for d in C.CARDS.values() if d.name in dealt or d.token]
    return sorted(shown, key=lambda d: (_ORDER.index(_group(d)), d.token, sum(d.cost), d.cost[::-1], d.name))


def build() -> schema.WikiPayload:
    numbers = constants()
    cards = [_card(d) for d in _served()]
    return schema.WikiPayload(
        game="minecraft",
        title="Minecraft",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _RULES + proof, questions)
                for id, heading, paragraphs, questions, proof in MANUAL],
        glossary=[*(render.glossary_entry(numbers, term, says, _RULES + _PLAYED[where]) for term, says, where in WORDS),
                  *(schema.GlossaryEntry(term=term, icon=None, sentence=says, proof=_RULES + _PLAYED["words"]) for term, says in KEYWORDS.values())],
        cards=cards,
        decks=[render.deck(NAMES[key][0], {_key(n): names.count(n) for n in dict.fromkeys(names)}, line=NAMES[key][1],
                           art=picture(f"figure {key}"))
               for key, names in DECKS.items()],
    )
