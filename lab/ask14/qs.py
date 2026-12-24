import json,sys
sys.path.insert(0,'~/lab/ask14')
import run,re
for g in sys.argv[2:]:
    e=run.wiki(sys.argv[1],g); print('=====',g)
    for a in e['asks']:
        if re.search(sys.argv[1] and 'attack|block|play|pay|strike|cast|raid|place|mana',a['q'],re.I) and not a['id'].startswith(('way','wrong','sign','against')): print(' ',a['q'],'=>',a['a'][:150])
