"""asked.py: the 180 questions with what stands on top now go into tests/wiki/asked/, and MORE, other right answers for old ones"""
import sys,json; sys.path.insert(0,'~/lab/ask18'); sys.argv=['x']
import lab
A='~/wt/wiki-frame/tests/wiki/asked/'
MORE={
"depths":{"Why can’t my boat go deeper?":["coastal raider wont go down to where my sub is"]},
"cats":{"When should I play Two Dinners?":["how do i use two dinners"]},
"yugioh":{"How do I get rid of Thousand-Eyes Restrict?":["how do i beat thousand eyes restrict"]},
"draft":{"What are the windows with landscapes?":["blue curtain closed over adas windows"]},
"scp":{"How do I see how hot a card is?":["red flame with a 3 next to the curtain","number next to the flame","red flame with a 2 under the curtain"],"How many things can I do in a turn?":["box of matches bottom right","what are the matches for"],
       "What gets past a door that nobody can break?":["how do i get past a wall"]},
"minecraft":{"Does a torch keep Creeper Ambush away?":["can creeper ambush go on a lit square"]},
"clankers":{"Which of two robots should I build first?":["apex hulk or tungsten walker first"]},
"finance":{"Who pays the Debt of a Zombie Company that I kill?":["what happens when the zombie dies"]},
"pokemon":{"How many cards does Iono give?":["they played iono and i only have 2 cards"]},
}
NAMED={"clankers":{"What does the arrow that turns back over a workshop mean?":"What does the grey number next to a workshop mean?"}}
J=lab.judge()
for g in lab.ALL:
    d=json.load(open(f'{A}{g}.json',encoding='utf-8'))
    order=sorted if list(d)==sorted(d) else list
    for old,new in NAMED.get(g,{}).items():
        if old in d: d.setdefault(new,[]).extend(d.pop(old))
    r,w=lab.ask(g,J[g])
    had={q for v in d.values() for q in v}
    for q,f in zip(J[g],r):
        k=lab.text(w,f[0])[0]
        if q not in had: d.setdefault(k,[]).append(q)
    for k,v in MORE.get(g,{}).items():
        for q in v:
            if q not in d.setdefault(k,[]): d[k].append(q)
    open(f'{A}{g}.json','w',encoding='utf-8').write('{\n'+',\n'.join(f' {json.dumps(k,ensure_ascii=False)}: {json.dumps(d[k],ensure_ascii=False)}' for k in order(d))+'\n}\n')
