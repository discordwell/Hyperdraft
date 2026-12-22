"""foetime.py <port> <seeds> [level]: seconds the page takes to show each turn of the other side, by the frame's own pacing (useTable.ts), and which kinds of step take them."""
import json,sys,re,time,collections,statistics as st,urllib.request as u
P=1300;B=f"http://127.0.0.1:{sys.argv[1]}/api/table"
def call(p,d=None):
    r=u.Request(B+p,data=json.dumps(d).encode() if d is not None else None,headers={'Content-Type':'application/json'}); return json.load(u.urlopen(r))
rank={'attack':8,'end':9,'stop':7,'retreat':10,'energy':1,'evolve':0,'bench':0,'ability':2,'play':3,'pick':0,'part':0,'stadium':2}
pairs=[('Charizard','Dragapult'),('Miraidon','Dragapult'),('Gardevoir','Dragapult')] if len(sys.argv)>4 else [('Charizard','Dragapult'),('Miraidon','Dragapult'),('Dragapult','Charizard'),('Gardevoir','Chien-Pao'),('Chien-Pao','Gardevoir'),('Festival','Miraidon')]
turns=[];kinds=collections.Counter();num=collections.Counter();ex={}
for seed in range(int(sys.argv[2])):
    d,f=pairs[seed%len(pairs)]
    i=call('',{'game':'pokemon','level':sys.argv[3] if len(sys.argv)>3 else 'hard','seed':300+seed,'deck':d,'foe_deck':f})['id']
    t=time.time()
    while time.time()-t<150:
        p=call(f'/{i}?since=999999')
        if p['over']: break
        if p['turn']!='you': time.sleep(.05); continue
        m=min((m for m in p['moves'] if not m['why_not']),key=lambda m:rank.get(m['kind'],5)); call(f'/{i}/move',{'move':m['id'],'at':p['last']})
    s=call(f'/{i}?since=-1')['steps']; seen=set(); cur=0; by=None
    for a,b in zip(s,s[1:]):
        if b['by']=='you':
            if by=='foe' and cur: turns.append(cur)
            cur=0; by='you'; continue
        if b['by']!='foe': continue
        n=len(b['beats']); bare=not b['source'] and b['placement'] is None and not b['targets']; prev=a['by']=='foe'
        src=b['source']; card=None
        if src and (re.search('power|abilit|activat|^use|cast',b['kind'],re.I) or src not in a['board']['cards']):
            c=b['board']['cards'].get(src) or a['board']['cards'].get(src) or {}; name=c.get('name')
            card=1.9 if name and name not in seen else .8; seen.add(name)
        ms=0
        if bare and not n: ms=.5*P
        else:
            ms=(.45 if prev else .2)*P + (card or .55)*P + n*P*(.22 if n>6 else .42)
        cur+=ms; by='foe'; key=b['kind']+(' bare' if bare else '')+' '+re.sub(r'[A-Z][\w\'-]+( [A-Z][\w\'-]+)*','X',b['label'])[:34]; kinds[key]+=ms; num[key]+=1; ex[key]=b['label'][:70]
turns=[x/1000 for x in turns]; T=sum(kinds.values())/1000; m=len(turns)
print(m,'turns; median',round(st.median(turns),1),'s; 9 in 10 under',round(sorted(turns)[int(m*.9)],1),'worst',round(max(turns),1))
for k,v in kinds.most_common(22): print(f'{v/1000/m:5.1f} s a turn  {num[k]/m:4.2f} a turn  {v/num[k]/1000:4.1f} s each  {k!r} e.g. {ex[k]}')
