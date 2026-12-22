import sys,time; sys.path.insert(0,__import__('os').environ.get('PKM_SRC','~/wt/pokemon'))
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
from src.ai.core.seeds import seed_for
from src.ai.pokemon.port import *
a,b,la,lb,seed=sys.argv[1:6]
m=R.build_match(int(seed),a,b,R.BOTS[la](1,a),R.BOTS[lb](2,b))
g=m.game; t0=time.time(); k=0
def side(i):
    s=g.seats[i]
    f=lambda x: f"{g.face(x).name}[{''.join(g.letters(x))}]{g.left(x)}/{g.max_hp(x)}{'+'+g.tool(x) if x.tool else ''}{''.join('*'+z for z in x.status)}"
    return f"P{len(s.prizes)} D{len(s.deck)} H{len(s.hand)} | {f(s.active) if s.active else '-'} || {', '.join(map(f,s.bench))}"
turn=-1
while (d:=PORT.decision(g)) is not None:
    if g.turn!=turn:
        turn=g.turn; print(f"\n== turn {turn} {SEATS[g.mover]} {(a,b)[g.mover]}"); print('  ',side(g.mover)); print('  vs',side(1-g.mover)); print('   hand:',', '.join(g.cards[c].name for c in g.seats[g.mover].hand))
    t=time.time(); act=m.bots[d.seat].decide(g,d,PORT); t=time.time()-t
    print(f"   {'' if d.seat==SEATS[g.mover] else '<<'}{act.label}   {t*1000:.0f}ms")
    assert PORT.apply(g,act).ok; k+=1
    for bt in g.beats:
        if bt['do'] in ('ko','prize','flip','poison','burn'): print('        ',{k:v for k,v in bt.items() if k!='private'})
        if bt['do'] in('draw','find') and 'private' in bt: print('         got', [g.cards[c].name for c in bt['private']])
print(PORT.outcome(g), k, time.time()-t0, [x.nodes for x in m.bots.values()])
