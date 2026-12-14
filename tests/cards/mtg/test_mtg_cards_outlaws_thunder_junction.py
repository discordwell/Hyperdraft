"""Outlaws of Thunder Junction cards, on the engine's play path (tests/cards/mtg/mtg_card_kit.py)."""

from mtg_card_kit import Table

from src.engine.types import ZoneType
from src.wiki.testing import card_test, covers, play

OTJ = "src.cards.outlaws_thunder_junction"
FDN = "src.cards.foundations"


@card_test(OTJ, "Bristly Bill, Spine Sower", text_sha="8ae4c53943509bfa4a60afba8d10a110d8cc39c6e65c1cec6374cc6bc092253a")
@covers("Landfall — Whenever a land you control enters, put a +1/+1 counter on target creature.",
        "{3}{G}{G}: Double the number of +1/+1 counters on each creature you control.")
def test_bristly_bill_grows_a_creature_you_choose_and_doubles_the_counters():
    t = Table()
    bill = t.card(OTJ, "Bristly Bill, Spine Sower")
    bear = t.card(FDN, "Bear Cub")
    land = t.any_card("Forest", ZoneType.HAND)
    with play(t.game):
        t.enter(land)
        t.answer([bear.id])
    assert bear.state.counters.get("+1/+1") == 1 and not bill.state.counters.get("+1/+1")

    for _ in range(5):
        t.any_card("Forest")
    bill.state.counters["+1/+1"] = 2
    with play(t.game):
        t.activate(bill, "Double")
        t.resolve()
    assert (bear.state.counters.get("+1/+1"), bill.state.counters.get("+1/+1")) == (2, 4)


def _float(t, player, **colours):
    from src.engine.mana import ManaType
    for letter, n in colours.items():
        t.game.mana_system.produce_mana(player.id, getattr(ManaType, letter), n)


@card_test(OTJ, "Three Steps Ahead", text_sha="a87a5977e3eae7b0288c2a3b5fac03b84a7e500c6bc4026dd011c39939982472")
@covers("Spree (Choose one or more additional costs.)",
        "+ {1}{U} — Counter target spell.",
        "+ {3} — Create a token that's a copy of target artifact or creature you control.",
        "+ {2} — Draw two cards, then discard a card.")
def test_three_steps_ahead_counters_copies_and_loots_as_printed():
    """Cast on the play path with its mana floated, choosing every mode. The
    cast path at this base takes a Spree mode's targets as it resolves (the
    cast-time targets are MTG-6b's), so each target is answered at resolve."""
    t = Table()
    deck = [t.any_card(name, ZoneType.LIBRARY) for name in ("Island", "Swamp")]
    mine = t.card(FDN, "Bear Cub")
    t.game.turn_manager.turn_state.active_player_id = t.opp.id
    t.state.active_player = t.opp.id
    theirs = t.card(FDN, "Bear Cub", ZoneType.HAND, owner=t.opp)
    t.lands("Forest", 2, owner=t.opp)
    t.cast(theirs, player=t.opp)
    steps = t.card(OTJ, "Three Steps Ahead", ZoneType.HAND)
    _float(t, t.you, BLUE=2, COLORLESS=6)
    t.cast(steps)
    offered = {}

    def pick(key, answer):
        def choose(c):
            offered[key] = [o.get("id", o) if isinstance(o, dict) else o for o in c.options]
            return answer
        return choose

    t.answer([{"index": 0}, {"index": 1}, {"index": 2}])  # every mode, all paid
    with play(t.game):  # it resolves: counter, copy, draw two; the discard waits
        t._answers = [pick("counter", [theirs.id]), pick("copy", [mine.id])]
        t._run(t.game.priority_system.run_priority_loop())
        while t._answers:
            t._answer(t.state.pending_choice)
            t._run(t.game.priority_system.run_priority_loop())
    assert offered == {"counter": [theirs.id], "copy": [mine.id]}
    assert theirs.zone == ZoneType.GRAVEYARD  # countered
    assert [o.name for o in t.battlefield(t.you) if o.state.is_token] == ["Bear Cub"]  # a token copy
    assert sorted(c.name for c in t.hand()) == ["Island", "Swamp"]  # drew two
    with play(t.game):
        t.resolve(answers=[[deck[0].id]])  # then discard one
    assert [c.name for c in t.hand()] == ["Swamp"] and deck[0].zone == ZoneType.GRAVEYARD
