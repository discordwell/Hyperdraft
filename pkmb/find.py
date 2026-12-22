import json,sys,glob,re
S={}
for f in glob.glob('/tmp/ptcg/*.json'):
    for c in json.load(open(f)): S[c['id']]=c
L={'Colorless':'C','Fire':'R','Water':'W','Grass':'G','Lightning':'L','Psychic':'P','Darkness':'D','Fighting':'F','Metal':'M','Dragon':'N'}
pat=re.compile(sys.argv[1],re.I); kind=sys.argv[2] if len(sys.argv)>2 else ''
seen=set()
for i,c in sorted(S.items()):
    t=json.dumps([c['name'],c.get('subtypes'),c.get('types'),c.get('rules',[])[:3],c.get('abilities'),c.get('attacks')],ensure_ascii=False)
    if pat.search(t) and (not kind or kind in c['supertype'] or kind in c.get('subtypes',[]) or kind in c.get('types',[])):
        k=(c['name'],str(c.get('rules')),str([a['text'] for a in c.get('attacks',[])]))
        if k in seen: continue
        seen.add(k)
        print(f"## {i} {c['name']} {c.get('subtypes')} hp{c.get('hp','')} {''.join(L[t] for t in c.get('types',[]))} from {c.get('evolvesFrom','')} weak {[L[w['type']] for w in c.get('weaknesses',[])]} ret {len(c.get('retreatCost',[]))}")
        for a in c.get('abilities',[]): print('  <',a['name'],'>',a['text'])
        for a in c.get('attacks',[]): print('  *',''.join(L.get(x,'0') for x in a['cost']),a['name'],a['damage'],'|',a['text'])
        if c['supertype']!='Pokémon':
            for r in c.get('rules',[])[:2]: print('  -',r)
