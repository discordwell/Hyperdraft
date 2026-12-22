import json,glob,re
J=json.load(open('~/wt/strong-clankers/src/ai/clankers/judge.json')); 
for f in sorted(glob.glob('$LEAD/reports/strong/series-clankers/clankers-haiku-*.jsonl')):
    rs=[];calls=[]
    for l in open(f):
        try:d=json.loads(l)
        except: continue
        if d.get('type') not in('user','assistant'): continue
        c=d['message']['content']
        for p in c if isinstance(c,list) else []:
            if p['type']=='tool_result':
                r=p['content']; rs.append(r if isinstance(r,str) else '\n'.join(x.get('text','') for x in r))
            elif p['type']=='tool_use' and p['name'].endswith('play'): calls.append(p['input'].get('moves'))
    r=next((x for x in rs if 'keep' in x and 'hand: [c' in x),'')
    hand=re.findall(r'\[(c\d+)\] ([^(]+) \(',re.search(r'hand: (\[c.*)',r).group(1)) if r else []
    first=calls[0] if calls else []
    back={m.split()[-1].strip('`') for m in first if m.startswith('back')}
    v=[(n,J.get('keep.'+n,0),c in back) for c,n in hand]
    rule=[(n,x) for n,x,b in v if (x<0)!=b]
    print(f.split('haiku-')[1][:3],'lost by not following:',round(sum(abs(x) for n,x in rule),1), rule, 'WON' if any('You won' in x for x in rs) else 'lost')
