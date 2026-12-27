"""How many tries a CPU second holds here (warm)"""
import base, sys, time, random
from base import *
from src.ai.scp.port import redeal
S = []
for k in range(16):
    s, g, t = deal(k); q = random.Random(k)
    while s.turn < 9 and not s.over: s.do(quick.pick(s, q))
    if not s.over: S.append(s)
r = random.Random(1); s = S[0]

n = 0; t0 = time.process_time(); lap = t0
while time.process_time() - t0 < 24:
    s = S[n % len(S)]; w = s.clone(); redeal(w, s.to_move()[0], r); B.play_on(w, r, s.turn + 3); n += 1
    if time.process_time() - lap > 4: print(round(n / (time.process_time() - lap)), 'a second', flush=True); n = 0; lap = time.process_time()
