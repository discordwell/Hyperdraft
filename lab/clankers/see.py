"""LAB=plain python see.py SEED DECKA DECKB SPECA SPECB [turns]   a match move by move"""
import lab,sys
from lab import C,B
def show(s):
    out=[]
    for i in (0,1):
        q=s.seats[i]; ps=C.powers(s,i)
        out.append(f"   {C.SEATS[i]} {q.core.name:10} life {q.life:3} hand {len(q.hand)} lib {len(q.lib)} | "+'; '.join(f"{C.name_of(s,r)} {p}/{C.body(r)}{'' if r.ready else ' (ex)'}{'*' if r.fresh else ''}[{', '.join(f'{x.card.name} {x.card.power+x.plus}/{x.body}' for x in r.parts)}]" for r,p in zip(q.floor,ps))+(' + '+', '.join(m.card.name for m in q.machines) if q.machines else ''))
    if s.yard: out.append('   yard: '+', '.join(p.card.name for p in s.yard))
    return '\n'.join(out)
T=[None]
def watch(s,m):
    i,k=C.to_move(s)
    if T[0]!=s.turn and k!='mulligan':
        T[0]=s.turn; q=s.seats[s.active]
        print(f"\n== turn {s.turn} {C.SEATS[s.active]} {q.core.name} compute {q.compute} hand: {', '.join(f'{s.names[x].name}({s.names[x].cost})' for x in q.hand)}\n{show(s)}")
    print('  ',('> ' if i==s.active else '    < ')+C.label(s,m)+(f'   [compute left {s.seats[i].compute}]' if m[0]=='end' else ''))
    if m[0] in('fight','hold','run','act','end','pick'):
        t=C.clone(s); t.log=[]; C.do(t,m); w=[]
        for e in t.log:
            if e['what'] in('clash','workshop','breaks','off'):
                w.append(e['what']+' '+' '.join(f"{a}={(C.named(s,v) if a in('robot','part','attacker','blocker','by') and v and v.startswith('c') and (C.has(s,v) or a=='part') else v)}" for a,v in e.items() if a!='what'))
        if w: print('        ',' | '.join(w))
if __name__=='__main__':
    r=lab.game(int(sys.argv[1]),(sys.argv[2],sys.argv[3]),(sys.argv[4],sys.argv[5]),watch=watch); print('winner',r['win'],'turn',r['turn'],r['cause'],r['life'])
