import dataclasses, json, random, sys, time, uuid
from pathlib import Path
import src.table.match as M
from src.table.game import Setup
from src.server.routes.table import Seated, _page, table_game
game, seeds = sys.argv[1], [int(s) for s in sys.argv[2:]]
OUT = Path.home() / 'lab/critic10/pages'
rules = table_game(game); decks = [d.id for d in rules.decks()]
def save(m, name):
    p = _page(Seated(m), -1); o = p['over']; how = name or {True: 'won', False: 'lost', None: 'none'}[o['won']]
    (OUT / f"{game}-{m.setup.seed}-{how}{m.setup.you}.json").write_text(json.dumps(p, default=str))
    print(game, m.setup.seed, m.setup.decks, how, o, '|', ' / '.join(f"{x['by']}:{x['label'][:60]}" for x in p['steps'][-5:]), flush=True)
for seed in seeds:
    for you in (0, 1):
        try:
            r = random.Random(seed); pair = r.sample(decks, 2)
            if rules.seat_for(pair[0]) is not None: pair = [r.choice([d for d in decks if rules.seat_for(d) == 0]), r.choice([d for d in decks if rules.seat_for(d) == 1])]
            s = Setup(game, tuple(pair), you, 'regular', seed, {}, None); m = M.Match(uuid.uuid4().hex[:16], s); me = m.seats[you]
            bot = rules.bot(me, pair[you], 'regular', seed + 77); t0 = time.time(); gave = you == 0 and seed == seeds[0]
            while m.ended is None and time.time() - t0 < 400:
                if m.foe_step(): continue
                now = m.now; d = rules.port.decision(now.game)
                with M.counted(M.Counter(1 << 24)), M.uncollected(): c = bot.decide(now.game, d, rules.port).id
                a = m._named(c)
                if a is None or a.disabled_reason or m.act(a.id): a = [x for x in now.moves if not x.disabled_reason][-1]; m.act(a.id)
            if m.ended is None: print(game, seed, you, 'not over', len(m.log)); continue
            save(m, None)
            if gave:
                g = M.Match.replay(uuid.uuid4().hex[:16], s, m.log[:len(m.log) * 2 // 3]); g.concede(g.you); save(g, 'gave')
        except Exception as e: print(game, seed, type(e).__name__, str(e)[:200], flush=True)
