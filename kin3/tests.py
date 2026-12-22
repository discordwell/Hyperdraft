p='tests/table/test_kindling.py'
s=open(p).read()
s=s.replace('''from src.ai.kindling.port import PORT, THINKING, KindlingGame, new_game
from src.ai.kindling.quick import pick
''','''from src.ai.kindling.port import PORT, THINKING, KindlingGame, move_id, new_game
from src.ai.kindling.quick import pick
from src.ai.kindling.win import winning
''')
s+='''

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
'''
open(p,'w').write(s)
