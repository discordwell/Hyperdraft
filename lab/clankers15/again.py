"""again.py <match> <log index> [seconds of thought ...]: what Hard does from there to the end of its turn or its attack, for each amount of time
(process time; 0: no clock), three seeds. TREE= another worktree."""
import sys, json, os, time
sys.path.insert(0, os.environ.get('TREE', '~/wt/clankers'))
from src.table.store import _setup
from src.table.match import Match
from src.ai.clankers.bot import HARD, Bot
import random
d = json.load(open(f'~/lab/clankers15/{sys.argv[1]}.json')); S = _setup(d); log = d['log']; k = int(sys.argv[2])
from src.engine import clankers_core as C
for sec in map(float, sys.argv[3:] or ['0']):
    for seed in range(int(os.environ.get('SEEDS', 3))):
        m = Match.replay('x', S, log[:k]); s = C.clone(m.game.state); me = C.to_move(s)[0]
        b = Bot(C.SEATS[me], HARD, random.Random(seed * 31 + 3))
        if sec:
            t0 = time.process_time(); b.clock = lambda: (time.process_time() - t0) * 2.5 / sec
        out = []; began = time.process_time()
        while (w := C.to_move(s)) and w[0] == me and w[1] in ('main', 'choice'):
            if sec: t0 = time.process_time()
            mv = b.move(s); out.append(C.label(s, mv)); C.do(s, mv)
            if mv[0] == 'fight': break
        print(f'{sec:5} seed {seed} {time.process_time()-began:5.1f}s', ' | '.join(out), flush=True)
