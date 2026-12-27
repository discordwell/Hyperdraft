import sys
sys.path.insert(0,'~/wt/kin')
from multiprocessing import Pool
from tests.table.test_kindling import played, table_game
def one(seed):
    type(table_game("kindling")).forced = lambda *_: None
    m, s = played(seed)
    return seed, s >= {"promote","take"}, len(m.steps)
if __name__=='__main__':
    with Pool(6) as p:
        print([r for r in p.imap(one, range(100)) if r[1]])
