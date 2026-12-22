import json,sys,glob,os
S={}
for f in glob.glob('/tmp/ptcg/*.json'):
    for c in json.load(open(f)): S[c['id']]=c
L={'Colorless':'C','Fire':'R','Water':'W','Grass':'G','Lightning':'L','Psychic':'P','Darkness':'D','Fighting':'F','Metal':'M','Dragon':'N'}
def show(i):
    c=S.get(i)
    if not c: print(i,'??'); return
    print(f"## {i} {c['name']} [{','.join(c.get('subtypes',[]))}] {c['supertype']} hp{c.get('hp','')} {''.join(L[t] for t in c.get('types',[]))} from {c.get('evolvesFrom','')} weak {[L[w['type']]+w['value'] for w in c.get('weaknesses',[])]} res {[L[w['type']]+w['value'] for w in c.get('resistances',[])]} ret {len(c.get('retreatCost',[]))} | {c.get('rarity')} {c.get('artist')}")
    for a in c.get('abilities',[]): print('  <',a['name'],'>',a['text'])
    for a in c.get('attacks',[]): print('  *',''.join(L.get(x,'0') for x in a['cost']),a['name'],a['damage'],'|',a['text'])
    if c['supertype']!='Pokémon':
        for r in c.get('rules',[]): print('  -',r)
if __name__=='__main__':
    for i in sys.argv[1:]: show(i)
