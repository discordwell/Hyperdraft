"""LAB=n22 python crash.py K SIDE   plays the match of duel.py up to the move that trips, and says from which position"""
import base, sys, json, random, traceback
from duel import *
k, side = int(sys.argv[1]), int(sys.argv[2])
D = list(C.decks()); x, y = D[k % 4], D[(k // 4) % 4]; s = C.new_game(900000 + k, x, y); s.log = None
spec = ['hard', 'hard:sure=0'] if side == 0 else ['hard:sure=0', 'hard']; pats = [Patience('hard') for _ in spec]
bots = [B.make(lv(spec[i]))(C.SEATS[i], random.Random(k * 2 + i)) for i in (0, 1)]; last = -1
for i in (0, 1): bots[i].clock = pats[i]
while (who := C.to_move(s)) is not None:
    i = who[0]
    if i != last: pats[i].begin(); last = i
    try: m = bots[i].move(s)
    except TypeError:
        traceback.print_exc(); print('TRIPS k', k, 'turn', s.turn, 'seat', i, x, y, 'phase', s.phase, 'fought', s.fought)
        json.dump(down(s), open(f'~/lab/clankers-sure/crash_{k}_{side}.json', 'w')); break
    C.do(s, m)
else: print('no trip; winner', s.winner, 'turn', s.turn)
