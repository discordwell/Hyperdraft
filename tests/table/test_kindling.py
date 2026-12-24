"""Kindling's rules, played: what a person must be able to rely on at the table."""
from __future__ import annotations

import itertools
import random
import re

import pytest

from src.ai.kindling.bot import HARD, REGULAR, Bot
from src.ai.kindling.port import PORT, THINKING, KindlingGame, move_id, new_game
from src.ai.kindling.quick import pick
from src.ai.kindling.win import winning
from src.cards.kindling import BOOK, DECKS, words
from src.engine import kindling_core as C
from src.table.game import Setup, table_game
from src.table.games.kindling import board
from src.table.match import Match
from tests.table.two_readings import faults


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


def test_a_crystal_that_cannot_be_fed_says_so_once():
    st = scene("sizzle", "acornguard", hand=["nightstone"])
    why = lambda: {a.disabled_reason for a in PORT.legal(KindlingGame(st), PORT.decision(KindlingGame(st))) if a.source == "h0"}  # noqa: E731
    assert why() == {None, "Only to be fed"}
    st.sides[0].front = None
    assert why() == {"Only to be fed, and you have no creature to feed"}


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


#: The two lists as they were on that day: the deal hangs on them.
MISSED_LISTS = ("""mossling:4 eightlet:3 munch:3 alleyreaper:2 greenwolf:2 callback:2 wake:3 bargain:2 spring:2 secondhelping:3 harvest:2
snuff:1 lullaby:1 homesick:1 lure:2 rotstone:4 tangle:3""",
                """rattle:4 cackle:4 sip:4 alleyreaper:2 firecracker:3 temper:3 pack:3 bargain:2 lure:2 snuff:1 homesick:1 wake:2 callback:3
showstone:4 redtent:2""")


def test_hard_plays_the_win_it_holds():
    lists = [[card for x in said.split() for card in [x.split(":")[0]] * int(x.split(":")[1])] for said in MISSED_LISTS]
    st = C.new_state(BOOK, (lists[0], lists[1]), 248889810)
    for id in MISSED:
        C.do(st, next(m for m in C.moves(st) if move_id(m) == id))
    assert all(turn_of(Bot("p2", HARD, random.Random(seed)), st).winner == 1 for seed in range(60))


def test_hard_gives_no_light_away():
    """It felled the one in front and ended its turn with eight cards in the hand and nobody fed (critic, 2026-12-24)."""
    st, fed = scene("threesister", "clockwright", hand=["dew", "twiglet", "harvest", "relight", "blossomstone", "holdfast", "mending", "blossomstone"],
                    bench=["quillkit", "acornguard"], lights=("leaf", "sun", "sun", "leaf"), foe_lights=("ember", "rain", "rain", "sun")), 0
    st.sides[1].front.hurt = 3
    for seed in range(8):
        bot, at, turn = Bot("p1", HARD, random.Random(seed)), st.copy(), []
        while at.winner is None and at.turn == st.turn and C.to_move(at)[0] == 0:
            turn.append(bot.move(at))
            C.do(at, turn[-1])
        fed += any(m.kind == "feed" for m in turn)
    assert fed >= 7


@pytest.mark.parametrize("seed", [10, 17, 21])
def test_with_next_to_no_time_hard_plays_no_worse_than_regular(seed):
    """Positions of played matches, and a clock that is over as soon as it is looked at: what it then plays is told by many deals."""
    r = random.Random(seed)
    st, until = new_game((r.choice(list(DECKS)), r.choice(list(DECKS))), seed).st, r.randrange(4, 9)
    while st.turn < until or C.to_move(st)[1] != "main":
        C.do(st, pick(st, r))
    fares = {}
    for effort in (REGULAR, HARD):
        bot = Bot("p1", effort, random.Random(3))
        bot.clock = itertools.count(step=99).__next__
        line = (bot.move(st), *bot._line)
        fares[effort] = sum(bot._fares(st, C.to_move(st)[0], line, deal) for deal in range(80)) / 80
    assert fares[HARD] > fares[REGULAR] - 0.03, fares
    assert line[-1].kind != "end" or not moves(st, "attack")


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


def test_the_last_candle_goes_before_the_empty_deck_that_wins_after_the_turn():
    # Both win, and it ended its turn with the winning blow standing there (a critic saw Hard do so in Nine Fires, 2026-12-24).
    st = scene("sizzle", "acornguard", hand=["deepbreath", "firecracker"])
    st.sides[1].candles, st.sides[1].front.hurt, st.sides[1].deck = 1, 2, []
    for move in winning(st, 2000):
        C.do(st, move)
    assert st.winner == 0 and st.cause != "the deck was empty"


def test_both_fronts_fall_in_their_turn_and_the_search_for_a_win_ends_there():
    # Hard stopped here (2026-12-23): it looked for its own win in what was their move, seven times in 4800 matches.
    st = scene("furnace", "sizzle", bench=["sizzle"], foe_bench=["furnace"])  # theirs has an attack more than ours
    st.sides[1].bench[0].lights = ("ember",) * 4
    st.active, st.phase = 1, "promote"
    st.sides[0].front = st.sides[1].front = None
    assert C.to_move(st) == (0, "promote")
    assert winning(st, 2000) is None
    assert Bot("p0", HARD, random.Random(1)).move(st) in C.moves(st)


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


def told(st: C.State, move: C.Move) -> list[dict]:
    st.events = []
    C.do(st, move)
    return st.events


def test_whose_doing_it_is_when_something_is_hurt_is_told_and_a_charm_is_nobodys():
    hurts = lambda st, move: [(e["id"], e.get("by")) for e in told(st, move) if e["kind"] == "hurt"]
    st = scene("musketeer", "cackle", lights=["ember"])
    st.sides[1].front.hurt = 1
    assert hurts(st, C.Move("attack", "x0", n=0)) == [("x1", "x0"), ("x0", "x1")], "what falls takes some along"
    st = scene("sizzle", "musketeer")
    assert hurts(st, C.Move("attack", "x0", n=0)) == [("x1", "x0"), ("x0", "x1")], "a sting goes back"
    assert hurts(scene("sizzle", "bookdrop", hand=["firecracker"]), C.Move("play", "h0", ("x1",))) == [("x1", None)]


def test_after_the_last_candle_nobody_draws():
    for candles, draws in ((2, True), (1, False)):
        st = scene("sizzle", "bookdrop", hand=["firecracker"], bench=["carrion"], foe_bench=["windup"])  # who draws at any fall, too
        st.sides[1].front.hurt, st.sides[1].candles = 2, candles
        kinds = [e["kind"] for e in told(st, C.Move("play", "h0", ("x1",)))]
        assert ("draw" in kinds[kinds.index("candles"):]) is draws and (st.winner is None) is draws


def some_matches(n: int):
    """Positions of matches played anyhow, by the decks in turn."""
    for seed in range(n):
        r = random.Random(seed)
        game = new_game((list(DECKS)[seed % len(DECKS)], r.choice(list(DECKS))), seed)
        for _ in range(250):
            turn = PORT.decision(game)
            if turn is None:
                break
            legal = [a for a in PORT.legal(game, turn) if not a.disabled_reason]
            yield game, legal
            PORT.apply(game, r.choice([a for a in legal if a.kind != "end_turn"] or legal))


def test_the_number_at_a_paw_is_what_the_attack_then_does():
    seen, sums = set(), 0
    for game, legal in some_matches(16):
        st = game.st
        side = st.active
        for move in [a for a in legal if a.kind == "attack" and st.sides[1 - side].front]:
            shown = board(game, f"p{side + 1}")["cards"][move.source]["attacks"][move.modes[0]]
            attack, foe = st.sides[side].front.form.attacks[move.modes[0]], st.sides[1 - side].front
            after = game.copied()
            PORT.apply(after, move)
            if attack.hit == 0:  # it takes nothing from the one in front, and that much from the one it picks
                took = sum(e["n"] for e in after.last if e["kind"] == "hurt" and e["id"] == move.targets[0] and e.get("by") == move.source)
            else:
                took = sum(e["n"] for e in after.last if e["kind"] == "hurt" and e["id"] == foe.id and e.get("by") == move.source)
                if any(d.op == "hurt" and d.who in ("foe", "everyone else") for d in attack.does):
                    continue  # what else it does to it is told beside its number
            assert shown["damage"] == took, (shown, after.last)
            assert f" {took}" in shown["says"]
            seen.add(attack.name)
    assert len(seen) > 30


@pytest.mark.parametrize("facing", ("windup", "acornguard"))
def test_whoever_a_blow_hurts_can_be_struck_at_and_nobody_else_can(facing):
    """Alley Reaper hurts one that is hurt, and could only be sent at the one in front: that said 0 (2026-12-24). Every attack there is, and every charm
    that hurts, at a bench of three; behind Acornguard nobody there can be hurt, and nobody is offered."""
    rules, reaches, mine = table_game("kindling"), set(), ["ember", "rain", "leaf", "sun", "moon"] * 2
    charms = [c for c in BOOK.cards.values() if c.kind == C.CHARM and any(d.op == "hurt" for d in c.does)]
    for form in [c for c in BOOK.cards.values() if c.kind == C.KIN and c.attacks]:
        st = scene(form.id, facing, hand=[c.id for c in charms], bench=["sip"], foe_bench=["sizzle", "munch", "bookdrop"], lights=mine)
        front, *bench = [b.id for b in st.sides[1].beings()]
        for b in st.sides[1].beings():
            b.hurt = 1
        game = KindlingGame(st)
        shown = board(game, "p1")["cards"]["x0"]["attacks"]
        for move in [a for a in PORT.legal(game, PORT.decision(game)) if not a.disabled_reason and (a.kind == "attack" or a.source in [h for h, c in st.sides[0].hand if c in charms] and a.kind == "play")]:
            after = game.copied()
            PORT.apply(after, move)
            until = next((n for n, e in enumerate(after.last) if e["kind"] == "turn"), None)
            hurt = {e["id"] for e in after.last[:until] if e["kind"] == "hurt" and e.get("by") == ("x0" if move.kind == "attack" else None)} & {front, *bench}
            offered = {t for t in move.targets if t in (front, *bench)} | {*(shown[move.modes[0]].get("also", ()) if move.kind == "attack" else ())}
            assert hurt - {front} == offered - {front}, (move, after.last)
            assert front in offered or front not in hurt and (move.kind == "play" or form.attacks[move.modes[0]].hit == 0), move
            if move.kind == "attack":
                assert next(e["on"] for e in rules.beats(game, after, move, "p1") if e["kind"] == "attack") == move.targets[0]
                reaches |= {form.attacks[move.modes[0]].name} if hurt - {front} else set()
    assert reaches == ({"Collect the Hurt", "Forked Lightning", "Downpour"} if facing == "windup" else set())


def played(seed: int) -> tuple[Match, set[str]]:
    """A whole match of two who play anyhow, and the kinds of question in it that had one answer."""
    decks, r, single = list(DECKS), random.Random(seed), set()
    match = Match("0" * 16, Setup("kindling", (decks[seed % len(decks)], r.choice(decks)), 0, "regular", seed))
    match.bots = {}
    while match.ended is None:
        legal = [a for a in match.legal(match.mover) if not a.disabled_reason]
        single |= {legal[0].kind} if len(legal) == 1 else set()
        assert match.act(r.choice([a for a in legal if a.kind != "end_turn"] or legal).id, match.mover) is None
    return match, single


@pytest.mark.parametrize("seed", (16, 18, 70))
def test_a_question_with_one_answer_is_not_asked_and_a_match_from_before_plays_out_the_same(seed, monkeypatch):
    """Who comes to the front, of one on the bench, and which card is taken, of one (2026-12-24). What was asked then was written down as a move."""
    with monkeypatch.context() as before:
        before.setattr(type(table_game("kindling")), "forced", lambda *_: None)
        then, single = played(seed)
    assert single >= {"promote", "take"} and not played(seed)[1] & {"promote", "take"}
    now = Match.replay(then.id, then.setup, then.log)
    assert {was.kind for was, step in zip(then.steps, now.steps) if step.kind == "alone"} == {"promote", "take"}
    assert [(s.by, s.label, s.board) for s in now.steps] == [(s.by, s.label, s.board) for s in then.steps]
    assert now.ended == then.ended and now.lies() == then.lies()


@pytest.mark.parametrize("guard", range(13))
def test_a_strike_asks_which_attack_only_where_both_do_something(guard):
    """Stoke hits for 5 and Burn Everything for 12: what stands there afterwards says which of them did anything."""
    st, hand = scene("furnace", "fenking", lights=("ember",) * 4), table_game("kindling").hand
    st.sides[1].front.guard = guard
    game, does = KindlingGame(st), {}
    for m in moves(st, "attack"):
        after = st.copy()
        C.do(after, m)
        does[move_id(m)] = C.left(after, after.sides[1].front) < C.left(st, st.sides[1].front) if after.sides[1].front else True
    listed = [a for a in hand.legal(game, hand.decision(game)) if a.kind == "attack"]
    assert {a.id for a in listed} == {*does} and len(does) == 2
    assert {a.id for a in listed if not a.disabled_reason} == ({id for id, some in does.items() if some} or {*does})


def test_a_paw_tells_everything_its_number_is_made_of():
    """What a creature's paw says of itself adds up, on both sides, in front and on the bench."""
    added = set()
    for game, _ in some_matches(20):
        cards = board(game, "p1")["cards"]
        for c in cards.values():
            for a in [*c.get("attacks", ()), *(f["attack"] for f in c.get("can_become", ()) if "attack" in f)]:
                if "says" not in a:
                    continue  # printed
                total, _, made = a["says"].partition(". It asks")[0].partition(": ")
                n = int(re.search(r"do(?:es)? (\d+)", total)[1])
                assert n == a["damage"]
                if not made or "so it falls" in made or " does " in made:
                    continue
                parts = re.split(r", (?:and )?", made)
                less = [int(m[1]) for p in parts if (m := re.search(r" takes (\d+) less$", p))]
                more = [int(re.match(r"(?:.*?[a-zA-Z] )??(\d+)\b", p)[1]) for p in parts if not re.search(r" takes \d+ less$|^as hard", p)]
                blow = int(m[1]) if (m := re.search(r", (\d+) (?:with each|and then)", total)) else n
                assert blow == max(0, sum(more) - sum(less)), a["says"]
                added |= {m[1] for p in parts if (m := re.search(r"(?:from (.+)|because .+)$", p))}
    assert {"Claw", "Swoop", "Temper", "The Red Tent", "Ringmistress", "Sunrise Fort"} <= added


def test_two_blows_of_which_the_second_is_harder_are_told_as_such():
    st = scene("twinblade", "quillkit", lights=["ember"] * 4)
    st.sides[0].front.gifts = ("grudge",)
    st.sides[1].front.gifts = ("sting", "sap", "sap", "sap")
    game = KindlingGame(st)
    shown = board(game, "p1")["cards"]["x0"]["attacks"][0]
    assert shown["damage"] == 8 and "does 8, 3 and then 5" in shown["says"], shown
    move = next(a for a in PORT.legal(game, PORT.decision(game)) if a.kind == "attack")
    assert "8 damage" in move.label
    foe = st.sides[1].front
    PORT.apply(game, move)
    assert foe.hurt == 8


def test_a_paw_with_nobody_across_from_it_says_that_a_candle_goes_out():
    st = scene("sizzle", "acornguard")
    st.sides[1].front = None
    says = board(KindlingGame(st), "p1")["cards"]["x0"]["attacks"][0]["says"]
    assert says.endswith("Nobody stands across from it: that puts out one candle instead.")
    C.do(st, moves(st, "attack")[0])
    assert st.sides[1].candles == C.CANDLES - 1


def test_a_shadow_shows_what_then_stands_there():
    """The heart and the paw at what a creature may become are the ones it has once it has become it."""
    seen = set()
    for game, legal in some_matches(16):
        for move in [a for a in legal if a.kind == "grow"]:
            seat = f"p{game.st.active + 1}"
            shown = next(f for f in board(game, seat)["cards"][move.source]["can_become"] if move.placement == f"form_{f['form']}")
            after = game.copied()
            PORT.apply(after, move)
            now = board(after, seat)["cards"].get(move.source)
            if now is None:
                continue  # it went back to the hand
            if "look" in shown:
                assert board(game, seat)["cards"][shown["look"]]["attacks"][-1]["damage"] == shown["attack"]["damage"]
            assert (shown["health"], shown.get("attack", {}).get("damage")) == (now["health"], (now["attacks"] or [{}])[-1].get("damage")), shown["name"]
            seen.add(shown["form"])
    assert len(seen) > 25


def test_a_power_is_shown_as_ready_only_while_it_can_be_used():
    st = scene("cogbubble", "acornguard", bench=["sizzle"], lights=["rain"])
    ready = lambda: board(KindlingGame(st), "p1")["cards"]["x0"].get("powers_left")  # noqa: E731
    assert ready() == 1
    st.sides[0].front.lights = ()
    assert not ready(), "it has no light to give"
    st.sides[0].front.lights = ("rain",)
    C.do(st, moves(st, "power")[0])
    assert not ready()


SIDES = (  # what names a side without a "you" or a "they", and the same across the table (``words._ACROSS``)
    ("each enemy on the bench", "each creature on your bench"), ("an enemy on the bench", "a creature on your bench"), ("the enemy in front", "your creature in front"),
    ("any enemy that is hurt", "any creature of yours that is hurt"), ("enemy candle that is out", "candle of yours that is out"), ("an enemy", "a creature of yours"),
    ("the hardest of theirs", "the hardest of yours"), ("the enemy", "you"))


def test_every_card_across_the_table_speaks_to_the_one_who_reads_it():
    """A card of theirs says "you" to whoever reads it, and is otherwise the card as it is printed."""
    crooked, turned = [], 0
    said = [(words.lines(c, True), words.lines(c, False)) for c in BOOK.cards.values()] + [([words.haunt(h)], [words.haunt(h, False)]) for h in BOOK.haunts.values()]
    neither = re.compile("holds them|whatever they are")  # creatures, cards
    for here, there in said:
        turned += here != there
        for mine, theirs in zip(here, there, strict=True):
            for n, (printed, across) in enumerate(SIDES):
                if re.search(rf"\b{printed}\b", mine, re.I):
                    mine, theirs = (re.sub(rf"\b{x}\b", f"side{n}", y, flags=re.I) for x, y in ((printed, mine), (across, theirs)))
            mine, theirs = (neither.sub("", re.sub(r"^[^:(]+ \((?:free|\d+ lights?)\): ", "", x)) for x in (mine, theirs))  # what an attack is called and asks for
            crooked += faults(mine, "" if mine == theirs else re.sub(r"\b(and|or) they (?=draw|take|put|look)", r"\1 ", theirs))
    assert not crooked, "\n".join(crooked)
    assert turned > 45
    assert {c.id for c in BOOK.cards.values() if not words.across(c)}, "one that names no side is sent once"


def test_a_card_that_lies_across_the_table_is_told_from_there():
    """Their creatures, what these may become, their used cards and a place they laid; mine and what I hold are as printed."""
    st = scene("munch", "munch", bench=["bookdrop"], foe_bench=["bookdrop"], hand=["bookdrop"])
    for i in (0, 1):
        st.sides[i].pile = [(f"p{i}", BOOK.cards["bookdrop"])]
    cards = board(KindlingGame(st), "p1")["cards"]
    for mine, theirs in (("y00", "y10"), ("p0", "p1"), ("h0", "y10")):
        assert "your deck" in cards[mine]["text"] and "across" not in cards[mine]
        assert "their deck" in cards[theirs]["across"] and cards[theirs]["text"] == cards[mine]["text"]
    for f in cards["y10"]["can_become"]:
        form = BOOK.cards[f["form"]]
        assert cards[f.get("look", f["form"])].get("across", "") == words.across(form) and "across" not in cards[f["form"]]
