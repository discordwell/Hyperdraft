"""Kindling's rules, played: what a person must be able to rely on at the table."""
from __future__ import annotations

import itertools
import random

import pytest

from src.ai.kindling.bot import HARD, REGULAR, Bot
from src.ai.kindling.port import PORT, THINKING, KindlingGame, move_id, new_game
from src.ai.kindling.quick import pick
from src.ai.kindling.win import winning
from src.cards.kindling import BOOK, DECKS
from src.engine import kindling_core as C
from src.table.game import table_game


def scene(mine: str, theirs: str, *, hand=(), bench=(), foe_bench=(), lights=(), foe_lights=(), turn=5) -> C.State:
    """Side 0 to move, in the middle of a match, with these creatures out for a while."""
    st = C.new_state(BOOK, (DECKS["storm"].cards, DECKS["storm"].cards), 1)
    st.phase, st.turn, st.active = "main", turn, 0
    for i, (front, others, held) in enumerate(((mine, bench, lights), (theirs, foe_bench, foe_lights))):
        side = st.sides[i]
        side.hand = []
        side.front = _being(f"x{i}", front)
        side.front.lights = tuple(held)
        side.bench = [_being(f"y{i}{n}", c) for n, c in enumerate(others)]
    st.sides[0].hand = [(f"h{n}", BOOK.cards[c]) for n, c in enumerate(hand)]
    return st


def _being(id: str, form: str) -> C.Being:
    b, card = C.Being(id, BOOK.cards[form], 0), BOOK.cards[form]
    while card.after:
        card = BOOK.cards[card.after[0]]
        b.past = (card, *b.past)
    b.seed = card
    return b


def moves(st: C.State, kind: str) -> list[C.Move]:
    return [m for m in C.moves(st) if m.kind == kind]


def test_what_it_is_fed_decides_what_it_becomes():
    for food, form in (("firecracker", "skyfork"), ("deepbreath", "stormchaser")):
        st = scene("sizzle", "acornguard", hand=[food], lights=["ember"])
        assert not moves(st, "grow")
        C.do(st, C.Move("feed", "h0", ("x0",)))
        assert [m.form for m in moves(st, "grow")] == [form]
        C.do(st, moves(st, "grow")[0])
        assert st.sides[0].front.form.id == form and not moves(st, "feed")


@pytest.mark.parametrize("form, out", [("sizzle", 1), ("skyfork", 2), ("furnace", 3)])
def test_a_fallen_creature_puts_out_a_candle_for_each_size_and_leaves_its_ghost(form, out):
    st = scene("furnace", form, foe_bench=["bookdrop"], lights=["ember"] * 4)
    st.sides[1].front.hurt = BOOK.cards[form].health - 1
    C.do(st, C.Move("attack", "x0", n=1))
    assert st.sides[1].candles == C.CANDLES - out
    assert [g[1].id for g in st.sides[1].ghosts] == [form]
    assert C.to_move(st) == (1, "promote")
    C.do(st, C.Move("promote", "y10"))
    assert C.to_move(st) == (1, "main")
    held = len(st.sides[1].front.lights)
    C.do(st, C.Move("feed", "x1", ("y10",)))
    assert len(st.sides[1].front.lights) == held + out and st.sides[1].front.gifts and not st.sides[1].ghosts


def test_the_quick_player_sends_the_creature_whose_coming_wins():
    st = scene("downy", "gryphon", bench=["downy", "twinblade", "halberds"])
    st.phase, st.sides[0].front = "promote", None  # its own fell in the attack: whoever comes does not strike this turn
    st.sides[1].front.hurt, st.sides[1].candles = 2, 1
    C.do(st, pick(st, random.Random(1)))
    assert st.winner == 0


def test_an_attack_on_nobody_puts_out_one_candle():
    st = scene("sizzle", "bookdrop", lights=["ember"])
    st.sides[1].front = None
    C.do(st, C.Move("attack", "x0", n=0))
    assert st.sides[1].candles == C.CANDLES - 1


def test_every_move_offered_can_be_made_and_every_card_gets_played():
    """Random hands on both sides: no move raises, and each card and form is met somewhere."""
    rng, met = random.Random(9), set()
    for seed in range(72):
        decks = list(DECKS)
        game = new_game((decks[seed % 6], decks[seed // 6 % 6]), seed)
        while (d := THINKING.decision(game)) is not None and game.st.turn < 90:
            THINKING.apply(game, rng.choice(THINKING.legal(game, d)))
            met.update(b.form.id for s in game.st.sides for b in s.beings())
            met.update(c.id for s in game.st.sides for _, c in s.pile)
            if game.st.place:
                met.add(game.st.place[1].id)
    in_decks = {c for d in DECKS.values() for c in d.cards}
    grown = {f.id for c in in_decks for f in BOOK.grows.get(c, ())}
    assert in_decks | grown <= met


def test_a_seat_is_shown_nothing_of_the_other_hand_or_of_either_deck():
    game = new_game(("storm", "thieves"), 4)
    rng, rules = random.Random(1), table_game("kindling")
    for _ in range(120):
        d = PORT.decision(game)
        if d is None:
            break
        for me, seat in enumerate(("p1", "p2")):
            shown = set(rules.board(game, seat)["cards"])
            foe = game.st.sides[1 - me]
            hidden = {h[0] for h in foe.hand} | {h[0] for s in game.st.sides for h in s.deck}
            if C.to_move(game.st) == (1 - me, "take"):
                hidden |= {h[0] for h in game.st.looking}
            assert not shown & hidden
        PORT.apply(game, rng.choice([a for a in PORT.legal(game, d) if not a.disabled_reason]))


def test_a_deal_of_what_is_hidden_leaves_the_same_moves():
    game, rng = new_game(("dawn", "fen"), 6), random.Random(2)
    for _ in range(150):
        d = PORT.decision(game)
        if d is None:
            break
        world = KindlingGame(game.st.copy())
        PORT.redeal(world, d.seat, rng)
        moves_here = PORT.legal(game, d)
        assert [(a.id, a.label) for a in PORT.legal(world, d)] == [(a.id, a.label) for a in moves_here]
        PORT.apply(game, rng.choice([a for a in moves_here if not a.disabled_reason]))


def test_the_opponent_does_not_rest_a_front_that_could_fell_yours():
    """It once played Hold Fast whenever it held it, and so never looked at the blow that would have won."""
    for effort, seed in itertools.product((REGULAR, HARD), range(4)):
        st = scene("nightreader", "carrion", hand=["holdfast", "mending", "harvest"], bench=["petal"], foe_bench=["munch"],
                   lights=["leaf", "sun", "sun", "sun"], foe_lights=["moon"] * 4)
        st.sides[0].front.hurt, st.sides[1].front.hurt, st.sides[1].candles = 6, 9, 3
        bot, turn = Bot("p1", effort, random.Random(seed)), st.turn
        while st.winner is None and st.turn == turn:
            C.do(st, bot.move(st))
        assert st.winner == 0


def test_the_opponent_plans_no_further_than_the_next_card_it_draws():
    """Bookdrop puts a card under the deck and draws one, so the deck is as large as before."""
    st = scene("bookdrop", "acornguard", hand=["sizzle", "temper", "firecracker", "stormglass"], bench=["bookdrop", "windup"])
    held = {id for id, _ in st.sides[0].hand}
    bot = Bot("p1", HARD, random.Random(1))
    lines = bot.lines(st)
    lines = bot.like(st, lines)
    assert any(m.kind == "power" for line in lines for m in line)
    drawn = {id for id, _ in st.sides[0].deck}
    assert not any(m.source in drawn - held or drawn & set(m.targets) for line in lines for m in line)


def test_what_the_deck_feeds_it_counts_as_feeding_it():
    st = scene("twiglet", "acornguard", hand=["secondhelping"], bench=["petal"])
    st.sides[0].front.hurt = 5
    C.do(st, C.Move("play", "h0", ("y00",)))
    assert len(st.sides[0].bench[0].lights) >= 2 and st.sides[0].front.hurt == 0, "Petal heals the front each time it is fed"
    assert C.feeds(st, 0) == 1, "and your own feeding is still to come"


def test_a_feeding_that_cannot_be_and_a_front_that_cannot_leave_say_so_where_they_are_tried():
    st = scene("clockwright", "acornguard", hand=["temper"], bench=["stormchaser"], lights=["ember"] * 4)
    st.sides[1].ghosts = [("g", BOOK.cards["sizzle"], BOOK.cards["sizzle"])]
    st.sides[0].front.asleep, st.sides[0].fed = True, 1
    off = {a.id: a for a in PORT.legal(KindlingGame(st), PORT.decision(KindlingGame(st))) if a.disabled_reason}
    assert "The Clockwright" in off["step:x0:y00"].disabled_reason and off["step:x0:y00"].targets == ("x0",)
    assert off["feed:g"].disabled_reason == off["feed:h0"].disabled_reason


def test_a_ghost_a_creature_may_eat_is_brought_to_it_as_food_is():
    st = scene("dreamthief", "acornguard", hand=["temper"])
    st.sides[1].ghosts = [("g", BOOK.cards["sizzle"], BOOK.cards["sizzle"])]
    for fed, ways in ((0, 2), (1, 1)):
        st.sides[0].fed = fed
        game = KindlingGame(st)
        brought = [a for a in PORT.legal(game, PORT.decision(game)) if a.source == "g" and not a.disabled_reason]
        assert len(brought) == ways and {a.placement for a in brought} == {"mouth_x0"}
    PORT.apply(game, brought[0])
    assert st.sides[0].front.gifts and not st.sides[1].ghosts


def test_the_opponent_does_not_change_its_front_and_change_it_back():
    st = scene("flitter", "acornguard", bench=["capelet"])
    there = next(m for m in C.moves(st) if m.kind == "power")
    after = st.copy()
    C.do(after, there)
    back = next(m for m in C.moves(after) if m.kind == "step")
    attack = next(m for m in C.moves(st) if m.kind == "attack")
    assert Bot("p1", HARD, random.Random(1)).tidied(st, (there, back, attack)) == (attack,)


#: A match of 22 December up to Hard's third turn. It holds two Firecrackers, and Jack of Knives is a feeding and a growing away.
MISSED = """open:a32 open:b4 lay:a8 play:a34:a32:webmother feed:a27:a32 play:a15:a8 play:a21:a8 play:a4:a32 feed:a28:a32 end feed:b22:b4 lay:b34
lay:b39 lay:b38 play:b24:b34 feed:b15:b4 grow:b4:jack lay:b18 play:b29:a32 attack:b4:0 promote:a8 promote:b39 play:a24:a32 lay:a9 step:a8:a32
feed:a14:a32 play:a11:b38 attack:a32:0 promote:b18 feed:b30:b18 grow:b18:jack lay:b9 lay:b33 attack:b18:0 promote:b39 feed:b38:a32
grow:a32:carrion lay:a3 play:a33:b39:chainhound attack:a32:0 promote:b9""".split()


def turn_of(bot: Bot, st: C.State) -> C.State:
    """The rest of its turn, as it plays it. Whatever it asks of the other side is answered by the first that comes."""
    after, me = st.copy(), C.to_move(st)[0]
    while after.winner is None and after.turn == st.turn:
        C.do(after, bot.move(after) if C.to_move(after)[0] == me else C.moves(after)[0])
    return after


def test_hard_plays_the_win_it_holds():
    st = new_game(("fen", "tent"), 248889810).st
    for id in MISSED:
        C.do(st, next(m for m in C.moves(st) if move_id(m) == id))
    assert all(turn_of(Bot("p2", HARD, random.Random(seed)), st).winner == 1 for seed in range(60))


def test_regular_never_misses_a_win_of_a_single_move():
    st = scene("skyfork", "gryphon", hand=["temper", "sizzle", "deepbreath", "stormglass", "pack"], bench=["bookdrop", "sizzle"],
               foe_bench=["quillkit", "furnace"], lights=["ember", "ember"])
    st.sides[1].bench[0].hurt, st.sides[1].candles = 3, 2  # the attack fells the one in front, and its bolt one of the bench
    assert all(turn_of(Bot("p1", REGULAR, random.Random(seed)), st).winner == 0 for seed in range(40))


def test_a_win_counts_as_sure_only_by_what_its_side_can_see_and_against_every_answer():
    st = scene("sizzle", "acornguard", hand=["deepbreath"])
    st.sides[1].candles, st.sides[1].front.hurt = 1, 2
    st.sides[0].deck = [(f"d{n}", BOOK.cards["firecracker"]) for n in range(6)]
    assert winning(st, 2000) is None, "the cards that would do it lie in the deck"
    st.sides[0].hand.append(("h1", BOOK.cards["firecracker"]))
    assert winning(st, 2000)[-1].kind == "attack"

    st = scene("sizzle", "bookdrop", hand=["firecracker"], foe_bench=["bookdrop", "acornguard"])
    st.sides[0].front.rage, st.sides[1].candles = 1, 2  # the attack takes 3
    st.sides[1].front.hurt, st.sides[1].bench[0].hurt = 2, 1
    assert winning(st, 2000) is None, "they send the healthy one"
    st.sides[1].bench[1].hurt = 3
    assert winning(st, 2000) == (C.Move("play", "h0", ("x1",)),), "whoever they send falls to the attack"


def test_who_is_asked_in_the_middle_of_their_turn_is_told_that_the_attack_is_still_to_come():
    st = scene("sizzle", "bookdrop", hand=["firecracker"], foe_bench=["windup"])
    st.sides[1].front.hurt = 2
    rules, told = table_game("kindling"), []
    for move in (C.Move("play", "h0", ("x1",)), C.Move("attack", "x0")):  # each fells the one in front
        after = st.copy()
        C.do(after, move)
        board = rules.board(KindlingGame(after), "p2")
        assert (board["whose"], board["deciding"], board["turn_of"]) == ("you", "promote", "foe")
        told.append((board["attack_may_come"], rules.tell(board)))
    assert [may for may, _ in told] == [True, False] and told[0][1].splitlines()[1] != told[1][1].splitlines()[1]


#: A match of 22 December up to Hard's third turn. It holds two Firecrackers, and Jack of Knives is a feeding and a growing away.
MISSED = """open:a32 open:b4 lay:a8 play:a34:a32:webmother feed:a27:a32 play:a15:a8 play:a21:a8 play:a4:a32 feed:a28:a32 end feed:b22:b4 lay:b34
lay:b39 lay:b38 play:b24:b34 feed:b15:b4 grow:b4:jack lay:b18 play:b29:a32 attack:b4:0 promote:a8 promote:b39 play:a24:a32 lay:a9 step:a8:a32
feed:a14:a32 play:a11:b38 attack:a32:0 promote:b18 feed:b30:b18 grow:b18:jack lay:b9 lay:b33 attack:b18:0 promote:b39 feed:b38:a32
grow:a32:carrion lay:a3 play:a33:b39:chainhound attack:a32:0 promote:b9""".split()


def turn_of(bot: Bot, st: C.State) -> C.State:
    """The rest of its turn, as it plays it. Whatever it asks of the other side is answered by the first that comes."""
    after, me = st.copy(), C.to_move(st)[0]
    while after.winner is None and after.turn == st.turn:
        C.do(after, bot.move(after) if C.to_move(after)[0] == me else C.moves(after)[0])
    return after


def test_hard_plays_the_win_it_holds():
    st = new_game(("fen", "tent"), 248889810).st
    for id in MISSED:
        C.do(st, next(m for m in C.moves(st) if move_id(m) == id))
    assert all(turn_of(Bot("p2", HARD, random.Random(seed)), st).winner == 1 for seed in range(60))


def test_regular_never_misses_a_win_of_a_single_move():
    st = scene("skyfork", "gryphon", hand=["temper", "sizzle", "deepbreath", "stormglass", "pack"], bench=["bookdrop", "sizzle"],
               foe_bench=["quillkit", "furnace"], lights=["ember", "ember"])
    st.sides[1].front.hurt, st.sides[1].bench[0].hurt, st.sides[1].candles = 0, 3, 2  # the bolt at the bench is the second candle
    assert all(turn_of(Bot("p1", REGULAR, random.Random(seed)), st).winner == 0 for seed in range(40))


def test_a_win_counts_as_sure_only_by_what_its_side_can_see_and_against_every_answer():
    st = scene("sizzle", "acornguard", hand=["deepbreath"])
    st.sides[1].candles, st.sides[1].front.hurt = 1, 2
    st.sides[0].deck = [(f"d{n}", BOOK.cards["firecracker"]) for n in range(6)]
    assert winning(st, 2000) is None, "the cards that would do it lie in the deck"
    st.sides[0].hand.append(("h1", BOOK.cards["firecracker"]))
    assert winning(st, 2000)[-1].kind == "attack"

    st = scene("sizzle", "bookdrop", hand=["firecracker"], foe_bench=["bookdrop", "acornguard"])
    st.sides[1].candles, st.sides[1].front.hurt, st.sides[1].bench[0].hurt = 2, 2, 2
    assert winning(st, 2000) is None, "they send the healthy one"
    st.sides[1].bench[1].hurt = 4
    assert winning(st, 2000) == (C.Move("play", "h0", ("x1",)),), "whoever they send falls to the attack"


def test_who_is_asked_in_the_middle_of_their_turn_is_told_that_the_attack_is_still_to_come():
    st = scene("sizzle", "bookdrop", hand=["firecracker"], foe_bench=["windup"])
    st.sides[1].front.hurt = 2
    rules, told = table_game("kindling"), []
    for move in (C.Move("play", "h0", ("x1",)), C.Move("attack", "x0")):  # each fells the one in front
        after = st.copy()
        C.do(after, move)
        board = rules.board(KindlingGame(after), "p2")
        assert (board["whose"], board["deciding"], board["turn_of"]) == ("you", "promote", "foe")
        told.append((board["attack_may_come"], rules.tell(board)))
    assert [may for may, _ in told] == [True, False] and told[0][1].splitlines()[1] != told[1][1].splitlines()[1]
