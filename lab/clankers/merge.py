"""python merge.py PREFIX BASE OUT   each deck's own on.* numbers from PREFIX_deck.json into one judge"""
import sys,json
sys.argv,a=[sys.argv[0]],sys.argv[1:]
import lab
b=json.load(open(a[1]))
for d in lab.C.decks():
    u=json.load(open(f'{a[0]}_{d}.json'))
    for c in {*lab.C.decks()[d].cards,*(['Tinkerling'] if d=='mirth' else [])}:
        k='on.'+c
        if k in u: b[k]=round(u[k],3)
json.dump(b,open(a[2],'w'),indent=0,sort_keys=True); print({k:v for k,v in b.items() if k.startswith('on.') and abs(v)>1})
