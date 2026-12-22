"""bywho.py MATCHES NAME: both counts by the bot that played."""
import json, sys
M={m['i']:m for m in map(json.loads, open(sys.argv[1]))}
names=sys.argv[3:] or ['new','old']
W=[json.loads(l) for l in open(f'/tmp/pksure/out/{sys.argv[2]}.win.jsonl')]; D=[json.loads(l) for l in open(f'/tmp/pksure/out/{sys.argv[2]}.death.jsonl')]
for k,n in enumerate(names):
    w=[r for r in W if M[r['i']]['who'][r['me']]==k]; s=[r for r in w if r['sure']=='win']
    d=[r for r in D if M[r['i']]['who'][r['me']]==k]; t=[r for r in d if 'saved' in (r.get('save'),r.get('late'))]
    print(n, len(w),'turns; sure win', len(s),'taken',sum(r['won'] for r in s),'missed',[f"{r['i']}:{r['at']}" for r in s if not r['won']][:25])
    print('   death could be stopped',len(t),'stopped',sum(not r['end'] for r in t),'left',[f"{r['i']}:{r['at']}" for r in t if r['end']][:25])
