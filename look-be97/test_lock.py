import threading, time, random
from src.table import store
from src.table.match import Match
from src.table.game import Setup, table_game
from tests.table.test_match import GAMES
def mk(game, i, level="regular"):
    rules = table_game(game); a, b = rules.first_match(); s = rules.seat_for(a); at = s if s is not None else 0
    return Match(i*16, Setup(game, (a, b) if at == 0 else (b, a), at, level, 1, {}, None))
def test_block(tmp_path):
    A, B = mk(GAMES[0], "a"), mk(GAMES[0], "b"); go = threading.Event()
    def hold():
        with A._hand_on: go.set(); time.sleep(2)
    threading.Thread(target=hold).start(); go.wait()
    threading.Thread(target=store.save, args=(A, tmp_path)).start(); time.sleep(.1)
    t = time.time(); store.save(B, tmp_path); print("\nB waited for A's move %.2fs" % (time.time()-t))
def test_longest():
    for g in GAMES:
        m = mk(g, "c"); r = random.Random(1); worst = 0; real = m._take
        def timed(mv):
            nonlocal worst
            t = time.time(); x = real(mv); worst = max(worst, time.time()-t); return x
        m._take = timed
        for _ in range(60):
            if m.ended: break
            m.foe_step() if m.bot_to_move else m.act(r.choice([x.id for x in m.legal() if not x.disabled_reason]))
        print("\nlongest hold", g, "%.3fs" % worst)
