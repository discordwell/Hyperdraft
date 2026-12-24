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
        **dug, "HEALTH": C.HEALTH, "OIL": C.OIL, "HAND": _WORDS[C.HAND], "HAND_LIMIT": _WORDS[C.HAND_LIMIT].capitalize(), "ROOM": _WORDS[C.LANE_ROOM].capitalize(),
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
        ("Can I stay at home?", "Yes. Then every strike has to come through your base."),
        ("Does a mob hit me back when I strike it?", "Yes, by its attack. Armor takes its share of that."),
        ("What if I strike a monster inside my own base?", "You stay at home."),
        ("Can I mine and strike in one turn?", "One of the two, unless you carry an Iron Pickaxe."),
    ), "test_you_as_the_wiki_tells_it"),
    ("mining", "Mining", (
        "Where you mine yourself you dig one deeper, and the next time there is more.",
        "The forest gives {FOREST_FIRST}, then {FOREST_THEN}, and from then on {FOREST_DEEP}. The hills give {HILLS_FIRST}, then {HILLS_THEN}, "
        "and from then on {HILLS_DEEP}. The cave gives {CAVE_FIRST}, then {CAVE_THEN}, and from then on {CAVE_DEEP}.",
        "Each lane is mined once a turn, by you or by one worker. What you do not spend, you keep.",
    ), (
        ("Does a worker dig deeper?", "No. It mines as deep as you have dug, and brings a little more of its own."),
        ("Can I mine where enemy mobs stand?", "Yes. They can strike you there, if no mob of yours guards you."),
        ("Does the enemy get more where I have dug?", "No. Each side digs its own."),
        ("Do I need light to mine?", "You do not. Folk do."),
    ), "test_mining_as_the_wiki_tells_it"),
    ("mobs", "Mobs", (
        "From the turn after it comes, a mob does one thing a turn. It strikes down its lane, it mines if it is a worker, or it steps to the "
        "lane beside.",
        "Every mob that is not tired guards its lane. When it has struck or mined it is tired until your next turn.",
    ), (
        ("Can a mob guard in the turn it comes?", "Yes, at once."),
        ("Does it still guard when it has stepped?", "Yes, in its new lane."),
        ("How many fit into a lane?", "{ROOM} of each side."),
        ("Do mobs heal?", "Only when a card says so."),
    ), "test_mobs_as_the_wiki_tells_it"),
    ("strikes", "Strikes", (
        "While an enemy mob guards the lane, a strike must be aimed at a guard. If none does, you choose: a mob there, the torch, their "
        "base, or the player, if that is where they stand.",
        "A strike goes on until it is used up. What the mob did not take goes into the base behind it: the front square, the middle one, the "
        "back one, and then the player.",
        "The mob you strike hits back by its attack, even when it is destroyed.",
    ), (
        ("Which guard must I strike?", "Any of them. You choose."),
        ("Does a tired mob hit back?", "Yes."),
        ("Do walls hit back?", "No."),
        ("Does a strike at a player who stands in the lane meet the walls?", "No. It hits them alone, and at once."),
        ("What does armor do?", "It takes its number off every hit on you."),
    ), "test_strikes_as_the_wiki_tells_it"),
    ("light", "Light and dark", (
        "Each side has {DAYS} turns by day, then {NIGHTS} by night. By day everything is lit except the cave. By night only what glows gives light, "
        "such as a Torch.",
        "Folk come into a lit lane. Monsters come into a dark lane, or at night onto any dark, empty square of the enemy's base.",
        "A torch in a lane lights it for both sides. A torch in your base lights its square and the squares beside it.",
    ), (
        ("Does it light the squares across the corner?", "No. Only left, right, before and behind."),
        ("What happens to folk when it gets dark around them?", "They stay, and can strike. They cannot mine until there is light."),
        ("What happens to monsters in the light?", "Nothing, unless they burn or their card says so."),
        ("Does anything in my base keep monsters out?", "Each thing keeps them off its own square, lit or not."),
        ("How does a torch go out?", "One hit is enough. In a lane, once nobody guards it. Some monsters put it out as they come, guard or no guard."),
    ), "test_light_as_the_wiki_tells_it"),
    ("base", "Your base", (
        "Your base is {SQUARES} squares, three behind each lane. What stands on them takes the strikes that come down that lane before you do.",
        "A monster inside your base is past all that. It strikes you, or something beside it.",
    ), (
        ("How do I get rid of it?", "Strike it yourself, or with a mob in the lane before it."),
        ("Can it act in the turn it comes?", "No, unless it is quick or a card says so."),
        ("Does it leave at daybreak?", "No. It stays until it is destroyed."),
        ("Can I build where it stands?", "No."),
    ), "test_the_base_as_the_wiki_tells_it"),
    ("crafting", "Crafting", (
        "Three things you can always make, without a card. A Torch for {TORCH}. A Wall with {WALL_HEALTH} health for {WALL}. An Iron Sword "
        "for {SWORD}, and your own strike deals {SWORD_HITS}.",
    ), (
        ("How often?", "As often as you can pay."),
        ("Where does a torch go?", "Onto an empty square of your base, or into a lane that has none."),
        ("Can I wear two weapons?", "No. You wear one weapon, one armor and one tool. A new one takes the old one's place."),
    ), "test_crafting_as_the_wiki_tells_it"),
    ("bed", "The Bed, and the end", (
        "You have {HEALTH} health, and a Bed. The first time you would fall, you wake in it with {HEALTH} health again. Your gear is gone, and "
        "so is the Bed. The next time, you have lost.",
        "The Bed stands on the back square behind the hills. It has {BED_HEALTH} health, and can be broken like anything else.",
        "Whoever has {OIL} oil has lost, with a Bed or without.",
    ), (
        ("Does the rest of the blow hurt me when I wake?", "No."),
        ("Can I get a new Bed?", "No."),
        ("Do I lose when my deck is empty?", "No. You draw no more, that is all."),
        ("What if both fall at once?", "Nobody wins."),
    ), "test_the_bed_as_the_wiki_tells_it"),
    ("turn", "The start, and a turn", (
        "Each begins with {HAND} cards. The second player has {MORE}, and the first player does not draw in their first turn.",
        "In your turn you draw a card. Then play cards, craft, act yourself and use your mobs, in any order.",
        "A deck is {DECK} cards, and at most {COPIES} are the same.",
    ), (
        ("How many cards can I hold?", "{HAND_LIMIT}. With a full hand you draw none, and the card stays in your deck."),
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
        ("Why is the heart cracked while the Bed still stands?", "A {SLEEPLESS} is inside that base. While it is there, the Bed wakes nobody."),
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
    ("Tired", "It does nothing more, and guards nothing, until its owner's next turn.", "mobs"),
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
