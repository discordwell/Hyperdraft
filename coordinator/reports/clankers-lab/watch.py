import lite,sys,random,collections
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
import sim
def show(s):
    out=[]
    for i in (0,1):
        q=s.seats[i]; ps=C.powers(s,i)
        out.append(f"   {q.core.name:10} life {q.life:3} compute {q.compute} hand {len(q.hand)} | "+'; '.join(f"{C.name_of(s,r)} {p}/{C.body(r)}{'' if r.ready else ' (ex)'}{'*' if r.fresh else ''}[{', '.join(f'{x.card.name} {x.card.power+x.plus}/{x.body}' for x in r.parts)}]" for r,p in zip(q.floor,ps)))
    if s.yard: out.append('   yard: '+', '.join(p.card.name for p in s.yard))
    return '\n'.join(out)
def watch(s,m):
    i,k=C.to_move(s)
    if m[0]=='end' or not hasattr(watch,'t') or watch.t!=s.turn:
        watch.t=s.turn
        print(f"\n== turn {s.turn} {s.seats[s.active].core.name}  hand: {', '.join(s.names[x].name for x in s.seats[s.active].hand)}\n{show(s)}")
    print('  ',('> ' if i==s.active else '    < ')+C.label(s,m))
    if m[0] in('fight','hold'):
        t=C.clone(s); t.log=[]; C.do(t,m)
        print('      ',' | '.join(' '.join(f'{k}={v}' if k!='what' else str(v) for k,v in e.items() if k not in('robot','part','attacker','blocker','seat','robots')) for e in t.log if e['what'] in('clash','workshop','breaks','off','regain')))
if __name__=='__main__':
    la,lb=[getattr(B,x.upper()) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else (B.HARD,B.HARD)
    r=sim.game(int(sys.argv[1]),sys.argv[2],sys.argv[3],la,lb,watch=watch); print('winner',r[0],'turn',r[1],r[5],'ms',round(r[2]['ms']))
