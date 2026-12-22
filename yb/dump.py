import json, random, sys
from collections import Counter, defaultdict
from src.table.match import Match
from src.table.game import Setup
def short(b):
    b=dict(b); b.pop('unseen',None); b.pop('cards'); return b
kinds=defaultdict(Counter); beats=defaultdict(int); fields={}
asks=Counter(); ex={}
decks=['warrior','goat','monarch','burn','dragon']
for seed in range(int(sys.argv[1])):
    r=random.Random(seed)
    m=Match(f"x{seed}", Setup('yugioh', seed=seed, decks=(decks[seed%5],decks[(seed+1+seed//5)%5]), level='regular', you=0) if True else None)
    for _ in range(400):
        if m.ended: break
        if m.bot_to_move: m.foe_step(); continue
        ls=[a for a in m.legal() if a.why_not is None] if hasattr(m.legal()[0],'why_not') else [a for a in m.legal() if not a.disabled_reason]
        ask=m.ask(); b=m.steps[-1].board
        for a in ls:
            kinds[(ask,a.kind)][(a.source is not None,len(a.targets),a.placement,len(a.modes))]+=1
        if ask=='choice':
            k=(b['asks']['what']); asks[k]+=1
            ex.setdefault(k,[ (a.label,a.source,a.targets) for a in ls][:4])
        if ask=='respond' and b['moment']:
            ex.setdefault('respond '+b['moment'].get('kind','?'),(short(b)['moment'],[a.label for a in ls]))
        a=r.choice(ls) if r.random()<.8 else next((x for x in ls if x.kind in('attack','answer')),ls[0])
        m.act(a.id)
    for s in m.steps:
        for be in s.beats: beats[be['what']]+=1; fields.setdefault(be['what'],be)
for k,v in sorted(kinds.items(),key=str): print(k,dict(v))
print(asks)
for k,v in ex.items(): print(k,'=>',v)
for k,v in beats.items(): print(k,v,fields[k])
