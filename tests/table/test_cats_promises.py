"""What Cats promises at the table: a forecast comes true or says that it does not know, a story is told in its order and names who did it, and nothing
hidden is shown. Above each test: what a player met, and when (December 2026)."""
from __future__ import annotations

import random
import re

import pytest

from src.ai.cat_house import bets
from src.ai.cat_house.bets import bet
from src.ai.cat_house.port import PORT, action, cat_id, covered, heard
from src.cards.cats.house import CATS, DECKS, HEADS
from src.engine import cat_house as E
from src.table.game import Setup
from src.table.games.cats import GAME, WHO
from src.table.match import Match
from src.wiki import about
from tests.table.cats_house import CALM, Table, any_match, cats, fight, played
from tests.table.matches import begin

SEATS = ("p1", "p2")


# ── A forecast ───────────────────────────────────────────────────────────────


def differs(shown, is_, path="") -> list[str]:
    """Where a preview says for sure what is not so."""
    if isinstance(shown, dict) and shown.get("unsure"):
        return []
    if isinstance(shown, dict) and isinstance(is_, dict):
        return [d for k in shown if k in is_ and k != "bets" for d in differs(shown[k], is_[k], f"{path}.{k}")]
    if isinstance(shown, list) and isinstance(is_, list) and any(isinstance(one, dict) and one.get("unsure") for one in shown):  # who may come as well makes it longer: who is named in it is there
        return [f"{path}: {one} is not in {is_}" for one in shown if not (isinstance(one, dict) and one.get("unsure")) and one not in is_]
    if isinstance(shown, list) and isinstance(is_, list) and len(shown) == len(is_):
        return [d for i, v in enumerate(shown) for d in differs(v, is_[i], f"{path}.{i}")]
    return [] if shown == is_ else [f"{path}: {shown} is {is_}"]


# 22: three deals of what is hidden agreed by chance, and a guess was shown as a fact: against a cat under the blanket, and when a cat brings a friend,
# 16 previews in 100 had such a number.
def test_what_a_preview_calls_sure_is_so():
    for seed, mine in enumerate(("Couch Empire", "Snack Rush", "Shadow Cats", "Naptime Denial")):
        match, rng = Match("0" * 16, Setup("cats", (mine, ("Shadow Cats", "Couch Empire")[seed % 2]), 0, "regular", seed)), random.Random(seed)
        match.bots = begin("cats", seed, 0).bots
        while match.ended is None:
            while match.foe_step():
                pass
            if match.legal():
                move = rng.choice(match.legal())
                shown = match.preview(move.id)["board"]
                match.act(move.id)
                assert differs(shown, match.board()) == [], move.label


def comes_to(h: E.House) -> list[E.House]:
    """Every way the winner may choose, played."""
    if h.phase not in (E.PLACE, E.CHOOSE):
        return [h]
    out = []
    for move in E.legal(h):
        then = h.copy()
        E.play(then, move)
        out += comes_to(then)
    return out


# 22: the Cat Burglar's theft came unannounced: the preview said +4 for them and nothing for me, and it was +6 and -2. Nothing is hidden here, so what is
# left open is a choice: the best of it is what is said, and all of it lies in the span, unless it is a worse bargain than another.
@pytest.mark.parametrize("key", [k for k, c in CATS.items() if c.power.asks or c.power.picks])
def test_a_preview_counts_what_the_winner_may_choose(key):
    met = 0
    for seed in range(40):
        rng = random.Random(seed)
        pool = [CATS[k] for k in rng.sample(sorted(set(CATS) - {key}), 27)] + [CATS[key]]
        h = E.deal(((HEADS["karen"], tuple(pool[:14])), (HEADS["gary"], tuple(pool[14:]))), seed)
        while h.phase != E.OVER:
            its = [m for m in E.legal(h) if m != E.PASS and h.cats[m >> 2].key == key] if h.phase in (E.LEAD, E.ANSWER) else []
            move = rng.choice(its or E.legal(h))
            if h.phase == E.ANSWER and key in (h.cats[h.trick.lead].key, h.cats[move >> 2].key):
                me, h.seen = 1 - h.leader, [(1 << 32) - 1] * 2
                was, after = (E.score(h, me), E.score(h, 1 - me)), h.copy()
                E.play(after, move)
                if h.cats[after.trick.best or 0].power.brings is None and after.phase in (E.PLACE, E.CHOOSE):
                    met += 1
                    shown, mine = bet(h, me, move >> 2), after.trick.winner == me
                    you, foe = (shown["won" if mine else "lost"][who]["points"] for who in WHO)
                    ends = [(E.score(w, me) - was[0], E.score(w, 1 - me) - was[1]) for w in comes_to(after)]
                    gain = lambda end: (end[0] - end[1]) * (1 if mine else -1)
                    best = max(map(gain, ends))
                    assert shown["asks"] == [("foe", "you")[mine]]
                    assert (you[1], foe[1]) in ends and gain((you[1], foe[1])) == best
                    assert all(you[0] <= a <= you[2] and foe[0] <= b <= foe[2] or gain((a, b)) < best for a, b in ends)
            E.play(h, move)
    assert met > 3


# 22: losing to the Earl looked like nothing: that both cats may come to your full bowl was not said.
def test_an_answer_in_sight_shows_what_they_may_do_with_it():
    h = Table("earl", "sneaky:9 sneaky:1", their_lies=cats(3, "bowl")).lead("earl", "couch").h
    board = GAME.board(h, "p2")
    full, sick = 3 * E.BOWL_POINTS, 5 * E.SICK_POINTS
    assert board["bets"][cat_id(E.SIDE)]["lost"]["you"]["points"] == [sick - full, sick - full, 0]
    assert cat_id(E.SIDE + 1) not in board["bets"], "the Earl does not win against that one"


# 24: four of the six leads a player won brought less than had stood over the cat: it was the middle of all they might answer with (critic-14c: over
# Princess Mayhem stood "+2", and she brought 24). Whatever is hidden is dealt again here, and they answer as well as they can.
def test_a_lead_promises_what_their_likely_best_answer_leaves():
    as_good = better = deals = 0
    for seed in range(24):
        h, rng = any_match(seed), random.Random(seed)
        while h.round < 4 + seed % 6 or h.phase != E.LEAD:
            E.play(h, rng.choice(E.legal(h)))
        me, lead = h.leader, rng.choice(E.legal(h))
        found, was = bet(h, me, lead >> 2, lead & 3), bets._worth(h, me)
        told = bets.swing(tuple(found["answered"][who][what] for who in WHO for what in ("points", "better")))
        for _ in range(8):
            deal = h.copy()
            E.redeal(deal, me, rng)
            E.play(deal, lead)
            comes = []
            for answer in E.legal(deal):
                then = deal.copy()
                E.play(then, answer)
                comes.append(bets.swing(tuple(x - y for x, y in zip(bets.ends(then, me)[0], was))))
            deals, as_good, better = deals + 1, as_good + (min(comes) <= told), better + (min(comes) < told)
    assert as_good / deals > bets.LIKELY - 0.05, "they mostly hold an answer as good as that"
    assert better / deals < bets.LIKELY + 0.05, "and mostly none that is better"


# A cat that beat all thirteen of theirs had "0 ... +4" over the sunbeam and "+3 ... 6" over the bowl: one of them spoils the sunbeam, and is named
# (a player, 2026-12-29). Where more than one brings the least, nobody is.
def test_the_one_cat_that_brings_the_worst_of_a_lead_is_named():
    t = Table("brigadier sneaky:0", "eclipse sleek:1 sleek:2 sleek:3", lies="sneaky:1@sunbeam sneaky:2@sunbeam")
    worst = [bet(t.h, 0, t.cat("brigadier", 0), place) for place in (E.SUNBEAM, E.BOWL)]
    assert [b["lost"] for b in worst] == [None, None] and [b["won"]["you"]["points"][0] for b in worst] == [0, 6]
    assert [b["answered"]["you"]["worst"]["points"] for b in worst] == ["eclipse", None]


# The same with their hand in sight: no guess is left in it, and the cats of their deck are out of it.
def test_a_lead_is_sure_of_what_is_seen():
    answers = ("toby", "sleek:9", "fluffy:2")
    t = Table("brigadier sneaky:0", " ".join(answers), later=("", "biscuit"))
    assert len(bet(t.h, 0, t.cat("brigadier", 0), E.BOWL)["rivals"]) == 4
    t.h.seen[0] = sum(1 << c for c in t.h.hand[1])
    found = bet(t.h, 0, t.cat("brigadier", 0), E.BOWL)
    ends = [Table("brigadier sneaky:0", " ".join(answers), later=("", "biscuit")).lead("brigadier", "bowl").answer(key).scores for key in answers]
    assert tuple(found["answered"][who]["points"] for who in WHO) == min(ends, key=lambda end: (end[0] - end[1], *end)) and len(found["rivals"]) == 3


# 28: over Princess Mayhem stood +3, sure, and 2 came: three of the four answers in sight were as good for them, and the sign was told by the first of them.
def test_no_answer_as_good_for_them_brings_less_than_the_sign():
    split = 0
    for seed in range(40):
        h, rng = any_match(seed), random.Random(seed)
        while h.round < 4 + seed % 6 or h.phase != E.LEAD:
            E.play(h, rng.choice(E.legal(h)))
        me, was = h.leader, bets._worth(h, h.leader)
        h.seen[me] |= sum(1 << c for c in h.hand[1 - me])
        for lead in E.legal(h):
            if any(h.cats[c].power.brings is not None for c in (lead >> 2, *h.hand[1 - me])):
                continue  # what comes out of a deck is not in sight
            E.play(led := h.copy(), lead)
            comes = []
            for answer in E.legal(led):
                E.play(then := led.copy(), answer)
                comes.append(tuple(x - y for x, y in zip(bets.ends(then, me)[0], was)))
            best = min(map(bets.swing, comes))
            mine, theirs = zip(*((end[0], end[2]) for end in comes if bets.swing(end) == best))
            split += len(set(mine)) > 1
            told = bet(h, me, lead >> 2, lead & 3)["answered"]
            assert (told["you"]["points"], told["foe"]["points"]) == (min(mine), max(theirs))
            # 28: "+2" stood on a couch as if it were sure, and Loud Kevin, in sight, would have emptied it: how good the cats get may be worse with any cat they are seen to hold.
            assert (told["you"]["better"], told["foe"]["better"]) == (min(end[1] for end in comes), max(end[3] for end in comes))
    assert split


# ── A move and its name ──────────────────────────────────────────────────────


# 22: the Earl's offer was refused every time it was taken, and the match broke when one of the two cats had run off.
@pytest.mark.parametrize("answer", ["sneaky:1", "fluffy:1", "knives", "phantom", "crumpet", "toby"])
def test_every_choice_that_is_offered_can_be_made(answer):
    for key in (k for k, c in CATS.items() if c.power.asks or c.power.picks):
        h = played(key, answer, "couch", lies="sneaky:4@sunbeam", their_lies="sneaky:5@bowl").h
        while (d := PORT.decision(h)) is not None and h.phase in (E.PLACE, E.CHOOSE):
            moves = PORT.legal(h, d)
            assert all(PORT.apply(h.copy(), a).ok for a in moves), key
            PORT.apply(h, moves[-1])


# 22: the headline was "You take both cats to the couch" while Cinnamon Bun walked home.
@pytest.mark.parametrize("other, heads, who", [
    ("sneaky:1", ("nobody", "nobody"), "Both cats"), ("cinnamon", ("nobody", "nobody"), "Cinnamon Bun goes home"),
    ("sneaky:1", ("nobody", "reginald"), "sneaky:1 goes home"), ("knives", ("nobody", "nobody"), "Mister Whiskers runs off")])
def test_a_place_picked_says_who_really_goes_there(other, heads, who):
    h = played("whiskers", other, "couch", heads=heads).h
    assert who in next(a.label for a in PORT.legal(h, PORT.decision(h)) if a.id == "place:sunbeam")


# Who lies under the blanket is said to its owner only, and The Unobserved does not say the place either; nor does the id of a cat, which is in the move the
# other side is sent, tell which cat it is. "Your couch" is the couch of who reads.
def test_a_covered_lead_is_named_to_its_owner_only():
    h = Table("knives unobserved", "sleek:7 sleek:6").h
    said = {a.id: (a.label, heard(h, a)) for a in PORT.legal(h, PORT.decision(h))}
    assert "Knives" in said[f"lead:{cat_id(0)}:bowl"][0] and "Knives" not in said[f"lead:{cat_id(0)}:bowl"][1] and "bowl" in said[f"lead:{cat_id(0)}:bowl"][1]
    assert not re.search("Unobserved|bowl", said[f"lead:{cat_id(1)}:bowl"][1])
    h.seen[1] = 1  # it was woken from a house in plain sight
    assert "Knives" in heard(h, PORT.legal(h, PORT.decision(h))[0])
    assert len({Match("0" * 16, Setup("cats", tuple(list(DECKS)[:2]), 0, "regular", seed)).now.game.cats[0].name for seed in range(12)}) > 3
    t = played("burglar", CALM, "bowl", their_lies="sleek:5@couch")
    take = next(a for a in PORT.legal(t.h, PORT.decision(t.h)) if "sleek:5" in a.label)
    assert "their couch" in take.label and "your couch" in heard(t.h, take)


# Nor does anything on the board: dealt anew, all that a side cannot see leaves its board as it was, to the last sign (R, BRIEF.md: hidden is hidden).
def test_nothing_on_the_board_hangs_on_what_lies_hidden():
    blankets = 0
    for seed in range(8):
        h, rng = any_match(seed, pool=seed % 2 == 0), random.Random(seed)
        while h.phase != E.OVER:
            for me, seat in enumerate(SEATS):
                blankets += covered(h, me)
                E.redeal(other := h.copy(), me, rng)
                assert GAME.board(other, seat) == GAME.board(h, seat)
            E.play(h, rng.choice(E.legal(h)))
    assert blankets


# 29: her trade came out of nothing for whoever met it. Both see where she could trade as long as she may still come, and the trade then happens there alone.
def test_where_the_princess_could_trade_is_told_before_she_is_led():
    of = {"lies": f"{cats(2, 'bowl')} sneaky:7@couch", "their_lies": "sneaky:8@bowl sneaky:9@couch"}
    h = Table(f"mayhem {CALM}", f"sneaky:9 {CALM}", **of).h
    assert [GAME.board(h, seat)[who]["trades_at"] for seat, who in (("p1", "you"), ("p2", "foe"), ("p1", "foe"))] == [["bowl"], ["bowl"], []]
    assert [place for place in E.PLACES if "sneaky:7" in (t := played("mayhem", "sneaky:9", place, **of)).at(1, place) or "sneaky:0" in t.at(1, place)] == ["bowl"]


# The sign between the two cats says which number wins, and the lesson names cats that really win, those that bring both home, and when none does.
def test_the_sign_and_the_lesson_say_who_really_wins():
    for lead, number in (("scrappy:5", "smaller"), ("fluffy:5", "bigger"), ("sleek:12", "bigger")):
        t = Table(f"{lead} {CALM}", "sleek:3 sleek:9").lead(lead, "couch")
        board, wins, both = GAME.board(t.h, "p2"), [], []
        for answer in ("sleek:3", "sleek:9"):
            after = Table(f"{lead} {CALM}", "sleek:3 sleek:9").lead(lead, "couch").answer(answer)
            wins += [cat_id(t.cat(answer, 1))] * (answer in after.at(1, "couch"))
            both += [cat_id(t.cat(answer, 1))] * ({answer, lead} <= after.at(1, "couch"))
        assert number in board["cards"]["stake"]["name"], lead
        assert (board["you"]["takes"], board["you"]["both"], board["you"]["loses"]) == (wins, both, not wins), lead


# Whoever answers a cat under the blanket is told which ones it may be: a Sneaky one nobody has seen, and one that hides its place only where none is named.
def test_what_may_lie_under_the_blanket():
    for led, may in (("knives", {"knives", "sneaky:5"}), ("unobserved", {"unobserved"})):
        h = Table("knives unobserved sneaky:5 fluffy:4", "sleek:7 sleek:6").lead(led, "couch").h
        told = GAME.board(h, "p2")["bets"]
        assert len(told) == 2 and all({who for who, *_ in bet["rivals"]} == may for bet in told.values())


# ── How a round is told ──────────────────────────────────────────────────────

GOES = ("lies", "moves", "leaves", "visits", "returns")


def told(t: Table, lead: str, place: str, answer: str) -> list[dict]:
    """What the page of side 0 is told of the answer to its lead."""
    t.lead(lead, place)
    before, move = t.h.copy(), 4 * t.cat(answer, 1)
    said, t.h.events = action(t.h, move), []
    E.play(t.h, move)
    return GAME.beats(before, t.h, said, "p1")


def counted(beat: dict, who: str = "you") -> dict[str, int]:
    return {cid: sum(parts.values()) for cid, parts in beat["gains"][who]}


def turned_back(score: dict[str, int], beats: list[dict]) -> list[str]:
    """Whose score goes up and down again (or down and up) while cats go somewhere; what is traded has gone before the two of the trick lie down."""
    score, ways, back, trade = dict(score), {who: set() for who in WHO}, [], False
    for last, beat in zip([{"kind": ""}, *beats], beats):
        if beat["kind"] not in (*GOES, "counts") or last["kind"] not in (*GOES, "counts") or trade and beat["kind"] not in ("moves", "counts"):
            ways, trade = {who: set() for who in WHO}, beat["kind"] == "moves"
        for who, was in score.items():
            score[who] = beat["set"].get(f"{who}.score", was)
            if score[who] != was:
                ways[who].add(score[who] > was)
            if len(ways[who]) == 2:
                back.append(who)
    return back


# Whatever is told one after another ends at the board as it stands, for both sides; a score goes one way while cats go somewhere, is the sum of its three
# places and of what cats did, and whoever is sent away is told by whom.
def test_what_is_told_adds_up_to_the_board():
    for seed in range(8):
        h, rng = any_match(seed, pool=True), random.Random(seed)
        while h.phase != E.OVER:
            before, h.events = h.copy(), []
            E.play(h, move := rng.choice(E.legal(h)))
            for side, seat in enumerate(SEATS):
                shown, ends = GAME.board(before, seat), GAME.board(h, seat)
                beats = GAME.beats(before, h, action(before, move), seat)
                assert not turned_back({who: shown[who]["score"] for who in WHO}, beats)
                for beat in beats:
                    assert beat["kind"] not in ("moves", "leaves") or beat["sent_by"]
                    for path, value in beat["set"].items():
                        at, _, key = path.rpartition(".")
                        (shown[at] if at else shown)[key] = value
                    assert beat["kind"] in GOES or all(shown[who]["score"] == sum(shown[who]["points"].values()) for who in WHO)
                assert all(shown[who][key] == ends[who][key] for who in WHO for key in ("score", "sick", "points", "bowl_each", "counts", *E.PLACES))


# 24, critic-12a: ten cats walked from a sick bowl into the sun, which is well for as long as only some of them have left: the number went from -8 up to 21
# and down to 13. Now it waits for the last of them, and says what each brought.
def test_a_score_waits_until_the_last_cat_lies_down():
    t = Table("doctor " + CALM, "sneaky:1 " + CALM, lies=cats(8, "bowl"), heads=("nobody", "zoomies"))
    was, beats = t.scores[0], told(t, "doctor", "bowl", "sneaky:1")
    walk = next(i for i, b in enumerate(beats) if b["kind"] == "moves")
    assert was < 0 < t.scores[0] and all("you.score" not in b["set"] for b in beats[walk:] if b["kind"] in GOES)
    [counts] = [b for b in beats if b["kind"] == "counts"]
    assert counts["set"]["you.score"] == t.scores[0] and sum(counted(counts).values()) == t.scores[0] - was


# 23: the number was at -5 before anybody had turned green, and nobody saw that Two Dinners at the other house had done it.
def test_they_are_sick_first_and_then_the_points_fall_cat_by_cat():
    t = Table("tufts " + CALM, "dinners " + CALM, lies=cats(4, "bowl"), their_lies="sneaky:5@bowl")
    dinners, beats = cat_id(t.cat("dinners", 1)), told(t, "tufts", "bowl", "dinners")
    comes, fills, sick, falls = beats[-4:]
    assert [b["kind"] for b in beats[-4:]] == ["lies", "fills", "sick", "falls"] and comes["cat"] == fills["cat"] == dinners
    assert not {"you.sick", "you.score", "you.points"} & set(comes["set"]) and sick["set"]["you.sick"] and "you.score" not in sick["set"]
    assert falls["set"]["you.score"] == t.scores[0] and sorted(counted(falls).values()) == [E.SICK_POINTS - E.BOWL_POINTS] * 4 + [E.SICK_POINTS]


# 24, critic-12a: the last page named the Landlord, who brought one point of seven, and not Maximum Carnage, who had beaten him: the round is played again
# without one thing at a time. Where a power changes nothing it is not named.
def test_the_last_page_is_told_what_decided_a_round():
    def without(t: Table, *fight: str) -> dict:
        """What each of them brought: whom, and which way."""
        said, way = told(t, *fight)[0]["without"], lambda n: "+" if n > 0 else "-" if n else "0"
        return {"cats": {t.h.cats[c].key: way(n) for c in t.h.cats for cid, n in said["cats"].items() if cat_id(c) == cid},
                "sick": {who: way(n) for who, n in said["sick"].items()}, "won": way(said["won"])}
    t = Table("landlord " + CALM, "carnage " + CALM, lies="sneaky:1@couch", their_lies=cats(2, "couch"))
    assert without(t, "landlord", "bowl", "carnage") == {"cats": {"landlord": "-"}, "sick": {}, "won": "+"} and t.scores == (0, 7)
    t = Table("sneaky:5 " + CALM, "hairball " + CALM, lies=cats(3, "bowl"), their_lies="sneaky:4@bowl")
    assert without(t, "sneaky:5", "couch", "hairball") | {"won": ""} == {"cats": {}, "sick": {}, "won": ""}
    t = Table("whispertoes " + CALM, "hairball " + CALM, lies=cats(2, "bowl"))
    assert without(t, "whispertoes", "bowl", "hairball") == {"cats": {"hairball": "+"}, "sick": {"you": "+"}, "won": "-"}


# 24: three cats of a couch ran into the sun, and nothing said that Loud Kevin, just won, had driven them.
def test_whoever_is_sent_away_is_told_by_whom():
    t = Table("landlord " + CALM, "kevin " + CALM, lies="crumpet@couch biscuit@couch")
    beats, cards = told(t, "landlord", "couch", "kevin"), GAME.board(t.h, "p1")["cards"]
    ran = [(cards[b["cat"]]["key"], cards[b["sent_by"]]["key"], b["does"]) for b in beats if b["kind"] == "moves"]
    assert ran == [(key, "kevin", "drives") for key in ("crumpet", "biscuit", "landlord")]
    t = Table("landlord " + CALM, "carnage " + CALM, their_lies="crumpet@couch")
    beats, cards = told(t, "landlord", "couch", "carnage"), GAME.board(t.h, "p1")["cards"]
    assert {(cards[b["cat"]]["key"], cards[b["sent_by"]]["key"]) for b in beats if b["kind"] == "leaves"} == {("crumpet", "carnage"), ("landlord", "carnage")}


# ── What stands on the table ─────────────────────────────────────────────────


# The number of a place is that of the rules and adds up from the sentence beside it; the basket counts the cats that come, and says who stays in it and not
# in which order.
def test_what_a_place_and_the_basket_say_is_so():
    for seed in range(8):
        h, rng = any_match(seed), random.Random(seed)
        while h.phase != E.OVER:
            E.play(h, rng.choice(E.legal(h)))
            board = GAME.board(h, "p1")
            comes = board["you"]["comes"]
            assert comes == (E.MORE if h.round <= E.HALF else 0) and (str(comes) in board["cards"]["basket"]["name"]) == bool(comes)
            assert board["you"]["stays"] == ([] if comes else sorted((h.cats[c].key, h.cats[c].number) for c in h.library[0])) and not board["foe"]["stays"]
            for side, who in enumerate(WHO):
                for place in (E.SUNBEAM, E.BOWL):
                    card, points = board["cards"][f"{who}_{E.PLACES[place]}"], E.points(h, side)[E.PLACES[place]]
                    text = card["text"]
                    assert f"{'your' if side == 0 else 'their'} {E.PLACES[place]}" in text
                    many = len(h.lie[side][place]) + sum(m.count(" and ") + 1 for m in re.findall(r"([^.]+) counts? (?:as two|here too)", text))
                    sick, own = re.search(r"holds \d+: all are sick, and each costs (\d+)", text), re.search(r"Cinnamon Bun is worth (\d+)", text)
                    each = -int(sick[1]) if sick else int(re.match(r"\d+", text)[0])
                    assert each * (many - bool(own)) + (int(own[1]) if own else 0) == points == int(re.search(r"(−?\d+) points?$", card["name"])[1].replace("−", "-")), text


# 23: a cat of theirs spoke of "your couch" and meant theirs. Its two readings are one another turned round, and which is read goes by the house it works for.
def test_a_cat_speaks_to_who_reads():
    turned = {"you": "they", "your": "their", "yours": "theirs", "they": "you", "their": "your", "theirs": "yours"}
    sides = lambda says: [w for w in re.findall(r"\w+", E.plain(says).lower().replace("even when they lose", "")) if w in turned]  # "they" are cats there
    for of in (*(c.power for c in CATS.values()), *HEADS.values()):
        read = iter(sides(of.theirs))
        assert bool(of.theirs) >= bool(sides(of.says)) and (not of.theirs or all(turned[w] in read for w in sides(of.says))), of.text
    t = Table("landlord sneaky:1", "delilah sneaky:2")
    t.lead("landlord", "couch").answer("delilah")  # he wins her: she works for the first house now
    said = [{c["key"]: c["says"] for c in GAME.board(t.h, seat)["cards"].values() if c["kind"] == "cat"} for seat in SEATS]
    for key in ("landlord", "delilah"):
        assert (said[0][key], said[1][key]) == (CATS[key].power.says, CATS[key].power.theirs)


# 27: Ottoman said 3 on Karen's couch and gave 4, and Loafington II said that each cat is worth 3 in a sun of which the Zoomies had taken 1. What the two say
# they give is what the house has more by them, whoever is at the head of either.
@pytest.mark.parametrize("head", HEADS)
def test_a_cat_gives_what_it_says_in_every_house(head):
    says = lambda t, key: next(c["text"] for c in GAME.board(t.h, "p1")["cards"].values() if c.get("key") == key and c["kind"] == "cat")
    t = Table(f"ottoman {CALM}", f"sneaky:1 {CALM}", heads=(head, "nobody"))
    gives, another = map(int, re.search(r"(\d+) better, not (\d+)", says(t, "ottoman")).groups())
    assert GAME.board(t.lead("ottoman", "couch").answer("sneaky:1").h, "p1")["you"]["couch_better"] == gives + another
    three = [Table(f"{one} {CALM}", f"sneaky:0 {CALM}", lies=cats(3, "sunbeam"), heads=("nobody", head)) for one in ("sneaky:3", "loafington")]
    more = int(re.search(r"worth (\d+) more", says(three[1], "loafington"))[1])
    plain, his = (GAME.board(t.lead(one, "sunbeam").answer("sneaky:0").h, "p1")["you"]["sun_each"] for t, one in zip(three, ("sneaky:3", "loafington")))
    assert his == plain + more


# 27: nothing said who leads the next round. The sign between the two cats does now, and it is so, whoever wins. 28, E4: it said "Whoever loses leads" where
# Greg's rule did it, and that was taken for the rule of the game: then it names him.
def test_who_leads_next_is_who_was_named():
    named = set()
    for seed in range(40):
        h, rng = any_match(seed, pool=seed % 2 == 0), random.Random(seed)
        h.events, said = [], None
        while h.phase != E.OVER:
            if h.phase in (E.LEAD, E.ANSWER):
                says, leader, lead, now = GAME.board(h, "p1")["cards"]["stake"]["text"], h.leader, h.trick.lead, h.round
                said = re.search(r"(You|They|whoever loses|you|they) leads? the next round(?: unless (.+) wins| too if (?:you|they) lose)?\.", says)
                assert bool(said) == (h.round < E.ROUNDS) and (not said or said[1][0].isupper() or "By the rule of Greg" in says), says
            trick = h.trick
            E.play(h, rng.choice(E.legal(h)))
            if h.phase == E.LEAD and h.round > now and said:
                again = h.cats[trick.best].power.again and not h.cats[trick.other].power.quiets
                if said[2] is None and again:  # the cat that answered, or one that came from under the blanket: nobody knew of her
                    continue
                if said[2] is None or trick.winner != leader:
                    assert h.leader == {"You": 0, "They": 1}.get(said[1], 1 - trick.winner), says
                named.add(said[1])
    assert named >= {"You", "They", "you", "they"}


# 24: sixteen answers of the wikis were partly untrue. What it says beats a cat does: the smallest number, the smaller one against a Scrappy lead, The Shadow Loaf.
def test_what_the_wiki_says_beats_a_cat_does():
    said = {a.card: a.answer for a in about.read("cats") if a.ask.startswith("How do I beat ")}
    assert said
    for key, c in ((k, c) for k, c in CATS.items() if c.name in said):
        least = lambda wins: next(n for n in range(15) if wins(n))
        assert re.search(rf"an? {least(lambda n: fight(f'sneaky:{n}', key) == 0)}\b", said[c.name]), c.name
        assert [n for n in range(15) if fight(f"scrappy:{n}", key) == 0] == list(range(c.number + 1)) and re.search(rf"Scrappy cat with an? {c.number} or less", said[c.name]), c.name
        if c.breed == E.SCRAPPY:
            assert [n for n in range(15) if fight(key, f"sneaky:{n}") == 1] == list(range(c.number)) and re.search(rf"\ban? {c.number - 1} or less", said[c.name]), c.name
        else:
            assert re.search(rf"an? {least(lambda n: fight(key, f'sneaky:{n}') == 1)} or more", said[c.name]), c.name
        loaf = c.number > 1 and (fight("shadowloaf", key) == 0 or c.breed != E.SCRAPPY and fight(key, "shadowloaf") == 1)
        assert loaf == ("The Shadow Loaf" in said[c.name]), c.name
