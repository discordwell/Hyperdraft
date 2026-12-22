"""Matches in which each side keeps a random part of its opening hand, played to the end by QUICKER: one line a match
[seed, decks, [[[card, kept], ...], ...], won by the first].   hands.py FIRST SEED, PROCS, SECONDS"""
import sys, os, time, json, random; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), 'scripts/table'))
from multiprocessing import Pool
from clankers_learn import opened
from src.ai.clankers.judge import FILE
NUM = json.loads(FILE.read_text())
def one(seed):
    try: decks, dealt, won = opened((seed, NUM))
    except Exception as e: return None
    return json.dumps([seed, decks, dealt, won], separators=(',', ':'))
if __name__ == '__main__':
    a, k, lim = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]); t0 = time.time(); n = 0
    with Pool(k) as pool:
        for r in pool.imap_unordered(one, range(a, a + 1000000), chunksize=8):
            if r: print(r); n += 1
            if time.time() - t0 > lim: pool.terminate(); break
    print(n, 'matches in', round(time.time() - t0), 's', file=sys.stderr)
