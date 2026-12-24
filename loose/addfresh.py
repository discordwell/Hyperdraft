import sys,json; sys.path[:0]=['~/lab/ask15a','~/lab/ask14']
import lib
F=json.load(open('~/lab/ask15a/fresh.json'))
DROP={"is stalker good","how do i beat silent hunter","how do i find a boat without sonar","when does my carrier make drones","do my boats heal","when do i play dive order","should i play cold layer now","how do i protect the flagship","how do i use a magnetic mine",
"why is my cat only 3","who goes first","what does fluffy do","how do i empty his couch","how do i use madam inkblot","is tabitha good","what does the sunbeam do",
"when should i play pot of avarice","what is a tribute","how do i use raiza","is sangan good","when should i summon breaker","is cannon soldier good","how do i beat goat control",
"why cant i play my creature","is it bad to have no bench","how do i protect my bench","how do i use mirewyrm","is jack of knives good","how do i stop burn","what does sleep do","should i attack with a small one","how do i heal","can i grow twice",
"what does ward do","should i block with my elf","when should i cast stock up","when should i use shock","when do i attack with nova hellkite","when should i play day of judgment","how do i stop landfall",
"how do i kill baneslayer","what does flash do","can i see what i picked","when should i use doom blade","when should i use removal","how do i beat a flyer","how do i use goblin bombardment","is walking ballista good","can i draft again"}
for g in F:
    e=lib.wiki('now',g); s=lib.said(e); p=f'~/wt/wiki-frame/tests/wiki/asked/{g}.json'; d=json.load(open(p)); have={q for v in d.values() for q in v}; n=0
    for q,f in zip(F[g],lib.search([(e,F[g])])[0]):
        if q in DROP or q in have: continue
        d.setdefault(s[f[0]][0],[]).append(q); n+=1
    row=lambda k,v: ' %s: %s'%(json.dumps(k,ensure_ascii=False),json.dumps(v,ensure_ascii=False))
    open(p,'w').write('{\n'+',\n'.join(row(k,v) for k,v in d.items())+'\n}\n'); print(g,n)
