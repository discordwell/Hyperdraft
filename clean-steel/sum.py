import sys, json, collections
import xml.etree.ElementTree as ET
def py(p):
    d=collections.defaultdict(lambda:[0,0.0])
    for c in ET.parse(p).getroot().iter('testcase'):
        k=c.get('classname'); d[k][0]+=1; d[k][1]+=float(c.get('time'))
    return d
def page(p):
    d={}
    for f in json.load(open(p))['testResults']:
        n=len(f['assertionResults']); 
        d['/'.join(f['name'].split('/')[-2:])]=[n,sum((a.get('duration') or 0) for a in f['assertionResults'])/1000,(f['endTime']-f['startTime'])/1000]
    return d
for p in sys.argv[1:]:
    d=py(p) if p.endswith('xml') else page(p)
    for k,v in sorted(d.items()): print(k,*[round(x,1) for x in v])
    print('TOTAL',len(d),*[round(sum(v[i] for v in d.values()),1) for i in range(len(next(iter(d.values()))))])
