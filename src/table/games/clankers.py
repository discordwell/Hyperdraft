"""Clankers on the table: two workshops, the robots each has built layer by layer, and one yard of parts between them."""
from __future__ import annotations

import random
import re
import time
from dataclasses import replace
from typing import Any, Optional, Sequence

from src.ai.clankers import registry
from src.ai.clankers.bot import GUIDE, QUICKER, QUICKEST, Bot, Level, opened, play_on, tried
from src.ai.clankers.port import HAND, PORT, SEATS, SEND_ALL, ClankersGame
from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action
from src.engine import clankers_core as C
from src.table import telling
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.sides import across

#: what of the board follows from the rest: an AI is not told when it changes
UNSAID = frozenset({
    "cost_on", "cost_alone", "cost_by", "turns_begun", "this_turn", "library", "workshop_if_they_all_strike_back", "called", "on", "layer", "outermost",
    "mounts", "parts", "chassis_power", "chassis_body", "chassis_full_body", "power_from_others", "power_this_turn_only", "may_attack",
    "why_it_may_not_attack", "may_attack_next_turn", "may_block", "built_this_turn", "sent", "can_do", "paid", "cost_again", "asks_next", "number_now", "did_most", "workshop_below",
    "for_all", "new_robots_attack_at_once_by"})
#: Who plays a guest's line on for both sides, and who does once the floors are crowded. Without looking for a win when the
#: workshop is nearly in reach they overlooked four of nine, and a line read "WINS 100%" before the turn that lost the match.
PLAYER, IN_A_CROWD = replace(QUICKER, sure=600, near=8.0), replace(QUICKEST, sure=600, near=8.0)
#: What a number of a workshop that lies ahead hangs on, in the words of the page (`said.json`) and of who asks in text.
AHEAD = {"open": "If nobody blocks, this workshop {left}.",
         "best": "With the best they can put in the way {left} are left.",
         "end": "At the end of this turn, with all that fires then, this workshop {left}.",
         "stands": "As the attack stands, {what}.",
         "through": "What is left of the hit goes on into the workshop.",
         "doubled": "What gets through counts double, because of {card}: {n} for the workshop."}
#: And what the other side's next turn may leave, for who plays in text. The page does not say it: beside one's own attack it was read as what the attack costs (2026-12-29).
NEXT_TURN = {"back": "If all of them attack next turn and your ready robots block, this workshop {left}. What they play first is not counted.",
             "dash": "Their {card} lets a robot attack the turn it is built, so nobody can tell what their next turn leaves of this workshop."}
#: What a program says that changes a whole side: by that, and by what it costs, the page knows for whom the whole hall stirs (2026-12-24).
FOR_ALL = re.compile(r"\b(every robot|your (other )?robots|every part)\b", re.I)
#: The five cards that make a deck, its face in the middle: they come forward on the door.
FIVES = {"forge": ("Modular Railgun", "Forge-Cannon", "Heavy Assembly", "Apex Coilgun", "Big Swing"),
         "ethos": ("Heuristic Lance", "Loop Engine", "Subroutine Core", "Reroute Power", "Subroutine Cascade"),
         "mirth": ("Joybuzzer", "Crowd Marcher", "Hum-Swarm Alpha", "Skitterswarm", "Swarm Surge"),
         "bulwark": ("Riot Mortar", "Embankment", "Vault Chassis", "Workshop Sprinkler", "Repair Subroutine")}
PAINTED = {"Affection Module": "affectionexe_add_on", "Maintenance Frame": "bulwark_frame", "Forge Stoke": "forge_stoke_furnace", "Big Swing": "big_swing_sky"}  # the paintings that are not called what their card is


def picture(name: str) -> str:
    file = PAINTED.get(name) or re.sub(r"[^\w]+|_+", "_", name.lower().replace("'", "")).strip("_")
    return f"/api/pic/clankers/CLAN/{file}.png"


class Clankers(TableGame):
    id, name, port, hand = "clankers", "Clankers", PORT, HAND
    passing = {"State.log": []}

    def decks(self) -> list[Deck]:
        return [Deck(d.id, d.name, d.line, art=picture(d.face), makes=tuple(picture(n) for n in FIVES[d.id])) for d in C.decks().values()]

    def first_match(self) -> tuple[str, str]:
        return "forge", "mirth"  # the even one, on Regular (49 of 100) and on Hard (54)

    def printed(self) -> dict[str, Any]:
        return C.catalog()

    def turn_name(self, board: dict[str, Any]) -> str:
        return f"Turn {(board['turn'] + 1) // 2}"  # the rules count both sides' turns

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def heard(self, game: ClankersGame, action: Action) -> str:
        """The other side does not hear which card of the opening hand goes back, and what is "their" to the one is "your" to it."""
        return "Puts a card back under the deck" if action.kind == "back under" else re.sub(r"\b[Tt]heirs?\b|\b[Yy]ours?\b", _turned, action.label)

    def guessed(self, game: ClankersGame, action: Action) -> str:
        return self.heard(game, action)

    def changes(self, before: dict[str, Any], after: dict[str, Any]) -> list[str]:
        return telling.changes(before, after, UNSAID)

    def library(self, game: ClankersGame, seat: str) -> list[str]:
        s = game.state
        return [s.names[x].name for x in s.seats[SEATS.index(seat)].lib]

    # ── what a seat sees ────────────────────────────────────────────────────

    def board(self, game: ClankersGame, seat: str) -> dict[str, Any]:
        s, me = game.state, SEATS.index(seat)
        who = C.to_move(s)
        cards: dict[str, Any] = {}
        side_of = {me: "you", 1 - me: "foe"}

        def worded(text: str, i: Optional[int]) -> dict[str, Any]:
            """A card's words as they are printed; and with a card of theirs also turned to who reads them across the yard."""
            return {"text": text} | ({"across": turned} if i == 1 - me and (turned := across(text)) else {})

        def printed(c: C.Card, i: Optional[int]) -> dict[str, Any]:
            """``i``: the seat it speaks for; nobody's in the yard."""
            told = {"name": c.name, "kind": c.kind, **worded(C.says(c), i), "art": picture(c.name), "printed_cost": c.cost}
            if c.kind == C.PROGRAM and c.cost > 1 and FOR_ALL.search(C.says(c)):
                told["for_all"] = True
            if c.kind == C.CHASSIS:
                told["mounts"] = c.mounts
            if c.kind in C.PARTS:
                told |= {"takes_mounts": c.size, "drone": c.drone}
            if "water" in c.on:
                told["water"] = c.on["water"]
            return told

        def costs(c: C.Card, i: int, yard: bool = False) -> dict[str, Any]:
            """What a card costs seat ``i`` now, and of a part on each robot it can go on: the least of it stands on the card, for
            that is what is paid there. Beside a Salvager-7 parts in the yard said 1 and cost nothing (2026-12-24)."""
            on = [(C.price(s, i, c, r, yard=yard), r) for _, r in C.weld_targets(s, i, c)] if c.kind in C.PARTS else []
            n, r = min(on, key=lambda x: x[0], default=(C.price(s, i, c, yard=yard), None))
            told: dict[str, Any] = {"cost_on": {r.id: n for n, r in on}} if c.kind in C.PARTS else {}
            if c.drone and not yard:  # with no robot to climb on it is built alone
                told["cost_alone"] = C.price(s, i, c, alone=True)
                n = min(n, told["cost_alone"]) if on else told["cost_alone"]
            if by := C.price_by(s, i, c, r, yard):
                told["cost_by"] = [[card.name, side_of[1 - i if "their_prices" in card.on else i], n] for card, n in by]
            return told | {"cost": n}

        def number(c: C.Card, i: int) -> dict[str, int]:
            """How large what a program does is now, where that grows with those run before it this turn."""
            return {"number_now": c.on["number"](s.seats[i].programs + 1)} if "number" in c.on else {}

        def in_hand(x: str, i: int) -> str:
            c = s.names[x]
            cards[x] = printed(c, i) | costs(c, i) | ({"power": c.power, "body": c.body} if c.kind in (C.CHASSIS, *C.PARTS) else {}) | number(c, i)
            return x

        def acts(c: C.Card, r: Optional[C.Robot], p: Optional[C.Piece], i: int) -> list[dict[str, Any]]:
            return [{"words": a.words, "cost": a.cost, "exhausts": a.exhaust, "done_this_turn": (p if p is not None else r).used}
                    for a in c.acts]

        def part(p: C.Piece, layer: Optional[int] = None, r: Optional[C.Robot] = None, i: Optional[int] = None) -> str:
            c = p.card
            told = printed(c, 1 - i if i is not None and c.on.get("shuts") else i) | {  # what is welded on across the yard speaks for who welded it
                "power": c.power + p.plus, "body": p.body, "full_body": c.body + p.extra}
            if r is not None:
                told |= {"on": r.id, "layer": layer, "outermost": layer == len(r.parts)}
            if c.acts:
                told["can_do"] = acts(c, r, p, i)
            if i == s.active and C.waits(c, r, p):
                told["not_yet_this_turn"] = True
            cards[p.id] = told
            return p.id

        def robot(r: C.Robot, i: int, power: int) -> str:
            c, why = r.card, C.why_no_attack(s, r) if i == s.active else None
            layers = [part(p, n, r, i) for n, p in enumerate(r.parts, 1)]
            own = c.power + r.plus + (c.on["power"](s, i, r, None) if "power" in c.on else 0)
            told = printed(c, i) | {
                "called": C.name_of(s, r), "side": side_of[i], "power": power, "body": C.body(r),
                "chassis_power": own, "chassis_body": r.body, "chassis_full_body": c.body + r.extra,
                "power_from_others": power - own - r.turn - sum(p.card.power + p.plus for p in r.parts),
                "power_this_turn_only": r.turn, "parts": layers,
                "mounts": C.mounts(r) if c.kind == C.CHASSIS else 0, "free_mounts": C.free_mounts(r) if c.kind == C.CHASSIS else 0,
                "ready": r.ready, "built_this_turn": r.fresh and s.active == i, "stays_exhausted_next_turn": r.stuck,
                "stays_exhausted_this_turn": not r.ready and r.id in s.kept,
                "may_attack": i == s.active and why is None and not s.fought, "why_it_may_not_attack": why,
                "may_attack_next_turn": not (r.stuck or C.flag(r, "rooted") or C.shut(r)),
                "may_block": C.why_no_block(r) is None, "held_by": C.shut(r), "sent": r.id in s.sent,
                "hits_smaller_by": c.hard + sum(p.card.hard for p in r.parts), "hits_the_chassis_first": C.flag(r, "needle"), "out_of_reach": C.flag_on(r, "sealed")}
            if c.acts:
                told["can_do"] = acts(c, r, None, i)
            if i == s.active and C.waits(c, r, None):
                told["not_yet_this_turn"] = True
            cards[r.id] = told
            return r.id

        def side(i: int) -> dict[str, Any]:
            x, own = s.seats[i], i == me
            core = f"core_{SEATS[i]}"
            cards[core] = {"name": x.core.name, "kind": C.CORE, **worded(x.core.text, i), "art": picture(x.core.name)}
            for m in x.machines:
                cards[m.id] = printed(m.card, i) | ({"can_do": acts(m.card, None, m, i)} if m.card.acts else {}) | (
                    {"water": C.water(m)} if "water" in m.card.on else {})
            again = next((a for c, *_ in C.sources(s, i) for a in c.acts if a.price), None) if i == s.active else None
            for p in x.spent:
                cards[p] = printed(c := s.names[p], i)
                if again:  # somebody can run it once more: what that costs, and how large what it does is by now
                    cards[p] |= {"cost_again": again.price(s, i, p), "asks_next": c.needs is not None} | number(c, i)
            own_turns = (s.turn + (1 if i == 0 else 0)) // 2
            coming = i + 1 if s.phase == "mulligan" else s.turn + 1 if s.active != i else s.turn + 2
            return {
                "id": SEATS[i], "core": core, "workshop": max(0, x.life), "workshop_below": min(0, x.life), "workshop_when_whole": C.WORKSHOP,
                "turns_begun": own_turns, "compute": x.compute if s.active == i else 0,
                "compute_next_turn": C.compute_on(coming) + x.bonus,
                "hand": [in_hand(c, i) for c in x.hand if own or c in x.known], "hand_size": len(x.hand),
                "library": len(x.lib), "robots": [robot(r, i, n) for r, n in zip(x.floor, C.powers(s, i))],
                "machines": [m.id for m in x.machines], "programs_run": list(x.spent),
                "new_robots_attack_at_once_by": woke.name if i != s.active and (woke := C.wakes_new(s, i)) else None,
                "this_turn": {"built": x.built, "welded": x.welded, "programs": x.programs} if s.active == i else None,
                "workshop_if_they_all_strike_back":
                    C.turn_ended(C.their_answer(s), to_the_end=True).seats[i].life if s.active == i and s.phase == "main" else None}

        you, foe = side(me), side(1 - me)
        # The tutorial asks: which of these robots carry a part, and how many could stand in the way of an attack.
        you |= {"armed": [r.id for r in s.seats[me].floor if r.parts], "guards": sum(C.why_no_block(r) is None for r in s.seats[me].floor)}
        for p in s.yard:
            cards[part(p)] |= costs(p.card, me, yard=True)
        if s.paid and s.paid[0] in cards:
            cards[s.paid[0]]["paid"] = s.paid[1]
        q = s.asks[0] if s.asks and s.phase != "over" else None

        def did_most() -> Optional[dict[str, Any]]:
            """Who took most off the workshop that came down, how many of that name they were, the card that is shown for it, and how
            much. Of two alike it is not said which: "Subroutine Core 1 did 38"."""
            did = C.did_most(s)
            if did is None or did[0] == "overtime":
                return did and {"name": "Overtime", "of": 1, "shown": None, "amount": did[2]}
            (name, by, n, of), i = did, s.winner
            wearer = next((r for r in s.seats[i].floor if by in (r.id, *(p.id for p in r.parts)) or not by and name in [r.card.name, *(p.card.name for p in r.parts)]), None)
            shown = wearer.id if wearer else f"core_{SEATS[i]}" if name == s.seats[i].core.name else f"did_{by}"
            if shown not in cards:  # it broke on the way
                if by:
                    robot(C.Robot(shown, C.card(name)), i, C.card(name).power)
                else:
                    cards[shown] = printed(C.card(name), i)
            return {"name": name, "of": of, "shown": shown, "amount": n}

        return {
            "turn": s.turn, "active": side_of[s.active], "to_move": None if who is None else side_of[who[0]],
            "phase": "over" if who is None else "question" if who[1] == "choice" else "blocks" if who[1] == "block" else
                     "mulligan" if who[1] == "mulligan" else
                     "attacking" if s.sent else "attacked" if s.fought else "building",
            "overtime": {"from_turn": C.OVERTIME, "turns_until": max(0, C.OVERTIME - s.turn),
                         "next_loss": C.overtime(s.turn + 1)},
            "you": you, "foe": foe, "did_most": did_most() if s.phase == "over" else None, "yard": [p.id for p in s.yard], "yard_price": C.YARD_PRICE,
            "attack": _lanes(s, side_of) if s.sent and who is not None else None,
            "question": {"side": side_of[q.seat], "by": q.by, "words": C.ASKS[q.key].words} if q else None,
            "cards": cards}

    def tell(self, board: dict[str, Any]) -> str:
        return _told(board)

    # ── what happened inside a move ─────────────────────────────────────────

    def beats(self, before: ClankersGame, after: ClankersGame, action: Action, seat: str) -> list[dict[str, Any]]:
        """The rules' own log of the move, in order, sides as ``seat`` sees them. Two robots that trade hits are one beat,
        "clash", with what each lost and what went through. The parts one hit takes off a robot are one, and what is left of
        a card's hit and goes on into the workshop says so."""
        out: list[dict[str, Any]] = []
        lane: Optional[dict[str, Any]] = None
        for event in after.state.log or ():
            told = {k: v for k, v in event.items() if k != "seat" and v is not None}
            if "seat" in event:
                told["side"] = "you" if event["seat"] == seat else "foe"
            if told["what"] == "clash":
                lane = told | {"off": [], "through": 0}
                out.append(lane)
            elif lane and told["what"] == "off" and told["robot"] in (lane["attacker"], lane["blocker"]):
                lane["off"].append(told["part"])
            elif lane and told["what"] == "hit" and told["robot"] in (lane["attacker"], lane["blocker"]):
                lane["arrives" if told["robot"] == lane["blocker"] else "arrives_back"] = told["arrives"]
                if "stops" in told:
                    lane["stops" if told["robot"] == lane["blocker"] else "stops_back"] = told["stops"]
            elif lane and told["what"] == "workshop" and told.get("by") == lane["attacker"]:
                lane["through"], lane["side"] = told["amount"], told["side"]
            else:
                lane, last = None, out[-1] if out else {}
                if told["what"] == "off" == last.get("what") and told["robot"] == last["robot"]:
                    last["off"].append(told["part"])
                    continue
                if told["what"] == "off":
                    told["off"] = [told["part"]]
                elif told["what"] == "workshop" and last.get("what") == "hit" and told.get("by") and told["by"] == last.get("by"):
                    told["goes_on"] = True
                out.append(told)
        return out

    # ── what an AI at the table asks of our search ──────────────────────────

    def lines(self, game: ClankersGame, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        world, bot = self._advised(game, seat, seed)
        return list(dict.fromkeys(line for x in bot.lines(world.state, 6) if (line := self._spelled(world, seat, x))))

    def sure(self, game: ClankersGame, seat: str, seconds: float, seed: int) -> tuple[Action, ...]:
        world, bot = self._advised(game, seat, seed)
        return self._spelled(world, seat, bot.sure(world.state))

    def _advised(self, game: ClankersGame, seat: str, seed: int) -> tuple[ClankersGame, Bot]:
        """A deal of what ``seat`` cannot see, and the bot that looks at it, for no longer than Hard would."""
        bot = Bot(seat, GUIDE, random.Random(seed))
        bot.clock = time.monotonic
        return fork_for_seat(game, seat, PORT, random.Random(seed)), bot

    def _spelled(self, world: ClankersGame, seat: str, line: Sequence[str]) -> tuple[Action, ...]:
        """A line of the bot's in the moves of the person's port, up to the first that turns something up."""
        then, moves = world.copied(), []
        for m in line:
            d = HAND.decision(then)  # of two cards alike the bots' port lists one, and a line may use both
            move = next((a for a in HAND.legal(then, d) if a.id == m and not a.disabled_reason), None) if d and d.seat == seat else None
            if move is None:
                break
            moves.append(move)
            if move.chance or not HAND.apply(then, move).ok:
                break
        return tuple(moves)

    def play_out(self, game: ClankersGame, seat: str, seed: int) -> float:
        """The chance of ``seat`` once a quick player has gone on for both for some turns. To the end of the match it told the
        better line less often."""
        return play_on(game.state, SEATS.index(seat), random.Random(seed), *_played_on(game.state))

    def try_line(self, game: ClankersGame, seat: str, line: Sequence[Action], seed: int) -> float:
        moves = [a.id for a in line]
        if SEND_ALL in moves:  # a move of the person's port alone
            return super().try_line(game, seat, line, seed)
        weigh = opened if game.state.phase == "mulligan" else tried
        return weigh(game.state, SEATS.index(seat), moves, seed, *_played_on(game.state))


def _played_on(s: C.State) -> tuple[int, Level]:
    """Up to which turn a guest's line is played on before it is judged, and who plays both sides. Farther and better tells a
    little more, but takes 20 to 100 ms once the floors fill: on a busy machine a line then got three tries."""
    robots = len(s.seats[0].floor) + len(s.seats[1].floor)
    ahead = 6 if s.phase == "mulligan" else 4 if robots < 3 else 2
    return s.turn + ahead, PLAYER if robots < 10 else IN_A_CROWD


def _turned(whose: re.Match) -> str:
    word = whose[0]
    return word.replace("their", "your").replace("Their", "Your") if word[0] in "tT" else word.replace("your", "their").replace("Your", "Their")


def _at_most(s: C.State, open_: int) -> tuple[int, list[str]]:
    """What is left of the workshop under attack if its side stands in the way as well as it can, and who does; ``open_``: if nobody does."""
    before = C.clone(s)
    C.fight(before)
    if before.phase != "block":
        return open_, []
    side = 1 - s.active

    def left(blocks: dict[str, str]) -> int:
        then = C.clone(before)
        then.blocks = blocks
        C.hold(then)
        return then.seats[side].life

    keeps = {x: {b.id: n for b in before.seats[side].floor if C.can_block(before, side, b, C.find(before, x)[1]) and (n := left({x: b.id}) - open_) > 0} for x in before.sent}
    best: dict[frozenset[str], tuple[int, dict[str, str]]] = {frozenset(): (0, {})}  # by who of theirs is taken: the most that is kept, and how
    for x, by in keeps.items():
        for taken, (n, blocks) in sorted(best.items(), key=lambda one: -one[1][0])[:64]:
            for b, more in by.items():
                if b not in taken and n + more > best.get(taken | {b}, (-1, {}))[0]:
                    best[taken | {b}] = n + more, {**blocks, x: b}
    most, blocks = max(((left(blocks), blocks) for _, blocks in sorted(best.values(), key=lambda one: -one[0])[:3]), key=lambda one: one[0])
    return (most, list(blocks.values())) if most > open_ else (open_, [])


def _lanes(s: C.State, side_of: dict[int, str]) -> dict[str, Any]:
    """The attack under way and what it does as the blocks stand now, fought out in a copy. What is left of the workshop goes below
    nothing: by so much it is lost, and each block is seen to bring it nearer (critic-13b, 2026-12-24)."""
    then, hits = C.forecast(s), C.hits_for(s)
    through: dict[str, int] = {}
    for e in then.log:
        if e["what"] == "workshop" and e.get("by"):
            through[e["by"]] = through.get(e["by"], 0) + e["amount"]
    after = {r.id: r for _, r in C.robots(then)}

    def loses(x: Optional[str]) -> dict[str, Any]:
        if x is None:
            return {"breaks": False, "loses": [], "left": None, "parts": {}}
        r, still = C.find(s, x)[1], after.get(x)
        left, had = {p.id for p in still.parts} if still else set(), {p.id: p.body for p in r.parts}
        return {"breaks": still is None, "loses": [p.id for p in reversed(r.parts) if p.id not in left],
                "left": C.body(still) if still else 0,
                "parts": {p.id: p.body for p in still.parts if p.body != had.get(p.id)} if still else {}}

    lanes = []
    for x in s.sent:
        b = s.blocks.get(x)
        mine, theirs = loses(x), loses(b)
        lanes.append({"attacker": x, "blocker": b, "through": through.get(x, 0), "doubled_by": next((c.name for c in C._cards(C.find(s, x)[1]) if "doubles" in c.on), None),
                      "attacker_hits_for": hits.get(x), "blocker_hits_for": hits.get(b),
                      "attacker_breaks": mine["breaks"], "attacker_loses": mine["loses"], "attacker_body_after": mine["left"],
                      "blocker_breaks": theirs["breaks"], "blocker_loses": theirs["loses"], "blocker_body_after": theirs["left"],
                      "parts_after": mine["parts"] | theirs["parts"]})
    left = {m.id: C.water(m) for m in then.seats[1 - s.active].machines if "water" in m.card.on}
    most, steps_in = _at_most(s, then.seats[1 - s.active].life) if s.phase == "main" else (None, [])
    return {"by": side_of[s.active], "lanes": lanes,
            "water_after": {m.id: left.get(m.id, 0) for m in s.seats[1 - s.active].machines if "water" in m.card.on},
            "workshop_after": then.seats[1 - s.active].life, "workshop_if_they_block": most, "who_would_block": steps_in,
            "own_workshop_after": then.seats[s.active].life,
            "workshop_at_the_end_of_the_turn": C.turn_ended(then, to_the_end=True, surely=True).seats[1 - s.active].life, "ends_the_match": then.phase == "over"}


# ── the board in words ──────────────────────────────────────────────────────

def _left(n: Any, stands: str = "is at") -> str:
    """What a workshop comes to: of one that is lost, by how much."""
    if not isinstance(n, int) or n > 0:
        return f"{stands} {telling.value(n)}"
    return f"comes down, to {-n} below 0" if n else "comes down"


def _or_less(n: Any) -> str:
    """The same while they can still build, weld and run programs before it comes to that (a critic, 2026-12-24)."""
    return _left(n, "is down to") + (" or less" if not isinstance(n, int) or n > 0 else "")


NOT_YET = " (came this turn: programs do nothing for it before your next)"


def _told(board: dict[str, Any]) -> str:
    cards, val, short = board["cards"], telling.value, telling.short

    def ids(v: Any) -> list[Any]:
        return v if isinstance(v, list) else []

    def known(x: Any) -> Optional[dict[str, Any]]:
        c = cards.get(x) if isinstance(x, str) else None
        return c if isinstance(c, dict) and not c.get("unsure") else None

    def name(x: Any) -> str:
        c = known(x)
        return f"[{short(x)}] {val(c.get('called') or c['name'])}" if c else "?"

    def layer(x: Any) -> str:
        c = known(x)
        return f"{name(x)} {val(c['power'])}/{val(c['body'])}" + (
            f" of {val(c['full_body'])}" if c["body"] != c["full_body"] else "") + (NOT_YET if c.get("not_yet_this_turn") else "") if c else "?"

    def robot(x: Any) -> str:
        c = known(x)
        if not c:
            return "?"
        marks = ["ready" if c["ready"] is True else "exhausted" if c["ready"] is False else "?"]
        if c["built_this_turn"] is True and c["may_attack"] is False:
            marks.append("built this turn, so it cannot attack yet")
        if c.get("not_yet_this_turn"):
            marks.append(NOT_YET.strip(" ()"))
        marks += [words for key, words in (("stays_exhausted_this_turn", "stays exhausted this turn"),
                                           ("stays_exhausted_next_turn", "stays exhausted next turn"), ("sent", "sent to attack"),
                                           ("hits_the_chassis_first", "hits the chassis first")) if c[key] is True]
        if c["held_by"]:
            marks.append(f"{val(c['held_by'])} keeps it from attacking and blocking")
        elif c["may_attack_next_turn"] is False and c["stays_exhausted_next_turn"] is False:
            marks.append("cannot attack")
        if c["hits_smaller_by"]:
            marks.append(f"every hit on it {val(c['hits_smaller_by'])} smaller")
        if c["free_mounts"]:
            marks.append(f"{val(c['free_mounts'])} free mount{'s' if c['free_mounts'] != 1 else ''}")
        built = [f"chassis {val(c['chassis_power'])}/{val(c['chassis_body'])}" + (
            f" of {val(c['chassis_full_body'])}" if c["chassis_body"] != c["chassis_full_body"] else ""), *map(layer, ids(c["parts"]))]
        return f"{name(x)}: hits for {val(c['power'])}, {val(c['body'])} body in all; {', '.join(marks)}" + (
            f"; from the inside out: {' < '.join(built)}" if len(built) > 1 else "")

    def held(x: Any) -> str:
        c = known(x)
        if not c:
            return "?"
        said = f"{name(x)} ({val(c['kind'])}{' drone' if c.get('drone') else ''}"
        if "power" in c:
            said += f" {val(c['power'])}/{val(c['body'])}"
        if c.get("mounts"):
            said += f", {val(c['mounts'])} mounts"
        if c.get("takes_mounts", 1) != 1:
            said += f", takes {val(c['takes_mounts']) or 'no'} mounts"
        return said + f", costs {val(c['cost'])}{', alone ' + val(c['cost_alone']) if 'cost_alone' in c else ''})"

    def hitting(n: Any) -> str:
        return "" if n is None else f", which hits for {val(n)}"

    you, foe = board["you"], board["foe"]
    active = you if board["active"] == "you" else foe
    whose = "Your" if board["active"] == "you" else "Their"
    out = ["Before the first turn: each side may put cards back under its deck, and then draws as many."] if board["phase"] == "mulligan" else [
        f"{whose} turn {val(active['turns_begun'])}, {val(active['compute'])} compute left. " + {
        "building": f"{'You have' if active is you else 'They have'} not attacked yet this turn.",
        "attacked": f"{'You have' if active is you else 'They have'} attacked this turn.",
        "attacking": "Robots are being sent to attack.", "blocks": "The attack waits for the blocks.",
        "question": "A card waits for an answer.", "over": "The match is over."}.get(board["phase"], "")]
    over = board["overtime"]
    if isinstance(over["turns_until"], int) and over["turns_until"] <= 6:
        out.append(f"Overtime: from turn {over['from_turn']} of the match (this is turn {val(board['turn'])}) whoever starts a turn loses workshop, "
                   f"{val(over['next_loss'])} on the next one.")
    for s, word in ((you, "You"), (foe, "They")):
        out.append(f"{word} ({val(known(s['core'])['name']) if known(s['core']) else '?'}): workshop {val(s['workshop'])} of {s['workshop_when_whole']}, "
                   f"{val(s['compute_next_turn'])} compute next turn, {val(s['hand_size'])} cards in hand, {val(s['library'])} in the deck.")
        out += [f"  {robot(x)}" for x in ids(s["robots"])] or ["  no robots"]
        if ids(s["machines"]):
            out.append("  machines: " + ", ".join(name(x) + (f", lasts {val(c['water'])} more attacks" if (c := known(x)) and "water" in c else "")
                                                   for x in ids(s["machines"])))
        if ids(s["programs_run"]):
            out.append("  programs run: " + ", ".join(val(known(x)["name"]) if known(x) else "?" for x in ids(s["programs_run"])))
        back, wakes = s["workshop_if_they_all_strike_back"], (foe if s is you else you).get("new_robots_attack_at_once_by")
        if isinstance(back, int) and back > 0 and isinstance(wakes, str):
            out.append("  " + across(NEXT_TURN["dash"].format(card=wakes)) if s is foe else "  " + NEXT_TURN["dash"].format(card=wakes))
        elif isinstance(back, int) and back < s["workshop"]:
            said = NEXT_TURN["back"].format(left=_or_less(back))
            out.append("  " + (said if s is you else said.replace("of them", "of yours").replace("your ", "their ")))
        if s is you:
            out.append("  hand: " + ("; ".join(held(x) for x in ids(s["hand"])) or "empty"))
        elif ids(s["hand"]):
            out.append("  seen in their hand: " + "; ".join(held(x) for x in ids(s["hand"])))
    out.append(f"The yard (either side may weld from it on its own turn, {board['yard_price']} compute each): "
               + ("; ".join(layer(x) + (f", costs you {val(c['cost'])}" if (c := known(x)) and c["cost"] != board["yard_price"] else "") for x in ids(board["yard"])) or "empty"))
    fight = board["attack"]
    if isinstance(fight, dict) and not fight.get("unsure"):
        out.append("The attack as it stands:")
        for lane in ids(fight["lanes"]):
            against = f"blocked by {name(lane['blocker'])}{hitting(lane['blocker_hits_for'])}" if lane["blocker"] else "not blocked"
            ends = [f"{val(lane['through'])} to the workshop"]
            for who, x in (("attacker", lane["attacker"]), ("blocker", lane["blocker"])):
                if lane[f"{who}_breaks"] is True:
                    ends.append(f"{name(x)} breaks")
                elif ids(lane[f"{who}_loses"]):
                    ends.append(f"{name(x)} loses {', '.join(name(p) for p in ids(lane[f'{who}_loses']))}")
            out.append(f"  {name(lane['attacker'])}{hitting(lane['attacker_hits_for'])}, {against}: {'; '.join(ends)}")
        after, ended = fight["workshop_after"], fight["workshop_at_the_end_of_the_turn"]
        out.append(f"  the workshop attacked {_left(after)} after it" + (
            f", and {_or_less(ended)} when the turn ends, by what the attacking side has standing now" if ended != after else ""))
        if fight["own_workshop_after"] != board[fight["by"]]["workshop"]:
            out.append(f"  the workshop of who attacks {_left(fight['own_workshop_after'])} after it")
    q = board["question"]
    if isinstance(q, dict) and not q.get("unsure"):
        out.append(f"{val(q['by'])} asks {'you' if q['side'] == 'you' else 'them'}: {val(q['words'])}")
    return "\n".join(out)


GAME = Clankers()
