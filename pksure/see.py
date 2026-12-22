import json,sys
sys.path.insert(0,'/tmp/pksure'); sys.path.insert(0,'.')
argv=sys.argv[1:]; sys.argv=['x']
import judge as J
from src.ai.pokemon.port import PORT, spot
from src.engine import pokemon_core as C
def show(g, me=None):
    me = C.mover(g) if me is None else me
    for i in (1-me, me):
        s=g.seats[i]
        print('  ME ' if i==me else '  FOE', 'prizes', len(s.prizes), 'deck', len(s.deck), 'hand', len(s.hand), sorted(g.cards[c].name for c in s.hand) if i==me else ['seen: '+g.cards[c].name for c in s.hand if c in s.seen])
        for m in s.mons(): print('      ', 'A' if m is s.active else 'b', g.face(m).name, f"{g.left(m)}/{g.max_hp(m)}", ''.join(g.letters(m)), g.tool(m), m.status, m.marks, 'new' if m.came==g.turn else '')
    print('   stadium', g.stadium_name(), 'turn', g.turn, 'discard energy', {n:sum(g.cards[c].name==n for c in g.seats[me].discard) for n in {g.cards[c].name for c in g.seats[me].discard if g.cards[c].kind=='energy'}}, 'looked', g.seats[me].looked)
def played(m, at):
    """What was done from move at to the end of the turn."""
    g=J.start(m)
    for mv in m['moves'][:at]: C.make(g, tuple(mv.split('|')))
    t, me = g.turn, g.mover; show(g, me); out=[]
    for mv in m['moves'][at:]:
        if g.over or g.turn!=t: break
        out.append(('' if C.mover(g)==me else 'FOE: ')+PORT.action(g, C.mover(g), tuple(mv.split('|'))).label); C.make(g, tuple(mv.split('|')))
    for x in out: print('     >', x)
    return g, me
if __name__=='__main__':
    M={m['i']:m for m in map(json.loads, open(argv[0]))}
    for a in argv[1:]:
        i,at=map(int,a.split(':')); print('== match', i, 'at', at, M[i]['a'], M[i]['b']); played(M[i], at)
