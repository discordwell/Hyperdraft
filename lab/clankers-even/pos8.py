"""pos.py SNAP N key=value..  the critic's turn 6: Hard's own line, and what each first card is worth, played out by quick players"""
import sys, os, random, json
snap, n = sys.argv[1], int(sys.argv[2]); sys.path.insert(0, os.path.expanduser('~/lab/clankers-even/cc/') + snap); sys.path.insert(0, os.path.expanduser('~/wt/clankers-balance/tests/..'))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B, judge as J
C.catalog()
from dataclasses import replace as _r
_w = C.card('Workshop Sprinkler'); C._CARDS['Workshop Sprinkler'] = _r(_w, cost=int(os.environ.get('COST', _w.cost)), on={**_w.on, 'water': int(os.environ.get('WATER', _w.on['water']))}); numbers = json.loads(J.FILE.read_text())
for a in sys.argv[3:]:
    k, v = a.split('='); numbers[k.replace('_', ' ')] = float(v)
JU = J.Judge(numbers); B.JUDGE = JU
def stand(s, seat, name, *parts):
    r = C.Robot(C.new_id(s), C.card(name)); r.fresh = False
    r.parts = [C.Piece(C.new_id(s), C.card(p)) for p in parts]; s.seats[seat].floor.append(r); return r
def give(s, seat, name):
    x = C.new_id(s); s.names[x] = C.card(name); s.seats[seat].hand.append(x); return x
def pos():
    s = C.new_game(1, 'mirth', 'bulwark')
    while C.to_move(s)[1] == 'mulligan': C.do(s, ('keep',))
    for q in s.seats: q.hand.clear(); q.floor.clear(); q.machines.clear()
    s.turn, s.active = 8, 1; s.phase = 'main'
    s.seats[1].compute, s.seats[1].life, s.seats[0].life = 5, 33, 34
    for x in ('Tinkerling', 'Skitterswarm', 'Whirring Initiate', 'Tinkerling', 'Magenta Buzzer', 'Tinkerling', 'Linked Crawler'): stand(s, 0, x)
    stand(s, 1, 'Embankment'); stand(s, 1, 'Bastion Frame').dmg = 2; stand(s, 1, 'Mortar Lieutenant')
    for x in ('Workshop Sprinkler', 'Containment Lining', 'Riot Mortar', 'Vault Chassis', 'Reactive Shielding'): give(s, 1, x)
    for x in ('Hum-Swarm Alpha', 'Joybuzzer', 'Joybomb'): give(s, 0, x)
    return s
if __name__ == '__main__':
    s = pos(); b = B.Bot('p2', B.HARD, random.Random(1), JU); said = []
    while C.to_move(s) == (1, 'main') and s.turn == 8: m = b.move(s); said.append(C.label(s, m)); C.do(s, m)
    print('Hard:', '; '.join(said))
    for first in ('Workshop Sprinkler', 'Vault Chassis'):
        won = 0
        for k in range(n):
            s = pos(); r = random.Random(k)
            for q in s.seats: r.shuffle(q.lib)
            m = next(m for m in C.moves(s) if m[0] in ('set up', 'build') and s.names[m[1]].name == first); C.do(s, m)
            never = first != 'Workshop Sprinkler'
            bots = [B.Bot(q, B.QUICKER, random.Random(k * 2 + i), JU) for i, q in enumerate(C.SEATS)]
            while (w := C.to_move(s)) is not None: C.do(s, bots[w[0]].move(s))
            won += s.winner == 1
        print(first, 'first:', won, 'of', n, flush=True)
