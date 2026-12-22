import sys, os, random, time; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), '../..'))
from multiprocessing import Pool
from src.ai.yugioh import bot as B, guide as G, sense, judge
from src.engine import yugioh_core as Y
from tests.yugioh_scene import Scene
import finish as F
def scene():
    drawn = ["Mystic Tomato", "Raiza the Storm Monarch", "Cyber Dragon", "Dekoichi the Battlechanted Locomotive", "Heavy Storm", "Soul Exchange"]
    return Scene(theirs=["Blue-Eyes White Dragon", "Sangan/set"], hand=["Brain Control", "Mirror Force", "Kuriboh", "Gravekeeper's Spy", "Pot of Greed"], deck=drawn, their_hand=["Luster Dragon", "Spear Dragon"], their_deck=["Heavy Storm", "Decoy Dragon", "Masked Dragon"]).d
S = lambda n: ('set', n, ()); P = ('play', 'Pot of Greed', ()); E = ('end', '', ()); T = "Gravekeeper's Spy"
L = {'mirror spy bc end': (S('Mirror Force'), S(T), S('Brain Control'), E), 'mirror spy end': (S('Mirror Force'), S(T), E), 'pot': (P,), 'spy pot': (S(T), P), 'mirror spy pot': (S('Mirror Force'), S(T), P)}
H = {'quick': None, 't12,1': B.Mind(tries=12, ahead=1), 't12,2': B.Mind(tries=12, ahead=2), 't30,2': B.Mind(tries=30, ahead=2), 't60,3': B.Mind(tries=60)}
def one(x):
    l, h, s = x; t = time.process_time(); v = F.fares(scene(), 0, L[l], s, H[h]); return l, h, v, time.process_time() - t
if __name__ == '__main__':
    import collections; r = collections.defaultdict(list); c = collections.defaultdict(float)
    with Pool(3) as p:
        for l, h, v, t in p.imap_unordered(one, [(l, h, s) for l in L for h, n in (('quick', 2000), ('t12,1', 1000), ('t12,2', 1000), ('t30,2', 600), ('t60,3', 400)) for s in range(n)], chunksize=20): r[l, h].append(v); c[l, h] += t
    for l in L: print(f'{l:20s}', '  '.join(f'{h} {100*sum(r[l,h])/len(r[l,h]):.1f} ({1000*c[l,h]/len(r[l,h]):.1f} ms)' for h in H))
