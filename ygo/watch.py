import sys,random
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh.bot import think, Mind, REGULAR
from src.ai.yugioh.port import _Words
a,b,seed=sys.argv[1],sys.argv[2],int(sys.argv[3]); rules=tuple(sys.argv[4].split(',')) if len(sys.argv)>4 and sys.argv[4] else ()
tries=int(sys.argv[5]) if len(sys.argv)>5 else 150
d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),seed); d.silent=frozenset((0,1))
rng=random.Random(seed); last=None
def st(m): return f"{m.card.name}{'' if m.pos=='atk' else '/'+m.pos} {Y.attack_of(d,m) if m.pos=='atk' else Y.defence_of(d,m)}"
def show():
    for s in (0,1):
        print(f"   {(a,b)[s]}{s} {d.lp[s]} hand[{', '.join(d.name[c] for c in d.hand[s])}] field[{'; '.join(st(m) for m in d.mons(s))}] back[{'; '.join(x.card.name+('' if x.up else ' (down)') for x in d.backs(s))}]")
while d.over is None and d.turn<80:
    if (d.turn)!=last:
        last=d.turn; print(f"\n== turn {d.turn} ({(a,b)[d.active]}{d.active})"); show()
    s=d.ask.seat; ms=Y.moves(d); m=think(d,s,rng,(REGULAR if tries==0 else Mind(tries,ahead=2))); 
    w=_Words(d,s).of(m)
    if len(ms)>1: print(('   ' if s!=d.active else '')+f"  {s}: {w}   ({len(ms)})")
    Y.take(d,m)
show(); print('OVER',d.over,d.turn)
