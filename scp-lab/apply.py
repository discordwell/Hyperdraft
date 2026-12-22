"""apply.py NAME: cc/NAME.par and NAME.w become the game's quick player and value weights, and the lab's defaults"""
import json,sys,re,io,contextlib
sys.path.insert(0,'~/wt/scp')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.scp import value
L='~/scp-lab/cc/'; n=sys.argv[1]
g,t=[[float(x) for x in l.split()] for l in open(L+n+'.par')]
p='~/wt/scp/src/ai/scp/quick.py'; s=open(p).read()
names=lambda k: re.findall(r'(\w+)=',re.search(rf'^{k} = dict\((.*?)\)\n',s,re.S|re.M).group(1))
gn,tn=names('GUARD'),names('THIEF'); assert len(gn)==len(g) and len(tn)==len(t)
def d(name,ns,vs):
    parts=[f'{a}={v:.3g}' for a,v in zip(ns,vs)]; k=(len(parts)+1)//2
    return f'{name} = dict('+', '.join(parts[:k])+',\n'+' '*(len(name)+8)+', '.join(parts[k:])+')\n'
s=re.sub(r'^GUARD = dict\(.*?\)\nTHIEF = dict\(.*?\)\n',lambda m:d('GUARD',gn,g)+d('THIEF',tn,t),s,flags=re.S|re.M); open(p,'w').write(s)
rows=[[float(x) for x in l.split()] for l in open(L+n+'.w')]
json.dump({side:{a:round(v,3) for a,v in zip(value.NAMES,r)} for side,r in zip(('guards','thieves'),rows)},open('~/wt/scp/src/ai/scp/weights.json','w'),indent=1)
ns={}; exec(re.search(r'^GUARD = dict\(.*?\)\nTHIEF = dict\(.*?\)\n',s,re.S|re.M).group(0),ns)
open(L+'def.par','w').write(' '.join(map(str,ns['GUARD'].values()))+'\n'+' '.join(map(str,ns['THIEF'].values()))+'\n')
open(L+'def.w','w').write('\n'.join(' '.join(str(round(v,3)) for v in r) for r in rows)+'\n')
