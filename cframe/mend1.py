def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
sub('tests/table/test_a_match_outlives_an_update.py',[
('''# The server ended while a move was being written: its steps are there and the match does not count them.
def test_a_step_that_was_only_half_written_is_not_missed(tmp_path):
''','''# The server ended while a move was being written: its steps are there and the match does not count them; nor do they stop it when the rules have
# changed as well, and its steps are all there is.
@pytest.mark.parametrize("rules", ["the same", "other"])
def test_a_step_that_was_only_half_written_is_not_missed(rules, tmp_path, monkeypatch):
'''),
('''        file.write('["p1",{"n":99')
    again, _ = store.load(match.id, tmp_path)
''','''        file.write('["p1",{"n":99')
    if rules == "other":
        monkeypatch.setattr(Match, "replay", refused)
    again, _ = store.load(match.id, tmp_path)
'''),
('''    assert seen(again) == was
    walk(again, rng, 2)
''','''    assert seen(again) == was
    again.bots = match.bots
    walk(again, rng, 2)
'''),
('''    assert store.load(store.sits_at("BCDF-2345", tmp_path)["match"], tmp_path) is not None

''','''    assert store.load(store.sits_at("BCDF-2345", tmp_path)["match"], tmp_path) is not None


# 22: and of the two the later one stays, however long the first takes: else a move that was made is gone after a restart.
def test_of_two_saves_at_once_the_later_one_stays(tmp_path, monkeypatch):
    match = seat_two("hearthstone", 3)
    store.save(match, tmp_path)
    written, second = match.written, threading.Thread(target=store.save, args=(match, tmp_path))

    def slow():
        first = written()
        monkeypatch.setattr(match, "written", written)
        assert match.act(enabled(match, match.mover)[0].id, match.mover) is None
        second.start()
        second.join(0.2)
        return first
    monkeypatch.setattr(match, "written", slow)
    store.save(match, tmp_path)
    second.join(20)
    assert store.load(match.id, tmp_path)[0].seen == match.seen

'''),
])
sub('tests/table/test_what_a_match_promises.py',[
('''        match.foe_step()
        assert match.patience() < late

''','''        match.foe_step()
        assert match.patience() < late


# 22: and it begins when the person has moved, not while they think: after a long look at the board the opponent only ended its turns.
def test_the_opponents_clock_does_not_run_while_the_person_thinks():
    match = begin("cats", 1)
    theirs(match)
    match.patience.since -= 1000
    late = match.patience()
    assert match.act(enabled(match)[0].id) is None and match.patience() < late

'''),
])
sub('tests/table/test_a_visiting_ai.py',[
('''# 22: both sides were told the name of a card that broke in a hand.
def test_a_card_that_breaks_in_a_hand_is_not_named_to_the_other_side(monkeypatch):
''','''# 22: both sides were told the name of a card that broke in a hand: when the move was taken back, and when it stood without its effect.
@pytest.mark.parametrize("taken_back", [True, False])
def test_a_card_that_breaks_in_a_hand_is_not_named_to_the_other_side(taken_back, monkeypatch):
'''),
('''    monkeypatch.setattr(hand, "apply", lambda game, a: 1 / 0 if a.id == move.id else real(game, a))
    assert "broke" in match.act(move.id, mover)
    step = match.seen[reader][-1]
    assert step.kind == "fault" and name not in step.label
''','''
    def apply(game, a):
        try:
            return 1 / 0 if a.id == move.id else real(game, a)
        except ZeroDivisionError:
            if taken_back:
                raise
            faults.skip(name, "effect")
            return real(game, a)
    monkeypatch.setattr(hand, "apply", apply)
    assert bool(match.act(move.id, mover)) == taken_back
    told = {seat: next(s.label for s in reversed(match.seen[seat]) if s.kind == "fault") for seat in match.seats}
    assert name not in told[reader] and (taken_back or name in told[mover])
'''),
('''from src.ai.core.port import Action, Decision, Result
''','''from src.ai.core.port import Action, Decision, Result
from src.engine import faults
'''),
])
sub('tests/table/test_nobody_is_kept_waiting.py',[
('''    match, rng = begin("cats", 0), random.Random(0)
    while not match.ended:
        theirs(match)
        if moves := [a.id for a in enabled(match)]:
            assert not all(match.loses([a]) for a in moves)
            match.act(rng.choice(moves))
''','''    for seed in range(99):
        match, rng, lost = begin("cats", seed), random.Random(seed), False
        while not match.ended:
            theirs(match)
            if moves := [a.id for a in enabled(match)]:
                assert not all(match.loses([a]) for a in moves)
                lost = lost or len(moves) > 1 and all(match.ahead([a])["lost"] for a in moves)
                match.act(rng.choice(moves))
        if lost:
            break
    assert lost, "no match was lost before its last trick"
'''),
])
