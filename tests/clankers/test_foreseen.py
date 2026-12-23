"""What the board foretells of a fight is what then happens, and a card says where its hit ends."""
from __future__ import annotations

from src.ai.clankers.port import ClankersGame
from src.engine import clankers_core as C
from src.table.games.clankers import GAME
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
