import json,sys,glob
for f in sorted(glob.glob('~/wt/check-chair/shots/sweep/*-%s-%s.json'%(sys.argv[1],sys.argv[2]))):
    try: o=json.load(open(f))
    except Exception as e: print(f.split('/')[-1],'UNREADABLE',open(f.replace('.json','.err')).read()[-600:]); continue
    print(o['game'],'matches',o['matches'],'ended',o['ended'],{k:len(o[k]) for k in('faults','bars','refused','replay','exc')},'move',{k:v and (v['p50'],v['p95'],v['max']) for k,v in o['times'].items()},'turn',{k:v and (v['p50'],v['p95'],v['max']) for k,v in o['turns'].items()},'slow',{k:(v[0],v[1][:2]) for k,v in o['slow'].items()})
    for k in('faults','bars','refused','replay','exc'):
        for x in o[k][:2]: print('   ',k,str(x)[:1200])
