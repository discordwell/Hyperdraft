exec(open('~/lab/scp-8/lie.py').read().split("RANK=")[0])
p=new(2);id=p['id']
for n in range(6):
    b=p['steps'][-1]['board'] if p['steps'] else None
    print(p['last'],p['turn'],len(p['steps']),[(m['kind'],m['label'],m.get('placement'),m.get('why_not')) for m in p['moves']][:9]); print(b and [(c['place'],c['card']) for c in b['cells']])
    ms=[m for m in p['moves'] if not m.get('why_not')]
    if not ms: break
    p=ask(f'/{id}/move',{'move':ms[-1]['id'],'at':p['last']})
