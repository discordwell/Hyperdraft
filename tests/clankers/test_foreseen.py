"""What the board foretells of a fight is what then happens, and a card says where its hit ends."""
from __future__ import annotations

import random
from dataclasses import replace

from src.ai.clankers.port import ClankersGame
from src.engine import clankers_core as C
from src.table.game import Setup
from src.table.games.clankers import GAME, Clankers
from src.table.match import Match
from tests.clankers.test_rules import attack, begun, give, s, stand  # noqa: F401 (s is a fixture)


def floor() -> C.State:
    s = begun(1, "forge", "bulwark")
    for seat in s.seats:
        seat.hand.clear()
    s.turn, s.seats[0].compute = 5, 10
    return s


def told(s: C.State, seat: str) -> dict:
    return GAME.board(ClankersGame(s), seat)


def test_a_card_whose_hit_on_a_robot_goes_on_into_the_workshop_says_so():
    """Big Swing took 10 of 36 through a robot; neither the card nor the rules page had said so (2026-12-23)."""
    goes_on = set()
    for c in {C.card(n) for d in C.decks().values() for n in d.cards}:
        if c.kind != C.PROGRAM and not c.acts:
            continue
        s = floor()
        host = stand(s, 0, *([c.name] if c.kind == C.CHASSIS else ["Heavy Assembly", "Forge-Cannon"]), *([c.name] if c.kind in C.PARTS else []))
        host.dmg = 3  # something to repair
        small, card = stand(s, 1, "Tinkerling"), give(s, 0, c.name) if c.kind == C.PROGRAM else None
        for m in [m for m in C.moves(s) if m[0] in ("run", "act") and (card is None or m[1] == card)]:
            t = C.clone(s)
            C.do(t, m)
            while t.asks:
                picks = C.moves(t)
                C.do(t, next((p for p in picks if p[1] == small.id), picks[0]))
            if not C.has(t, small.id) and t.seats[1].life < s.seats[1].life:
                goes_on.add(c)
    assert goes_on and all("goes on into the workshop" in C.says(c) for c in goes_on), [c.name for c in goes_on]


def test_while_you_block_the_number_on_your_workshop_has_the_end_of_their_turn_in_it(s):
    """It read 5, and the turn began at 1: what stood ready and fires at the end of the turn was left out (2026-12-23)."""
    sent = stand(s, 0, "Counterweight Walker", "Riot Mortar")
    stand(s, 0, "Bastion Frame", "Riot Mortar")
    stand(s, 0, "Embankment")
    s.seats[0].core = C.card("BULWARK-9")
    stand(s, 1, "Tinkerling")
    C.do(s, ("send", sent.id))
    C.do(s, ("fight",))
    lanes = told(s, "p2")["attack"]
    C.do(s, ("hold",))
    assert s.seats[1].life == lanes["workshop_after"]
    C.do(s, ("end",))
    assert s.seats[1].life == lanes["workshop_at_the_end_of_the_turn"] < lanes["workshop_after"]


def test_if_they_all_hit_back_counts_what_fires_from_home_and_a_bot_weighs_the_blow_alone(s):
    stand(s, 1, "Embankment", "Riot Mortar")  # it cannot attack, and it fires at the end of their turn
    striker = stand(s, 1, "Carbon-Steel Drudge")
    foretold = told(s, "p1")["you"]["workshop_if_they_all_strike_back"]
    assert C.struck_back(s) == C.WORKSHOP - striker.card.power
    C.do(s, ("end",))
    s.seats[1].hand.clear()
    attack(s, striker)
    C.do(s, ("end",))
    assert s.seats[0].life == foretold


def nothing(s: C.State) -> None:
    while s.asks and s.phase != "over":
        picks = C.moves(s)
        C.do(s, next((p for p in picks if p[1] == "no"), picks[0]))


def done(s: C.State, m: C.Move) -> C.State:
    s = C.clone(s)
    C.do(s, m)
    return s


def their_turn(s: C.State) -> int:
    """What a turn of theirs leaves of the workshop, below nothing by how much it is lost: they attack with all they have, and the most body stands in the way of the
    hardest hit. What they are asked as it begins they answer with that in mind."""
    s, i = C.clone(s), s.active
    if s.sent:
        C.do(s, ("fight",))
        if s.phase == "block":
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
    """It said "nobody blocks" and was reckoned with blocks; and in one of fifty places what fires as your turn ends, or theirs
    begins, was left out (2026-12-23)."""
    met = 0
    for seed in range(30):
        rng = random.Random(seed)
        s = begun(seed, *rng.sample(list(C.decks()), 2))
        while s.phase != "over" and s.turn < 25:
            if s.phase == "main" and not s.asks:
                foretold = told(s, f"p{s.active + 1}")["you"]["workshop_if_they_all_strike_back"]
                assert foretold == their_turn(s), (seed, s.turn)
                met += foretold < s.seats[s.active].life
            moves = C.moves(s)
            C.do(s, rng.choices(moves, [{"build": 5, "weld": 5, "yard": 5, "send": 1, "end": 0.25}.get(m[0], 0.6) for m in moves])[0])
    assert met > 1000


def test_that_number_has_the_part_in_it_that_their_crane_welds_on_as_the_turn_begins(s):
    """It said 27, and the crane took a cannon out of the yard first: 20 (2026-12-24)."""
    stand(s, 1, "Sentinel Crane")
    stand(s, 1, "Smelter Frame")
    before = told(s, "p1")["you"]["workshop_if_they_all_strike_back"]
    s.yard = [C.Piece(C.new_id(s), C.card(x)) for x in ("Containment Lining", "Forge-Cannon")]
    foretold = told(s, "p1")["you"]["workshop_if_they_all_strike_back"]
    assert foretold == their_turn(s) <= before - C.card("Forge-Cannon").power


def test_of_a_workshop_that_is_lost_it_is_said_by_how_much_and_each_block_brings_it_nearer(s):
    """18 against 17: the same broken sign lay there with every block and without one (critic-13b, 2026-12-24)."""
    hitters = [stand(s, 0, "Tungsten Walker"), stand(s, 0, "Carbon-Steel Drudge")]
    stand(s, 0, "Embankment", "Riot Mortar")  # it stays at home, and fires at the end of the turn
    guards = [stand(s, 1, "Containment Sergeant"), stand(s, 1, "Embankment")]
    hits = [C.power(s, 0, r) for r in hitters]
    s.seats[1].life = 1
    for r in hitters:
        C.do(s, ("send", r.id))
    C.do(s, ("fight",))
    seen = [told(s, "p2")["attack"]]
    for r, b in zip(hitters, guards):
        C.do(s, ("block", b.id, r.id))
        seen.append(told(s, "p2")["attack"])
    assert seen[0]["workshop_after"] == 1 - sum(hits) and seen[0]["workshop_at_the_end_of_the_turn"] == 1 - sum(hits) - 2
    after = [x["workshop_at_the_end_of_the_turn"] for x in seen]
    assert after == sorted(set(after)) and after[0] < 0
    assert f"the workshop attacked comes down, to {-after[0]} below 0" in GAME.tell(told(s, "p2") | {"attack": seen[0] | {"workshop_after": after[0]}})
    C.do(s, ("hold",))
    board = told(s, "p2")
    assert (board["you"]["workshop"], board["you"]["workshop_below"]) == (max(0, seen[-1]["workshop_after"]), min(0, seen[-1]["workshop_after"]))


def test_who_asks_in_text_is_told_that_number_in_the_words_of_the_page(s):
    stand(s, 1, "Smelter Frame", "Riot Mortar")
    for seat, side, whose in (("p1", "you", "all of them attack next turn and your"), ("p2", "foe", "all of yours attack next turn and their")):
        board = told(s, seat)
        assert f"If {whose} ready robots block, this workshop is down to {board[side]['workshop_if_they_all_strike_back']} or less." in GAME.tell(board)


def everywhere() -> list[tuple[C.Card, C.State]]:
    """Every card of the game that can stand somewhere, standing over there."""
    out = []
    for c in C.catalog().values():
        s = floor()
        if c.kind == C.CHASSIS:
            stand(s, 1, c.name)
        elif c.kind in C.PARTS:
            stand(s, 1, "Heavy Assembly", c.name)
        elif c.kind == C.MACHINE:
            s.seats[1].machines.append(C.Piece(C.new_id(s), c))
        elif c.kind == C.CORE:
            s.seats[1].core = c
        else:
            continue
        out.append((c, s))
    return out


def test_no_number_is_told_of_their_next_turn_where_a_robot_they_build_in_it_attacks():
    """The number said 5; a robot was built beside Quickforge Drudge, attacked at once, and the match was lost (2026-12-24)."""
    woke = 0
    for c, s in everywhere():
        board = told(s, "p1")
        C.do(s, ("end",))
        nothing(s)
        s.seats[1].compute, card = 10, give(s, 1, "Tinkerling")
        C.do(s, ("build", card))
        nothing(s)
        attacks = ("send", s.seats[1].floor[-1].id) in C.moves(s)
        assert (board["foe"]["new_robots_attack_at_once_by"] == c.name) == attacks, c.name
        assert ("nobody can tell" in GAME.tell(board)) == attacks and not (attacks and "or less" in GAME.tell(board)), c.name
        woke += attacks
    assert woke


def test_what_they_build_weld_or_run_next_turn_only_brings_that_number_down():
    """Any card of theirs, in the hand and in the yard: the number is the most that is left, and says so."""
    lowers = set()
    for c in C.catalog().values():
        for where in ("hand", "yard"):
            if c.kind == C.CORE or where == "yard" and c.kind not in C.PARTS:
                continue
            s = floor()
            stand(s, 1, "Smelter Frame", "Forge-Cannon")
            stand(s, 0, "Tinkerling")
            if where == "yard":
                s.yard.append(C.Piece(C.new_id(s), c))
            else:
                give(s, 1, c.name)
            board = told(s, "p1")
            n = board["you"]["workshop_if_they_all_strike_back"]
            C.do(s, ("end",))
            nothing(s)
            s.seats[1].compute = 12
            used = [m for m in C.moves(s) if m[0] not in ("send", "end")]
            least = min((they_attack(done(s, m), 0) for m in used), default=n)
            assert f"is down to {n} or less." in GAME.tell(board), c.name
            lowers |= {(c.name, where)} if least < n else set()
    assert len(lowers) > 40 and {where for _, where in lowers} == {"hand", "yard"}


def test_an_attack_says_with_what_each_robot_hits_when_they_meet(s):
    """Two robots that would lose their gun to a Sprinkler stood there with 4 and 5, and hit for 2 (2026-12-23)."""
    armed, bare, marcher = stand(s, 0, "Tinkerling", "Joybuzzer"), stand(s, 0, "Tinkerling"), stand(s, 0, "Crowd Marcher")
    guard = stand(s, 1, "Embankment", "Riot Baton")
    s.seats[1].machines.append(C.Piece(C.new_id(s), C.card("Workshop Sprinkler")))
    for r in (armed, bare, marcher):
        C.do(s, ("send", r.id))
    before = {lane["attacker"]: lane["attacker_hits_for"] for lane in told(s, "p1")["attack"]["lanes"]}
    assert before[bare.id] is None and before[armed.id] < C.power(s, 0, armed) and before[marcher.id] > C.power(s, 0, marcher)
    C.do(s, ("fight",))
    C.do(s, ("block", guard.id, marcher.id))
    lanes = {lane["attacker"]: lane for lane in told(s, "p2")["attack"]["lanes"]}
    s.log = []
    C.do(s, ("hold",))
    clash = next(e for e in s.log if e["what"] == "clash")
    assert (clash["hit"], clash["back"]) == (lanes[marcher.id]["attacker_hits_for"], lanes[marcher.id]["blocker_hits_for"])
    assert clash["hit"] == before[marcher.id]
    assert next(e for e in s.log if e["what"] == "workshop" and e["by"] == armed.id)["amount"] == before[armed.id]


def test_what_the_other_programs_will_cost_is_what_they_cost_once_it_has_run():
    """Diagnostic Sweep held over the hall, and Subroutine Cascade stayed at 3 (the critic, 2026-12-24)."""
    s = begun(1, "ethos", "bulwark")
    for seat in s.seats:
        seat.hand.clear()
    s.turn, s.seats[0].compute = 7, 4
    sweep, cascade, loop, frame = (give(s, 0, n) for n in ("Diagnostic Sweep", "Subroutine Cascade", "Heuristic Loop", "Endurance Frame"))
    stand(s, 1, "Smelter Frame")

    class Laid(Clankers):
        def deal(self, setup):
            return replace(super().deal(setup), game=ClankersGame(s))

    match = Match("laid", Setup("clankers", ("ethos", "bulwark"), 0, "regular", 1), Laid())
    then = match.preview(next(m.id for m in match.legal() if m.source == sweep))["board"]
    C.do(s, next(m for m in C.moves(s) if m[:2] == ("run", sweep)))
    assert [[board["cards"][x]["cost"] for x in (cascade, loop, frame)] for board in (then, told(s, "p1"))] == [[2, 0, 8]] * 2
