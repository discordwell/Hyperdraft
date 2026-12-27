import json,sys,re,collections
for g in sys.argv[1:] or "cats clankers depths draft finance hearthstone kindling minecraft mtg pokemon scp yugioh".split():
    d=json.load(open(f'{g}.json')); b=d['board']; C=b['cards']; z=collections.defaultdict(list); inc=collections.defaultdict(list)
    def walk(x,p,out):
        if isinstance(x,str):
            if x in C: out[re.sub(r'\.\d+(?=\.|$)','.#',p)].append(x)
        elif isinstance(x,list):
            for i,v in enumerate(x): walk(v, p+'[]' if isinstance(v,str) else f'{p}.{i}',out)
        elif isinstance(x,dict):
            for k,v in x.items():
                walk(v,f'{p}.{k}' if p else k,out)
                if k in C: out[p+'{keys}'].append(k)
    for k,v in b.items():
        if k!='cards': walk(v,k,z)
    for i,c in C.items(): walk(c,'',inc)
    placed={i for v in z.values() for i in v}
    print('==',g); print('   zones:', {k:len(v) for k,v in z.items()}); print('   in cards:', {k:len(v) for k,v in inc.items()}); print('   nowhere:', [(i,C[i].get('name'),C[i].get('kind')) for i in C if i not in placed][:8])
    names={k:x for i in C for k,x in C[i].items() if isinstance(x,(list,dict)) and x and k not in('text',)}
    print('   nested fields:', {k:(str(v)[:140]) for k,v in names.items()})
