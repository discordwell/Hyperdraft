"""catscloud.py OUT.jsonl [options]: cloud.py's draws, played by the C++ twin of Cats (threads instead of processes, a hundred times quicker).
Options as in cloud.py; --level is the number of looks (10000 = the table's Hard, 0 = Regular). --odd 1..4: one side is Regular (1) or Hard with a habit.
--facts FILE: every trick as well, for anf.py and its like."""
import argparse, json, os, subprocess, sys, threading, time
E = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, E)
from cloud import game, jobs, pairs
LAB = os.path.expanduser('~/lab/cats-even')

if __name__ == '__main__':
    q = argparse.ArgumentParser(); q.add_argument('out')
    for k, v in dict(seed=1, secs=600., procs=4, n=0, level='10000', pairs='', centre='', swaps='0:1,1:2,2:4,3:4,4:3,5:2', flip=.33, hold='', facts='', odd=0).items(): q.add_argument('--' + k, type=type(v), default=v)
    q.add_argument('--plain', action='store_true'); o = q.parse_args(); G = game(E + '/cats.py')
    exe = f'/tmp/cats-match-{os.getpid()}'; subprocess.run(['g++', '-O3', '-march=native', '-std=c++17', '-pthread', LAB + '/match.cpp', '-o', exe], check=True, stderr=subprocess.DEVNULL)
    centre = json.load(open(o.centre)) if o.centre else dict(decks={}, numbers={})
    p = subprocess.Popen([exe, f'th={o.procs}'] + ([f'facts={o.facts}'] if o.facts else []), stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
    open_, sem, t0 = {}, threading.Semaphore(o.procs * 8), time.time()
    def feed():
        for i, r in enumerate(jobs(G, o, pairs(G, o.pairs), centre)):
            sem.acquire()
            if time.time() - t0 > o.secs or o.n and i >= o.n: break
            open_[i] = r; p.stdin.write(G.line(i, r, int(o.level), o.odd) + '\n'); p.stdin.flush()
        p.stdin.close()
    threading.Thread(target=feed, daemon=True).start(); n, odd = 0, 0.
    with open(o.out, 'a') as fo:
        for l in p.stdout:
            i, d = map(int, l.split()); r = open_.pop(i); sem.release(); n += 1; odd += .5 if not d else (d > 0) == (r['seed'] % 2 == 0)
            fo.write(json.dumps({**r, 'w': 0 if d > 0 else 1 if d < 0 else None, 'd': d}) + '\n')
            if n % 50 == 0: fo.flush()
    os.unlink(exe); print(f'{n} matches in {time.time() - t0:.0f} s; {p.wait()}' + (f'; the odd player won {100 * odd / n:.1f}' if o.odd else ''))
