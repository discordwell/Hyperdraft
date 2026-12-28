#!/usr/bin/env python3
# line.py: one batch of six at a time out of queue.txt (a jobs file a line, first line first), and only then the next goes into the painter's line, so that others come in between. queue.txt is read again before each batch. An order that failed twice is left and named in line-left.txt.
import json,os,subprocess,time; HERE=os.path.dirname(os.path.abspath(__file__)); FIRST=HERE+'/../../mac/first-in-line.py'; tried={}
def waiting():
    for f in open(HERE+'/queue.txt').read().split():
        p=os.path.join(HERE,f); d=os.path.dirname(p)
        for j in json.load(open(p)):
            j=dict(j,out=os.path.join(d,j['out']),refs=[os.path.join(d,r) for r in j.get('refs',[])])
            if not os.path.exists(j['out']) and tried.get(j['out'],0)<2: yield j
while True:
    six=[j for j,_ in zip(waiting(),range(6))]
    if not six: time.sleep(20); continue
    json.dump(six,open(HERE+'/turn.json','w'),indent=1); print(time.strftime('%H:%M:%S',time.gmtime()),[os.path.basename(j['out']) for j in six],flush=True)
    subprocess.run(['nice','-n','10','python3',FIRST,HERE+'/turn.json','-j','3'])
    for j in six:
        if not os.path.exists(j['out']): tried[j['out']]=tried.get(j['out'],0)+1; print('failed',j['out'],flush=True)
        if tried.get(j['out'])==2: open(HERE+'/line-left.txt','a').write(j['out']+'\n')
