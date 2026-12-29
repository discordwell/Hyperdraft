"""What people ask about the cards of Clankers while they play. `tests/table/test_clankers_cards.py` plays the cards.

The first half is made for every card of the decks out of its data; `RULES` and `ADVICE` are written."""
from __future__ import annotations

import re
from collections.abc import Iterator

from src.cards.clankers.CLAN.data.mirth import DRONE
from src.engine import clankers_core as C
from src.engine.clankers_core import ARMOUR, CHASSIS, CORE, MACHINE, PARTS, PROGRAM, WEAPON, Card
from src.wiki.about import Row, listed, of

DECKS = C.decks()
SERVED = [C.card(n) for n in dict.fromkeys(n for d in DECKS.values() for n in (d.core, *d.cards))] + [C.card("Tinkerling")]
NEEDS = {
    "Forge Stoke": "A part must lie in the yard.", "Hammer-On": "A robot of yours must have a part on it.", "Big Swing": "The robot need not be ready, and may even be new.", "Repair Subroutine": "One of your robots must be damaged.",
    "Containment Recall": "Take any robot, yours or theirs.", "Garbage Collector": "Take any robot with a part on it, yours or theirs.", "Scrap Salvo": "Take any robot, yours or theirs.", "Joybomb": "You need a robot to break.", "Diagnostic Sweep": "They must have a robot.",
    "Reroute Power": "The robot may be exhausted, or new this turn.",
}
"""What a program cannot do without, or may also be run on, where its words do not say it."""
MOMENT = {
    "Swarm Surge": "Run it after your attack, for it gives you a second one.", "Reroute Power": "Run it before your attack, so that the robot comes along. After it the robot can only block: there is one attack a turn.",
    "Hammer-On": "Run it before your attack: the power holds for this turn only.", "Joybomb": "Run it before your attack: the power holds for this turn only.",
}
"""The programs that do less on one side of the attack. The others may come before it or after it."""
OUTSIDE = ("Sacrificial Plating", "Reactive Shielding", "Bunker Cradle", "Soft-Cycle Ridge")
"""The parts that do something when they come off."""


AT_ONCE = ("Apex Hulk", "Heavy Assembly", "Quickforge Drudge")
"""The robots that may attack in the turn they are built."""


def _use(card: Card) -> Row:
    """What it does, and the rule of its kind that its words do not say."""
    name, text = card.name, C.says(card).replace("Once a turn: exhaust it: ", "Once a turn you may exhaust it: ")
    also = [f"what does {name} do", f"how does {name} work", f"how do i use {name}", f"what is {name} for"]
    advised = name in WHEN
    also += [] if advised else [f"when should i play {name}", f"should i keep {name}", f"is {name} good"]
    if card.kind == CORE:
        return (name, f"What does {name} do?", f"{text} It leads its side for the whole match, and nothing can remove it.", *also)
    if card.kind == CHASSIS:
        text = text.replace("It cannot attack.", "It cannot attack, but it can block.")
        rests = "" if name in AT_ONCE or card.rooted else "It can attack from your next turn on, and block at once."
        return (name, f"What does {name} do, and how many parts can it carry?", " ".join(filter(None, (text, rests, f"It has room for {'one part' if card.mounts == 1 else f'{card.mounts} parts'}."))), *also, f"when can {name} attack", f"why cant {name} attack", f"how many mounts has {name}", f"can i put a gun on {name}", f"how many guns on {name}")
    if card.kind in PARTS:
        room = "It fits on a robot that is full." if not card.size else "It needs two free mounts." if card.size > 1 else ""
        where = "It goes on any robot of yours with room for it and works at once, even in this turn's attack."
        words = text.replace(room, "").strip() if room else text
        if card.on.get("shuts"):
            words, where = "Weld it on a robot of theirs that has a free mount. While it is outermost, that robot cannot attack or block.", ""
        elif card.drone:
            words, where = words.removesuffix(DRONE).strip(), "It is a drone. On a robot it is a part like any other. Built alone it costs 1 more, may attack at once, and can climb onto a robot later."
        elif "waits" in card.on:
            where = f"It goes on any robot of yours with room for it, and its {card.power} power counts at once."
        elif name == "Vault Bracer":
            words, room, where = "It takes no mount, so it fits on a robot that is full.", "", "It works at once."
        return (name, f"What does {name} do, and where does it go?", " ".join(filter(None, (words, room, where))), *also, f"why cant i weld {name}", f"{name} wont go on", f"how many mounts does {name} take", f"where do i put {name}")
    if card.kind == PROGRAM:
        return (name, f"What does {name} do?" if advised else f"What does {name} do, and when can I run it?", " ".join(filter(None, (text, NEEDS.get(name), MOMENT.get(name, "Run it before your attack or after it.")))), *also, f"why cant i run {name}", f"can i run {name} after my attack")
    stays = "No card takes it away before that." if "water" in card.on else "It stays for the rest of the match, and no card takes it away."
    return (name, f"What does {name} do, and how long does it stay?", f"{text} {stays}", *also, f"how do i get rid of {name}", f"how long does {name} stay", f"can i destroy {name}")


def _layer(card: Card) -> Row | None:
    """Where among the parts it belongs, and whether it works there."""
    name = card.name
    also = (f"should i weld {name} on first or last", f"does {name} work under other parts", f"should {name} be outermost", f"{name} inside or outside", f"what do i weld over {name}")
    if card.on.get("shuts"):
        return None
    if name in OUTSIDE:
        return (name, f"Should {name} go on first or last?", "Last, so that it is outermost and comes off first. What it does happens only then.", *also)
    if card.kind == WEAPON:
        said = "First, with armour over it. Outermost it comes off with the next hit, and they can weld it on for 1. It works just as well under other parts."
        if name == "Forge-Cannon":
            said = "First, and something cheap over it, best [Sacrificial Plating]: each attack shakes off the outermost other part, never the cannon itself."
        elif card.drone:
            said = "First if it shall stay, with armour over it. It can climb down out of any layer. Outermost it takes the first hit for the others."
        return (name, f"Should {name} go on first or last?", said, *also)
    return (name, f"Should {name} go on first or last?", f"Last, over the guns: it is hit first and takes {card.body}." + (" What it does works in any layer, as long as it is on the robot." if card.text else ""), *also)


def every(words: str) -> list[str]:
    """A way of asking, once with each part's name in it."""
    return [words.format(c.name) for c in SERVED if c.kind in PARTS]


def on(name: str, those: tuple[str, ...]) -> list[str]:
    """One card's ways to be asked about together with each of these."""
    return [w for other in those for w in (f"{name} and {other}", f"{name} against {other}")]


TWO = ("Forge-Cannon", "Apex Coilgun")  # take two mounts
HIT_ALL = ("Subroutine Cascade", "Repair Subroutine", "Workshop Sprinkler")
AIMED = ("Scrap Salvo", "Diagnostic Sweep", "Garbage Collector", "Subroutine Cascade", "Containment Recall", "Repair Subroutine", "Burnout Protocol", "Big Swing")
"""The programs that do something to a robot of the other side."""
SUM = ("Containment Sergeant", "Containment Lining", "Riot Mortar", "Apex Coilgun", "Hum-Swarm Alpha", "Containment Scribe", "Joyful Walker", "Workshop Sprinkler", "Mass-Production Line", "Compounding Buttress", "Ironclad Foreman", "Subroutine Core", "Lugnut Cradle")
ONCE = ("Vault Chassis", "Containment Baffle", "Foundryman", "Recursive Sentinel", "Logic Buffer", "Salvager-7")
"""The cards of which two do more than one, and those of which the second adds nothing."""

RULES: tuple[Row, ...] = (
    ("#robots", "Which parts need two mounts?", f"{listed(TWO)}. All others take one, and [Vault Bracer] none.", "which guns take two slots", "guns for two places", "big guns"),
    ("#robots", "Can I weld something on their robot?", "Only [Containment Lattice], which holds it. All other parts go on your own robots.", "can i weld on their robot", "put a part on their robot"),
    ("#robots", "Can a drone block?", "Yes, when it stands alone and is ready. While it rides on a robot, that robot blocks.", "does a drone block", "can drones defend", "can i block with a drone"),
    ("#robots", "Why does this card cost less now?", "Something makes it cheaper. A program: with Ethos each one you ran this turn. A part: with Forge the third and later ones on a robot, and [Ironclad Foreman]. [Salvager-7] makes the yard free. [Tungsten Walker] gets cheaper with the yard and [Endurance Frame] with the programs of the match. [Vault Chassis] of theirs makes programs dearer.", "why is this card cheaper now", "why did the price change", "the price went down", "why does it cost more now", "why is the number on my card green", "why is this card cheaper", "why does it cost 0"),
    ("#hits", "Which cards hit all robots?", f"{listed(HIT_ALL)}. The first two hit every robot of theirs once, the sprinkler whoever attacks you. [Burnout Protocol] takes the parts off everybody.", "cards that hit everybody", "hit all robots at once"),
    ("#attack", "Can I take an attack back?", "Until you press Attack, yes: drag the robot back to your side. After that the other side chooses its blocks, and it is done.", "can i cancel an attack", "undo an attack", "i sent the wrong robot"),
    ("#end", "What if both workshops fall at once?", "Then nobody wins: it is a draw.", "both at zero", "can it be a draw", "what happens if both workshops hit zero", "what if we both lose at the same time", "can we tie", "is there a tie", "what if both of us are at zero", "both dead at the same time who wins", "nobody won what happened", "what if we both hit 0", "both workshops at nothing"),
    # ---- robots and parts
    ("#robots", "Does a part work when others lie over it?", "Yes, in every layer, power and all. Only [Containment Lattice] works just while it is outermost.", "does a gun work under armour", "do parts work inside", "is a covered gun still shooting", "does the part have to be outside"),
    ("#robots", "What happens to the parts when Lugnut Cradle comes off?", "They stay on. The robot is only overfull then, and takes no new part until there is room again.", "lugnut cradle comes off", "lose mounts", "more parts than mounts"),
    ("#robots", "Do two of the same card add up?", f"Most do: {of(SUM[:6], last='and')}. The second one adds nothing with {of(ONCE, last='and')}.", "two of the same card", "does a second one help", *(w for n in (*SUM, *ONCE) for w in (f"two {n}", f"second {n}"))),
    ("#robots", "Does a robot keep what it gained when its parts come off?", "What the chassis gained stays: [Smelter Frame] stays grown. What a part gained is gone with it: [Anvil Drone] and [Heuristic Lance] begin again when they are welded back on.", "smelter frame loses its parts", "anvil drone falls off", "heuristic lance falls off", "is +1 for good really for good"),
    ("#turn", "Why did I draw only one card?", "You draw until you hold six, as your turn begins. Whoever still holds six or more draws one. So play cards: then more new ones come next turn.", "only one new card", "i drew one card and they drew three", "why do i get so few new cards", "why did i draw so few cards"),
    ("#turn", "Why did they have more compute than I?", "Whoever goes second gets 1 more in each of their first two turns. After that both have the same. [Sacrificial Plating], [Scout Drone] and [Foundryman] bring more now and then.", "why did they have more to spend than me on the second turn", "they have more compute than me", "why do they have more mana", "is going second better"),
    ("#attack", "Can I attack and still block with the same robot?", "No. A robot that attacked is exhausted until your next turn. [Bastion Frame] blocks all the same, and a card like [Sparkbot], [Reactor Shell] or [Reroute Power] makes one ready again.", "can i attack and still block with the same robot", "block after attacking", "do i lose my blocker when i attack",
     "who protects me after i attacked", "can a robot attack every turn", "attack every turn with the same robot"),
    ("#attack", "My robots are ready again. Why can I not attack?", "There is one attack a turn. Ready again, they can only block, or shoot from home. Only [Swarm Surge] and [Reactor Shell] give a second attack.", "all my guys are awake again but i cant attack again", "ready but cannot attack", "can i attack twice", "sparkbot and a second attack", "buzzsaw arm attack again",
     "affection module attack again", "reroute power after the attack"),
    ("#attack", "Can I hit a robot at home instead of the workshop?", "Not with an attack: they choose who stands in the way. [Mortar Lieutenant] shoots at any robot from home, and [Scrap Salvo], [Big Swing] and [Subroutine Cascade] hit robots too.", "can i attack their robot instead of the workshop", "attack a robot directly", "can i attack their robot instead of the big thing at the back",
     "how do i break a robot that stays home", "hit a robot that does not block", "attack their robot directly", "choose which robot i hit"),
    ("#attack", "What goes through armour?", "[Logic Lance] hits the chassis past every part. [Garbage Collector], [Tickle-Saw] and [BUZZSAW MK-III] take the outermost part off first, and [Containment Recall] and [Burnout Protocol] take all of them off.", "how do i get past armour", "ignore armour", "how do i take their parts off", "how do i strip a robot", "get a part off their robot"),
    # ---- Forge
    ("FORGE-Δ", "Which parts are cheaper with FORGE-Δ?", "Every part that goes on a robot with two parts or more, 1 less each. Out of the yard that makes them free. It counts the parts that are on the robot now, whoever they belonged to.", "third part cheaper", "why is this part cheaper", "forge price of parts", "parts from the yard for free"),
    ("Carbon-Steel Drudge", "Do I keep the parts when Carbon-Steel Drudge breaks?", "Yes. All of them go back to your hand, also when it breaks, and when [Garbage Collector], [Cipher Rotor], [Containment Recall] or [Burnout Protocol] takes them off. Only [Containment Lattice] is simply gone.", "carbon-steel drudge breaks", *on("Carbon-Steel Drudge", ("Garbage Collector", "Cipher Rotor", "Burnout Protocol", "Containment Recall", "Foundryman", "Scrap Salvo"))),
    ("Foundryman", "Who gets the part, Cipher Rotor or Foundryman?", "[Cipher Rotor], if it is still on its robot after the fight: what that robot knocks off goes to the hand before Foundryman can melt it. [Carbon-Steel Drudge] comes before both and takes its parts back.", "magnet against foundryman who gets the part", "who gets the part, the magnet or foundryman", "cipher rotor and foundryman", "foundryman and cipher rotor", "the magnet and foundryman"),
    ("Foundryman", "When does Foundryman melt a part?", "When it comes off a robot of yours in their turn: 1 more compute for you next turn for each, and nothing in the yard for them. In your own turn your parts fall into the yard as usual.", "foundryman in my turn", "foundryman compute", "where did my part go with foundryman"),
    ("Salvager-7", "Are parts from the yard free for all my robots with Salvager-7?", "Yes, for every robot of yours, as long as it stands. It need not be ready, so it does its work at home.", "salvager-7 other robots", "salvager-7 yard free", "is the yard free"),
    ("Smelter Frame", "Does Smelter Frame grow from a part out of the yard?", "Yes, from every part that is welded on it, out of the hand or the yard, and from a [Modular Railgun] that moves there from another robot.", *on("Smelter Frame", ("Modular Railgun", "Lugnut Cradle", "Vault Bracer")), "smelter frame and the yard", "how does smelter frame grow"),
    ("Heavy Assembly", "What can Heavy Assembly take over?", "All the parts of one robot of yours, if they fit on its 5 mounts. Then it may attack in the same turn. The old robot stays behind without parts. If you have attacked already this turn, there is no second attack.", "heavy assembly take over", "heavy assembly after the attack", "heavy assembly attack at once"),
    ("Tungsten Walker", "Do their parts count for Tungsten Walker?", "Yes, everything that lies in the yard, whoever lost it: each makes it 1 cheaper. Build it before you weld parts from there.", "tungsten walker price", "how does tungsten walker get cheaper", "tungsten walker and the yard"),
    ("Buzzsaw Arm", "What is ready again good for with Buzzsaw Arm?", "The robot can block in their next turn although it attacked. It cannot attack a second time. It works when it blocks as well. But the saw must still be on the robot after the fight and it breaks at 1 damage, so weld something over it.", "buzzsaw arm second attack", "buzzsaw arm when it blocks", "buzzsaw arm ready again"),
    ("BUZZSAW MK-III", "When does BUZZSAW MK-III cut a part off?", "When its robot fights another one, attacking or blocking, before they hit. If nobody blocks, it cuts nothing. So does [Tickle-Saw]. The part falls into the yard.", "buzzsaw mk-iii when nobody blocks", "tickle-saw when nobody blocks", "tickle-saw when it blocks", "how does the saw cut", *on("BUZZSAW MK-III", ("Bunker Cradle", "Containment Lattice", "Sacrificial Plating"))),
    ("Modular Railgun", "When can I move Modular Railgun to another robot?", "Once in each of your turns, for nothing, to any robot of yours with a free mount. Move it from one that is exhausted or new to one that is ready, before you attack.", "modular railgun move", "move a gun to another robot", "can i move a part", "modular railgun new robot"),
    ("Anvil Drone", "Can Anvil Drone stand alone?", "No. It only bears the name: it is a gun and always sits on a robot. It gains 2 power with each attack of that robot, and loses them when it comes off.", "anvil drone alone", "is anvil drone a drone", "build anvil drone", "anvil drone power"),
    ("Forge-Cannon", "Why did Forge-Cannon take my own part off?", "Each time its robot attacks, the outermost other part falls into the yard. Have something cheap outside. [Sacrificial Plating] gives you 2 compute for it, and on a [Carbon-Steel Drudge] the part comes back to your hand.", "cannon ripped off my own armor", "forge-cannon my own part came off",
     *on("Forge-Cannon", ("Sacrificial Plating", "Carbon-Steel Drudge", "Bunker Cradle", "Soft-Cycle Ridge", "Containment Lattice")), "my cannon keeps throwing off my armour", "my cannon breaks my own armor"),
    ("Apex Coilgun", "Does Apex Coilgun help against Containment Baffle?", "No. It doubles first, and then [Containment Baffle] lets no more than 5 through from that robot. Send more robots instead.", "double damage gun against the maximum of 5", "double damage gun against that max 5 thing", *on("Apex Coilgun", ("Containment Baffle",))),
    ("Apex Coilgun", "What does Apex Coilgun double?", "Only what its own attack brings through to the workshop, also what is left behind a blocker. Not the hit on a robot, and not [Big Swing]. Two of them on one robot make four times as much.", "apex coilgun when blocked", *on("Apex Coilgun", ("Big Swing",)), "does apex coilgun double damage to robots", "two coilguns"),
    ("Sacrificial Plating", "When do I get the 2 compute of Sacrificial Plating?", "At the start of your next turn, each time it comes off: by a hit, a saw, [Forge-Cannon] or [Burnout Protocol]. Weld it on again for 1 and it pays again. If [Garbage Collector] takes it, you get nothing.", "sacrificial plating compute", "sacrificial plating again", *on("Sacrificial Plating", ("Garbage Collector", "Burnout Protocol", "Tickle-Saw"))),
    ("Tungsten Carapace", "What does Tungsten Carapace keep off?", "Every program of theirs, in whatever layer it lies: they cannot aim one at its robot, and [Subroutine Cascade] and [Burnout Protocol] pass it by. Attacks, [Mortar Lieutenant], [Workshop Sprinkler] and [Containment Lattice] still work.",
     *on("Tungsten Carapace", (*AIMED, "Mortar Lieutenant", "Workshop Sprinkler", "Containment Lattice", "Logic Lance")), "does armour help against programs", "protect my robot from programs", "does tungsten carapace stop my own programs"),
    ("Reactor Shell", "What does Reactor Shell's second attack cost?", "3 compute, once a turn. Its robot is ready again and you may attack again, with everybody who is ready, not only with that one.", "reactor shell attack twice", "reactor shell second attack", "reactor shell who may attack again"),
    ("Forge Stoke", "Can I melt their part with Forge Stoke?", "Yes, any part in the yard, whoever lost it. You get 2 compute this turn, and they cannot take the part back.", "forge stoke their gun", "forge stoke which part", "forge stoke yard"),
    ("Hammer-On", "What do I take to the outside with Hammer-On?", "A piece of armour under the guns, or one that is nearly gone: it is whole again and hit first. The robot has 2 more power this turn whichever part you choose.", "hammer-on which part", "hammer-on damaged part"),
    ("Big Swing", "Can a robot that already attacked do Big Swing?", "Yes. It need not be ready and may even be new this turn. It uses all the power it has now, and it stays as it was.", "big swing with a robot that already attacked", "big swing with a new robot", "big swing exhausted", "big swing after the attack"),
    ("Big Swing", "What stops Big Swing?", "Nobody can block it, and [Containment Baffle] and [Workshop Sprinkler] do nothing to it. Only a robot with [Tungsten Carapace] cannot be hit. Against it keep more workshop than their strongest robot has power.", "how do i stop big swing", "can i block big swing", *on("Big Swing", ("Containment Baffle", "Workshop Sprinkler", "Bunker Cradle"))),
    ("Compounding Buttress", "Which robot gets the 3 power of Compounding Buttress?", "The one of yours with the most parts, attacking or blocking. If two have as many, the older one. With no part on any robot nobody gets it.", "compounding buttress which robot", "compounding buttress two robots"),
    # ---- Ethos
    ("ETHOS-7", "How do my programs get cheaper?", "Each costs 1 less for every program you ran before it this turn: the third costs 2 less. Next turn it begins again. So keep them for one turn and run the cheap ones first.", "why are programs cheaper", "ethos price of programs", "programs cost less", "run three programs"),
    ("Loop Engine", "Can Loop Engine run the same program every turn?", "Yes, once a turn any program that you ran before in this match. You pay what it costs now, so run others first to make it cheaper. It counts as a program for all your robots.", "can loop engine do the same card every turn", "loop engine same program", "does loop engine count as a program for the core", "loop engine price", "loop engine free", *on("Loop Engine", ("Subroutine Cascade", "Heuristic Loop", "Scrap Salvo"))),
    ("Loop Engine", "Can Loop Engine run a program of theirs?", "No, only programs that you ran yourself in this match. In your first turns there may be none yet.", "loop engine their programs", "loop engine nothing to run", "why does loop engine do nothing"),
    ("Recursive Sentinel", "Does a program that runs twice count twice?", "No. [Recursive Sentinel] does what it says a second time, but it is one program: the next costs 1 less, [Subroutine Core] gets 2 power once, and [Containment Scribe] takes 2 once.", *on("Recursive Sentinel", ("Big Swing", "Scrap Salvo", "Subroutine Core", "Containment Scribe", "Subroutine Cascade", "Heuristic Loop", "Loop Engine")), "runs twice"),
    ("Endurance Frame", "Which programs count for Endurance Frame?", "Every one you ran from your hand in the whole match. Those that [Loop Engine] runs again do not count.", "endurance frame price", "how does endurance frame get cheaper", *on("Endurance Frame", ("Loop Engine", "Recursive Sentinel"))),
    ("Subroutine Core", "Do programs after the attack help Subroutine Core?", "No. The 2 power hold until the end of the turn, so run your programs before you attack.", "subroutine core after the attack", "subroutine core how long", "when do i run programs with subroutine core"),
    ("Subroutine Core", "Why do my programs do nothing for the robot I just built?", "What grows with your programs begins the turn after it came: [Subroutine Core] and [Containment Scribe] after you built them, [Heuristic Lance] after you welded it on. So they stand there for one turn of theirs first.", "why does my new subroutine core get no power", "subroutine core built this turn", "containment scribe built this turn", "heuristic lance welded this turn", "new core does not get stronger", *on("Subroutine Core", ("Containment Scribe", "Heuristic Lance"))),
    ("Logic Lance", "What stops Logic Lance?", "Parts do not, it hits the chassis. [Containment Lining] still makes the hit 2 smaller and [Logic Buffer] swallows the first hit of a turn. Otherwise block with a robot whose chassis has much body, such as [Bastion Frame].", "what stops the lance that goes through armor", "logic lance how do i stop it",
     *on("Logic Lance", ("Containment Lining", "Logic Buffer", "Bunker Cradle", "Bastion Frame", "Tungsten Carapace", "Reactive Shielding"))),
    ("Logic Lance", "Does Logic Lance work with Scrap Salvo or Mortar Lieutenant?", "No, only when its robot fights another one in an attack or a block. A shot from home and a program hit the outermost part first.", *on("Logic Lance", ("Mortar Lieutenant", "Scrap Salvo", "Big Swing"))),
    ("Cipher Rotor", "Does Cipher Rotor take parts when its robot blocks?", "Yes. Whatever its robot knocks off, attacking or blocking, goes to your hand. The rotor must still be on after the fight and breaks at 2 damage, so weld something over it. When the other robot breaks from inside, the parts still on it fall into the yard.", "cipher rotor block", "the magnet when i block", "the magnet when i attack", "cipher rotor when a robot breaks", "how do i steal a part"),
    ("Containment Lattice", "How do I get Containment Lattice off my robot?", "Weld any part over it, if there is a free mount: it holds only while it is outermost. A hit for its body takes it off too, and [Burnout Protocol] or your own [Garbage Collector].", "they put a cage on my robot how do i get it off", "containment lattice off", "my robot is locked by a part", "cage on my robot", "how do i free my robot",
     *on("Containment Lattice", ("Bastion Frame", "Vault Bracer", "Garbage Collector", "Mortar Lieutenant"))),
    ("Containment Lattice", "Why can I not put Containment Lattice on this robot?", "It needs a free mount on that robot. One that is full, or a drone that stands alone, cannot be locked.", "containment lattice no mount", "containment lattice on a full robot", "containment lattice drone"),
    ("Logic Buffer", "Which hit does Logic Buffer swallow?", "The first one in each turn, however big or small: a [Workshop Sprinkler]'s 1 as well as a cannon's 14. So hit its robot with something small first.", *on("Logic Buffer", ("Workshop Sprinkler", "Scrap Salvo", "Forge-Cannon", "Mortar Lieutenant", "Subroutine Cascade")), "logic buffer first hit", "how do i beat logic buffer"),
    ("Reroute Power", "Does Reroute Power give a second attack?", "No, one attack a turn. Run it before you attack, on a robot that is new or exhausted, and it can come along. After the attack it lets a robot stay ready to block.", "reroute power second attack", "reroute power on a new robot", "reroute power after attack", "can i attack twice with reroute power", "attack again after reroute power", "two attacks with reroute power"),
    ("Scrap Salvo", "Does what is left of Scrap Salvo hit the workshop?", "No. It stops at the robot, like every hit of a card except [Big Swing]. What it knocks off lies in the yard in your turn, so take it.", "scrap salvo workshop", "scrap salvo left over", "subroutine cascade workshop", "mortar lieutenant workshop"),
    ("Diagnostic Sweep", "How long does Diagnostic Sweep hold a robot?", "This turn it cannot block, and in their next turn it cannot attack. It cannot block in your turn after that either. Then it is ready again when their turn begins.", "diagnostic sweep how long", *on("Diagnostic Sweep", ("Bastion Frame", "Tungsten Carapace", "Mortar Lieutenant"))),
    ("Garbage Collector", "Can I use Garbage Collector on my own robot?", "Yes. It takes your outermost part home into your hand, whole again, before they knock it off. [Containment Lattice] on your robot can be taken that way as well.", "garbage collector my own robot", "take a part back into my hand", "garbage collector lattice"),
    ("Subroutine Cascade", "How much does Subroutine Cascade hit for?", "1 as your first program of the turn, 2 as the second, 3 as the third, on every robot of theirs. So run it last.", "subroutine cascade how much damage", "subroutine cascade third program", "subroutine cascade first"),
    # ---- Mirth
    ("MIRTHBOT-1", "When does a Tinkerling climb out?", "Each time a robot of yours breaks, in your turn or theirs, unless it was a Tinkerling. It is new, so it blocks at once and attacks from your next turn. A drone that stood alone gives one too.", "tinkerling climbs out", "small robot when mine breaks", "tinkerling when", "does joybomb give a tinkerling"),
    ("Joyful Walker", "My own robots broke and they lost workshop. Why?", "That is your [Joyful Walker]: each time another robot of yours breaks, their workshop loses 1. So small ones that die in the attack, or on a [Workshop Sprinkler], still hurt them.", "my little ones died on the sprinkler and they lost health", "why did their workshop lose when my robot broke",
     *on("Joyful Walker", ("Workshop Sprinkler", "Joybomb", "Tinkerling"))),
    ("Swarm Surge", "Should I run Swarm Surge before or after I attack?", "After. Everybody who attacked is ready again, and you attack a second time. Those you built this turn still have to rest.", "swarm surge before or after i attack", "swarm surge new robots", "swarm surge when", "swarm surge and quickforge drudge"),
    ("Joybomb", "Which robot should I break with Joybomb?", "One that is nearly gone, that is exhausted, or that is new and cannot attack. A Tinkerling climbs out of it. The 2 power hold for this turn, so run it before you attack.", "joybomb which robot", "joybomb before or after the attack", "joybomb tinkerling", *on("Joybomb", ("Joyful Walker", "Swarm Surge"))),
    ("Magenta Buzzer", "Who can block Magenta Buzzer?", "Only a robot without any part on it. A drone that stands alone counts as one. So keep a bare chassis at home.", "how do i block magenta buzzer", "cant block magenta buzzer", "magenta buzzer unblockable", *on("Magenta Buzzer", ("Bastion Frame", "Embankment"))),
    ("Quickforge Drudge", "Which robots may attack at once with Quickforge Drudge?", "It and all you build after it, [Sparkbot] and Tinkerlings too. If it breaks, those already built this turn may still attack.", "quickforge drudge tinkerling", "quickforge drudge itself", "quickforge drudge and skitterswarm", *on("Quickforge Drudge", ("Skitterswarm", "Mass-Production Line")), "does quickforge drudge count for skitterswarm's little ones", "quickforge drudge and the tinkerlings"),
    ("Hum-Swarm Alpha", "How much power does Hum-Swarm Alpha give?", "1 to each other robot of yours, and 1 more to each that carries a part, itself too. Two of them give twice as much. When it breaks, the power is gone at once.", "hum-swarm alpha power", "hum-swarm alpha breaks", "hum-swarm alpha and drones"),
    ("Crowd Marcher", "How strong is Crowd Marcher in an attack?", "3 power and 1 more for each robot that is sent with it, blocked or not. When it blocks it gets nothing.", "crowd marcher power", "crowd marcher blocks"),
    ("Linked Crawler", "Does Linked Crawler count exhausted robots?", "Yes, every other robot of yours on the floor, exhausted ones and drones that stand alone. A drone that rides on a robot does not count.", "linked crawler power", "linked crawler and drones"),
    ("Affection-Bot", "What counts for Affection-Bot?", "Each part and each drone that comes onto it, out of the hand, the yard or from the floor: 1 power for all your others this turn, each time. So do it before you attack.", "affection-bot drone", "affection-bot part", "affection-bot after the attack"),
    ("Scout Drone", "Can a drone climb down after the attack and block?", "Yes, if it was on that robot before this turn. It is ready when it climbs down, even from an exhausted robot. One that climbed or was welded on this turn stays there until your next.", "can the scout drone jump off after attacking and block", *(f"can {n} climb down and block" for n in ("Scout Drone", "Joybuzzer", "Tickle-Saw", "Affection Module")),
     "drone after the attack", "why cant my drone climb down"),
    ("Scout Drone", "When does Scout Drone bring compute?", "When the robot it rides on attacks and some of the hit reaches the workshop: 1 more next turn. Alone it brings nothing. On a [Magenta Buzzer] it nearly always works.", "scout drone compute", "scout drone alone", *on("Scout Drone", ("Magenta Buzzer",))),
    ("Affection Module", "Can a robot attack with Affection Module after it attacked?", "It is ready again, but there is no second attack. It can block then. On a new robot it does not help either: that one still rests this turn.", "affection module second attack", "affection module new robot", "affection module ready"),
    ("Sparkbot", "Which robot does Sparkbot make ready?", "One that is exhausted, and you choose. So attack first, then build it: that robot can block in their turn. With nobody exhausted it does nothing.", "sparkbot which robot", "sparkbot before or after the attack", "sparkbot when"),
    ("Skitterswarm", "Do the two Tinkerlings of Skitterswarm cost anything?", "No. You get three robots for 3 compute. All three rest this turn, unless [Quickforge Drudge] stands there.", "skitterswarm three robots", "skitterswarm attack"),
    ("Mass-Production Line", "Which part can the Tinkerling of Mass-Production Line get?", "Any one from the yard that takes one mount, theirs too, for nothing. You are asked each time.", "mass-production line part from the yard", "mass-production line every turn", "mass-production line yard"),
    # ---- Bulwark
    ("BULWARK-9", "Which robots repair or fire at the end of the turn?", "Each one that is ready, a new one too. Damaged, it repairs 2. Whole, it takes 1 from their workshop. Those that attacked do neither.", "bulwark end of turn", "why did i lose workshop at the end of their turn", "bulwark fires", "which robots shoot for bulwark", "how do i stop bulwark firing"),
    ("Mortar Lieutenant", "If Mortar Lieutenant shoots, does it still fire at the end of the turn?", "No. Shooting exhausts it, and at the end of the turn only ready robots fire, also a [Riot Mortar] on it. It cannot block in their turn either.", "if mortar guy shoots does he still do the 2 at the end of the turn", *on("Mortar Lieutenant", ("Riot Mortar", "BULWARK-9"))),
    ("Mortar Lieutenant", "When can Mortar Lieutenant shoot?", "Once in each of your turns while it is ready, also in the turn you build it. It is not your attack, so the others can still go. What is left of the shot does not reach the workshop.", "mortar lieutenant new", "mortar lieutenant and my attack", "mortar lieutenant how much damage", "does the lieutenant need rest"),
    ("Reactive Shielding", "Whom does Reactive Shielding hit?", "The robot that knocks it off, for 5: an attacker, a blocker, and a [Mortar Lieutenant] that shoots from home too. If a program or a saw takes it off before the fight, the saw's robot is hit, a program hits nobody back.", "reactive shielding hits back",
     *on("Reactive Shielding", ("Mortar Lieutenant", "Scrap Salvo", "Big Swing", "BUZZSAW MK-III"))),
    ("Containment Sergeant", "Which parts count for Containment Sergeant?", "Every part that comes off any robot, theirs and yours, in a fight or by a card such as [Burnout Protocol]: 1 off their workshop each. A part that [Garbage Collector] takes into a hand does not count.", "containment sergeant which parts", "little house with -1 on a robot", *on("Containment Sergeant", ("Burnout Protocol", "Garbage Collector", "Containment Recall"))),
    ("Vault Chassis", "How do I make my programs cost the same again?", "[Vault Chassis] makes them cost 1 more only while it is ready. Exhaust it with [Diagnostic Sweep], break it, or run your programs in the turn after it attacked.", "why do my programs cost more", "vault chassis programs dearer", "programs cost 1 more", *on("Vault Chassis", ("Diagnostic Sweep",))),
    ("Bastion Frame", "When can Bastion Frame not block?", "Only when [Containment Lattice] is its outermost part, or against a [Magenta Buzzer] while it carries parts. Exhausted, it blocks all the same, also after [Diagnostic Sweep].", "bastion frame blocks exhausted", "how do i stop bastion frame from blocking"),
    ("Embankment", "Does a gun on Embankment do anything?", "It hits back when it blocks. And a [Riot Mortar] there fires at the end of each of your turns, for it never attacks and so stays ready.", "gun on embankment", "embankment weapon", *on("Embankment", ("Riot Mortar", "Riot Baton", "Stunner Arm"))),
    ("Counterweight Walker", "How much power does Counterweight Walker have?", "Half of all the body it has left, armour included. With no parts and no damage that is 6. Armour is worth more there than guns, and each hit makes it weaker.", "counterweight walker power", "counterweight walker damaged", *on("Counterweight Walker", ("Bunker Cradle", "Containment Lining"))),
    ("Stunner Arm", "How long does Stunner Arm keep a robot exhausted?", "Through its owner's next turn: it can neither attack in it nor block after it. It works when you attack and when you block, if the other robot survives.", "stunner arm how long", "stunner arm when blocking"),
    ("Riot Mortar", "Does Riot Mortar fire when its robot attacked?", "No. Its robot must be ready when your turn ends. A robot built this turn counts. Each one takes 2.", "riot mortar after attacking", "riot mortar new robot", "riot mortar when"),
    ("Riot Baton", "Does Riot Baton help in an attack?", "It gives its 2 power there. The 3 more come only while its robot blocks.", "riot baton attack", "riot baton how strong"),
    ("Vault Bracer", "Can Vault Bracer go on a full robot?", "Yes, it takes no mount. Not on a drone, for nothing can be welded on one.", "vault bracer full robot", "vault bracer no mount"),
    ("Bunker Cradle", "Does Bunker Cradle protect the workshop?", "Yes, once: it takes its 10, comes off, and what is left of that hit goes no further, neither to the parts under it nor to the workshop.", "bunker cradle workshop", "bunker cradle big hit", *on("Bunker Cradle", ("Logic Lance", "Apex Coilgun")), "does bunker cradle stop everything", "bunker cradle and a big hit"),
    ("Containment Lining", "Which hits does Containment Lining make smaller?", "All of them: attacks, shots, programs and the [Workshop Sprinkler]. A hit of 2 or less does nothing. It works in any layer, and two of them take 4 off.", *on("Containment Lining", ("Logic Lance", "Subroutine Cascade", "Workshop Sprinkler", "Repair Subroutine", "Scrap Salvo"))),
    ("Containment Recall", "Can I use Containment Recall on my own robot?", "Yes. It comes back to your hand, whole again, and its parts lie in the yard in your turn. On theirs, all their guns lie there for you to take, for 1 each.", "containment recall my own robot", "containment recall parts", "containment recall drone", "does recall give them the parts too", "recall and its parts"),
    ("Burnout Protocol", "Does Burnout Protocol take my own parts off too?", "Yes, every part comes off every robot, yours as well. It all lies in the yard and it is still your turn, so with compute left you pick first. A robot of theirs with [Tungsten Carapace] keeps its parts.", "does burnout take my parts off too", "burnout protocol my parts", *on("Burnout Protocol", ("Containment Lattice",))),
    ("Containment Baffle", "What does Containment Baffle not stop?", "Many small robots, each brings its hit through. [Big Swing] also goes past it, and so do [Riot Mortar], [Containment Scribe] and what else takes workshop without an attack.", "how do i beat containment baffle", "containment baffle big swing", "how do i get past the 5", *on("Containment Baffle", ("Riot Mortar", "Containment Scribe", "Joybomb")), "does big swing get past the max 5 damage thing", "what gets past the max 5 damage thing", "how do i get more than 5 damage through", "does <program> get past the max 5 damage"),
    ("Workshop Sprinkler", "How long does Workshop Sprinkler stay?", "Four attacks, then it is empty and gone. It counts attacks and not robots. So send one sturdy robot alone on four turns to use it up, and the small ones after that.", "how long does the sprinkler stay", "workshop sprinkler empty", "how do i get rid of the sprinkler", "how do i beat workshop sprinkler"),
    ("Workshop Sprinkler", "Do robots that break on Workshop Sprinkler still hit?", "No. They are hit for 1 on the way, and whoever has 1 body left breaks before anybody can block. A part on top takes the hit for the robot.", "workshop sprinkler small robots", "workshop sprinkler 1 body", *on("Workshop Sprinkler", ("Tinkerling", "Magenta Buzzer", "Joybuzzer")), "sprinkler kills my small ones before they hit"),
    ("Repair Subroutine", "Why can I not run Repair Subroutine?", "One of your robots must be damaged. Then it also hits every robot of theirs for 1. So block or attack first.", "repair subroutine grey", "repair subroutine no damage"),
    ("Sentinel Crane", "What does Sentinel Crane weld on?", "One part of your choice from the yard, theirs too, on any robot of yours with a free mount, as your turn begins. It costs nothing.", "sentinel crane which part", "sentinel crane yard"),
    # ---- what a first evening asks of the rules
    ("#turn", "Who goes first?", "Chance says, before each match. Whoever goes second has one more compute on each of their first two turns.", "who starts", "who begins", "can i choose who starts", "do i go first", "why do they have more compute than me"),
    ("#turn", "How many cards do I draw each turn?", "As many as you need to hold six, and at least one. With two cards left you draw four as your turn begins, with six or more you draw one.", "how many cards do i draw", "when do i draw cards", "do i draw one card a turn", "how do i get new cards", "how many cards per turn", "when do i draw", "do i draw every turn", "cards each turn", "do i get a new card every turn", "how often do i draw"),
    ("#turn", "Do I keep compute for the next turn?", "No, what you do not spend is gone. Your next turn begins with all of it again, and one more than before, up to 10.", "do i keep energy", "does compute carry over", "save compute", "compute left over", "how much energy do i have", "how much compute do i get each turn", "can i save compute", "do i lose compute i dont use", "is unused compute lost", "keep compute for later", "leftover compute", "what happens to compute i dont spend", "save up compute for a big turn"),
    ("#turn", "Is there a hand limit?", "No, nothing is ever thrown away. But with six or more in your hand you draw only one card a turn.", "how many cards can i hold", "max hand size", "do i have to discard", "too many cards in my hand", "hand size", "maximum hand size", "hand limit", "my hand is full", "what if my hand is full", "do i have to throw cards away at the end of the turn", "is there a maximum number of cards in hand", "my hand is full of cards i cant use", "i have lots of cards but cant play them", "too many cards not enough turns"),
    ("#turn", "Can I see their hand?", "No, only how many cards they hold. What lies in the yard and which programs they have run, both of you see.", "can they see my cards", "look at their cards", "do they know what i have", "does the opponent know my hand", "is my hand hidden", "can the enemy look at my hand", "does the ai know what i have", "are my cards secret", "does the computer see what i draw", "is the computer cheating"),
    ("#attack", "Do I have to attack?", "No. A robot that stays at home can stand in the way in their turn. One that attacks cannot.", "must i attack every turn", "do my robots have to attack", "can i skip the attack", "stay at home and block", "must i attack", "can i skip attacking", "is it ok not to attack", "can i just stay back and not attack", "what if i dont attack", "forced to attack", "is it good to attack every turn", "should i attack or stay home", "when should i attack"),
    ("#attack", "Do they choose who blocks before or after I attack?", "After. You send all your attackers at once, and they see them all before they put anyone in the way.", "can they block after i choose", "do they see who attacks before they block", "when do they block", "who decides first"),
    ("#attack", "Two robots are equally strong. What happens?", "They hit at the same moment. If each has as much power as the other has body, both break.", "what if both robots have the same power", "same strength fight", "do both break", "both robots died", "what if both die", "what if both robots break"),
    ("#attack", "They have more robots than I do. Can I still hold?", "Each of yours stops one of theirs, and the others get through. So keep all of yours at home, let the weakest attacker go by, and build a new robot every turn: it can block at once.", "they have 4 robots and i have one", "too many robots against me", "they have more robots than me",
     "i am outnumbered", "i only have one robot left"),
    ("#robots", "Can I weld several parts on one robot in one turn?", "Yes, as many as it has free mounts and you have compute for. The last one lies outermost.", "can i weld two parts on one robot", "two parts in one turn", "more than one part at once"),
    ("#robots", "Has a part a body of its own?", "Yes, the blue number on its card. A hit has to use that up before the part comes off, and only then does it reach the next one below.", "do parts have their own health", "how much does a part take", "health of a part", "does armour take the damage first"),
    ("#robots", "Is a part whole again when it comes out of the yard?", "Yes, as good as new, with all its body. And it costs only 1 compute, whatever is printed on it.", "is a part from the yard damaged", "what is the yard good for", "why take parts from the yard", "price of a part in the yard"),
    ("#turn", "Can I do something in their turn?", "Only say who blocks, when they attack. A machine and what a robot does by itself work without your doing. All else belongs to your own turn.", "can i play something in their turn", "react to their card", "answer their move", "run a program in their turn", "can i react to what they do", "can i do anything while they play", "respond to their card", "can i interrupt them", "what can i do when its not my turn", "do i just watch during their turn", "is there anything to do on the opponents turn", "can i play a program in their turn"),
    ("#attack", "Can I attack more than once a turn?", "No. There is one attack a turn, with as many robots as you like. Only [Swarm Surge] and [Reactor Shell] give a second one.", "attack twice", "second attack this turn", "how many times can i attack", "attack with one and later with another", "can i attack twice", "how often can i attack", "why only one attack per turn", "can the same robot attack again", "how many attacks do i have", "one attack per turn"),
    ("#attack", "What happens when nobody blocks?", "The robot hits their workshop with all its power, and nothing hits back.", "where does the damage go if nobody blocks", "unblocked robot", "does it hit the workshop directly", "what if they dont block", "unblocked attack", "nobody is in the way who gets hit", "what happens when i attack and they have nothing", "empty board and i attack"),
    ("#yard", "Where do used cards go?", "A program is gone once it has run, and its photograph hangs on the wall. Parts fall into the yard, and there either side may take them. A chassis that breaks is gone.", "where do my used cards go", "can i look at the discard pile", "where is my program", "what have they used", "where did my card go after i played it", "what happens to a card i played", "where are my dead robots", "card went away after i used it", "what is in the graveyard", "can i see which cards were played", "where is the discard pile", "show me the graveyard", "see what was played already", "look at used cards", "what cards did they use", "can i see their graveyard", "open the discard pile", "can i look at my discard"),
    ("#turn", "How many copies of a card are in a deck?", "Three at the most, in a deck of 40.", "how many cards are in a deck", "deck size", "do i have that card twice", "is there another one in my deck", "how many of the same card", "is there a second one of this card in my deck", "do i have another one of these", "duplicates in the deck", "how often is a card in the deck"),
    ("#turn", "Can I end my turn without doing anything?", "Yes, at any time. But compute you do not spend is gone, and with six or more in your hand you draw only one next turn.", "do i have to play all my cards", "end my turn without doing anything", "can i skip my turn", "can i pass", "do i have to use everything", "skip my turn", "can i do nothing", "end turn early", "nothing to do this turn", "pass the turn", "can i keep cards for later", "should i empty my hand", "must i play everything", "is it ok to hold cards back", "do unplayed cards go away"),
    ("#attack", "Can a robot without a gun attack?", "Yes, nearly every chassis has a little power of its own, and [Embankment] alone may never attack. With 0 power it does nothing to the workshop.", "attack with a robot that has 0 power", "can a robot without parts attack", "can a bare robot attack", "robot with no gun", "what happens if i attack with 0 power"),
    ("#attack", "Can I block a robot that carries a drone?", "Yes, like any other. The drone is a part of it then, and your hit takes it off when it lies outermost.", "can i block a robot with a drone on it", "block a drone", "robot with a drone on it"),
    ("#attack", "Can I attack a drone?", "No. An attack always goes at the workshop, and a drone that stands alone can only block it. [Scrap Salvo] hits it where it stands: 2 damage break any drone.", "can i attack the drone", "how do i get rid of a drone", "how do i kill a drone", "drone keeps hitting me"),
    ("#robots", "Does a mount come free when its part comes off?", "Yes, at once, and you can weld something on it in the same turn.", "do mounts come back when a part falls off", "is the mount free again", "place for a new part after one fell off", "can i replace a part that came off"),
    ("#robots", "Why does the power of my robot change?", "It is the power of the chassis and of all parts that are on it now, so it falls when a gun comes off. Some cards add to it, for this turn only or for good.", "why does the number on my robot change", "my robot got weaker", "why has my robot less power now", "my robot lost power", "why is my robot stronger now"),
    ("#attack", "Should I block, or take the damage?", "Taking it costs only workshop. Block when your robot lives through it, when it breaks theirs, or when the hit would be your end.", "is it better to block or to take the damage", "block or not", "should i let it through", "do i have to block", "is it bad to lose workshop"),
    ("#robots", "Can I put two guns on one robot?", "Yes, as many as it has mounts for, and in an attack it hits with the power of all of them together. [Forge-Cannon] and [Apex Coilgun] take two mounts each.", "do both of my guns shoot", "several guns on one robot", "do guns add up", "does the power of the guns add up", "can a robot have three guns"),
    ("#attack", "How many robots can attack at once?", "All that are ready, in one attack. They stop at most one of yours with each of theirs, and the others hit the workshop.", "can i attack with two robots at the same time", "attack with all robots", "do they attack together", "attack with several robots"),
    ("#hits", "Where does what is left of a hit go?", "First into the parts from the outside in, then into the chassis, and what is still left goes on into the workshop, though a robot stood in the way. So a small blocker does not save you from a big gun.", "what happens to the damage that is left over", "does it hurt the workshop when i block",
     "i blocked and still lost workshop", "does damage go through a blocker", "too much damage where does the rest go"),
    ("#attack", "Do I lose parts when I attack?", "Only if a robot blocks yours: it hits back, and the outermost part takes that first. Whoever is not blocked is not hurt. What came off lies in the yard, and after the fight you can weld it on again for 1.", "do i lose the parts when i attack", "is it dangerous to attack",
     "what do i risk when i attack", "does attacking hurt my robot"),
    ("#programs", "Does a program use up my attack?", "No. You have one attack a turn, and as many programs as you have compute for, before it and after it.", "does a program cost my attack", "how many programs can i play", "can i run programs and attack in the same turn", "how many programs in one turn", "can i play cards and attack"),
    ("#programs", "Do programs work on a robot with armour?", "Yes. What hits a robot goes from the outside in, so the armour takes it first. Only [Tungsten Carapace] keeps their programs off its robot altogether.", "do programs work on robots with armour", "does armour help against programs", "does armour stop scrap salvo"),
    ("#programs", "How do I stop their programs?", "Nothing interrupts one. [Tungsten Carapace] keeps them off its robot, and [Vault Chassis] makes each cost them 1 more while it stands ready. The programs that hit all robots do little to one with armour outside.", "how do i stop programs", "can i block a program",
     "what helps against programs", "they run so many programs"),
    ("#robots", "Does repairing bring parts back?", "No. It mends the chassis and the parts that are still on. What came off lies in the yard: weld it on again for 1 compute, and it is whole.", "does repair bring back parts", "do i get my parts back when i repair", "how do i get a lost part back"),
    ("#robots", "Can they steal my robot?", "No, nobody can take a whole one. But parts that came off it lie in the yard for both of you, [Garbage Collector] takes the outermost part into their hand, and [Cipher Rotor] what it knocks off.", "can he steal my robot", "can they take my parts", "can i steal their robot",
     "can i take over their robot", "they took my gun"),
    ("#robots", "Can I build two of the same robot?", "Yes. Each stands for itself, with its own parts and damage. A deck holds three of a card at the most.", "what happens when i build the same chassis twice", "two of the same chassis", "same robot twice"),
    ("#turn", "How much compute do I get each turn?", "2 in your first turn, then one more every turn, up to 10. Whoever goes second has one more in the first two. What you do not spend is gone.", "how much compute do i have at the start", "when do i get more compute", "compute per turn", "how fast does compute grow"),
    ("#yard", "What is the yard good for?", "Every part that comes off lies there, whole again, and on your turn you weld any of them on for 1 compute, theirs too. A gun that costs 4 is 1 there. So keep 1 or 2 compute and a free mount for after your attack.", "what is the strip in the middle", "what do i do with the yard", "how do i use the yard",
     "should i take their part or mine from the yard", "which part should i take from the yard", "can i look into the yard whenever i want", "can i see what my opponent scrapped"),
    ("#robots", "I have parts but no free mount. What can I do?", "Build another chassis, or weld on a [Lugnut Cradle], which brings one mount more than it takes. A drone can stand alone for 1 more, and a [Vault Bracer] takes no mount. When a part comes off, its mount is free again.", "what can i do with leftover parts", "no room for my parts",
     "my robot is full", "how do i get more mounts", "all mounts are taken"),
    ("#attack", "Can a new robot block?", "Yes, in their next turn already. It only cannot attack in the turn you build it.", "can a robot block in the turn after i built it", "does a new robot protect me", "can i block with a robot i just built"),
    ("#robots", "What is the difference between armour and body?", "Body is how much a robot, or a part on it, takes before it breaks. Armour is a kind of part: it brings much body and hardly any power. Weld it on last, for a hit comes from the outside in, and then the armour falls before the guns.", "armour or body", "what is armour", "what does armour do", "what is body and what is armour", "is armour a part", "what do i need armour for"),
)

# What each deck keeps in its first hand and puts back, and how it wins: the guides in src/table/guides/clankers.
HEROES = {
    "forge": (("Lugnut Cradle", "Smelter Frame", "Ironclad Foreman", "Buzzsaw Arm"), ("Apex Hulk", "Tungsten Walker", "Big Swing", "Hammer-On", "Tungsten Carapace"),
              "Two cheap robots with mounts first, then guns on one of them: from the third part on they cost 1 less, and out of the yard nothing. Attack with it from your fourth turn on and leave the second robot at home. [Big Swing] or [Apex Coilgun] takes the last twenty points."),
    "ethos": (("Scrap Salvo", "Subroutine Core", "Maintenance Frame", "Loop Engine", "Reroute Power"), ("Soft-Cycle Ridge", "Endurance Frame", "Recursive Sentinel", "Cipher Rotor", "Logic Buffer"),
              "A [Subroutine Core] early. Then save up three programs for one turn, about your fourth or fifth: each makes the next cheaper and the Core 2 stronger. Run them before the attack, [Subroutine Cascade] last. Keep a robot at home."),
    "mirth": (("Mass-Production Line", "Joybuzzer", "Linked Crawler", "Sparkbot"), ("Swarm Surge", "Joyful Walker", "Tickle-Saw", "Crowd Marcher"),
              "Build two robots a turn and attack from your second or third turn on with everybody you do not need at home. [Hum-Swarm Alpha] when four or five stand. Then [Joybomb] for the last attack. If the match gets long, you usually lose it."),
    "bulwark": (("Mortar Lieutenant", "Embankment", "Bastion Frame", "Containment Sergeant"), ("Burnout Protocol", "Coolant Cradle", "Bunker Cradle", "Containment Lining", "Sentinel Crane", "Counterweight Walker"),
                "Stay home. [Embankment] and [Bastion Frame] block, [Mortar Lieutenant] shoots their robots one by one, and [Riot Mortar] on robots that do not attack takes 2 workshop every turn. You are behind until about your sixth turn, and then time is yours."),
}


def _deck(key: str) -> Iterator[Row]:
    keep, back, plan = HEROES[key]
    name = DECKS[key].name
    yield ("#turn", f"Which cards should {name} keep in the first hand?", f"Keep {of(keep, last='and')}. Put {of(back, last='and')} back.", f"{name} first hand", f"{name} mulligan", f"which cards do i throw back with {name}", f"what do i keep with {name}", f"{name} start",
           *(f"should i keep {n} at the start" for n in keep + back))
    yield ("#end", f"How do I win with {name}?", plan, f"how do i play {name}", f"{name} plan", f"how does {name} win", f"tips for {name}", f"i always lose with {name}", f"is {name} good", f"how do i play {DECKS[key].core}")


# When a card is worth its compute: the lines and traps of the same guides.
WHEN = {
    "Big Swing": "For the last points, after your attack: it is a second hit that nobody can block. Or on a robot in their way, for what is left goes on into the workshop. It is dear, so not before your tallest robot has ten power or more.",
    "Scrap Salvo": "When 5 breaks a robot or knocks a good gun off it, and in your own turn you can take that gun for 1. Or as the second program of a turn, when it is cheaper. Do not save it for long: with a full hand you draw only one card a turn.",
    "Subroutine Cascade": "As the last of two or three programs in one turn. Against Mirth keep one for that turn: with two programs before it, it breaks everything of 3 body.",
    "Heuristic Loop": "In the middle of a chain. As the second program it is free, as the third it draws three.",
    "Reroute Power": "First in the turn, on your [Subroutine Core] or a robot you have just built: then it can come along in this attack.",
    "Diagnostic Sweep": "Early, on the robot that carries the most, before you attack: it cannot block now and not attack in their next turn.",
    "Garbage Collector": "On their robot with a good gun outermost. Or on your own, before they knock your gun off.",
    "Containment Recall": "On the one robot they have put everything on. It is your turn, so weld its best gun on a robot of yours. Against many small robots it is worth little.",
    "Burnout Protocol": "When they carry many more parts than you, and best while [Containment Sergeant] stands. Keep a little compute for the yard.",
    "Repair Subroutine": "After a robot of yours was damaged in a block. Against Mirth it breaks every robot of 1 body at once.",
    "Joybomb": "In the attack that wins, with four or more robots ready: each other one gets 2 power. Keep it for that.",
    "Swarm Surge": "After an attack in which most of your robots survived. In the first turns there are too few of them for it.",
    "Forge Stoke": "When 2 more compute let you build or weld something big now, and best on a part of theirs you cannot use.",
    "Hammer-On": "Before an attack, when your guns lie outermost: take a plate over them again.",
    "Workshop Sprinkler": "Against Mirth, as soon as you can pay for it. It is empty after four attacks, so build while it lasts. Against the other decks it does little.",
    "Containment Baffle": "Against Forge, when one robot hits for much more than 5. Against many small robots it does nothing.",
    "Mass-Production Line": "In your first turn: it is one robot more every turn. Late in the match it is worth much less.",
    "Compounding Buttress": "When one robot of yours has parts and attacks every turn. With no part on the floor it does nothing.",
    "Hum-Swarm Alpha": "When four or five robots stand. Before your fourth turn build small ones instead.",
    "Mortar Lieutenant": "In the first turn with 4 compute: it shoots at once. A gun on it makes the shot stronger.",
    "Sparkbot": "After your attack, when a robot is exhausted: that one can block then.",
    "Magenta Buzzer": "When all their robots carry parts: then nobody can block it. A [Joybuzzer] or a [Scout Drone] on it makes it worth more.",
    "Foundryman": "Not before you have a robot that attacks, and hardly ever against Mirth.",
    "Heavy Assembly": "When a robot with good parts is damaged, and before you attack with it: the new one takes the parts over and attacks at once.",
    "Counterweight Walker": "With armour to put on it, and three robots standing. Alone it is 6 power for 6 compute.",
    "Apex Coilgun": "On a robot they cannot block well, once their workshop is at twenty or less.",
    "Sacrificial Plating": "Over the guns, and before you attack with [Forge-Cannon]: what comes off pays 2 compute and is welded on again for 1.",
    "Containment Lattice": "On their strongest robot when they are short of compute or it has no other free mount: anything welded over it frees the robot.",
    "Carbon-Steel Drudge": "Early, as the robot that carries your guns: it has four mounts, and what they knock off comes back to your hand. Put it back at the start only if you have a cheaper robot already.",
    "Salvager-7": "When good parts lie in the yard: they cost you nothing as long as it stands. Leave it at home, for with 4 body it does not live through a fight.",
    "Smelter Frame": "Early, and before the parts: each part you weld on it makes the robot itself 1 stronger in power and body, for good.",
    "Ironclad Foreman": "Before you weld something dear: the first part of each turn costs 2 less, on whichever robot.",
    "Tungsten Walker": "In the middle of the match, when parts lie in the yard: it costs 1 less for each. In the first hand it is too dear.",
    "Apex Hulk": "When they have no ready robot to block, for it can attack in the turn you build it. In the first hand it is too dear.",
    "Buzzsaw Arm": "Early, on the robot that attacks: it costs 1, and after it breaks a robot it is ready again and can block. Weld something over it, for if it is knocked off in the same fight it does nothing.",
    "Modular Railgun": "On a robot that attacks, and then move it: once a turn it hops to another robot of yours. On [Smelter Frame] each hop counts as a weld.",
    "Anvil Drone": "As early as you can, on a robot that attacks every turn: it gets 2 power more with each attack, for good.",
    "BUZZSAW MK-III": "Against a robot with one strong part outermost: it cuts that off before the fight. Against robots without parts it is only a gun.",
    "Forge-Cannon": "When you want to break through now: 11 power. Each attack takes the outermost other part off its robot, so weld something cheap over it first, best [Sacrificial Plating].",
    "Tungsten Carapace": "Against Ethos, whose programs then do nothing to that robot. Against decks with few programs it is only 8 body for 3.",
    "Lugnut Cradle": "First of all on the robot you mean to make tall: it gives two more mounts than it takes, for 1 compute.",
    "Reactor Shell": "Late, on your strongest robot: for 3 compute it is ready again and you may attack a second time in the turn.",
    "Heuristic Sentry": "In any early turn: it draws a card as you build it, and blocks.",
    "Maintenance Frame": "In your first turns, to block: the first program you run each turn repairs it completely.",
    "Subroutine Core": "In your first or second turn, for it begins to count the turn after. Then attack with it in the turn in which you run two or three programs: each gives it 2 more power.",
    "Containment Scribe": "Early, a turn before the programs: each one you run takes 2 from their workshop. Leave it at home, for it has only 1 power.",
    "Loop Engine": "Before the turn in which you run several programs: it runs one of the old ones again, and that gets cheaper with each program too.",
    "Recursive Sentinel": "In the middle of the match. Then begin each turn with your strongest program, for only the first one runs twice.",
    "Endurance Frame": "Late: it costs 1 less for each program you have run in the match. In the first hand put it back.",
    "Decoder Spike": "Early, on any robot: the first program you run in each turn draws you a card.",
    "Logic Lance": "Against a robot that hides behind much armour: it hits the chassis past every part, and a robot whose chassis breaks is gone.",
    "Heuristic Lance": "Early, a turn before your programs: each one makes it 1 stronger for good.",
    "Cipher Rotor": "On a robot that will break parts off theirs: they come into your hand. Weld something over it, for if it is knocked off in the same fight it does nothing.",
    "Soft-Cycle Ridge": "Over a gun that you want to keep: when it is knocked off you draw a card.",
    "Logic Buffer": "On your best robot, against one large attack in a turn: the first hit does nothing. Against many small robots it helps little.",
    "Whirring Initiate": "As the second robot, not the first: it draws a card only if another robot of yours stands there.",
    "Linked Crawler": "Early: it has 1 power more for each other robot of yours, so it grows with every one you build after it.",
    "Affection-Bot": "Before you weld a part on it or let a drone climb on, and before you attack: all your other robots then have 1 more power in this turn.",
    "Skitterswarm": "When you want three robots for one card, best before [Hum-Swarm Alpha] or [Joybomb].",
    "Crowd Marcher": "When you can attack with four robots or more: it has 1 more power for each that attacks beside it. In the first turns it is weak.",
    "Joyful Walker": "Once several robots of yours stand and will break in fights: each one that breaks takes 1 from their workshop.",
    "Quickforge Drudge": "First in a turn in which you build others: it can attack at once, and so can all you build after it.",
    "Joybuzzer": "In your first turns, on a robot that attacks: 2 power for 1 compute. After the attack it climbs down and can block.",
    "Scout Drone": "Early, on a robot that they cannot block well: each time that one gets through you have 1 more compute in your next turn.",
    "Tickle-Saw": "Against robots with one good part outermost: it cuts that off before the fight. In the first hand put it back.",
    "Affection Module": "After your attack, on a robot that is exhausted: it is ready again and can block. It gives no second attack, and a new robot rests all the same.",
    "Embankment": "In your first turn: 6 body for 1 compute. It cannot attack, so it is always at home to block.",
    "Bastion Frame": "In your first turns: it has 9 body and blocks even when it has attacked.",
    "Containment Sergeant": "Before a large fight, [Burnout Protocol] or [Containment Recall]: every part that comes off a robot, yours or theirs, takes 1 from their workshop.",
    "Vault Chassis": "Against Ethos: as long as it is ready, their programs cost 1 more, so leave it at home. Against the others it is a robot with 10 body.",
    "Sentinel Crane": "When good parts lie in the yard: at the start of each turn of yours it welds one for nothing. In the first hand it is too dear.",
    "Riot Baton": "On a robot that stays at home: it has 5 power while that one blocks, and only 2 in an attack.",
    "Stunner Arm": "On a robot that blocks or attacks their strongest one: whoever trades hits with it stays exhausted for a turn. On [Mortar Lieutenant] it makes the shot stronger.",
    "Riot Mortar": "Early, on a robot that does not attack, such as [Embankment]: as long as that one is ready it takes 2 from their workshop every turn.",
    "Vault Bracer": "Over the gun of a robot that has no mount left, for it takes none.",
    "Reactive Shielding": "Outermost on a robot that they want to attack: whoever knocks it off is hit for 5.",
    "Containment Lining": "Against many small robots: every hit is 2 smaller, so a robot with 2 power does nothing. Against one tall robot it helps little.",
    "Bunker Cradle": "Late, against one robot with very much power: what is left of the hit that knocks it off is lost. For 4 compute it is dear in the first turns.",
    "Coolant Cradle": "On a robot with much body that blocks every turn: it is repaired completely at the start of your turn.",
}


def _when(name: str) -> Row:
    verb = {PROGRAM: "run", CHASSIS: "build", MACHINE: "set up"}.get(C.card(name).kind, "weld")
    return (name, f"When should I {verb} {name}?", WHEN[name], f"when should i play {name}", f"when do i use {name}", f"should i keep {name} for later", f"save {name} for later or use it now", f"should i play {name} now", f"best use of {name}")


# What is one card's twice over: made for every card that has something to add up.
def _twice(name: str) -> Row:
    said = "Yes, each does what it says." if name in SUM else "No. One does it, and the second adds nothing."
    return (name, f"Does a second {name} add to the first?", said, f"do two {name} add up", f"is a second {name} worth it", f"two {name}", f"{name} twice", f"do both {name} count", f"can i stack {name}")


ADVICE: tuple[Row, ...] = (
    ("#attack", "What do I do against many small robots?", f"Hit them all at once: {of(HIT_ALL)}. Have several robots at home, for each blocks only one, and one of them without parts. With Forge attack hard yourself: a small blocker takes hardly anything off a big hit.", "what to do against loads of tiny robots", "too many small robots", "a crowd of small ones", "how do i deal with many small ones", "they have many small robots", "swarm of robots", "too many tinkerlings", "swarmed", "their board is full of little guys", "how to clear the board", "kill all their robots at once", "how do i stop many small robots", "how do i beat a swarm", "they have so many robots", "how do i stop many little robots"),
    ("#attack", "They never attack. How do I break a wall?", "Attack early, for time is theirs. Send several robots at once, because each of theirs blocks only one, and damage them a little every turn: a damaged one repairs itself and does not fire. A big gun knocked off into the yard is worth more to you than to them.", "how to beat the wall deck that never attacks", "how do i get through their wall", "they only defend",
     "how do i beat a deck that stays home"),
    ("#yard", "Should I take their parts even if I do not need them?", "A big gun yes: for 1 compute you have it, and what you leave they weld back on for 1. A cheap plate only if nothing better is to be built. Keep 1 or 2 compute and a free mount for after your attack.", "should i grab their parts even if i dont need them", "is the yard worth it", "should i take parts from the middle", "leave parts in the yard"),
    ("#robots", "A new robot, or more parts on the one I have?", "Have two or three robots by your fifth turn, so new ones first: they rest, and parts do not. After that parts, for they work at once. With one robot at home you can block only one attacker.", "is it bad to have only one robot", "is one robot enough", "new robot or more parts on the one i have", "build or weld first", "another robot or a gun", "should i build a second robot", "should i put all parts on one robot", "all parts on one robot or spread them", "spread my parts"),
    ("#attack", "Does the computer attack with everything?", "No. In about a third of the turns in which it could attack it stays at home, and in four of ten attacks it leaves somebody behind. What it sent cannot block you afterwards: count who is still ready before you attack. (Counted on Regular.)", "how does the computer attack", "will the computer attack me", "does the computer leave somebody at home", "how does the computer play"),
    ("#attack", "Does the computer block?", "More the weaker its workshop is. If your attack would take half of what the workshop has left, it uses about three of four blocks it could make, otherwise less than half of them. So early hits often get through. (Counted on Regular.)", "when does the computer block", "will the computer block my attack", "does the computer let me through"),
    ("#robots", "Which robot should carry my parts?", "One with many mounts that you can protect: [Smelter Frame] grows with every part, [Carbon-Steel Drudge] and [Bastion Frame] have room for four, and on the Drudge what comes off returns to your hand. Small ones with one mount take a drone or a cheap saw at most.", "which robot do i put the guns on", "where do i put my best gun", "do i weld on the hulk or the smelter", "what robot is good for parts", "who should get the gun", "where do i put my parts"),
    ("#turn", "What do I do with compute that is left over?", "Weld something out of the yard for 1, best after your attack, when what you knocked off lies there. Or build a drone alone. What you do not spend is gone when the turn ends.", "what do i do with spare compute", "one compute left", "i have compute left"),
    ("#turn", "Is it better to go first?", "It makes no difference: in 400 matches on Regular whoever went first won 202. Whoever goes second has 1 compute more in each of the first two turns.", "first or second", "who has it better first or second", "is it bad to go second", "do i want to start", "advantage of going first", "does the second player get something extra", "is starting good", "should i go first or second", "does the first player have an advantage"),
    ("#turn", "What do I play in the first turn?", "A robot, for it rests this turn anyway and blocks in theirs. With Mirth [Mass-Production Line], one small robot more every turn. With Forge or Bulwark a cheap one that takes parts later: [Carbon-Steel Drudge] or [Embankment]. With Ethos [Heuristic Sentry] or [Maintenance Frame].", "which robot is best for the first turn", "what do i build first", "best start", "order of things in a turn", "what do i do now", "whats the best order", "play first or attack first", "should i attack before i play cards", "what comes first in my turn", "what is a good first turn", "how do i start well", "what do i do in the first turn"),
    ("#attack", "I am behind. How do I come back?", "Stop attacking with what you need at home, and block with the most body against the hardest hit. Take the parts that fall in your turn. One big hit is held off with [Diagnostic Sweep] or [Containment Recall], many small ones with what hits all of them.", "i am losing what do i do", "i am losing what now", "how do i come back", "my workshop is low", "they are stronger than me", "they have more robots than me", "i am losing", "they have much more than me", "how do i turn this around", "is it lost already", "help i am losing", "they are winning what can i do", "how to survive", "can i still win this", "i keep losing", "i always lose"),
    ("#attack", "They will win next turn. What can I do?", "Look at the number their attack would leave. Keep every ready robot at home, put armour on them, and build more: a new robot can block at once. Each stops as much as it has body. If yours is enough to win now, attack instead.", "they will kill me next turn", "how do i survive the next turn", "how do i not die", "last chance"),
    ("#hits", "How do I protect my gun?", "Weld armour over it: what lies outermost comes off first. A plate for 1 is enough for a small hit. On a [Carbon-Steel Drudge] a gun that comes off returns to your hand, and [Foundryman] keeps it from them in their turn.", "how do i keep my gun", "they take my parts every turn what can i do", "how do i stop them from taking my parts", "my gun always falls off", "they always take my gun", "stop them from taking my gun", "my gun robot always dies first"),
    ("#turn", "Should I save cards for later?", "Rarely. You draw until you hold six, so the more you hold the fewer you draw, and compute you do not spend is gone. Worth keeping are [Joybomb] and [Big Swing] for the end, and with Ethos the programs for one big turn.", "should i keep cards", "hold back or play everything", "is it good to save cards", "save cards"),
    ("#turn", "How do I get more compute?", "It grows by 1 each turn, up to 10. [Sacrificial Plating] brings 2 when it comes off, [Forge Stoke] 2 for a part in the yard, [Scout Drone] 1 when it gets through, and [Foundryman] 1 for each part they knock off.", "more compute", "how do i get more mana", "not enough compute", "cards that give compute", "how to get more points to spend each turn", "round clock thing says 2 and next turn 3", "i never have enough compute", "need more compute", "where does compute come from", "why do i have so little compute", "out of compute", "how to get compute faster", "too little compute", "more energy", "how do i get more money"),
    ("#turn", "How do I draw more cards?", "Play what you hold: your hand is filled to six each turn. [Heuristic Loop], [Heuristic Sentry], [Decoder Spike], [Soft-Cycle Ridge] and [Whirring Initiate] draw besides.", "more cards", "cards that draw", "i have no cards left", "how do i draw more", "how do i draw cards", "get more cards", "my hand is empty", "when do i draw"),
    ("#hits", "Which cards repair?", "[Coolant Cradle] its robot each turn, [Repair Subroutine] one completely, [Maintenance Frame] itself with your first program each turn, [BULWARK-9] every ready robot by 2, and [Hammer-On] one part. A part out of the yard is whole too.", "cards that repair", "how do i heal my robot", "fix my robot", "repair my robot"),
    ("#turn", "How many cards are left in my deck?", "The number on the crate at your side says it. Theirs is on the wall of their workshop. An empty deck costs nothing: you only draw no more.", "cards left in my deck", "how big is my deck still", "how many cards do they have left", "where do i see how many cards i have left", "count cards in deck", "how many cards remain", "what is still in my deck", "which cards are left in my deck"),
    ("#attack", "I am ahead. How do I finish it?", "Count what their ready robots can stop: each only one of yours, and as much as it has body. When the rest is enough, send everybody. Else attack with those you do not need at home, every turn: from turn 25 on overtime helps whoever has more workshop left.", "how do i finish when i am ahead", "how do i end the match", "their workshop is almost gone", "how do i get the last points", "i am winning how do i close it out", "how do i end the game", "finish them off", "they are almost dead", "how to win from here", "i have more than them what now"),
    ("#turn", "How long does a match take?", "Most end between the fifth and the seventh turn of each side.", "how many turns does a match take", "how long is a game", "when is it over", "short or long match", "how many turns does a match last", "is it a long game", "when is the game usually over", "how many minutes is a match", "how many rounds until somebody wins"),
    ("#turn", "What is the strongest card?", "None wins alone. In 1,000 matches of the computer against itself whoever had held [Diagnostic Sweep], [Containment Sergeant] or [Containment Recall] won a little more often than the others.", "what is the best card", "which card is the best", "most powerful card", "which cards are good", "which card wins", "best card", "best card in the game", "which card is op", "which card wins games", "what card should i look for", "top cards"),
    ("#turn", "Which deck is the strongest?", "They are close together. In 1,000 matches of the computer against itself each of the four won between 47 and 53 of 100.", "what is the best deck", "which deck wins most", "strongest deck", "are the decks even"),
    ("#robots", "Their robot is much stronger than mine. What can I do?", "Do not fight it, get round it. Attack while it is exhausted, let one cheap robot stand in its way each turn, and knock its guns off with several small hits. [Diagnostic Sweep] holds it for a turn, and [Containment Recall] sends it back without its parts.", "their robot has 9 power and i have three small ones", "they have one huge robot", "i cannot get past their big robot", "my robots are too small", "one giant robot kills all of mine"),
    ("#robots", "I have no robot left. What do I do?", "Build one before anything else, the cheapest that can block. Your parts still lie in the yard: weld the best one on it for 1 compute before they take it.", "what do i do when i have no robots", "all my robots are gone", "all my robots broke", "i have only parts in my hand", "no chassis in my hand"),
    ("#drones", "Is a drone better alone or on a robot?", "Alone it can attack at once or block for you. On a robot it adds its power to that robot’s hit, but it lies outermost there and comes off first. It may change once a turn.", "drone on its own or on a robot", "should i build the drone alone", "drone alone or welded", "what do i do with a drone"),
    ("#attack", "Can I win with one great attack?", "Count first: the power of all your ready robots, less one hit for each of their robots that can block. If that is as much as their workshop has left, send them all. [Swarm Surge] and [Big Swing] bring a second hit, and [Apex Coilgun] doubles what gets through.", "can i win in one big attack", "one big attack", "finish it in one turn", "how much damage can i do in one turn"),
    ("#turn", "Attack first or build first?", "Weld guns and run programs before the attack, for they count at once. Build new robots with what is left, they cannot attack yet anyway. And keep 1 or 2 compute until after the attack: then the best parts lie in the yard, and the first pick is yours.", "should i attack first or build first",
     "what do i do first in my turn", "best order in a turn", "build before or after the attack", "in which order should i play"),
    ("#robots", "Is body better than power?", "Whoever has more power standing on the floor as the fourth turn begins wins three matches of four, so guns come first. Then put armour over them, for a gun that lies outside falls at the first hit. At home body is what counts.", "is a bigger body better than more power", "guns or armour",
     "should i weld a gun or armour", "is armour worth it", "power or body", "what is more important body or power"),
    ("#robots", "Which chassis should I build first?", "A cheap one with room for parts: with Forge [Smelter Frame] or [Carbon-Steel Drudge], with Ethos [Maintenance Frame], with Bulwark [Embankment] and then [Bastion Frame]. Mirth starts with [Linked Crawler] or any robot for 1, and builds two a turn.", "which chassis is the best for the start",
     "best chassis", "which robot is good at the start", "best first robot", "which robot should i build first", "is a chassis with three mounts better than two small ones", "how many mounts should my robot have"),
    ("#attack", "How do I win faster?", "Two or three robots by the third turn, then a gun every turn, and attack whenever they have fewer robots ready than you. What is not blocked hits the workshop with all its power.", "how do i win fast", "how do i do more damage", "how do i get through to the workshop", "my attacks do nothing"),
)


def _size(card: Card) -> Row:
    """Its numbers, for whoever asks how strong it is without having it before them."""
    name = card.name
    if card.kind != CHASSIS and card.kind not in PARTS:
        return (name, f"What does {name} cost?", f"{card.cost} compute.", f"how much does {name} cost", f"{name} cost", f"how much compute do i need for {name}")
    says = f"It has {card.power} power and {card.body} body, and costs {card.cost} compute." if card.kind == CHASSIS else f"It gives its robot {card.power} power and {card.body} body. It costs {card.cost} compute{f', out of the yard only {C.YARD_PRICE}' if card.cost > C.YARD_PRICE else ''}."
    if re.search(r"\+1 power for e", card.text):
        says += " " + card.text
    return (name, f"How strong is {name}?", says, f"how much damage does {name} do", f"{name} how much damage", f"how much body does {name} have", f"{name} power and body", f"how big is {name}", f"what does {name} cost", f"how much does {name} cost", f"{name} cost")


def about() -> Iterator[Row]:
    for card in SERVED:
        if card.name != "Tinkerling":
            yield _size(card)
        on, *use = _use(card)
        yield ("MIRTHBOT-1" if on == "Tinkerling" else on, *use)  # it has no page of its own
        if card.kind in PARTS and (row := _layer(card)):
            yield row
    for name in WHEN:
        yield _when(name)
    for name in (*SUM, *ONCE):
        yield _twice(name)
    for key in HEROES:
        yield from _deck(key)
    yield from RULES
    yield from ADVICE
