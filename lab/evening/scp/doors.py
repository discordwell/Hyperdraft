# Guards of each level against the Hard thief (Graves): cells laid with no door, doors put down, who wins, when.
import sys, time; sys.path.insert(0, '~/wt/evening')
from src.ai.scp.registry import BOTS, build_match
from src.ai.scp.port import SEATS
from src.ai.scp.bot import think, LEVELS
import random
from src.engine import scp_core as C
t0 = time.time()
for site in ('NIGHT', None):
    from src.ai.scp.registry import pairings
    keys = sorted({g for g, _ in pairings()}); thief = [t for _, t in pairings()]
    print(keys, sorted(set(thief))); break
gs = ['nightshift']; gr = [t for t in set(thief) if 'grave' in t.lower() or 'graves' in t.lower()] or [thief[0]]
for g in gs:
    for lvl in ('regular', 'hard'):
        won = laid = bare = doors = n = 0; ends = []
        for seed in range(10):
            if time.time() - t0 > 80: break
            m = build_match(seed, g, gr[0], BOTS[lvl](seed, g), BOTS['regular'](seed, gr[0]))
            s = m.game.site; n += 1
            rr = random.Random(seed)
            bud = {0: LEVELS[lvl], 1: LEVELS['regular']}
            from dataclasses import replace
            if lvl == 'hard': bud[0] = replace(bud[0], tries=600)
            while s.over is None and s.turn < 60:
                seat = s.to_move()[0]
                mv, _ = think(s, seat, rr, bud[seat])
                if seat == 0 and mv[0] == 'lay' and s.turn <= 8 and mv[2]:
                    laid += 1; bare += not s.cells[mv[2]].doors
                if seat == 0 and mv[0] == 'door' and s.turn <= 8: doors += 1
                s.do(mv)
            won += bool(s.over and s.over[0] == 0); ends.append((s.turn + 1) // 2)
        print(g, lvl, 'matches', n, 'guards won', won, 'first 4 rounds: laid', laid, 'with no door', bare, 'doors put', doors, 'ends', ends, round(time.time() - t0), flush=True)
