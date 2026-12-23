import json,sys,glob
for f in sorted(glob.glob('/tmp/pk7/rec/f-*.json')):
    R=json.load(open(f)); S=R['steps']; run=[]; runs=[]
    for s in S:
        if s['by']=='foe': run.append(s['n'])
        else:
            if run: runs.append(run)
            run=[]
    runs.sort(key=len,reverse=True)
    for r in runs[:3]: print(f.split('/')[-1],len(r),r[0]-1,r[-1],[S[n]['kind']+':'+','.join(b['kind']+('!' if b.get('on') and b['on'][0]=='b' else '') for b in S[n]['beats']) for n in r])
