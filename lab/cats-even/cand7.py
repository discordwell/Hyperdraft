exec(open('cand2.py').read().split("if __name__=='__main__':")[0])
for w,pr in ((.4,.003),(.4,.001)):
    s,p=min((search([Side(f,T,1),Side(g,T2,w)],pr,3,dict(decks={},numbers={}),set(),k) for k in (1,2,3)),key=lambda x:x[0]); print('weight',w,'price',pr,end=''); show(p); json.dump(p,open(f'Z{pr}.json','w'))
