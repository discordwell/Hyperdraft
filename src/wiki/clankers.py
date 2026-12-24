"""The Clankers wiki: the rules with their small questions, the words, every card with its picture, the four decks.

`build()` reads the core (`src/engine/clankers_core.py`) and the cards the decks are made of. Every number comes through a
`{NAME}` slot out of `constants()`. The words are also what the board says when one points at them:
`python -m src.wiki.clankers` prints them for the page's `said.json`.
"""
from __future__ import annotations

import json
import sys

from src.engine import clankers_core as C
from src.table.games.clankers import AHEAD, picture

from . import render, schema

MODULE = "src.cards.clankers"
_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten")
_RULES = "tests/clankers/test_rules.py::"


def constants() -> dict[str, object]:
    deck = next(iter(C.decks().values()))
    return {
        "WORKSHOP": C.WORKSHOP, "HAND": _WORDS[C.HAND], "DECK": len(deck.cards), "COPIES": _WORDS[max(d.cards.count(n) for d in C.decks().values() for n in d.cards)],
        "FIRST": C.compute_on(1), "FIRST_SECOND": C.compute_on(2), "CAP": C.COMPUTE_CAP, "YARD": C.YARD_PRICE, "ALONE": C.DRONE_ALONE,
        **{f"N{n}": n for n in (0, 1, 2, 3, 5, 8, 20)},  # on the signs of the chapter about them
        "OVERTIME": C.OVERTIME, "LOSS": C.overtime(C.OVERTIME), "LOSS_NEXT": C.overtime(C.OVERTIME + 2), "LOSS_THEN": C.overtime(C.OVERTIME + 4),
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("robots", "Robots and parts", (
        "A robot is a chassis with parts on it. Welding a part on adds its power and its body at once.",
        "Parts lie over each other in the order you welded them. The last one is outermost.",
        "A chassis has a few mounts, and each part takes one. A few big guns take two.",
    ), (
        ("When can a new robot attack?", "On your next turn. It can already stand in the way in the turn between."),
        ("Does a gun welded on this turn shoot this turn?", "Yes, if the robot under it is ready."),
        ("Can I weld on a robot that is exhausted, or was built this turn?", "Yes. It stays exhausted."),
        ("Can I take a part off again?", "Only with a card that says so."),
        ("How many robots can I have?", "As many as you can pay for."),
    ), "test_a_robot_rests_the_turn_it_is_built_and_a_part_works_at_once"),
    ("hits", "A hit", (
        "A hit goes from the outside in. The outermost part takes it first, then the next one, and the chassis last.",
        "Damage stays. A part with no body left comes off, and its power goes with it. When the chassis has none left, the robot breaks.",
        "What is left of an attack goes on into the workshop, blocked or not.",
    ), (
        ("How much does a robot stop?", "As much as it has body, all its layers together."),
        ("Is damage mended by itself?", "No. Only cards mend."),
        ("Do both hit at once?", "Yes. A robot that breaks has still hit back with all its power."),
        ("What happens to the parts of a robot that breaks from inside?", "They fall into the yard too."),
        ("What goes on when a card, not an attack, hits a robot?", "Nothing, unless the card says so. Big Swing does."),
    ), "test_a_hit_goes_from_the_outside_in_and_the_rest_goes_on_into_the_workshop"),
    ("yard", "The yard", (
        "What comes off a robot falls into the yard between the two workshops, as good as new.",
        "On your turn you may weld any part from the yard for {YARD} compute, whoever it belonged to.",
    ), (
        ("How many a turn?", "As many as you can pay for."),
        ("Who gets to it first?", "What falls in your attack lies there for the rest of your turn. What falls in theirs, for theirs."),
        ("Does a chassis fall into the yard?", "No. It is gone."),
        ("What becomes of a drone that breaks?", "It is a part again, and lies in the yard."),
    ), "test_what_comes_off_lies_in_the_yard_whole_and_either_side_may_weld_it"),
    ("attack", "Attacking and blocking", (
        "Once a turn you send as many ready robots as you like. Each of them is exhausted by it.",
        "The other side may put one ready robot in the way of each. Then every pair hits at the same moment.",
        "An exhausted robot cannot block. Your robots are ready again when your turn begins.",
    ), (
        ("Can one robot stop two?", "No. One each."),
        ("Can two robots stop one?", "No."),
        ("Can I go on building after the attack?", "Yes, as long as the compute lasts."),
        ("Is a robot that blocked exhausted?", "No. It attacks on your turn as usual."),
        ("Can I choose which robot I attack?", "No. You send, they choose who stands in the way."),
    ), "test_a_robot_blocks_one_attacker_and_only_when_it_is_ready"),
    ("turn", "The start, and a turn", (
        "Each side holds {HAND} cards. Before the first turn you may put any of them back under your deck, once, and draw as many.",
        "On your turn you draw until you hold {HAND}, and get your compute: {FIRST} on your first turn, one more each turn, up to {CAP}. "
        "Whoever goes second gets one more on each of the first two turns.",
        "Everything costs compute. What you do not spend is gone.",
        "A deck is {DECK} cards, up to {COPIES} of each.",
    ), (
        ("What if my deck is empty?", "You stop drawing. It costs nothing else."),
        ("In what order do I build, weld and attack?", "In any order."),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("drones", "Drones", (
        "A drone is a part that can also be built alone, for {ALONE} more. Alone it is a small robot, and may attack at once.",
        "Once a turn it may climb onto a robot of yours that has a free mount, or off one.",
    ), (
        ("Can it climb off in the turn it was put on?", "No."),
        ("Does climbing exhaust it?", "No. But only a drone that is ready can climb on."),
        ("Can it climb off a robot that has attacked?", "Yes, and then it stands guard alone."),
        ("Can parts be welded on a drone?", "No."),
    ), "test_a_drone_climbs_down_and_stands_guard_after_its_robot_attacked"),
    ("programs", "Programs and machines", (
        "A program does what it says and is gone. A machine stands in your workshop and works on every turn. A Workshop Sprinkler works until it is empty.",
    ), (
        ("Can a machine be attacked?", "No."),
        ("Do a program’s hits go from the outside in?", "Yes, like every hit."),
    ), "test_a_program_and_a_machine_as_the_wiki_tells_it"),
    # "[cuts] " is a sign of the table, drawn by the page (`drawn` in games/clankers/does.tsx); its name is none of the words explained below.
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, to read it in words.",
        "On a robot: [blade {N3}] its power, grey [tired {N3}] while it is exhausted, and [nut {N8}] its body, all its layers together. "
        "Between them its mounts: [slot free] free, [slot weapon] with a weapon or a gadget, [slot armour] with armour, [slot lost] about to lose its part. "
        "[locked] It cannot attack or block in its owner’s next turn, or a part of the other side holds it.",
        "What is still to come stands in a ring of chalk beside the number: [ring {N8} {N5}] Over a workshop a sign says when: [open] if nobody blocks, "
        "[end] at the end of this turn. What waits for their next turn is grey: [back] if all of them attack then and your ready robots block.",
        "[dial {N3}] What a card costs, and on the large dial what compute you have left. [papers {N5}] Cards in a hand, [crate {N20}] and in a deck. "
        "[hours {N3}] Turns until overtime.",
        "A dark plate says what a part or a chassis does. It is grey when that was used this turn, or does not hold now. With a rotor on it, [rotor] it is a drone’s.",
        "Power: [grows +{N2}] more for good, [surge +{N2}] more for now, [crowd +{N1}] more for each other robot of yours, [weighs] more the more body it has left, "
        "[others +{N1}] more for your other robots, [blocks +{N3}] more while it blocks.",
        "Attacking: [dash] in the turn it is built, [shoots] from home, and nothing hits back, [needle] past every part at the chassis, [slips] only a robot with no parts can block it, "
        "[rooted] never. [wakes] A robot is ready again, [lock] or can neither attack nor block. [guards] It blocks even when it is exhausted.",
        "Hits: [hit -{N2}] each is so much smaller, [hit {N0}] one does nothing, [hit {N5}] whoever knocks this off is hit for so much. [stops] What is left of a hit goes no further, "
        "[sealed] their programs do nothing to it, [repairs] it is repaired. [water {N5}] So many hits are left in a Workshop Sprinkler, and then it is gone.",
        "Parts: [cuts] the outermost one of the other robot comes off, [sheds] one of its own does, [takes] what it knocks off is yours, [returns] what comes off it goes back to your hand, "
        "[moves] they go to another robot, [heap {N0}] from the yard they cost nothing. [mount +{N2}] So many more mounts, [mount {N0}] or it takes none.",
        "And: [shop -{N2}] their workshop loses so much, [shop x{N2}] what gets through to it is doubled, [gauge +{N2}] more compute next turn, [price -{N2}] something costs less, "
        "[price +{N1}] or more, [card] you draw a card, [again] a program runs again, [again x{N2}] or twice, [builds +{N2}] so many robots more.",
    ), (
        ("Why has a chassis no sign once it stands there?", "What it does it did as it was built. In your hand it has its sign."),
        ("What are the photographs on the wall?", "The programs that side has run. When one of them can be run again, it says what that costs, and what it does now."),
    ), "tests/clankers/test_signs.py::test_the_signs_as_the_wiki_tells_it"),
    ("end", "Winning, and overtime", (
        "Each workshop starts at {WORKSHOP}. When yours is at nothing, you have lost.",
        "From turn {OVERTIME} of the match on, whoever starts a turn loses {LOSS} workshop, then {LOSS_NEXT}, then {LOSS_THEN}, and so on.",
    ), (
        ("Whose turns are counted?", "Both. The first player has the odd ones."),
        ("Can a workshop be repaired?", "No."),
    ), "test_the_clock_ends_a_match_nobody_wins"),
)
_PROOF = {id: proof if "::" in proof else _RULES + proof for id, _, _, _, proof in MANUAL}

# Term, sentence, the section whose test plays it. The board explains them when one points at a card that uses them.
WORDS = (
    ("chassis", "The robot itself, under all its parts. It is hit last. When it has no body left, the robot breaks.", "hits"),
    ("outermost", "The part that was welded on last. It is hit first.", "hits"),
    ("power", "How hard it hits.", "hits"),
    ("body", "How much it takes before it comes off or breaks. Damage stays.", "hits"),
    ("mounts", "Room for parts on a chassis. Each part takes one, a few big guns take two.", "robots"),
    ("yard", "The strip between the workshops, where everything lies that came off a robot. On your turn you may weld any of it for {YARD} compute.", "yard"),
    ("ready", "It can attack on your turn, and block on theirs.", "attack"),
    ("exhaust", "It can neither attack nor block until its owner’s next turn begins.", "attack"),
    ("exhausted", "It can neither attack nor block until its owner’s next turn begins.", "attack"),
    ("workshop", "What each side defends. It starts at {WORKSHOP}, and at nothing you have lost.", "end"),
    ("compute", "What everything costs. You get it new each turn, one more every time, up to {CAP}.", "turn"),
    ("Drone", "A part that can also be built alone, for {ALONE} more, and then attack at once. Once a turn it may climb on or off a robot.", "drones"),
)

_KINDS = {C.CORE: "AI", C.CHASSIS: "Chassis", C.WEAPON: "Weapon", C.ARMOUR: "Armour", C.GADGET: "Gadget", C.PROGRAM: "Program", C.MACHINE: "Machine"}
_ORDER = list(_KINDS)


def _key(name: str) -> schema.CardKey:
    return schema.CardKey(module=MODULE, name=name)


def _type(c: C.Card) -> str:
    more = [f"{c.mounts} mounts" if c.mounts > 1 else "1 mount"] if c.kind == C.CHASSIS else ["drone"] if c.drone else [f"takes {c.size} mounts"] if c.size > 1 else []
    return " · ".join([_KINDS[c.kind], *more])


def _card(c: C.Card) -> schema.WikiCard:
    face = {"Power": c.power, "Body": c.body} if c.kind in (C.CHASSIS, *C.PARTS) else {}
    return render.card(MODULE, c.name, apart=c.kind == C.CORE, rules_text=C.says(c), cost=None if c.kind == C.CORE else str(c.cost),
                       type_line=_type(c), face_stats=face, art=picture(c.name), group=C.decks()[c.ai].name)


# What a store of a side says, to you of yours; of theirs it says the same of them.
SIDES = {
    "compute": "It pays for everything, and what you do not spend is gone.",
    "deck": "As your turn begins you draw until you hold {HAND}. When the deck is empty you draw no more.",
}


# What the board explains beside a card: the words nobody can guess.
SAID = ("outermost", "mounts", "yard", "exhaust", "exhausted", "Drone")


# Who plays the two introduction pictures.
SHOWN = ("Ironclad Foreman", "Modular Railgun", "Tungsten Carapace", "Sparkbot", "Tickle-Saw")


def said() -> dict[str, dict]:
    """What the page needs in words and numbers before a match is there: the hover words, and the numbers of the introduction."""
    numbers = constants()
    return {
        "terms": {term: render.render(f"glossary {term}", says, numbers) for term, says, _ in WORDS if term in SAID},
        "ahead": AHEAD,
        **{key: {"you": render.render(key, says, numbers), "foe": render.render(key, says.replace("your", "their").replace("You", "They").replace("you", "they"), numbers)}
           for key, says in SIDES.items()},
        "overtime": render.render("overtime", "From then on whoever starts a turn loses {LOSS} workshop, and more each time.", numbers),
        "hand": render.render("hand", "As their turn begins they draw until they hold {HAND}.", numbers),
        "numbers": {"workshop": C.WORKSHOP, "yard": C.YARD_PRICE},
        "shown": {n: {"kind": C.card(n).kind, "power": C.card(n).power, "body": C.card(n).body, "art": picture(n)} for n in SHOWN},
    }


def build() -> schema.WikiPayload:
    numbers, decks = constants(), C.decks()
    dealt = {name for d in decks.values() for name in (d.core, *d.cards)}
    cards = [_card(c) for c in sorted((C.card(n) for n in dealt), key=lambda c: (list(decks).index(c.ai), _ORDER.index(c.kind), c.cost, c.name))]
    return schema.WikiPayload(
        game="clankers",
        title="Clankers",
        rules_version=render.rules_version(numbers, cards),
        manual=[render.section(numbers, id, heading, paragraphs, _PROOF[id], questions) for id, heading, paragraphs, questions, _ in MANUAL],
        glossary=[render.glossary_entry(numbers, term[0].upper() + term[1:], says, _PROOF[where]) for term, says, where in WORDS if term != "exhaust"],
        cards=cards,
        decks=[render.deck(d.name, {_key(n): d.cards.count(n) for n in dict.fromkeys(d.cards)}, line=d.line, art=picture(d.core)) for d in decks.values()],
    )


if __name__ == "__main__":
    json.dump(said(), sys.stdout, ensure_ascii=False, indent=1)
