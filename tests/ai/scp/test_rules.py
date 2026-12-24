"""The rules of SCP, played: what may be laid, what a lie does, what doors do, and that nothing hidden gets out."""
from __future__ import annotations

import random

import pytest

from scripts.table import ends
from src.ai.core import bench
from src.ai.scp import quick, registry
from src.ai.scp.bot import Bot
from src.ai.scp.port import HAND, PORT, SEATS, Game, redeal
from src.cards.scp.site import CREWS, DECKS, FRONT, SITES
from src.engine import scp_core as C
from src.engine.scp_core import GUARDS, MONSTER, THIEVES, Site

PAIRS = [(g.key, t.key) for g in SITES for t in CREWS]


def site(guards: str = "corridor", thieves: str = "graves", seed: int = 1) -> Site:
    g, t = DECKS[guards], DECKS[thieves]
    return C.deal((g.boss, list(g.cards)), (t.boss, list(t.cards)), seed, FRONT)


def hold(s: Site, side: int, want) -> int:
    """A card of ``side``'s that ``want`` accepts, in its hand."""
    for zone in (s.hand[side], s.deck[side]):
        for c in zone:
            if want(s.cards[c]):
                zone.remove(c)
                s.hand[side].append(c)
                return c
    raise AssertionError("no such card in this deck")


def plain(kind: str):
    return lambda card: card.kind == kind and not card.on


def pass_turn(s: Site) -> None:
    s.do(("end",))
    while s.to_move() is not None and s.to_move()[1] == "drop":
        s.do(s.moves()[-1])


def laid(s: Site, c: int, place: int, heat: int, door: int = -1) -> None:
    """The guards lay ``c`` in a cell this turn, with heat and a door, and the turn goes to the thieves."""
    s.acts = 20
    if door >= 0:
        s.do(("door", door, place))
    s.do(("lay", c, place))
    for _ in range(heat):
        s.do(("heat", place))
    pass_turn(s)


def is_door(kind: str):
    return lambda card: card.door == kind


@pytest.mark.parametrize("kind", ["monster", "door", "order"])
def test_the_guards_may_lay_any_card(kind):
    s = site()
    c = hold(s, GUARDS, lambda card: card.kind == kind)
    assert ("lay", c, 1) in s.moves()
    s.do(("lay", c, 1))
    assert s.cells[1].card == c and s.hidden_from(THIEVES, c)


def test_a_lie_burns_a_card_and_one_more_for_each_heat_and_is_gone():
    s = site()
    c = hold(s, GUARDS, lambda card: card.kind == "order")
    laid(s, c, 2, 2)
    s.do(("gain",))
    before = len(s.hand[THIEVES])
    s.do(("run", 2))
    assert len(s.hand[THIEVES]) == before - 3 and s.score == [0, 0]
    assert s.cells[2].card == -1 and s.cells[2].heat == 0 and c in s.gone[GUARDS]


def test_thieves_with_nothing_left_to_burn_have_lost():
    s = site()
    laid(s, hold(s, GUARDS, lambda card: card.kind == "order"), 2, 5)
    while len(s.hand[THIEVES]) > 5:
        s.gone[THIEVES].append(s.hand[THIEVES].pop())
    s.do(("run", 2))
    assert s.over == (GUARDS, "burned out") and s.moves() == []


def test_a_monster_scores_for_the_guards_after_a_night_or_for_the_thieves_who_find_it():
    s = site()
    c = hold(s, GUARDS, lambda card: card.kind == MONSTER)
    s.acts = 20
    s.do(("lay", c, 1))
    while s.cells[1].heat < s.need(c, 1):
        s.do(("heat", 1))
    assert ("lock", 1) not in s.moves()
    pass_turn(s)
    robbed = s.clone()
    pass_turn(s)
    s.do(("lock", 1))
    assert s.score[GUARDS] == s.cards[c].worth and s.score[THIEVES] == 0 and s.cells[1].card == -1
    robbed.do(("run", 1))
    while robbed.asks:
        robbed.do(robbed.moves()[0])
    assert c in robbed.won[THIEVES] or robbed.cells[1].card == c


def test_doors_are_met_one_by_one_and_an_open_one_is_the_guards_to_close():
    s = site()
    door = hold(s, GUARDS, is_door("wall"))
    s.money[GUARDS] = 20
    laid(s, hold(s, GUARDS, lambda card: card.kind == "order"), 3, 0, door)
    s.do(("run", 3))
    assert s.to_move() == (GUARDS, "close")
    left = s.clone()
    price = s.price(door, 3)
    s.do(("close",))
    assert s.money[GUARDS] == 20 - price and s.to_move() == (THIEVES, "door")
    assert s.moves() == [("back",)]  # nobody in the crew breaks a wall yet, and a wall lets nobody through
    s.do(("back",))
    assert s.run is None and s.cells[3].card >= 0 and door in s.shut
    left.do(("leave",))
    assert left.run is None and left.cells[3].card == -1  # they met no closed door, so nobody asked: the last one opened


def test_breaking_costs_what_the_door_has_over_the_crew_and_then_they_may_still_turn_back():
    s = site("corridor", "wreckers")
    door = hold(s, GUARDS, is_door("wall"))
    s.money = [20, 20]
    laid(s, hold(s, GUARDS, lambda card: card.kind == "order"), 3, 0, door)
    crew = hold(s, THIEVES, lambda card: "wall" in card.breaks)
    s.do(("play", crew))
    money = s.money[THIEVES]
    s.do(("run", 3))
    s.do(("close",))
    n = s.toll(door, crew, 3)
    s.do(("break", crew))
    assert money - s.money[THIEVES] == n
    assert s.to_move() == (THIEVES, "last") and set(s.moves()) == {("open",), ("back",)}


@pytest.mark.parametrize("pair", PAIRS)
def test_a_match_of_random_moves_ends_and_loses_no_card(pair):
    for seed in range(6):
        s, rng = site(*pair, seed), random.Random(seed)
        while s.over is None:
            s.do(rng.choice(s.moves()))
            places = [*s.hand, *s.deck, *s.gone, *s.won, *s.table, [c for x in s.cells for c in [x.card, *x.doors] if c >= 0]]
            assert sorted(c for zone in places for c in zone) == list(range(len(s.cards)))


def played_to(seed: int, moves: int) -> Game:
    pair = PAIRS[seed % len(PAIRS)]
    match = registry.build_match(seed, *pair, *(registry.BOTS["quick"](seed, d) for d in pair))
    for _ in range(moves):
        d = PORT.decision(match.game)
        if d is None:
            break
        assert PORT.apply(match.game, match.bots[d.seat].decide(match.game, d, PORT)).ok
    return match.game


@pytest.mark.parametrize("seat", SEATS)
def test_dealing_the_hidden_cards_again_changes_nothing_the_seat_can_see(seat):
    changed = 0
    for seed in range(40):
        game = played_to(seed, 20 + 2 * seed)
        other = game.copied()
        redeal(other.site, SEATS.index(seat), random.Random(seed + 1))
        assert PORT.view(game, seat) == PORT.view(other, seat)
        changed += game.site.hand[1 - SEATS.index(seat)] != other.site.hand[1 - SEATS.index(seat)]
    assert changed > 20


@pytest.mark.parametrize("seat", SEATS)
def test_a_bot_chooses_the_same_whatever_lies_hidden_from_it(seat):
    asked = 0
    for seed in range(60):
        game = played_to(seed, 15 + seed)
        d = PORT.decision(game)
        if d is None or d.seat != seat:
            continue
        other = game.copied()
        redeal(other.site, SEATS.index(seat), random.Random(seed + 1))
        moves = {Bot(seat, "regular", random.Random(4)).decide(g, d, PORT).id for g in (game, other)}
        assert len(moves) == 1
        asked += 1
    assert asked > 10


def test_the_thieves_are_not_told_what_was_laid():
    from src.table.games.scp import GAME

    game = Game(site())
    c = game.site.hand[GUARDS][0]
    move = next(a for a in HAND.legal(game, HAND.decision(game)) if a.id == f"lay:{c}:1")
    name = game.site.cards[c].name
    assert name in move.label and name not in GAME.heard(game, move)


def test_the_ladder_plays_and_replays():
    first, second = (bench.run(registry, "regular", "quick", 4) for _ in range(2))
    assert first["outcomes"]["error"] == 0, [g["error"] for g in first["games"] if g["error"]]
    assert [g["digest"] for g in first["games"]] == [g["digest"] for g in second["games"]]


def test_a_break_in_dealt_again_still_stands_in_its_own_corridor():
    """A bot in the middle of a break-in once thought the open doors before it were gone."""
    s = site("corridor", "wreckers")
    s.money = [20, 20]
    inner, outer = hold(s, GUARDS, is_door("wall")), hold(s, GUARDS, is_door("alarm"))
    s.acts = 20
    s.do(("door", inner, 2))
    laid(s, hold(s, GUARDS, lambda card: card.kind == "order"), 2, 0, outer)
    s.do(("run", 2))
    s.do(("close",))
    for seed in range(20):
        dealt = s.clone()
        redeal(dealt, THIEVES, random.Random(seed))
        assert dealt.run.path == dealt.cells[2].doors


def test_a_press_conference_makes_the_guards_show_the_card_or_pay():
    s = site("corridor", "graves")
    c = hold(s, GUARDS, lambda card: card.kind == MONSTER)
    press = hold(s, THIEVES, lambda card: card.key == "press")
    laid(s, c, 1, 1)
    s.money = [5, 5]
    s.do(("play", press, 1))
    assert s.to_move() == (GUARDS, "press")
    paid = s.clone()
    s.do(("pick", (0, 1)))
    assert not s.hidden_from(THIEVES, c) and s.money == [5, 5]
    paid.do(("pick", (1, 1)))
    assert paid.hidden_from(THIEVES, c) and paid.money == [1, 9]


def test_cards_that_like_to_burn_pay_when_they_do():
    s = site("corridor", "redrite")
    bell, injury = (hold(s, THIEVES, lambda card, k=k: card.key == k) for k in ("bell", "injury"))
    pass_turn(s)
    money, hand = s.money[THIEVES], len(s.hand[THIEVES])
    s.do(("play", injury, bell))
    assert s.money[THIEVES] == money + 4 and bell in s.gone[THIEVES]
    assert len(s.hand[THIEVES]) == hand  # two gone, two drawn by the bell


def test_a_vault_that_opens_again_is_still_the_door_the_thieves_saw_close():
    s = site("corridor", "graves")
    vault = hold(s, GUARDS, lambda card: card.key == "vault")
    s.money = [20, 20]
    laid(s, hold(s, GUARDS, lambda card: card.kind == "order"), 1, 0, vault)
    assert s.hidden_from(THIEVES, vault)
    s.do(("run", 1))
    s.do(("close",))
    s.do(("back",))
    pass_turn(s)
    assert vault not in s.shut and not s.hidden_from(THIEVES, vault)
    s.wreck(vault)
    s.deck[GUARDS].append(s.gone[GUARDS].pop())
    assert s.hidden_from(THIEVES, vault)  # shuffled in again, it is any card


def test_a_door_of_an_anchored_site_lets_nobody_walk_on():
    s = site("corridor", "graves")
    anchor, alarm = hold(s, GUARDS, lambda card: card.key == "anchor"), hold(s, GUARDS, is_door("alarm"))
    s.money = [20, 20]
    s.do(("play", anchor))
    laid(s, hold(s, GUARDS, lambda card: card.kind == "order"), 1, 0, alarm)
    s.do(("run", 1))
    s.do(("close",))
    assert ("take",) not in s.moves()


def table(s: Site, side: int, key: str) -> int:
    """A card of ``side``'s deck, already on the table."""
    c = hold(s, side, lambda card: card.key == key)
    s.hand[side].remove(c)
    s.table[side].append(c)
    return c


def test_who_looks_at_the_portrait_burns_its_heat_and_the_director_draws():
    s = site("blackfiles", "serpent")
    portrait = hold(s, GUARDS, lambda card: card.key == "folder")
    s.cards = tuple(C.BOOK["portrait"] if c == portrait else card for c, card in enumerate(s.cards))  # it is in no deck since 2026-12-24
    laid(s, portrait, 1, 2)
    files, hand = len(s.hand[GUARDS]), len(s.hand[THIEVES])
    s.do(("use", next(c for c in s.table[THIEVES] if s.cards[c].key == "ilya"), 1))
    assert len(s.hand[THIEVES]) == hand - 2 and len(s.hand[GUARDS]) == files + 1
    assert s.cells[1].card == portrait  # looked at, not opened


def test_in_the_aftercare_ward_what_was_stolen_warms_what_is_laid():
    s = site("secondchance", "graves")
    table(s, GUARDS, "ward")
    is_monster = lambda card: card.kind == MONSTER  # noqa: E731
    s.acts = 9
    s.do(("lay", hold(s, GUARDS, is_monster), 1))
    assert s.cells[1].heat == 0
    lost = hold(s, GUARDS, is_monster)
    s.hand[GUARDS].remove(lost)
    s.score_up(THIEVES, lost)
    s.do(("lay", hold(s, GUARDS, is_monster), 2))
    assert s.cells[2].heat == 1


@pytest.mark.parametrize(("money", "burned", "left"), [(7, 0, 1), (3, 2, 1), (1, 3, 1)])
def test_the_benefactor_takes_money_before_a_lie_takes_cards(money, burned, left):
    s = site("corridor", "wreckers")
    laid(s, hold(s, GUARDS, lambda card: card.kind == "order"), 1, 2)  # burns three
    table(s, THIEVES, "benefactor")
    s.money[THIEVES], hand = money, len(s.hand[THIEVES])
    assert s.lie_burns(-1, 2) == burned
    s.do(("run", 1))
    assert (hand - len(s.hand[THIEVES]), s.money[THIEVES]) == (burned, left)


def test_a_bot_with_the_match_in_hand_wins_it_now():
    """It used to see the same win at the end of every line and heat another card for turns on end."""
    s = site()
    saint = hold(s, GUARDS, lambda card: card.key == "saint")
    s.hand[GUARDS].remove(saint)
    s.cells[1].card, s.cells[1].laid, s.cells[1].heat = saint, s.turn - 2, 3
    s.score[GUARDS] = C.TARGET[GUARDS] - 1
    game = Game(s)
    assert Bot("guards", "hard", random.Random(1)).decide(game, PORT.decision(game), PORT).kind == "lock"


def test_what_the_other_side_hears_is_said_from_its_side():
    """The guards read "1 of your cards burn" when it was the thieves' card (2026-12-22)."""
    rng = random.Random(3)
    heard = set()
    for g, t in PAIRS:
        s = site(g, t, seed=rng.randrange(999))
        while s.over is None:
            moves = s.moves()
            heard |= {PORT.action(s, m).label for m in moves}
            s.do(rng.choice(moves))
    assert any("of their cards" in label for label in heard)
    assert [label for label in heard if " your " in f" {label} " or " them " in f" {label} "] == []


def test_guards_on_regular_have_a_card_behind_a_door_by_the_second_round():
    """A first match, thieves against Regular, was won 11-0 without one door before a cell (2026-12-22)."""
    guarded = 0
    for n, pair in enumerate(PAIRS * 2):
        match = registry.build_match(n, *pair, *(registry.BOTS[b](n, d) for b, d in zip(("regular", "quick"), pair)))
        s = match.game.site
        while s.over is None and s.turn < 4:
            d = PORT.decision(match.game)
            assert PORT.apply(match.game, match.bots[d.seat].decide(match.game, d, PORT)).ok
        guarded += any(s.cells[p].doors for p in s.laid())
    assert guarded >= 20, f"{guarded} of {2 * len(PAIRS)}"


def regular_turn(s: Site, seed: int) -> tuple[bool, int]:
    """A whole turn of Regular's thieves: whether they broke into cell 1, and how many cards they threw away."""
    s, turn, went, thrown = s.clone(), s.turn, False, 0
    bot, dice = Bot("thieves", "regular", random.Random(seed)), random.Random(seed)
    while s.over is None and s.turn == turn:
        m = bot.move(s) if s.to_move()[0] == THIEVES else quick.pick(s, dice)
        went |= m == ("run", 1)
        thrown += m[0] == "drop"
        s.do(m)
    return went, thrown


@pytest.mark.parametrize("guards, thieves", [("nightshift", "graves"), ("blackfiles", "redrite")])
def test_thieves_on_regular_come_for_a_warm_curtain_and_do_not_throw_a_full_hand_away(guards, thieves):
    """They stayed out of every one of these and threw three cards of six away as the Red Rite, so nobody could lie to
    them (2026-12-23)."""
    s = site(guards, thieves, 3)
    laid(s, hold(s, GUARDS, lambda card: card.kind == MONSTER and card.need >= 3), 1, 1)
    s.money[THIEVES] = 6
    while len(s.hand[THIEVES]) < s.hand_limit(THIEVES):
        s.draw(THIEVES)
    turns = [regular_turn(s, seed) for seed in range(12)]
    assert sum(went for went, _thrown in turns) >= 3 and sum(thrown for _went, thrown in turns) <= 12, turns


def test_hard_turns_back_when_a_lie_would_end_the_match_and_only_a_liar_would_have_closed_that_door():
    """At 8 of 9 with three cards it walked past two alarms into a lie that burned five (2026-12-22)."""
    s = site(seed=5)
    s.turn, s.seat, s.acts, s.score, s.money = 16, THIEVES, 3, [4, 8], [7, 10]
    named = lambda *keys: [hold(s, GUARDS, lambda card: card.key == k) for k in keys]  # noqa: E731, B023
    for k in ("sato", "cross"):
        c = hold(s, THIEVES, lambda card: card.key == k)  # noqa: B023
        s.hand[THIEVES].remove(c)
        s.table[THIEVES].append(c)
    cell = s.cells[2]
    cell.doors, s.cells[1].doors, (cell.card,) = named("choir", "theater", "team"), named("vault", "lastdoor"), named("hallway")
    cell.laid, cell.heat = 15, 1
    stay = {cell.card, *cell.doors, *s.cells[1].doors}
    s.gone[GUARDS] += [c for c in s.hand[GUARDS] if c not in stay] + [s.deck[GUARDS].pop() for _ in range(8)]
    s.gone[THIEVES] += s.hand[THIEVES][3:] + [s.deck[THIEVES].pop() for _ in range(12)]
    s.hand[GUARDS], s.hand[THIEVES], s.seen = [], s.hand[THIEVES][:3], set(s.gone[GUARDS])
    s.shut.add(cell.doors[1])
    for m in (("run", 2), ("close",), ("take",)):
        s.do(m)
    assert s.lie_burns(-1, cell.heat) > len(s.hand[THIEVES]) and ("back",) in s.moves()
    game = Game(s)
    picks = [Bot("thieves", "hard", random.Random(n)).decide(game, PORT.decision(game), PORT).kind for n in range(4)]
    assert picks == ["back"] * 4


def test_a_fourth_door_is_refused_with_its_reason():
    """It slid back to the hand without a word (2026-12-22)."""
    s = site()
    s.acts = 20
    doors = [hold(s, GUARDS, lambda card: card.door) for _ in range(4)]
    for d in doors[:3]:
        s.do(("door", d, 2))
    game = Game(s)
    told = {a.placement: a.disabled_reason for a in HAND.legal(game, HAND.decision(game)) if a.source == f"k{doors[3]}" and a.kind == "door"}
    assert told["door/2"] and told["door/1"] is None


# The curtain said "If it is a lie: 1", it was The Answer Box and three cards went; with one card fewer that was the match (2026-12-23).
@pytest.mark.parametrize("money", [0, 2, 9])
def test_the_curtain_never_promises_less_than_a_lie_takes(money):
    from src.table.games.scp import GAME, lies

    s = site("blackfiles", "wreckers")
    table(s, THIEVES, "benefactor")
    box, post = hold(s, GUARDS, lambda card: card.key == "answerbox"), hold(s, GUARDS, lambda card: card.kind == "post")
    laid(s, box, 1, 1)
    s.money[THIEVES] = money
    cell = GAME.board(Game(s), "thieves")["cells"][0]
    assert cell["lies"] == lies(s, 1, THIEVES) and {x["burns"] for x in cell["lies"] if x["money"] == 0} <= {2, 4}
    for c in (box, post):
        s.cells[1].card = c
        opened, name = s.clone(), s.cards[c].name
        opened.do(("run", 1))
        said = next((x for x in cell["lies"] if x.get("name") == name), cell["lies"][-1])
        lost = len(s.hand[THIEVES]) - len(opened.hand[THIEVES]), money - opened.money[THIEVES]
        assert lost == (said["burns"], said["money"]) and lost[0] <= cell["lie_burns"]


def test_the_lies_a_curtain_may_hide_tell_nothing_of_where_a_card_lies():
    from src.table.games.scp import GAME

    for seed in range(40):
        game = played_to(seed, 20 + 2 * seed)
        said = [c.get("lies") for c in GAME.board(game, "thieves")["cells"]]
        for n in range(3):
            other = game.copied()
            redeal(other.site, THIEVES, random.Random(n))
            assert [c.get("lies") for c in GAME.board(other, "thieves")["cells"]] == said


# The Burning Elevator named the hidden door it wrecked, and Undo gave card, money and action back: every "?" could be read for nothing (2026-12-23).
def test_what_showed_something_hidden_cannot_be_taken_back():
    """Every card of the game in one pair of decks, played on whatever is hidden: a move that leaves its side with another
    board in another deal of what it cannot see has shown it something, and Undo must be closed."""
    from src.table.games.scp import GAME

    cards = [[c for c in C.BOOK.values() if c.side == side and c.kind != C.BOSS and c is not FRONT] for side in (GUARDS, THIEVES)]
    bosses = [[d.boss for d in decks] for decks in (SITES, CREWS)]
    tried: dict[tuple, int] = {}
    for seed in range(40):
        rng = random.Random(seed)
        s = C.deal((bosses[0][seed % 4], cards[0]), (bosses[1][seed // 4 % 4], cards[1]), seed, FRONT)
        for _ in range(120):
            turn = s.to_move()
            if turn is None:
                break
            s.money = [20, 20]
            game, side = Game(s), turn[0]
            moves = [a for a in HAND.legal(game, HAND.decision(game)) if not a.disabled_reason]
            for a in moves:
                key = s.cards[int(a.source[1:])].key if a.source and a.kind in ("play", "use") else turn[1]
                what = a.kind, key, any("/" in t for t in a.targets), s.cards[s.table[side][0]].key  # some leaders draw when a card is shown
                if tried.get(what, 0) >= 8:
                    continue
                tried[what] = tried.get(what, 0) + 1
                after = []
                for deal in range(4):
                    world = game.copied()
                    if deal:
                        redeal(world.site, side, random.Random(deal))
                    assert HAND.apply(world, a).ok
                    after.append(world)
                boards = [GAME.board(world, SEATS[side]) for world in after]
                if any(b != boards[0] for b in boards):
                    assert GAME.shows(game, after[0], SEATS[side], a), a.label
            assert HAND.apply(game, rng.choice(moves)).ok
            s = game.site
    played = {key for kind, key, *_ in tried if kind in ("play", "use")}
    assert played >= {c.key for side in cards for c in side if c.kind in (C.ORDER, C.JOB, C.POST, C.CREW, C.GEAR)}


# Two decks of one side were dealt against each other, and card after card "broke" in the bot's hands (`scripts/table/ends.py`, seeds 1, 3 and 5, 2026-12-24).
def test_two_decks_of_one_side_are_not_dealt():
    quick = registry.BOTS["quick"]
    for a, b in [("nightshift", "blackfiles"), ("graves", "redrite"), ("graves", "nightshift")]:
        with pytest.raises(ValueError, match="guards sit in seat 0"):
            registry.build_match(1, a, b, quick(1, a), quick(2, b))
    assert {tuple(DECKS[d].side for d in ends.pair("scp", seed)) for seed in range(1, 40)} == {(GUARDS, THIEVES)}
