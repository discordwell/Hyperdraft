"""exp.py <name> <row json> <pairs> <seed0>: one process, appends a json line to /tmp/ygo/exp/<name>"""
import sys,json,time,collections; sys.path.insert(0,'/tmp')
import y3
name,row,N,s0=sys.argv[1],json.loads(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
x,y=row[:2]; rules=row[2] if len(row)>2 else []
ks=row[3] if len(row)>3 else y3.ks
t=time.time(); w=n=tt=0; c=collections.Counter(); per=collections.Counter(); pn=collections.Counter()
for i in range(N):
    k=ks[(s0+i)%len(ks)]
    for sw in (0,1):
        o,turns,mv,cc=y3.game((k,k,s0+i,*((x,y) if sw==0 else (y,x)),rules)); r=.5 if o is None else float((o==0)==(sw==0))
        w+=r;n+=1;tt+=turns;c.update(cc);per[k]+=r;pn[k]+=1
open('/tmp/ygo/exp/'+name,'a').write(json.dumps([w,n,tt,c,per,pn,round(time.time()-t)])+'\n')
