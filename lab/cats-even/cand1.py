exec(open('cand.py').read())
for w in (.4,.8,1.5):
    sides=[Side(f,T,1),Side(g,T2,w)]
    for price in (.003,):
        s,p=min((search(sides,price,3,dict(decks={},numbers={}),set(),k) for k in (1,2)),key=lambda x:x[0]); print('weight',w,'price',price,end=''); show(p); json.dump(p,open(f'W{w}.json','w'))
