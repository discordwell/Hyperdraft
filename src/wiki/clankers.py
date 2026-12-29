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
_RULES = "tests/table/test_clankers_rules.py::"


def constants() -> dict[str, object]:
    deck = next(iter(C.decks().values()))
    return {
        "WORKSHOP": C.WORKSHOP, "HAND": _WORDS[C.HAND], "DECK": len(deck.cards), "COPIES": _WORDS[max(d.cards.count(n) for d in C.decks().values() for n in d.cards)],
        "FIRST": C.compute_on(1), "FIRST_SECOND": C.compute_on(2), "CAP": C.COMPUTE_CAP, "YARD": C.YARD_PRICE, "ALONE": C.DRONE_ALONE,
        **{f"N{n}": n for n in (0, 1, 2, 3, 5, 8, 20)},  # on the signs of the chapter about them
        "OVERTIME": (C.OVERTIME + 1) // 2, "LOSS": C.overtime(C.OVERTIME), "LOSS_NEXT": C.overtime(C.OVERTIME + 2), "LOSS_THEN": C.overtime(C.OVERTIME + 4),
    }


# id, heading, paragraphs, questions, the test that plays it
MANUAL = (
    ("robots", "Robots and parts", (
        "A robot is a chassis with parts on it. Welding a part on adds its power and its body at once.",
        "Parts lie over each other in the order you welded them. The last one is outermost.",
        "A chassis has a few mounts, and each part takes one. A few big guns take two.",
    ), (
        ("When can a new robot attack?", "On your next turn. It can already stand in the way in the turn between.",
         "why cant my new robot attack", "can i attack at once", "the robot i just built wont attack", "robot i made this turn", "do robots have to wait a turn", "can i attack with it right away", "i just played it can it attack", "does a fresh robot have to wait", "when can my new robot attack", "can it attack the turn i play it", "robot played this turn cannot attack", "how long does a new robot wait"),
        ("Does a gun welded on this turn shoot this turn?", "Yes, if the robot under it is ready.", "can i attack with a gun i just welded on", "does a new part work at once", "do parts have to wait a turn", "new gun attack this turn"),
        ("Can I weld on a robot that is exhausted, or was built this turn?", "Yes. It stays exhausted.", "put a part on a robot that attacked already", "weld on a new robot", "weld on a grey robot", "upgrade a robot after it attacked"),
        ("Can I take a part off again?", "Only with a card that says so. A drone can climb off by itself.", "remove a part", "move a part to another robot", "unweld", "swap a part", "can i swap parts", "can i put a part on another robot", "can i move a gun to another robot"),
        ("How many robots can I have?", "As many as you can pay for.", "limit of robots", "how many robots on the floor", "is my floor full", "max robots", "is there a limit of robots", "my side is full", "no more room on my side", "maximum robots on the table", "no space for another robot", "how many robots fit on the board", "why cant i put down another robot"),
        ("How do I build a robot?", "Drag a chassis from your hand onto the floor. It costs what the dial on the card says. Parts are then welded onto it.",
         "how do i build a robot", "what is a chassis", "whats a chassis", "which card is a robot", "how do i play a robot"),
        ("How do I weld a part on?", "Drag it from your hand onto one of your robots, or out of the yard. It works at once and lies over everything that was there before.",
         "how do i put a gun on it", "what does weld mean", "how do i use a part", "put a weapon on my robot",
         "how do i stick parts on a robot", "put parts on a robot", "attach a part"),
        ("Why can’t I weld it on?", "The robot has no free mount, and a big gun needs two. Or it costs more compute than you have left. Nothing can be welded on a drone.",
         "why cant i weld it", "cant put the gun on my robot", "why cant i weld on the little drone", "no room for a part", "the gun wont go on my robot", "gun does not fit",
         "my robot takes no more parts", "which guns need two places"),
        ("How many parts can a robot carry?", "As many as it has mounts, the small hexagons between its numbers: a white one is free, a red or blue one is taken. A big gun takes two, a Vault Bracer none, and a Lugnut Cradle brings two more.",
         "how many parts can i weld on", "more slots for parts", "what are the hexagons on a robot", "small dots between the red and blue number", "little hexagons between the numbers", "little white and red dots under the robot", "the small dots under a robot", "the coloured dots between the numbers of a robot", "what do the white dots under my robot mean"),
        ("What do the red and the blue number mean?", "Red is power: how hard it hits. Blue is body: how much it takes before it breaks. All its parts are in them.",
         "what is the red number", "what is the blue number", "the two numbers on a robot", "what do the colors mean", "red number", "what does the red number mean", "number turned red", "why is the cost red", "the number on the card is red", "what does the color of the card mean", "why are cards different colors", "why is this card blue", "color of the frame", "what do the different borders mean", "how strong is my robot", "what are the numbers on my robot"),
    ), "test_a_robot_rests_the_turn_it_is_built_and_a_part_works_at_once"),
    ("hits", "A hit", (
        "A hit goes from the outside in. The outermost part takes it first, then the next one, and the chassis last. The body of the outermost part has a yellow rim.",
        "Damage stays. A part with no body left comes off, and its power goes with it. When the chassis has none left, the robot breaks.",
        "What is left of an attack goes on into the workshop, blocked or not.",
    ), (
        ("How much does a robot stop?", "As much as it has body, all its layers together.", "how much damage does a blocker stop", "how much does my robot absorb", "does a weak robot stop a strong one", "block a big robot with a small one"),
        ("Is damage mended by itself?", "No. Only cards mend.", "does damage go away at the end of the turn", "is damage gone next turn", "does my robot heal by itself", "does damage stay on a robot"),
        ("Do both hit at once?", "Yes. A robot that breaks has still hit back with all its power.", "who hits first", "what if both robots have the same power", "do both robots die", "does the blocker hit back", "does my robot get hurt when i attack", "does the defender hit back", "does it hurt me when i attack", "do i take damage when i attack a robot", "does the one i attack fight back", "why did my robot get hurt when it attacked", "do both robots take damage", "who takes damage in a fight", "can two robots kill each other", "both robots died", "do they both die", "is it a trade when both die", "they killed each other", "does my robot get hurt when it blocks"),
        ("What happens to the parts of a robot that breaks from inside?", "They fall into the yard too, and so does a drone that rode on it.",
         "what happens to the drone when the robot under it breaks", "my robot broke where are its parts"),
        ("What goes on when a card, not an attack, hits a robot?", "Nothing, unless the card says so. Big Swing does.", "does a shot at a robot hurt the workshop", "does damage from a card go through", "rest of the damage of a program"),
        ("Why did my part fall off?", "A hit takes the outermost part first. When that has no body left it comes off, and lies in the yard.",
         "why did my gun fall off", "my gun fell off", "my part is gone", "lost a part",
         "the armor i put on fell off after one fight", "my armour came off", "what is the outermost part", "what does outermost mean"),
        ("Why did my robot break?", "Its chassis had no body left. A hit first goes through its parts, and what is left of it goes on to the chassis.",
         "why did my robot break", "why did my robot die", "my robot is gone", "why did my robot fall apart", "my robot fell apart", "where did my robot go", "what killed my robot", "my robot disappeared", "why was my robot destroyed", "what happened to my robot", "what if my robot has no body left", "why is my robot gone", "why did my <chassis> break"),
        ("I blocked and still lost workshop. Why?", "What your blocker could not stop goes on into your workshop. It stops as much as it has body.",
         "i blocked but still lost life", "blocked but still lost health", "damage went through my robot", "why did my workshop lose so much"),
        ("How do I repair a robot?", "With cards that repair, such as Coolant Cradle or Repair Subroutine. By itself nothing heals. A part out of the yard is as good as new.",
         "does damage heal", "why didnt my robot heal", "how to fix a damaged robot", "heal a robot", "repair", "do robots heal after a fight", "does damage go away", "how do i repair my robot", "does damage stay", "do robots heal at the end of the turn", "is damage permanent", "does a hurt robot get better", "why is my robot still damaged", "does a wounded robot stay wounded", "do they recover next turn", "do my robots heal", "how do i fix my robot", "is damage gone next turn"),
        ("Why did a small robot come out of theirs?", "That is the rule of Mirth: a small one climbs out of each of its robots that breaks, unless it was a small one itself.",
         "i broke their robot and a small one came out", "a new robot came out of the broken one", "why do the small ones keep coming back"),
        ("What does a cracked blue sign mean?", "That part will come off, or that robot break, if you do what you are about to do, or if the fight goes on as it stands.",
         "the blue thing on my robot is cracked", "the broken nut", "the blue sign is broken in two", "blue number split in two", "how do i know if my robot survives", "how do i see who wins the fight", "will my robot survive"),
    ), "test_a_hit_goes_from_the_outside_in_and_the_rest_goes_on_into_the_workshop"),
    ("yard", "The yard", (
        "What comes off a robot falls into the yard between the two workshops, as good as new.",
        "On your turn you may weld any part from the yard for {YARD} compute, whoever it belonged to.",
    ), (
        ("How many parts can I take from the yard in one turn?", "As many as you can pay for.", "how many parts can i take from the yard", "several parts out of the yard in one turn", "yard limit per turn"),
        ("Who gets to a part in the yard first?", "What falls in your attack lies there for the rest of your turn. What falls in theirs, for theirs.", "who may take a part from the yard first", "can they take it before me", "who gets the part that fell off"),
        ("Does a chassis fall into the yard?", "No. It is gone.", "is my chassis gone for good", "can i get a broken robot back", "does the robot itself go to the yard"),
        ("What becomes of a drone that breaks?", "It is a part again, and lies in the yard.", "where does a broken drone go", "is a dead drone gone", "my drone broke"),
        ("Where did my part go?", "Into the yard, the strip in the middle. On your turn you can weld it on again for {YARD} compute, and so can they on theirs. A Cipher Rotor takes it to their hand instead, and a Containment Lattice is gone.",
         "where did my part go", "how do i get my parts back", "can i use the parts lying on the floor", "get my gun back", "my part went to the yard can i get it back this turn"),
        ("Why do they have my part?", "It came off and lay in the yard. Either side may weld on what lies there, whoever it belonged to.",
         "they welded my part on their robot", "they took my gun", "they stole my part", "why did they get my cannon", "they are using my gun", "they stole my cannon"),
        ("Why did my part come back to my hand?", "Its robot gives back what comes off it: Carbon-Steel Drudge does that with each part. You can weld it on again.",
         "my gun broke off and is in my hand again", "part back in my hand", "my cannon broke off and is back in my hand", "my gun is back in my hand"),
        ("Can I take what lies in the middle?", "Yes. On your turn any part there costs {YARD} compute, whoever it belonged to, if a robot of yours has a free mount. In their turn they can do the same.",
         "stuff lying in the middle can i take it", "can i take their gun", "how do i pick up a part", "what is that pile in the middle", "how much does a part from the yard cost", "what is the yard for", "what is the yard"),
    ), "test_what_comes_off_lies_in_the_yard_whole_and_either_side_may_weld_it"),
    ("attack", "Attacking and blocking", (
        "Once a turn you send as many ready robots as you like. Each of them is exhausted by it.",
        "The other side may put one ready robot in the way of each. Then every pair hits at the same moment.",
        "An exhausted robot cannot block. Your robots are ready again when your turn begins.",
    ), (
        ("Can one robot stop two?", "No. One each.", "block two attackers with one robot", "can one robot block several", "one blocker for two robots"),
        ("Can two robots stop one?", "No.", "block one robot with two", "can two of my robots block one", "block with more than one robot", "gang up on one attacker", "double block"),
        ("Can I go on building after the attack?", "Yes, as long as the compute lasts.", "build after attacking", "play cards after the attack", "is my turn over after the attack", "play more cards after the attack", "can i still do something after attacking", "after the attack can i go on", "does attacking end my turn", "is my turn over when i attack"),
        ("Does a robot that breaks in the fight still count?", "No, it is gone first. A Containment Sergeant that breaks takes nothing off for the parts that come off in the same fight.",
         "my sergeant broke and they lost nothing", "parts came off and their workshop lost nothing", "does it still work when it breaks in the same fight", "do they break at the same moment"),
        ("Does a part that is taken into a hand come off?", "No. A part comes off when a hit has used up all its body. Garbage Collector takes one into a hand, and a Containment Sergeant takes nothing off their workshop for that.",
         "garbage collector took my part and the sergeant did nothing", "they took my part and their workshop lost nothing", "does taking a part count as coming off", "what does comes off mean", "where did my part go after garbage collector"),
        ("Is a robot that blocked exhausted?", "No. It attacks on your turn as usual.", "can a robot that blocked attack", "does blocking tire a robot", "block and then attack next turn", "my robot blocked can it attack now"),
        ("Can I choose which robot I attack?", "No. You send, they choose who stands in the way.", "can i attack a robot directly", "attack their robot", "hit a certain robot", "pick who blocks"),
        ("How do I attack?", "Drag your robots over to their side, all that shall attack. Then press Attack. What nobody stops hits their workshop.",
         "how do i attack", "how to attack with all my robots at once", "do i attack their robots or their workshop", "send my robots", "cant end my turn"),
        ("Why can’t my robot attack?", "It was built this turn, or it is exhausted and its number is grey. Or you have attacked already: there is one attack a turn, with all of them "
         "together.",
         "why cant my robot attack", "why only one attack", "attack twice", "why cant i attack", "my robot does nothing", "it wont let me attack", "my robot wont attack", "the robot is grey", "attack button does nothing", "nobody of mine can attack", "my robot just stands there", "robot cannot attack this turn", "my <chassis> wont attack"),
        ("How do I block?", "When they attack, drag one of your ready robots onto the attacker. It stops as much as it has body, and hits back.",
         "how do i block", "how do i defend", "put a robot in the way", "stop their attack", "protect my workshop", "how do i protect my workshop", "how do i stop their attack"),
        ("Why can’t my robot block?", "It attacked in your turn, and is exhausted until your next one: keep one at home. Or the attacker lets only a robot with no parts in its way.",
         "why cant i block", "robot is grey and wont block", "cant block the pink robot", "my robot does not block",
         "i attacked and then nobody stopped them", "they walked past my robots",
         "their robots hit my base and mine didnt stop them", "my robot did not protect my base", "my <chassis> wont block", "why cant <chassis> block"),
        ("Why is my robot grey?", "It is exhausted: it attacked, and can neither attack nor block. When your next turn begins it is ready again.",
         "why is my robot grey", "the grey robot", "what does the grey number mean",
         "robot is grey and does nothing", "robots red number went grey", "my robot cant attack its grey", "my robot is dark", "when is my robot ready again"),
        ("Why did I lose workshop without an attack?", "A card did it: Bulwark’s ready robots may fire as its turn ends, and so does a Riot Mortar. Late in the match overtime takes it. The clock at the "
         "top of the table shows which.",
         "they didnt attack but i lost life", "losing life and nobody attacked", "how do i kill the thing that hits me every turn from the back", "something hits me every turn", "i lose workshop every turn", "why did my workshop lose 2", "i lost workshop and nobody attacked"),
        ("Why did the same robot attack twice?", "A card made it ready again, and gave them another attack. Swarm Surge does that for all robots of a side, Reactor Shell for the one that wears it.",
         "they attacked me two times in one turn", "how can they attack again", "second attack in the same turn", "why did they get two turns of damage", "they attacked twice", "how can they attack two times"),
        ("Which of my robots can block?", "Those with a shield on them while they attack. Drag one onto the attacker, or touch it and then the attacker.",
         "what is the shield on my robot", "a shield came up on my robot when they attacked", "who can stand in the way", "shield with a question mark", "it asks me who blocks"),
    ), "test_a_robot_blocks_one_attacker_and_only_when_it_is_ready"),
    ("turn", "The start, and a turn", (
        "Each side holds {HAND} cards. Before the first turn you may put any of them back under your deck, once, and draw as many.",
        "On your turn you draw until you hold {HAND}, and at least one card. You get your compute: {FIRST} on your first turn, one more each turn, up to {CAP}. "
        "Whoever goes second gets one more on each of the first two turns.",
        "Everything costs compute. What you do not spend is gone.",
        "A deck is {DECK} cards, up to {COPIES} of each.",
    ), (
        ("What if my deck is empty?", "You stop drawing. It costs nothing else.",
         "what happens when a deck runs out", "why didnt i get a new card this turn", "no new card this turn", "i did not draw", "no cards left", "i have no more cards to draw", "deck ran out", "no cards left to draw do i lose", "my deck is empty", "what if i run out of cards to draw", "do i lose if my library is empty", "deck is at 0"),
        ("In what order do I build, weld and attack?", "In any order.",
         "can i build after the attack", "should i build or attack first", "weld before or after the attack", "order of a turn"),
        ("What is the large dial?", "The compute you have for this turn. It is full again when your next turn begins, with one more each time, up to {CAP}. What you do not spend is gone.",
         "whats the big clock with a number", "the big clock at the edge", "what does next turn on the clock mean", "what is compute", "what do i pay with", "can i save compute for the next turn"),
        ("Why can’t I play this card?", "It costs more compute than the large dial has left, and its price is red. Or it is a part, and no robot has a mount for it. Or it finds nothing to"
         " do. The small clock is white on every card you can pay for.",
         "why cant i play this card", "costs 4 you have 2", "cant play my card", "what can i pay for",
         "it costs 0 and i cant play it", "card is grey", "it wont let me play this", "my card is not lit up", "nothing happens when i click the card", "cant use this card", "the card is dark", "clicking the card does nothing", "why is my card greyed out", "card cannot be played"),
        ("What does the second player get for it?", "One more compute in each of the first two turns.",
         "does the second player get anything", "is going second bad", "bonus for going second"),
    ), "test_a_turn_as_the_wiki_tells_it"),
    ("drones", "Drones", (
        "A drone is a part that can also be built alone, for {ALONE} more. Alone it is a small robot, and may attack at once.",
        "Once a turn it may climb onto a robot of yours that has a free mount, or off one.",
    ), (
        ("Can it climb off in the turn it was put on?", "No.", "drone off again in the same turn", "take the drone off at once"),
        ("Does climbing exhaust it?", "No. But only a drone that is ready can climb on.", "is the drone tired after climbing on", "does it cost something to put a drone on a robot"),
        ("Can it climb off a robot that has attacked?", "Yes, and then it stands guard alone.", "take a drone off after the attack", "attack with the drone and then block with it"),
        ("Can parts be welded on a drone?", "No.",
         "weld on a drone", "gun on a drone", "can a drone carry parts"),
        ("What is a drone?", "A part that can also stand alone as a small robot, for {ALONE} more. It may attack at once, and can climb onto another robot of yours.",
         "what is a drone", "the little robot", "how do i use a drone"),
    ), "test_a_drone_climbs_down_and_stands_guard_after_its_robot_attacked"),
    ("programs", "Programs and machines", (
        "A program does what it says and is gone. A machine stands in your workshop and works on every turn.",
    ), (
        ("Can a machine be attacked?", "No, and no card takes one away. Only the Workshop Sprinkler is gone by itself, when its water is used up.", "how do i get rid of a machine", "destroy their machine", "break a machine", "their machine keeps hurting me", "can i attack a machine"),
        ("Do a program’s hits go from the outside in?", "Yes, like every hit.", "does a program hit the outer part first", "which part does a program hit", "where does a shot hit a robot"),
        ("What is a program?", "A card that does what it says and is gone. It lies on no robot.",
         "what is a program", "how do i use a program"),
        ("What is a machine?", "A card that stands in your workshop and works on every turn. Nobody can attack it.",
         "what is a machine", "what do machines do", "card that stands behind the robots", "big thing in the workshop"),
    ), "test_a_program_and_a_machine_as_the_wiki_tells_it"),
    # "[cuts] " is a sign of the table, drawn by the page (`drawn` in games/clankers/does.tsx); its name is none of the words explained below.
    ("signs", "The signs", (
        "Point at a sign, or rest a finger on it, to read it in words.",
        "On a robot: [blade {N3}] its power, grey [tired {N3}] while it is exhausted, and [nut {N8}] its body, all its layers together. "
        "Between them its mounts: [slot free] free, [slot weapon] with a weapon or a gadget, [slot armour] with armour, [slot lost] about to lose its part. "
        "[locked] It cannot attack or block in its owner’s next turn, or a part of the other side holds it.",
        "What is still to come stands in a ring of chalk beside the number: [ring {N8} {N5}] Where the ring is broken, it may still come otherwise. Over a workshop a sign says when: [open] if nobody blocks, "
        "[end] at the end of this turn. What waits for their next turn is grey: [back] if all of them attack then and your ready robots block. [most {N5}] So much is left or less, for they can still build and run programs before that. [unsure] Nobody can tell, for a robot they build may attack at once.",
        "[dial {N3}] What a card costs, and on the large dial what compute you have left. [papers {N5}] Cards in a hand, [crate {N20}] and in a deck. "
        "[hours {N3}] Turns until overtime.",
        "A dark plate says what a part, a chassis or a program does. It is grey when that was used this turn, or does not hold now. With a rotor on it, [rotor] it is a drone’s.",
        "A small disc at its corner says when: [at part] when a part is welded on, [at off] when one comes off, [at program] when a program is run, [at attacks] when its robot attacks, "
        "[at hit] when it trades hits, [at shop] when it gets through to the workshop, [at breaks] when a robot breaks, [at builds] when you build a robot, [at others] if you have another robot, "
        "[at heap] if parts lie in the yard, [at start] as your turn begins, [at end] as it ends, [at {N3}] and only for so much compute. With no disc it holds at any time.",
        "Power: [grows +{N2}] more for good, [surge +{N2}] more for now, [crowd +{N1}] more for each other robot of yours, [weighs] more the more body it has left, "
        "[others +{N1}] more for your other robots, [blocks +{N3}] more while it blocks.",
        "Attacking: [dash] in the turn it is built, [shoots] from home, and nothing hits back, [needle] past every part at the chassis, [slips] only a robot with no parts can block it, "
        "[rooted] never. [wakes] A robot is ready again, [lock] or can neither attack nor block, [unlock] or can again, since another part lies over the one that held it. [guards] It blocks even when it is exhausted.",
        "Hits: [hit -{N2}] each is so much smaller, [hit {N0}] one does nothing, [hit {N5}] a robot is hit for so much. [stops] What is left of a hit goes no further, [stops {N5}] or no more than so much gets through, "
        "[sealed] their programs do nothing to it, [repairs] it is repaired. [water {N3}] A Workshop Sprinkler lasts so many attacks more, and then it is gone.",
        "Parts: [cuts] the outermost one of the other robot comes off, [sheds] so does its own, [takes] what it knocks off is yours, [returns] something goes back to the hand, "
        "[moves] they go to another robot, [heap {N0}] from the yard they cost nothing. [mount +{N2}] So many more mounts, [mount {N0}] or it takes none.",
        "And: [shop -{N2}] their workshop loses so much, [shop x{N2}] what gets through to it is doubled, [gauge +{N2}] you get so much more compute, [price -{N2}] something costs less, "
        "[price +{N1}] or more, [card {N1}] you draw a card, [again] a program runs again, [again x{N2}] or twice, [builds +{N2}] so many robots more.",
    ), (
        ("Why has a chassis no sign once it stands there?", "What it does it did as it was built. In your hand it has its sign.",
         "the sign of my chassis is gone", "sign on the robot disappeared", "robot had a sign in my hand and now not"),
        ("What are the photographs on the wall?", "The programs that side has run. When one of them can be run again, it says what that costs, and what it does now.", "pictures on the wall", "photos behind the workshop", "what hangs on the wall"),
        ("What is the sign on the chains?", "It says what you are asked, or shows the card that is being played. When there is neither, it is drawn up.",
         "the smiley in the middle", "the face hanging from the ceiling", "sign with two eyes", "metal plate on two chains"),
    ), "test_the_signs_as_the_wiki_tells_it"),
    ("end", "Winning, and overtime", (
        "Each workshop starts at {WORKSHOP}. When yours is at nothing, you have lost.",
        "From turn {OVERTIME} on, whoever starts a turn loses {LOSS} workshop, then {LOSS_NEXT}, then {LOSS_THEN}, and so on.",
    ), (
        ("How are turns counted?", "Each side’s own. The number above the table is yours, and stays while they take theirs.", "whose turns are counted", "when is turn 13", "which turn is it", "does the turn number count both players"),
        ("Can a workshop be repaired?", "No.", "how do i repair my workshop", "heal my workshop", "get workshop back", "can i gain life", "get health back", "how do i heal", "can i heal", "i am low on workshop what can i do", "restore workshop", "get my workshop up again", "is there any healing", "how to recover workshop"),
        ("What is overtime?", "From turn {OVERTIME} on, whoever starts a turn loses workshop, and each time more. So every match comes to an end.",
         "what is overtime", "losing life at the start of every turn late in the game", "why do i lose life at the start of my turn", "my workshop loses points every turn"),
        ("What is my life?", "Your workshop: the blue number under the large machine at your side. It starts at {WORKSHOP}, and at nothing you have lost.",
         "what is the workshop", "how much life do i have", "where is my life", "the big blue number", "how much workshop do i have", "where do i see my workshop", "where is my workshop", "how much workshop do i start with", "what is my workshop total", "how much workshop do they have", "where do i see my life", "what is the number under the big machine"),
        ("How do I win?", "Bring their workshop from {WORKSHOP} to nothing. Send your robots to attack: what nobody stops comes off it.", "goal of clankers", "when have i won", "what do i have to destroy", "whats the goal", "how does the match end", "what do i have to do to win"),
    ), "test_the_clock_ends_a_match_nobody_wins"),
)
_PROOF = {id: _RULES + proof for id, _, _, _, proof in MANUAL}

# Term, sentence, the section whose test plays it. The board explains them when one points at a card that uses them.
WORDS = (
    ("chassis", "The robot itself, under all its parts. It is hit last. When it has no body left, the robot breaks.", "hits"),
    ("outermost", "The part that was welded on last. It is hit first.", "hits"),
    ("power", "How hard it hits.", "hits"),
    ("body", "How much it takes before it comes off or breaks. Damage stays.", "hits"),
    ("comes off", "A hit has used up all its body, and it falls into the yard. A part that is taken into a hand, or goes to another robot, does not come off.", "yard"),
    ("come off", "A hit has used up all their body, and they fall into the yard. A part that is taken into a hand, or goes to another robot, does not come off.", "yard"),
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
    "compute": "It pays for everything, and what you do not spend is gone. Each turn brings one more, up to {CAP}. Whoever goes second has one extra in each of the first two turns.",
    "deck": "As your turn begins you draw until you hold {HAND}, and at least one card. When the deck is empty you draw no more.",
}


# What the board explains beside a card: the words nobody can guess.
SAID = ("outermost", "mounts", "comes off", "come off", "yard", "exhaust", "exhausted", "Drone")


# Beside a part in the yard. A lance that had grown "for good" lay there small again, and nobody knew who may take it (players, 2026-12-27).
LIES = "As good as new: what it had gained is gone. Whoever’s turn it is may weld it on for {price} compute."

LIES_DRONE = "From here it can only be welded on, not built alone."


# Who plays the two introduction pictures.
SHOWN = ("Ironclad Foreman", "Modular Railgun", "Tungsten Carapace", "Sparkbot", "Tickle-Saw")


def said() -> dict[str, dict]:
    """What the page needs in words and numbers before a match is there: the hover words, and the numbers of the introduction."""
    numbers = constants()
    return {
        "terms": {term: render.render(f"glossary {term}", says, numbers) for term, says, _ in WORDS if term in SAID},
        "ahead": AHEAD,
        "lies": LIES,
        "lies_drone": LIES_DRONE,
        **{key: {"you": render.render(key, says, numbers), "foe": render.render(key, says.replace("your", "their").replace("You", "They").replace("you", "they"), numbers)}
           for key, says in SIDES.items()},
        "overtime": render.render("overtime", "From then on whoever starts a turn loses {LOSS} workshop, and more each time.", numbers),
        "hand": render.render("hand", "As their turn begins they draw until they hold {HAND}, and at least one card.", numbers),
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
        glossary=[render.glossary_entry(numbers, term[0].upper() + term[1:], says, _PROOF[where]) for term, says, where in WORDS if term not in ("exhaust", "come off")],
        cards=cards,
        decks=[render.deck(d.name, {_key(n): d.cards.count(n) for n in dict.fromkeys(d.cards)}, line=d.line, art=picture(d.core)) for d in decks.values()],
    )


if __name__ == "__main__":
    json.dump(said(), sys.stdout, ensure_ascii=False, indent=1)
