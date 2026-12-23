"""How long a preview takes, on the positions a match goes through: `python times.py <game> <seed> <moves>`; PROFILE=1 says where."""
import cProfile, os, pstats, random, sys, time
sys.path.insert(0, os.getcwd())
from src.table.game import Setup, table_game
from src.table.match import Match

game, seed, moves = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
rules = table_game(game)
m = Match('t', Setup(game, rules.first_match(), 0, 'regular', seed), rules)
rng, took, prof = random.Random(seed), [], cProfile.Profile()
for n in range(moves):
    now = m.now
    if now.ended: break
    if now.mover != m.you:
        m.foe_step()
        continue
    legal = [a for a in now.moves if not a.disabled_reason]
    for a in rng.sample(legal, min(6, len(legal))):
        t = time.perf_counter()
        if os.getenv('PROFILE'): prof.enable()
        m.preview(a.id)
        prof.disable()
        took.append((time.perf_counter() - t, a.kind, a.id[:60], len(legal)))
    m.act(rng.choice(legal).id)
took.sort(reverse=True); ms = [t[0] * 1000 for t in took]
print(len(ms), 'previews, middle', round(ms[len(ms)//2]), 'ms, one in ten over', round(ms[len(ms)//10]), 'ms, longest', round(ms[0]))
for t in took[:6]: print(round(t[0]*1000), *t[1:])
if os.getenv('PROFILE'): pstats.Stats(prof).sort_stats('cumulative').print_stats(38)
