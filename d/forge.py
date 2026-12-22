import sys, json
sys.path.insert(0, '~/wt/draft')
from src.ai.draft.run import Drafting, Run
from src.ai.draft.drafter import Drafter
from src.server.routes import draft as R
def go(id, seed, results, spoils=False):
    d = Drafting(Run(id, seed, 'regular')); me = Drafter('me')
    while d.pod:
        pack = list(d.pod.pack); n = min(d.pod.take, len(pack)); made = len(d.run.picks)
        d.pick(me.choose(pack, n, made / 21, made % 7))
        for x in d.run.picks[-1]: me.take(x)
    for i, won in enumerate(results):
        d.began(f'forged{i}'); d.ended(won)
        if d.phase == 'spoils' and not (spoils and i == len(results) - 1): d.take(d.beaten()[0])
    R._save(d.run); print(id, d.phase, d.run.matches)
go('aaaaaaaaaaaaaa01', 11, [True], True)
go('aaaaaaaaaaaaaa02', 11, [True])
go('aaaaaaaaaaaaaa03', 12, [True, False, True])
