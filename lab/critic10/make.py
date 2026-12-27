"""make.py <game> <seeds...>: matches of two Regular bots, each written as the page has it from both seats."""
import dataclasses, json, random, sys, time, uuid
from pathlib import Path
from src.table.game import Setup
from src.table.match import Match
from src.server.routes.table import Seated, _page, table_game
game, seeds = sys.argv[1], [int(s) for s in sys.argv[2:]]
OUT = Path.home() / 'lab/critic10/pages'; OUT.mkdir(parents=True, exist_ok=True)
rules = table_game(game); decks = [d.id for d in rules.decks()]
for seed in seeds:
    try:
        r = random.Random(seed); pair = r.sample(decks, 2); seat = rules.seat_for(pair[0])
        if seat is not None:
            pair = [r.choice([d for d in decks if rules.seat_for(d) == 0]), r.choice([d for d in decks if rules.seat_for(d) == 1])]
        s = Setup(game, tuple(pair), None, 'regular', seed, {}, None)
        m = Match(uuid.uuid4().hex[:16], s); t0 = time.time()
        while m.ended is None and time.time() - t0 < 420: m.foe_step()
        if m.ended is None: print(game, seed, pair, 'not over'); continue
        (OUT / f'{game}-{seed}.log.json').write_text(json.dumps({'setup': dataclasses.asdict(s), 'log': m.log}))
        for you in (0, 1):
            n = Match.replay(uuid.uuid4().hex[:16], dataclasses.replace(s, you=you), m.log)
            p = _page(Seated(n), -1); o = p['over']
            how = {True: 'won', False: 'lost', None: 'none'}[o['won']]
            (OUT / f'{game}-{seed}-{how}{you}.json').write_text(json.dumps(p, default=str))
            print(game, seed, pair, f'{time.time()-t0:.0f}s', how, o, '|', ' / '.join(f"{x['by']}:{x['label'][:60]}" for x in p['steps'][-5:]), flush=True)
    except Exception as e: print(game, seed, type(e).__name__, str(e)[:200], flush=True)
