"""Clankers: you see what a move will do before you make it, and what stands on the board is so."""
from __future__ import annotations

import json
import random
import re
from dataclasses import replace

import pytest

from src.ai.clankers.port import HAND, ClankersGame
from src.engine import clankers_core as C
from src.table.game import Setup
from src.table.games.clankers import GAME, Clankers, picture
from src.table.match import Match
from src.table.sides import across
from tests.client import client_source
from tests.table.matches import _Random
from tests.table.clankers_floor import attack, begun, floor, give, piece, stand, told
from tests.table.two_readings import faults

STRIKE_BACK = "workshop_if_they_all_strike_back"


def test_a_card_speaks_to_the_one_who_reads_it():
    """Of a card of theirs "each other robot of yours" was one of theirs, on ten robots at once (23)."""
    assert [wrong for card in C.catalog().values() for wrong in faults(C.says(card), across(C.says(card)))] == []
    s = floor()
    stand(s, 0, "Linked Crawler", "Riot Mortar"), stand(s, 1, "Vault Chassis")
    stand(s, 1, "Tinkerling").parts.append(piece(s, "Containment Lattice"))
    s.yard.append(piece(s, "Coolant Cradle"))
    mine, other = ({c["name"]: c.get("across", c["text"]) for c in told(s, seat)["cards"].values()} for seat in ("p1", "p2"))
    assert all(mine[n] == C.says(C.card(n)) for n in ("Linked Crawler", "Riot Mortar", "Coolant Cradle")) and other["Vault Chassis"] == C.says(C.card("Vault Chassis"))
    assert mine["Vault Chassis"].startswith("While it is ready, your programs cost 1 more.")
    assert other["Riot Mortar"] == "At the end of their turn, if its robot is ready, your workshop loses 2."
    assert "a robot of theirs" in mine["Containment Lattice"] and "a robot of yours" in other["Containment Lattice"], "it speaks for who welded it on"


def test_a_card_whose_hit_goes_on_into_the_workshop_says_so():
    """Big Swing took 10 of 36 through a robot; neither the card nor the rules had said so (23). Every card that hits a robot is tried."""
    goes_on = set()
    for c in {C.card(n) for d in C.decks().values() for n in d.cards}:
        if c.kind != C.PROGRAM and not c.acts:
            continue
        s = floor()
        host = stand(s, 0, *([c.name] if c.kind == C.CHASSIS else ["Heavy Assembly", "Forge-Cannon"]), *([c.name] if c.kind in C.PARTS else []))
        host.dmg = 3  # something to repair
        small, card = stand(s, 1, "Tinkerling"), give(s, 0, c.name) if c.kind == C.PROGRAM else None
        for m in [m for m in C.moves(s) if m[0] in ("run", "act") and (card is None or m[1] == card)]:
            t = done(s, m)
            while t.asks:
                picks = C.moves(t)
                C.do(t, next((p for p in picks if p[1] == small.id), picks[0]))
            if not C.has(t, small.id) and t.seats[1].life < s.seats[1].life:
                goes_on.add(c)
    assert goes_on and all("goes on into the workshop" in C.says(c) for c in goes_on), [c.name for c in goes_on]


def test_while_you_block_the_number_is_what_the_turn_leaves():
    """It read 5, and the turn began at 1: what fires at the end of the turn was left out (23). Of a workshop that is lost the same
    broken sign lay there with every block and without one (24): it says by how much, and each block brings it nearer."""
    s = floor()
    hitters, guards = [stand(s, 0, "Tungsten Walker"), stand(s, 0, "Carbon-Steel Drudge")], [stand(s, 1, "Containment Sergeant"), stand(s, 1, "Embankment")]
    stand(s, 0, "Embankment", "Riot Mortar")  # it stays at home, and fires at the end of the turn
    s.seats[0].core = C.card("BULWARK-9")
    for r in hitters:
        C.do(s, ("send", r.id))
    C.do(s, ("fight",))
    lost = C.clone(s)
    lost.seats[1].life = 1
    lanes = told(s, "p2")["attack"]
    C.do(s, ("hold",))
    assert s.seats[1].life == lanes["workshop_after"]
    C.do(s, ("end",))
    assert s.seats[1].life == lanes["workshop_at_the_end_of_the_turn"] < lanes["workshop_after"]
    after = [told(lost, "p2")["attack"]["workshop_at_the_end_of_the_turn"]]
    for r, b in zip(hitters, guards):
        C.do(lost, ("block", b.id, r.id))
        after.append(told(lost, "p2")["attack"]["workshop_at_the_end_of_the_turn"])
    assert after == sorted(set(after)) and after[0] < 0
    C.do(lost, ("hold",))
    assert told(lost, "p2")["you"]["workshop"] == max(0, lost.seats[1].life)


def test_a_part_that_is_hit_and_stays_on_shows_what_is_left_of_it():
    """The ring said 8 to 7, and nobody could tell that it was the Baton, welded on last, and not the Lance above it (28)."""
    s = floor()
    tank, guard = stand(s, 0, "Vault Chassis", "Logic Lance", "Riot Baton"), stand(s, 1, "Heuristic Sentry")
    was = {p.id: p.body for p in tank.parts}
    C.do(s, ("send", tank.id))
    C.do(s, ("fight",))
    C.do(s, ("block", guard.id, tank.id))
    left = told(s, "p2")["attack"]["lanes"][0]["parts_after"]
    C.do(s, ("hold",))
    assert left == {p.id: p.body for p in C.find(s, tank.id)[1].parts if p.body != was[p.id]} and list(left) == [tank.parts[-1].id]


def test_an_attack_that_somebody_can_stop_still_shows_what_comes_back():
    """All four were sent, for it would have won with nobody in the way; nothing stood over the own workshop, and the next attack ended the match (28)."""
    s = floor()
    mine, _ = stand(s, 0, "Tungsten Walker"), stand(s, 1, "Carbon-Steel Drudge")
    s.seats[1].life = 1
    C.do(s, ("send", mine.id))
    assert told(s)["foe"]["workshop"] == 1 and told(s)["attack"]["ends_the_match"] and told(s)["you"][STRIKE_BACK] < s.seats[0].life
    s.seats[1].floor[0].ready = False
    assert told(s)["attack"]["ends_the_match"] and told(s)["you"][STRIKE_BACK] == s.seats[0].life  # nobody can stop it: it is won


def nothing(s: C.State) -> None:
    while s.asks and s.phase != "over":
        picks = C.moves(s)
        C.do(s, next((p for p in picks if p[1] == "no"), picks[0]))


def done(s: C.State, m: C.Move) -> C.State:
    s = C.clone(s)
    C.do(s, m)
    return s


def their_turn(s: C.State) -> int:
    """What a turn of theirs leaves of the workshop, below nothing by how much it is lost: they attack with all they have, and the most
    body stands in the way of the hardest hit. What they are asked as it begins they answer with that in mind."""
    s, i = C.clone(s), s.active
    if s.sent:
        C.do(s, ("fight",))
        if s.phase == "block":  # and as long as somebody can stand in the way it is not won
            s.seats[1 - i].life += 1000
            C.do(s, ("hold",))
        nothing(s)
    if s.phase == "main":
        C.do(s, ("end",))
    while s.asks and s.asks[0].seat == i and s.phase != "over":
        C.do(s, C.moves(s)[-1])
    return they_attack(s, i)


def they_attack(s: C.State, i: int) -> int:
    if s.asks and s.phase != "over":
        return min(they_attack(done(s, m), i) for m in C.moves(s))
    for step in ("send", "fight"):
        for m in [m for m in C.moves(s) if m[0] == step and C.to_move(s)[0] == 1 - i]:
            C.do(s, m)
            nothing(s)
    if s.phase == "block":
        free = sorted(s.seats[i].floor, key=C.body, reverse=True)
        for x in sorted(s.sent, key=lambda x: C.power(s, 1 - i, C.find(s, x)[1]), reverse=True):
            guard = next((b for b in free if ("block", b.id, x) in C.moves(s)), None)
            if guard:
                free.remove(guard)
                C.do(s, ("block", guard.id, x))
        C.do(s, ("hold",))
        nothing(s)
    return C.turn_ended(s, to_the_end=True).seats[i].life


def test_the_number_at_your_own_workshop_is_what_their_whole_turn_leaves_of_it():
    """It was reckoned without blocks, without what fires as a turn ends (23), and without the cannon that their crane takes out of the
    yard first: 27 said, 20 left (24)."""
    met = 0
    for seed in range(8):
        rng = random.Random(seed)
        s = begun(seed, *rng.sample(list(C.decks()), 2))
        while s.phase != "over" and s.turn < 25:
            if s.phase == "main" and not s.asks:
                foretold = told(s, f"p{s.active + 1}")["you"][STRIKE_BACK]
                assert foretold == their_turn(s), (seed, s.turn)
                met += foretold < s.seats[s.active].life
            moves = C.moves(s)
            C.do(s, rng.choices(moves, [{"build": 5, "weld": 5, "yard": 5, "send": 1, "end": 0.25}.get(m[0], 0.6) for m in moves])[0])
    assert met > 100
    s = floor()
    stand(s, 1, "Sentinel Crane"), stand(s, 1, "Smelter Frame")
    before = told(s)["you"][STRIKE_BACK]
    s.yard = [piece(s, x) for x in ("Containment Lining", "Forge-Cannon")]
    assert told(s)["you"][STRIKE_BACK] == their_turn(s) <= before - C.card("Forge-Cannon").power


def test_no_more_is_left_at_the_end_of_their_turn_than_was_told_when_one_of_them_shoots_first():
    """"14 or less" stood at the workshop and 15 were left: a Mortar Lieutenant had shot at a robot, and did not fire at the end (a new player, 2026-12-28)."""
    s = floor()
    s.seats[0].core = C.card("BULWARK-9")
    walker, shooter, _ = (stand(s, 0, name) for name in ("Counterweight Walker", "Mortar Lieutenant", "Embankment"))
    guard = stand(s, 1, "Maintenance Frame")
    C.do(s, ("send", walker.id))
    foretold = told(s, "p2")["attack"]["workshop_at_the_end_of_the_turn"]
    C.do(s, ("fight",)), C.do(s, ("hold",))
    after = s.seats[1].life
    C.do(s, next(m for m in C.moves(s) if m[:2] == ("act", shooter.id) and m[3] == guard.id)), C.do(s, ("end",))
    assert s.seats[1].life <= foretold < after


def test_a_hit_is_told_by_what_arrives():
    """What happened said "takes 3" of a robot whose Logic Buffer had stopped the shot (a new player, 2026-12-28)."""
    s = floor()
    guard, lined = stand(s, 1, "Maintenance Frame", "Logic Buffer"), stand(s, 1, "Bastion Frame", "Containment Lining")
    s.log = []
    for robot in (guard, guard, lined):
        C.strike(s, 1, robot, 3)
    assert [(e["arrives"], e["stops"]) for e in s.log if e["what"] == "hit"] == [(0, "Logic Buffer"), (3, None), (1, None)]


def test_what_a_fight_takes_off_the_workshop_of_who_attacks_is_told_before_it():
    """Two parts came off and they stood at 3 as before: the Sergeant that takes 1 for each had broken in the same fight (a new player, 2026-12-28)."""
    left = []
    for guard in ("Embankment", "Containment Sergeant"):  # it takes 1 for the part that comes off, if it is not itself the one that breaks
        s = floor()
        hitter = stand(s, 0, "Tungsten Walker", "Riot Baton", "Riot Baton")
        stand(s, 1, "Containment Sergeant") if guard == "Embankment" else None
        in_the_way = stand(s, 1, guard, "Logic Lance", "Riot Mortar")
        in_the_way.dmg = in_the_way.card.body - 1
        C.do(s, ("send", hitter.id)), C.do(s, ("fight",)), C.do(s, ("block", in_the_way.id, hitter.id))
        foretold, before = told(s, "p2")["attack"]["own_workshop_after"], s.seats[0].life
        C.do(s, ("hold",))
        assert s.seats[0].life == foretold and not C.has(s, in_the_way.id)
        left.append(before - foretold)
    assert left[0] > 0 == left[1]


def test_a_robot_that_was_not_readied_says_so_in_its_own_turn():
    """Its turn had begun and it was grey without a word why (a new player, 2026-12-28)."""
    s = floor()
    kept, readied = stand(s, 1, "Bastion Frame"), stand(s, 1, "Maintenance Frame")
    kept.ready, kept.stuck, readied.ready = False, True, False

    def says() -> list[bool]:
        return [told(s, "p2")["cards"][r.id]["stays_exhausted_this_turn"] for r in (kept, readied)]
    assert says() == [False, False]
    C.do(s, ("end",))
    assert s.active == 1 and says() == [True, False]
    C.do(s, ("end",)), C.do(s, ("end",))
    assert s.active == 1 and says() == [False, False]


def test_no_number_is_told_where_a_robot_they_build_attacks_at_once():
    """The number said 5; a robot was built beside Quickforge Drudge, attacked at once, and the match was lost (24). Every card is laid over there."""
    woke = 0
    for c in C.catalog().values():
        s = floor()
        if c.kind == C.CHASSIS:
            stand(s, 1, c.name)
        elif c.kind in C.PARTS:
            stand(s, 1, "Heavy Assembly", c.name)
        elif c.kind == C.MACHINE:
            s.seats[1].machines.append(piece(s, c.name))
        elif c.kind == C.CORE:
            s.seats[1].core = c
        else:
            continue
        board = told(s)
        C.do(s, ("end",)), nothing(s)
        s.seats[1].compute = 10
        C.do(s, ("build", give(s, 1, "Tinkerling"))), nothing(s)
        attacks = ("send", s.seats[1].floor[-1].id) in C.moves(s)
        assert (board["foe"]["new_robots_attack_at_once_by"] == c.name) == attacks == ("nobody can tell" in GAME.tell(board)), c.name
        woke += attacks
    assert woke


def test_what_they_build_weld_or_run_only_brings_that_number_down():
    """Any card of theirs, in the hand and in the yard (24): the number is the most that is left, and the board says "or less"."""
    lowers = set()
    for c in C.catalog().values():
        for where in ("hand", "yard"):
            if c.kind == C.CORE or where == "yard" and c.kind not in C.PARTS:
                continue
            s = floor()
            stand(s, 1, "Smelter Frame", "Forge-Cannon"), stand(s, 0, "Tinkerling")
            s.yard.append(piece(s, c.name)) if where == "yard" else give(s, 1, c.name)
            board = told(s)
            n = board["you"][STRIKE_BACK]
            C.do(s, ("end",)), nothing(s)
            s.seats[1].compute = 12
            least = min((they_attack(done(s, m), 0) for m in C.moves(s) if m[0] not in ("send", "end")), default=n)
            assert f"is down to {n} or less." in GAME.tell(board), c.name
            lowers |= {where} if least < n else set()
    assert lowers == {"hand", "yard"}


def test_an_attack_says_with_what_each_robot_hits_when_they_meet():
    """Two robots that would lose their gun to a Sprinkler stood there with 4 and 5, and hit for 2 (23)."""
    s = floor()
    armed, bare, marcher, guard = stand(s, 0, "Tinkerling", "Joybuzzer"), stand(s, 0, "Tinkerling"), stand(s, 0, "Crowd Marcher"), stand(s, 1, "Embankment", "Riot Baton")
    s.seats[1].machines.append(piece(s, "Workshop Sprinkler"))
    for r in (armed, bare, marcher):
        C.do(s, ("send", r.id))
    before = {lane["attacker"]: lane["attacker_hits_for"] for lane in told(s)["attack"]["lanes"]}
    assert before[bare.id] is None and before[armed.id] < C.power(s, 0, armed) and before[marcher.id] > C.power(s, 0, marcher)
    C.do(s, ("fight",)), C.do(s, ("block", guard.id, marcher.id))
    lane = next(lane for lane in told(s, "p2")["attack"]["lanes"] if lane["attacker"] == marcher.id)
    s.log = []
    C.do(s, ("hold",))
    clash = next(e for e in s.log if e["what"] == "clash")
    assert (clash["hit"], clash["back"]) == (lane["attacker_hits_for"], lane["blocker_hits_for"]) and clash["hit"] == before[marcher.id]
    assert next(e for e in s.log if e["what"] == "workshop" and e["by"] == armed.id)["amount"] == before[armed.id]


def test_before_the_first_turn_the_dial_says_what_the_first_turn_brings():
    """It promised whoever begins 3 compute, and the turn began with 2 (a player, 2026-12-27)."""
    s = C.new_game(1, "forge", "bulwark")
    promised = []
    while s.phase == "mulligan":
        promised.append({seat: told(s, seat)["you"]["compute_next_turn"] for seat in ("p1", "p2")})
        C.do(s, ("keep",))
    first = {"p1": s.seats[0].compute}
    C.do(s, ("end",))
    first["p2"] = s.seats[1].compute
    assert promised and all(one == first for one in promised)


def test_the_price_on_a_card_is_the_least_that_is_paid_for_it_now():
    """Forge's third part read its full price on the robot and on the card held up (22); three parts in the yard said 1 each beside a
    Salvager-7, and cost nothing (24). Every card in the hand and the yard, against each way to pay for it."""
    met, below = set(), 0
    for seed in range(16):
        rng = random.Random(seed)
        s = begun(seed, *(("forge", "forge") if seed < 4 else rng.sample(list(C.decks()), 2)))
        for i in (0, 1):
            stand(s, i, rng.choice(("Salvager-7", "Ironclad Foreman", "Vault Chassis", "Tinkerling")))
        while s.phase != "over" and s.turn < 16:
            if s.phase == "main" and not s.asks:
                seat, paid = C.SEATS[s.active], {}
                cards = told(s, seat)["cards"]
                for m in C.moves(s):
                    if m[0] in ("build", "weld", "run", "set up", "yard"):
                        t = done(s, m)
                        price = s.seats[s.active].compute - t.seats[s.active].compute
                        if t.asks or m[0] == "run":  # it may have brought compute as well
                            price = t.paid[1]
                        assert t.paid == (m[1], price)
                        paid.setdefault(m[1], []).append(price)
                        assert m[0] != "yard" or cards[m[1]]["cost_on"][m[2]] == price == told(t, seat)["cards"][m[1]]["paid"]
                        below += m[0] == "yard" and price < C.YARD_PRICE
                for x, prices in paid.items():
                    assert cards[x]["cost"] == min(prices), (seed, s.turn, cards[x])
                    met.add(cards[x]["name"])
            C.do(s, rng.choice(C.moves(s)))
    assert len(met) > 50 and below


def test_a_card_tells_what_changes_its_price():
    """After three programs a Heuristic Loop read 1 all through their turn and 2 as yours began, and nothing said why; Diagnostic Sweep was
    held over the hall, and Subroutine Cascade stayed at 3 (24)."""
    s = floor(7, "ethos", "bulwark", compute=4)
    stand(s, 1, "Vault Chassis")
    sweep, cascade = give(s, 0, "Diagnostic Sweep"), give(s, 0, "Subroutine Cascade")

    def says(board: dict) -> tuple:
        card = board["cards"][cascade]
        return card["cost"] - card["printed_cost"], card.get("cost_by")

    class Laid(Clankers):
        def deal(self, setup):
            return replace(super().deal(setup), game=ClankersGame(s))

    vault, ethos = ["Vault Chassis", "foe", 1], ["ETHOS-7", "you", -1]
    assert says(told(s)) == (1, [vault])
    match = Match("laid", Setup("clankers", ("ethos", "bulwark"), 0, "regular", 1), Laid())
    then = match.preview(next(m.id for m in match.legal() if m.source == sweep))["board"]
    C.do(s, next(m for m in C.moves(s) if m[:2] == ("run", sweep)))
    assert says(then) == says(told(s)) == (-1, [ethos]), "the Vault Chassis is exhausted, and one program has run"
    s.seats[1].floor.clear(), stand(s, 1, "Vault Chassis")
    assert says(told(s)) == (0, [ethos, vault])
    C.do(s, ("end",))
    assert says(told(s)) == (1, [vault]), "in their turn it says what it costs in yours"


def test_what_can_be_let_go_on_the_floor_asks_nothing_more():
    """A drone let go on open floor asked "Build Scout Drone alone" in a box with one choice (22): what can be aimed at robots and also
    done without one needs a place of its own on the floor."""
    aimed = 0
    for seed in range(4):
        game, rng = ClankersGame(begun(seed, "mirth", "bulwark")), random.Random(seed)
        while d := HAND.decision(game):
            can = [a for a in HAND.legal(game, d) if not a.disabled_reason]
            for source in {a.source for a in can if a.source and a.targets}:
                loose = [a for a in can if a.source == source and not a.targets]
                assert all(a.placement for a in loose) and len({a.placement for a in loose}) == len(loose), [a.label for a in loose]
                aimed += len(loose)
            assert HAND.apply(game, rng.choice(can)).ok
    assert aimed


def test_who_did_most_of_the_damage_is_told_with_how_much():
    """The last page named the last blow (22): Loop Engine for the last 2 of 40, where Subroutine Core had done 38; and one Quickforge
    Drudge with 11, where three Tinkerlings had done 21 (24)."""
    def most(*dealt: tuple[str, int, C.Robot | None], s: C.State, seat: str = "p1", breaks: C.Robot | None = None) -> dict:
        for name, n, by in dealt:
            if breaks and by is not breaks:
                breaks.dmg = 99
                C.settle(s)
            C.hurt(s, 2 - int(seat[1]), n, name, by.id if by else "")
        C.settle(s)
        board = told(s, seat)
        return {**board["did_most"], "card": board["cards"].get(board["did_most"]["shown"], {}).get("name")}

    for breaks in (False, True):
        s = floor()
        core, engine = stand(s, 0, "Subroutine Core"), stand(s, 0, "Loop Engine")
        did = most(("Subroutine Core", 38, core), ("Loop Engine", 9, engine), s=s, breaks=core if breaks else None)
        assert (did["name"], did["amount"], did["card"], did["shown"] == core.id) == ("Subroutine Core", 38, "Subroutine Core", not breaks), "also when it broke on the way"
    s = floor()
    crowd, drudge = [stand(s, 0, "Tinkerling") for _ in range(3)], stand(s, 0, "Quickforge Drudge")
    did = most(*(("Tinkerling", n, r) for r, n in zip(crowd, (6, 8, 7))), ("Quickforge Drudge", 20, drudge), s=s)
    assert (did["name"], did["of"], did["shown"], did["amount"]) == ("Tinkerling", 3, crowd[1].id, 21)
    s = floor()
    host = stand(s, 1, "Bastion Frame", "Riot Mortar")
    did = most(("Riot Mortar", 30, None), ("Bastion Frame", 10, host), s=s, seat="p2")
    assert (did["name"], did["shown"]) == ("Riot Mortar", host.id), "what a part did stands on its robot"
    for name, shown in (("BULWARK-9", "core_p2"), ("overtime", None)):
        s.dealt = {(0, name, ""): 40}
        assert told(s, "p2")["did_most"]["shown"] == shown
    s = floor()
    C.hurt(s, 0, 30, "Containment Sergeant")
    did = most(("Smelter Frame", 25, stand(s, 0, "Smelter Frame")), ("Tinkerling", 15, stand(s, 0, "Tinkerling")), s=s)
    assert did["name"] == "Smelter Frame", "it named a robot of the loser's own, which had hit the winner (22)"


def test_one_robot_that_fires_and_attacks_is_counted_once():
    """"2 Containment Scribes did the most damage, 18 in all", and only one had ever been built (a new player, 2026-12-28)."""
    s = floor()
    s.log = []
    scribe = stand(s, 0, "Containment Scribe")
    C.fire(s, 0, "program", card=C.card("Diagnostic Sweep"))
    C.hurt(s, 1, 38, "Containment Scribe", scribe.id)
    C.settle(s)
    did = told(s, "p1")["did_most"]
    assert (did["name"], did["of"], did["shown"], did["amount"]) == ("Containment Scribe", 1, scribe.id, 40)


def test_what_a_workshop_loses_for_one_that_is_gone_says_for_which():
    """The page shows it as that one breaks or comes off: nine broke, and nine blows of 1 came after them all (24)."""
    s = floor()
    stand(s, 0, "Joyful Walker"), stand(s, 0, "Containment Sergeant")
    small, large = stand(s, 0, "Tinkerling"), stand(s, 1, "Vault Chassis", "Riot Mortar", "Vault Bracer")
    parts = [p.id for p in reversed(large.parts)]
    C.do(s, ("run", give(s, 0, "Burnout Protocol")))
    assert [(e["cause"], e["answers"]) for e in s.log if e["what"] == "workshop"] == [("Containment Sergeant", p) for p in parts]
    s.seats[1].machines.append(piece(s, "Workshop Sprinkler"))
    s.log = []
    attack(s, small)
    assert [(e["cause"], e["answers"]) for e in s.log if e["what"] == "workshop"] == [("Joyful Walker", small.id)]


def test_a_program_that_can_be_run_again_says_what_it_costs_and_does():
    """Four photographs on the wall, with neither a price nor a word of what they do (24)."""
    hits = {"Scrap Salvo", "Subroutine Cascade"}
    for name in ("Heuristic Loop", "Diagnostic Sweep", "Reroute Power", *hits):
        for ran in (0, 3):
            s = floor(13, "ethos", "bulwark", compute=7)
            s.seats[0].programs = ran
            engine, other = stand(s, 0, "Loop Engine"), stand(s, 1, "Vault Chassis", "Riot Mortar", "Vault Bracer")
            old = give(s, 0, name)
            s.seats[0].hand.clear(), s.seats[0].spent.append(old)
            card, s.log = told(s)["cards"][old], []
            C.do(s, next(m for m in C.moves(s) if m[0] == "act" and m[1] == engine.id))
            assert bool(s.asks) == card["asks_next"], name
            if s.asks:
                C.do(s, ("pick", engine.id if name == "Reroute Power" else other.id))
            assert s.seats[0].compute == 7 - card["cost_again"], name
            did = {e["amount"] for e in s.log if e["what"] == "hit"}
            assert (did == {card.get("number_now", 5)}) if name in hits else not did, name
            assert name != "Heuristic Loop" or len(s.seats[0].hand) == card["number_now"]


def test_twelve_signs_say_what_cards_do_and_no_card_has_more_than_two():
    """Every card had one of 39 signs, with one of 13 discs for when, and in five rounds of new players nobody could read them (29). A program has no
    other number, and three of them were dark photographs in Ethos's first hand (24)."""
    signs, catalog = json.loads(client_source("games/clankers/does.json")), C.catalog()
    assert len({sign.split()[0] for of in signs.values() for sign in of}) <= 12 and all(1 <= len(of) <= 2 for of in signs.values())
    assert {n for n, c in catalog.items() if c.kind == C.PROGRAM} <= set(signs) <= set(catalog)
    words = {"1": "1|[Aa] (?:card|Tinkerling)", "2": "2|two|doubled|twice"}
    wrong = {n: of for n, of in signs.items() for k in re.findall(r"\d+", " ".join(of)) if not re.search(rf"\b({words.get(k, k)})\b", C.says(C.card(n)))}
    assert not wrong, "the number is tuned in another file"


# "There is no part to take", said Garbage Collector, and a Tungsten Carapace lay plainly on their robot (29).
def test_a_program_that_is_kept_off_says_by_what():
    for name, c in C.catalog().items():
        if c.kind != C.PROGRAM or c.needs is None:
            continue
        at = {}
        for armour in ((), ("Tungsten Carapace",)):
            s = floor()
            s.seats[0].compute = 9
            stand(s, 1, "Salvager-7", "Buzzsaw Arm", *armour), give(s, 0, name)
            at[armour] = next((why for m, why in C.refused(s) if m[0] == "run"), None)
        if at[()] is None and at[("Tungsten Carapace",)] is not None:
            assert at[("Tungsten Carapace",)] == "Tungsten Carapace keeps your programs off", name


# Big Swing was held over the robot it should hit; nothing was lit there and nothing said why (29). What a card says of whose robot it is for is held against what it can be used on.
def test_a_program_held_over_a_robot_it_is_not_for_says_what_is_so():
    said = set()
    for name, c in C.catalog().items():
        if c.kind != C.PROGRAM or c.needs is None:
            continue
        s = floor()
        s.seats[0].compute, robots = 9, [stand(s, seat, "Heavy Assembly", "Buzzsaw Arm") for seat in (0, 1)]
        for r in robots:
            r.dmg = 1
        whole, theirs, sealed_ = stand(s, 0, "Tinkerling"), stand(s, 1, "Tinkerling"), stand(s, 1, "Tinkerling", "Tungsten Carapace")
        s.yard.append(piece(s, "Buzzsaw Arm"))
        card, on = give(s, 0, name), set(c.needs(s, 0))
        reach = [bool(on & {r.id, *(p.id for p in r.parts)}) for r in robots]
        assert c.on.get("whose") == {(True, False): "mine", (False, True): "theirs", (False, False): "yard"}.get(tuple(reach)), name
        why = {m[2]: w for m, w in C.refused(s) if m[0] == "run" and m[1] == card and len(m) > 2}
        assert set(why) == {r.id for seat in s.seats for r in seat.floor if not on & {r.id, *(p.id for p in r.parts)}}, name
        for r, side in ((whole, 0), (theirs, 1), (sealed_, 1)):
            w = why.get(r.id)
            said.add(w)
            assert w != "It does nothing there", (name, r.card.name)
            assert w != "It has no part" or not r.parts
            assert w != "Tungsten Carapace keeps your programs off" or (r is sealed_ and reach[1])
    assert "First lay it on the robot of yours that hits" in said


# "28" stood over the workshop under a shield crossed out, and 29 came (29; three rounds before it the same). Now it says "28-32".
@pytest.mark.parametrize("decks", (("forge", "mirth"), ("mirth", "bulwark"), ("ethos", "forge")))
def test_what_an_attack_leaves_lies_between_the_two_numbers_that_were_told(decks):
    told = 0
    for seed in range(6):
        match, rng, low = Match(f"range-{seed}", Setup("clankers", decks, 0, "regular", seed)), random.Random(seed), None
        match.bots = {seat: _Random(seed) for seat in match.bots}
        while not match.ended:
            if match.bot_to_move:
                match.foe_step()
            else:
                can = [m for m in match.legal() if not m.disabled_reason]
                move = rng.choice([m for m in can if m.kind in ("weld", "build", "send")] or [m for m in can if m.kind == "fight"] or can)
                if move.kind == "fight":
                    at = match.board()["attack"]
                    low = at["workshop_after"], at["workshop_if_they_block"]
                match.act(move.id)
            board = match.board()
            if low and board["attack"] is None:
                assert max(0, low[0]) <= board["foe"]["workshop"] <= max(0, *low), (seed, board["turn"], low)
                told, low = told + 1, None
    assert told > 8


# 29: a phone fetched the robots and parts of all four workshops. The page fetches those of the two that play, by this list.
def test_the_page_knows_what_each_workshop_may_draw():
    cut = json.loads(client_source("games/clankers/cuts.json"))
    names = {deck: [re.sub(r"\.\w+$", "", picture(card).split("/")[-1]).lower().replace("δ", "delta") for card in dict.fromkeys(of.cards)] for deck, of in C.decks().items()}
    assert json.loads(client_source("games/clankers/decks.json")) == {deck: [name for name in dict.fromkeys(of) if name in cut] for deck, of in names.items()}
