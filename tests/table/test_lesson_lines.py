"""Every line of a tutorial says what is so on the board it stands over, also for somebody who does other things than it says.

``SAYS`` holds what each line claims, a game at a time: the beginning of a line, and what has to be true of the board, of the moves it lights
and of what they lead to, by the rules' own preview. A new line needs its claim here. "Take Golden Oath back" stood over an empty side, was
followed, and lost a critic their first match 28 to 0 (2026-12-24)."""
from __future__ import annotations

import random
import re
from typing import Any, Callable

import pytest

from src.table.match import Match
from tests.table import lesson_play

PEOPLE, STRAY = 14, 0.35  # so many go through each tutorial, every second one in another deal, and do any other thing at that share of their moves


class Over:
    """A line over a board."""

    def __init__(self, match: Match, lit: list[Any]):
        self.match, self.board = match, match.board()
        self.you, self.foe, self.cards = self.board["you"], self.board["foe"], self.board["cards"]
        self.open = [m for m in match.legal() if not m.disabled_reason]
        self.kinds = {m.kind for m in self.open}
        self.lit = lit  # the moves it means; all there are where it says to do as one likes

    def all(self, kind: str) -> bool:
        return {m.kind for m in self.lit} == {kind}

    def card(self, move: Any) -> dict[str, Any]:
        return lesson_play.card_of(self.board, move.source)

    def hits(self) -> bool:
        """Whether every attack it means goes at the player (Yu-Gi-Oh!)."""
        return all("foe" in m.targets or m.placement == "foe" for m in self.lit)

    def wins(self, move: Any) -> bool:
        """Whether this answer takes the trick (Cats)."""
        return bool((self.board["marks"].get(move.source) or {}).get("wins"))

    def lied(self) -> bool:
        """Whether a lie has been opened in this match (SCP)."""
        return any(beat["what"] == "lie" for step in self.match.steps for beat in step.beats)

    def both(self) -> bool:
        """Whether this answer brings both cats home, by the rules' own preview: a fluffy one stays when it loses, and some powers send one away (Cats)."""
        lead = self.board["trick"]["lead"]
        return self.leads(lambda b, m: {lead, m.source} <= {c for place in ("couch", "sunbeam", "bowl") for c in b["you"][place]})

    def body(self) -> bool:
        return all("Creature" in self.card(m)["types"] for m in self.lit)

    def monster(self) -> bool:
        return all(self.card(m)["kind"] == "monster" for m in self.lit)

    def leads(self, claim: Callable[[dict[str, Any], Any], bool]) -> bool:
        """Whether ``claim`` holds of the board after each move it means."""
        return all(claim(self.match.preview(m.id)["board"], m) for m in self.lit)

    def then(self, move: Any, kind: str) -> list[Any]:
        """What the same card can do next once ``move`` is made."""
        return [m for m in self.match.moves_after([move.id], self.match.you) if m.kind == kind and m.source == move.source and not m.disabled_reason]


Says = dict[str, Callable[[Over], bool]]
ANYTHING: Says = {"Do anything else you like, then end your turn.": lambda o: any(m.kind in ("end", "end_turn") for m in o.open)}


def _hearth_done(o: Over) -> bool:
    return o.all("end") and not o.kinds & {"burn", "power"} and not any(
        m.placement == "table" or m.kind == "attack" and o.foe["hero"] in m.targets for m in o.open)


def _front(board: dict[str, Any]) -> dict[str, Any]:
    return board["cards"][board["you"]["front"]]


def _pays(board: dict[str, Any], card: str) -> bool:
    """Whether what lies in one's store pays for a card of the hand (Minecraft)."""
    return all(board["you"]["materials"][what] >= n for what, n in board["cards"][card]["cost"].items())


SAYS: dict[str, Says] = {
    "hearthstone": {
        "Burn The Field Marshal, and it gives 1 mana every turn.": lambda o: o.all("burn") and o.leads(lambda b, _: b["you"]["stones"] == o.you["stones"] + 1),
        "Burn another card, and you have 1 more mana every turn.": lambda o: o.all("burn") and o.leads(lambda b, _: b["you"]["mana_next_turn"] == o.you["mana_next_turn"] + 1),
        "Burn Banner Bearer, whose Glow gives your Retainers 1 more Attack.": lambda o: o.all("burn") and all(o.card(m)["glow"] == "Your Retainers have +1 Attack." for m in o.lit),
        "Burn Wandering Healer, whose Ember restores 3 health to your hero.": lambda o: o.all("burn") and all(o.card(m)["ember"] == "Restore 3 Health to your hero." for m in o.lit),
        "Spend that mana on one of the cards you kept.": lambda o: o.all("play") and all(m.placement == "table" for m in o.lit),
        "Spend that mana on your hero power.": lambda o: o.all("power"),
        "You have mana left, so play another card.": lambda o: o.all("play") and all(m.placement == "table" for m in o.lit),
        "You have mana left, so use your hero power.": lambda o: o.all("power"),
        "Attack their hero with {card}, because you win when its health is 0.": lambda o: o.all("attack") and all(o.foe["hero"] in m.targets for m in o.lit),
        "You burn or take back one card a turn, so end your turn.": _hearth_done,
        "Take {card} back, because it got 1 cheaper every turn.": lambda o: o.all("take") and all(o.card(m)["cost"] <= o.card(m)["printed_cost"] - 3 and o.then(m, "play") for m in o.lit),
        "Its mana is gone, so play {card} now.": lambda o: o.all("play"),
    },
    "kindling": {
        "Only creatures in front fight, so choose who goes there.": lambda o: o.all("open"),
        "Feed {you.front} a card, and the card's light stays in its cup.": lambda o: o.all("feed") and o.leads(lambda b, _: len(_front(b)["lights"]) > len(_front(o.board)["lights"])),
        "Its cups are not full yet, so feed {you.front} another card.": lambda o: o.all("feed") and not any(f["ready"] for f in _front(o.board)["can_become"]),
        "Its cups are full, so put {card} in its shadow.": lambda o: o.all("grow") and all(any(f["ready"] for f in o.card(m)["can_become"]) for m in o.lit),
        "First put another one in front.": lambda o: o.all("lay") and o.leads(lambda b, m: b["you"]["front"] == m.source),
        "Lay your creatures on the bench, because attacking ends your turn.": lambda o: o.all("lay"),
        "Attack, because whatever falls puts out candles on its side, and a side without candles loses.": lambda o: o.all("attack") and "lay" not in o.kinds,
        "What fell left a ghost, so feed it to one of yours.": lambda o: o.all("feed") and all(m.source in o.you["ghosts"] + o.foe["ghosts"] for m in o.lit),
        "Attack again, because what falls leaves a ghost.": lambda o: o.all("attack"),
    },
    "clankers": {
        "Build {card}, because you weld things onto a robot.": lambda o: o.all("build"),
        "Weld {card} on your robot, and it works at once.": lambda o: o.all("weld") and all(m.targets for m in o.lit),
        "Weld {card} over the gun, because what is outside is hit first.": lambda o: o.all("weld") and all(o.cards[m.targets[0]]["parts"] for m in o.lit),
        "They attack, so drag {card} in the way of one of theirs.": lambda o: o.all("block") and o.board["active"] == "foe",
        "They attack, so drag {card} in the way of one of theirs, or let them through.": lambda o: o.all("block") and "hold" in o.kinds and o.board["active"] == "foe",
        "Press the button, and they fight.": lambda o: o.all("hold") and o.board["active"] == "foe",
        "You can still pay for {card}, so weld it on too.": lambda o: o.all("weld") and o.leads(lambda b, _: b["you"]["compute"] <= o.you["compute"]),
        "You can still pay for {card}, so build it too.": lambda o: o.all("build"),
        "End your turn, and your robot can stand in their way.": lambda o: o.all("end") and any(o.cards[r]["may_block"] for r in o.you["robots"]),
        "Your robot has attacked and cannot stand in their way, so end your turn.": lambda o: o.all("end") and o.you["robots"] != [] and not any(o.cards[r]["may_block"] for r in o.you["robots"]),
        "What was shot off lies in the yard, so weld {card} on.": lambda o: o.all("yard") and all(m.source in o.board["yard"] for m in o.lit),
        "Press Attack, because what is shot off lies in the yard.": lambda o: o.all("fight"),
        "Drag {card} forward, to attack with it.": lambda o: o.all("send"),
        "Press Attack, because you win when nothing is left of their workshop.": lambda o: o.all("fight"),
    },
    "finance": {
        "Drag {card} onto the table, because you can borrow on each Trader.": lambda o: o.all("play") and o.leads(lambda b, m: m.source in b["you"]["floor"]),
        "Drag {card} onto the pump, and each Debt gives it 1 more Attack.": lambda o: o.all("borrow") and o.leads(lambda b, m: b["cards"][m.source]["attack"] > o.card(m)["attack"]),
        "A Debt gives you Cash too, so play {card} with it.": lambda o: o.all("play"),
        "End your turn, and pay today’s Rate for each Debt.": lambda o: o.all("end") and o.you["bill"] > 0 and o.leads(lambda b, _: b["you"]["capital"] == o.you["capital"] - o.you["bill"]),
        "End your turn, and your Traders can attack in the next.": lambda o: o.all("end") and o.you["bill"] == 0,
        "Press Attack, because you win when their Capital is 0.": lambda o: o.all("fight"),
        "Drag {card} forward into the street, to attack with it.": lambda o: o.all("send"),
        "Touch a red Debt to pay it back, before a day with a high Rate.": lambda o: o.all("repay"),
        "You cannot pay any back today, so end your turn.": lambda o: o.all("end") and "repay" not in o.kinds and o.you["debt"] > 0,
        "You owe nothing now, so drag {card} onto the pump once more.": lambda o: o.all("borrow") and o.you["debt"] == 0,
        "They attack, so drag {card} onto one of theirs to block it, or let it come.": lambda o: o.all("block") and o.board["active"] == "foe",
        "Your Trader blocks it, so press the button, and they strike.": lambda o: o.all("done") and "unblock" in o.kinds,
        "None of yours can block, so let it come.": lambda o: o.all("done") and "block" not in o.kinds,
    },
    "yugioh": {
        "Drag {card} onto the table, because only monsters attack.": lambda o: o.all("summon"),
        "Drag {card} onto the table, and your warriors grow stronger.": lambda o: o.all("play") and all(o.card(m)["name"] == "The A. Forces" for m in o.lit),
        "You can summon only once a turn, so end your turn.": lambda o: o.all("end") and "summon" not in o.kinds,
        "Lay {card} face-down, and you can use it in their turn.": lambda o: o.all("set") and all(o.card(m)["kind"] == "trap" for m in o.lit),
        "Summon {card} too, because you may summon once a turn.": lambda o: o.all("summon"),
        "No monster is in the way, so drag {card} onto their life points.": lambda o: o.all("attack") and o.hits(),
        "Drag {card} onto their monster, and the weaker one is destroyed.": lambda o: o.all("attack") and not o.hits(),
        "Summon {card} first, then attack.": lambda o: o.all("summon"),
        "Touch their face-down card and say what it is, because a right guess destroys it.": lambda o: o.all("guess"),
        "Drag {card} onto their life points, because you win when none are left.": lambda o: o.all("attack") and o.hits(),
        "Drag {card} onto their monster, and the way to their life points gets free.": lambda o: o.all("attack") and not o.hits(),
        "Take the monster you want to summon next.": lambda o: o.all("pick"),
        "You can keep six cards, so throw away the one you need least.": lambda o: o.all("pick") and o.you["hand_size"] > 6,
        "Use {card} against this, or let it happen.": lambda o: o.all("answer") and "pass" in o.kinds,
    },
    "pokemon": {
        "Choose {card} to fight first, and it stands in front.": lambda o: o.all("pick") and all(m.placement == "active" for m in o.lit),
        "Give {you.active} an Energy card, which you may do once each turn.": lambda o: o.all("energy") and all(o.you["active"] in m.targets for m in o.lit),
        "Your other Pokémon wait on the Bench, so put {card} there.": lambda o: o.all("pick") and all(m.placement == "bench" for m in o.lit),
        "Press Ready, and the match begins.": lambda o: o.all("stop") and o.board["phase"] == "setup",
        "Touch the red Ability of {card}, which puts two Pokémon onto your Bench.": lambda o: o.all("ability") and "up to 2 Basic" in o.card(o.lit[0])["ability"]["text"],
        "Energy stays on a Pokémon, so give {you.active} another one this turn.": lambda o: o.all("energy") and all(o.you["active"] in m.targets for m in o.lit),
        "Play {card}, which looks for Energy in your deck for your Bench.": lambda o: o.all("play") and all("Energy" in o.card(m)["text"] and "Benched" in o.card(m)["text"] for m in o.lit),
        "Drag the attack of {you.active} onto their Pokémon last, because it ends your turn.": lambda o: o.all("attack") and all(m.source == o.you["active"] for m in o.lit),
        "An attack needs all its Energy first, so give {you.active} one more.": lambda o: o.all("energy") and "attack" not in o.kinds,
        "You took a Prize card for the Knock Out, and with six of them you win.": lambda o: o.you["prizes_taken"] >= 1,
        "A Knock Out gives you a Prize card, and with six of them you win.": lambda o: o.you["prizes_taken"] == 0,
        "Choose who begins, because whoever does cannot attack at once.": lambda o: {m.label for m in o.lit} == {"Go first", "Go second"},
        "Touch a Pokémon on your Bench to give it the Energy, then press Attach.": lambda o: o.all("pick") and all(set(m.targets) <= {*o.you["bench"]} for m in o.lit),
        "Take two, and they come straight to your Bench.": lambda o: o.board["ask"]["source"] == "Tandem Unit",
    },
    "depths": {
        "A shadow is a boat of theirs, so touch one and spend Sonar to see it.": lambda o: o.all("look") and not any(o.cards[m.targets[0]]["seen"] for m in o.lit),
        "Drag {card} onto a boat you see, and you win when their Flagship sinks.": lambda o: o.all("fire") and all(o.cards[m.targets[0]]["seen"] for m in o.lit),
        "You see none of their boats now, so spend Sonar on a shadow.": lambda o: o.all("look") and "fire" not in o.kinds,
        "They see a boat that has fired, so drag {card} deeper to hide.": lambda o: o.all("dive") and all(o.card(m)["they_know_it"] for m in o.lit) and o.leads(lambda b, m: b["cards"][m.source]["depth"] > o.card(m)["depth"]),
        "Launch {card} as deep as your Flagship, where it can take a hit for it.": lambda o: o.all("launch") and o.leads(lambda b, m: b["cards"][m.source]["depth"] == b["cards"][b["you"]["flagship"]]["depth"] and b["cards"][m.source]["loaded"]),
        "They fire, so let {card} take the hit and fire back.": lambda o: o.all("guard") and o.board["active"] == "foe",
        "They fire and no boat of yours can step in, so let it hit.": lambda o: o.all("let") and "guard" not in o.kinds,
        "Do anything else you like, then end your turn.": lambda o: "end" in o.kinds,
    },
    "cats": {
        "The next step comes in another round.": lambda o: False,
        "Their cat is hidden, but {card} wins for sure, so answer with it.": lambda o: o.all("answer") and o.board["trick"]["covered"] and all(all(w for *_, w in o.board["bets"][m.source]["rivals"]) for m in o.lit),
        "Their cat is hidden, so answer with a cat you do not mind losing.": lambda o: o.all("answer") and o.board["trick"]["covered"],
        "The smaller number wins this time, so answer with {card}.": lambda o: o.all("answer") and all(o.wins(m) for m in o.lit),
        "They played first, so answer with {card}, who takes both cats home.": lambda o: o.all("answer") and o.both(),
        "They played first, so answer with {card}, because the bigger number takes both cats home.": lambda o: o.all("answer") and o.both(),
        "They played first, so answer with {card}, who has the bigger number.": lambda o: o.all("answer") and all(o.wins(m) for m in o.lit),
        "None of your cats can win this, so answer with one you do not mind losing.": lambda o: o.all("answer") and not any(o.wins(m) for m in o.open),
        "They played first, so answer with any cat you like.": lambda o: o.all("answer") and o.board["leader"] == "foe",
        "Your cat has a power, so choose what it does.": lambda o: not o.kinds & {"lead", "answer"},
        "Play {card} for the couch, because the bigger number wins.": lambda o: o.all("lead") and all(o.card(m)["breed"] != "scrappy" and m.placement == "couch" for m in o.lit),
        "Now you play first, so play {card} for the couch, which makes your other cats better.": lambda o: o.all("lead") and o.board["leader"] == "you" and all(m.placement == "couch" for m in o.lit),
        "Play {card} for the sunbeam, where each cat gives {you.sun_each} points.": lambda o: o.all("lead") and all(m.placement == "sunbeam" for m in o.lit),
        "Play {card} for the bowl, where each cat gives 3 points but too many get sick.": lambda o: o.all("lead") and o.you["bowl_each"] == 3 and not o.you["sick"] and all(m.placement == "bowl" for m in o.lit),
        "Play any cat you like, for any place you like.": lambda o: o.all("lead"),
        "After ten rounds the house with more points wins, so play on as you like.": lambda o: o.board["rounds"] == 10,
    },
    "scp": {
        "Each turn you have three matches, so play {card}, who can break a door.": lambda o: o.all("play") and all(o.card(m)["name"] == "Agent No-Name" for m in o.lit),
        "Carry a match to a cell to break in, though its card may be a lie.": lambda o: o.all("run") and all(m.placement.startswith("cell/") for m in o.lit),
        "The door is closed, so let {card} break it, for money.": lambda o: o.all("break") and o.leads(lambda b, _: b["you"]["money"] + (b["run"] or {"purse": 0})["purse"] < o.you["money"] + o.board["run"]["purse"]),
        "Open the cell, for a monster to steal or a lie.": lambda o: o.all("open") and "break" not in o.kinds,
        "The guards’ hand lies here, so look at a card of it.": lambda o: o.all("open") and o.board["run"]["office"],
        "You cannot pay for this one, so turn back.": lambda o: o.all("back") and not o.kinds & {"break", "open"},
        "Break in again, because 9 points win the match.": lambda o: o.all("run") and all(m.placement.startswith("cell/") for m in o.lit),
        "That was a lie, which burned your cards, so draw one, because without cards you lose.": lambda o: o.all("draw") and o.lied(),
        "That was a lie, which burned your cards, so end your turn and then draw.": lambda o: o.all("end_turn") and o.lied(),
    },
    "draft": {
        "Drag a land onto the table, because lands pay for your cards.": lambda o: o.all("land") and {m.source for m in o.lit} == {*o.you["first_lands"]},
        "Keep this hand if two or more of its cards are lands.": lambda o: o.all("keep"),
        "Drag {card} onto the table, and your lands pay for it.": lambda o: o.all("cast") and o.body(),
        "Play a land first, because you may play one each turn.": lambda o: o.all("land") and o.you["land_drop"],
        "Your lands cannot pay for a creature yet, so end your turn.": lambda o: o.all("end") and not any(m.kind == "cast" and m.source in o.you["bodies"] for m in o.open),
        "New creatures attack from your next turn on, so end your turn.": lambda o: o.all("end") and "land" not in o.kinds and o.you["creatures"] != [],
        "Press Attack, because you win when their life is 0.": lambda o: o.all("attack"),
        "Drag {card} to the middle, and it is ready to attack.": lambda o: o.all("send"),
        "Drag {card} onto the table, and it can attack from your next turn on.": lambda o: o.all("cast") and o.body() and o.board["active"] == "you",
        "Drag {card} onto the table, and it can block in their next turn.": lambda o: o.all("cast") and o.body() and o.board["active"] == "you",
        "They attack, so drag {card} onto theirs to block it, or press No blocks.": lambda o: o.all("guard") and "block" in o.kinds,
        "Press Block, and they fight.": lambda o: o.all("block") and "unguard" in o.kinds,
        "Answer their card with one of yours, or let it happen.": lambda o: o.all("pass") and "cast" in o.kinds | {m.kind for m in o.open if m.kind == "act"} | {"cast"},
        "You could still play something now, or press Go on.": lambda o: o.all("pass"),
    },
    "mtg": {
        "Drag a land onto the table, because lands pay for your cards.": lambda o: o.all("land"),
        "Drag {card} onto the table, and your land pays for it.": lambda o: o.all("cast") and o.body(),
        "New creatures attack from your next turn on, so end your turn.": lambda o: o.all("end") and "land" not in o.kinds and o.you["creatures"] != [],
        "Press Attack, because you win when their life is 0.": lambda o: o.all("attack"),
        "Play a land first, because you may play one each turn.": lambda o: o.all("land") and o.you["land_drop"],
        "Drag {card} to the middle, and it is ready to attack.": lambda o: o.all("send"),
        "They attack, so drag {card} onto theirs to block it, or press No blocks.": lambda o: o.all("guard") and "block" in o.kinds,
        "Cast {card} too, because it can block in their turn.": lambda o: o.all("cast") and o.body() and o.board["active"] == "you",
        "Shock works in their turn too, so drag it onto their creature.": lambda o: o.all("cast") and all(o.card(m)["name"] == "Shock" and set(m.targets) <= {*o.foe["creatures"]} for m in o.lit) and o.board["active"] == "foe",
        "Choose what you are asked for.": lambda o: not o.kinds & {"end", "pass"},
        "Drag {card} onto the table, and it can block in their next turn.": lambda o: o.all("cast") and o.body() and o.board["active"] == "you",
        "Press Attack, or take your creatures back.": lambda o: o.all("attack") and "home" in o.kinds,
        "Attack again, or end your turn and keep them home to block.": lambda o: {m.kind for m in o.lit} == {"send", "end"},
        "Do anything else you like, then end your turn.": lambda o: "end" in o.kinds,
        "Save Shock for their turn, and end yours.": lambda o: o.all("end") and any(m.kind == "cast" and o.card(m)["name"] == "Shock" for m in o.open),
        "Press Block, and they fight.": lambda o: o.all("block") and "unguard" in o.kinds,
        "Answer their card with one of yours, or let it happen.": lambda o: o.all("pass") and o.board["stack"] != [],
        "You could still play something now, or press Go on.": lambda o: o.all("pass"),
    },
    "minecraft": {
        "Drag yourself to the forest, to dig there for wood.": lambda o: o.all("mine") and o.leads(lambda b, _: b["you"]["materials"]["wood"] > o.you["materials"]["wood"]),
        "Monsters need a dark place, so put {card} in the cave.": lambda o: o.all("play") and o.monster() and not o.board["lanes"][2]["lit"],
        "You can still pay for {card}, so put it in the cave.": lambda o: o.all("play") and o.monster() and not o.board["lanes"][2]["lit"],
        "Attack with {card}, because their Bed is gone and they fall at 0 health.": lambda o: o.all("strike") and not any(o.cards[s["piece"]]["name"] == "Bed" for s in o.foe["base"] if s["piece"]),
        "Attack with {card}, because they fall at 0 health, though their Bed saves them once.": lambda o: o.all("strike") and any(o.cards[s["piece"]]["name"] == "Bed" for s in o.foe["base"] if s["piece"]),
        "New monsters act next turn, so end this one when you like.": lambda o: o.all("end_turn") and "strike" not in o.kinds and any(o.cards[m]["came_this_turn"] for lane in o.board["lanes"] for m in lane["you"]["mobs"]),
        "Monsters come at night, so light your base with a Torch.": lambda o: o.all("craft") and o.board["clock"]["now"] == "day",
        "It is dark now, so light your own base with a Torch.": lambda o: o.all("craft") and o.board["clock"]["now"] == "night",
        "A Torch is made of wood, so dig in the forest.": lambda o: o.all("mine") and o.you["materials"]["wood"] < o.you["crafts"]["torch"]["wood"] and o.leads(lambda b, _: b["you"]["materials"]["wood"] > o.you["materials"]["wood"]),
        "It is night, so put {card} right into their base.": lambda o: o.all("play") and o.monster() and o.board["clock"]["now"] == "night" and all(m.placement.startswith("foe") for m in o.lit),
        "Dig {you.tonight.where}, so that you can pay for {you.tonight.card}.": lambda o: o.all("mine") and o.leads(lambda b, _: _pays(b, o.you["tonight"]["card"])),
        "You can pay for {you.tonight.card} at night, so end your turn when you like.": lambda o: o.all("end_turn") and _pays(o.board, o.you["tonight"]["card"]) and o.board["clock"]["now"] == "day",
    },
}


@pytest.mark.parametrize("game", SAYS)
def test_every_line_has_its_claim(game):
    lesson = lesson_play.lesson_of(game)
    told = [t for step in lesson["steps"] for t in (step, *step.get("else", []))] + lesson.get("else", [])
    assert {t["say"] for t in told} | {lesson["later"]} == {*SAYS[game], *(ANYTHING if lesson["later"] in ANYTHING else {})}


@pytest.mark.parametrize("game", SAYS)
def test_every_line_is_true_where_it_stands(game):
    claims = {line: (re.compile(re.sub(r"\\\{.+?\\\}", ".+", re.escape(line))), claim) for line, claim in {**SAYS[game], **ANYTHING, lesson_play.ASKED: lambda o: not any(m.kind.startswith("end") for m in o.open)}.items()}
    said: set[str] = set()
    for person in range(PEOPLE):
        rng = random.Random(person)

        def sense(match: Match, lit: list[Any], told: str) -> Any:
            over = Over(match, lit)
            line, claim = next((line, claim) for line, (reads, claim) in claims.items() if reads.fullmatch(told))
            said.add(line)
            assert claim(over), (told, [m.label for m in lit][:6], [m.label for m in over.open][:12])
            return rng.choice(over.open) if rng.random() < STRAY else None

        lesson_play.play(game, "regular", None if person % 2 else 100 + person, choose=rng.choice, sense=sense)
    assert len(said) >= 0.5 * len(claims), said
